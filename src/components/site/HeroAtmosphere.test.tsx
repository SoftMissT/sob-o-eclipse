import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HERO_LAYERS, HERO_LIVE_ATTR, HeroAtmosphere, watchHeroVisibility } from './HeroAtmosphere';
import { HeroSection } from './HeroSection';

/* O Vitest devolve CSS vazio e o projeto não tem @types/node: o hero.css é lido
   pelo fs embutido do Node, achado em tempo de execução (mesmo padrão do cursor). */
interface NodeFs {
    readFileSync(path: URL, encoding: 'utf8'): string;
    statSync(path: URL): { size: number };
}
const nodeProcess = (globalThis as { process?: { getBuiltinModule?: (id: string) => unknown } })
    .process;
const fs = nodeProcess?.getBuiltinModule?.('node:fs') as NodeFs | undefined;
if (!fs) throw new Error('Testes da capa exigem Node com process.getBuiltinModule.');
const heroCss = fs.readFileSync(new URL('./hero.css', import.meta.url), 'utf8');

/** Corpo de um bloco @-rule (chaves balanceadas) a partir do cabeçalho dado. */
function blockBody(css: string, header: string): string {
    const start = css.indexOf(header);
    if (start < 0) return '';
    const open = css.indexOf('{', start);
    let depth = 0;
    for (let i = open; i < css.length; i += 1) {
        if (css[i] === '{') depth += 1;
        if (css[i] === '}') {
            depth -= 1;
            if (depth === 0) return css.slice(open + 1, i);
        }
    }
    return '';
}

describe('HeroAtmosphere', () => {
    const markup = renderToStaticMarkup(<HeroAtmosphere base="/" />);

    it('é decorativa e usa a pintura dentro do palco', () => {
        expect(markup).toMatch(/<div class="hero-atmo"[^>]*aria-hidden="true"/);
        expect(markup).toContain('class="hero-stage"');
        expect(markup).toContain('src="/eclipse-night.webp"');
    });

    it('carrega todas as camadas renderizadas no Blender', () => {
        for (const file of Object.values(HERO_LAYERS)) {
            expect(markup).toContain(`/${file}`);
            const onDisk = new URL(`../../../public/${file}`, import.meta.url);
            expect(fs.statSync(onDisk).size).toBeGreaterThan(0);
        }
    });

    it('mantém o peso das camadas abaixo de 2 MB', () => {
        const total = Object.values(HERO_LAYERS).reduce(
            (sum, file) =>
                sum + fs.statSync(new URL(`../../../public/${file}`, import.meta.url)).size,
            0
        );
        expect(total).toBeLessThan(2 * 1024 * 1024);
    });
});

describe('HeroSection', () => {
    const markup = renderToStaticMarkup(<HeroSection />);

    it('não empilha o vídeo antigo sobre a pintura', () => {
        expect(markup).not.toContain('<video');
        expect(markup).not.toContain('eclipse-loop.mp4');
        expect(markup.match(/<img[^>]*src="[^"]*eclipse-night\.webp"/g)).toHaveLength(1);
    });

    it('preserva os sobrescritos numerados e troca transition-all nos cards', () => {
        for (const eyebrow of ['01 · ', '02 · ', '03 · ', '04 · Acesso Direto aos Domínios']) {
            expect(markup).toContain(eyebrow);
        }
        expect(markup).not.toContain('transition-all');
        expect(markup).toContain('hero-reveal-card');
    });
});

describe('hero.css', () => {
    const supports = blockBody(heroCss, '@supports (animation-timeline: view())');
    const outsideSupports = heroCss
        .replace(supports, '')
        .replace('@supports (animation-timeline: view())', '');

    it('só liga as animações de rolagem dentro de @supports e sem movimento reduzido', () => {
        expect(supports).toContain('@media (prefers-reduced-motion: no-preference)');
        expect(supports).toContain('animation-timeline: --soe-hero');
        expect(supports).toContain('.hero-reveal');
        expect(outsideSupports).not.toMatch(/animation-timeline\s*:/);
        expect(outsideSupports).not.toMatch(/\.hero-reveal\s*\{/);
    });

    it('mantém os laços atrás da preferência de movimento e pausáveis', () => {
        const loops = blockBody(outsideSupports, '@media (prefers-reduced-motion: no-preference)');
        expect(loops).toContain('hero-rain-fall');
        expect(loops).toContain("[data-live='false'] .hero-loop");
        expect(loops).toContain('animation-play-state: paused');
        const ungated = outsideSupports.replace(loops, '');
        expect(ungated).not.toMatch(/^\s*animation:/m);
    });

    it('anima apenas transform e opacity', () => {
        const keyframes = heroCss.match(/@keyframes[^{]+\{[\s\S]*?\n\}/g) ?? [];
        expect(keyframes.length).toBeGreaterThan(5);
        for (const block of keyframes) {
            const props = [...block.matchAll(/^\s*([a-z-]+):/gm)].map((m) => m[1]);
            for (const prop of props) expect(['transform', 'opacity']).toContain(prop);
        }
    });
});

describe('watchHeroVisibility', () => {
    function fakeTarget() {
        const attrs = new Map<string, string>();
        return { attrs, setAttribute: (k: string, v: string) => void attrs.set(k, v) };
    }

    it('liga os laços sem IntersectionObserver', () => {
        const target = fakeTarget();
        const stop = watchHeroVisibility(target, undefined);
        expect(target.attrs.get(HERO_LIVE_ATTR)).toBe('true');
        stop();
    });

    it('pausa fora da tela e desconecta na limpeza', () => {
        const target = fakeTarget();
        let fire: ((entries: Array<{ isIntersecting: boolean }>) => void) | undefined;
        let disconnected = false;
        class FakeObserver {
            constructor(cb: (entries: Array<{ isIntersecting: boolean }>) => void) {
                fire = cb;
            }
            observe() {}
            disconnect() {
                disconnected = true;
            }
        }
        const stop = watchHeroVisibility(target, FakeObserver);
        fire?.([{ isIntersecting: false }]);
        expect(target.attrs.get(HERO_LIVE_ATTR)).toBe('false');
        fire?.([{ isIntersecting: true }]);
        expect(target.attrs.get(HERO_LIVE_ATTR)).toBe('true');
        stop();
        expect(disconnected).toBe(true);
    });
});
