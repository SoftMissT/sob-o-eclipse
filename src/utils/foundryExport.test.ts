import { describe, expect, it } from 'vitest';
import { GM_RELEASE_CONFIG } from '../config/gmReleaseConfig';
import { BREATHINGS_DATA } from '../data/breathings';
import { CORE_RULES_DATA } from '../data/coreRules';
import { DAMAGE_AND_STATUS_DATA } from '../data/damageAndStatus';
import { MANEUVERS_DATA } from '../data/maneuvers';
import { ORIGINS_DATA } from '../data/origins';
import { SPECIALIZATIONS_DATA } from '../data/specializations';
import { WEAPONS_AND_GEAR_DATA } from '../data/weaponsAndGear';
import {
    calculateDerivedStats,
    clampAttribute,
    createDefaultCharacterSheet,
    exportToFoundryCsb,
    exportToSobOEclipseV1,
    getPrimaryNr,
    getRankForLevel,
    getSecondaryNr,
    parseImportedCharacterJson,
    validateContentPackV1,
} from './foundryExport';
describe('Sob o Eclipse — Data Cardinalities & Anti-Spoiler Config', () => {
    it('has 14 modules: 9 released in Phase 1 and 5 sealed by default', () => {
        expect(GM_RELEASE_CONFIG).toHaveLength(14);
        const released = GM_RELEASE_CONFIG.filter((m) => m.released);
        const sealed = GM_RELEASE_CONFIG.filter((m) => !m.released);
        expect(released).toHaveLength(9);
        expect(sealed).toHaveLength(5);
    });
    it('has exact counts for rules data entities', () => {
        expect(CORE_RULES_DATA.attributes).toHaveLength(7);
        expect(CORE_RULES_DATA.actionTypes).toHaveLength(7);
        expect(MANEUVERS_DATA.maneuvers).toHaveLength(26);
        expect(DAMAGE_AND_STATUS_DATA.statuses).toHaveLength(19);
        expect(ORIGINS_DATA).toHaveLength(12);
        expect(SPECIALIZATIONS_DATA).toHaveLength(5);
        expect(WEAPONS_AND_GEAR_DATA.properties).toHaveLength(9);
        expect(WEAPONS_AND_GEAR_DATA.nichirinColors).toHaveLength(12);
        expect(BREATHINGS_DATA).toHaveLength(13);
    });
});
describe('Sob o Eclipse — Formulas & Stat Calculations', () => {
    it('clamps attributes strictly between 0 and 7', () => {
        expect(clampAttribute(-2)).toBe(0);
        expect(clampAttribute(5)).toBe(5);
        expect(clampAttribute(12)).toBe(7);
    });
    it('computes NR progression for primary and secondary breathings', () => {
        expect(getPrimaryNr(1)).toBe(1);
        expect(getPrimaryNr(4)).toBe(2);
        expect(getPrimaryNr(8)).toBe(3);
        expect(getPrimaryNr(12)).toBe(4);
        expect(getSecondaryNr(1)).toBe(0);
        expect(getSecondaryNr(2)).toBe(1);
        expect(getSecondaryNr(6)).toBe(2);
        expect(getSecondaryNr(10)).toBe(3);
        expect(getSecondaryNr(14)).toBe(4);
    });
    it('returns official ranks 1-14 and evaluation ranks 15-20', () => {
        expect(getRankForLevel(1)).toEqual({
            rankName: 'Aspirante',
            inEvaluation: false,
            foundryLevelKey: 'nvl_1',
        });
        expect(getRankForLevel(14)).toEqual({
            rankName: 'Hashira de Elite',
            inEvaluation: false,
            foundryLevelKey: 'nvl_14',
        });
        expect(getRankForLevel(17)).toEqual({
            rankName: 'Santo Marcial',
            inEvaluation: true,
            foundryLevelKey: 'nvl_14',
        });
    });
    it('computes PDV, PDR, Fôlego and Deslocamento correctly across levels', () => {
        const sheet = createDefaultCharacterSheet(
            ORIGINS_DATA,
            SPECIALIZATIONS_DATA,
            BREATHINGS_DATA,
            WEAPONS_AND_GEAR_DATA.nichirinColors
        );
        sheet.originId = 'artista-marcial'; // 16 PDV, 10 PDR
        sheet.specializationId = 'usuario-de-duas-respiracoes';
        sheet.level = 1;
        sheet.attributes = {
            VIT: 3,
            FOR: 4,
            DEX: 5,
            INT: 1,
            SAB: 2,
            CAR: 0,
            FDV: 3,
        };
        const lvl1 = calculateDerivedStats(sheet, ORIGINS_DATA, SPECIALIZATIONS_DATA);
        expect(lvl1.maxPdv).toBe(16 + 3);
        expect(lvl1.maxPdr).toBe(10 + 3);
        expect(lvl1.maxFolego).toBe(2 + 3);
        expect(lvl1.movementMeters).toBe(7 + 5);
        expect(lvl1.primaryNr).toBe(1);
        expect(lvl1.secondaryNr).toBe(0);
        sheet.level = 6;
        const lvl6 = calculateDerivedStats(sheet, ORIGINS_DATA, SPECIALIZATIONS_DATA);
        // Fórmula canônica: Nv6 * (basePdv 16 + VIT 3) = 114; PDR = (10+3) + 5*(1+3) = 33
        expect(lvl6.maxPdv).toBe(114);
        expect(lvl6.maxPdr).toBe(33);
        expect(lvl6.primaryNr).toBe(2);
        expect(lvl6.secondaryNr).toBe(2);

        // Exemplo canônico do Schema JSON (Artista Marcial Nv2, VIT 4, DEX 4, FDV 3)
        sheet.level = 2;
        sheet.attributes = {
            VIT: 4,
            FOR: 4,
            DEX: 4,
            INT: 2,
            SAB: 2,
            CAR: 2,
            FDV: 3,
        };
        const lvl2Example = calculateDerivedStats(sheet, ORIGINS_DATA, SPECIALIZATIONS_DATA);
        expect(lvl2Example.maxPdv).toBe(40);
        expect(lvl2Example.maxPdr).toBe(17);
        expect(lvl2Example.maxFolego).toBe(5);
        expect(lvl2Example.movementMeters).toBe(11);

        // Corpo Temperado (Nv 15+, em avaliação): +3m -> 10m + DEX (vs 7m + DEX no Nv 14)
        sheet.level = 14;
        expect(
            calculateDerivedStats(sheet, ORIGINS_DATA, SPECIALIZATIONS_DATA).movementMeters
        ).toBe(11);
        sheet.level = 15;
        expect(
            calculateDerivedStats(sheet, ORIGINS_DATA, SPECIALIZATIONS_DATA).movementMeters
        ).toBe(14);
    });
});
describe('Sob o Eclipse — Foundry VTT Export & Import Roundtrip', () => {
    it('emits exact CSB keys and roundtrips both v1 and foundry-csb JSONs', () => {
        const sheet = createDefaultCharacterSheet(
            ORIGINS_DATA,
            SPECIALIZATIONS_DATA,
            BREATHINGS_DATA,
            WEAPONS_AND_GEAR_DATA.nichirinColors
        );
        sheet.name = 'Han Seojun';
        sheet.playerName = 'Jogador Teste';
        sheet.level = 8;
        sheet.originId = 'tsuguko';
        sheet.specializationId = 'mestre-de-batalha';
        sheet.primaryBreathingId = 'trovao';
        sheet.nichirinColorId = 'vermelha';
        sheet.hitMode = 'FOR';
        sheet.attributes = {
            VIT: 4,
            FOR: 6,
            DEX: 5,
            INT: 2,
            SAB: 3,
            CAR: 1,
            FDV: 4,
        };
        const csb = exportToFoundryCsb(
            sheet,
            ORIGINS_DATA,
            SPECIALIZATIONS_DATA,
            BREATHINGS_DATA,
            WEAPONS_AND_GEAR_DATA.nichirinColors
        );
        expect(csb.type).toBe('character');
        expect(csb.system.props).toEqual({
            nvl_pj: 'nvl_8',
            atr_vit_valor_config: 4,
            atr_for_valor_config: 6,
            atr_dex_valor_config: 5,
            atr_int_valor_config: 2,
            atr_sab_valor_config: 3,
            atr_car_valor_config: 1,
            atr_fdv_valor_config: 4,
            origem_dropdown: 'origem_tsuguko',
            classe_escolhida: 'classe_mb',
            resp_escolhida: 'resp_slayer_trovao',
            metal_escolhido: 'metal_vermelha',
            acerto_label: 'acerto_label_for',
        });
        const parsedCsb = parseImportedCharacterJson(
            csb,
            ORIGINS_DATA,
            SPECIALIZATIONS_DATA,
            BREATHINGS_DATA,
            WEAPONS_AND_GEAR_DATA.nichirinColors
        );
        expect(parsedCsb.ok).toBe(true);
        if (parsedCsb.ok) {
            expect(parsedCsb.sourceFormat).toBe('foundry-csb');
            expect(parsedCsb.sheet.name).toBe('Han Seojun');
            expect(parsedCsb.sheet.originId).toBe('tsuguko');
            expect(parsedCsb.sheet.primaryBreathingId).toBe('trovao');
            expect(parsedCsb.sheet.nichirinColorId).toBe('vermelha');
            expect(parsedCsb.sheet.hitMode).toBe('FOR');
        }
        const v1 = exportToSobOEclipseV1(sheet, ORIGINS_DATA, SPECIALIZATIONS_DATA);
        const parsedV1 = parseImportedCharacterJson(
            v1,
            ORIGINS_DATA,
            SPECIALIZATIONS_DATA,
            BREATHINGS_DATA,
            WEAPONS_AND_GEAR_DATA.nichirinColors
        );
        expect(parsedV1.ok).toBe(true);
        if (parsedV1.ok) {
            expect(parsedV1.sourceFormat).toBe('v1');
            expect(parsedV1.sheet.level).toBe(8);
        }
    });
    it('validates content-pack.v1.json and rejects invalid packs', () => {
        const valid = validateContentPackV1({
            schema: 'content-pack.v1',
            packName: 'Pacote Completo',
            version: '1.0.0',
            breathings: [],
        });
        expect(valid.ok).toBe(true);
        const invalid = validateContentPackV1({
            schema: 'wrong-schema',
            packName: 'X',
            version: '1.0.0',
        });
        expect(invalid.ok).toBe(false);
    });
});
