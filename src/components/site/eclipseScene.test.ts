import { describe, expect, it } from 'vitest';
import {
    approach,
    CHAPTER_PROFILES,
    decideSceneMode,
    decideSceneRender,
    haloIntensity,
    haloPlacement,
    layerOffset,
    particleCountFor,
    pixelRatioFor,
    SCENE_CRIMSON,
    SCENE_CRIMSON_DEEP,
    SCENE_INK,
    sceneProfileFor,
    scrollProgress,
} from './eclipseScene';
import { SITE_SECTIONS } from './sections';

const desktop = { reducedMotion: false, coarsePointer: false, width: 1440, webgl: true };

describe('perfil da cena por capítulo', () => {
    it('cobre todas as seções do site', () => {
        for (const section of SITE_SECTIONS) {
            expect(CHAPTER_PROFILES[section.id]).toBeDefined();
        }
    });

    it('Arsenal deixa o carmim como brilho: campo e halo abaixo da capa, para a cidade aparecer', () => {
        const arsenal = sceneProfileFor('arsenal');
        const topo = sceneProfileFor('topo');
        expect(arsenal.field).toBeLessThan(topo.field);
        expect(arsenal.halo).toBeLessThan(topo.halo);
        expect(arsenal.field).toBeLessThanOrEqual(0.15);
    });

    it('Dossiê quase apaga o fundo', () => {
        const dossie = sceneProfileFor('dossie');
        for (const [id, profile] of Object.entries(CHAPTER_PROFILES)) {
            if (id === 'dossie') continue;
            expect(dossie.halo).toBeLessThan(profile.halo);
        }
        expect(dossie.field).toBeLessThan(0.1);
    });

    it('seção desconhecida ou ausente cai no perfil padrão', () => {
        expect(sceneProfileFor(null)).toEqual(sceneProfileFor('missoes'));
        expect(sceneProfileFor('inexistente')).toEqual(sceneProfileFor('missoes'));
    });

    it('valores ficam entre 0 e 1', () => {
        for (const profile of Object.values(CHAPTER_PROFILES)) {
            for (const value of Object.values(profile)) {
                expect(value).toBeGreaterThanOrEqual(0);
                expect(value).toBeLessThanOrEqual(1);
            }
        }
    });
});

describe('paisagem por capítulo', () => {
    it('cada capítulo, Arsenal incluído, tem intensidade de montanhas, skyline, névoa e feixe', () => {
        for (const section of SITE_SECTIONS) {
            const profile = CHAPTER_PROFILES[section.id];
            for (const key of ['mountains', 'skyline', 'fog', 'beam'] as const) {
                expect(Number.isFinite(profile[key])).toBe(true);
            }
        }
    });

    it('só o Arsenal tem o feixe cônico, e lá a cidade e as cordilheiras ficam visíveis', () => {
        const arsenal = sceneProfileFor('arsenal');
        expect(arsenal.beam).toBe(1);
        for (const [id, profile] of Object.entries(CHAPTER_PROFILES)) {
            if (id === 'arsenal') continue;
            expect(profile.beam).toBe(0);
        }
        // Cidade e cordilheiras ficam em destaque atrás das armas (não escurecidas).
        expect(arsenal.skyline).toBeGreaterThanOrEqual(0.8);
        expect(arsenal.mountains).toBeGreaterThanOrEqual(0.8);
        expect(arsenal.fog).toBeGreaterThanOrEqual(0.6);
    });

    it('no Mundo a skyline fica mais acesa que em qualquer outro capítulo', () => {
        const mundo = sceneProfileFor('mundo');
        for (const [id, profile] of Object.entries(CHAPTER_PROFILES)) {
            if (id === 'mundo') continue;
            expect(mundo.skyline).toBeGreaterThan(profile.skyline);
        }
    });

    it('Dossiê e Sistema deixam a paisagem quase apagada', () => {
        for (const id of ['dossie', 'sistema'] as const) {
            const profile = sceneProfileFor(id);
            expect(profile.mountains).toBeLessThan(0.2);
            expect(profile.skyline).toBeLessThan(0.2);
            expect(profile.fog).toBeLessThan(0.2);
        }
    });
});

describe('paleta', () => {
    it('nunca usa preto ou branco puros', () => {
        for (const color of [SCENE_INK, SCENE_CRIMSON, SCENE_CRIMSON_DEEP]) {
            expect(color.toLowerCase()).not.toBe('#000000');
            expect(color.toLowerCase()).not.toBe('#ffffff');
        }
        expect(SCENE_INK).toBe('#08060a');
        expect(SCENE_CRIMSON).toBe('#d3123a');
        expect(SCENE_CRIMSON_DEEP).toBe('#6e0a1f');
    });
});

describe('modo estático ou animado', () => {
    it('anima no desktop com WebGL2 e movimento liberado', () => {
        expect(decideSceneMode(desktop)).toBe('animated');
    });

    it('fica estático com movimento reduzido', () => {
        expect(decideSceneMode({ ...desktop, reducedMotion: true })).toBe('static');
    });

    it('fica estático com ponteiro de toque', () => {
        expect(decideSceneMode({ ...desktop, coarsePointer: true })).toBe('static');
    });

    it('fica estático abaixo de 768 px', () => {
        expect(decideSceneMode({ ...desktop, width: 767 })).toBe('static');
        expect(decideSceneMode({ ...desktop, width: 768 })).toBe('animated');
    });

    it('fica estático sem WebGL2', () => {
        expect(decideSceneMode({ ...desktop, webgl: false })).toBe('static');
    });

    it('desenha um quadro WebGL estático no celular e com movimento reduzido', () => {
        expect(decideSceneRender(desktop)).toBe('animated');
        expect(decideSceneRender({ ...desktop, reducedMotion: true })).toBe('still');
        expect(decideSceneRender({ ...desktop, coarsePointer: true })).toBe('still');
        expect(decideSceneRender({ ...desktop, width: 375 })).toBe('still');
    });

    it('sem WebGL2 fica só no gradiente CSS', () => {
        expect(decideSceneRender({ ...desktop, webgl: false })).toBe('none');
        expect(decideSceneRender({ ...desktop, webgl: false, width: 375 })).toBe('none');
    });
});

describe('densidade e quantidade', () => {
    it('limita a densidade de pixels a 2 no desktop e 1,5 no celular', () => {
        expect(pixelRatioFor(3, false)).toBe(2);
        expect(pixelRatioFor(3, true)).toBe(1.5);
        expect(pixelRatioFor(1, false)).toBe(1);
        expect(pixelRatioFor(Number.NaN, false)).toBe(1);
        expect(pixelRatioFor(0, true)).toBe(1);
    });

    it('usa ~1500 partículas no desktop largo e menos em janelas estreitas', () => {
        expect(particleCountFor(1920)).toBe(1500);
        expect(particleCountFor(1100)).toBeLessThan(1500);
        expect(particleCountFor(800)).toBeLessThan(particleCountFor(1100));
    });
});

describe('rolagem e halo', () => {
    it('mede a posição na página entre 0 e 1', () => {
        expect(scrollProgress(0, 3000, 1000)).toBe(0);
        expect(scrollProgress(1000, 3000, 1000)).toBe(0.5);
        expect(scrollProgress(5000, 3000, 1000)).toBe(1);
        expect(scrollProgress(100, 800, 1000)).toBe(0);
    });

    it('desloca o halo para baixo e para a esquerda com a rolagem', () => {
        const [x0, y0] = haloPlacement(0, 0, 0);
        const [x1, y1] = haloPlacement(1, 0, 0);
        expect(x1).toBeLessThan(x0);
        expect(y1).toBeLessThan(y0);
    });

    it('move o halo de leve com o ponteiro', () => {
        const [x0, y0] = haloPlacement(0, 0, 0);
        const [x1, y1] = haloPlacement(0, 1, 1);
        expect(x1 - x0).toBeGreaterThan(0);
        expect(x1 - x0).toBeLessThan(0.05);
        expect(y1 - y0).toBeGreaterThan(0);
    });

    it('enfraquece o halo no fim da página', () => {
        const profile = sceneProfileFor('arsenal');
        expect(haloIntensity(profile, 0)).toBe(profile.halo);
        expect(haloIntensity(profile, 1)).toBeLessThan(profile.halo);
    });

    it('paralaxe: camadas próximas se mexem mais com ponteiro e rolagem', () => {
        const far = { x: 0.01, y: 0.02 };
        const near = { x: 0.08, y: 0.12 };
        for (const value of layerOffset(far, 0, 0, 0)) expect(value).toBeCloseTo(0);
        const [fx] = layerOffset(far, 1, 0, 0);
        const [nx] = layerOffset(near, 1, 0, 0);
        expect(Math.abs(nx)).toBeGreaterThan(Math.abs(fx));
        const [, fy] = layerOffset(far, 0, 0, 1);
        const [, ny] = layerOffset(near, 0, 0, 1);
        expect(ny).toBeLessThan(fy);
        expect(layerOffset(near, 0, 0, 5)).toEqual(layerOffset(near, 0, 0, 1));
    });

    it('suaviza sem passar do alvo', () => {
        const next = approach(0, 1, 3, 1 / 60);
        expect(next).toBeGreaterThan(0);
        expect(next).toBeLessThan(1);
        expect(approach(0, 1, 3, 10)).toBeCloseTo(1);
    });
});
