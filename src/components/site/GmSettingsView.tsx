import {
    Check,
    Copy,
    KeyRound,
    Lock,
    Plus,
    ShieldCheck,
    SlidersHorizontal,
    Trash2,
    Unlock,
} from 'lucide-react';
import { useState } from 'react';
import {
    BREATHING_ICON_OPTIONS,
    DEFAULT_PERMISSIONS,
    PORTRAIT_OPTIONS,
    WEAPON_ICON_OPTIONS,
    generateUniqueLocalAccountCode,
    type PlayerSheetPermissions,
    type PlayerSheetRecord,
} from '../../utils/playerSheetsStore';

interface GmSettingsViewProps {
    sheets: PlayerSheetRecord[];
    onChangeSheets: (updater: (prev: PlayerSheetRecord[]) => PlayerSheetRecord[]) => void;
    onOpenSheetPreview?: (sheetId: string) => void;
}

const PERMISSION_TOGGLES: ReadonlyArray<{
    key: keyof PlayerSheetPermissions;
    label: string;
    hint: string;
}> = [
    {
        key: 'allowEditSheet',
        label: 'Edição Geral da Ficha',
        hint: 'Libera atributos e recursos (PDV, PDR/PDK, Fôlego) para o jogador',
    },
    {
        key: 'allowEditTechniques',
        label: 'Formas & Técnicas',
        hint: 'Permite adicionar novas Formas ou Kekkijutsus',
    },
    {
        key: 'allowEditInventory',
        label: 'Inventário',
        hint: 'Permite adicionar itens ao inventário',
    },
    {
        key: 'allowEditDiary',
        label: 'Diário & Checklist',
        hint: 'Permite escrever registros de sessão e marcar objetivos',
    },
];

export function GmSettingsView({
    sheets,
    onChangeSheets,
    onOpenSheetPreview,
}: GmSettingsViewProps) {
    const [newName, setNewName] = useState('');
    const [newHandle, setNewHandle] = useState('');
    const [newDiscordId, setNewDiscordId] = useState('');
    const [newTrack, setNewTrack] = useState<'hunter' | 'oni'>('hunter');
    const [newLevel, setNewLevel] = useState(1);
    const [newPlayerLevel, setNewPlayerLevel] = useState(1);
    const [newPortrait, setNewPortrait] = useState<string>(PORTRAIT_OPTIONS[0].value);
    const [newWeaponIcon, setNewWeaponIcon] = useState<string>(WEAPON_ICON_OPTIONS[0].value);
    const [newWeaponName, setNewWeaponName] = useState('Nichirin Padrão');
    const [newBreathingIcon, setNewBreathingIcon] = useState<string>(
        BREATHING_ICON_OPTIONS[0].value
    );
    const [newAllowEditSheet, setNewAllowEditSheet] = useState(false);

    const [expandedId, setExpandedId] = useState<string | null>(sheets[0]?.id ?? null);
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);

    const handleCopyCode = (code: string) => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            void navigator.clipboard.writeText(code);
        }
        setCopiedCode(code);
        window.setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 1800);
    };

    const handleCreateSheet = (event: React.FormEvent) => {
        event.preventDefault();
        const trimmedName = newName.trim();
        if (!trimmedName) return;

        const cleanDiscordId = newDiscordId.trim();
        const cleanHandle = newHandle.trim().replace(/^@/, '') || 'jogador';

        onChangeSheets((prev) => {
            // Reutiliza o mesmo accountCode se este jogador (mesmo Discord ID ou handle) já tiver outra ficha
            const existingPlayerSheet = prev.find(
                (s) =>
                    (cleanDiscordId.length > 0 && s.assignedDiscordId === cleanDiscordId) ||
                    (cleanHandle !== 'jogador' &&
                        s.assignedDiscordHandle.toLowerCase() === cleanHandle.toLowerCase())
            );
            const accountCode =
                existingPlayerSheet?.accountCode ??
                generateUniqueLocalAccountCode(prev.map((s) => s.accountCode));

            const isOni = newTrack === 'oni';
            const id = `sheet-${Date.now().toString(36)}`;
            const created: PlayerSheetRecord = {
                id,
                accountCode,
                assignedDiscordId: cleanDiscordId,
                assignedDiscordHandle: cleanHandle,
                track: newTrack,
                name: trimmedName,
                level: Math.max(1, Math.min(20, newLevel)),
                playerLevel: Math.max(1, newPlayerLevel),
                badge: isOni ? 'Oni · Sem Lua' : 'Caçador · Mizunoto',
                kicker: isOni ? 'Linhagem Sombria' : 'Corporação de Exterminadores',
                hanja: isOni ? '鬼' : '劍',
                quote: '',
                portrait: newPortrait,
                meta: [
                    [isOni ? 'Origem Oni' : 'Origem', 'Definir pelo Mestre'],
                    [isOni ? 'Classe Oni' : 'Classe', 'Definir pelo Mestre'],
                    ['Código', accountCode],
                ],
                vitals: {
                    pdv: [24, 24],
                    energy: [12, 12],
                    folego: [4, 4],
                },
                attributes: [
                    ['VIT', 2, '#dc2626'],
                    ['FOR', 2, '#f59e0b'],
                    ['DEX', 2, '#3b82f6'],
                    ['INT', 2, '#eab308'],
                    ['SAB', 2, '#94a3b8'],
                    ['CAR', 2, '#a855f7'],
                    ['FDV', 2, '#14b8a6'],
                ],
                weapon: {
                    icon: newWeaponIcon,
                    name: newWeaponName.trim() || 'Arma Principal',
                    description: 'Equipamento atribuído pelo Mestre.',
                },
                breathingIcon: newBreathingIcon,
                techHeading: isOni
                    ? 'Kekkijutsus & Evolução Oni · PDK'
                    : 'Respirações & Formas Conhecidas',
                techniques: [],
                inventoryMeta: 'Peso: 0.0 / 60 kg',
                inventory: [],
                checklist: [],
                diary: [],
                permissions: {
                    ...DEFAULT_PERMISSIONS,
                    allowEditSheet: newAllowEditSheet,
                },
            };

            setExpandedId(id);
            setStatusMessage(`Ficha "${trimmedName}" cadastrada com código único ${accountCode}.`);
            return [created, ...prev];
        });

        setNewName('');
        setNewHandle('');
        setNewDiscordId('');
        setNewLevel(1);
        setNewPlayerLevel(1);
    };

    const togglePermission = (sheetId: string, key: keyof PlayerSheetPermissions) => {
        onChangeSheets((prev) =>
            prev.map((s) =>
                s.id === sheetId
                    ? {
                          ...s,
                          permissions: {
                              ...s.permissions,
                              [key]: !s.permissions[key],
                          },
                      }
                    : s
            )
        );
    };

    const updateSheetField = <K extends keyof PlayerSheetRecord>(
        sheetId: string,
        field: K,
        value: PlayerSheetRecord[K]
    ) => {
        onChangeSheets((prev) =>
            prev.map((s) => (s.id === sheetId ? { ...s, [field]: value } : s))
        );
    };

    const updateAttribute = (sheetId: string, attrIndex: number, nextValue: number) => {
        onChangeSheets((prev) =>
            prev.map((s) => {
                if (s.id !== sheetId) return s;
                const nextAttrs = s.attributes.map((tuple, idx): [string, number, string] =>
                    idx === attrIndex
                        ? [tuple[0], Math.max(0, Math.min(20, nextValue)), tuple[2]]
                        : tuple
                );
                return { ...s, attributes: nextAttrs };
            })
        );
    };

    const updateVital = (
        sheetId: string,
        vitalKey: 'pdv' | 'energy' | 'folego',
        slot: 0 | 1,
        nextValue: number
    ) => {
        onChangeSheets((prev) =>
            prev.map((s) => {
                if (s.id !== sheetId) return s;
                const currentTuple = s.vitals[vitalKey];
                const safeVal = Math.max(0, nextValue);
                const updatedTuple: [number, number] =
                    slot === 0
                        ? [safeVal, currentTuple[1]]
                        : [currentTuple[0], Math.max(1, safeVal)];
                return {
                    ...s,
                    vitals: {
                        ...s.vitals,
                        [vitalKey]: updatedTuple,
                    },
                };
            })
        );
    };

    const handleDeleteSheet = (sheetId: string, sheetName: string) => {
        onChangeSheets((prev) => prev.filter((s) => s.id !== sheetId));
        setStatusMessage(`Ficha "${sheetName}" removida.`);
    };

    return (
        <div className="space-y-6">
            {/* Cabeçalho de governança do Mestre */}
            <div className="editorial-frame p-5 flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                    <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#C69C4D]">
                        <ShieldCheck
                            className="size-3.5 text-[#DC2626]"
                            aria-hidden="true"
                        />
                        <span>Configurações do Mestre · Governança & Travas RLS</span>
                    </div>
                    <h2 className="font-serif text-xl md:text-2xl text-[#ECEAE4]">
                        Cadastro de Fichas, Códigos Únicos e Liberação de Edição
                    </h2>
                    <p className="text-xs text-[#9CA3B4] leading-relaxed">
                        Cadastre fichas vinculadas ao Discord ID de cada jogador, controle o Nível
                        do Jogador e libere ou bloqueie a edição de cada seção. No Supabase, cada
                        login recebe um código alfanumérico único (
                        <span className="font-mono text-[#ECEAE4]">SOE-XXXX-XXXX</span>) registrado
                        permanentemente e todas as travas são validadas no servidor.
                    </p>
                </div>
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-xs border border-[#C69C4D]/40 bg-[#C69C4D]/10 text-[#C69C4D]">
                    <KeyRound
                        className="size-3.5"
                        aria-hidden="true"
                    />
                    <span>{sheets.length} ficha(s) cadastrada(s)</span>
                </div>
            </div>

            {statusMessage && (
                <div
                    role="status"
                    className="editorial-frame px-4 py-2.5 border-[#C69C4D]/50 text-xs text-[#ECEAE4] flex items-center justify-between gap-3"
                >
                    <span>{statusMessage}</span>
                    <button
                        type="button"
                        onClick={() => setStatusMessage(null)}
                        className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4] hover:text-[#ECEAE4]"
                    >
                        Fechar
                    </button>
                </div>
            )}

            {/* Formulário de Cadastro de Nova Ficha */}
            <form
                onSubmit={handleCreateSheet}
                className="editorial-frame p-5 space-y-4"
            >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#1E2434]">
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C69C4D] inline-flex items-center gap-2">
                        <Plus
                            className="size-3.5 text-[#DC2626]"
                            aria-hidden="true"
                        />
                        Cadastrar Nova Ficha para Jogador
                    </span>
                    <span className="font-mono text-[10px] text-[#7D879C]">
                        Código alfanumérico gerado automaticamente
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <label className="space-y-1 text-xs">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                            Nome do Personagem *
                        </span>
                        <input
                            type="text"
                            required
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="Ex.: Kim Min Jae"
                            className="w-full px-3 py-2 rounded-xs border border-[#263046] bg-chapter-black text-xs text-[#ECEAE4] focus:outline-none focus:border-[#C69C4D]"
                        />
                    </label>

                    <label className="space-y-1 text-xs">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                            Handle Discord
                        </span>
                        <input
                            type="text"
                            value={newHandle}
                            onChange={(e) => setNewHandle(e.target.value)}
                            placeholder="Ex.: srriuzaki"
                            className="w-full px-3 py-2 rounded-xs border border-[#263046] bg-chapter-black text-xs text-[#ECEAE4] focus:outline-none focus:border-[#C69C4D]"
                        />
                    </label>

                    <label className="space-y-1 text-xs">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                            Discord ID (pré-vínculo OAuth)
                        </span>
                        <input
                            type="text"
                            inputMode="numeric"
                            value={newDiscordId}
                            onChange={(e) => setNewDiscordId(e.target.value.replace(/[^\d]/g, ''))}
                            placeholder="ID numérico do Discord"
                            className="w-full px-3 py-2 rounded-xs border border-[#263046] bg-chapter-black font-mono text-xs text-[#ECEAE4] focus:outline-none focus:border-[#C69C4D]"
                        />
                    </label>

                    <label className="space-y-1 text-xs">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                            Trilha
                        </span>
                        <select
                            value={newTrack}
                            onChange={(e) => setNewTrack(e.target.value as 'hunter' | 'oni')}
                            className="w-full px-3 py-2 rounded-xs border border-[#263046] bg-chapter-black text-xs text-[#ECEAE4] focus:outline-none focus:border-[#C69C4D]"
                        >
                            <option value="hunter">Caçador (PDR)</option>
                            <option value="oni">Oni (PDK)</option>
                        </select>
                    </label>

                    <div className="grid grid-cols-2 gap-2">
                        <label className="space-y-1 text-xs">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                Nv. Ficha
                            </span>
                            <input
                                type="number"
                                min={1}
                                max={20}
                                value={newLevel}
                                onChange={(e) => setNewLevel(Number(e.target.value) || 1)}
                                className="w-full px-3 py-2 rounded-xs border border-[#263046] bg-chapter-black font-mono text-xs text-[#ECEAE4]"
                            />
                        </label>
                        <label className="space-y-1 text-xs">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                Nv. Jogador
                            </span>
                            <input
                                type="number"
                                min={1}
                                max={99}
                                value={newPlayerLevel}
                                onChange={(e) => setNewPlayerLevel(Number(e.target.value) || 1)}
                                className="w-full px-3 py-2 rounded-xs border border-[#263046] bg-chapter-black font-mono text-xs text-[#ECEAE4]"
                            />
                        </label>
                    </div>

                    <label className="space-y-1 text-xs">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                            Retrato 9:16
                        </span>
                        <select
                            value={newPortrait}
                            onChange={(e) => setNewPortrait(e.target.value)}
                            className="w-full px-3 py-2 rounded-xs border border-[#263046] bg-chapter-black text-xs text-[#ECEAE4]"
                        >
                            {PORTRAIT_OPTIONS.map((opt) => (
                                <option
                                    key={opt.value}
                                    value={opt.value}
                                >
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="space-y-1 text-xs">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                            Arma Equipada (Nome)
                        </span>
                        <input
                            type="text"
                            value={newWeaponName}
                            onChange={(e) => setNewWeaponName(e.target.value)}
                            placeholder="Nome da arma"
                            className="w-full px-3 py-2 rounded-xs border border-[#263046] bg-chapter-black text-xs text-[#ECEAE4]"
                        />
                    </label>

                    <label className="space-y-1 text-xs">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                            Ícone 2D da Arma
                        </span>
                        <select
                            value={newWeaponIcon}
                            onChange={(e) => setNewWeaponIcon(e.target.value)}
                            className="w-full px-3 py-2 rounded-xs border border-[#263046] bg-chapter-black text-xs text-[#ECEAE4]"
                        >
                            {WEAPON_ICON_OPTIONS.map((opt) => (
                                <option
                                    key={opt.value}
                                    value={opt.value}
                                >
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="space-y-1 text-xs">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                            Ícone 2D Respiração / Kekkijutsu
                        </span>
                        <select
                            value={newBreathingIcon}
                            onChange={(e) => setNewBreathingIcon(e.target.value)}
                            className="w-full px-3 py-2 rounded-xs border border-[#263046] bg-chapter-black text-xs text-[#ECEAE4]"
                        >
                            {BREATHING_ICON_OPTIONS.map((opt) => (
                                <option
                                    key={opt.value}
                                    value={opt.value}
                                >
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1E2434]">
                    <label className="inline-flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer">
                        <input
                            type="checkbox"
                            checked={newAllowEditSheet}
                            onChange={(e) => setNewAllowEditSheet(e.target.checked)}
                            className="accent-[#DC2626]"
                        />
                        <span>Já nascer com Edição Geral da Ficha liberada para o jogador</span>
                    </label>

                    <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xs bg-[#DC2626] hover:bg-[#B91C1C] text-white font-mono text-[11px] uppercase tracking-wider transition-colors"
                    >
                        <Plus
                            className="size-3.5"
                            aria-hidden="true"
                        />
                        Cadastrar Ficha
                    </button>
                </div>
            </form>

            {/* Lista de Fichas e Travas de Edição */}
            <div className="space-y-4">
                {sheets.map((sheet) => {
                    const isExpanded = expandedId === sheet.id;
                    const isOni = sheet.track === 'oni';

                    return (
                        <article
                            key={sheet.id}
                            className="editorial-frame p-5 space-y-4"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1E2434]">
                                <div className="flex items-center gap-3 min-w-0">
                                    <img
                                        src={sheet.portrait}
                                        alt={sheet.name}
                                        className="w-10 h-14 object-cover rounded-xs border border-[#263046] shrink-0"
                                    />
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="font-serif text-lg text-[#ECEAE4] truncate">
                                                {sheet.name}
                                            </h3>
                                            <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-xs bg-chapter-black border border-[#263046] text-[#C69C4D]">
                                                {isOni ? 'Oni' : 'Caçador'} · Nv.{sheet.level}
                                            </span>
                                            <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-xs bg-chapter-black border border-[#263046] text-[#CBD5E1]">
                                                Jogador Nv.{sheet.playerLevel}
                                            </span>
                                        </div>
                                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#9CA3B4]">
                                            <span>
                                                @{sheet.assignedDiscordHandle || 'sem-handle'}
                                            </span>
                                            <span>·</span>
                                            <button
                                                type="button"
                                                onClick={() => handleCopyCode(sheet.accountCode)}
                                                className="inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-xs border border-[#C69C4D]/40 bg-[#C69C4D]/10 text-[#C69C4D] hover:bg-[#C69C4D]/20"
                                                title="Copiar código alfanumérico único"
                                            >
                                                <span>{sheet.accountCode}</span>
                                                {copiedCode === sheet.accountCode ? (
                                                    <Check
                                                        className="size-3"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <Copy
                                                        className="size-3"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </button>
                                            {sheet.assignedDiscordId && (
                                                <span className="font-mono text-[10px] text-[#7D879C]">
                                                    ID: {sheet.assignedDiscordId}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    {onOpenSheetPreview && (
                                        <button
                                            type="button"
                                            onClick={() => onOpenSheetPreview(sheet.id)}
                                            className="px-3 py-1.5 rounded-xs border border-[#263046] bg-chapter-black hover:border-[#C69C4D] font-mono text-[10px] uppercase tracking-wider text-[#ECEAE4]"
                                        >
                                            Ver Ficha
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setExpandedId((prev) =>
                                                prev === sheet.id ? null : sheet.id
                                            )
                                        }
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border border-[#263046] bg-[#141A26] hover:border-[#C69C4D] font-mono text-[10px] uppercase tracking-wider text-[#ECEAE4]"
                                    >
                                        <SlidersHorizontal
                                            className="size-3"
                                            aria-hidden="true"
                                        />
                                        {isExpanded ? 'Ocultar Edição' : 'Editar Dados'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDeleteSheet(sheet.id, sheet.name)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xs border border-[#7F1D1D]/60 bg-[#7F1D1D]/15 hover:bg-[#7F1D1D]/35 font-mono text-[10px] uppercase tracking-wider text-[#FCA5A5]"
                                        aria-label={`Remover ficha ${sheet.name}`}
                                    >
                                        <Trash2
                                            className="size-3"
                                            aria-hidden="true"
                                        />
                                    </button>
                                </div>
                            </div>

                            {/* Grid de Permissões de Edição */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                                {PERMISSION_TOGGLES.map((perm) => {
                                    const enabled = sheet.permissions[perm.key];
                                    return (
                                        <button
                                            key={perm.key}
                                            type="button"
                                            role="switch"
                                            aria-checked={enabled}
                                            onClick={() => togglePermission(sheet.id, perm.key)}
                                            className={`text-left p-3 rounded-xs border transition-colors ${
                                                enabled
                                                    ? 'border-[#10B981]/50 bg-[#064E3B]/20 text-[#ECEAE4]'
                                                    : 'border-[#263046] bg-chapter-black/70 text-[#9CA3B4] hover:border-[#C69C4D]/50'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-mono text-[10px] uppercase tracking-wider font-semibold">
                                                    {perm.label}
                                                </span>
                                                {enabled ? (
                                                    <Unlock
                                                        className="size-3.5 text-[#34D399] shrink-0"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <Lock
                                                        className="size-3.5 text-[#F87171] shrink-0"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </div>
                                            <p className="mt-1 text-[11px] text-[#9CA3B4] leading-snug">
                                                {enabled ? 'Liberado' : 'Bloqueado'} · {perm.hint}
                                            </p>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Editor Detalhado do Mestre */}
                            {isExpanded && (
                                <div className="pt-3 border-t border-[#1E2434] space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                        <label className="space-y-1 text-xs">
                                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                                Nível da Ficha
                                            </span>
                                            <input
                                                type="number"
                                                min={1}
                                                max={20}
                                                value={sheet.level}
                                                onChange={(e) =>
                                                    updateSheetField(
                                                        sheet.id,
                                                        'level',
                                                        Math.max(
                                                            1,
                                                            Math.min(
                                                                20,
                                                                Number(e.target.value) || 1
                                                            )
                                                        )
                                                    )
                                                }
                                                className="w-full px-2.5 py-1.5 rounded-xs border border-[#263046] bg-chapter-black font-mono text-xs text-[#ECEAE4]"
                                            />
                                        </label>

                                        <label className="space-y-1 text-xs">
                                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                                Nível do Jogador
                                            </span>
                                            <input
                                                type="number"
                                                min={1}
                                                max={99}
                                                value={sheet.playerLevel}
                                                onChange={(e) =>
                                                    updateSheetField(
                                                        sheet.id,
                                                        'playerLevel',
                                                        Math.max(1, Number(e.target.value) || 1)
                                                    )
                                                }
                                                className="w-full px-2.5 py-1.5 rounded-xs border border-[#263046] bg-chapter-black font-mono text-xs text-[#ECEAE4]"
                                            />
                                        </label>

                                        <label className="space-y-1 text-xs">
                                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                                Handle Discord
                                            </span>
                                            <input
                                                type="text"
                                                value={sheet.assignedDiscordHandle}
                                                onChange={(e) =>
                                                    updateSheetField(
                                                        sheet.id,
                                                        'assignedDiscordHandle',
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-2.5 py-1.5 rounded-xs border border-[#263046] bg-chapter-black text-xs text-[#ECEAE4]"
                                            />
                                        </label>

                                        <label className="space-y-1 text-xs">
                                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                                Discord ID
                                            </span>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                value={sheet.assignedDiscordId}
                                                onChange={(e) =>
                                                    updateSheetField(
                                                        sheet.id,
                                                        'assignedDiscordId',
                                                        e.target.value.replace(/[^\d]/g, '')
                                                    )
                                                }
                                                className="w-full px-2.5 py-1.5 rounded-xs border border-[#263046] bg-chapter-black font-mono text-xs text-[#ECEAE4]"
                                            />
                                        </label>
                                    </div>

                                    {/* Recursos (PDV / PDR-PDK / Fôlego) */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        {(
                                            [
                                                ['pdv', 'PDV'],
                                                ['energy', isOni ? 'PDK' : 'PDR'],
                                                ['folego', 'Fôlego'],
                                            ] as const
                                        ).map(([key, label]) => (
                                            <div
                                                key={key}
                                                className="p-2.5 rounded-xs border border-[#1E2434] bg-chapter-black/60 space-y-1.5"
                                            >
                                                <span className="font-mono text-[10px] uppercase tracking-wider text-[#C69C4D]">
                                                    {label} (Atual / Máx)
                                                </span>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        value={sheet.vitals[key][0]}
                                                        onChange={(e) =>
                                                            updateVital(
                                                                sheet.id,
                                                                key,
                                                                0,
                                                                Number(e.target.value) || 0
                                                            )
                                                        }
                                                        className="w-full px-2 py-1 rounded-xs border border-[#263046] bg-[#0B0E15] font-mono text-xs text-[#ECEAE4]"
                                                    />
                                                    <input
                                                        type="number"
                                                        min={1}
                                                        value={sheet.vitals[key][1]}
                                                        onChange={(e) =>
                                                            updateVital(
                                                                sheet.id,
                                                                key,
                                                                1,
                                                                Number(e.target.value) || 1
                                                            )
                                                        }
                                                        className="w-full px-2 py-1 rounded-xs border border-[#263046] bg-[#0B0E15] font-mono text-xs text-[#ECEAE4]"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* 7 Atributos */}
                                    <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
                                        {sheet.attributes.map(([attrName, attrVal], idx) => (
                                            <label
                                                key={attrName}
                                                className="p-2 rounded-xs border border-[#1E2434] bg-chapter-black/60 text-center space-y-1"
                                            >
                                                <span className="block font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                                    {attrName}
                                                </span>
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={20}
                                                    value={attrVal}
                                                    onChange={(e) =>
                                                        updateAttribute(
                                                            sheet.id,
                                                            idx,
                                                            Number(e.target.value) || 0
                                                        )
                                                    }
                                                    className="w-full text-center px-1 py-1 rounded-xs border border-[#263046] bg-[#0B0E15] font-mono text-sm font-semibold text-[#ECEAE4]"
                                                />
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </article>
                    );
                })}
            </div>
        </div>
    );
}
