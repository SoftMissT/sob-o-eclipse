import { createRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GM_RELEASE_CONFIG } from '../../config/gmReleaseConfig';
import type { ContentPackV1, ModuleId, ModuleReleaseConfig } from '../../types/system';
import {
    applyGmPreviewOverrides,
    buildMergedCatalog,
    type MergedSystemCatalog,
} from '../../utils/contentStore';
import { GlobalSearchModal } from '../GlobalSearchModal';
import {
    ChapterTabStrip,
    isListedModule,
    isNavigableModule,
    SEALED_VAULT_ID,
    SystemIndex,
    type SystemTargetId,
} from '../Sidebar';
import { DiarioSection } from './DiarioSection';
import { DossieSection } from './DossieSection';
import { MundoSection } from './MundoSection';
import { SistemaSection } from './SistemaSection';

// Selados que o Mestre não anuncia; Pacto e Marca continuam anunciados no lacre.
const UNLISTED: readonly ModuleId[] = [
    'player-system',
    'oni-dossier',
    'worldbuilding',
    'chronicles',
];
const ANNOUNCED_SEALED: readonly ModuleId[] = ['pact-weapons', 'crimson-mark'];

const noop = () => {};
const escapeHtml = (text: string) => text.replace(/&/g, '&amp;');
const configOf = (id: ModuleId) => GM_RELEASE_CONFIG.find((m) => m.id === id)!;
const titleOf = (id: ModuleId) => escapeHtml(configOf(id).title);

/**
 * Mesmo caminho do App: prévia do Mestre sobre o gmReleaseConfig e depois o filtro
 * de navModules. Parte de todos os seis selados para não depender do config atual.
 */
function modulesWith(overrides: Partial<Record<ModuleId, boolean>> = {}): ModuleReleaseConfig[] {
    const sealed = Object.fromEntries([...UNLISTED, ...ANNOUNCED_SEALED].map((id) => [id, false]));
    return applyGmPreviewOverrides(GM_RELEASE_CONFIG, { ...sealed, ...overrides }).filter(
        isNavigableModule
    );
}

// Marcador neutro: simula itens de Oni vindos de um pacote importado.
const ONI_MARKER = 'MARCADOR-LISTAGEM-LINHAGEM-SELADA';
const oniPack: ContentPackV1 = {
    schema: 'content-pack.v1',
    packName: 'Pacote de teste',
    version: '0.0.1',
    origins: [
        {
            id: 'listagem-origem-selada',
            rollNumber: 99,
            foundryKey: 'listagem_origem',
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
            id: 'listagem-classe-selada',
            foundryKey: 'listagem_classe',
            name: `${ONI_MARKER} classe`,
            factionTrack: 'oni',
            summary: ONI_MARKER,
            ranks: [{ rank: 'C', description: ONI_MARKER }],
        },
    ],
};
const oniCatalog = buildMergedCatalog(oniPack);

function renderSistema(
    modules: ModuleReleaseConfig[],
    target: SystemTargetId,
    requestedSubTab: string | null = null,
    catalog: MergedSystemCatalog = oniCatalog
) {
    return renderToStaticMarkup(
        <SistemaSection
            modules={modules}
            target={target}
            requestedSubTab={requestedSubTab}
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

const renderIndex = (modules: ModuleReleaseConfig[]) =>
    renderToStaticMarkup(
        <SystemIndex
            modules={modules}
            activeTarget="overview"
            onSelect={noop}
            hasPreviewOverrides={false}
        />
    );

const renderStrip = (modules: ModuleReleaseConfig[]) =>
    renderToStaticMarkup(
        <ChapterTabStrip
            modules={modules}
            activeTarget="overview"
            onSelect={noop}
        />
    );

const renderDossie = (modules: ModuleReleaseConfig[]) =>
    renderToStaticMarkup(
        <DossieSection
            modules={modules}
            onOpenChapter={noop}
        />
    );

const renderMundo = (modules: ModuleReleaseConfig[]) =>
    renderToStaticMarkup(
        <MundoSection
            modules={modules}
            onOpenChapter={noop}
        />
    );

const renderDiario = (modules: ModuleReleaseConfig[]) =>
    renderToStaticMarkup(
        <DiarioSection
            sessions={[]}
            modules={modules}
            onOpenChapter={noop}
        />
    );

const renderSearch = (modules: ModuleReleaseConfig[]) =>
    renderToStaticMarkup(
        <GlobalSearchModal
            isOpen
            onClose={noop}
            modules={modules}
            catalog={buildMergedCatalog(null)}
            onNavigate={noop}
        />
    );

describe('isListedModule', () => {
    it('esconde só os não anunciados enquanto selados; liberado sempre lista', () => {
        for (const id of UNLISTED) {
            expect(isListedModule({ ...configOf(id), released: false }), id).toBe(false);
            expect(isListedModule({ ...configOf(id), released: true }), id).toBe(true);
        }
        for (const id of ANNOUNCED_SEALED) {
            expect(isListedModule({ ...configOf(id), released: false }), id).toBe(true);
        }
    });
});

describe('selados não anunciados ficam fora das listas do site', () => {
    const modules = modulesWith();

    it('índice, faixa e Câmara do Sistema mostram só Pacto e Marca como selados', () => {
        const index = renderIndex(modules);
        const strip = renderStrip(modules);
        const vault = renderSistema(modules, SEALED_VAULT_ID);

        expect(index).toContain('Selados (2)');
        expect(strip).toContain('Selados (2)');
        expect(vault).toContain('2 SELADOS');
        for (const id of ANNOUNCED_SEALED) {
            expect(index, id).toContain(titleOf(id));
            expect(vault, id).toContain(titleOf(id));
        }
        for (const id of UNLISTED) {
            expect(index, id).not.toContain(titleOf(id));
            expect(strip, id).not.toContain(titleOf(id));
            expect(vault, id).not.toContain(titleOf(id));
        }
    });

    it('a visão geral do Sistema também não anuncia os quatro', () => {
        const overview = renderSistema(modules, 'overview');

        expect(overview).toContain('Câmara de Registros Selados (2)');
        for (const id of UNLISTED) {
            expect(overview, id).not.toContain(titleOf(id));
        }
    });

    it('Dossiê, Mundo e Sessões não mostram registro selado nem bloco vazio', () => {
        const dossie = renderDossie(modules);
        const mundo = renderMundo(modules);
        const diario = renderDiario(modules);

        for (const html of [dossie, mundo, diario]) {
            expect(html).not.toContain('Registro selado pelo Mestre');
            for (const id of UNLISTED) expect(html, id).not.toContain(titleOf(id));
        }
        // Mundo: sem registro, a ficha censurada ocupa a linha e não sobra coluna vazia.
        expect(mundo).not.toContain('lg:col-span-5');
        expect(mundo).toContain('lg:col-span-12');
        // A página pública de Sessões continua no ar.
        expect(diario).toContain('id="sessoes"');
        expect(diario).toContain('Sem relatos publicados');
    });

    it('a busca global não indexa nenhum deles', () => {
        const search = renderSearch(modules);
        expect(search).toContain('Abrir seção');
        for (const id of [...UNLISTED, ...ANNOUNCED_SEALED]) {
            expect(search, id).not.toContain(titleOf(id));
        }
    });

    it('o RulesSectionView recebe a lista completa: a aba de Oni lê o aviso do oni-dossier', () => {
        // Se a lista chegasse filtrada, o painel cairia no texto genérico do SealedOniPanel.
        const html = renderSistema(modules, 'origins-specializations', 'oni-classes');
        expect(html).toContain('Linhagem Selada pelo Mestre');
        expect(html).toContain(escapeHtml(configOf('oni-dossier').sealNotice));
        expect(html).not.toContain(ONI_MARKER);
    });
});

describe('com o oni-dossier liberado, as abas de Oni destravam e o módulo volta às listas', () => {
    // Prévia do Data Manager e liberação definitiva (released: true no config) chegam
    // ao site pelo mesmo campo; os dois caminhos são cobertos.
    const viaPreview = modulesWith({ 'oni-dossier': true });
    const viaConfig = modulesWith().map((m) =>
        m.id === 'oni-dossier' ? { ...m, released: true } : m
    );

    for (const [label, modules] of [
        ['prévia do Mestre', viaPreview],
        ['gmReleaseConfig', viaConfig],
    ] as const) {
        it(`${label}: Origens e Classes de Oni mostram os itens do pacote`, () => {
            for (const subTab of ['oni-origins', 'oni-classes']) {
                const html = renderSistema(modules, 'origins-specializations', subTab);
                expect(html, subTab).toContain(ONI_MARKER);
                expect(html, subTab).not.toContain('Linhagem Selada pelo Mestre');
            }
        });

        it(`${label}: Dossiê Oni entra no índice como capítulo, no Dossiê e na busca`, () => {
            const index = renderIndex(modules);
            expect(index).toContain(titleOf('oni-dossier'));
            // Continua fora do grupo de selados: só Pacto e Marca seguem lá.
            expect(index).toContain('Selados (2)');
            expect(renderStrip(modules)).toContain(titleOf('oni-dossier'));

            const dossie = renderDossie(modules);
            expect(dossie).toContain(titleOf('oni-dossier'));
            expect(dossie).toContain('Registro liberado');
            expect(dossie).toContain('Abrir no Sistema');

            expect(renderSearch(modules)).toContain(titleOf('oni-dossier'));
        });
    }

    it('os outros não anunciados continuam fora', () => {
        const index = renderIndex(viaPreview);
        for (const id of UNLISTED.filter((id) => id !== 'oni-dossier')) {
            expect(index, id).not.toContain(titleOf(id));
        }
    });
});

describe('cada módulo não anunciado reaparece quando liberado', () => {
    const recordScreens: Partial<Record<ModuleId, (modules: ModuleReleaseConfig[]) => string>> = {
        'oni-dossier': renderDossie,
        worldbuilding: renderMundo,
        chronicles: renderDiario,
    };

    for (const id of UNLISTED) {
        it(id, () => {
            const modules = modulesWith({ [id]: true });
            expect(renderIndex(modules)).toContain(titleOf(id));
            expect(renderSearch(modules)).toContain(titleOf(id));

            const renderScreen = recordScreens[id];
            if (renderScreen) {
                const html = renderScreen(modules);
                expect(html).toContain(titleOf(id));
                expect(html).toContain('Abrir no Sistema');
            }
        });
    }

    it('Mundo volta às duas colunas quando o Worldbuilding é liberado', () => {
        const mundo = renderMundo(modulesWith({ worldbuilding: true }));
        expect(mundo).toContain('lg:col-span-7');
        expect(mundo).toContain('lg:col-span-5');
    });
});
