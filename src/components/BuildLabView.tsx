import { Download, RotateCcw, Swords } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AETHERION_COLORS, AETHERION_STAGES } from '../data/aetherionGuide';
import type { AttributeKey, CharacterSheet, ModuleReleaseConfig } from '../types/system';
import { computeAetherionBuild } from '../utils/aetherionCalc';
import type { MergedSystemCatalog } from '../utils/contentStore';
import { FULL_BLEED } from './showcase/posterKit';
import {
    calculateDerivedStats,
    clampAttribute,
    createDefaultCharacterSheet,
    downloadJsonFile,
    exportToFoundryCsb,
    exportToSobOEclipseV1,
    slugifyFilename,
} from '../utils/foundryExport';
import { DiceTray3D, type QuickRollPreset } from './DiceTray3D';

interface BuildLabViewProps {
    catalog: MergedSystemCatalog;
    /** Módulos visíveis: o gate do oni-dossier decide se itens de Oni entram nas opções. */
    modules: readonly ModuleReleaseConfig[];
}

const ATTR_KEYS: readonly AttributeKey[] = ['VIT', 'FOR', 'DEX', 'INT', 'SAB', 'CAR', 'FDV'];

type FactionItem = { factionTrack?: 'hunter' | 'oni' };

/** Gate anti-spoiler: módulo oni-dossier ausente ou com released !== true = selado. */
export function isOniDossierReleased(modules: readonly ModuleReleaseConfig[]): boolean {
    return modules.find((m) => m.id === 'oni-dossier')?.released === true;
}

/**
 * Origens e classes que o Lab pode oferecer, na mesma forma do RulesSectionView:
 * linhagem ausente conta como Caçador; itens de Oni só com o oni-dossier liberado.
 */
export function buildLabOptions(
    catalog: Pick<MergedSystemCatalog, 'origins' | 'specializations'>,
    oniReleased: boolean
) {
    const allowed = (item: FactionItem) =>
        (item.factionTrack ?? 'hunter') === 'hunter' ||
        (oniReleased && item.factionTrack === 'oni');
    return {
        origins: catalog.origins.filter(allowed),
        specializations: catalog.specializations.filter(allowed),
    };
}

/** Valor salvo que não está entre as opções (ex.: item de Oni com o gate fechado) cai na primeira opção. */
export function coerceSheetToOptions(
    sheet: CharacterSheet,
    options: ReturnType<typeof buildLabOptions>
): CharacterSheet {
    const originOk = options.origins.some((o) => o.id === sheet.originId);
    const specOk = options.specializations.some((s) => s.id === sheet.specializationId);
    if (originOk && specOk) return sheet;
    return {
        ...sheet,
        originId: originOk ? sheet.originId : (options.origins[0]?.id ?? ''),
        specializationId: specOk ? sheet.specializationId : (options.specializations[0]?.id ?? ''),
    };
}

export function BuildLabView({ catalog, modules }: BuildLabViewProps) {
    const oniReleased = isOniDossierReleased(modules);
    const options = useMemo(() => buildLabOptions(catalog, oniReleased), [catalog, oniReleased]);
    const [rawSheet, setSheet] = useState<CharacterSheet>(() =>
        createDefaultCharacterSheet(
            options.origins,
            options.specializations,
            catalog.breathings,
            catalog.nichirinColors
        )
    );
    // Toda leitura passa pela ficha já filtrada: nada de Oni vaza por valor antigo.
    const sheet = useMemo(() => coerceSheetToOptions(rawSheet, options), [rawSheet, options]);
    const [stageIndex, setStageIndex] = useState<0 | 1 | 2 | 3>(0);
    const [baptismPdr, setBaptismPdr] = useState<0 | 5>(0);
    const [rollTrigger, setRollTrigger] = useState<{
        seq: number;
        label: string;
        formula: string;
    } | null>(null);

    const derived = useMemo(
        () => calculateDerivedStats(sheet, options.origins, options.specializations),
        [sheet, options]
    );

    const aetherion = useMemo(
        () =>
            computeAetherionBuild({
                colorId: sheet.nichirinColorId,
                stageIndex,
                baptismPdr,
                breathingLevel: Math.min(4, Math.max(1, derived.primaryNr)) as 1 | 2 | 3 | 4,
            }),
        [sheet.nichirinColorId, stageIndex, baptismPdr, derived.primaryNr]
    );

    const selectedOrigin = useMemo(
        () => options.origins.find((o) => o.id === sheet.originId),
        [options.origins, sheet.originId]
    );
    const selectedSpec = useMemo(
        () => options.specializations.find((s) => s.id === sheet.specializationId),
        [options.specializations, sheet.specializationId]
    );
    const isOniBuild =
        selectedOrigin?.factionTrack === 'oni' || selectedSpec?.factionTrack === 'oni';
    const hunterOrigins = useMemo(
        () => options.origins.filter((o) => (o.factionTrack ?? 'hunter') === 'hunter'),
        [options.origins]
    );
    const oniOrigins = useMemo(
        () => options.origins.filter((o) => o.factionTrack === 'oni'),
        [options.origins]
    );
    const hunterSpecs = useMemo(
        () => options.specializations.filter((s) => (s.factionTrack ?? 'hunter') === 'hunter'),
        [options.specializations]
    );
    const oniSpecs = useMemo(
        () => options.specializations.filter((s) => s.factionTrack === 'oni'),
        [options.specializations]
    );

    const hitStat = sheet.hitMode === 'FOR' ? sheet.attributes.FOR : sheet.attributes.DEX;
    const totalAttackBonus = hitStat + aetherion.bonusHit;
    const totalPdrWithAetherion = derived.maxPdr + aetherion.totalPdr;

    const quickRolls: readonly QuickRollPreset[] = [
        {
            label: `Ataque Padrão (${sheet.hitMode})`,
            formula: `1d20 + ${totalAttackBonus}`,
        },
        {
            label: `Teste ${sheet.hitMode}`,
            formula: `1d20 + ${hitStat}`,
        },
        {
            label: 'Teste FDV',
            formula: `1d20 + ${sheet.attributes.FDV}`,
        },
        {
            label: 'Batismo de Forja',
            formula: '1d6',
        },
        {
            label: 'Cor Aetherion',
            formula: '1d12',
        },
    ];

    const triggerRoll = (label: string, formula: string) => {
        setRollTrigger((prev) => ({ seq: (prev?.seq ?? 0) + 1, label, formula }));
    };

    return (
        <div className="space-y-6">
            <header className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C69C4D]">
                            Simulador de Mesa · Jogador &amp; Mestre
                        </p>
                        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#ECEAE4]">
                            Laboratório de Builds &amp; Dados 3D
                        </h1>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() =>
                                downloadJsonFile(
                                    `${slugifyFilename(sheet.name)}-foundry-csb.json`,
                                    exportToFoundryCsb(
                                        sheet,
                                        options.origins,
                                        options.specializations,
                                        catalog.breathings,
                                        catalog.nichirinColors
                                    )
                                )
                            }
                            className="min-h-9 px-3 py-1.5 rounded-xs border border-[#1E2434] bg-[#0B0E15] hover:border-[#C69C4D] text-xs font-mono text-[#ECEAE4] inline-flex items-center gap-1.5"
                        >
                            <Download className="w-3.5 h-3.5 text-[#C69C4D]" /> Exportar Foundry CSB
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                downloadJsonFile(
                                    `${slugifyFilename(sheet.name)}-v1.json`,
                                    exportToSobOEclipseV1(
                                        sheet,
                                        options.origins,
                                        options.specializations
                                    )
                                )
                            }
                            className="min-h-9 px-3 py-1.5 rounded-xs border border-[#1E2434] bg-[#0B0E15] hover:border-[#C69C4D] text-xs font-mono text-[#ECEAE4] inline-flex items-center gap-1.5"
                        >
                            <Download className="w-3.5 h-3.5 text-[#C69C4D]" /> Exportar v1
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setSheet(
                                    createDefaultCharacterSheet(
                                        options.origins,
                                        options.specializations,
                                        catalog.breathings,
                                        catalog.nichirinColors
                                    )
                                );
                                setStageIndex(0);
                                setBaptismPdr(0);
                            }}
                            className="min-h-9 px-3 py-1.5 rounded-xs border border-[#1E2434] bg-[#0B0E15] hover:border-[#DC2626] text-xs font-mono text-[#9CA3B4] inline-flex items-center gap-1.5"
                        >
                            <RotateCcw className="w-3.5 h-3.5" /> Resetar
                        </button>
                    </div>
                </div>
                <div className="manhwa-rule" />
            </header>

            {/* Mesa de dados: largura total, altura da janela menos o cabeçalho */}
            <section
                aria-label="Mesa de dados 3D"
                className={`${FULL_BLEED} border-y border-[#C69C4D]/20`}
            >
                <DiceTray3D
                    quickRolls={quickRolls}
                    externalRollTrigger={rollTrigger}
                />
            </section>

            {/* Configuração da Build, abaixo da mesa: os atributos rolam na mesa */}
            <div className="editorial-frame p-4 sm:p-5 space-y-4">
                <div className="flex items-center gap-2">
                    <Swords className="w-4 h-4 text-[#C69C4D]" />
                    <h2 className="font-display text-lg font-bold text-[#ECEAE4]">
                        Configuração da Build
                    </h2>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <label className="space-y-1 min-w-0">
                            <span className="block font-mono text-[10px] uppercase text-[#9CA3B4]">
                                Nome do Teste / Personagem
                            </span>
                            <input
                                type="text"
                                value={sheet.name}
                                onChange={(e) => setSheet({ ...sheet, name: e.target.value })}
                                className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                            />
                        </label>

                        <label className="space-y-1 min-w-0">
                            <span className="block font-mono text-[10px] uppercase text-[#9CA3B4] truncate">
                                Nível (1–20) · {derived.rankName}
                            </span>
                            <input
                                type="number"
                                min={1}
                                max={20}
                                value={sheet.level}
                                onChange={(e) =>
                                    setSheet({
                                        ...sheet,
                                        level: Math.min(
                                            20,
                                            Math.max(1, Number(e.target.value) || 1)
                                        ),
                                    })
                                }
                                className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-3 py-2 text-xs font-mono text-[#ECEAE4]"
                            />
                        </label>

                        <label className="space-y-1 min-w-0">
                            <span className="block font-mono text-[10px] uppercase text-[#9CA3B4]">
                                {oniOrigins.length > 0
                                    ? 'Origem (Caçador d12 / Oni d20)'
                                    : 'Origem (d12)'}
                            </span>
                            <select
                                value={sheet.originId}
                                onChange={(e) => setSheet({ ...sheet, originId: e.target.value })}
                                className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-2.5 py-2 text-xs text-[#ECEAE4]"
                            >
                                {oniOrigins.length > 0 ? (
                                    <>
                                        <optgroup label={`Caçador (${hunterOrigins.length})`}>
                                            {hunterOrigins.map((o) => (
                                                <option
                                                    key={o.id}
                                                    value={o.id}
                                                >
                                                    {o.rollNumber}. {o.name} ({o.basePdv} PDV)
                                                </option>
                                            ))}
                                        </optgroup>
                                        <optgroup label={`Oni (${oniOrigins.length})`}>
                                            {oniOrigins.map((o) => (
                                                <option
                                                    key={o.id}
                                                    value={o.id}
                                                >
                                                    Oni #{o.rollNumber}. {o.name} ({o.basePdv} PDV)
                                                </option>
                                            ))}
                                        </optgroup>
                                    </>
                                ) : (
                                    hunterOrigins.map((o) => (
                                        <option
                                            key={o.id}
                                            value={o.id}
                                        >
                                            {o.rollNumber}. {o.name} ({o.basePdv} PDV)
                                        </option>
                                    ))
                                )}
                            </select>
                        </label>

                        <label className="space-y-1 min-w-0">
                            <span className="block font-mono text-[10px] uppercase text-[#9CA3B4]">
                                {oniSpecs.length > 0 ? 'Classe (Caçador / Oni)' : 'Classe'}
                            </span>
                            <select
                                value={sheet.specializationId}
                                onChange={(e) =>
                                    setSheet({ ...sheet, specializationId: e.target.value })
                                }
                                className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-2.5 py-2 text-xs text-[#ECEAE4]"
                            >
                                {oniSpecs.length > 0 ? (
                                    <>
                                        <optgroup label={`Caçador (${hunterSpecs.length})`}>
                                            {hunterSpecs.map((s) => (
                                                <option
                                                    key={s.id}
                                                    value={s.id}
                                                >
                                                    {s.name}
                                                </option>
                                            ))}
                                        </optgroup>
                                        <optgroup label={`Oni (${oniSpecs.length})`}>
                                            {oniSpecs.map((s) => (
                                                <option
                                                    key={s.id}
                                                    value={s.id}
                                                >
                                                    Oni · {s.name}
                                                </option>
                                            ))}
                                        </optgroup>
                                    </>
                                ) : (
                                    hunterSpecs.map((s) => (
                                        <option
                                            key={s.id}
                                            value={s.id}
                                        >
                                            {s.name}
                                        </option>
                                    ))
                                )}
                            </select>
                        </label>

                        <label className="space-y-1 min-w-0">
                            <span className="block font-mono text-[10px] uppercase text-[#9CA3B4]">
                                Respiração Principal
                            </span>
                            <select
                                value={sheet.primaryBreathingId}
                                onChange={(e) =>
                                    setSheet({ ...sheet, primaryBreathingId: e.target.value })
                                }
                                className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-2.5 py-2 text-xs text-[#ECEAE4]"
                            >
                                {catalog.breathings.map((b) => (
                                    <option
                                        key={b.id}
                                        value={b.id}
                                    >
                                        {b.name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="space-y-1 min-w-0">
                            <span className="block font-mono text-[10px] uppercase text-[#9CA3B4]">
                                Cor Aetherion
                            </span>
                            <select
                                value={sheet.nichirinColorId}
                                onChange={(e) =>
                                    setSheet({ ...sheet, nichirinColorId: e.target.value })
                                }
                                className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-2.5 py-2 text-xs text-[#ECEAE4]"
                            >
                                {AETHERION_COLORS.map((c) => (
                                    <option
                                        key={c.id}
                                        value={c.id}
                                    >
                                        {c.d12}. {c.nome} ({c.traco})
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="space-y-1 min-w-0">
                            <span className="block font-mono text-[10px] uppercase text-[#9CA3B4]">
                                Estágio de Integração
                            </span>
                            <select
                                value={stageIndex}
                                onChange={(e) =>
                                    setStageIndex(Number(e.target.value) as 0 | 1 | 2 | 3)
                                }
                                className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-2.5 py-2 text-xs text-[#ECEAE4]"
                            >
                                {AETHERION_STAGES.map((st) => (
                                    <option
                                        key={st.id}
                                        value={st.id}
                                    >
                                        {st.sigla} · {st.nome} (+{st.pdr} PDR)
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="space-y-1 min-w-0">
                            <span className="block font-mono text-[10px] uppercase text-[#9CA3B4]">
                                Batismo &amp; Atributo de Acerto
                            </span>
                            <div className="flex gap-1.5">
                                <select
                                    value={baptismPdr}
                                    onChange={(e) => setBaptismPdr(Number(e.target.value) as 0 | 5)}
                                    className="flex-1 min-w-0 bg-[#0B0E15] border border-[#1E2434] rounded-xs px-2.5 py-2 text-xs text-[#ECEAE4]"
                                >
                                    <option value={0}>Comum (+0 PDR)</option>
                                    <option value={5}>Mestre (+5 PDR)</option>
                                </select>
                                <select
                                    value={sheet.hitMode}
                                    onChange={(e) =>
                                        setSheet({
                                            ...sheet,
                                            hitMode: e.target.value as 'FOR' | 'DEX',
                                        })
                                    }
                                    className="w-20 shrink-0 bg-[#0B0E15] border border-[#1E2434] rounded-xs px-2 py-2 text-xs font-mono text-[#ECEAE4]"
                                >
                                    <option value="DEX">DEX</option>
                                    <option value="FOR">FOR</option>
                                </select>
                            </div>
                        </label>
                    </div>

                    {/* Coluna direita da configuração: atributos e derivados */}
                    <div className="space-y-4">
                        {/* Atributos 0-7 com clique para rolar */}
                        <div className="space-y-2">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                Atributos (0–7) — clique no nome para rolar 1d20 + Atributo
                            </span>
                            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                                {ATTR_KEYS.map((key) => (
                                    <div
                                        key={key}
                                        className="bg-[#0B0E15] border border-[#1E2434] rounded-xs p-2 text-center space-y-1"
                                    >
                                        <button
                                            type="button"
                                            onClick={() =>
                                                triggerRoll(
                                                    `Teste ${key}`,
                                                    `1d20 + ${sheet.attributes[key]}`
                                                )
                                            }
                                            className="w-full font-mono text-[11px] font-bold text-[#C69C4D] hover:text-[#ECEAE4]"
                                            title={`Rolar 1d20 + ${key}`}
                                        >
                                            {key}
                                        </button>
                                        <input
                                            type="number"
                                            min={0}
                                            max={7}
                                            value={sheet.attributes[key]}
                                            onChange={(e) =>
                                                setSheet({
                                                    ...sheet,
                                                    attributes: {
                                                        ...sheet.attributes,
                                                        [key]: clampAttribute(
                                                            Number(e.target.value) || 0
                                                        ),
                                                    },
                                                })
                                            }
                                            className="w-full bg-chapter-black border border-[#1E2434] rounded-xs py-1 text-center font-mono text-sm font-bold text-[#ECEAE4]"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Derivados Calculados */}
                        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[#1E2434]">
                            <div className="bg-[#0B0E15] border border-[#1E2434] p-3 rounded-xs">
                                <dt className="font-mono text-[10px] uppercase text-[#9CA3B4]">
                                    PDV Máx.
                                </dt>
                                <dd className="font-mono text-xl font-bold text-[#ECEAE4]">
                                    {derived.maxPdv}
                                </dd>
                            </div>
                            <div className="bg-[#0B0E15] border border-[#1E2434] p-3 rounded-xs">
                                <dt className="font-mono text-[10px] uppercase text-[#9CA3B4]">
                                    {isOniBuild ? 'PDK Total' : 'PDR Total'}
                                </dt>
                                <dd className="font-mono text-xl font-bold text-[#C69C4D]">
                                    {totalPdrWithAetherion}
                                    {aetherion.totalPdr > 0 && (
                                        <span className="text-[11px] text-[#9CA3B4] ml-1">
                                            (+{aetherion.totalPdr})
                                        </span>
                                    )}
                                </dd>
                            </div>
                            <div className="bg-[#0B0E15] border border-[#1E2434] p-3 rounded-xs">
                                <dt className="font-mono text-[10px] uppercase text-[#9CA3B4]">
                                    Fôlego / Desl.
                                </dt>
                                <dd className="font-mono text-lg font-bold text-[#ECEAE4]">
                                    {derived.maxFolego} · {derived.movementMeters}m
                                </dd>
                            </div>
                            <div className="bg-[#0B0E15] border border-[#1E2434] p-3 rounded-xs">
                                <dt className="font-mono text-[10px] uppercase text-[#9CA3B4]">
                                    Acerto Padrão
                                </dt>
                                <dd className="font-mono text-xl font-bold text-[#FCA5A5]">
                                    +{totalAttackBonus}
                                </dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </div>
        </div>
    );
}
