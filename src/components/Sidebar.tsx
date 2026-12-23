import { Lock } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ModuleId, ModuleReleaseConfig } from '../types/system';

/** Destino do grupo "Selados" dentro do Sistema. */
export const SEALED_VAULT_ID = 'sealed-vault';
export type SystemTargetId = ModuleId | typeof SEALED_VAULT_ID;

/**
 * Módulos que continuam em GM_RELEASE_CONFIG mas não fazem parte do site
 * da campanha (o criador de ficha saiu da interface).
 */
const HIDDEN_MODULE_IDS: ReadonlySet<ModuleId> = new Set([]);

export function isNavigableModuleId(id: ModuleId): boolean {
    return !HIDDEN_MODULE_IDS.has(id);
}

export function isNavigableModule(mod: ModuleReleaseConfig): boolean {
    return isNavigableModuleId(mod.id);
}

/**
 * Módulos que o Mestre não anuncia enquanto estão selados: ficam fora do índice,
 * da faixa, da Câmara e dos registros das telas. Não é uma segunda chave de
 * liberação: com released: true (gmReleaseConfig ou prévia do Data Manager)
 * voltam a aparecer como qualquer capítulo liberado.
 */
const UNLISTED_WHILE_SEALED: ReadonlySet<ModuleId> = new Set<ModuleId>([
    'player-system',
    'oni-dossier',
    'worldbuilding',
    'chronicles',
]);

/**
 * Pode aparecer em listas do site: liberado, ou selado e anunciado. Serve só para
 * listar; os gates (ex.: oni-dossier em RulesSectionView) continuam lendo a lista
 * completa de módulos.
 */
export function isListedModule(mod: ModuleReleaseConfig): boolean {
    return mod.released === true || !UNLISTED_WHILE_SEALED.has(mod.id);
}

const CHAPTER_SHORT_LABELS: Partial<Record<ModuleId, string>> = {
    overview: 'Visão geral',
    'core-rules': 'Regras Base',
    'combat-maneuvers': 'Combate & Manobras',
    'origins-specializations': 'Origens & Classes',
    breathings: 'Respirações',
    'weapons-gear': 'Armas & Nichirin',
    'progression-civil': 'Progressão & Civil',
    'character-builder': 'Lab de Builds & Dados',
};

/** Capítulos do Sistema: módulos liberados, fora a visão geral e os ocultos. */
export function getSystemChapters(modules: ModuleReleaseConfig[]): ModuleReleaseConfig[] {
    return modules.filter((m) => m.released && m.id !== 'overview' && isNavigableModule(m));
}

/** Selados que aparecem no grupo "Selados": os não anunciados ficam de fora. */
export function getSealedModules(modules: ModuleReleaseConfig[]): ModuleReleaseConfig[] {
    return modules.filter((m) => !m.released && isNavigableModule(m) && isListedModule(m));
}

/** Visão geral liberada: entra no índice como capítulo 00. */
function getReleasedOverview(modules: ModuleReleaseConfig[]): ModuleReleaseConfig | undefined {
    return modules.find((m) => m.id === 'overview' && m.released);
}

const chapterNumber = (index: number) => String(index + 1).padStart(2, '0');

interface SystemIndexProps {
    modules: ModuleReleaseConfig[];
    activeTarget: SystemTargetId;
    onSelect: (id: SystemTargetId) => void;
    hasPreviewOverrides: boolean;
}

/** Índice lateral fixo do Sistema (desktop, ≥ lg). */
export function SystemIndex({
    modules,
    activeTarget,
    onSelect,
    hasPreviewOverrides,
}: SystemIndexProps) {
    const overview = getReleasedOverview(modules);
    const chapters = getSystemChapters(modules);
    const sealed = getSealedModules(modules);

    return (
        <nav
            aria-label="Capítulos do Sistema"
            className="system-index hud-glass editorial-corners"
        >
            <div className="system-index-heading">
                <span>
                    <span
                        lang="ko"
                        className="system-index-heading-hanja"
                    >
                        目次 · 목차
                    </span>{' '}
                    · Índice
                </span>
                <span className="font-mono tabular-nums">
                    {chapters.length.toString().padStart(2, '0')}
                </span>
            </div>
            <ol className="system-index-list">
                {overview && (
                    <li>
                        <button
                            type="button"
                            aria-current={activeTarget === overview.id ? 'page' : undefined}
                            onClick={() => onSelect(overview.id)}
                            className="system-index-item"
                        >
                            <span
                                className="system-index-num"
                                aria-hidden="true"
                            >
                                00
                            </span>
                            <span className="min-w-0">{CHAPTER_SHORT_LABELS.overview}</span>
                        </button>
                    </li>
                )}
                {chapters.map((mod, index) => (
                    <li key={mod.id}>
                        <button
                            type="button"
                            aria-current={activeTarget === mod.id ? 'page' : undefined}
                            onClick={() => onSelect(mod.id)}
                            className="system-index-item"
                        >
                            <span
                                className="system-index-num"
                                aria-hidden="true"
                            >
                                {chapterNumber(index)}
                            </span>
                            <span className="min-w-0">
                                {CHAPTER_SHORT_LABELS[mod.id] ?? mod.title}
                            </span>
                        </button>
                    </li>
                ))}
            </ol>

            {sealed.length > 0 && (
                <div className="system-index-sealed">
                    <button
                        type="button"
                        aria-current={activeTarget === SEALED_VAULT_ID ? 'page' : undefined}
                        onClick={() => onSelect(SEALED_VAULT_ID)}
                        className="system-index-item system-index-group"
                    >
                        <span className="min-w-0">Selados ({sealed.length})</span>
                        <Lock
                            className="size-3 ml-auto shrink-0"
                            aria-hidden="true"
                        />
                    </button>
                    <ul className="system-index-list">
                        {sealed.map((mod) => (
                            <li key={mod.id}>
                                <button
                                    type="button"
                                    aria-current={activeTarget === mod.id ? 'page' : undefined}
                                    onClick={() => onSelect(mod.id)}
                                    className="system-index-item system-index-sealed-item"
                                >
                                    <span className="min-w-0">{mod.title}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {hasPreviewOverrides && (
                <p
                    className="system-index-note"
                    role="status"
                >
                    Prévia local de selos GM ativa
                </p>
            )}
        </nav>
    );
}

interface ChapterTabStripProps {
    modules: ModuleReleaseConfig[];
    activeTarget: SystemTargetId;
    onSelect: (id: SystemTargetId) => void;
}

/** Faixa horizontal de capítulos do Sistema (celular e tablet, < lg). */
export function ChapterTabStrip({ modules, activeTarget, onSelect }: ChapterTabStripProps) {
    const overview = getReleasedOverview(modules);
    const chapters = getSystemChapters(modules);
    const sealed = getSealedModules(modules);
    const sealedActive =
        activeTarget === SEALED_VAULT_ID || sealed.some((m) => m.id === activeTarget);
    const listRef = useRef<HTMLOListElement>(null);

    // Centraliza o capítulo ativo na faixa rolando só na horizontal: na página
    // única, scrollIntoView também moveria a janela até a faixa.
    useEffect(() => {
        const list = listRef.current;
        const current = list?.querySelector<HTMLElement>('[aria-current="page"]');
        if (!list || !current || typeof list.scrollBy !== 'function') return;
        const listBox = list.getBoundingClientRect();
        const itemBox = current.getBoundingClientRect();
        const delta = itemBox.left + itemBox.width / 2 - (listBox.left + listBox.width / 2);
        if (Math.abs(delta) > 1) list.scrollBy({ left: delta });
    }, [activeTarget]);

    return (
        <nav
            aria-label="Capítulos do Sistema"
            className="chapter-strip"
        >
            <ol
                ref={listRef}
                className="tab-strip max-w-7xl mx-auto px-3 sm:px-6 flex items-stretch gap-1 overflow-x-auto"
            >
                {overview && (
                    <li className="shrink-0 flex">
                        <button
                            type="button"
                            aria-current={activeTarget === overview.id ? 'page' : undefined}
                            onClick={() => onSelect(overview.id)}
                            className="chapter-strip-item"
                        >
                            <span
                                className="system-index-num"
                                aria-hidden="true"
                            >
                                00
                            </span>
                            <span>{CHAPTER_SHORT_LABELS.overview}</span>
                        </button>
                    </li>
                )}
                {chapters.map((mod, index) => (
                    <li
                        key={mod.id}
                        className="shrink-0 flex"
                    >
                        <button
                            type="button"
                            aria-current={activeTarget === mod.id ? 'page' : undefined}
                            onClick={() => onSelect(mod.id)}
                            className="chapter-strip-item"
                        >
                            <span
                                className="system-index-num"
                                aria-hidden="true"
                            >
                                {chapterNumber(index)}
                            </span>
                            <span>{CHAPTER_SHORT_LABELS[mod.id] ?? mod.title}</span>
                        </button>
                    </li>
                ))}
                {sealed.length > 0 && (
                    <li className="shrink-0 flex">
                        <button
                            type="button"
                            aria-current={sealedActive ? 'page' : undefined}
                            onClick={() => onSelect(SEALED_VAULT_ID)}
                            className="chapter-strip-item chapter-strip-sealed"
                        >
                            <Lock
                                className="size-3"
                                aria-hidden="true"
                            />
                            <span>Selados ({sealed.length})</span>
                        </button>
                    </li>
                )}
            </ol>
        </nav>
    );
}
