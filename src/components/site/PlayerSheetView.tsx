import { Plus } from 'lucide-react';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { loadFromStorage, saveToStorage } from '../../utils/contentStore';

interface PlayerTechnique {
    meta: string;
    name: string;
    description: string;
}

interface PlayerInventoryItem {
    name: string;
    category: 'Armas' | 'Equipamentos' | 'Consumíveis' | 'Materiais';
    qty: number;
    weight: string;
    note: string;
}

interface PlayerDiaryEntry {
    id: string;
    date: string;
    title: string;
    body: string;
}

interface PlayerChecklistItem {
    id: string;
    text: string;
    done: boolean;
}

export interface PlayerSheetRecord {
    id: string;
    track: 'hunter' | 'oni';
    name: string;
    level: number;
    playerLevel: number;
    badge: string;
    kicker: string;
    hanja: string;
    quote: string;
    portrait: string;
    meta: ReadonlyArray<readonly [string, string]>;
    vitals: {
        pdv: readonly [number, number];
        energy: readonly [number, number];
        folego: readonly [number, number];
    };
    attributes: ReadonlyArray<readonly [string, number, string]>;
    weapon: {
        icon: string;
        name: string;
        description: string;
    };
    breathingIcon: string;
    techHeading: string;
    techniques: PlayerTechnique[];
    inventoryMeta: string;
    inventory: PlayerInventoryItem[];
    checklist: PlayerChecklistItem[];
    diary: PlayerDiaryEntry[];
}

const STORAGE_KEY = 'soe_player_sheets_v1';

const INITIAL_SHEETS: PlayerSheetRecord[] = [
    {
        id: 'jong-un',
        track: 'hunter',
        name: 'Jong-Un',
        level: 6,
        playerLevel: 4,
        badge: 'Caçador · Suchinoto',
        kicker: 'Corporação de Exterminadores · Suchinoto',
        hanja: '劍',
        quote: '“A lâmina responde quando a mente se cala.”',
        portrait: '/banners/origens/org-11.webp',
        meta: [
            ['Origem', 'Samurai (d12 #11)'],
            ['Classe', 'Mestre de Batalha · Rank B'],
            ['Dom 1d100', 'Visão Aguçada'],
            ['Honra', '140 MH'],
        ],
        vitals: { pdv: [74, 88], energy: [26, 34], folego: [5, 6] },
        attributes: [
            ['VIT', 4, '#dc2626'],
            ['FOR', 5, '#f59e0b'],
            ['DEX', 5, '#3b82f6'],
            ['INT', 3, '#eab308'],
            ['SAB', 3, '#94a3b8'],
            ['CAR', 2, '#a855f7'],
            ['FDV', 4, '#14b8a6'],
        ],
        weapon: {
            icon: '/icons/weapons/orochimaru-jakkojin.webp',
            name: 'Orochimaru Jakkojin · Serpente do Dia Fechado',
            description:
                'Katana articulada de aço escuro · Aetherion Dourada Estágio II · Corte 1d10 + 4.',
        },
        breathingIcon: '/icons/breathing/resp-chamas.webp',
        techHeading: 'Respirações & Formas Conhecidas · NR 2',
        techniques: [
            {
                meta: 'NR 1 · 5 PDR',
                name: '1ª Forma · Mar de Fogo',
                description:
                    'Avanço linear em arco ascendente com lâmina flamejante. Causa dano da arma + 1d8 Flamejante.',
            },
            {
                meta: 'NR 2 · 8 PDR',
                name: '2ª Forma · Sol Nascente',
                description:
                    'Corte circular que apara projéteis e aplica Queimadura em acerto crítico.',
            },
            {
                meta: 'Origem · Nv. 6',
                name: 'Iaidō: O Golpe do Desembainhar',
                description:
                    '1×/combate no primeiro turno com a espada embainhada: +2 no Acerto e maximiza o dado base da arma.',
            },
        ],
        inventoryMeta: 'Peso: 9.7 / 60 kg · 140 Moedas de Honra',
        inventory: [
            {
                name: 'Orochimaru Jakkojin',
                category: 'Armas',
                qty: 1,
                weight: '4.0 kg',
                note: 'Equipada · Aetherion Dourada',
            },
            {
                name: 'Uniforme da Corporação',
                category: 'Equipamentos',
                qty: 1,
                weight: '2.0 kg',
                note: 'Proteção contra cortes leves',
            },
            {
                name: 'Bandagens de Campo',
                category: 'Consumíveis',
                qty: 5,
                weight: '0.5 kg',
                note: 'Estanca Sangramento',
            },
            {
                name: 'Flor de Glicínia',
                category: 'Materiais',
                qty: 6,
                weight: '0.6 kg',
                note: '+50% dano em Onis',
            },
            {
                name: 'Minério Escarlate',
                category: 'Materiais',
                qty: 4,
                weight: '2.0 kg',
                note: 'Forja de Estágio Aetherion',
            },
        ],
        checklist: [
            {
                id: 'c1',
                text: 'Investigar os vestígios deixados na névoa da Sessão 06',
                done: true,
            },
            {
                id: 'c2',
                text: 'Descobrir o significado do símbolo gravado no portão',
                done: false,
            },
            {
                id: 'c3',
                text: 'Repor bandagens e glicínia antes da próxima missão',
                done: false,
            },
        ],
        diary: [
            {
                id: 'd1',
                date: 'Sessão 06 · 23/12/2026',
                title: 'O Nome que a Névoa Não Apaga',
                body: 'Entramos no distrito sob neblina fechada. O cheiro de ferro velho veio antes de qualquer silhueta.',
            },
        ],
    },
    {
        id: 'kurogane',
        track: 'oni',
        name: 'Kurogane',
        level: 8,
        playerLevel: 4,
        badge: 'Oni · Lua Inferior VI',
        kicker: 'Doze Kizuki · Lua Inferior Seis',
        hanja: '鬼',
        quote: '“O sangue lembra o que o sol tenta apagar.”',
        portrait: '/banners/oni-classes/oni-cls-09.webp',
        meta: [
            ['Origem Oni', 'Vampiro de Linhagem (d20 #20)'],
            ['Classe Oni', 'Titan · Rank C'],
            ['Fraquezas', 'Sol, Glicínia e Nichirin'],
        ],
        vitals: { pdv: [118, 134], energy: [52, 68], folego: [6, 6] },
        attributes: [
            ['VIT', 6, '#dc2626'],
            ['FOR', 6, '#f59e0b'],
            ['DEX', 4, '#3b82f6'],
            ['INT', 2, '#eab308'],
            ['SAB', 3, '#94a3b8'],
            ['CAR', 4, '#a855f7'],
            ['FDV', 5, '#14b8a6'],
        ],
        weapon: {
            icon: '/icons/weapons/weal-and-woe.webp',
            name: 'Weal and Woe · Lanças Gêmeas de Obsidiana',
            description: 'Lanças gêmeas sombrias forjadas para combate de impacto e alcance médio.',
        },
        breathingIcon: '/icons/breathing/resp-sangue.webp',
        techHeading: 'Kekkijutsus & Evolução Oni · PDK',
        techniques: [
            {
                meta: 'Kekkijutsu · 7 PDK',
                name: 'Lágrimas da Fênix',
                description:
                    'Força teste de FDV (CD 10 + CAR + SAB); em falha, aplica Amedrontado por 3 turnos.',
            },
            {
                meta: 'Titan · 2 PDK',
                name: 'Carregar (Nv. 5)',
                description: 'Investida em linha reta de 7 + DEX + FOR metros com impacto brutal.',
            },
            {
                meta: 'Kekkijutsu · 17 PDK',
                name: 'Rikudō Rin’ne',
                description:
                    'Viagem astral pelos Seis Reinos; Restrição de Movimento por 5 turnos e Amedrontado por 2 turnos ao sair.',
            },
        ],
        inventoryMeta: 'Peso: 6.5 / 80 kg · Relíquias Sombrias',
        inventory: [
            {
                name: 'Weal and Woe',
                category: 'Armas',
                qty: 1,
                weight: '4.5 kg',
                note: 'Lanças Gêmeas equipadas',
            },
            {
                name: 'Manto de Obsidiana',
                category: 'Equipamentos',
                qty: 1,
                weight: '1.5 kg',
                note: 'Oculta presença sob névoa noturna',
            },
            {
                name: 'Frasco de Sangue Antigo',
                category: 'Consumíveis',
                qty: 2,
                weight: '0.5 kg',
                note: 'Recupera PDK em emergência',
            },
        ],
        checklist: [
            {
                id: 'o1',
                text: 'Mapear as rotas de patrulha da Corporação no Distrito Leste',
                done: true,
            },
            {
                id: 'o2',
                text: 'Evitar confronto direto antes do pôr do sol',
                done: false,
            },
        ],
        diary: [
            {
                id: 'od1',
                date: 'Anotação Privada · 20/12/2026',
                title: 'Sinais na Neblina',
                body: 'Senti o cheiro de aço Nichirin recente perto do santuário. Um dos Caçadores carrega sangue raro.',
            },
        ],
    },
];

const INV_CATEGORIES = ['Todos', 'Armas', 'Equipamentos', 'Consumíveis', 'Materiais'] as const;
type InvCategoryFilter = (typeof INV_CATEGORIES)[number];
type SheetTabId = 'ficha' | 'inventario' | 'diario';

interface PlayerSheetViewProps {
    discordUserLabel?: string | null;
    onConnectDiscord?: () => void;
}

export function PlayerSheetView({ discordUserLabel, onConnectDiscord }: PlayerSheetViewProps) {
    const [sheets, setSheets] = useState<PlayerSheetRecord[]>(() =>
        loadFromStorage<PlayerSheetRecord[]>(STORAGE_KEY, INITIAL_SHEETS)
    );
    const [activeSheetId, setActiveSheetId] = useState<string>(sheets[0]?.id ?? 'jong-un');
    const [activeTab, setActiveTab] = useState<SheetTabId>('ficha');
    const [invFilter, setInvFilter] = useState<InvCategoryFilter>('Todos');

    // Formulários inline do jogador
    const [techFormOpen, setTechFormOpen] = useState(false);
    const [techName, setTechName] = useState('');
    const [techMeta, setTechMeta] = useState('');
    const [techDesc, setTechDesc] = useState('');

    const [invFormOpen, setInvFormOpen] = useState(false);
    const [itemName, setItemName] = useState('');
    const [itemCat, setItemCat] = useState<PlayerInventoryItem['category']>('Consumíveis');
    const [itemQty, setItemQty] = useState(1);
    const [itemWeight, setItemWeight] = useState('0.5 kg');
    const [itemNote, setItemNote] = useState('');

    const [diaryTitle, setDiaryTitle] = useState('');
    const [diaryBody, setDiaryBody] = useState('');

    useEffect(() => {
        saveToStorage(STORAGE_KEY, sheets);
    }, [sheets]);

    // Pré-carrega os retratos e ícones para troca sem flicker.
    useEffect(() => {
        if (typeof Image === 'undefined') return;
        for (const s of sheets) {
            for (const src of [s.portrait, s.weapon.icon, s.breathingIcon]) {
                const img = new Image();
                img.decoding = 'async';
                img.src = src;
            }
        }
    }, [sheets]);

    const current = useMemo(
        () => sheets.find((s) => s.id === activeSheetId) ?? sheets[0],
        [sheets, activeSheetId]
    );

    if (!current) return null;

    const isOni = current.track === 'oni';
    const filteredInv =
        invFilter === 'Todos'
            ? current.inventory
            : current.inventory.filter((item) => item.category === invFilter);

    const updateCurrent = (updater: (sheet: PlayerSheetRecord) => PlayerSheetRecord) => {
        setSheets((prev) => prev.map((s) => (s.id === current.id ? updater(s) : s)));
    };

    const handleAddTechnique = () => {
        if (!techName.trim() || !techDesc.trim()) return;
        updateCurrent((s) => ({
            ...s,
            techniques: [
                ...s.techniques,
                {
                    meta: techMeta.trim() || (isOni ? 'Kekkijutsu' : 'Forma Personalizada'),
                    name: techName.trim(),
                    description: techDesc.trim(),
                },
            ],
        }));
        setTechName('');
        setTechMeta('');
        setTechDesc('');
        setTechFormOpen(false);
    };

    const handleAddItem = () => {
        if (!itemName.trim()) return;
        updateCurrent((s) => ({
            ...s,
            inventory: [
                ...s.inventory,
                {
                    name: itemName.trim(),
                    category: itemCat,
                    qty: Math.max(1, itemQty),
                    weight: itemWeight.trim() || '0.2 kg',
                    note: itemNote.trim() || 'Adicionado pelo jogador',
                },
            ],
        }));
        setItemName('');
        setItemQty(1);
        setItemWeight('0.5 kg');
        setItemNote('');
        setInvFormOpen(false);
    };

    const handleAddDiary = () => {
        if (!diaryTitle.trim() || !diaryBody.trim()) return;
        updateCurrent((s) => ({
            ...s,
            diary: [
                {
                    id: `entry-${Date.now()}`,
                    date: 'Agora · Salvo localmente',
                    title: diaryTitle.trim(),
                    body: diaryBody.trim(),
                },
                ...s.diary,
            ],
        }));
        setDiaryTitle('');
        setDiaryBody('');
    };

    const toggleCheck = (id: string) => {
        updateCurrent((s) => ({
            ...s,
            checklist: s.checklist.map((item) =>
                item.id === id ? { ...item, done: !item.done } : item
            ),
        }));
    };

    return (
        <div className="space-y-6">
            {/* Faixa de seleção de fichas atribuídas pelo Mestre */}
            <div className="editorial-frame px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div
                    className="flex flex-wrap items-center gap-2"
                    role="tablist"
                    aria-label="Fichas atribuídas à sua conta"
                >
                    {sheets.map((s) => {
                        const selected = s.id === current.id;
                        return (
                            <button
                                key={s.id}
                                type="button"
                                role="tab"
                                aria-selected={selected}
                                onClick={() => {
                                    setActiveSheetId(s.id);
                                    setInvFilter('Todos');
                                }}
                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xs border text-xs font-medium transition-colors ${
                                    selected
                                        ? 'border-[#DC2626] bg-[#7F1D1D]/30 text-[#ECEAE4]'
                                        : 'border-[#1E2434] bg-[#0B0E15] text-[#9CA3B4] hover:border-[#C69C4D] hover:text-[#ECEAE4]'
                                }`}
                            >
                                <span className="font-semibold">{s.name}</span>
                                <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-xs bg-chapter-black text-[#C69C4D]">
                                    {s.track === 'oni' ? 'Oni' : 'Caçador'} · Nv.{s.level}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9CA3B4]">
                        Fichas gerenciadas pelo Mestre
                    </span>
                    {!discordUserLabel && onConnectDiscord && (
                        <button
                            type="button"
                            onClick={onConnectDiscord}
                            className="px-3 py-1.5 rounded-xs border border-[#5865F2]/60 bg-[#5865F2]/18 hover:bg-[#5865F2]/30 font-mono text-[11px] uppercase tracking-wider text-[#ECEAE4] transition-colors"
                        >
                            Conectar Discord
                        </button>
                    )}
                </div>
            </div>

            {/* Grid principal: Retrato 9:16 Sticky à esquerda + Conteúdo amplo à direita */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(260px,340px)_minmax(0,1fr)] gap-7 xl:gap-10 items-start">
                <aside className="lg:sticky lg:top-24 max-w-[340px] w-full mx-auto lg:mx-0">
                    <div className="relative w-full aspect-9/16 rounded-sm overflow-hidden border border-[#F1E8DD]/15 bg-[#141118] shadow-2xl">
                        <img
                            src={current.portrait}
                            alt={`Retrato 9:16 de ${current.name}`}
                            className="absolute inset-0 w-full h-full object-cover object-top"
                        />
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-linear-to-b from-chapter-black/50 via-transparent to-chapter-black/95"
                        />
                        <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-1 rounded-xs bg-chapter-black/85 border border-[#B91C1C] text-[#FECACA]">
                                {current.badge}
                            </span>
                        </div>
                        <div className="absolute left-3.5 right-3.5 bottom-3.5 z-10 flex items-center gap-3">
                            <span className="dojang-seal w-10 h-10 text-lg shrink-0">
                                {current.hanja}
                            </span>
                            <p className="text-xs italic text-[#F1E8DD] leading-snug">
                                {current.quote}
                            </p>
                        </div>
                    </div>
                </aside>

                <div className="min-w-0 space-y-6">
                    {/* Cabeçalho editorial da ficha */}
                    <section className="space-y-4">
                        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C69C4D]">
                            {current.kicker}
                        </p>
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F1E8DD]">
                                {current.name}
                            </h2>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <span className="px-3 py-1.5 rounded-xs border border-[#C69C4D]/50 bg-[#0A0D14]/90 font-mono text-[11px] uppercase tracking-wider text-[#B4BAC8]">
                                    Nível do Jogador{' '}
                                    <strong className="font-display text-base text-[#C69C4D] ml-1 tabular-nums">
                                        {String(current.playerLevel).padStart(2, '0')}
                                    </strong>
                                </span>
                                <span className="px-3 py-1.5 rounded-xs border border-[#1E2434] bg-[#0A0D14]/90 font-mono text-[11px] uppercase tracking-wider text-[#B4BAC8]">
                                    Nível da Ficha{' '}
                                    <strong className="font-display text-base text-[#F1E8DD] ml-1 tabular-nums">
                                        {String(current.level).padStart(2, '0')}
                                    </strong>
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#ECEAE4]">
                            {current.meta.map(([label, val]) => (
                                <div key={label}>
                                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#9CA3B4] mr-1.5">
                                        {label}
                                    </span>
                                    <strong>{val}</strong>
                                </div>
                            ))}
                        </div>

                        {/* Barras PDV / PDR-PDK / Fôlego */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div className="editorial-frame p-3.5">
                                <div className="flex items-baseline justify-between mb-2">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9CA3B4]">
                                        PDV · Vida
                                    </span>
                                    <span className="font-mono text-sm font-bold tabular-nums text-[#ECEAE4]">
                                        {current.vitals.pdv[0]} / {current.vitals.pdv[1]}
                                    </span>
                                </div>
                                <div className="h-1.5 rounded-xs bg-[#141824] overflow-hidden">
                                    <div
                                        className="h-full bg-linear-to-r from-[#991B1B] to-[#DC2626]"
                                        style={{
                                            width: `${(current.vitals.pdv[0] / current.vitals.pdv[1]) * 100}%`,
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="editorial-frame p-3.5">
                                <div className="flex items-baseline justify-between mb-2">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9CA3B4]">
                                        {isOni ? 'PDK · Fluxo Demoníaco' : 'PDR · Respiração'}
                                    </span>
                                    <span className="font-mono text-sm font-bold tabular-nums text-[#ECEAE4]">
                                        {current.vitals.energy[0]} / {current.vitals.energy[1]}
                                    </span>
                                </div>
                                <div className="h-1.5 rounded-xs bg-[#141824] overflow-hidden">
                                    <div
                                        className={
                                            isOni
                                                ? 'h-full bg-linear-to-r from-[#6D28D9] to-[#C026D3]'
                                                : 'h-full bg-linear-to-r from-[#0284C7] to-[#38BDF8]'
                                        }
                                        style={{
                                            width: `${(current.vitals.energy[0] / current.vitals.energy[1]) * 100}%`,
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="editorial-frame p-3.5">
                                <div className="flex items-baseline justify-between mb-2">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9CA3B4]">
                                        Fôlego
                                    </span>
                                    <span className="font-mono text-sm font-bold tabular-nums text-[#ECEAE4]">
                                        {current.vitals.folego[0]} / {current.vitals.folego[1]}
                                    </span>
                                </div>
                                <div className="h-1.5 rounded-xs bg-[#141824] overflow-hidden">
                                    <div
                                        className="h-full bg-linear-to-r from-[#A16207] to-[#C69C4D]"
                                        style={{
                                            width: `${(current.vitals.folego[0] / current.vitals.folego[1]) * 100}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 7 Atributos */}
                        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                            {current.attributes.map(([key, val, color]) => (
                                <div
                                    key={key}
                                    className="rounded-xs bg-[#0A0D14]/90 border border-[#1E2434] p-2.5 text-center"
                                    style={{ borderTop: `2px solid ${color}` } as CSSProperties}
                                >
                                    <span className="block font-mono text-[10px] tracking-[0.14em] text-[#9CA3B4]">
                                        {key}
                                    </span>
                                    <strong className="block font-display text-xl font-bold text-[#F1E8DD] mt-0.5 tabular-nums">
                                        {val}
                                    </strong>
                                </div>
                            ))}
                        </div>

                        <div className="manhwa-rule" />
                    </section>

                    {/* 3 Abas limpas (sem flicker) */}
                    <div
                        role="tablist"
                        aria-label="Seções da ficha do personagem"
                        className="border-b border-[#1E2434] flex items-center gap-1.5 overflow-x-auto pb-px"
                    >
                        {(
                            [
                                ['ficha', 'Ficha & Técnicas', current.techniques.length],
                                ['inventario', 'Inventário', current.inventory.length],
                                ['diario', 'Diário', current.diary.length],
                            ] as const
                        ).map(([id, label, count]) => {
                            const active = activeTab === id;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setActiveTab(id)}
                                    className={`shrink-0 min-h-11 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 rounded-t-sm transition-colors ${
                                        active
                                            ? 'border-[#DC2626] text-[#ECEAE4] bg-[#141A26]/85'
                                            : 'border-transparent text-[#A8B0C2] hover:text-[#ECEAE4] hover:bg-[#0E121C]'
                                    }`}
                                >
                                    <span>{label}</span>
                                    <span
                                        className={`font-mono tabular-nums text-[10px] font-bold px-1.5 py-0.5 rounded-xs border ${
                                            active
                                                ? 'bg-[#7F1D1D]/45 border-[#DC2626]/80 text-[#FECACA]'
                                                : 'bg-[#0B0E15] border-[#262E42] text-[#A8B0C2]'
                                        }`}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* ABA 1: FICHA & TÉCNICAS */}
                    {activeTab === 'ficha' && (
                        <div className="space-y-5">
                            <div className="editorial-frame p-5 grid grid-cols-1 sm:grid-cols-[112px_minmax(0,1fr)] gap-5 items-center">
                                <img
                                    src={current.weapon.icon}
                                    alt={current.weapon.name}
                                    className="w-28 h-28 object-contain rounded-sm border border-[#F1E8DD]/15 bg-chapter-black p-1.5"
                                />
                                <div>
                                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C69C4D] mb-1">
                                        Arma Equipada
                                    </p>
                                    <h3 className="font-display text-lg font-bold text-[#F1E8DD]">
                                        {current.weapon.name}
                                    </h3>
                                    <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1 leading-relaxed">
                                        {current.weapon.description}
                                    </p>
                                </div>
                            </div>

                            <div className="editorial-frame p-5 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={current.breathingIcon}
                                            alt={current.techHeading}
                                            className="w-12 h-12 object-contain rounded-sm border border-[#F1E8DD]/15 bg-chapter-black"
                                        />
                                        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C69C4D]">
                                            {current.techHeading}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setTechFormOpen((v) => !v)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border border-[#C69C4D]/55 bg-[#C69C4D]/10 hover:bg-[#7F1D1D]/30 hover:border-[#DC2626] font-mono text-[11px] uppercase tracking-wider text-[#C69C4D] hover:text-[#ECEAE4] transition-colors"
                                    >
                                        <Plus
                                            className="w-3.5 h-3.5"
                                            aria-hidden="true"
                                        />
                                        Adicionar Forma / Técnica
                                    </button>
                                </div>

                                {techFormOpen && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xs bg-chapter-black border border-[#C69C4D]/40">
                                        <input
                                            type="text"
                                            value={techName}
                                            onChange={(e) => setTechName(e.target.value)}
                                            placeholder="Nome da Forma ou Técnica"
                                            className="bg-[#0B0E15] border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                                        />
                                        <input
                                            type="text"
                                            value={techMeta}
                                            onChange={(e) => setTechMeta(e.target.value)}
                                            placeholder="Etiqueta (ex.: NR 2 · 6 PDR ou Kekkijutsu · 8 PDK)"
                                            className="bg-[#0B0E15] border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                                        />
                                        <textarea
                                            value={techDesc}
                                            onChange={(e) => setTechDesc(e.target.value)}
                                            placeholder="Descrição do efeito, dano ou condição..."
                                            className="sm:col-span-2 min-h-20 bg-[#0B0E15] border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                                        />
                                        <div className="sm:col-span-2 flex justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setTechFormOpen(false)}
                                                className="px-3 py-1.5 rounded-xs border border-[#1E2434] text-xs text-[#9CA3B4] hover:text-[#ECEAE4]"
                                            >
                                                Cancelar
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleAddTechnique}
                                                className="px-3.5 py-1.5 rounded-xs bg-[#B91C1C] hover:bg-[#DC2626] font-mono text-[11px] uppercase tracking-wider text-[#ECEAE4]"
                                            >
                                                Salvar Forma
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="divide-y divide-[#1E2434]/80">
                                    {current.techniques.map((tech, idx) => (
                                        <div
                                            key={`${tech.name}-${idx}`}
                                            className="py-3.5 first:pt-1 last:pb-0 grid grid-cols-1 sm:grid-cols-[150px_minmax(0,1fr)] gap-1.5 sm:gap-4"
                                        >
                                            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C69C4D] pt-0.5">
                                                {tech.meta}
                                            </span>
                                            <div>
                                                <h4 className="font-display text-base font-bold text-[#F1E8DD]">
                                                    {tech.name}
                                                </h4>
                                                <p className="text-xs sm:text-sm text-[#9CA3B4] mt-1 leading-relaxed">
                                                    {tech.description}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ABA 2: INVENTÁRIO */}
                    {activeTab === 'inventario' && (
                        <div className="space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap gap-1.5">
                                    {INV_CATEGORIES.map((cat) => (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => setInvFilter(cat)}
                                            className={`px-3 py-1.5 rounded-xs border font-mono text-[11px] transition-colors ${
                                                invFilter === cat
                                                    ? 'border-[#DC2626] bg-[#7F1D1D]/30 text-[#ECEAE4]'
                                                    : 'border-[#1E2434] bg-[#0A0D14] text-[#9CA3B4] hover:border-[#C69C4D] hover:text-[#ECEAE4]'
                                            }`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="font-mono text-xs text-[#C69C4D]">
                                        {current.inventoryMeta}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setInvFormOpen((v) => !v)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border border-[#C69C4D]/55 bg-[#C69C4D]/10 hover:bg-[#7F1D1D]/30 hover:border-[#DC2626] font-mono text-[11px] uppercase tracking-wider text-[#C69C4D] hover:text-[#ECEAE4] transition-colors"
                                    >
                                        <Plus
                                            className="w-3.5 h-3.5"
                                            aria-hidden="true"
                                        />
                                        Adicionar Item
                                    </button>
                                </div>
                            </div>

                            {invFormOpen && (
                                <div className="editorial-frame p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <input
                                        type="text"
                                        value={itemName}
                                        onChange={(e) => setItemName(e.target.value)}
                                        placeholder="Nome do item"
                                        className="bg-chapter-black border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                                    />
                                    <select
                                        value={itemCat}
                                        onChange={(e) =>
                                            setItemCat(
                                                e.target.value as PlayerInventoryItem['category']
                                            )
                                        }
                                        className="bg-chapter-black border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                                    >
                                        <option value="Armas">Armas</option>
                                        <option value="Equipamentos">Equipamentos</option>
                                        <option value="Consumíveis">Consumíveis</option>
                                        <option value="Materiais">Materiais</option>
                                    </select>
                                    <input
                                        type="number"
                                        min={1}
                                        value={itemQty}
                                        onChange={(e) =>
                                            setItemQty(Math.max(1, Number(e.target.value) || 1))
                                        }
                                        className="bg-chapter-black border border-[#1E2434] rounded-xs px-3 py-2 text-xs font-mono text-[#ECEAE4]"
                                    />
                                    <input
                                        type="text"
                                        value={itemWeight}
                                        onChange={(e) => setItemWeight(e.target.value)}
                                        placeholder="Peso (ex.: 0.5 kg)"
                                        className="bg-chapter-black border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                                    />
                                    <input
                                        type="text"
                                        value={itemNote}
                                        onChange={(e) => setItemNote(e.target.value)}
                                        placeholder="Notas ou efeito do item"
                                        className="sm:col-span-2 bg-chapter-black border border-[#1E2434] rounded-xs px-3 py-2 text-xs text-[#ECEAE4]"
                                    />
                                    <div className="sm:col-span-2 flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setInvFormOpen(false)}
                                            className="px-3 py-1.5 rounded-xs border border-[#1E2434] text-xs text-[#9CA3B4] hover:text-[#ECEAE4]"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleAddItem}
                                            className="px-3.5 py-1.5 rounded-xs bg-[#B91C1C] hover:bg-[#DC2626] font-mono text-[11px] uppercase tracking-wider text-[#ECEAE4]"
                                        >
                                            Salvar Item
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="editorial-frame overflow-x-auto">
                                <table className="sistema-table">
                                    <thead>
                                        <tr>
                                            <th>Item</th>
                                            <th>Categoria</th>
                                            <th>Qtd</th>
                                            <th>Peso</th>
                                            <th>Notas</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredInv.length > 0 ? (
                                            filteredInv.map((item, idx) => (
                                                <tr key={`${item.name}-${idx}`}>
                                                    <td className="font-semibold text-[#ECEAE4]">
                                                        {item.name}
                                                    </td>
                                                    <td className="font-mono text-xs text-[#C69C4D]">
                                                        {item.category}
                                                    </td>
                                                    <td className="font-mono tabular-nums">
                                                        {item.qty}
                                                    </td>
                                                    <td className="font-mono">{item.weight}</td>
                                                    <td>{item.note}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan={5}
                                                    className="text-center text-[#9CA3B4] py-6"
                                                >
                                                    Nenhum item nesta categoria.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ABA 3: DIÁRIO EDITÁVEL */}
                    {activeTab === 'diario' && (
                        <div className="space-y-5">
                            <div className="editorial-frame p-5 space-y-3">
                                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C69C4D]">
                                    Nova Entrada no Diário · Privado (Você e o Mestre)
                                </p>
                                <input
                                    type="text"
                                    value={diaryTitle}
                                    onChange={(e) => setDiaryTitle(e.target.value)}
                                    placeholder="Título da anotação (ex.: Sessão 07 · Pistas no santuário)"
                                    className="w-full bg-chapter-black border border-[#1E2434] rounded-xs px-3 py-2 text-sm text-[#ECEAE4]"
                                />
                                <textarea
                                    value={diaryBody}
                                    onChange={(e) => setDiaryBody(e.target.value)}
                                    placeholder="Escreva aqui o diário do personagem, juramentos, pistas ou anotações pessoais..."
                                    className="w-full min-h-28 bg-chapter-black border border-[#1E2434] rounded-xs px-3 py-2 text-sm text-[#ECEAE4] leading-relaxed"
                                />
                                <div className="flex justify-end">
                                    <button
                                        type="button"
                                        onClick={handleAddDiary}
                                        className="px-4 py-2 rounded-xs bg-[#B91C1C] hover:bg-[#DC2626] font-mono text-[11px] font-bold uppercase tracking-wider text-[#ECEAE4] transition-colors"
                                    >
                                        Salvar Entrada
                                    </button>
                                </div>
                            </div>

                            <div className="editorial-frame p-5 space-y-2">
                                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C69C4D] mb-2">
                                    Checklist de Pistas
                                </p>
                                <div className="divide-y divide-[#1E2434]/70">
                                    {current.checklist.map((item) => (
                                        <label
                                            key={item.id}
                                            className="flex items-center gap-3 py-2.5 text-sm text-[#CBD5E1] cursor-pointer"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={item.done}
                                                onChange={() => toggleCheck(item.id)}
                                                className="accent-[#DC2626]"
                                            />
                                            <span
                                                className={
                                                    item.done ? 'line-through text-[#9CA3B4]' : ''
                                                }
                                            >
                                                {item.text}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-3.5">
                                {current.diary.map((entry) => (
                                    <article
                                        key={entry.id}
                                        className="editorial-frame p-5 border-l-2 border-l-[#DC2626]"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C69C4D]">
                                            <span>{entry.date}</span>
                                            <span>Privado</span>
                                        </div>
                                        <h3 className="font-display text-lg font-bold text-[#F1E8DD] mt-1.5">
                                            {entry.title}
                                        </h3>
                                        <p className="text-sm text-[#CBD5E1] mt-2 leading-relaxed whitespace-pre-wrap">
                                            {entry.body}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
