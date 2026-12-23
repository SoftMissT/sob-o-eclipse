import { describe, expect, it } from 'vitest';
import {
    AETHERION_COLORS,
    AETHERION_COMBOS,
    AETHERION_LEGACY_METALS,
    AETHERION_STAGES,
} from '../data/aetherionGuide';
import { loadLocalSealedTerms } from '../test-utils/sealedTerms';
import { computeAetherionBuild } from './aetherionCalc';

describe('aetherionCalc: motor de regras v3.1', () => {
    it('atinge o teto absoluto de +51 PDR com Rosa Nv 4 + Identidade + Batismo Mestre', () => {
        const res = computeAetherionBuild({
            colorId: 'rosa',
            stageIndex: 3,
            baptismPdr: 5,
            breathingLevel: 4,
        });
        expect(res.totalPdr).toBe(51);
        expect(res.rosaPdr).toBe(16);
        expect(res.pdrReduction).toBe(1);
    });

    it('acumula Cinza + Identidade para -2 PDR em Formas', () => {
        const res = computeAetherionBuild({
            colorId: 'cinza',
            stageIndex: 3,
            baptismPdr: 0,
            breathingLevel: 1,
        });
        expect(res.pdrReduction).toBe(2);
    });

    it('calcula Dourada em Identidade com +5 Acerto e 3 golpes no Dom', () => {
        const res = computeAetherionBuild({
            colorId: 'dourada',
            stageIndex: 3,
            baptismPdr: 0,
            breathingLevel: 2,
        });
        expect(res.bonusHit).toBe(5);
        expect(res.hitDetail).toContain('3 golpes');
    });

    it('calcula Roxa em Identidade com 50% -> 75% de supressão', () => {
        const res = computeAetherionBuild({
            colorId: 'roxa',
            stageIndex: 3,
            baptismPdr: 0,
            breathingLevel: 4,
        });
        expect(res.suppressionBase).toBe(50);
        expect(res.suppressionWithInterference).toBe(75);
    });

    it('aplica trava da Cor Preta contra cópia duplicada e cópia de outra Preta', () => {
        const dup = computeAetherionBuild({
            colorId: 'preta',
            stageIndex: 3,
            baptismPdr: 0,
            breathingLevel: 4,
            blackCopy1Id: 'dourada',
            blackCopy2Id: 'dourada',
        });
        expect(dup.duplicateCopyWarning).toBe(true);
        expect(dup.activeCopies).toEqual(['dourada']);

        const dual = computeAetherionBuild({
            colorId: 'preta',
            stageIndex: 3,
            baptismPdr: 5,
            breathingLevel: 4,
            blackCopy1Id: 'cinza',
            blackCopy2Id: 'rosa',
        });
        expect(dual.activeCopies).toEqual(['cinza', 'rosa']);
        expect(dual.pdrReduction).toBe(2);
        expect(dual.totalPdr).toBe(51);
    });

    it('catálogo público de Aetherion tem 12 cores, 4 estágios, 8 combos e zero termos selados', () => {
        expect(AETHERION_COLORS).toHaveLength(12);
        expect(AETHERION_STAGES).toHaveLength(4);
        expect(AETHERION_COMBOS).toHaveLength(8);
        expect(AETHERION_LEGACY_METALS).toHaveLength(6);

        const serialized = JSON.stringify({
            AETHERION_COLORS,
            AETHERION_STAGES,
            AETHERION_COMBOS,
            AETHERION_LEGACY_METALS,
        }).toLowerCase();

        for (const term of loadLocalSealedTerms()) {
            expect(serialized).not.toContain(term.toLowerCase());
        }
    });
});
