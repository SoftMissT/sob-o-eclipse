import { useEffect, useRef, useState, type Ref } from 'react';
import { createPortal } from 'react-dom';

/** Seletores que decidem o estado visual do cursor. */
export const CURSOR_SELECTORS = {
    text: 'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
    link: 'a[href]',
    hover: 'button, [role="button"], [data-magnetic]',
    /** Anel de armas do Arsenal: o cursor ganha micro ticks de mira. */
    aim: '.arsenal-stage, .arsenal-ring',
} as const;

export const CURSOR_MEDIA = {
    fine: '(hover: hover) and (pointer: fine)',
    reducedMotion: '(prefers-reduced-motion: reduce)',
} as const;

/** Classe no <html> que esconde o cursor nativo enquanto o próprio está visível. */
export const CURSOR_HTML_CLASS = 'site-cursor-on';

/**
 * Camada do contêiner (o mesmo valor está em site.css). Fica acima da abertura
 * (80) e dos modais (z-50), para nunca sumir o ponteiro.
 */
export const CURSOR_Z_INDEX = 2147483000;

export type CursorState = 'default' | 'hover' | 'link' | 'text' | 'aim';

/** Subconjunto de Element usado para resolver o estado a partir do alvo. */
export interface CursorProbe {
    closest(selector: string): unknown;
}

/**
 * Estado visual para o alvo sob o ponteiro. Prioridade: campo de texto, link,
 * botão, anel do Arsenal e fundo comum. Os botões do Arsenal vencem a mira.
 */
export function resolveCursorState(target: CursorProbe | null): CursorState {
    if (!target) return 'default';
    if (target.closest(CURSOR_SELECTORS.text)) return 'text';
    if (target.closest(CURSOR_SELECTORS.link)) return 'link';
    if (target.closest(CURSOR_SELECTORS.hover)) return 'hover';
    if (target.closest(CURSOR_SELECTORS.aim)) return 'aim';
    return 'default';
}

export interface MediaQueryHit {
    readonly matches: boolean;
    addEventListener(type: 'change', listener: () => void): void;
    removeEventListener(type: 'change', listener: () => void): void;
}

export interface MediaHost {
    matchMedia(query: string): MediaQueryHit;
}

/**
 * Liga o cursor só com ponteiro fino e sem movimento reduzido. Avisa a cada
 * mudança (ao vivo, nos dois sentidos) e devolve a função que cancela as inscrições.
 */
export function watchCursorGate(host: MediaHost, onChange: (enabled: boolean) => void): () => void {
    const fine = host.matchMedia(CURSOR_MEDIA.fine);
    const reduced = host.matchMedia(CURSOR_MEDIA.reducedMotion);
    const sync = () => onChange(fine.matches && !reduced.matches);
    sync();
    fine.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    return () => {
        fine.removeEventListener('change', sync);
        reduced.removeEventListener('change', sync);
    };
}

export interface CursorListenerTarget {
    addEventListener(
        type: string,
        listener: (event: Event) => void,
        options?: AddEventListenerOptions
    ): void;
    removeEventListener(
        type: string,
        listener: (event: Event) => void,
        options?: EventListenerOptions
    ): void;
}

export interface CursorStyleHost {
    style: { transform: string };
}

export interface CursorControllerOptions {
    doc: CursorListenerTarget;
    win: CursorListenerTarget;
    html: CursorListenerTarget & {
        classList: { add(token: string): void; remove(token: string): void };
    };
    root: { setAttribute(name: string, value: string): void; removeAttribute(name: string): void };
    dot: CursorStyleHost;
    /** Elemento sob o ponto (document.elementFromPoint). */
    hitTest: (x: number, y: number) => CursorProbe | null;
    /** Aba oculta (document.hidden). */
    isHidden: () => boolean;
    raf: (callback: (time: number) => void) => number;
    caf: (id: number) => void;
}

export interface CursorController {
    destroy(): void;
}

function asProbe(candidate: unknown): CursorProbe | null {
    const value = candidate as Partial<CursorProbe> | null;
    return value && typeof value.closest === 'function' ? (value as CursorProbe) : null;
}

function px2(value: number) {
    return Math.round(value * 100) / 100;
}

/**
 * Motor do cursor (red dot sight). Não usa React. O ponto vai direto para a
 * posição do mouse, sem inércia, no próprio pointermove. Um único rAF só existe
 * para reavaliar o alvo sob o mouse quando a página muda embaixo dele. Escreve
 * no DOM só quando o valor muda.
 *
 * O cursor nativo só é escondido (classe no <html>) depois do primeiro
 * pointermove real e volta sempre que o mouse sai da janela, a janela perde o
 * foco ou a aba fica oculta: o usuário nunca fica sem ponteiro.
 */
export function createCursorController(options: CursorControllerOptions): CursorController {
    const { doc, win, html, root, dot, hitTest, isHidden, raf, caf } = options;

    let destroyed = false;
    let visible = false;
    let pressed = false;
    let probePending = false;
    let hoverState: CursorState = 'default';
    let px = 0;
    let py = 0;
    let rafId: number | null = null;
    let shownState = '';
    let dotWritten = '';

    function showState() {
        const next = pressed ? 'press' : hoverState;
        if (next !== shownState) {
            shownState = next;
            root.setAttribute('data-state', next);
        }
    }

    function setVisible(on: boolean) {
        if (on === visible) return;
        visible = on;
        if (on) {
            html.classList.add(CURSOR_HTML_CLASS);
            root.setAttribute('data-visible', 'true');
            return;
        }
        html.classList.remove(CURSOR_HTML_CLASS);
        root.removeAttribute('data-visible');
        pressed = false;
        probePending = false;
        showState();
        if (rafId !== null) caf(rafId);
        rafId = null;
    }

    function write() {
        const dotT = `translate3d(${px2(px)}px, ${px2(py)}px, 0)`;
        if (dotT !== dotWritten) {
            dotWritten = dotT;
            dot.style.transform = dotT;
        }
    }

    function probe() {
        probePending = false;
        hoverState = resolveCursorState(asProbe(hitTest(px, py)));
        showState();
    }

    /** Quadro único: só reavalia o alvo quando a página mudou embaixo do mouse. */
    function frame() {
        rafId = null;
        if (destroyed || !visible) return;
        if (probePending) probe();
    }

    function schedule() {
        if (destroyed || !visible || rafId !== null) return;
        rafId = raf(frame);
    }

    function isTouch(event: Event) {
        return (event as PointerEvent).pointerType === 'touch';
    }

    const onMove = (event: Event) => {
        if (isTouch(event)) return;
        const e = event as PointerEvent;
        px = e.clientX;
        py = e.clientY;
        // Posição escrita antes de mostrar: o ponto aparece já no lugar certo.
        write();
        if (!visible) {
            setVisible(true);
            // Pode ter havido pointerover antes de ficar visível, ou nenhum: confere o alvo.
            probePending = true;
            schedule();
        }
    };

    const onOver = (event: Event) => {
        if (isTouch(event)) return;
        hoverState = resolveCursorState(asProbe((event as PointerEvent).target));
        showState();
    };

    const onOut = (event: Event) => {
        // Sem destino: o ponteiro saiu da janela. Entre elementos, o pointerover seguinte decide.
        if ((event as PointerEvent).relatedTarget !== null) return;
        onLeave();
    };

    function onLeave() {
        hoverState = 'default';
        setVisible(false);
        showState();
    }

    const onDown = (event: Event) => {
        if (isTouch(event)) {
            setVisible(false);
            return;
        }
        pressed = true;
        showState();
    };

    const onRelease = () => {
        if (!pressed) return;
        pressed = false;
        showState();
    };

    const onBlur = () => {
        onRelease();
        setVisible(false);
    };

    const onVisibility = () => {
        if (isHidden()) setVisible(false);
    };

    /** Rolagem, clique ou transição mudaram o que está sob o mouse: reavalia no próximo quadro. */
    const onLayoutChange = () => {
        if (!visible) return;
        probePending = true;
        schedule();
    };

    const captureOptions: AddEventListenerOptions = { passive: true, capture: true };

    doc.addEventListener('pointermove', onMove);
    doc.addEventListener('pointerover', onOver);
    doc.addEventListener('pointerout', onOut);
    doc.addEventListener('pointerdown', onDown);
    doc.addEventListener('pointerup', onRelease);
    doc.addEventListener('pointercancel', onRelease);
    doc.addEventListener('visibilitychange', onVisibility);
    doc.addEventListener('scroll', onLayoutChange, captureOptions);
    doc.addEventListener('click', onLayoutChange);
    doc.addEventListener('transitionend', onLayoutChange);
    html.addEventListener('pointerleave', onLeave);
    win.addEventListener('blur', onBlur);

    return {
        destroy() {
            if (destroyed) return;
            destroyed = true;
            doc.removeEventListener('pointermove', onMove);
            doc.removeEventListener('pointerover', onOver);
            doc.removeEventListener('pointerout', onOut);
            doc.removeEventListener('pointerdown', onDown);
            doc.removeEventListener('pointerup', onRelease);
            doc.removeEventListener('pointercancel', onRelease);
            doc.removeEventListener('visibilitychange', onVisibility);
            doc.removeEventListener('scroll', onLayoutChange, { capture: true });
            doc.removeEventListener('click', onLayoutChange);
            doc.removeEventListener('transitionend', onLayoutChange);
            html.removeEventListener('pointerleave', onLeave);
            win.removeEventListener('blur', onBlur);
            if (rafId !== null) caf(rafId);
            rafId = null;
            visible = false;
            html.classList.remove(CURSOR_HTML_CLASS);
            root.removeAttribute('data-visible');
        },
    };
}

/** Marcação do cursor: um único ponto (o miolo e os ticks são pseudo-elementos). */
export function SiteCursorMarkup({
    rootRef,
    dotRef,
}: {
    rootRef?: Ref<HTMLDivElement>;
    dotRef?: Ref<HTMLSpanElement>;
}) {
    return (
        <div
            ref={rootRef}
            className="site-cursor"
            aria-hidden="true"
            data-state="default"
            style={{ zIndex: CURSOR_Z_INDEX }}
        >
            <span
                ref={dotRef}
                className="site-cursor-dot"
            />
        </div>
    );
}

/**
 * Cursor próprio do site. Não renderiza nada até o gate liberar (ponteiro fino
 * e sem movimento reduzido), então o SSR e os dispositivos de toque não recebem
 * marcação nem classe no <html>. Vai por portal para o <body>, fora de qualquer
 * contexto de empilhamento do app.
 */
export function SiteCursor() {
    const [enabled, setEnabled] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const dotRef = useRef<HTMLSpanElement>(null);

    useEffect(() => watchCursorGate(window, setEnabled), []);

    useEffect(() => {
        const root = rootRef.current;
        const dot = dotRef.current;
        if (!enabled || !root || !dot) return;
        const controller = createCursorController({
            doc: document,
            win: window,
            html: document.documentElement,
            root,
            dot,
            hitTest: (x, y) => document.elementFromPoint(x, y),
            isHidden: () => document.hidden,
            raf: (callback) => window.requestAnimationFrame(callback),
            caf: (id) => window.cancelAnimationFrame(id),
        });
        return () => controller.destroy();
    }, [enabled]);

    if (!enabled) return null;
    return createPortal(
        <SiteCursorMarkup
            rootRef={rootRef}
            dotRef={dotRef}
        />,
        document.body
    );
}
