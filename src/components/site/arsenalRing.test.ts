import { describe, expect, it } from 'vitest';
import { WEAPONS_AND_GEAR_DATA } from '../../data/weaponsAndGear';
import {
    activeIndexFor,
    angleFromProgress,
    BASE_BLADE_COLOR,
    buildArsenalRing,
    decayVelocity,
    formatRingCounter,
    itemDepth,
    MISSING_TEXT,
    nearestAngleForIndex,
    pinProgress,
    relaxResidual,
    ringAngle,
    ringRadius,
    ringRadiusFactor,
    ringStep,
    settleAfterDrag,
    settleAfterScroll,
    snapAngle,
    stepRing,
    type RingMotion,
} from './arsenalRing';

const { basicArsenal, nichirinColors } = WEAPONS_AND_GEAR_DATA;

describe('buildArsenalRing', () => {
    const ring = buildArsenalRing();

    it('começa com as 7 armas 3D aprovadas, seguidas da katana base e lâminas Nichirin', () => {
        expect(ring).toHaveLength(8 + nichirinColors.length);
        expect(ring[0]).toMatchObject({
            id: 'bastao-triplo-mecanico',
            name: 'Bastão Triplo Mecânico',
        });
        expect(ring[0].model).toMatch(/bastao-triplo\.glb$/);
        expect(ring[0].src).toMatch(/-loop\.webp$/);
        expect(ring[1]).toMatchObject({
            id: 'extase-tesoura',
            name: 'Êxtase · Tesoura da Névoa Sagrada',
        });
        expect(ring[1].model).toMatch(/extase-tesoura\.glb$/);
        expect(ring[2]).toMatchObject({
            id: 'correntes-de-jade',
            name: 'Correntes de Jade Ceifadoras de Chi',
        });
        expect(ring[2].model).toMatch(/correntes-de-jade\.glb$/);
        expect(ring[3]).toMatchObject({
            id: 'imperators-edge',
            name: "Imperator's Edge · Estandarte das Cem Legiões",
        });
        expect(ring[3].model).toMatch(/imperators-edge\.glb$/);
        expect(ring[4]).toMatchObject({
            id: 'weal-and-woe',
            name: 'Weal and Woe · Lanças Gêmeas de Obsidiana',
        });
        expect(ring[4].model).toMatch(/weal-and-woe\.glb$/);
        expect(ring[5]).toMatchObject({
            id: 'orochimaru-jakkojin',
            name: 'Orochimaru Jakkojin · Serpente do Dia Fechado',
        });
        expect(ring[5].model).toMatch(/orochimaru-jakkojin\.glb$/);
        expect(ring[6]).toMatchObject({
            id: 'leque-cartografico',
            name: 'Leque de Guerra Cartográfico Dourado',
        });
        expect(ring[6].model).toMatch(/leque-cartografico\.glb$/);
        expect(ring[7].id).toBe('katana');
        expect(ring.slice(8).map((item) => item.slug)).toEqual(
            nichirinColors.map((color) => color.slug)
        );
    });

    it('não repete ids nem cores de Nichirin', () => {
        expect(new Set(ring.map((item) => item.id)).size).toBe(ring.length);
        expect(new Set(ring.slice(8).map((item) => item.color)).size).toBe(nichirinColors.length);
    });

    it('usa o catálogo público para a katana e as lâminas Nichirin', () => {
        const katana = basicArsenal.find((weapon) => weapon.id === 'katana');
        expect(ring[7]).toEqual({
            id: 'katana',
            name: katana?.name,
            note: katana?.note,
            color: BASE_BLADE_COLOR,
        });

        nichirinColors.forEach((color, index) => {
            expect(ring[index + 8]).toEqual({
                id: `nichirin-${color.id}`,
                name: color.name,
                note: color.note,
                color: color.swatchHex,
                slug: color.slug,
            });
        });

        const allowed = new Set(['id', 'name', 'note', 'color', 'slug', 'src']);
        for (const item of ring.slice(7)) {
            expect(
                Object.keys(item).every((key) => allowed.has(key)),
                item.id
            ).toBe(true);
            expect(item.src).toBeUndefined();
        }
    });

    it('o marcador de texto ausente é "A DEFINIR"', () => {
        expect(MISSING_TEXT).toBe('A DEFINIR');
        for (const item of ring) {
            expect(item.name.trim().length).toBeGreaterThan(0);
            expect(item.note.trim().length).toBeGreaterThan(0);
        }
    });
});

describe('geometria do anel', () => {
    it('passo e raio crescem com o número de itens e a largura', () => {
        expect(ringStep(13)).toBeCloseTo(360 / 13);
        expect(ringStep(0)).toBe(0);
        expect(ringRadiusFactor(13)).toBeGreaterThan(ringRadiusFactor(8));
        expect(ringRadius(13, 120)).toBeCloseTo(120 * ringRadiusFactor(13));
        expect(ringRadius(13, 160)).toBeGreaterThan(ringRadius(13, 120));
        // Itens vizinhos não se sobrepõem: corda >= largura.
        const r = ringRadius(13, 100);
        const chord = 2 * r * Math.sin(Math.PI / 13);
        expect(chord).toBeGreaterThanOrEqual(100);
        expect(ringRadiusFactor(2)).toBe(1);
    });

    it('item ativo é o mais perto da frente, para qualquer ângulo', () => {
        const step = ringStep(13);
        expect(activeIndexFor(0, 13)).toBe(0);
        expect(activeIndexFor(step * 2, 13)).toBe(2);
        expect(activeIndexFor(step * 2.4, 13)).toBe(2);
        expect(activeIndexFor(step * 2.6, 13)).toBe(3);
        expect(activeIndexFor(-step, 13)).toBe(12);
        expect(activeIndexFor(360 + step, 13)).toBe(1);
        expect(activeIndexFor(-720 - step * 3, 13)).toBe(10);
        expect(activeIndexFor(45, 0)).toBe(0);
    });

    it('encaixa no item mais próximo sem dar a volta longa', () => {
        const step = ringStep(13);
        expect(snapAngle(step * 4.3, 13)).toBeCloseTo(step * 4);
        expect(snapAngle(step * 4.7, 13)).toBeCloseTo(step * 5);
        expect(snapAngle(-step * 0.6, 13)).toBeCloseTo(-step);
        expect(snapAngle(725, 13)).toBeCloseTo(Math.round(725 / step) * step);
        expect(nearestAngleForIndex(1, 350, 13)).toBeCloseTo(360 + step);
        expect(nearestAngleForIndex(12, 0, 13)).toBeCloseTo(-step);
    });

    it('profundidade vai de 1 na frente a 0 atrás, pelo cosseno', () => {
        expect(itemDepth(0, 0, 12)).toBeCloseTo(1);
        expect(itemDepth(6, 0, 12)).toBeCloseTo(0);
        expect(itemDepth(3, 0, 12)).toBeCloseTo(0.5);
        expect(itemDepth(3, 90, 12)).toBeCloseTo(1);
        expect(itemDepth(1, 0, 12)).toBeGreaterThan(itemDepth(2, 0, 12));
    });

    it('rolagem vira ângulo do primeiro ao último item, presa em 0..1', () => {
        const step = ringStep(13);
        expect(angleFromProgress(0, 13)).toBe(0);
        expect(angleFromProgress(1, 13)).toBeCloseTo(12 * step);
        expect(angleFromProgress(0.5, 13)).toBeCloseTo(6 * step);
        expect(angleFromProgress(-2, 13)).toBe(0);
        expect(angleFromProgress(9, 13)).toBeCloseTo(12 * step);
        expect(angleFromProgress(Number.NaN, 13)).toBe(0);
    });

    it('progresso do trilho pinado conta a partir do header', () => {
        // Trilho de 3000 px, janela 800 px, header 56 px: percurso de 2256 px.
        expect(pinProgress(500, 3000, 800, 56)).toBe(0);
        expect(pinProgress(56, 3000, 800, 56)).toBe(0);
        expect(pinProgress(56 - 1128, 3000, 800, 56)).toBeCloseTo(0.5);
        expect(pinProgress(-5000, 3000, 800, 56)).toBe(1);
        expect(pinProgress(0, 500, 800, 56)).toBe(0);
    });

    it('encaixes da rolagem não acumulam: topo mostra a primeira arma e o fim, a última', () => {
        const n = 13;
        const step = ringStep(n);
        let motion: RingMotion = { userOffset: 0, residual: 0 };
        let pa = 0;
        const scrollTo = (progress: number) => {
            const next = angleFromProgress(progress, n);
            motion = { ...motion, residual: relaxResidual(motion.residual, next - pa) };
            pa = next;
        };
        // Paradas arbitrárias com encaixe depois de cada uma, sem arrasto.
        for (const stop of [0.03, 0.09, 0.14, 0.52, 0.47, 0.91, 0.33, 0.06]) {
            scrollTo(stop);
            motion = settleAfterScroll(pa, motion, n);
            expect(motion.userOffset).toBe(0);
            expect(Math.abs(motion.residual)).toBeLessThanOrEqual(step / 2 + 1e-9);
            expect(activeIndexFor(ringAngle(pa, motion), n)).toBe(activeIndexFor(pa, n));
        }
        scrollTo(0);
        expect(activeIndexFor(ringAngle(pa, motion), n)).toBe(0);
        scrollTo(1);
        expect(activeIndexFor(ringAngle(pa, motion), n)).toBe(n - 1);
    });

    it('o residual some na mesma medida da rolagem, sem trocar de sinal', () => {
        expect(relaxResidual(10, 4)).toBe(6);
        expect(relaxResidual(10, -4)).toBe(6);
        expect(relaxResidual(-10, 25)).toBe(0);
        expect(relaxResidual(0, 3)).toBe(0);
    });

    it('arrasto e botões viram passos inteiros sobre a posição da rolagem', () => {
        const n = 13;
        const step = ringStep(n);
        const pa = step * 4.3;
        const dragged = settleAfterDrag(pa + step * 1.8, pa, n);
        expect(dragged.userOffset / step).toBeCloseTo(2);
        expect(activeIndexFor(ringAngle(pa, dragged), n)).toBe(6);

        const back = stepRing(pa, dragged, -1, n);
        expect(back.userOffset / step).toBeCloseTo(1);
        expect(activeIndexFor(ringAngle(pa, back), n)).toBe(5);

        // Rolar de volta ao topo mantém o deslocamento escolhido pelo usuário.
        expect(activeIndexFor(ringAngle(0, { ...back, residual: 0 }), n)).toBe(1);
    });

    it('inércia decai com o tempo e contador tem dois dígitos', () => {
        expect(Math.abs(decayVelocity(1, 16))).toBeLessThan(1);
        expect(decayVelocity(1, 160)).toBeLessThan(decayVelocity(1, 16));
        expect(decayVelocity(-1, 16)).toBeLessThan(0);
        expect(formatRingCounter(2, 13)).toBe('03 / 13');
        expect(formatRingCounter(0, 9)).toBe('01 / 09');
    });
});
