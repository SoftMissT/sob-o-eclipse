import { createRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GM_RELEASE_CONFIG } from '../../config/gmReleaseConfig';
import type { ContentPackV1, ModuleId, UnlockedModuleContent } from '../../types/system';
import { applyGmPreviewOverrides, buildMergedCatalog } from '../../utils/contentStore';
import { isNavigableModule, SEALED_VAULT_ID, type SystemTargetId } from '../Sidebar';
import { ArsenalSection } from './ArsenalSection';
import { DiarioSection } from './DiarioSection';
import { DossieSection } from './DossieSection';
import { MundoSection } from './MundoSection';
import { SistemaSection } from './SistemaSection';

// Marcador de teste: simula conteúdo de pacote do Mestre para módulos selados.
const MARKER = 'MARCADOR-DE-PACOTE-SELADO';
const SEALED_IDS = GM_RELEASE_CONFIG.filter((m) => !m.released).map((m) => m.id);

const secretContent: UnlockedModuleContent = {
    summary: `${MARKER} resumo`,
    sections: [{ title: `${MARKER} título`, body: `${MARKER} corpo` }],
};

const pack: ContentPackV1 = {
    schema: 'content-pack.v1',
    packName: 'Pacote de teste',
    version: '0.0.1',
    unlockedModuleContent: Object.fromEntries(
        SEALED_IDS.map((id) => [id, secretContent])
    ) as Partial<Record<ModuleId, UnlockedModuleContent>>,
};

const catalog = buildMergedCatalog(pack);
const noop = () => {};

function renderSections(modules = GM_RELEASE_CONFIG.filter(isNavigableModule)) {
    return [
        renderToStaticMarkup(
            <DossieSection
                modules={modules}
                onOpenChapter={noop}
            />
        ),
        renderToStaticMarkup(<ArsenalSection modules={modules} />),
        renderToStaticMarkup(
            <MundoSection
                modules={modules}
                onOpenChapter={noop}
            />
        ),
        renderToStaticMarkup(
            <DiarioSection
                sessions={[]}
                modules={modules}
                onOpenChapter={noop}
            />
        ),
    ].join('\n');
}

function renderSistema(
    target: SystemTargetId,
    modules = GM_RELEASE_CONFIG.filter(isNavigableModule)
) {
    return renderToStaticMarkup(
        <SistemaSection
            modules={modules}
            target={target}
            requestedSubTab={null}
            catalog={catalog}
            hasPreviewOverrides={false}
            contentRef={createRef<HTMLDivElement>()}
            onSelectChapter={noop}
            onNavigateModule={noop}
            onOpenDataManager={noop}
            onOpenDiary={noop}
        />
    );
}

describe('gate anti-spoiler na página única', () => {
    it('nenhum capítulo do dossiê renderiza conteúdo de pacote de módulo selado', () => {
        const html = renderSections();
        expect(html).not.toContain(MARKER);
        // Dossiê Oni, Worldbuilding e Crônicas não são anunciados enquanto selados, e
        // o Arsenal é só armas (Pacto e Marca ficam na Câmara do Sistema): nenhum
        // registro selado aparece nas telas do portal.
        expect(html).not.toContain('Registro selado pelo Mestre');
    });

    it('os registros selados que saíram do Arsenal continuam na Câmara do Sistema', () => {
        const vault = renderSistema(SEALED_VAULT_ID);
        expect(vault).not.toContain(MARKER);
        expect(vault).toContain('Armas de Pacto');
        expect(vault).toContain('Marca &amp; Lâmina Carmesim');
    });

    it('a tela do Sistema mostra só o lacre para cada módulo selado e para a Câmara', () => {
        for (const id of [...SEALED_IDS, SEALED_VAULT_ID] as SystemTargetId[]) {
            const html = renderSistema(id);
            expect(html, id).not.toContain(MARKER);
        }
        expect(renderSistema('worldbuilding')).toContain('REGISTRO SELADO PELO MESTRE');
    });

    it('liberado na prévia, o registro vira link e o conteúdo só aparece no capítulo do Sistema', () => {
        const preview = applyGmPreviewOverrides(GM_RELEASE_CONFIG, { worldbuilding: true }).filter(
            isNavigableModule
        );

        const sectionsHtml = renderSections(preview);
        expect(sectionsHtml).not.toContain(MARKER);
        expect(sectionsHtml).toContain('Abrir no Sistema');

        // Controle positivo: o marcador é detectável quando o capítulo é aberto.
        expect(renderSistema('worldbuilding', preview)).toContain(MARKER);
    });

    it('o Arsenal esconde o anel quando o capítulo de armas é selado na prévia', () => {
        const preview = applyGmPreviewOverrides(GM_RELEASE_CONFIG, {
            'weapons-gear': false,
        }).filter(isNavigableModule);
        const html = renderToStaticMarkup(<ArsenalSection modules={preview} />);

        expect(html).not.toContain(MARKER);
        expect(html).not.toContain('arsenal-ring');
        expect(html).toContain('Registro selado pelo Mestre');
        // O Arsenal é só armas: sem respirações, grade de cores nem registros de outros módulos.
        for (const absent of [
            'Cores de Nichirin',
            'Respirações',
            'Armas de Pacto',
            'Marca &amp; L',
        ]) {
            expect(html, absent).not.toContain(absent);
        }

        // O registro selado de Armas & Equipamentos aparece no Sistema, só com o lacre.
        const sistema = renderSistema('weapons-gear', preview);
        expect(sistema).not.toContain(MARKER);
        expect(sistema).toContain('REGISTRO SELADO PELO MESTRE');
        expect(sistema).toContain('Armas &amp; Equipamentos');
    });
});

describe('abas de Oni em Origens & Classes', () => {
    // Marcador neutro: simula itens de Oni vindos de um pacote importado.
    const ONI_MARKER = 'MARCADOR-ITEM-LINHAGEM-SELADA';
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
    const oniCatalog = buildMergedCatalog(oniPack);

    const renderTab = (subTab: string, modules = GM_RELEASE_CONFIG.filter(isNavigableModule)) =>
        renderToStaticMarkup(
            <SistemaSection
                modules={modules}
                target="origins-specializations"
                requestedSubTab={subTab}
                catalog={oniCatalog}
                hasPreviewOverrides={false}
                contentRef={createRef<HTMLDivElement>()}
                onSelectChapter={noop}
                onNavigateModule={noop}
                onOpenDataManager={noop}
                onOpenDiary={noop}
            />
        );

    it('com o gate fechado, as abas de Oni mostram só o lacre, sem item nem contagem', () => {
        const sealedOni = applyGmPreviewOverrides(GM_RELEASE_CONFIG, { 'oni-dossier': false });
        const oniModule = sealedOni.find((m) => m.id === 'oni-dossier');
        expect(oniModule?.released).toBe(false);
        for (const subTab of ['oni-origins', 'oni-classes']) {
            const html = renderTab(subTab, sealedOni);
            expect(html, subTab).not.toContain(ONI_MARKER);
            expect(html, subTab).toContain('Linhagem Selada pelo Mestre');
            expect(html, subTab).toContain('Origens de Oni');
            expect(html, subTab).toContain('Classes de Oni');
            // Aba selada sem selo de contagem logo após o rótulo.
            expect(html, subTab).toContain('<span>Origens de Oni</span></button>');
            expect(html, subTab).toContain('<span>Classes de Oni</span></button>');
        }
        // As abas de Caçador continuam com 12 e 5, sem contar o item injetado.
        const hunter = renderTab('origins', sealedOni);
        expect(hunter).not.toContain(ONI_MARKER);
        expect(hunter).toContain('/ 12');
        expect(renderTab('specializations', sealedOni)).toContain('/ 05');
    });

    it('controle positivo: liberado na prévia, o item de Oni aparece na própria aba', () => {
        const preview = applyGmPreviewOverrides(GM_RELEASE_CONFIG, { 'oni-dossier': true }).filter(
            isNavigableModule
        );
        expect(renderTab('oni-classes', preview)).toContain(ONI_MARKER);
        expect(renderTab('oni-origins', preview)).toContain(ONI_MARKER);
        expect(renderTab('specializations', preview)).not.toContain(ONI_MARKER);
    });

    it('liberado e sem item de Oni, a aba mostra o estado vazio', () => {
        const preview = applyGmPreviewOverrides(GM_RELEASE_CONFIG, { 'oni-dossier': true }).filter(
            isNavigableModule
        );
        const base = buildMergedCatalog(null);
        const hunterOnlyCatalog = {
            ...base,
            origins: base.origins.filter((o) => (o.factionTrack ?? 'hunter') === 'hunter'),
            specializations: base.specializations.filter(
                (s) => (s.factionTrack ?? 'hunter') === 'hunter'
            ),
        };
        const html = renderToStaticMarkup(
            <SistemaSection
                modules={preview}
                target="origins-specializations"
                requestedSubTab="oni-classes"
                catalog={hunterOnlyCatalog}
                hasPreviewOverrides
                contentRef={createRef<HTMLDivElement>()}
                onSelectChapter={noop}
                onNavigateModule={noop}
                onOpenDataManager={noop}
                onOpenDiary={noop}
            />
        );
        expect(html).toContain('Nenhuma Classe de Oni cadastrada');
        expect(html).not.toContain('Linhagem Selada pelo Mestre');
    });
});
