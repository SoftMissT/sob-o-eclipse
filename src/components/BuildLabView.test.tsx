import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GM_RELEASE_CONFIG } from '../config/gmReleaseConfig';
import type { ContentPackV1, ModuleReleaseConfig } from '../types/system';
import { applyGmPreviewOverrides, buildMergedCatalog } from '../utils/contentStore';
import { createDefaultCharacterSheet, parseImportedCharacterJson } from '../utils/foundryExport';
import {
    BuildLabView,
    buildLabOptions,
    coerceSheetToOptions,
    isOniDossierReleased,
} from './BuildLabView';

// Marcador neutro: simula origem e classe de Oni vindas de um pacote importado.
const ONI_MARKER = 'MARCADOR-LAB-LINHAGEM-SELADA';
const oniPack: ContentPackV1 = {
    schema: 'content-pack.v1',
    packName: 'Pacote de teste',
    version: '0.0.1',
    origins: [
        {
            id: 'teste-origem-selada',
            rollNumber: 99,
            foundryKey: 'teste_origem',
            name: `${ONI_MARKER} origem`,
            factionTrack: 'oni',
            basePdv: 1,
            basePdr: 1,
            summary: ONI_MARKER,
            abilities: [],
        },
    ],
    specializations: [
        {
            id: 'teste-classe-selada',
            foundryKey: 'teste_classe',
            name: `${ONI_MARKER} classe`,
            factionTrack: 'oni',
            summary: ONI_MARKER,
            ranks: [{ rank: 'C', description: ONI_MARKER }],
        },
    ],
};
const merged = buildMergedCatalog(oniPack);
// Pior caso: o item de Oni em primeiro, onde a ficha padrão pegaria a primeira opção.
const oniFirst = {
    ...merged,
    origins: [
        ...merged.origins.filter((o) => o.factionTrack === 'oni'),
        ...merged.origins.filter((o) => o.factionTrack !== 'oni'),
    ],
    specializations: [
        ...merged.specializations.filter((s) => s.factionTrack === 'oni'),
        ...merged.specializations.filter((s) => s.factionTrack !== 'oni'),
    ],
};
const closedModules: ModuleReleaseConfig[] = applyGmPreviewOverrides(GM_RELEASE_CONFIG, {
    'oni-dossier': false,
});
const openModules: ModuleReleaseConfig[] = applyGmPreviewOverrides(GM_RELEASE_CONFIG, {
    'oni-dossier': true,
});

describe('Lab de Builds: gate do oni-dossier nas opções de origem e classe', () => {
    it('o gate segue o módulo: fechado, ausente ou liberado', () => {
        expect(isOniDossierReleased(closedModules)).toBe(false);
        expect(isOniDossierReleased(GM_RELEASE_CONFIG.filter((m) => m.id !== 'oni-dossier'))).toBe(
            false
        );
        expect(isOniDossierReleased(openModules)).toBe(true);
    });

    it('com o gate fechado, itens de Oni saem das opções; sem campo, o item conta como Caçador', () => {
        const closed = buildLabOptions(oniFirst, false);
        expect(closed.origins.some((o) => o.factionTrack === 'oni')).toBe(false);
        expect(closed.specializations.some((s) => s.factionTrack === 'oni')).toBe(false);
        const noField = { ...merged.origins[0], id: 'sem-campo', factionTrack: undefined };
        expect(
            buildLabOptions({ origins: [noField], specializations: [] }, false).origins
        ).toHaveLength(1);

        const open = buildLabOptions(oniFirst, true);
        expect(open.origins.some((o) => o.id === 'teste-origem-selada')).toBe(true);
        expect(open.specializations.some((s) => s.id === 'teste-classe-selada')).toBe(true);
    });

    it('valor já salvo apontando para Oni cai na primeira opção visível', () => {
        const options = buildLabOptions(oniFirst, false);
        const saved = {
            ...createDefaultCharacterSheet(
                options.origins,
                options.specializations,
                merged.breathings,
                merged.nichirinColors
            ),
            originId: 'teste-origem-selada',
            specializationId: 'teste-classe-selada',
        };
        const fixed = coerceSheetToOptions(saved, options);
        expect(fixed.originId).toBe(options.origins[0].id);
        expect(fixed.specializationId).toBe(options.specializations[0].id);
        // Com o gate aberto, o mesmo valor salvo continua valendo.
        expect(coerceSheetToOptions(saved, buildLabOptions(oniFirst, true))).toBe(saved);
    });

    it('ficha importada com id (v1) ou foundryKey (CSB) de Oni não exibe o item com o gate fechado', () => {
        // O import aceita o item porque valida contra o catálogo inteiro; o Lab filtra na entrada.
        const full = [
            oniFirst.origins,
            oniFirst.specializations,
            merged.breathings,
            merged.nichirinColors,
        ] as const;
        const v1 = parseImportedCharacterJson(
            {
                schema: 'sob-o-eclipse-actor.v1',
                character: {
                    originId: 'teste-origem-selada',
                    specializationId: 'teste-classe-selada',
                },
            },
            ...full
        );
        const csb = parseImportedCharacterJson(
            {
                type: 'character',
                name: 'Teste CSB',
                system: {
                    props: { origem_dropdown: 'teste_origem', classe_escolhida: 'teste_classe' },
                },
            },
            ...full
        );
        const closed = buildLabOptions(oniFirst, false);
        for (const parsed of [v1, csb]) {
            expect(parsed.ok).toBe(true);
            if (!parsed.ok) continue;
            expect(parsed.sheet.originId).toBe('teste-origem-selada');
            const shown = coerceSheetToOptions(parsed.sheet, closed);
            expect(closed.origins.some((o) => o.id === shown.originId)).toBe(true);
            expect(closed.specializations.some((s) => s.id === shown.specializationId)).toBe(true);
            expect(shown.originId).not.toBe('teste-origem-selada');
            expect(shown.specializationId).not.toBe('teste-classe-selada');
        }
    });

    it('o Lab renderizado com o gate fechado não mostra nem oferece o item de Oni', () => {
        const html = renderToStaticMarkup(
            <BuildLabView
                catalog={oniFirst}
                modules={closedModules}
            />
        );
        expect(html).not.toContain(ONI_MARKER);
        expect(html).not.toContain('teste-origem-selada');
        expect(html).not.toContain('teste-classe-selada');

        const openHtml = renderToStaticMarkup(
            <BuildLabView
                catalog={oniFirst}
                modules={openModules}
            />
        );
        expect(openHtml).toContain('value="teste-origem-selada"');
    });
});
