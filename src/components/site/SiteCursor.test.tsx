import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
    CURSOR_HTML_CLASS,
    CURSOR_MEDIA,
    CURSOR_SELECTORS,
    CURSOR_Z_INDEX,
    createCursorController,
    type CursorProbe,
    resolveCursorState,
    SiteCursor,
    SiteCursorMarkup,
    watchCursorGate,
} from './SiteCursor';

/* Sem jsdom no projeto: o controlador recebe fakes mínimos. Os testes cobrem a
   lógica (estados, visibilidade, rAF, classe no html, reavaliação, limpeza); a
   montagem real no navegador não é coberta aqui. */

type Listener = (event: Event) => void;

/* O Vitest devolve CSS vazio (inclusive com ?raw), e o projeto não tem @types/node:
   o site.css é lido pelo fs embutido do Node, achado em tempo de execução. */
interface NodeFs {
    readFileSync(path: URL, encoding: 'utf8'): string;
}
const nodeProcess = (globalThis as { process?: { getBuiltinModule?: (id: string) => unknown } })
    .process;
const fs = nodeProcess?.getBuiltinModule?.('node:fs') as NodeFs | undefined;
if (!fs) throw new Error('Testes do cursor exigem Node com process.getBuiltinModule.');
const siteCss = fs.readFileSync(new URL('./site.css', import.meta.url), 'utf8');

/** Alvo de eventos que separa listeners por tipo e fase (captura ou não), como o DOM. */
class FakeTarget {
    private readonly listeners = new Map<string, Set<Listener>>();

    private key(type: string, options?: boolean | EventListenerOptions) {
        const capture = typeof options === 'boolean' ? options : Boolean(options?.capture);
        return `${type}|${capture ? 'capture' : 'bubble'}`;
    }

    addEventListener(type: string, listener: Listener, options?: AddEventListenerOptions) {
        const key = this.key(type, options);
        if (!this.listeners.has(key)) this.listeners.set(key, new Set());
        this.listeners.get(key)!.add(listener);
    }

    removeEventListener(type: string, listener: Listener, options?: EventListenerOptions) {
        this.listeners.get(this.key(type, options))?.delete(listener);
    }

    /** Total de listeners ativos (todas as fases). */
    total() {
        let sum = 0;
        for (const set of this.listeners.values()) sum += set.size;
        return sum;
    }

    count(type: string) {
        return (
            (this.listeners.get(`${type}|bubble`)?.size ?? 0) +
            (this.listeners.get(`${type}|capture`)?.size ?? 0)
        );
    }

    fire(type: string, init: Record<string, unknown> = {}) {
        const event = { type, ...init } as unknown as Event;
        const all = [
            ...(this.listeners.get(`${type}|capture`) ?? []),
            ...(this.listeners.get(`${type}|bubble`) ?? []),
        ];
        for (const listener of all) listener(event);
    }
}

/** Alvo que responde ao closest() só para os seletores dados. */
function probe(matched: readonly string[]): CursorProbe {
    return { closest: (selector: string) => (matched.includes(selector) ? {} : null) };
}

const MOUSE = { pointerType: 'mouse' };

function harness() {
    const doc = new FakeTarget();
    const win = new FakeTarget();
    const htmlTarget = new FakeTarget();
    const classes = new Set<string>();
    const attrs = new Map<string, string>();
    const dot = { style: { transform: '' } };
    const frames = new Map<number, (time: number) => void>();
    const hits: Array<[number, number]> = [];
    const state = { hidden: false, underPointer: probe([]) as CursorProbe | null };
    let nextId = 1;
    const cancelled: number[] = [];

    const html = Object.assign(htmlTarget, {
        classList: {
            add: (t: string) => void classes.add(t),
            remove: (t: string) => void classes.delete(t),
        },
    });

    const controller = createCursorController({
        doc,
        win,
        html,
        root: {
            setAttribute: (name, value) => void attrs.set(name, value),
            removeAttribute: (name) => void attrs.delete(name),
        },
        dot,
        hitTest: (x, y) => {
            hits.push([x, y]);
            return state.underPointer;
        },
        isHidden: () => state.hidden,
        raf: (callback) => {
            const id = nextId++;
            frames.set(id, callback);
            return id;
        },
        caf: (id) => {
            cancelled.push(id);
            frames.delete(id);
        },
    });

    let time = 0;
    /** Roda um quadro: executa os callbacks pendentes. */
    const runFrame = () => {
        time += 16.67;
        const pending = [...frames.values()];
        frames.clear();
        for (const callback of pending) callback(time);
    };

    /** Roda quadros até o rAF parar (ou estoura o limite). Devolve quantos rodaram. */
    const runUntilIdle = (limit = 600) => {
        let ran = 0;
        while (frames.size > 0 && ran < limit) {
            runFrame();
            ran++;
        }
        return ran;
    };

    const move = (x: number, y: number) =>
        doc.fire('pointermove', { ...MOUSE, clientX: x, clientY: y });
    /** Cursor visível: classe no html e data-visible presentes juntos. */
    const isShown = () => {
        const cls = classes.has(CURSOR_HTML_CLASS);
        const vis = attrs.has('data-visible');
        expect(cls).toBe(vis);
        return cls;
    };

    return {
        doc,
        win,
        html: htmlTarget,
        classes,
        attrs,
        dot,
        controller,
        frames,
        hits,
        state,
        runFrame,
        runUntilIdle,
        move,
        isShown,
        cancelled: () => cancelled,
    };
}

function gateHost(matches: Partial<Record<string, boolean>>) {
    const listeners = new Map<string, Set<() => void>>();
    const host = {
        matchMedia(query: string) {
            const mq = {
                get matches() {
                    return matches[query] ?? false;
                },
                addEventListener: (_type: 'change', fn: () => void) => {
                    if (!listeners.has(query)) listeners.set(query, new Set());
                    listeners.get(query)!.add(fn);
                },
                removeEventListener: (_type: 'change', fn: () => void) => {
                    listeners.get(query)?.delete(fn);
                },
            };
            return mq;
        },
    };
    return {
        host,
        set(query: string, value: boolean) {
            matches[query] = value;
            for (const fn of listeners.get(query) ?? []) fn();
        },
        listenerCount: (query: string) => listeners.get(query)?.size ?? 0,
    };
}

/**
 * Declarações das regras cujo seletor é exatamente este (sozinho, não em lista),
 * para não confundir .site-cursor com .site-cursor-dot nem com regras compartilhadas.
 */
function cssRule(selector: string) {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(?:^|[{};/])\\s*${escaped}\\s*\\{([^}]*)\\}`, 'g');
    const bodies = [...siteCss.matchAll(pattern)].map((m) => m[1]);
    return bodies.length > 0 ? bodies.join('\n') : null;
}

function cursorBlock() {
    const start = siteCss.indexOf('/* Cursor próprio');
    const end = siteCss.indexOf('/* Fora de camada', start);
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);
    // Só declarações: o comentário do bloco cita mix-blend-mode para dizer que não usa.
    return siteCss.slice(start, end).replace(/\/\*[\s\S]*?\*\//g, '');
}

describe('watchCursorGate', () => {
    it('fica desligado sem ponteiro fino', () => {
        const seen: boolean[] = [];
        watchCursorGate(gateHost({ [CURSOR_MEDIA.fine]: false }).host, (on) => seen.push(on));
        expect(seen).toEqual([false]);
    });

    it('fica desligado com movimento reduzido, mesmo com ponteiro fino', () => {
        const seen: boolean[] = [];
        watchCursorGate(
            gateHost({ [CURSOR_MEDIA.fine]: true, [CURSOR_MEDIA.reducedMotion]: true }).host,
            (on) => seen.push(on)
        );
        expect(seen).toEqual([false]);
    });

    it('liga e desliga ao vivo nos dois sentidos e remove os listeners no cancelamento', () => {
        const gate = gateHost({ [CURSOR_MEDIA.fine]: true, [CURSOR_MEDIA.reducedMotion]: false });
        const seen: boolean[] = [];
        const stop = watchCursorGate(gate.host, (on) => seen.push(on));
        expect(seen).toEqual([true]);

        gate.set(CURSOR_MEDIA.reducedMotion, true);
        gate.set(CURSOR_MEDIA.reducedMotion, false);
        gate.set(CURSOR_MEDIA.fine, false);
        gate.set(CURSOR_MEDIA.fine, true);
        expect(seen).toEqual([true, false, true, false, true]);

        stop();
        expect(gate.listenerCount(CURSOR_MEDIA.fine)).toBe(0);
        expect(gate.listenerCount(CURSOR_MEDIA.reducedMotion)).toBe(0);
    });
});

describe('SiteCursor (marcação, SSR e CSS)', () => {
    it('não renderiza nada no SSR, antes do gate liberar', () => {
        expect(renderToStaticMarkup(<SiteCursor />)).toBe('');
    });

    it('a marcação é escondida de leitores de tela, sem foco e sem captura de ponteiro', () => {
        const html = renderToStaticMarkup(<SiteCursorMarkup />);
        expect(html).toContain('aria-hidden="true"');
        expect(html).toContain('class="site-cursor"');
        expect(html).toContain('class="site-cursor-dot"');
        expect(html).not.toContain('site-cursor-ring');
        expect(html).not.toContain('tabindex');
        expect(html).not.toContain('data-visible');
        expect(html).toContain(`z-index:${CURSOR_Z_INDEX}`);
    });

    it('o contêiner fica acima da abertura e dos modais: fixed, z-index 2147483000, sem ponteiro', () => {
        expect(CURSOR_Z_INDEX).toBe(2147483000);
        const rule = cssRule('.site-cursor');
        expect(rule).not.toBeNull();
        expect(rule).toMatch(/position:\s*fixed/);
        expect(rule).toMatch(new RegExp(`z-index:\\s*${CURSOR_Z_INDEX}\\s*;`));
        expect(rule).toMatch(/pointer-events:\s*none/);
        // A abertura usa 80: o cursor tem de ficar acima dela.
        const intro = cssRule('.site-intro');
        const introZ = Number(intro?.match(/z-index:\s*(\d+)/)?.[1]);
        expect(introZ).toBeGreaterThan(0);
        expect(CURSOR_Z_INDEX).toBeGreaterThan(introZ);
    });

    it('red dot sight: ponto carmim de 6 px com miolo osso de 2 px, sem anel, sem blend e sem branco ou preto puros', () => {
        const block = cursorBlock();
        expect(cssRule('.site-cursor-ring')).toBeNull();
        expect(block).not.toMatch(/site-cursor-ring/);
        const dot = cssRule('.site-cursor-dot') ?? '';
        expect(dot).toMatch(/width:\s*6px/);
        expect(dot).toMatch(/height:\s*6px/);
        expect(dot).toMatch(/background:\s*#d3123a/);
        expect(dot).toMatch(/box-shadow:\s*0 0 8px rgb\(211 18 58 \/ 0\.55\)/);
        const core = cssRule('.site-cursor-dot::after') ?? '';
        expect(core).toMatch(/width:\s*2px/);
        expect(core).toMatch(/background:\s*#f1e9e6/);
        expect(block).not.toMatch(/mix-blend-mode/);
        expect(block).not.toMatch(/#fff\b|#ffffff\b|#000\b|#000000\b/i);
    });

    it('estados do ponto: link e botão 12 px, pressionado 4 px, mira com micro ticks, campo de texto some', () => {
        const block = cursorBlock();
        expect(block).toMatch(
            /\[data-state=['"]link['"]\][^{]*\.site-cursor-dot\s*\{[^}]*width:\s*12px/
        );
        expect(block).toMatch(
            /\[data-state=['"]press['"]\]\s*\.site-cursor-dot\s*\{[^}]*width:\s*4px/
        );
        expect(block).toMatch(
            /\[data-state=['"]aim['"]\]\s*\.site-cursor-dot::before\s*\{[^}]*opacity:\s*1/
        );
        expect(block).toMatch(
            /\[data-state=['"]text['"]\]\s*\.site-cursor-dot\s*\{[^}]*opacity:\s*0/
        );
    });
});

describe('resolveCursorState', () => {
    it('campo de texto vence link, botão e mira', () => {
        const all = [
            CURSOR_SELECTORS.text,
            CURSOR_SELECTORS.link,
            CURSOR_SELECTORS.hover,
            CURSOR_SELECTORS.aim,
        ];
        expect(resolveCursorState(probe(all))).toBe('text');
    });

    it('link, botão, mira do Arsenal e fundo comum', () => {
        expect(resolveCursorState(probe([CURSOR_SELECTORS.link]))).toBe('link');
        expect(resolveCursorState(probe([CURSOR_SELECTORS.hover]))).toBe('hover');
        expect(resolveCursorState(probe([CURSOR_SELECTORS.aim]))).toBe('aim');
        expect(resolveCursorState(probe([]))).toBe('default');
        expect(resolveCursorState(null)).toBe('default');
    });

    it('botões do Arsenal (dentro do palco) vencem a mira', () => {
        expect(resolveCursorState(probe([CURSOR_SELECTORS.hover, CURSOR_SELECTORS.aim]))).toBe(
            'hover'
        );
    });

    it('a mira usa os nomes reais do anel de armas', () => {
        expect(CURSOR_SELECTORS.aim).toContain('.arsenal-stage');
        expect(CURSOR_SELECTORS.aim).toContain('.arsenal-ring');
    });
});

describe('createCursorController: visibilidade e ponteiro nativo', () => {
    it('não esconde o ponteiro nativo na criação; só depois do primeiro pointermove', () => {
        const h = harness();
        expect(h.isShown()).toBe(false);
        h.move(10, 20);
        expect(h.isShown()).toBe(true);
        expect(h.attrs.get('data-visible')).toBe('true');
    });

    it('no primeiro movimento, o ponto já está na posição antes de qualquer quadro (sem atraso)', () => {
        const h = harness();
        h.move(120, 80);
        expect(h.isShown()).toBe(true);
        // Só a reavaliação do alvo está agendada: a posição veio da escrita síncrona.
        expect(h.frames.size).toBe(1);
        expect(h.dot.style.transform).toBe('translate3d(120px, 80px, 0)');
    });

    it('entrada sem fade e saída com fade: a regra de data-visible zera a transição', () => {
        const visible = cssRule('.site-cursor[data-visible]');
        expect(visible).not.toBeNull();
        expect(visible).toMatch(/transition:\s*none/);
        const base = cssRule('.site-cursor');
        expect(base).toMatch(/transition:\s*opacity\s+180ms/);
    });

    it('ignora movimento de toque: nunca liga em toque', () => {
        const h = harness();
        h.doc.fire('pointermove', { pointerType: 'touch', clientX: 10, clientY: 10 });
        expect(h.isShown()).toBe(false);
        expect(h.frames.size).toBe(0);
        h.move(10, 10);
        h.doc.fire('pointerdown', { pointerType: 'touch' });
        expect(h.isShown()).toBe(false);
    });

    it('esconde e devolve o ponteiro nativo quando o mouse sai da janela (pointerout sem destino)', () => {
        const h = harness();
        h.move(10, 20);
        h.doc.fire('pointerout', { relatedTarget: probe([]) });
        expect(h.isShown()).toBe(true);
        h.doc.fire('pointerout', { relatedTarget: null });
        expect(h.isShown()).toBe(false);
        h.move(12, 22);
        expect(h.isShown()).toBe(true);
    });

    it('esconde no pointerleave do documentElement', () => {
        const h = harness();
        h.move(10, 20);
        h.html.fire('pointerleave');
        expect(h.isShown()).toBe(false);
    });

    it('esconde quando a janela perde o foco e solta o botão pressionado', () => {
        const h = harness();
        h.move(10, 20);
        h.doc.fire('pointerdown', MOUSE);
        expect(h.attrs.get('data-state')).toBe('press');
        h.win.fire('blur');
        expect(h.isShown()).toBe(false);
        expect(h.attrs.get('data-state')).toBe('default');
    });

    it('esconde quando a aba fica oculta, e não quando volta a ficar visível', () => {
        const h = harness();
        h.move(10, 20);
        h.doc.fire('visibilitychange');
        expect(h.isShown()).toBe(true);
        h.state.hidden = true;
        h.doc.fire('visibilitychange');
        expect(h.isShown()).toBe(false);
    });

    it('na volta o ponto nasce sobre o ponteiro, sem varrer da posição de saída', () => {
        const h = harness();
        h.move(10, 10);
        h.runUntilIdle();
        h.win.fire('blur');
        h.move(500, 300);
        expect(h.dot.style.transform).toBe('translate3d(500px, 300px, 0)');
    });

    it('destroy remove a classe, o data-visible, o rAF e todos os listeners (inclusive o scroll em captura)', () => {
        const h = harness();
        h.move(10, 20);
        expect(h.frames.size).toBe(1);
        h.controller.destroy();
        h.controller.destroy();
        expect(h.isShown()).toBe(false);
        expect(h.frames.size).toBe(0);
        expect(h.doc.total()).toBe(0);
        expect(h.win.total()).toBe(0);
        expect(h.html.total()).toBe(0);
        h.move(30, 40);
        expect(h.isShown()).toBe(false);
    });

    it('escuta scroll em captura no documento', () => {
        const h = harness();
        expect(h.doc.count('scroll')).toBe(1);
        h.controller.destroy();
        expect(h.doc.count('scroll')).toBe(0);
    });
});

describe('createCursorController: estados e reavaliação', () => {
    it('data-state muda por pointerover: link, text, hover, aim e default', () => {
        const h = harness();
        h.move(1, 1);
        h.doc.fire('pointerover', { ...MOUSE, target: probe([CURSOR_SELECTORS.link]) });
        expect(h.attrs.get('data-state')).toBe('link');
        h.doc.fire('pointerover', { ...MOUSE, target: probe([CURSOR_SELECTORS.text]) });
        expect(h.attrs.get('data-state')).toBe('text');
        h.doc.fire('pointerover', { ...MOUSE, target: probe([CURSOR_SELECTORS.hover]) });
        expect(h.attrs.get('data-state')).toBe('hover');
        h.doc.fire('pointerover', { ...MOUSE, target: probe([CURSOR_SELECTORS.aim]) });
        expect(h.attrs.get('data-state')).toBe('aim');
        h.doc.fire('pointerover', { ...MOUSE, target: probe([]) });
        expect(h.attrs.get('data-state')).toBe('default');
    });

    it('press enquanto o botão está pressionado e volta ao estado do alvo ao soltar', () => {
        const h = harness();
        h.move(1, 1);
        h.doc.fire('pointerover', { ...MOUSE, target: probe([CURSOR_SELECTORS.hover]) });
        h.doc.fire('pointerdown', MOUSE);
        expect(h.attrs.get('data-state')).toBe('press');
        h.doc.fire('pointerup', MOUSE);
        expect(h.attrs.get('data-state')).toBe('hover');
    });

    it('scroll reavalia o alvo com elementFromPoint no ponto do mouse, uma vez por quadro', () => {
        const h = harness();
        h.move(120, 80);
        h.runUntilIdle();
        h.hits.length = 0;
        expect(h.attrs.get('data-state')).toBe('default');

        // A página rola e um link passa por baixo do mouse parado: pointerover não dispara.
        h.state.underPointer = probe([CURSOR_SELECTORS.link]);
        h.doc.fire('scroll');
        h.doc.fire('scroll');
        h.doc.fire('scroll');
        expect(h.frames.size).toBe(1);
        h.runFrame();
        expect(h.hits).toEqual([[120, 80]]);
        expect(h.attrs.get('data-state')).toBe('link');
        expect(h.frames.size).toBe(0);
    });

    it('click e transitionend também reavaliam o estado', () => {
        const h = harness();
        h.move(50, 60);
        h.runUntilIdle();

        h.state.underPointer = probe([CURSOR_SELECTORS.aim]);
        h.doc.fire('click');
        h.runUntilIdle();
        expect(h.attrs.get('data-state')).toBe('aim');

        h.state.underPointer = probe([]);
        h.doc.fire('transitionend');
        h.runUntilIdle();
        expect(h.attrs.get('data-state')).toBe('default');
    });

    it('não reavalia nem agenda quadro enquanto escondido', () => {
        const h = harness();
        h.doc.fire('scroll');
        expect(h.frames.size).toBe(0);
        expect(h.hits).toEqual([]);
    });
});

describe('createCursorController: movimento', () => {
    it('ponto sem inércia: segue o mouse no próprio pointermove e não agenda quadro para o movimento', () => {
        const h = harness();
        h.move(120, 80);
        const ran = h.runUntilIdle();
        expect(ran).toBeLessThan(600);
        expect(h.frames.size).toBe(0);
        expect(h.dot.style.transform).toBe('translate3d(120px, 80px, 0)');

        h.move(300, 200);
        expect(h.dot.style.transform).toBe('translate3d(300px, 200px, 0)');
        expect(h.frames.size).toBe(0);
    });

    it('não escreve no DOM quando nada muda', () => {
        const h = harness();
        h.move(40, 60);
        h.runUntilIdle();
        let writes = 0;
        const style = h.dot.style;
        let value = style.transform;
        Object.defineProperty(style, 'transform', {
            get: () => value,
            set: (next: string) => {
                writes++;
                value = next;
            },
        });
        h.doc.fire('scroll');
        h.runUntilIdle();
        expect(writes).toBe(0);
    });

    it('sem magnetismo e sem atraso: sobre um link fora do centro o ponto fica exatamente sobre o ponteiro', () => {
        const h = harness();
        h.move(150, 100);
        h.doc.fire('pointerover', { ...MOUSE, target: probe([CURSOR_SELECTORS.link]) });
        h.state.underPointer = probe([CURSOR_SELECTORS.link]);
        h.doc.fire('scroll');
        h.runUntilIdle();
        expect(h.attrs.get('data-state')).toBe('link');
        expect(h.dot.style.transform).toBe('translate3d(150px, 100px, 0)');
    });
});
