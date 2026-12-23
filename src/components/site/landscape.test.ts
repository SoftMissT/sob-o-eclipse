import { describe, expect, it } from 'vitest';
import {
    FOG_BANDS,
    LANDSCAPE_FLOOR,
    LANDSCAPE_PALETTE,
    landscapeBudgetFor,
    layoutSkyline,
    RIDGE_COLORS,
    RIDGE_LAYERS,
    RIDGE_POINTS,
    ridgeProfile,
    ridgeSlopes,
    RIM_COLOR,
    seededRandom,
    SKYLINE_PARALLAX,
    STREET_GLOW,
} from './landscape';

const ridgeOptions = {
    seed: 1103,
    points: RIDGE_POINTS,
    span: 2.7,
    base: -0.2,
    amplitude: 0.3,
    frequency: 1.2,
};

describe('gerador pseudoaleatório', () => {
    it('é determinístico e fica em [0, 1)', () => {
        const a = seededRandom(7);
        const b = seededRandom(7);
        for (let i = 0; i < 500; i += 1) {
            const value = a();
            expect(value).toBe(b());
            expect(value).toBeGreaterThanOrEqual(0);
            expect(value).toBeLessThan(1);
        }
        expect(seededRandom(8)()).not.toBe(seededRandom(7)());
    });
});

describe('perfil das cristas', () => {
    it('é determinístico com a mesma semente', () => {
        const first = ridgeProfile(ridgeOptions);
        const second = ridgeProfile(ridgeOptions);
        expect(Array.from(first.ys)).toEqual(Array.from(second.ys));
        const other = ridgeProfile({ ...ridgeOptions, seed: 99 });
        expect(Array.from(other.ys)).not.toEqual(Array.from(first.ys));
    });

    it('fica dentro de [base, base + amplitude], sem NaN, cobrindo o vão inteiro', () => {
        for (const layer of RIDGE_LAYERS) {
            const profile = ridgeProfile({
                ...ridgeOptions,
                seed: layer.seed,
                base: layer.base,
                amplitude: layer.amplitude,
                frequency: layer.frequency,
            });
            expect(profile.xs.length).toBe(RIDGE_POINTS);
            expect(profile.xs[0]).toBeCloseTo(-2.7);
            expect(profile.xs[profile.xs.length - 1]).toBeCloseTo(2.7);
            let min = Infinity;
            let max = -Infinity;
            for (const y of profile.ys) {
                expect(Number.isFinite(y)).toBe(true);
                min = Math.min(min, y);
                max = Math.max(max, y);
            }
            expect(min).toBeGreaterThanOrEqual(layer.base - 1e-6);
            expect(max).toBeLessThanOrEqual(layer.base + layer.amplitude + 1e-6);
            // Tem relevo de verdade, não uma reta.
            expect(max - min).toBeGreaterThan(layer.amplitude * 0.2);
        }
    });

    it('aceita entradas degeneradas sem quebrar', () => {
        const profile = ridgeProfile({ ...ridgeOptions, points: 0, octaves: 0 });
        expect(profile.xs.length).toBe(2);
        for (const y of profile.ys) expect(Number.isFinite(y)).toBe(true);
    });

    it('inclinação normalizada em [-1, 1]', () => {
        const slopes = ridgeSlopes(ridgeProfile(ridgeOptions));
        for (const value of slopes) {
            expect(Number.isFinite(value)).toBe(true);
            expect(Math.abs(value)).toBeLessThanOrEqual(1);
        }
    });

    it('três camadas de longe para perto: mais baixas e com mais paralaxe', () => {
        expect(RIDGE_LAYERS).toHaveLength(3);
        for (let i = 1; i < RIDGE_LAYERS.length; i += 1) {
            expect(RIDGE_LAYERS[i].base).toBeLessThan(RIDGE_LAYERS[i - 1].base);
            expect(RIDGE_LAYERS[i].parallax.x).toBeGreaterThan(RIDGE_LAYERS[i - 1].parallax.x);
            expect(RIDGE_LAYERS[i].parallax.y).toBeGreaterThan(RIDGE_LAYERS[i - 1].parallax.y);
        }
        // A skyline fica à frente das cristas e se mexe mais que elas.
        expect(SKYLINE_PARALLAX[0].x).toBeGreaterThan(RIDGE_LAYERS[2].parallax.x);
        expect(SKYLINE_PARALLAX[1].x).toBeGreaterThan(SKYLINE_PARALLAX[0].x);
        expect(FOG_BANDS).toHaveLength(RIDGE_LAYERS.length);
        expect(STREET_GLOW.y).toBeLessThan(FOG_BANDS[FOG_BANDS.length - 1].y);
    });
});

describe('skyline', () => {
    it('orçamento: ~120 prédios e ~2500 janelas no desktop, metade no celular', () => {
        const desktop = landscapeBudgetFor(false);
        const mobile = landscapeBudgetFor(true);
        expect(desktop.buildings).toBeLessThanOrEqual(120);
        expect(desktop.windows).toBeLessThanOrEqual(2500);
        expect(mobile.buildings).toBe(desktop.buildings / 2);
        expect(mobile.windows).toBe(desktop.windows / 2);
        expect(mobile.beacons).toBeLessThanOrEqual(desktop.beacons);
    });

    for (const mobile of [false, true]) {
        const label = mobile ? 'celular' : 'desktop';

        it(`layout no ${label}: contagens dentro do orçamento e sem NaN`, () => {
            const budget = landscapeBudgetFor(mobile);
            const layout = layoutSkyline(budget);
            expect(layout.buildings.length).toBe(budget.buildings);
            expect(layout.windows.length).toBeLessThanOrEqual(budget.windows);
            // A grade gera janelas de sobra: o sorteio enche o orçamento.
            expect(layout.windows.length).toBe(budget.windows);
            expect(layout.beacons.length).toBeLessThanOrEqual(budget.beacons);
            expect(layout.beacons.length).toBeGreaterThan(0);

            const half = budget.period / 2;
            for (const b of layout.buildings) {
                for (const value of [b.x, b.width, b.top])
                    expect(Number.isFinite(value)).toBe(true);
                expect(b.width).toBeGreaterThan(0);
                expect(b.top).toBeGreaterThan(-1);
                expect(b.top).toBeLessThan(-0.4);
                expect(b.x).toBeGreaterThan(-half - 0.2);
                expect(b.x).toBeLessThan(half + 0.2);
            }
            for (const w of layout.windows) {
                for (const value of [w.x, w.y, w.seed, w.warmth, w.level])
                    expect(Number.isFinite(value)).toBe(true);
                expect(w.y).toBeGreaterThan(-1);
                expect(w.y).toBeGreaterThan(LANDSCAPE_FLOOR);
                expect(w.level).toBeGreaterThan(0);
                expect(w.level).toBeLessThanOrEqual(1);
                // Nada do outro lado da emenda de repetição.
                expect(Math.abs(w.x)).toBeLessThan(half);
            }
            for (const beacon of layout.beacons) {
                for (const value of [beacon.x, beacon.y, beacon.phase])
                    expect(Number.isFinite(value)).toBe(true);
            }
        });
    }

    it('duas camadas, com torres altas de apartamento e blocos baixos', () => {
        const layout = layoutSkyline(landscapeBudgetFor(false));
        const back = layout.buildings.filter((b) => b.layer === 0);
        const front = layout.buildings.filter((b) => b.layer === 1);
        expect(back.length).toBeGreaterThan(0);
        expect(front.length).toBeGreaterThan(0);
        const towers = layout.buildings.filter((b) => b.kind === 'tower');
        const blocks = layout.buildings.filter((b) => b.kind === 'block');
        expect(towers.length).toBeGreaterThan(0);
        expect(blocks.length).toBeGreaterThan(0);
        const tallestTower = Math.max(...towers.map((b) => b.top));
        const tallestBlock = Math.max(...blocks.map((b) => b.top));
        expect(tallestTower).toBeGreaterThan(tallestBlock);
    });

    it('janelas ficam dentro de algum prédio da mesma camada', () => {
        const layout = layoutSkyline(landscapeBudgetFor(true));
        for (const w of layout.windows) {
            const inside = layout.buildings.some(
                (b) => b.layer === w.layer && Math.abs(w.x - b.x) <= b.width / 2 && w.y < b.top
            );
            expect(inside).toBe(true);
        }
    });

    it('é determinístico e respeita orçamento zero', () => {
        const budget = landscapeBudgetFor(false);
        expect(layoutSkyline(budget)).toEqual(layoutSkyline(budget));
        const empty = layoutSkyline({ ...budget, buildings: 0, windows: 0, beacons: 0 });
        expect(empty.buildings).toHaveLength(0);
        expect(empty.windows).toHaveLength(0);
        expect(empty.beacons).toHaveLength(0);
    });
});

describe('paleta da paisagem', () => {
    it('nunca usa preto ou branco puros', () => {
        for (const color of LANDSCAPE_PALETTE) {
            expect(color).toMatch(/^#[0-9a-f]{6}$/);
            expect(color).not.toBe('#000000');
            expect(color).not.toBe('#ffffff');
        }
        expect(RIDGE_COLORS[0]).toBe('#120a0e');
        expect(RIDGE_COLORS[RIDGE_COLORS.length - 1]).toBe('#0c070a');
        expect(RIM_COLOR).toBe('#6e0a1f');
    });
});
