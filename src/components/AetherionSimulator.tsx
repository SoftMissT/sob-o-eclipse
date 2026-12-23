import { useMemo, useState } from 'react';
import { Flame, Search, Shield, Sparkles } from 'lucide-react';
import {
    AETHERION_BAPTISMS,
    AETHERION_COLORS,
    AETHERION_COMBOS,
    AETHERION_CONSTITUENTS,
    AETHERION_LEGACY_METALS,
    AETHERION_LOCKS,
    AETHERION_REFERENCE_WEAPONS,
    AETHERION_STAGES,
    type AetherionColorCategory,
} from '../data/aetherionGuide';
import { computeAetherionBuild } from '../utils/aetherionCalc';
import { ShowcaseBannerDeck } from './ShowcaseBannerDeck';

const CATEGORY_LABELS: ReadonlyArray<{ id: 'todas' | AetherionColorCategory; label: string }> = [
    { id: 'todas', label: 'Todas (12)' },
    { id: 'ofensivo', label: 'Ofensivo' },
    { id: 'defesa', label: 'Defesa & Suporte' },
    { id: 'recurso', label: 'Recurso / PDR' },
    { id: 'tatico', label: 'Tático & Sobrevivência' },
];

export function AetherionSimulator() {
    const [previewColorId, setPreviewColorId] = useState<string>('neutro');
    const [catFilter, setCatFilter] = useState<'todas' | AetherionColorCategory>('todas');
    const [query, setQuery] = useState('');
    const [selectedStage, setSelectedStage] = useState<0 | 1 | 2 | 3>(0);

    // Simulator state
    const [simTab, setSimTab] = useState<'calc' | 'travas'>('calc');
    const [colorId, setColorId] = useState<string>('dourada');
    const [stageIndex, setStageIndex] = useState<0 | 1 | 2 | 3>(3);
    const [baptismPdr, setBaptismPdr] = useState<0 | 5>(5);
    const [breathingLevel, setBreathingLevel] = useState<1 | 2 | 3 | 4>(4);
    const [blackCopy1Id, setBlackCopy1Id] = useState<string>('');
    const [blackCopy2Id, setBlackCopy2Id] = useState<string>('');

    const previewColor = useMemo(
        () => AETHERION_COLORS.find((c) => c.id === previewColorId) ?? null,
        [previewColorId]
    );

    const filteredColors = useMemo(() => {
        const q = query.trim().toLowerCase();
        return AETHERION_COLORS.filter((c) => {
            const okCat = catFilter === 'todas' || c.cat === catFilter;
            if (!okCat) return false;
            if (!q) return true;
            const hay =
                `${c.nome} ${c.traco} ${c.resumo} ${c.passivo} ${c.ativo} ${c.oculto} ${c.limite}`.toLowerCase();
            return hay.includes(q);
        });
    }, [catFilter, query]);

    const buildResult = useMemo(
        () =>
            computeAetherionBuild({
                colorId,
                stageIndex,
                baptismPdr,
                breathingLevel,
                blackCopy1Id,
                blackCopy2Id,
            }),
        [colorId, stageIndex, baptismPdr, breathingLevel, blackCopy1Id, blackCopy2Id]
    );

    const accentHex = previewColor ? previewColor.hex : '#A7D1C8';
    const stageDetail = AETHERION_STAGES[selectedStage];
    const isBlack = colorId === 'preta';

    const metalBannerItems = useMemo(
        () => [
            {
                id: 'neutro',
                title: 'Aetherion Neutro',
                epithet: 'Liga Universal · Antes do Primeiro Toque',
                badge: 'Base v3.1',
                summary:
                    'Os 4 constituintes (Mithril, Ferro de Areia Solar, Acclorite Refinado e Cristal de Essência) fundidos em substância única.',
                accentHex: '#A7D1C8',
                bannerImage: '/banners/metais/met-00.webp',
                stats: [
                    { label: 'Bônus Material', value: '+1 Acerto (Padrão)' },
                    { label: 'Teto de PDR', value: '+51 PDR (Camada)' },
                ],
                kind: 'neutro' as const,
            },
            ...AETHERION_COLORS.map((c) => ({
                id: c.id,
                title: `Aetherion · ${c.nome}`,
                epithet: `${c.traco} · Manifestação Cromática`,
                badge: `d12: ${c.d12}`,
                summary: c.resumo,
                accentHex: c.hex,
                bannerImage: `/banners/metais/met-${String(c.d12).padStart(2, '0')}.webp`,
                stats: [
                    { label: 'Categoria', value: c.cat.toUpperCase() },
                    { label: 'Hex Oficial', value: c.hexReal ?? c.hex },
                ],
                kind: 'cor' as const,
                cor: c,
            })),
            ...AETHERION_LEGACY_METALS.map((m) => ({
                id: `legado-${m.d6}`,
                title: m.nome,
                epithet: 'Metal Histórico · Legado Pré-v3.1',
                badge: `d6: ${m.d6}`,
                summary: m.vantagem,
                accentHex: '#C69C4D',
                bannerImage: `/banners/metais/met-${String(12 + m.d6).padStart(2, '0')}.webp`,
                stats: [
                    { label: 'Fraqueza', value: 'Ver detalhes' },
                    { label: 'Status', value: 'Pré-v3.1' },
                ],
                kind: 'legado' as const,
                legado: m,
            })),
        ],
        []
    );

    return (
        <div className="space-y-8">
            {/* 00 · Palco de Banners dos 19 Metais & 12 Cores */}
            <ShowcaseBannerDeck
                items={metalBannerItems}
                activeId={previewColorId}
                onSelect={(id) => {
                    setPreviewColorId(id);
                    if (AETHERION_COLORS.some((c) => c.id === id)) {
                        setColorId(id);
                    }
                }}
                ariaLabel="Metais e 12 Cores de Aetherion"
                categoryLabel="Forja · 19 Metais (Aetherion + 12 Cores + 6 Legado)"
                glyphKind="metais"
                renderDetails={(item) => {
                    if (item.kind === 'cor' && item.cor) {
                        const c = item.cor;
                        return (
                            <div className="space-y-3 text-xs">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                                    <div className="p-3 rounded-xs bg-chapter-black border border-[#1E2434]">
                                        <div className="font-mono text-[10px] uppercase text-[#C69C4D] mb-1">
                                            Passivo Base
                                        </div>
                                        <p className="text-[#ECEAE4] leading-relaxed">
                                            {c.passivo}
                                        </p>
                                    </div>
                                    <div className="p-3 rounded-xs bg-chapter-black border border-[#1E2434]">
                                        <div className="font-mono text-[10px] uppercase text-[#C69C4D] mb-1">
                                            Dom Ativo
                                        </div>
                                        <p className="text-[#ECEAE4] leading-relaxed">{c.ativo}</p>
                                    </div>
                                    <div className="p-3 rounded-xs bg-chapter-black border border-[#1E2434]">
                                        <div className="font-mono text-[10px] uppercase text-[#C69C4D] mb-1">
                                            Dom Oculto (Identidade)
                                        </div>
                                        <p className="text-[#ECEAE4] leading-relaxed">{c.oculto}</p>
                                    </div>
                                </div>
                                <p className="text-[#9CA3B4]">
                                    <strong className="text-[#ECEAE4]">Limite:</strong> {c.limite}
                                </p>
                            </div>
                        );
                    }
                    if (item.kind === 'legado' && item.legado) {
                        return (
                            <div className="space-y-2 text-xs">
                                <p className="text-[#CBD5E1]">
                                    <strong className="text-[#FCA5A5]">Custo / Fraqueza:</strong>{' '}
                                    {item.legado.fraqueza}
                                </p>
                                <p className="text-[#9CA3B4]">
                                    <strong className="text-[#C69C4D]">Status v3.1:</strong>{' '}
                                    {item.legado.status}
                                </p>
                            </div>
                        );
                    }
                    return (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                            {AETHERION_CONSTITUENTS.map((constItem) => (
                                <div
                                    key={constItem.nome}
                                    className="p-2.5 rounded-xs bg-chapter-black border border-[#1E2434]"
                                >
                                    <span className="font-mono text-[10px] uppercase text-[#C69C4D]">
                                        {constItem.papel}
                                    </span>
                                    <div className="font-display text-sm font-bold text-[#ECEAE4]">
                                        {constItem.nome}
                                    </div>
                                    <p className="text-[#9CA3B4] mt-0.5">{constItem.desc}</p>
                                </div>
                            ))}
                        </div>
                    );
                }}
            />

            {/* 01 · Hero & Lingote Cromático */}
            <div
                className="editorial-frame p-5 md:p-6 border-l-2"
                style={{ borderLeftColor: accentHex }}
            >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-7 space-y-3">
                        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C69C4D]">
                            Guia Prático de Metais &amp; Combos · Regra Vigente v3.1
                        </p>
                        <h2 className="font-display text-2xl md:text-3xl font-bold text-[#ECEAE4]">
                            Aetherion &amp; as 12 Cores
                        </h2>
                        <p className="text-sm text-[#CBD5E1] leading-relaxed">
                            Todo armamento novo compatível usa a mesma liga:{' '}
                            <strong className="text-[#ECEAE4]">Aetherion</strong>. Os 4
                            constituintes fundem-se em uma substância única — concedendo exatamente{' '}
                            <span className="font-mono text-[#FCA5A5]">+1 Acerto</span> em Ataques
                            Padrão proficientes.
                        </p>
                        <dl className="grid grid-cols-2 gap-3 pt-2 border-t border-[#1E2434] text-xs">
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    Bônus Material Único
                                </dt>
                                <dd className="font-mono text-sm text-[#ECEAE4] mt-0.5">
                                    +1 Acerto (Ataque Padrão)
                                </dd>
                            </div>
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    Teto de PDR da Camada
                                </dt>
                                <dd className="font-mono text-sm text-[#ECEAE4] mt-0.5">
                                    +51 PDR (30 + 5 + 16)
                                </dd>
                            </div>
                        </dl>
                    </div>

                    <div className="lg:col-span-5 bg-[#0B0E15] border border-[#1E2434] rounded-xs p-4 space-y-3">
                        <div
                            className="h-24 rounded-xs border transition-colors"
                            style={{
                                borderColor: accentHex,
                                background: `linear-gradient(118deg, #0d121a 0%, ${accentHex}66 32%, ${accentHex}cc 50%, #151c26 70%, #090d14 100%)`,
                            }}
                            role="img"
                            aria-label={`Amostra metálica de ${previewColor ? `Aetherion ${previewColor.nome}` : 'Aetherion Neutro'}`}
                        />
                        <div className="flex items-baseline justify-between gap-2">
                            <span className="font-display text-sm font-bold text-[#ECEAE4]">
                                {previewColor
                                    ? `Aetherion · ${previewColor.nome} (${previewColor.traco})`
                                    : 'Aetherion Neutro'}
                            </span>
                            <span className="font-mono text-xs text-[#C69C4D]">
                                {previewColor
                                    ? (previewColor.hexReal ?? previewColor.hex)
                                    : '#DCE4EE'}
                            </span>
                        </div>
                        <p className="text-xs text-[#9CA3B4] min-h-[2.4rem]">
                            {previewColor
                                ? `${previewColor.resumo}. Mesma liga física (+1 Acerto), propriedade latente despertada.`
                                : 'Liga coesa antes do Primeiro Toque. Selecione uma Cor abaixo para inspecionar e simular.'}
                        </p>
                        <div
                            className="grid grid-cols-7 gap-1.5"
                            role="group"
                            aria-label="Selecionar amostra cromática"
                        >
                            <button
                                type="button"
                                aria-pressed={previewColorId === 'neutro'}
                                aria-label="Aetherion Neutro"
                                title="Neutro"
                                onClick={() => setPreviewColorId('neutro')}
                                className={`h-6 rounded-xs border transition-transform hover:-translate-y-0.5 ${
                                    previewColorId === 'neutro'
                                        ? 'border-white ring-1 ring-[#C69C4D]'
                                        : 'border-[#1E2434]'
                                }`}
                                style={{ background: 'linear-gradient(135deg, #A7D1C8, #1c2430)' }}
                            />
                            {AETHERION_COLORS.map((c) => (
                                <button
                                    key={c.id}
                                    type="button"
                                    aria-pressed={previewColorId === c.id}
                                    aria-label={`Cor ${c.nome}`}
                                    title={`${c.nome} (${c.traco})`}
                                    onClick={() => {
                                        setPreviewColorId(c.id);
                                        setColorId(c.id);
                                    }}
                                    className={`h-6 rounded-xs border transition-transform hover:-translate-y-0.5 ${
                                        previewColorId === c.id
                                            ? 'border-white ring-1 ring-white'
                                            : 'border-[#1E2434]'
                                    }`}
                                    style={{
                                        background: `linear-gradient(135deg, ${c.hex}, #090d14)`,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* 4 Constituintes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5 pt-5 border-t border-[#1E2434]">
                    {AETHERION_CONSTITUENTS.map((item) => (
                        <div
                            key={item.nome}
                            className="bg-[#0B0E15] border border-[#1E2434] p-3.5 rounded-xs"
                        >
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#C69C4D]">
                                {item.papel}
                            </span>
                            <h3 className="font-display text-sm font-bold text-[#ECEAE4] mt-1">
                                {item.nome}
                            </h3>
                            <p className="text-xs text-[#9CA3B4] mt-1 leading-relaxed">
                                {item.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* 02 · Simulador de Interações & Travas */}
            <div className="editorial-frame p-5 md:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#DC2626]">
                            Motor de Cálculo · Regras v3.1
                        </p>
                        <h3 className="font-display text-xl font-bold text-[#ECEAE4]">
                            Simulador de Interações &amp; Travas
                        </h3>
                    </div>
                    <div
                        className="inline-flex rounded-xs bg-[#0B0E15] border border-[#1E2434] p-1"
                        role="tablist"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={simTab === 'calc'}
                            onClick={() => setSimTab('calc')}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-xs transition-colors ${
                                simTab === 'calc'
                                    ? 'bg-[#7F1D1D]/50 text-[#ECEAE4] border border-[#B91C1C]'
                                    : 'text-[#9CA3B4] hover:text-[#ECEAE4]'
                            }`}
                        >
                            Calculadora de Build
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={simTab === 'travas'}
                            onClick={() => setSimTab('travas')}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-xs transition-colors ${
                                simTab === 'travas'
                                    ? 'bg-[#7F1D1D]/50 text-[#ECEAE4] border border-[#B91C1C]'
                                    : 'text-[#9CA3B4] hover:text-[#ECEAE4]'
                            }`}
                        >
                            Travas de 4 Armas
                        </button>
                    </div>
                </div>

                {simTab === 'calc' ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            <label className="block space-y-1">
                                <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    Cor da Arma
                                </span>
                                <select
                                    value={colorId}
                                    onChange={(e) => {
                                        setColorId(e.target.value);
                                        setPreviewColorId(e.target.value);
                                    }}
                                    className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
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

                            <label className="block space-y-1">
                                <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    Estágio de Integração
                                </span>
                                <select
                                    value={stageIndex}
                                    onChange={(e) =>
                                        setStageIndex(Number(e.target.value) as 0 | 1 | 2 | 3)
                                    }
                                    className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                                >
                                    {AETHERION_STAGES.map((st) => (
                                        <option
                                            key={st.id}
                                            value={st.id}
                                        >
                                            {st.sigla} · {st.nome} ({st.nv}, +{st.pdr} PDR)
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="block space-y-1">
                                <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    Maior Batismo
                                </span>
                                <select
                                    value={baptismPdr}
                                    onChange={(e) => setBaptismPdr(Number(e.target.value) as 0 | 5)}
                                    className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                                >
                                    <option value={0}>Comum / Perturbado / Purificado (+0)</option>
                                    <option value={5}>Mestre (d6 = 6 · +5 PDR)</option>
                                </select>
                            </label>

                            <label className="block space-y-1">
                                <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    Nível de Respiração
                                </span>
                                <select
                                    value={breathingLevel}
                                    onChange={(e) =>
                                        setBreathingLevel(Number(e.target.value) as 1 | 2 | 3 | 4)
                                    }
                                    className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                                >
                                    <option value={1}>Nível 1 (Rosa +4 PDR)</option>
                                    <option value={2}>Nível 2 (Rosa +8 PDR)</option>
                                    <option value={3}>Nível 3 (Rosa +12 PDR)</option>
                                    <option value={4}>Nível 4 (Rosa +16 PDR)</option>
                                </select>
                            </label>

                            {isBlack && (
                                <label className="block space-y-1 sm:col-span-2">
                                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#C69C4D]">
                                        Preta · Cópia 1 (Cena / Sessão)
                                    </span>
                                    <select
                                        value={blackCopy1Id}
                                        onChange={(e) => setBlackCopy1Id(e.target.value)}
                                        className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                                    >
                                        <option value="">Nenhuma cópia ativa</option>
                                        {AETHERION_COLORS.filter((c) => c.id !== 'preta').map(
                                            (c) => (
                                                <option
                                                    key={c.id}
                                                    value={c.id}
                                                >
                                                    {c.nome} — {c.resumo}
                                                </option>
                                            )
                                        )}
                                    </select>
                                </label>
                            )}

                            {isBlack && stageIndex === 3 && (
                                <label className="block space-y-1 sm:col-span-2">
                                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#C69C4D]">
                                        Preta · Cópia 2 (Só Identidade)
                                    </span>
                                    <select
                                        value={blackCopy2Id}
                                        onChange={(e) => setBlackCopy2Id(e.target.value)}
                                        className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                                    >
                                        <option value="">Nenhuma cópia ativa</option>
                                        {AETHERION_COLORS.filter((c) => c.id !== 'preta').map(
                                            (c) => (
                                                <option
                                                    key={c.id}
                                                    value={c.id}
                                                >
                                                    {c.nome} — {c.resumo}
                                                </option>
                                            )
                                        )}
                                    </select>
                                </label>
                            )}
                        </div>

                        {/* Métricas Calculadas */}
                        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                            <div className="bg-[#0B0E15] border border-[#1E2434] p-3.5 rounded-xs">
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    Acerto (Ataque Padrão)
                                </dt>
                                <dd className="font-mono text-2xl font-bold text-[#ECEAE4] mt-1">
                                    +{buildResult.bonusHit}
                                </dd>
                                <p className="text-[11px] text-[#9CA3B4] mt-1">
                                    {buildResult.hitDetail}
                                </p>
                            </div>
                            <div className="bg-[#0B0E15] border border-[#1E2434] p-3.5 rounded-xs">
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    PDR Adicional
                                </dt>
                                <dd className="font-mono text-2xl font-bold text-[#C69C4D] mt-1">
                                    +{buildResult.totalPdr}
                                </dd>
                                <p className="text-[11px] text-[#9CA3B4] mt-1">
                                    {buildResult.stage.pdr} Int. + {baptismPdr} Bat. +{' '}
                                    {buildResult.rosaPdr} Rosa (teto +51)
                                </p>
                            </div>
                            <div className="bg-[#0B0E15] border border-[#1E2434] p-3.5 rounded-xs">
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    Redução de Formas
                                </dt>
                                <dd className="font-mono text-2xl font-bold text-[#ECEAE4] mt-1">
                                    {buildResult.pdrReduction > 0
                                        ? `−${buildResult.pdrReduction} PDR`
                                        : '0 PDR'}
                                </dd>
                                <p className="text-[11px] text-[#9CA3B4] mt-1">
                                    {buildResult.pdrReduction === 2
                                        ? 'Cinza + Identidade (mín. 0)'
                                        : buildResult.pdrReduction === 1
                                          ? 'Fonte única (mín. 0)'
                                          : 'Sem redução ativa'}
                                </p>
                            </div>
                            <div className="bg-[#0B0E15] border border-[#1E2434] p-3.5 rounded-xs">
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    Supressão Regen.
                                </dt>
                                <dd className="font-mono text-2xl font-bold text-[#FCA5A5] mt-1">
                                    {buildResult.suppressionBase > 0
                                        ? `${buildResult.suppressionBase}% → ${buildResult.suppressionWithInterference}%`
                                        : '—'}
                                </dd>
                                <p className="text-[11px] text-[#9CA3B4] mt-1">
                                    {buildResult.suppressionBase > 0
                                        ? 'Roxa Identidade + Interferência (2t)'
                                        : 'Requer supressão prévia na arma'}
                                </p>
                            </div>
                        </dl>

                        {/* Resumo Operacional */}
                        <div className="bg-[#0B0E15] border border-[#1E2434] border-l-2 border-l-[#C69C4D] p-4 rounded-xs text-xs text-[#CBD5E1] space-y-1.5">
                            <p className="font-semibold text-[#ECEAE4]">
                                Resumo Operacional da Configuração:
                            </p>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>
                                    <strong className="text-[#ECEAE4]">
                                        Passivo Base ({buildResult.color.nome}):
                                    </strong>{' '}
                                    {buildResult.color.passivo}
                                </li>
                                <li>
                                    <strong className="text-[#ECEAE4]">Dom Ativo:</strong>{' '}
                                    {buildResult.color.ativo}
                                </li>
                                <li>
                                    <strong className="text-[#ECEAE4]">
                                        {stageIndex === 3
                                            ? 'Dom Oculto Ativo (Identidade):'
                                            : 'Dom Oculto Bloqueado:'}
                                    </strong>{' '}
                                    {stageIndex === 3
                                        ? buildResult.color.oculto
                                        : 'requer Estágio IV · Identidade (Nível 12+ e marco narrativo).'}
                                </li>
                                {buildResult.duplicateCopyWarning && (
                                    <li className="text-[#FCA5A5]">
                                        <strong>Trava da Preta:</strong> as duas cópias simultâneas
                                        precisam ser de Cores distintas.
                                    </li>
                                )}
                            </ul>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="border-b border-[#1E2434] text-[#9CA3B4] uppercase font-mono text-[10px]">
                                    <th className="py-2 pr-3">Regra</th>
                                    <th className="py-2 pr-3">O que PODE</th>
                                    <th className="py-2">O que NÃO PODE (Trava)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#1E2434]/60">
                                {AETHERION_LOCKS.map((lock) => (
                                    <tr key={lock.regra}>
                                        <td className="py-2.5 pr-3 font-semibold text-[#ECEAE4] whitespace-nowrap">
                                            {lock.regra}
                                        </td>
                                        <td className="py-2.5 pr-3 text-[#CBD5E1]">{lock.pode}</td>
                                        <td className="py-2.5 text-[#FCA5A5]/90">{lock.naoPode}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* 03 · As 12 Cores (Filtro + Busca) */}
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#C69C4D]" />
                        <h3 className="font-display text-lg font-bold text-[#ECEAE4]">
                            As 12 Cores do Aetherion (1d12)
                        </h3>
                    </div>
                    <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 text-[#9CA3B4] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Buscar efeito (PDR, crítico, bloqueio…)"
                            aria-label="Buscar nas 12 Cores"
                            className="w-full bg-[#0B0E15] border border-[#1E2434] rounded-xs pl-8 pr-3 py-1.5 text-xs text-[#ECEAE4] placeholder:text-[#64748B]"
                        />
                    </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {CATEGORY_LABELS.map((cat) => (
                        <button
                            key={cat.id}
                            type="button"
                            aria-pressed={catFilter === cat.id}
                            onClick={() => setCatFilter(cat.id)}
                            className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider rounded-xs border transition-colors ${
                                catFilter === cat.id
                                    ? 'bg-[#DC2626]/20 border-[#DC2626] text-[#ECEAE4]'
                                    : 'bg-[#0B0E15] border-[#1E2434] text-[#9CA3B4] hover:text-[#ECEAE4]'
                            }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredColors.map((c) => (
                        <details
                            key={c.id}
                            className="editorial-frame p-4 open:md:col-span-2 group"
                            style={{ borderLeftWidth: '3px', borderLeftColor: c.hex }}
                        >
                            <summary className="cursor-pointer list-none flex items-center justify-between gap-3">
                                <div>
                                    <span className="font-display text-base font-bold text-[#ECEAE4]">
                                        {c.nome} · {c.traco}
                                    </span>
                                    <p className="text-xs text-[#9CA3B4] mt-0.5">{c.resumo}</p>
                                </div>
                                <span className="font-mono text-[11px] px-2 py-0.5 rounded-xs bg-[#0B0E15] border border-[#1E2434] text-[#C69C4D] shrink-0">
                                    d12: {c.d12}
                                </span>
                            </summary>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-[#1E2434] text-xs">
                                <div className="bg-[#0B0E15] border border-[#1E2434] p-3 rounded-xs">
                                    <h4 className="font-mono text-[10px] uppercase tracking-wider text-[#C69C4D] mb-1">
                                        Passivo Base (Dualidade+)
                                    </h4>
                                    <p className="text-[#CBD5E1] leading-relaxed">{c.passivo}</p>
                                </div>
                                <div className="bg-[#0B0E15] border border-[#1E2434] p-3 rounded-xs">
                                    <h4 className="font-mono text-[10px] uppercase tracking-wider text-[#C69C4D] mb-1">
                                        Dom Ativo (Dualidade+)
                                    </h4>
                                    <p className="text-[#CBD5E1] leading-relaxed">{c.ativo}</p>
                                </div>
                                <div className="bg-[#0B0E15] border border-[#1E2434] p-3 rounded-xs">
                                    <h4 className="font-mono text-[10px] uppercase tracking-wider text-[#C69C4D] mb-1">
                                        Dom Oculto (Identidade)
                                    </h4>
                                    <p className="text-[#CBD5E1] leading-relaxed">{c.oculto}</p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t border-[#1E2434]/60 text-xs text-[#9CA3B4]">
                                <span>
                                    <strong className="text-[#ECEAE4]">Limite:</strong> {c.limite}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setColorId(c.id);
                                        setPreviewColorId(c.id);
                                        setSimTab('calc');
                                    }}
                                    className="px-3 py-1.5 rounded-xs border border-[#C69C4D] text-[#C69C4D] hover:bg-[#C69C4D] hover:text-[#0B0E15] font-semibold transition-colors"
                                >
                                    Simular esta Cor
                                </button>
                            </div>
                        </details>
                    ))}
                </div>
            </div>

            {/* 04 · Batismo & 4 Estágios de Integração */}
            <div className="editorial-frame p-5 md:p-6 space-y-5">
                <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#C69C4D]" />
                    <h3 className="font-display text-lg font-bold text-[#ECEAE4]">
                        Batismo (1d6) &amp; 4 Estágios de Integração
                    </h3>
                </div>

                <div
                    className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
                    role="group"
                    aria-label="Estágios de Integração"
                >
                    {AETHERION_STAGES.map((st) => (
                        <button
                            key={st.id}
                            type="button"
                            aria-pressed={selectedStage === st.id}
                            onClick={() => setSelectedStage(st.id)}
                            className={`text-left p-3.5 rounded-xs border transition-colors ${
                                selectedStage === st.id
                                    ? 'bg-[#121722] border-[#DC2626] text-[#ECEAE4]'
                                    : 'bg-[#0B0E15] border-[#1E2434] text-[#9CA3B4] hover:text-[#ECEAE4]'
                            }`}
                        >
                            <span className="block font-mono text-[10px] text-[#C69C4D]">
                                {st.sigla} · {st.nv}
                            </span>
                            <span className="block font-display text-base font-bold text-[#ECEAE4] mt-0.5">
                                {st.nome}
                            </span>
                            <span className="block font-mono text-xs mt-1">+{st.pdr} PDR Máx.</span>
                        </button>
                    ))}
                </div>

                <div className="bg-[#0B0E15] border border-[#1E2434] p-4 rounded-xs text-xs text-[#CBD5E1] space-y-2">
                    <p className="font-semibold text-[#ECEAE4]">
                        {stageDetail.sigla} · {stageDetail.nome} ({stageDetail.nv} · Respiração{' '}
                        {stageDetail.resp} · +{stageDetail.pdr} PDR Máximo)
                    </p>
                    <ul className="list-disc pl-5 space-y-1">
                        {stageDetail.efeitos.map((ef) => (
                            <li key={ef}>{ef}</li>
                        ))}
                    </ul>
                    <p className="pt-1 text-[#9CA3B4]">
                        <strong className="text-[#C69C4D]">Marco narrativo:</strong>{' '}
                        {stageDetail.marco}
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                        <thead>
                            <tr className="border-b border-[#1E2434] text-[#9CA3B4] uppercase font-mono text-[10px]">
                                <th className="py-2 pr-3">1d6</th>
                                <th className="py-2 pr-3">Batismo</th>
                                <th className="py-2">Efeito Operacional (v3.1)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1E2434]/60">
                            {AETHERION_BAPTISMS.map((b) => (
                                <tr key={b.faixa}>
                                    <td className="py-2 pr-3 font-mono text-[#C69C4D]">
                                        {b.faixa}
                                    </td>
                                    <td className="py-2 pr-3 font-semibold text-[#ECEAE4]">
                                        {b.resultado}
                                    </td>
                                    <td className="py-2 text-[#CBD5E1]">{b.efeito}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 05 · Combos Validados */}
            <div className="space-y-3">
                <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-[#DC2626]" />
                    <h3 className="font-display text-lg font-bold text-[#ECEAE4]">
                        Combos Possíveis &amp; Limites v3.1
                    </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {AETHERION_COMBOS.map((cb) => (
                        <article
                            key={cb.titulo}
                            className="editorial-frame p-4 flex flex-col gap-2"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <h4 className="font-display text-base font-bold text-[#ECEAE4]">
                                    {cb.titulo}
                                </h4>
                                <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded-xs bg-[#0B0E15] border border-[#1E2434] text-[#C69C4D] shrink-0">
                                    {cb.badge}
                                </span>
                            </div>
                            <p className="font-mono text-[11px] text-[#ECEAE4]/90">{cb.pecas}</p>
                            <p className="text-xs text-[#CBD5E1] leading-relaxed">{cb.desc}</p>
                            <p className="mt-auto pt-2 border-t border-[#1E2434]/60 text-[11px] text-[#9CA3B4]">
                                <strong className="text-[#FCA5A5]">Trava v3.1:</strong> {cb.trava}
                            </p>
                        </article>
                    ))}
                </div>
            </div>

            {/* 06 · 5 Armas-Referência + 6 Metais Históricos (Legado) */}
            <div className="editorial-frame p-5 md:p-6 space-y-5">
                <div>
                    <h3 className="font-display text-lg font-bold text-[#ECEAE4]">
                        Armas-Referência &amp; 6 Metais Históricos (Legado Pré-v3.1)
                    </h3>
                    <p className="text-xs text-[#9CA3B4] mt-1">
                        Silhuetas genéricas de referência (sem Armas de Pacto seladas) e tabela
                        histórica até migração para Aetherion.
                    </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                    {AETHERION_REFERENCE_WEAPONS.map((w) => (
                        <div
                            key={w.id}
                            className="bg-[#0B0E15] border border-[#1E2434] p-3 rounded-xs"
                        >
                            <span className="font-mono text-[10px] uppercase text-[#C69C4D]">
                                {w.papel}
                            </span>
                            <h4 className="font-display text-sm font-bold text-[#ECEAE4] mt-0.5">
                                {w.nome}
                            </h4>
                            <p className="text-[11px] text-[#9CA3B4] mt-1">{w.nota}</p>
                        </div>
                    ))}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                        <thead>
                            <tr className="border-b border-[#1E2434] text-[#9CA3B4] uppercase font-mono text-[10px]">
                                <th className="py-2 pr-3">d6</th>
                                <th className="py-2 pr-3">Metal Histórico</th>
                                <th className="py-2 pr-3">Vantagem (Pré-v3.1)</th>
                                <th className="py-2 pr-3">Fraqueza</th>
                                <th className="py-2">Status v3.1</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1E2434]/60">
                            {AETHERION_LEGACY_METALS.map((m) => (
                                <tr key={m.d6}>
                                    <td className="py-2 pr-3 font-mono text-[#C69C4D]">{m.d6}</td>
                                    <td className="py-2 pr-3 font-semibold text-[#ECEAE4] whitespace-nowrap">
                                        {m.nome}
                                    </td>
                                    <td className="py-2 pr-3 text-[#CBD5E1]">{m.vantagem}</td>
                                    <td className="py-2 pr-3 text-[#9CA3B4]">{m.fraqueza}</td>
                                    <td className="py-2 text-[#9CA3B4]">{m.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
