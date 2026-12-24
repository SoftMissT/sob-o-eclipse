import {
    AlertTriangle,
    ArrowRight,
    ChevronDown,
    ChevronUp,
    Flame,
    HeartPulse,
    Info,
    Lock,
    Search,
    Shield,
    Sparkles,
    Swords,
    Trophy,
} from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { BLOOD_GIFT_ROLL_RULE, BLOOD_GIFTS_DATA } from '../data/bloodGifts';
import { CORE_RULES_DATA } from '../data/coreRules';
import { DAMAGE_AND_STATUS_DATA } from '../data/damageAndStatus';
import { MANEUVERS_DATA } from '../data/maneuvers';
import {
    METAMORFOSE_BLOOD_MODS,
    METAMORFOSE_COMPULSIONS,
    METAMORFOSE_OUTCOMES,
    METAMORFOSE_PATHS,
    METAMORFOSE_QUOTE,
    ONI_KEKKIJUTSU_EXAMPLES,
    ONI_PILLARS,
    ONI_PROGRESSION_TABLE,
    ONI_PROGRESSION_TIERS,
    ONI_SPEC_RANK_TIERS,
    ONI_WEAKNESSES,
} from '../data/oniSystem';
import { PROGRESSION_AND_CIVIL_DATA } from '../data/progressionAndCivil';
import { WEAPONS_AND_GEAR_DATA } from '../data/weaponsAndGear';
import { AetherionSimulator } from './AetherionSimulator';
import { getSealedModules } from './Sidebar';
import { BuildLabView } from './BuildLabView';
import { BreathingFormCard } from './breathing/BreathingFormCard';
import { ShowcaseBannerDeck } from './ShowcaseBannerDeck';
import { ChapterHeroBand } from './showcase/ChapterHeroBand';
import { SealedOniPanel } from './showcase/SealedOniPanel';
import type {
    ManeuverCost,
    ModuleId,
    ModuleReleaseConfig,
    OriginRule,
    SpecializationRank,
    SpecializationRule,
} from '../types/system';
import type { MergedSystemCatalog } from '../utils/contentStore';

interface RulesSectionViewProps {
    moduleConfig: ModuleReleaseConfig;
    requestedSubTab?: string | null;
    catalog: MergedSystemCatalog;
    modules: ModuleReleaseConfig[];
    onNavigateModule: (id: ModuleId, subTab?: string) => void;
    onOpenDataManager?: () => void;
    /** Leva ao diário da mesa (#sessoes na página única). */
    onOpenDiary?: () => void;
}

type OriginTabId = 'origins' | 'oni-origins' | 'specializations' | 'oni-classes';

/** Converte o requestedSubTab (ids antigos e novos) na aba de Origens & Classes. */
function resolveOriginTab(subTab: string | null | undefined): OriginTabId | null {
    switch (subTab) {
        case 'origins':
        case 'hunter-origins':
            return 'origins';
        case 'specializations':
        case 'hunter-classes':
            return 'specializations';
        case 'oni-origins':
            return 'oni-origins';
        case 'oni-classes':
            return 'oni-classes';
        default:
            return null;
    }
}

const isHunterTrack = (item: { factionTrack?: 'hunter' | 'oni' }) =>
    (item.factionTrack ?? 'hunter') === 'hunter';
const isOniTrack = (item: { factionTrack?: 'hunter' | 'oni' }) => item.factionTrack === 'oni';

const EXPANSION_NOTICE_TEXT =
    'Catálogo em expansão · Carregue o pacote JSON atualizado nas Configurações';

interface UnderlineTabItem<T extends string> {
    id: T;
    label: string;
    count?: number;
}

function UnderlineTabs<T extends string>({
    tabs,
    activeId,
    onChange,
    ariaLabel,
}: {
    tabs: ReadonlyArray<UnderlineTabItem<T>>;
    activeId: T;
    onChange: (id: T) => void;
    ariaLabel: string;
}) {
    return (
        <div
            role="tablist"
            aria-label={ariaLabel}
            className="eclipse-rule-tabs tab-strip mb-6 border-b border-[#1E2434] flex items-center gap-1.5 overflow-x-auto pb-px"
        >
            {tabs.map((tab) => {
                const active = tab.id === activeId;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onChange(tab.id)}
                        className={`shrink-0 min-h-11 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 rounded-t-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${
                            active
                                ? 'border-[#DC2626] text-[#ECEAE4] bg-[#141A26]/85'
                                : 'border-transparent text-[#A8B0C2] hover:text-[#ECEAE4] hover:bg-[#0E121C]'
                        }`}
                    >
                        <span>{tab.label}</span>
                        {typeof tab.count === 'number' && (
                            <span
                                className={`font-mono tabular-nums text-[10px] font-bold px-1.5 py-0.5 rounded-xs border ${
                                    active
                                        ? 'bg-[#7F1D1D]/45 border-[#DC2626]/80 text-[#FECACA]'
                                        : 'bg-[#0B0E15] border-[#262E42] text-[#A8B0C2]'
                                }`}
                            >
                                {tab.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}

function ExpansionNoticeBanner({
    onOpenSettings,
    detail,
}: {
    onOpenSettings?: () => void;
    detail?: string;
}) {
    return (
        <div className="editorial-frame px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-l-2 border-l-[#C69C4D]">
            <div className="flex items-start gap-2.5 text-xs text-[#9CA3B4]">
                <Info className="w-4 h-4 text-[#C69C4D] shrink-0 mt-0.5" />
                <div>
                    <span className="text-[#ECEAE4] font-medium">{EXPANSION_NOTICE_TEXT}</span>
                    {detail && <p className="mt-0.5 text-[#9CA3B4]">{detail}</p>}
                </div>
            </div>
            {onOpenSettings && (
                <button
                    type="button"
                    onClick={onOpenSettings}
                    className="px-3 py-1.5 rounded-xs text-xs font-medium bg-[#121722] border border-[#1E2434] hover:border-[#C69C4D] text-[#C69C4D] hover:text-[#ECEAE4] transition-colors shrink-0"
                >
                    Abrir Configurações
                </button>
            )}
        </div>
    );
}

function SectionHeader({
    title,
    subtitle,
    badge,
    hanja,
    accentHex,
    stats,
}: {
    title: string;
    subtitle: string;
    badge?: string;
    hanja?: string;
    accentHex?: string;
    stats?: ReadonlyArray<{ label: string; value: string }>;
}) {
    return (
        <ChapterHeroBand
            title={title}
            subtitle={subtitle}
            badge={badge}
            hanja={hanja}
            accentHex={accentHex}
            stats={stats}
        />
    );
}

export function RulesSectionView({
    moduleConfig,
    requestedSubTab,
    catalog,
    modules,
    onNavigateModule,
    onOpenDataManager,
    onOpenDiary,
}: RulesSectionViewProps) {
    // Core rules sub-tab
    const [coreTab, setCoreTab] = useState<'attributes' | 'actions' | 'rest' | 'death' | 'gifts'>(
        'attributes'
    );
    // Combat & maneuvers sub-tab + filters
    const [combatTab, setCombatTab] = useState<'maneuvers' | 'damage' | 'status'>('maneuvers');
    const [costFilter, setCostFilter] = useState<'all' | ManeuverCost>('all');
    const [maneuverSearch, setManeuverSearch] = useState('');
    const [expandedManeuverId, setExpandedManeuverId] = useState<string | null>(null);
    const [damageCategoryFilter, setDamageCategoryFilter] = useState<
        'all' | 'common' | 'special' | 'elemental'
    >('all');
    const [statusSearch, setStatusSearch] = useState('');

    // Origins & Specializations
    // Inicializado a partir do requestedSubTab para a primeira renderização já abrir a aba pedida.
    const [originTab, setOriginTab] = useState<OriginTabId>(
        () =>
            (moduleConfig.id === 'origins-specializations' && resolveOriginTab(requestedSubTab)) ||
            'origins'
    );
    const [selectedOriginId, setSelectedOriginId] = useState<string>('artista-marcial');
    const [selectedSpecId, setSelectedSpecId] = useState<string>('mestre-de-batalha');
    // Seleção própria das abas de Oni (não sobrescreve a seleção das abas de Caçador).
    const [selectedOniOriginId, setSelectedOniOriginId] = useState<string>('');
    const [selectedOniSpecId, setSelectedOniSpecId] = useState<string>('');
    const [selectedSpecRank, setSelectedSpecRank] = useState<SpecializationRank>('C');

    // Breathings
    const [breathingFilter, setBreathingFilter] = useState<
        'all' | 'elemental' | 'derivada' | 'fundamental'
    >('all');
    const [breathingSearch, setBreathingSearch] = useState('');
    const [selectedBreathingId, setSelectedBreathingId] = useState<string>('chamas');

    // Weapons
    const [weaponsTab, setWeaponsTab] = useState<
        'properties' | 'aetherion' | 'nichirin' | 'arsenal'
    >('properties');

    // Progression & Civil Life
    const [progressionTab, setProgressionTab] = useState<'ranks' | 'mastery' | 'nr' | 'civil'>(
        'ranks'
    );

    // Oni Dossier sub-tab
    const [oniTab, setOniTab] = useState<'overview' | 'metamorfose' | 'progression' | 'kekkijutsu'>(
        'overview'
    );

    const deferredManeuverSearch = useDeferredValue(maneuverSearch);
    const deferredStatusSearch = useDeferredValue(statusSearch);
    const deferredBreathingSearch = useDeferredValue(breathingSearch);

    useEffect(() => {
        if (!requestedSubTab) return;
        if (moduleConfig.id === 'core-rules') {
            if (['attributes', 'actions', 'rest', 'death', 'gifts'].includes(requestedSubTab)) {
                setCoreTab(requestedSubTab as typeof coreTab);
            }
        } else if (moduleConfig.id === 'combat-maneuvers') {
            if (requestedSubTab === 'maneuvers') setCombatTab('maneuvers');
            else if (requestedSubTab === 'damage' || requestedSubTab === 'damage-status') {
                setCombatTab('damage');
            } else if (requestedSubTab === 'status') {
                setCombatTab('status');
            }
        } else if (moduleConfig.id === 'origins-specializations') {
            const tab = resolveOriginTab(requestedSubTab);
            if (tab) setOriginTab(tab);
        } else if (moduleConfig.id === 'weapons-gear') {
            if (['properties', 'aetherion', 'nichirin', 'arsenal'].includes(requestedSubTab)) {
                setWeaponsTab(requestedSubTab as typeof weaponsTab);
            }
        } else if (moduleConfig.id === 'progression-civil') {
            if (['ranks', 'mastery', 'nr', 'civil'].includes(requestedSubTab)) {
                setProgressionTab(requestedSubTab as typeof progressionTab);
            }
        }
    }, [moduleConfig.id, requestedSubTab]);

    const filteredManeuvers = useMemo(() => {
        const q = deferredManeuverSearch.trim().toLowerCase();
        return catalog.maneuvers.filter((m) => {
            if (costFilter !== 'all' && m.cost !== costFilter) return false;
            if (!q) return true;
            return (
                m.name.toLowerCase().includes(q) ||
                m.trigger.toLowerCase().includes(q) ||
                m.effect.toLowerCase().includes(q)
            );
        });
    }, [catalog.maneuvers, costFilter, deferredManeuverSearch]);

    const filteredDamages = useMemo(() => {
        if (damageCategoryFilter === 'all') return DAMAGE_AND_STATUS_DATA.damageTypes;
        return DAMAGE_AND_STATUS_DATA.damageTypes.filter(
            (d) => d.category === damageCategoryFilter
        );
    }, [damageCategoryFilter]);

    const filteredStatuses = useMemo(() => {
        const q = deferredStatusSearch.trim().toLowerCase();
        if (!q) return DAMAGE_AND_STATUS_DATA.statuses;
        return DAMAGE_AND_STATUS_DATA.statuses.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                s.summary.toLowerCase().includes(q) ||
                (s.keyRestriction ?? '').toLowerCase().includes(q)
        );
    }, [deferredStatusSearch]);

    const filteredBreathings = useMemo(() => {
        const q = deferredBreathingSearch.trim().toLowerCase();
        return catalog.breathings.filter((b) => {
            if (breathingFilter !== 'all' && b.category !== breathingFilter) return false;
            if (!q) return true;
            return (
                b.name.toLowerCase().includes(q) ||
                b.concept.toLowerCase().includes(q) ||
                b.foundryKey.toLowerCase().includes(q)
            );
        });
    }, [catalog.breathings, breathingFilter, deferredBreathingSearch]);

    // 1. OVERVIEW
    if (moduleConfig.id === 'overview') {
        const sealedMods = getSealedModules(modules);
        const maneuverBreakdown: Array<{ cost: ManeuverCost; count: number }> = [
            { cost: 1, count: catalog.maneuvers.filter((m) => m.cost === 1).length },
            { cost: 2, count: catalog.maneuvers.filter((m) => m.cost === 2).length },
            { cost: 3, count: catalog.maneuvers.filter((m) => m.cost === 3).length },
            { cost: 4, count: catalog.maneuvers.filter((m) => m.cost === 4).length },
            { cost: 5, count: catalog.maneuvers.filter((m) => m.cost === 5).length },
        ];

        // A capa do site é a seção #topo; aqui fica só o capítulo 00 do Sistema.
        return (
            <div>
                <SectionHeader
                    title={moduleConfig.title}
                    subtitle="Referência rápida, fluxo de turno e protocolo de vida e morte."
                    hanja={moduleConfig.hanja}
                    stats={[
                        { label: 'Respirações', value: String(catalog.breathings.length) },
                        { label: 'Manobras', value: String(catalog.maneuvers.length) },
                        { label: 'Origens', value: String(catalog.origins.length) },
                    ]}
                />

                <section
                    className="border-y border-[#f1e8dd14] py-6"
                    aria-labelledby="sistema-referencia-titulo"
                >
                    <div>
                        <h2
                            id="sistema-referencia-titulo"
                            className="font-display text-base sm:text-lg font-bold mb-4 text-balance"
                        >
                            Referência rápida
                        </h2>
                        <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-5 md:gap-x-6 [&>div]:border-s [&>div]:border-[#70444a] [&>div]:ps-3">
                            <div>
                                <dt className="text-sm font-medium text-(--accent-gold)">
                                    Rolagens
                                </dt>
                                <dd className="font-mono tabular-nums text-sm sm:text-base font-semibold mt-1">
                                    d20 + Atributo
                                </dd>
                                <dd className="text-xs sm:text-sm text-(--text-secondary) mt-1">
                                    Teto natural do atributo: 7.
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-(--accent-gold)">Fôlego</dt>
                                <dd className="font-mono tabular-nums text-sm sm:text-base font-semibold mt-1">
                                    2 + FDV
                                </dd>
                                <dd className="text-xs sm:text-sm text-(--text-secondary) mt-1">
                                    +1 no início do turno e +1 em crítico positivo.
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-(--accent-gold)">
                                    Deslocamento
                                </dt>
                                <dd className="font-mono tabular-nums text-sm sm:text-base font-semibold mt-1">
                                    7 m + 1 m por DEX
                                </dd>
                                <dd className="text-xs sm:text-sm text-(--text-secondary) mt-1">
                                    Terreno com teste custa 2 m. DEX ≥ 2× desengaja livre.
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-(--accent-gold)">
                                    Evolução sem XP
                                </dt>
                                <dd className="font-mono tabular-nums text-sm sm:text-base font-semibold mt-1">
                                    +(Origem + VIT) PDV
                                </dd>
                                <dd className="text-xs sm:text-sm text-(--text-secondary) mt-1">
                                    +(1 + FDV) PDR por nível. Patentes 1–14.
                                </dd>
                            </div>
                        </dl>
                    </div>
                </section>

                <div className="py-6 space-y-8">
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                        <section className="xl:col-span-7 editorial-frame">
                            <div className="px-4 sm:px-5 py-2 bg-(--surface-elevated) border-b border-(--border-subtle) flex items-center justify-between flex-wrap gap-x-3">
                                <div className="flex items-center gap-2.5">
                                    <h2 className="font-display text-base sm:text-lg font-bold">
                                        Fluxo de Turno em Mesa
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onNavigateModule('core-rules', 'actions')}
                                    className="text-sm text-(--accent-gold) hover:text-(--text-primary) inline-flex min-h-11 items-center gap-1"
                                >
                                    <span>Regras completas</span>
                                    <ArrowRight className="w-3 h-3" />
                                </button>
                            </div>

                            <ul className="divide-y divide-(--border-subtle)">
                                {CORE_RULES_DATA.actionTypes.map((act) => (
                                    <li
                                        key={act.id}
                                        className="px-4 sm:px-5 py-3 flex flex-wrap sm:flex-nowrap items-baseline justify-between gap-x-3 gap-y-1 text-sm"
                                    >
                                        <div className="min-w-0">
                                            <span className="font-semibold">{act.name}</span>
                                            <span className="block text-(--text-secondary) sm:inline sm:ml-2">
                                                {act.summary}
                                            </span>
                                        </div>
                                        <span className="text-xs text-(--accent-gold) shrink-0">
                                            {act.frequency}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section className="xl:col-span-5 editorial-frame">
                            <div className="px-4 sm:px-5 py-2 bg-[#140B0E] border-b border-(--border-crimson) flex items-center justify-between flex-wrap gap-x-3">
                                <div className="flex items-center gap-2">
                                    <HeartPulse
                                        className="size-4 text-(--accent-crimson-bright)"
                                        aria-hidden="true"
                                    />
                                    <h2 className="font-display text-base sm:text-lg font-bold">
                                        Protocolo Vida &amp; Morte
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onNavigateModule('core-rules', 'death')}
                                    className="text-sm text-[#FCA5A5] hover:text-[#f6efe6] inline-flex min-h-11 items-center gap-1"
                                    aria-label="Teste de morte, regras de Vida e Morte"
                                >
                                    <span>Teste de morte</span>
                                    <ArrowRight className="w-3 h-3" />
                                </button>
                            </div>

                            <div className="p-4 sm:p-5 space-y-4">
                                <p className="text-sm text-(--accent-silver) leading-relaxed">
                                    Ao chegar a{' '}
                                    <strong className="font-mono text-[#ECEAE4]">0 PDV</strong>, o
                                    Exterminador entra em{' '}
                                    <strong className="text-[#FCA5A5]">À Beira da Morte</strong>{' '}
                                    (caído, sem agir/defender, trilha{' '}
                                    <span className="font-mono">0 / 3</span> Marcas).
                                </p>

                                <div className="grid grid-cols-2 gap-2">
                                    {CORE_RULES_DATA.deathAndDying.deathTestOutcomes.map((out) => (
                                        <div
                                            key={out.rollRange}
                                            className="p-2.5 rounded-xs bg-[#121722] border border-[#1E2434]"
                                        >
                                            <div className="font-mono text-xs font-bold text-[#ECEAE4]">
                                                {out.rollRange}
                                            </div>
                                            <div className="text-xs text-(--accent-gold) font-medium">
                                                {out.label}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-3 border-t border-[#1E2434] space-y-1.5">
                                    <div className="text-sm text-(--text-secondary)">
                                        Determinação Final (teste de FDV)
                                    </div>
                                    <div className="flex flex-wrap gap-2 font-mono tabular-nums text-xs">
                                        {CORE_RULES_DATA.deathAndDying.finalDeterminationCds.map(
                                            (c) => (
                                                <span
                                                    key={c.situation}
                                                    className="px-2 py-1 rounded-xs bg-chapter-black border border-[#7F1D1D] text-[#ECEAE4]"
                                                >
                                                    {c.situation}:{' '}
                                                    <strong className="text-[#C69C4D]">
                                                        CD {c.cd}
                                                    </strong>
                                                </span>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {/* 1. Maneuvers Cost Breakdown */}
                        <section className="editorial-frame p-5 flex flex-col justify-between gap-4">
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <div className="flex items-center gap-2">
                                        <h2 className="font-display text-base font-bold text-[#ECEAE4]">
                                            26 Manobras por Fôlego
                                        </h2>
                                    </div>
                                    <Flame className="w-4 h-4 text-[#C69C4D]" />
                                </div>
                                <div className="space-y-2">
                                    {maneuverBreakdown.map((row) => (
                                        <div
                                            key={row.cost}
                                            className="flex items-center gap-3 text-xs font-mono tabular-nums"
                                        >
                                            <span className="w-16 text-[#C69C4D]">
                                                {row.cost} Fôlego
                                            </span>
                                            <div className="flex-1 h-2 bg-[#121722] border border-[#1E2434] overflow-hidden">
                                                <div
                                                    className="h-full bg-[#C81E1E]"
                                                    style={{ width: `${(row.count / 12) * 100}%` }}
                                                />
                                            </div>
                                            <span className="w-6 text-right text-[#ECEAE4]">
                                                {row.count}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => onNavigateModule('combat-maneuvers')}
                                className="inline-flex min-h-11 items-center justify-between gap-2 pt-2 border-t border-(--border-subtle) text-sm font-medium text-(--accent-silver) hover:text-(--text-primary)"
                            >
                                <span>Manobras, Dano &amp; Status</span>
                                <ArrowRight className="w-3.5 h-3.5 text-[#DC2626]" />
                            </button>
                        </section>

                        {/* 2. Origins & Specializations */}
                        <section className="editorial-frame p-5 flex flex-col justify-between gap-4">
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <div className="flex items-center gap-2">
                                        <h2 className="font-display text-base font-bold text-[#ECEAE4]">
                                            12 Origens &amp; 5 Classes
                                        </h2>
                                    </div>
                                    <Shield className="w-4 h-4 text-[#C81E1E]" />
                                </div>
                                <div className="space-y-2 text-xs">
                                    <div className="p-2.5 rounded-xs bg-[#121722] border border-[#1E2434] flex justify-between gap-2">
                                        <span className="text-[#CBD5E1]">Maior PDV inicial</span>
                                        <span className="font-mono text-[#ECEAE4]">
                                            16 + VIT (Artista Marcial / Isolado)
                                        </span>
                                    </div>
                                    <div className="p-2.5 rounded-xs bg-[#121722] border border-[#1E2434] flex justify-between gap-2">
                                        <span className="text-[#CBD5E1]">Maior PDR inicial</span>
                                        <span className="font-mono text-[#C69C4D]">
                                            16 + FDV (Tsuguko)
                                        </span>
                                    </div>
                                    <div className="p-2.5 rounded-xs bg-[#121722] border border-[#1E2434] flex justify-between gap-2">
                                        <span className="text-[#CBD5E1]">Respirações iniciais</span>
                                        <span className="font-mono text-[#ECEAE4]">
                                            {catalog.breathings.length} indexadas
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => onNavigateModule('origins-specializations')}
                                className="inline-flex min-h-11 items-center justify-between gap-2 pt-2 border-t border-(--border-subtle) text-sm font-medium text-(--accent-silver) hover:text-(--text-primary)"
                            >
                                <span>Ver Tabela d12 &amp; Especializações</span>
                                <ArrowRight className="w-3.5 h-3.5 text-[#DC2626]" />
                            </button>
                        </section>

                        <section className="md:col-span-2 xl:col-span-1 editorial-frame p-5 flex flex-col justify-between gap-4">
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <div className="flex items-center gap-2">
                                        <h2 className="font-display text-base font-bold text-[#ECEAE4]">
                                            Diário da Mesa
                                        </h2>
                                    </div>
                                    <Swords className="w-4 h-4 text-[#C69C4D]" />
                                </div>
                                <p className="text-sm text-(--text-secondary) leading-relaxed">
                                    Relatos das sessões e materiais revelados pelo Mestre ao longo
                                    da campanha.
                                </p>
                            </div>
                            {onOpenDiary && (
                                <button
                                    type="button"
                                    onClick={onOpenDiary}
                                    className="inline-flex min-h-11 items-center justify-between gap-2 pt-2 border-t border-(--border-subtle) text-sm font-medium text-(--text-primary) hover:text-[#FCA5A5]"
                                >
                                    <span>Ler o diário</span>
                                    <ArrowRight className="w-3.5 h-3.5 text-[#DC2626]" />
                                </button>
                            )}
                        </section>
                    </div>

                    {sealedMods.length > 0 && (
                        <section>
                            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                                <h2 className="font-display text-base font-bold text-[#ECEAE4] tracking-wide">
                                    Câmara de Registros Selados ({sealedMods.length})
                                </h2>
                                <p className="text-sm text-(--text-secondary)">
                                    Disponíveis após liberação do Mestre.
                                </p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                                {sealedMods.map((mod) => (
                                    <button
                                        key={mod.id}
                                        type="button"
                                        onClick={() => onNavigateModule(mod.id)}
                                        className="bujeok-card group px-4 py-3 flex items-center justify-between gap-3 text-left transition-transform hover:-translate-y-0.5"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <Lock
                                                className="size-4 shrink-0 text-[#9CA3B4]"
                                                aria-hidden="true"
                                            />
                                            <div className="min-w-0">
                                                <div className="text-sm font-semibold text-[#ECEAE4]">
                                                    {mod.title}
                                                </div>
                                                <div className="text-[10px] font-mono text-[#9CA3B4]">
                                                    {mod.phase === 'phase2'
                                                        ? 'Fase 2'
                                                        : 'Subsistema'}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs text-[9px] font-mono uppercase bg-[#7F1D1D]/40 border border-[#B91C1C] text-[#FCA5A5] shrink-0">
                                            <Lock className="w-2.5 h-2.5" />
                                            SELADO
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        );
    }

    // 2. CORE RULES
    if (moduleConfig.id === 'core-rules') {
        return (
            <div>
                <SectionHeader
                    title={moduleConfig.title}
                    subtitle="Núcleo d20, 7 Atributos, Economia de Ações, Descanso, Vida e Morte e Dons do Sangue (1d100)."
                    hanja={moduleConfig.hanja}
                    stats={[
                        { label: 'Atributos', value: String(CORE_RULES_DATA.attributes.length) },
                        { label: 'Ações', value: String(CORE_RULES_DATA.actionTypes.length) },
                        { label: 'Dons 1d100', value: String(BLOOD_GIFTS_DATA.length) },
                    ]}
                />

                <UnderlineTabs
                    ariaLabel="Subseções de Regras Base"
                    activeId={coreTab}
                    onChange={setCoreTab}
                    tabs={[
                        {
                            id: 'attributes',
                            label: '7 Atributos & Núcleo',
                            count: CORE_RULES_DATA.attributes.length,
                        },
                        {
                            id: 'actions',
                            label: 'Ações por Turno',
                            count: CORE_RULES_DATA.actionTypes.length,
                        },
                        { id: 'rest', label: 'Descanso', count: CORE_RULES_DATA.rests.length },
                        { id: 'death', label: 'Vida & Morte' },
                        {
                            id: 'gifts',
                            label: 'Dons do Sangue (1d100)',
                            count: BLOOD_GIFTS_DATA.length,
                        },
                    ]}
                />

                {coreTab === 'attributes' && (
                    <div className="space-y-4">
                        <div className="editorial-frame border-l-2 border-l-[#DC2626] p-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="text-sm text-[#ECEAE4]">
                                {CORE_RULES_DATA.coreRollNote}
                            </div>
                            <span className="font-mono text-xs px-3 py-1 rounded-xs bg-[#7F1D1D]/30 border border-[#B91C1C] text-[#FCA5A5] shrink-0">
                                Teto Natural (Exterminadores): {CORE_RULES_DATA.naturalAttributeCap}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            {CORE_RULES_DATA.attributes.map((attr) => (
                                <div
                                    key={attr.key}
                                    className="eclipse-cv-card editorial-frame p-4"
                                >
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                        <div className="flex items-center gap-2.5">
                                            <span className="font-mono text-sm font-bold px-2.5 py-1 rounded-xs bg-[#121722] border border-[#7F1D1D]/80 text-[#ECEAE4]">
                                                {attr.key}
                                            </span>
                                            <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                                {attr.name}
                                            </h3>
                                        </div>
                                        <code className="text-[11px] font-mono text-[#9CA3B4]">
                                            {attr.foundryKey}
                                        </code>
                                    </div>
                                    <p className="text-xs text-[#CBD5E1] leading-relaxed">
                                        {attr.summary}
                                    </p>
                                    <p className="text-xs text-[#9CA3B4] mt-2 pt-2 border-t border-[#1E2434]/70">
                                        <strong className="text-[#C69C4D]">Aplicações:</strong>{' '}
                                        {attr.mechanicalFocus}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {coreTab === 'actions' && (
                    <div className="editorial-frame divide-y divide-[#1E2434]">
                        {CORE_RULES_DATA.actionTypes.map((act) => (
                            <div
                                key={act.id}
                                className="p-4 sm:p-5"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                    <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                        {act.name}
                                    </h3>
                                    <span className="font-mono text-[11px] px-2 py-0.5 rounded-xs bg-[#121722] border border-[#C69C4D]/50 text-[#C69C4D]">
                                        {act.frequency}
                                    </span>
                                </div>
                                <p className="text-sm text-[#CBD5E1] mb-2">{act.summary}</p>
                                <ul className="space-y-1 text-xs text-[#9CA3B4] list-disc pl-4">
                                    {act.details.map((d) => (
                                        <li key={d}>{d}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                )}

                {coreTab === 'rest' && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            {CORE_RULES_DATA.rests.map((rest) => (
                                <div
                                    key={rest.id}
                                    className="editorial-frame p-4 flex flex-col"
                                >
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                        <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                            {rest.name}
                                        </h3>
                                        <span className="font-mono text-xs px-2 py-0.5 rounded-xs bg-[#121722] border border-[#7F1D1D] text-[#FCA5A5]">
                                            {rest.duration}
                                        </span>
                                    </div>
                                    <dl className="space-y-2 text-xs flex-1">
                                        <div>
                                            <dt className="text-[#9CA3B4] font-semibold">PDV:</dt>
                                            <dd className="text-[#ECEAE4] font-mono">
                                                {rest.pdvRecovery}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-[#9CA3B4] font-semibold">PDR:</dt>
                                            <dd className="text-[#ECEAE4] font-mono">
                                                {rest.pdrRecovery}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-[#9CA3B4] font-semibold">
                                                Fôlego:
                                            </dt>
                                            <dd className="text-[#C69C4D]">
                                                {rest.folegoRecovery}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-[#9CA3B4] font-semibold">
                                                Exaustão:
                                            </dt>
                                            <dd className="text-[#CBD5E1]">
                                                {rest.exhaustionRecovery}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-[#9CA3B4] font-semibold">
                                                Status:
                                            </dt>
                                            <dd className="text-[#9CA3B4]">{rest.statusCleared}</dd>
                                        </div>
                                    </dl>
                                    {rest.notes.length > 0 && (
                                        <div className="mt-3 pt-2 border-t border-[#1E2434] text-[11px] text-[#C69C4D]">
                                            {rest.notes.join(' ')}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="rounded-xs bg-[#7F1D1D]/20 border border-[#B91C1C]/70 p-4 flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                            <p className="text-xs sm:text-sm text-[#ECEAE4]">
                                {CORE_RULES_DATA.restAntiAbuse}
                            </p>
                        </div>
                    </div>
                )}

                {coreTab === 'death' && (
                    <div className="space-y-5">
                        <div className="editorial-frame border-[#7F1D1D] p-5">
                            <div className="flex items-center gap-2 mb-3">
                                <HeartPulse className="w-5 h-5 text-[#DC2626]" />
                                <h3 className="font-display text-lg font-bold text-[#ECEAE4]">
                                    {CORE_RULES_DATA.deathAndDying.brinkOfDeathTitle}
                                </h3>
                            </div>
                            <ul className="space-y-1.5 text-sm text-[#CBD5E1] list-disc pl-5">
                                {CORE_RULES_DATA.deathAndDying.brinkOfDeathEffects.map((ef) => (
                                    <li key={ef}>{ef}</li>
                                ))}
                            </ul>
                        </div>

                        <div className="editorial-frame p-5">
                            <h3 className="font-display text-base font-bold text-[#ECEAE4] mb-1">
                                Teste de Morte (1d20 puro · início do turno)
                            </h3>
                            <p className="text-xs text-[#9CA3B4] mb-4">
                                {CORE_RULES_DATA.deathAndDying.deathTestNote}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                {CORE_RULES_DATA.deathAndDying.deathTestOutcomes.map((out) => (
                                    <div
                                        key={out.rollRange}
                                        className={`rounded-xs p-3 border ${
                                            out.tone === 'success'
                                                ? 'bg-emerald-950/30 border-emerald-700/60'
                                                : out.tone === 'warning'
                                                  ? 'bg-amber-950/30 border-amber-700/60'
                                                  : out.tone === 'danger'
                                                    ? 'bg-[#7F1D1D]/30 border-[#DC2626]'
                                                    : 'bg-[#121722] border-[#1E2434]'
                                        }`}
                                    >
                                        <div className="font-mono text-sm font-bold text-[#ECEAE4]">
                                            {out.rollRange}
                                        </div>
                                        <div className="text-xs font-semibold text-[#C69C4D] mt-0.5">
                                            {out.label}
                                        </div>
                                        <p className="text-xs text-[#CBD5E1] mt-1.5">
                                            {out.effect}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="editorial-frame p-5">
                            <h3 className="font-display text-base font-bold text-[#ECEAE4] mb-2">
                                {CORE_RULES_DATA.deathAndDying.finalDeterminationTitle}
                            </h3>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div>
                                    <div className="text-xs font-semibold uppercase tracking-wider text-[#9CA3B4] mb-2">
                                        Gatilhos
                                    </div>
                                    <ul className="space-y-1 text-xs text-[#CBD5E1] list-disc pl-4 mb-3">
                                        {CORE_RULES_DATA.deathAndDying.finalDeterminationTriggers.map(
                                            (t) => (
                                                <li key={t}>{t}</li>
                                            )
                                        )}
                                    </ul>
                                    <p className="text-xs text-[#ECEAE4] mb-2">
                                        {
                                            CORE_RULES_DATA.deathAndDying
                                                .finalDeterminationRequirement
                                        }
                                    </p>
                                    <div className="space-y-1.5">
                                        {CORE_RULES_DATA.deathAndDying.finalDeterminationCds.map(
                                            (c) => (
                                                <div
                                                    key={c.situation}
                                                    className="flex items-center justify-between px-3 py-1.5 rounded-xs bg-[#121722] border border-[#1E2434] text-xs"
                                                >
                                                    <span className="text-[#CBD5E1]">
                                                        {c.situation}
                                                    </span>
                                                    <span className="font-mono tabular-nums font-bold text-[#C69C4D]">
                                                        CD {c.cd}
                                                    </span>
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <div className="text-xs font-semibold uppercase tracking-wider text-[#9CA3B4] mb-2">
                                        Resultados do Teste de FDV
                                    </div>
                                    <div className="space-y-2">
                                        {CORE_RULES_DATA.deathAndDying.finalDeterminationOutcomes.map(
                                            (outcome) => (
                                                <div
                                                    key={outcome}
                                                    className="p-3 rounded-xs bg-[#121722] border border-[#1E2434] text-xs text-[#ECEAE4]"
                                                >
                                                    {outcome}
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {coreTab === 'gifts' && (
                    <div className="space-y-4">
                        <div className="editorial-frame border-l-2 border-l-[#DC2626] p-4 space-y-1.5">
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C69C4D]">
                                Habilidades Especiais · Tabela 1d100
                            </p>
                            <p className="text-xs text-[#ECEAE4] leading-relaxed">
                                {BLOOD_GIFT_ROLL_RULE}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {BLOOD_GIFTS_DATA.map((gift) => (
                                <article
                                    key={gift.id}
                                    className="editorial-frame p-4 space-y-3"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                                {gift.name}
                                            </h3>
                                            <p className="text-xs text-[#9CA3B4] mt-0.5">
                                                {gift.summary}
                                            </p>
                                        </div>
                                        <span className="font-mono text-xs font-bold px-2.5 py-1 bg-[#121722] border border-[#7F1D1D]/70 text-[#C69C4D] shrink-0">
                                            {gift.rollRange}
                                        </span>
                                    </div>

                                    <ul className="space-y-2 border-t border-[#1E2434] pt-2.5">
                                        {gift.tiers.map((tier) => (
                                            <li
                                                key={`${gift.id}-${tier.level}`}
                                                className="text-xs leading-relaxed"
                                            >
                                                <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 bg-[#1E2434] text-[#ECEAE4] mr-1.5">
                                                    Nv.{tier.level}
                                                </span>
                                                <strong className="text-[#ECEAE4]">
                                                    {tier.name}:
                                                </strong>{' '}
                                                <span className="text-[#CBD5E1]">
                                                    {tier.effect}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>

                                    {gift.costNote && (
                                        <p className="text-[11px] text-[#FCA5A5] bg-[#7F1D1D]/20 border border-[#7F1D1D]/50 px-3 py-2">
                                            <strong>Custo / Risco:</strong> {gift.costNote}
                                        </p>
                                    )}
                                </article>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // 3. COMBAT & MANEUVERS
    if (moduleConfig.id === 'combat-maneuvers') {
        return (
            <div>
                <SectionHeader
                    title={moduleConfig.title}
                    subtitle="Fôlego de Combate, todas as 26 Manobras reais, Tipos de Dano e 19 Status."
                    hanja={moduleConfig.hanja}
                    stats={[
                        { label: 'Manobras', value: String(catalog.maneuvers.length) },
                        {
                            label: 'Tipos de Dano',
                            value: String(DAMAGE_AND_STATUS_DATA.damageTypes.length),
                        },
                        { label: 'Status', value: String(DAMAGE_AND_STATUS_DATA.statuses.length) },
                    ]}
                />

                <UnderlineTabs
                    ariaLabel="Subseções de Combate e Manobras"
                    activeId={combatTab}
                    onChange={setCombatTab}
                    tabs={[
                        {
                            id: 'maneuvers',
                            label: 'Fôlego & 26 Manobras',
                            count: catalog.maneuvers.length,
                        },
                        {
                            id: 'damage',
                            label: 'Tipos de Dano',
                            count: DAMAGE_AND_STATUS_DATA.damageTypes.length,
                        },
                        {
                            id: 'status',
                            label: 'Status de Combate',
                            count: DAMAGE_AND_STATUS_DATA.statuses.length,
                        },
                    ]}
                />

                {combatTab === 'maneuvers' && (
                    <div className="space-y-5">
                        <div className="editorial-frame border-l-2 border-l-[#C69C4D] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                <div className="flex items-center gap-2">
                                    <Flame className="w-4 h-4 text-[#C69C4D]" />
                                    <h2 className="font-display text-base font-bold text-[#ECEAE4]">
                                        Regra do Fôlego de Combate
                                    </h2>
                                </div>
                                <span className="font-mono text-xs px-2.5 py-1 rounded-xs bg-[#121722] border border-[#C69C4D]/60 text-[#C69C4D]">
                                    {MANEUVERS_DATA.breathRules.formulaLabel}
                                </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs text-[#CBD5E1]">
                                <div className="p-2.5 rounded-xs bg-[#121722] border border-[#1E2434]">
                                    {MANEUVERS_DATA.breathRules.startOfCombat}
                                </div>
                                <div className="p-2.5 rounded-xs bg-[#121722] border border-[#1E2434]">
                                    {MANEUVERS_DATA.breathRules.turnRecovery}
                                </div>
                                <div className="p-2.5 rounded-xs bg-[#121722] border border-[#1E2434]">
                                    {MANEUVERS_DATA.breathRules.criticalRecovery}
                                </div>
                                <div className="p-2.5 rounded-xs bg-[#121722] border border-[#1E2434]">
                                    {MANEUVERS_DATA.breathRules.outOfCombatRecovery}
                                </div>
                                <div className="p-2.5 rounded-xs bg-[#121722] border border-[#1E2434]">
                                    {MANEUVERS_DATA.breathRules.usageLimit}
                                </div>
                                <div className="p-2.5 rounded-xs bg-[#121722] border border-[#7F1D1D]/70 text-[#FCA5A5]">
                                    {MANEUVERS_DATA.breathRules.distinctionRule}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap gap-1.5">
                                {(['all', 1, 2, 3, 4, 5] as const).map((cost) => (
                                    <button
                                        key={String(cost)}
                                        type="button"
                                        onClick={() => setCostFilter(cost)}
                                        className={`px-3 py-1.5 rounded-xs text-xs font-mono border transition-colors ${
                                            costFilter === cost
                                                ? 'bg-[#C81E1E] border-[#DC2626] text-[#ECEAE4]'
                                                : 'bg-[#0B0E15] border-[#1E2434] text-[#9CA3B4] hover:text-[#ECEAE4]'
                                        }`}
                                    >
                                        {cost === 'all' ? 'Todos os Custos' : `${cost} Fôlego`}
                                    </button>
                                ))}
                            </div>
                            <div className="relative w-full sm:w-64">
                                <Search className="w-3.5 h-3.5 text-[#9CA3B4] absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={maneuverSearch}
                                    onChange={(e) => setManeuverSearch(e.target.value)}
                                    placeholder="Filtrar manobra…"
                                    aria-label="Filtrar manobra"
                                    autoComplete="off"
                                    className="w-full pl-8 pr-3 py-1.5 rounded-xs bg-[#0B0E15] border border-[#1E2434] text-xs text-[#ECEAE4] placeholder-[#9CA3B4]/60 focus:outline-none focus-visible:border-[#DC2626] focus-visible:ring-1 focus-visible:ring-[#DC2626]"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {filteredManeuvers.map((m) => {
                                const isOpen = expandedManeuverId === m.id;
                                return (
                                    <div
                                        key={m.id}
                                        className="eclipse-cv-card editorial-frame hover:border-[#7F1D1D]/80 transition-colors overflow-hidden"
                                    >
                                        <button
                                            type="button"
                                            aria-expanded={isOpen}
                                            onClick={() =>
                                                setExpandedManeuverId(isOpen ? null : m.id)
                                            }
                                            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="font-mono tabular-nums text-[11px] font-bold px-2 py-0.5 rounded-xs bg-[#C69C4D]/15 border border-[#C69C4D]/60 text-[#C69C4D]">
                                                        {m.cost} Fôlego
                                                    </span>
                                                    <span className="font-display text-sm font-bold text-[#ECEAE4]">
                                                        {m.name}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-[#9CA3B4] mt-1">
                                                    <strong className="text-[#CBD5E1]">
                                                        Gatilho:
                                                    </strong>{' '}
                                                    {m.trigger}
                                                </div>
                                            </div>
                                            {isOpen ? (
                                                <ChevronUp className="w-4 h-4 text-[#9CA3B4] shrink-0" />
                                            ) : (
                                                <ChevronDown className="w-4 h-4 text-[#9CA3B4] shrink-0" />
                                            )}
                                        </button>
                                        <div
                                            className={`px-4 pb-3 pt-1.5 border-t border-[#1E2434]/60 text-xs text-[#CBD5E1] ${
                                                isOpen ? 'block' : 'hidden sm:block'
                                            }`}
                                        >
                                            {m.effect}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {combatTab === 'damage' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="font-display text-lg font-bold text-[#ECEAE4]">
                                Tipos de Dano
                            </h2>
                            <div className="flex flex-wrap gap-1.5">
                                {(
                                    [
                                        ['all', 'Todos'],
                                        ['common', 'Comuns'],
                                        ['special', 'Especiais'],
                                        ['elemental', 'Elementais'],
                                    ] as const
                                ).map(([cat, label]) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setDamageCategoryFilter(cat)}
                                        className={`px-2.5 py-1 rounded-xs text-xs border ${
                                            damageCategoryFilter === cat
                                                ? 'bg-[#C81E1E] border-[#DC2626] text-[#ECEAE4]'
                                                : 'bg-[#0B0E15] border-[#1E2434] text-[#9CA3B4]'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {filteredDamages.map((dmg) => (
                                <div
                                    key={dmg.id}
                                    className="eclipse-cv-card editorial-frame p-3.5"
                                >
                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                        <span className="font-display text-sm font-bold text-[#ECEAE4]">
                                            {dmg.name}
                                        </span>
                                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-xs bg-[#121722] border border-[#1E2434] text-[#C69C4D]">
                                            {dmg.category === 'common'
                                                ? 'Comum'
                                                : dmg.category === 'special'
                                                  ? 'Especial'
                                                  : 'Elemental'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#CBD5E1] leading-relaxed">
                                        {dmg.summary}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {combatTab === 'status' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="font-display text-lg font-bold text-[#ECEAE4]">
                                Status de Combate ({filteredStatuses.length})
                            </h2>
                            <div className="relative w-full sm:w-64">
                                <Search className="w-3.5 h-3.5 text-[#9CA3B4] absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={statusSearch}
                                    onChange={(e) => setStatusSearch(e.target.value)}
                                    placeholder="Filtrar status..."
                                    className="w-full pl-8 pr-3 py-1.5 rounded-xs bg-[#0B0E15] border border-[#1E2434] text-xs text-[#ECEAE4] focus:outline-none focus:border-[#B91C1C]"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {filteredStatuses.map((st) => (
                                <div
                                    key={st.id}
                                    className="eclipse-cv-card editorial-frame p-3.5"
                                >
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <span className="font-display text-sm font-bold text-[#ECEAE4]">
                                            {st.name}
                                        </span>
                                        <span
                                            className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-xs border ${
                                                st.severity === 'positivo'
                                                    ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-300'
                                                    : st.severity === 'grave'
                                                      ? 'bg-[#7F1D1D]/35 border-[#B91C1C]/70 text-[#FCA5A5]'
                                                      : st.severity === 'leve'
                                                        ? 'bg-amber-950/40 border-amber-700/60 text-amber-200'
                                                        : 'bg-[#121722] border-[#1E2434] text-[#CBD5E1]'
                                            }`}
                                        >
                                            {st.severity}
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#CBD5E1]">{st.summary}</p>
                                    {st.keyRestriction && (
                                        <p className="text-xs text-[#C69C4D] font-medium mt-1.5">
                                            Atenção: {st.keyRestriction}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // 4. ORIGINS & SPECIALIZATIONS
    if (moduleConfig.id === 'origins-specializations') {
        // Separação por linhagem: ausente = Caçador. Itens de Oni só chegam por pacote importado.
        const hunterOrigins = catalog.origins.filter(isHunterTrack);
        const hunterSpecs = catalog.specializations.filter(isHunterTrack);
        const oniModule = modules.find((m) => m.id === 'oni-dossier');
        // Gate anti-spoiler: módulo ausente ou released !== true = selado.
        const oniReleased = oniModule?.released === true;
        const oniOrigins = oniReleased ? catalog.origins.filter(isOniTrack) : [];
        const oniSpecs = oniReleased ? catalog.specializations.filter(isOniTrack) : [];

        const hasPendingOrigins = hunterOrigins.some((o) => o.awaitingFullPack);
        const hasPendingSpecs = hunterSpecs.some((s) => s.awaitingFullPack);

        const toOriginBanner = (origin: OriginRule) => ({
            id: origin.id,
            title: origin.name,
            epithet: origin.epithet,
            badge:
                origin.factionTrack === 'oni'
                    ? `d20 #${origin.rollNumber}`
                    : `d12 #${origin.rollNumber}`,
            summary: origin.summary,
            heroLine: origin.heroLine,
            accentHex: origin.accentHex,
            bannerImage: origin.bannerImage,
            pageHref: `#/sistema/origens/${origin.id}`,
            stats: [
                { label: 'PDV Base', value: `${origin.basePdv} + VIT` },
                { label: 'PDR Base', value: `${origin.basePdr} + FDV` },
                {
                    label: 'Despertar',
                    value:
                        origin.factionTrack === 'oni'
                            ? `${origin.abilities.length} Traços Oni`
                            : 'Nível 1 & Nível 6',
                },
            ],
            origin,
        });

        const toSpecBanner = (spec: SpecializationRule) => ({
            id: spec.id,
            title: spec.name,
            epithet: spec.epithet,
            badge: `${spec.ranks.length} Ranks · C–SS`,
            summary: spec.summary,
            accentHex: spec.accentHex,
            bannerImage: spec.bannerImage,
            pageHref: `#/sistema/classes/${spec.id}`,
            stats: [
                { label: 'Progressão', value: 'Ranks C · B · A · S · SS' },
                {
                    label: '2ª Respiração',
                    value: spec.unlocksSecondaryBreathing ? 'Desbloqueia' : 'Foco Único',
                },
            ],
            spec,
        });

        const renderOriginDetails = ({ origin }: { origin: OriginRule }) => (
            <ul className="space-y-4">
                {origin.abilities.map((ab) => (
                    <li
                        key={`${origin.id}-${ab.level}-${ab.name}`}
                        className="border-l-[3px] pl-3"
                        style={{ borderLeftColor: origin.accentHex ?? '#C69C4D' }}
                    >
                        <p className="flex flex-wrap items-center gap-2">
                            <span className="bg-[#1E2434] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ECEAE4]">
                                Nível {ab.level}
                            </span>
                            <span className="font-sans text-sm font-bold text-[#ECEAE4]">
                                {ab.name}
                            </span>
                        </p>
                        <p className="mt-1 text-[13px] leading-relaxed text-[#9CA3B4]">
                            {ab.description}
                        </p>
                    </li>
                ))}
            </ul>
        );

        const renderSpecDetails = ({ spec }: { spec: SpecializationRule }) => {
            const activeRank = spec.ranks.find((r) => r.rank === selectedSpecRank) ?? spec.ranks[0];
            return (
                <div className="space-y-3">
                    <div
                        className="flex flex-wrap gap-1.5"
                        role="tablist"
                        aria-label={`Ranks de ${spec.name}`}
                    >
                        {spec.ranks.map((rk) => {
                            const active = rk.rank === activeRank.rank;
                            return (
                                <button
                                    key={rk.rank}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setSelectedSpecRank(rk.rank)}
                                    className={`min-h-9.5 px-3 py-1.5 font-mono text-xs font-bold border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ECEAE4] ${
                                        active
                                            ? 'bg-[#1E2434] border-[#ECEAE4]/60 text-[#ECEAE4]'
                                            : 'bg-transparent border-[#1E2434] text-[#9CA3B4] hover:border-[#9CA3B4] hover:text-[#ECEAE4]'
                                    }`}
                                    style={
                                        active
                                            ? {
                                                  boxShadow: `inset 0 3px 0 ${spec.accentHex ?? '#DC2626'}`,
                                              }
                                            : undefined
                                    }
                                >
                                    Rank {rk.rank}
                                </button>
                            );
                        })}
                    </div>

                    {activeRank && (
                        <div
                            className="border-l-[3px] pl-3 space-y-1.5"
                            style={{
                                borderLeftColor: spec.accentHex ?? '#DC2626',
                            }}
                        >
                            <p className="flex flex-wrap items-center gap-2">
                                <span className="bg-[#1E2434] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ECEAE4]">
                                    Rank {activeRank.rank}
                                </span>
                                {activeRank.title && (
                                    <span className="font-sans text-sm font-bold text-[#ECEAE4]">
                                        {activeRank.title}
                                    </span>
                                )}
                            </p>
                            <p className="text-[13px] leading-relaxed text-[#9CA3B4]">
                                {activeRank.description}
                            </p>
                        </div>
                    )}
                </div>
            );
        };

        const oniEmptyState = (label: string) => (
            <div className="rounded-xs border border-[#1E2434] bg-[#0B0E15] px-5 py-8 text-center">
                <p className="text-sm text-[#9CA3B4]">
                    Nenhuma {label} cadastrada. Importe o pacote do Mestre no Gerenciador de Dados.
                </p>
            </div>
        );

        return (
            <div className="space-y-5">
                <SectionHeader
                    title={moduleConfig.title}
                    subtitle={
                        oniReleased
                            ? `Origens e Classes separadas por linhagem: ${hunterOrigins.length} Origens de Caçador (d12), ${hunterSpecs.length} Classes de Caçador e as abas de Oni.`
                            : `Origens e Classes separadas por linhagem: ${hunterOrigins.length} Origens de Caçador (d12), ${hunterSpecs.length} Classes de Caçador e as abas de Oni, seladas até liberação do Mestre.`
                    }
                />

                <UnderlineTabs
                    ariaLabel="Subseções de Origens e Classes"
                    activeId={originTab}
                    onChange={setOriginTab}
                    tabs={[
                        {
                            id: 'origins',
                            label: 'Origens de Caçador',
                            count: hunterOrigins.length,
                        },
                        {
                            id: 'oni-origins',
                            label: 'Origens de Oni',
                            // Selado: sem contagem, para não revelar quantos itens existem.
                            count: oniReleased ? oniOrigins.length : undefined,
                        },
                        {
                            id: 'specializations',
                            label: 'Classes de Caçador',
                            count: hunterSpecs.length,
                        },
                        {
                            id: 'oni-classes',
                            label: 'Classes de Oni',
                            count: oniReleased ? oniSpecs.length : undefined,
                        },
                    ]}
                />

                {originTab === 'origins' && (
                    <div className="space-y-4">
                        {hasPendingOrigins && (
                            <ExpansionNoticeBanner
                                onOpenSettings={onOpenDataManager}
                                detail="Habilidades complementares serão exibidas automaticamente ao importar o pacote JSON."
                            />
                        )}

                        <ShowcaseBannerDeck
                            items={hunterOrigins.map(toOriginBanner)}
                            activeId={selectedOriginId}
                            onSelect={setSelectedOriginId}
                            ariaLabel="Origens de Caçador"
                            categoryLabel="Origens de Caçador · Tabela d12"
                            glyphKind="origens"
                            detailsSurface="paper"
                            renderDetails={renderOriginDetails}
                        />
                    </div>
                )}

                {originTab === 'oni-origins' &&
                    (!oniReleased ? (
                        <SealedOniPanel
                            title="Origens de Oni"
                            notice={oniModule?.sealNotice}
                            onBack={() => setOriginTab('origins')}
                        />
                    ) : oniOrigins.length === 0 ? (
                        oniEmptyState('Origem de Oni')
                    ) : (
                        <ShowcaseBannerDeck
                            items={oniOrigins.map(toOriginBanner)}
                            activeId={selectedOniOriginId || oniOrigins[0]?.id || ''}
                            onSelect={setSelectedOniOriginId}
                            ariaLabel="Origens de Oni"
                            categoryLabel="Origens de Oni"
                            glyphKind="origens"
                            detailsSurface="paper"
                            renderDetails={renderOriginDetails}
                        />
                    ))}

                {originTab === 'specializations' && (
                    <div className="space-y-4">
                        {hasPendingSpecs && (
                            <ExpansionNoticeBanner
                                onOpenSettings={onOpenDataManager}
                                detail="Progressões complementares de Rank aguardam pacote JSON."
                            />
                        )}

                        <ShowcaseBannerDeck
                            items={hunterSpecs.map(toSpecBanner)}
                            activeId={selectedSpecId}
                            onSelect={(id) => {
                                setSelectedSpecId(id);
                                setSelectedSpecRank('C');
                            }}
                            ariaLabel="Classes de Caçador"
                            categoryLabel="Classes de Caçador · Progressão de Rank"
                            glyphKind="classes"
                            detailsSurface="paper"
                            renderDetails={renderSpecDetails}
                        />
                    </div>
                )}

                {originTab === 'oni-classes' &&
                    (!oniReleased ? (
                        <SealedOniPanel
                            title="Classes de Oni"
                            notice={oniModule?.sealNotice}
                            onBack={() => setOriginTab('specializations')}
                        />
                    ) : oniSpecs.length === 0 ? (
                        oniEmptyState('Classe de Oni')
                    ) : (
                        <ShowcaseBannerDeck
                            items={oniSpecs.map(toSpecBanner)}
                            activeId={selectedOniSpecId || oniSpecs[0]?.id || ''}
                            onSelect={(id) => {
                                setSelectedOniSpecId(id);
                                setSelectedSpecRank('C');
                            }}
                            ariaLabel="Classes de Oni"
                            categoryLabel="Classes de Oni · Progressão de Rank"
                            glyphKind="classes"
                            detailsSurface="paper"
                            renderDetails={renderSpecDetails}
                        />
                    ))}
            </div>
        );
    }

    // 5. BREATHINGS
    if (moduleConfig.id === 'breathings') {
        const BREATHING_ACCENTS: Record<string, string> = {
            chamas: '#EF4444',
            neve: '#7DD3FC',
            pedra: '#A8A29E',
            nevoa: '#94A3B8',
            metal: '#CBD5E1',
            magma: '#F97316',
            sangue: '#DC2626',
            raposa: '#F59E0B',
            recuperacao: '#10B981',
            agua: '#38BDF8',
            trovao: '#FACC15',
            vento: '#34D399',
        };
        const list = filteredBreathings.length > 0 ? filteredBreathings : catalog.breathings;
        const activeId = list.some((b) => b.id === selectedBreathingId)
            ? selectedBreathingId
            : (list[0]?.id ?? '');

        const breathingBannerItems = list.map((breath) => ({
            id: breath.id,
            title: breath.name,
            epithet: breath.category.toUpperCase(),
            badge: `${breath.forms.length} Formas`,
            summary: breath.concept,
            accentHex: BREATHING_ACCENTS[breath.id] ?? '#DC2626',
            stats: [
                { label: 'Categoria', value: breath.category },
                { label: 'Formas', value: `${breath.forms.length} técnicas` },
                {
                    label: 'NR Inicial',
                    value: breath.forms[0] ? `NR ${breath.forms[0].nrRequired}` : 'Base',
                },
            ],
            breath,
        }));

        return (
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2434] pb-3">
                    <div
                        role="tablist"
                        aria-label="Categorias de Respiração"
                        className="tab-strip flex gap-1 overflow-x-auto"
                    >
                        {(
                            [
                                ['all', 'Todas'],
                                ['elemental', 'Elementais'],
                                ['derivada', 'Derivadas'],
                                ['fundamental', 'Fundamentais'],
                            ] as const
                        ).map(([cat, label]) => (
                            <button
                                key={cat}
                                type="button"
                                role="tab"
                                aria-selected={breathingFilter === cat}
                                onClick={() => setBreathingFilter(cat)}
                                className={`px-3 py-1.5 text-xs font-medium border-b-2 transition-colors ${
                                    breathingFilter === cat
                                        ? 'border-[#DC2626] text-[#ECEAE4]'
                                        : 'border-transparent text-[#9CA3B4] hover:text-[#ECEAE4]'
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 text-[#9CA3B4] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={breathingSearch}
                            onChange={(e) => setBreathingSearch(e.target.value)}
                            placeholder="Buscar respiração…"
                            aria-label="Buscar respiração"
                            autoComplete="off"
                            className="w-full pl-8 pr-3 py-1.5 rounded-xs bg-[#0B0E15] border border-[#1E2434] text-xs text-[#ECEAE4] focus:outline-none focus-visible:border-[#DC2626] focus-visible:ring-1 focus-visible:ring-[#DC2626]"
                        />
                    </div>
                </div>

                <ShowcaseBannerDeck
                    items={breathingBannerItems}
                    activeId={activeId}
                    onSelect={setSelectedBreathingId}
                    ariaLabel="Estilos de Respiração"
                    categoryLabel="Respirações · Estilos de Combate"
                    renderDetails={({ breath }) =>
                        breath.forms.length > 0 ? (
                            <div className="space-y-4">
                                {breath.forms.map((form) => (
                                    <BreathingFormCard
                                        key={`${breath.id}-form-${form.order}`}
                                        form={form}
                                        accent={BREATHING_ACCENTS[breath.id] ?? '#DC2626'}
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-[#9CA3B4]">
                                Estilos fundamentais e formas complementares disponíveis via pacote
                                do Mestre.
                            </p>
                        )
                    }
                />
            </div>
        );
    }

    // 6. WEAPONS & GEAR
    if (moduleConfig.id === 'weapons-gear') {
        const hasPendingArsenal = catalog.basicArsenal.some((w) => w.awaitingFullPack);
        return (
            <div className="space-y-5">
                <SectionHeader
                    title={moduleConfig.title}
                    subtitle="Regra de Proficiência Nominal, 9 Propriedades de Armas, 12 Cores de Nichirin e Arsenal."
                    hanja={moduleConfig.hanja}
                    accentHex="#C69C4D"
                    stats={[
                        { label: 'Propriedades', value: String(catalog.weaponProperties.length) },
                        { label: 'Cores Aetherion', value: String(catalog.nichirinColors.length) },
                        { label: 'Arsenal Base', value: String(catalog.basicArsenal.length) },
                    ]}
                />

                <div className="editorial-frame border-l-2 border-l-[#DC2626] p-4">
                    <div className="flex items-center gap-2 mb-1.5">
                        <Swords className="w-4 h-4 text-[#DC2626]" />
                        <h2 className="font-display text-base font-bold text-[#ECEAE4]">
                            {WEAPONS_AND_GEAR_DATA.proficiencyRule.title}
                        </h2>
                    </div>
                    <p className="text-sm text-[#CBD5E1] mb-2">
                        {WEAPONS_AND_GEAR_DATA.proficiencyRule.summary}
                    </p>
                    <ul className="space-y-1 text-xs text-[#9CA3B4] list-disc pl-5">
                        {WEAPONS_AND_GEAR_DATA.proficiencyRule.withoutProficiency.map((w) => (
                            <li key={w}>{w}</li>
                        ))}
                    </ul>
                </div>

                <UnderlineTabs
                    ariaLabel="Subseções de Armas e Equipamentos"
                    activeId={weaponsTab}
                    onChange={setWeaponsTab}
                    tabs={[
                        {
                            id: 'properties',
                            label: '9 Propriedades',
                            count: catalog.weaponProperties.length,
                        },
                        {
                            id: 'aetherion',
                            label: 'Aetherion & 12 Cores',
                            count: 12,
                        },
                        {
                            id: 'nichirin',
                            label: 'Cores (Chaves Foundry)',
                            count: catalog.nichirinColors.length,
                        },
                        {
                            id: 'arsenal',
                            label: 'Arsenal Básico',
                            count: catalog.basicArsenal.length,
                        },
                    ]}
                />

                {weaponsTab === 'properties' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        {catalog.weaponProperties.map((prop) => (
                            <div
                                key={prop.id}
                                className="eclipse-cv-card editorial-frame p-4"
                            >
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                    <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                        {prop.name}
                                    </h3>
                                    {prop.attributeHint && (
                                        <span className="font-mono text-[10px] px-2 py-0.5 rounded-xs bg-[#121722] border border-[#1E2434] text-[#C69C4D]">
                                            {prop.attributeHint}
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-[#CBD5E1] mb-2">{prop.summary}</p>
                                <ul className="space-y-1 text-xs text-[#9CA3B4] list-disc pl-4">
                                    {prop.mechanics.map((m) => (
                                        <li key={m}>{m}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                )}

                {weaponsTab === 'aetherion' && <AetherionSimulator />}

                {weaponsTab === 'nichirin' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                        {catalog.nichirinColors.map((color) => (
                            <div
                                key={color.id}
                                className="editorial-frame p-3.5 flex items-center gap-3"
                            >
                                <span
                                    className="w-8 h-8 rounded-full border border-[#f6efe6]/20 shrink-0 shadow-inner"
                                    style={{ backgroundColor: color.swatchHex }}
                                    aria-hidden="true"
                                />
                                <div className="min-w-0">
                                    <div className="font-display text-sm font-bold text-[#ECEAE4]">
                                        {color.name}
                                    </div>
                                    <code className="text-[10px] font-mono text-[#9CA3B4] block truncate">
                                        {color.foundryKey}
                                    </code>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {weaponsTab === 'arsenal' && (
                    <div className="space-y-4">
                        {hasPendingArsenal && (
                            <ExpansionNoticeBanner
                                onOpenSettings={onOpenDataManager}
                                detail="Tabela completa de armas, danos fixos e equipamentos aguarda o pacote JSON do Mestre."
                            />
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            {catalog.basicArsenal.map((weapon) => (
                                <div
                                    key={weapon.id}
                                    className="editorial-frame p-4"
                                >
                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                        <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                            {weapon.name}
                                        </h3>
                                        <div className="flex gap-1 flex-wrap">
                                            {weapon.properties.map((p) => (
                                                <span
                                                    key={p}
                                                    className="text-[10px] font-mono px-2 py-0.5 rounded-xs bg-[#121722] border border-[#1E2434] text-[#C69C4D]"
                                                >
                                                    {p}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-xs text-[#9CA3B4]">{weapon.note}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // 7. PROGRESSION & CIVIL LIFE
    if (moduleConfig.id === 'progression-civil') {
        return (
            <div>
                <SectionHeader
                    title={moduleConfig.title}
                    subtitle="Progressão sem XP, Patentes 1–14, Maestria 15–20 (Em Avaliação), NR, Salário, Interlúdio e Vida Civil."
                    hanja={moduleConfig.hanja}
                    accentHex="#C69C4D"
                    stats={[
                        { label: 'Patentes', value: 'Nv. 1–14' },
                        { label: 'Maestria', value: 'Nv. 15–20' },
                        { label: 'NR Máx.', value: '4' },
                    ]}
                />

                <UnderlineTabs
                    ariaLabel="Subseções de Progressão e Vida Civil"
                    activeId={progressionTab}
                    onChange={setProgressionTab}
                    tabs={[
                        {
                            id: 'ranks',
                            label: 'Patentes 1–14 & Level Up',
                            count: PROGRESSION_AND_CIVIL_DATA.ranks.length,
                        },
                        {
                            id: 'mastery',
                            label: 'Maestria 15–20 (Em Avaliação)',
                            count: PROGRESSION_AND_CIVIL_DATA.masteryExtension.length,
                        },
                        {
                            id: 'nr',
                            label: 'Nível de Respiração (NR)',
                            count: PROGRESSION_AND_CIVIL_DATA.nrProgression.length,
                        },
                        {
                            id: 'civil',
                            label: 'Vida Civil & Esportes',
                            count: PROGRESSION_AND_CIVIL_DATA.civilSports.length,
                        },
                    ]}
                />

                {progressionTab === 'ranks' && (
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="editorial-frame p-4">
                                <h2 className="font-display text-base font-bold text-[#ECEAE4] mb-1.5">
                                    {PROGRESSION_AND_CIVIL_DATA.noXpRule.title}
                                </h2>
                                <p className="text-xs text-[#CBD5E1] mb-3">
                                    {PROGRESSION_AND_CIVIL_DATA.noXpRule.summary}
                                </p>
                                <ul className="space-y-1.5 text-xs text-[#9CA3B4] list-disc pl-4">
                                    {PROGRESSION_AND_CIVIL_DATA.noXpRule.independentAxes.map(
                                        (ax) => (
                                            <li key={ax}>{ax}</li>
                                        )
                                    )}
                                </ul>
                            </div>

                            <div className="editorial-frame border-l-2 border-l-[#C69C4D] p-4 flex flex-col justify-between">
                                <div>
                                    <h2 className="font-display text-base font-bold text-[#ECEAE4] mb-2">
                                        Fórmulas de Level Up (Nível 2+)
                                    </h2>
                                    <p className="text-xs text-[#9CA3B4] mb-3">
                                        {PROGRESSION_AND_CIVIL_DATA.levelUpFormula.summary}
                                    </p>
                                    <div className="space-y-2 font-mono text-xs">
                                        <div className="p-2.5 rounded-xs bg-[#121722] border border-[#1E2434] text-[#ECEAE4]">
                                            PDV:{' '}
                                            {PROGRESSION_AND_CIVIL_DATA.levelUpFormula.pdvPerLevel}
                                        </div>
                                        <div className="p-2.5 rounded-xs bg-[#121722] border border-[#1E2434] text-[#CBD5E1]">
                                            PDR:{' '}
                                            {PROGRESSION_AND_CIVIL_DATA.levelUpFormula.pdrPerLevel}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="editorial-frame overflow-hidden">
                            <div className="px-4 py-3 bg-[#121722] border-b border-[#1E2434] flex items-center justify-between">
                                <h2 className="font-display text-base font-bold text-[#ECEAE4]">
                                    Patentes Oficiais (Níveis 1–14)
                                </h2>
                                <span className="font-mono text-[11px] text-[#9CA3B4]">
                                    Escala Foundry: nvl_1 .. nvl_14
                                </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-x divide-[#1E2434]">
                                {PROGRESSION_AND_CIVIL_DATA.ranks.map((r) => (
                                    <div
                                        key={r.level}
                                        className="px-4 py-3 text-xs space-y-1 hover:bg-[#121722]/40 transition-colors"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono tabular-nums font-bold text-[#C69C4D] w-9">
                                                    Nv{r.level}
                                                </span>
                                                <span className="text-[#ECEAE4] font-semibold">
                                                    {r.rankName}
                                                </span>
                                            </div>
                                            <code className="text-[10px] font-mono text-[#9CA3B4]">
                                                {r.foundryLevelKey}
                                            </code>
                                        </div>
                                        {r.milestone && (
                                            <p className="text-[11px] text-[#9CA3B4] leading-snug pl-11">
                                                {r.milestone}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {progressionTab === 'mastery' && (
                    <div className="space-y-4">
                        <div className="editorial-frame border-l-2 border-l-amber-600 p-4 flex flex-wrap items-center justify-between gap-2">
                            <div className="text-xs text-[#CBD5E1]">
                                Os três estágios da Maestria (Níveis 15–20) reproduzem a extensão
                                v0.3 ainda sujeita a homologação mecânica em mesa.
                            </div>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-xs bg-amber-950/70 border border-amber-700/70 text-amber-300">
                                EM AVALIAÇÃO
                            </span>
                        </div>

                        <div className="space-y-4">
                            {PROGRESSION_AND_CIVIL_DATA.masteryExtension.map((tier) => (
                                <div
                                    key={tier.title}
                                    className="editorial-frame p-4 sm:p-5 space-y-3"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h2 className="font-display text-lg font-bold text-[#ECEAE4]">
                                            {tier.levelsLabel} · {tier.title}
                                        </h2>
                                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-xs bg-amber-950/70 border border-amber-700/60 text-amber-300">
                                            EM AVALIAÇÃO
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#9CA3B4]">{tier.note}</p>
                                    {tier.abilities && tier.abilities.length > 0 && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#1E2434]">
                                            {tier.abilities.map((ab) => (
                                                <div
                                                    key={`${tier.title}-${ab.level}-${ab.name}`}
                                                    className="p-3 rounded-xs bg-[#121722] border border-[#1E2434]"
                                                >
                                                    <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                                                        <span className="text-xs font-semibold text-[#C69C4D]">
                                                            Nv{ab.level} · {ab.name}
                                                        </span>
                                                        {(ab.cost || ab.limit) && (
                                                            <span className="font-mono text-[10px] text-[#CBD5E1]">
                                                                {[ab.cost, ab.limit]
                                                                    .filter(Boolean)
                                                                    .join(' · ')}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-[#CBD5E1] leading-relaxed">
                                                        {ab.description}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {progressionTab === 'nr' && (
                    <div className="editorial-frame p-5 max-w-2xl">
                        <h2 className="font-display text-base font-bold text-[#ECEAE4] mb-1">
                            Desbloqueio de Nível de Respiração (NR)
                        </h2>
                        <p className="text-xs text-[#9CA3B4] mb-4">
                            O NR permanece limitado a 4 até o nível 20 e define quais Formas podem
                            ser aprendidas e executadas.
                        </p>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                                <thead>
                                    <tr className="border-b border-[#1E2434] text-[#9CA3B4]">
                                        <th className="py-2.5 pr-4">Nível de Respiração</th>
                                        <th className="py-2.5 pr-4">Respiração Primária</th>
                                        <th className="py-2.5">Respiração Secundária (2 Resp.)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#1E2434]/70 font-mono tabular-nums">
                                    {PROGRESSION_AND_CIVIL_DATA.nrProgression.map((row) => (
                                        <tr key={row.nr}>
                                            <td className="py-2.5 pr-4 font-bold text-[#C69C4D]">
                                                NR {row.nr}
                                            </td>
                                            <td className="py-2.5 pr-4 text-[#ECEAE4]">
                                                Nível {row.primaryLevel}
                                            </td>
                                            <td className="py-2.5 text-[#CBD5E1]">
                                                Nível {row.secondaryLevel}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {progressionTab === 'civil' && (
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="editorial-frame p-5 space-y-3">
                                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C69C4D]">
                                    Salário da Corporação · Moedas de Honra
                                </p>
                                <h2 className="font-display text-base font-bold text-[#ECEAE4]">
                                    Recompensa Base por Classe de Missão
                                </h2>
                                <p className="text-xs text-[#9CA3B4] leading-relaxed">
                                    Pagamento oficial por Exterminador sobrevivente. Se a Classe
                                    Real superar a Classe Oficial, prova parcial rende metade da
                                    diferença e prova clara rende a diferença completa.
                                </p>
                                <div className="overflow-x-auto">
                                    <table className="sistema-table">
                                        <thead>
                                            <tr>
                                                <th>Classe</th>
                                                <th>Perigo</th>
                                                <th className="text-right">Recompensa</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {[
                                                ['C', 'Pouco perigo', '30 Moedas'],
                                                ['B', 'Intermediário', '50 Moedas'],
                                                ['A', 'Considerável', '80 Moedas'],
                                                ['S', 'Extremo', '100 Moedas'],
                                                ['SS', 'Mortal', '130 Moedas'],
                                            ].map(([cls, danger, pay]) => (
                                                <tr key={cls}>
                                                    <td className="font-mono font-bold text-[#E0B96B]">
                                                        Classe {cls}
                                                    </td>
                                                    <td>{danger}</td>
                                                    <td className="text-right font-mono font-bold text-[#ECEAE4] tabular-nums">
                                                        {pay}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="editorial-frame p-5 space-y-3">
                                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C69C4D]">
                                    Entre Missões · 1 Semana = 1 Ação de Interlúdio
                                </p>
                                <h2 className="font-display text-base font-bold text-[#ECEAE4]">
                                    Interlúdio, Treino &amp; Reabilitação
                                </h2>
                                <p className="text-xs text-[#9CA3B4] leading-relaxed">
                                    Cada semana permite <strong>1 Atividade Principal</strong> +{' '}
                                    <strong>1 Atividade Secundária leve</strong> compatível (ex.:
                                    Treino de Arma + Meditação leve ou Reabilitação leve).
                                </p>
                                <ul className="space-y-1.5 text-xs text-[#CBD5E1] list-disc pl-4">
                                    <li>
                                        <strong>Treino Físico (VIT / FOR / DEX):</strong> falha por
                                        4–7 gera Fadiga Corporal (24h); por 8+ soma +1 Exaustão.
                                    </li>
                                    <li>
                                        <strong>Treino Mental (INT / SAB / CAR):</strong> falha por
                                        4–7 gera Fadiga Mental (24h); por 8+ impõe Desvantagem em
                                        treinos mentais por 48h.
                                    </li>
                                    <li>
                                        <strong>Treino Espiritual (FDV):</strong> falha por 8+ gera
                                        Fadiga Espiritual + perda temporária de{' '}
                                        <code className="font-mono text-[#C69C4D]">FDV × 2</code>{' '}
                                        PDR até Sono Completo.
                                    </li>
                                    <li>
                                        <strong>20 Natural no Treino:</strong> concede sucesso
                                        normal, <strong>+10 Ecos</strong> e 1 Iluminação Parcial.
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="editorial-frame p-5">
                            <div className="flex items-center gap-2 mb-3">
                                <Trophy className="w-4 h-4 text-[#C69C4D]" />
                                <h2 className="font-display text-lg font-bold text-[#ECEAE4]">
                                    Vida Civil &amp; Interlúdio: Esportes Escolares
                                </h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                                {PROGRESSION_AND_CIVIL_DATA.civilSports.map((sp) => (
                                    <div
                                        key={sp.id}
                                        className="rounded-xs bg-[#121722] border border-[#1E2434] p-4"
                                    >
                                        <div className="text-[10px] font-mono uppercase text-[#C69C4D]">
                                            {sp.context}
                                        </div>
                                        <h3 className="font-display text-base font-bold text-[#ECEAE4] mt-0.5">
                                            {sp.name}
                                        </h3>
                                        <p className="text-xs text-[#9CA3B4] mt-1.5 leading-relaxed">
                                            {sp.summary}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // 8. BUILD LAB & 3D DICE
    if (moduleConfig.id === 'character-builder') {
        return (
            <BuildLabView
                catalog={catalog}
                modules={modules}
            />
        );
    }

    // 9. DOSSIÊ ONI (liberado pelo Mestre)
    if (moduleConfig.id === 'oni-dossier') {
        const oniOrigins = catalog.origins.filter(isOniTrack);
        const oniClasses = catalog.specializations.filter(isOniTrack);
        const unlockedData = catalog.unlockedModuleContent['oni-dossier'];
        return (
            <div className="space-y-6">
                <SectionHeader
                    title="Dossiê Oni"
                    subtitle="Linhagem, Metamorfose, Progressão 1–20, Kekkijutsus, 20 Origens e 10 Classes liberadas para o lado Oni."
                    badge="LIBERADO"
                    hanja={moduleConfig.hanja}
                    accentHex="#B3121E"
                    stats={[
                        { label: 'Origens d20', value: String(oniOrigins.length) },
                        { label: 'Classes Oni', value: String(oniClasses.length) },
                        { label: 'Progressão', value: 'Nv. 1–20' },
                    ]}
                />

                <UnderlineTabs
                    ariaLabel="Subseções do Dossiê Oni"
                    activeId={oniTab}
                    onChange={setOniTab}
                    tabs={[
                        { id: 'overview', label: 'Visão Geral & Fraquezas' },
                        { id: 'metamorfose', label: 'Metamorfose' },
                        { id: 'progression', label: 'Progressão 1–20', count: 20 },
                        {
                            id: 'kekkijutsu',
                            label: 'Kekkijutsus',
                            count: ONI_KEKKIJUTSU_EXAMPLES.length,
                        },
                    ]}
                />

                {oniTab === 'overview' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <button
                                type="button"
                                onClick={() =>
                                    onNavigateModule('origins-specializations', 'oni-origins')
                                }
                                className="editorial-frame editorial-frame-interactive p-5 text-left"
                            >
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DC2626]">
                                        Linhagem · Origens d20
                                    </span>
                                    <span className="font-mono text-xs text-[#9CA3B4] tabular-nums">
                                        {oniOrigins.length} registradas
                                    </span>
                                </div>
                                <h2 className="font-display text-lg font-bold text-[#ECEAE4]">
                                    Origens de Oni
                                </h2>
                                <p className="mt-1.5 text-xs text-[#9CA3B4] leading-relaxed">
                                    20 linhagens de nascimento Oni com banners, PDV/PDK base e
                                    traços próprios.
                                </p>
                                <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#ECEAE4]">
                                    Abrir Origens{' '}
                                    <ArrowRight
                                        className="w-3.5 h-3.5"
                                        aria-hidden="true"
                                    />
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    onNavigateModule('origins-specializations', 'oni-classes')
                                }
                                className="editorial-frame editorial-frame-interactive p-5 text-left"
                            >
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DC2626]">
                                        Linhagem · Especializações
                                    </span>
                                    <span className="font-mono text-xs text-[#9CA3B4] tabular-nums">
                                        {oniClasses.length} registradas
                                    </span>
                                </div>
                                <h2 className="font-display text-lg font-bold text-[#ECEAE4]">
                                    Classes de Oni
                                </h2>
                                <p className="mt-1.5 text-xs text-[#9CA3B4] leading-relaxed">
                                    10 especializações evolutivas de combate Oni com progressão
                                    completa de Ranks.
                                </p>
                                <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#ECEAE4]">
                                    Abrir Classes{' '}
                                    <ArrowRight
                                        className="w-3.5 h-3.5"
                                        aria-hidden="true"
                                    />
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => onNavigateModule('character-builder')}
                                className="editorial-frame editorial-frame-interactive p-5 text-left"
                            >
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C69C4D]">
                                        Simulação
                                    </span>
                                    <span className="font-mono text-xs text-[#9CA3B4]">3D</span>
                                </div>
                                <h2 className="font-display text-lg font-bold text-[#ECEAE4]">
                                    Lab de Builds &amp; Dados
                                </h2>
                                <p className="mt-1.5 text-xs text-[#9CA3B4] leading-relaxed">
                                    Monte fichas com opções Oni desbloqueadas e teste rolagens na
                                    bandeja 3D.
                                </p>
                                <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#ECEAE4]">
                                    Abrir Laboratório{' '}
                                    <ArrowRight
                                        className="w-3.5 h-3.5"
                                        aria-hidden="true"
                                    />
                                </span>
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {ONI_PILLARS.map((pillar) => (
                                <div
                                    key={pillar.label}
                                    className="editorial-frame p-4"
                                >
                                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C69C4D] mb-1">
                                        Pilar do Sistema Oni
                                    </p>
                                    <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                        {pillar.label}
                                    </h3>
                                    <p className="mt-1.5 text-xs text-[#9CA3B4] leading-relaxed">
                                        {pillar.summary}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-3">
                            <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                Fraquezas Demoníacas (Sem Exceção)
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {ONI_WEAKNESSES.map((weak) => (
                                    <div
                                        key={weak.id}
                                        className="editorial-frame p-4 border-l-2 border-l-[#DC2626]"
                                    >
                                        <h4 className="font-display text-sm font-bold text-[#ECEAE4]">
                                            {weak.name}
                                        </h4>
                                        <p className="mt-1 text-xs font-medium text-[#FCA5A5]">
                                            {weak.rule}
                                        </p>
                                        <p className="mt-1 text-xs text-[#9CA3B4] leading-relaxed">
                                            {weak.detail}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="editorial-frame p-5 space-y-2">
                            <h3 className="font-display text-sm font-bold text-[#ECEAE4]">
                                Recuperação de PDK após a Queda
                            </h3>
                            <p className="text-xs text-[#CBD5E1] leading-relaxed">
                                Onis não recuperam energia como Caçadores. PDK retorna via descanso
                                em escuridão segura, alimentação, habilidade de origem, Kekkijutsu
                                ou sangue de Oni superior. Em combate, ao acertar uma mordida e
                                causar dano, recupera{' '}
                                <strong className="text-[#ECEAE4]">
                                    PDK igual a 1/4 do dano causado
                                </strong>{' '}
                                (arredondado para cima).
                            </p>
                        </div>

                        {unlockedData && (
                            <div className="space-y-4">
                                <p className="text-sm text-[#CBD5E1] max-w-[70ch]">
                                    {unlockedData.summary}
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {unlockedData.sections.map((sec) => (
                                        <div
                                            key={sec.title}
                                            className="editorial-frame p-5"
                                        >
                                            <h3 className="font-display text-base font-bold text-[#ECEAE4] mb-1.5">
                                                {sec.title}
                                            </h3>
                                            <p className="text-xs text-[#CBD5E1] leading-relaxed">
                                                {sec.body}
                                            </p>
                                            {sec.bullets && sec.bullets.length > 0 && (
                                                <ul className="mt-2.5 space-y-1 text-xs text-[#9CA3B4] list-disc pl-4">
                                                    {sec.bullets.map((b) => (
                                                        <li key={b}>{b}</li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {oniTab === 'metamorfose' && (
                    <div className="space-y-6">
                        <blockquote className="editorial-frame p-5 border-l-2 border-l-[#DC2626]">
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DC2626] mb-1.5">
                                O Julgamento do Sangue
                            </p>
                            <p className="font-display text-base italic text-[#ECEAE4]">
                                “{METAMORFOSE_QUOTE}”
                            </p>
                            <p className="mt-2 text-xs text-[#9CA3B4] leading-relaxed">
                                A metamorfose nunca é automática. O personagem realiza{' '}
                                <strong className="text-[#ECEAE4]">3 Testes de Resistência</strong>{' '}
                                consecutivos (
                                <code className="font-mono text-[#C69C4D]">
                                    1d20 + Atributo do Caminho
                                </code>
                                ). Força e Destreza não são válidas.
                            </p>
                        </blockquote>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="editorial-frame p-5 space-y-3">
                                <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                    CD da Metamorfose
                                </h3>
                                <p className="font-mono text-xs text-[#C69C4D] bg-chapter-black border border-[#1E2434] px-3 py-2">
                                    CD = 12 + ⌈Nível / 2⌉ + Modificador do Sangue
                                </p>
                                <div className="overflow-x-auto">
                                    <table className="sistema-table">
                                        <thead>
                                            <tr>
                                                <th>Fonte do Sangue</th>
                                                <th className="text-right">Mod.</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {METAMORFOSE_BLOOD_MODS.map((row) => (
                                                <tr key={row.source}>
                                                    <td>{row.source}</td>
                                                    <td className="text-right font-mono font-bold text-[#FCA5A5] tabular-nums">
                                                        {row.modifier}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="editorial-frame p-5 space-y-4">
                                <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                    Críticos &amp; Conversão da Ficha
                                </h3>
                                <div className="space-y-2 text-xs text-[#CBD5E1]">
                                    <p>
                                        <strong className="text-[#ECEAE4]">20 Natural:</strong>{' '}
                                        conta como <strong>2 sucessos</strong> e preserva uma
                                        lembrança humana intacta (nome, promessa, técnica, rosto ou
                                        juramento).
                                    </p>
                                    <p>
                                        <strong className="text-[#FCA5A5]">1 Natural:</strong> conta
                                        como <strong>2 falhas</strong> e impõe uma{' '}
                                        <strong>Marca Grotesca Permanente</strong>.
                                    </p>
                                </div>
                                <div className="border-t border-[#1E2434] pt-3 space-y-1.5 font-mono text-[11px] text-[#9CA3B4]">
                                    <p>
                                        <span className="text-[#C69C4D]">PDV Humano:</span> 20 +
                                        (VIT × 2) + Nível
                                    </p>
                                    <p>
                                        <span className="text-[#C69C4D]">PDV Exterminador:</span> 30
                                        + (VIT × 3) + (10 × Nível na Queda)
                                    </p>
                                    <p>
                                        <span className="text-[#C69C4D]">PDK Inicial:</span> PDR
                                        Máximo anterior (ou PDK da Origem) + (FDV × 3)
                                    </p>
                                    <p>
                                        <span className="text-[#C69C4D]">Atributos:</span> +1 VIT,
                                        +1 FDV + bônus da Origem Oni
                                    </p>
                                    <p>
                                        <span className="text-[#C69C4D]">
                                            Respiração Corrompida:
                                        </span>{' '}
                                        dano elemental vira 50% Elemental / 50% Necrótico (ignora RD
                                        física e cura comum) e custa PDK.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                Os 5 Caminhos de Resistência
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {METAMORFOSE_PATHS.map((path) => (
                                    <div
                                        key={path.id}
                                        className="editorial-frame p-4 space-y-2"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <h4 className="font-display text-sm font-bold text-[#ECEAE4]">
                                                {path.name}
                                            </h4>
                                            <span className="font-mono text-[10px] font-bold px-2 py-0.5 bg-[#1E2434] text-[#C69C4D]">
                                                1d20 + {path.attribute}
                                            </span>
                                        </div>
                                        <p className="text-xs italic text-[#CBD5E1]">
                                            “{path.quote}”
                                        </p>
                                        <p className="text-xs text-[#9CA3B4]">{path.represents}</p>
                                        <div className="pt-1 border-t border-[#1E2434]/70 space-y-1 text-[11px]">
                                            <p className="text-[#CBD5E1]">
                                                <span className="font-mono uppercase text-[10px] text-[#C69C4D]">
                                                    Preserva:{' '}
                                                </span>
                                                {path.preserves.join('; ')}.
                                            </p>
                                            <p className="text-[#9CA3B4]">
                                                <span className="font-mono uppercase text-[10px] text-[#FCA5A5]">
                                                    Risco em falhas:{' '}
                                                </span>
                                                {path.failureRisks.join('; ')}.
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                Desfechos do Julgamento (0 a 3+ Sucessos)
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {METAMORFOSE_OUTCOMES.map((out) => (
                                    <div
                                        key={out.id}
                                        className="editorial-frame p-4 space-y-2"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <h4 className="font-display text-sm font-bold text-[#ECEAE4]">
                                                {out.title}
                                            </h4>
                                            <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#7F1D1D]/40 text-[#FCA5A5]">
                                                {out.sucessos}
                                            </span>
                                        </div>
                                        <p className="font-mono text-[11px] text-[#C69C4D]">
                                            {out.result}
                                        </p>
                                        <p className="text-xs text-[#CBD5E1]">{out.summary}</p>
                                        <ul className="space-y-1 text-xs text-[#9CA3B4] list-disc pl-4">
                                            {out.details.map((d) => (
                                                <li key={d}>{d}</li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="editorial-frame p-5 space-y-3">
                            <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                Tabela de Compulsões (2 Sucessos — A Cicatriz)
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {METAMORFOSE_COMPULSIONS.map((comp) => (
                                    <div
                                        key={comp.name}
                                        className="border border-[#1E2434] bg-chapter-black/70 p-3"
                                    >
                                        <p className="font-display text-xs font-bold text-[#ECEAE4]">
                                            {comp.name}
                                        </p>
                                        <p className="mt-1 text-xs text-[#9CA3B4] leading-relaxed">
                                            {comp.effect}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {oniTab === 'progression' && (
                    <div className="space-y-6">
                        <div className="editorial-frame p-5 space-y-2">
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C69C4D]">
                                Cálculo Real de PDV &amp; PDK
                            </p>
                            <p className="text-xs text-[#CBD5E1] leading-relaxed">
                                A progressão dos Onis nunca começa do zero: primeiro aplique a
                                fórmula da <strong className="text-[#ECEAE4]">Origem Oni</strong>,
                                depois some o ganho acumulado da tabela abaixo.
                            </p>
                            <p className="font-mono text-xs text-[#ECEAE4] bg-chapter-black border border-[#1E2434] px-3 py-2">
                                PDV/PDK Máximo = Fórmula da Origem Oni + Ganhos Acumulados do Nível
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                            {ONI_PROGRESSION_TIERS.map((t) => (
                                <div
                                    key={t.range}
                                    className="editorial-frame p-3.5"
                                >
                                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#DC2626]">
                                        {t.range}
                                    </span>
                                    <h3 className="mt-1 font-display text-sm font-bold text-[#ECEAE4]">
                                        {t.label}
                                    </h3>
                                    <p className="mt-1 text-[11px] text-[#9CA3B4] leading-relaxed">
                                        {t.note}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="editorial-frame overflow-x-auto">
                            <table className="sistema-table">
                                <thead>
                                    <tr>
                                        <th>Nível</th>
                                        <th>Título</th>
                                        <th>Faixa</th>
                                        <th>PDV Acumulado (+Origem)</th>
                                        <th className="text-right">PDK Acumulado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ONI_PROGRESSION_TABLE.map((row) => (
                                        <tr key={row.level}>
                                            <td className="font-mono font-bold text-[#ECEAE4] tabular-nums">
                                                {String(row.level).padStart(2, '0')}
                                            </td>
                                            <td className="font-medium text-[#ECEAE4]">
                                                {row.title}
                                            </td>
                                            <td className="text-[#A8B0C2]">{row.tier}</td>
                                            <td className="font-mono text-[#D6DBE6]">
                                                {row.pdvBonus}
                                            </td>
                                            <td className="text-right font-mono font-bold text-[#E0B96B] tabular-nums">
                                                {row.pdkBonus}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <p className="px-4 py-2.5 border-t border-[#1E2434] text-[11px] text-[#A8B0C2]">
                                * No Nível 9, o ganho de PDK inclui +10 PDK do nível e +10 PDK
                                Máximo do Pulso de Sangue Superior.
                            </p>
                        </div>

                        <div className="editorial-frame p-5 space-y-3">
                            <h3 className="font-display text-sm font-bold text-[#ECEAE4]">
                                Patamares de Rank das Especializações de Oni
                            </h3>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                                {ONI_SPEC_RANK_TIERS.map((tier) => (
                                    <div
                                        key={tier.rank}
                                        className="border border-[#1E2434] bg-chapter-black p-3"
                                    >
                                        <p className="font-mono text-[10px] text-[#C69C4D]">
                                            Nv. {tier.levels}
                                        </p>
                                        <p className="font-display text-sm font-bold text-[#ECEAE4]">
                                            {tier.rank}
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-[#9CA3B4]">
                                            {tier.role}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {oniTab === 'kekkijutsu' && (
                    <div className="space-y-4">
                        <p className="text-xs text-[#9CA3B4] max-w-[75ch] leading-relaxed">
                            Artes Demoníacas de Sangue manifestam a natureza única do Oni,
                            alimentadas por <strong className="text-[#ECEAE4]">PDK</strong>. Abaixo
                            estão registros canônicos de referência do sistema.
                        </p>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {ONI_KEKKIJUTSU_EXAMPLES.map((kk) => (
                                <article
                                    key={kk.id}
                                    className="editorial-frame p-5 space-y-3 border-t-2 border-t-[#DC2626]"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                                {kk.name}
                                            </h3>
                                            <p className="font-mono text-[11px] text-[#C69C4D]">
                                                {kk.subtitle}
                                            </p>
                                        </div>
                                        <span className="font-mono text-[10px] uppercase px-2 py-1 bg-[#7F1D1D]/35 border border-[#DC2626]/40 text-[#FCA5A5]">
                                            {kk.cost}
                                        </span>
                                    </div>
                                    {kk.cd && (
                                        <p className="font-mono text-[11px] text-[#CBD5E1]">
                                            Resistência: {kk.cd}
                                        </p>
                                    )}
                                    <p className="text-xs text-[#CBD5E1] leading-relaxed">
                                        {kk.description}
                                    </p>
                                    <ul className="space-y-1 text-xs text-[#9CA3B4] list-disc pl-4">
                                        {kk.effects.map((ef) => (
                                            <li key={ef}>{ef}</li>
                                        ))}
                                    </ul>
                                    {kk.realms && (
                                        <div className="pt-2 border-t border-[#1E2434] grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {kk.realms.map((realm) => (
                                                <div
                                                    key={realm.name}
                                                    className="bg-chapter-black border border-[#1E2434] p-2.5"
                                                >
                                                    <p className="font-display text-[11px] font-bold text-[#ECEAE4]">
                                                        {realm.name}
                                                    </p>
                                                    <p className="mt-0.5 text-[11px] text-[#9CA3B4] leading-snug">
                                                        {realm.description}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </article>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // Fallback for a module unlocked via ContentPack / GM preview
    const unlockedData = catalog.unlockedModuleContent[moduleConfig.id];
    return (
        <div className="space-y-5">
            <SectionHeader
                title={moduleConfig.title}
                subtitle="Módulo liberado na prévia do Mestre."
                badge="LIBERADO"
            />
            {unlockedData ? (
                <div className="space-y-4">
                    <p className="text-sm text-[#CBD5E1]">{unlockedData.summary}</p>
                    {unlockedData.sections.map((sec) => (
                        <div
                            key={sec.title}
                            className="editorial-frame p-4"
                        >
                            <h3 className="font-display text-base font-bold text-[#ECEAE4] mb-1.5">
                                {sec.title}
                            </h3>
                            <p className="text-xs text-[#CBD5E1] leading-relaxed">{sec.body}</p>
                            {sec.bullets && sec.bullets.length > 0 && (
                                <ul className="mt-2 space-y-1 text-xs text-[#9CA3B4] list-disc pl-4">
                                    {sec.bullets.map((b) => (
                                        <li key={b}>{b}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="editorial-frame p-6 space-y-3">
                    <div className="flex items-center gap-2 text-sm text-[#ECEAE4] font-medium">
                        <Sparkles className="w-4 h-4 text-[#C69C4D]" />
                        <span>Módulo aberto sem pacote complementar carregado</span>
                    </div>
                    <p className="text-xs text-[#9CA3B4]">
                        Este capítulo foi liberado na prévia local, mas ainda não possui conteúdo
                        injetado em <code>unlockedModuleContent[{moduleConfig.id}]</code>.
                    </p>
                    <ExpansionNoticeBanner onOpenSettings={onOpenDataManager} />
                </div>
            )}
        </div>
    );
}
