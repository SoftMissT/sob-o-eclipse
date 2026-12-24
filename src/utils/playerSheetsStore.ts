import { loadFromStorage, saveToStorage } from './contentStore';

export interface PlayerTechnique {
    meta: string;
    name: string;
    description: string;
}

export interface PlayerInventoryItem {
    name: string;
    category: 'Armas' | 'Equipamentos' | 'Consumíveis' | 'Materiais';
    qty: number;
    weight: string;
    note: string;
}

export interface PlayerDiaryEntry {
    id: string;
    date: string;
    title: string;
    body: string;
}

export interface PlayerChecklistItem {
    id: string;
    text: string;
    done: boolean;
}

export interface PlayerSheetPermissions {
    allowEditSheet: boolean;
    allowEditTechniques: boolean;
    allowEditInventory: boolean;
    allowEditDiary: boolean;
}

export interface PlayerSheetRecord {
    id: string;
    accountCode: string;
    assignedDiscordId: string;
    assignedDiscordHandle: string;
    track: 'hunter' | 'oni';
    name: string;
    level: number;
    playerLevel: number;
    badge: string;
    kicker: string;
    hanja: string;
    quote: string;
    portrait: string;
    meta: Array<[string, string]>;
    vitals: {
        pdv: [number, number];
        energy: [number, number];
        folego: [number, number];
    };
    attributes: Array<[string, number, string]>;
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
    permissions: PlayerSheetPermissions;
}

export const PLAYER_SHEETS_STORAGE_KEY = 'soe_player_sheets_v1';

const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Gera um código alfanumérico único (SOE-XXXX-XXXX) sem caracteres ambíguos (0/O/1/I/L).
 * Em produção, a unicidade permanente é garantida no Postgres via account_code_registry + UNIQUE.
 */
export function generateUniqueLocalAccountCode(existingCodes: Iterable<string>): string {
    const used = new Set(existingCodes);
    const bytes = new Uint8Array(8);

    for (let attempt = 0; attempt < 64; attempt += 1) {
        if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
            crypto.getRandomValues(bytes);
        } else {
            for (let i = 0; i < 8; i += 1) {
                bytes[i] = Math.floor(Math.random() * 256);
            }
        }
        let part1 = '';
        let part2 = '';
        for (let i = 0; i < 4; i += 1) {
            part1 += CODE_ALPHABET[bytes[i] % 32];
            part2 += CODE_ALPHABET[bytes[i + 4] % 32];
        }
        const candidate = `SOE-${part1}-${part2}`;
        if (!used.has(candidate)) {
            return candidate;
        }
    }
    return `SOE-${Date.now().toString(36).toUpperCase().slice(-8)}`;
}

export const DEFAULT_PERMISSIONS: PlayerSheetPermissions = {
    allowEditSheet: false,
    allowEditTechniques: true,
    allowEditInventory: true,
    allowEditDiary: true,
};

export const WEAPON_ICON_OPTIONS = [
    { label: 'Orochimaru Jakkojin', value: '/icons/weapons/orochimaru-jakkojin.webp' },
    { label: 'Weal and Woe', value: '/icons/weapons/weal-and-woe.webp' },
] as const;

export const BREATHING_ICON_OPTIONS = [
    { label: 'Respiração das Chamas', value: '/icons/breathing/resp-chamas.webp' },
    { label: 'Kekkijutsu · Sangue', value: '/icons/breathing/resp-sangue.webp' },
] as const;

export const PORTRAIT_OPTIONS = [
    { label: 'Samurai (Caçador)', value: '/banners/origens/org-11.webp' },
    { label: 'Exterminador Padrão', value: '/banners/classes/cls-01.webp' },
    { label: 'Oni · Titan', value: '/banners/oni-classes/oni-cls-09.webp' },
    { label: 'Oni · Vampiro de Linhagem', value: '/banners/oni-origens/oni-org-20.webp' },
] as const;

export const INITIAL_PLAYER_SHEETS: PlayerSheetRecord[] = [
    {
        id: 'jong-un',
        accountCode: 'SOE-7K9M-2X4P',
        assignedDiscordId: '',
        assignedDiscordHandle: 'jogador-demo',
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
        permissions: { ...DEFAULT_PERMISSIONS },
    },
    {
        id: 'kurogane',
        accountCode: 'SOE-7K9M-2X4P',
        assignedDiscordId: '',
        assignedDiscordHandle: 'jogador-demo',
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
        permissions: { ...DEFAULT_PERMISSIONS },
    },
];

export function loadPlayerSheets(): PlayerSheetRecord[] {
    const raw = loadFromStorage<Partial<PlayerSheetRecord>[]>(
        PLAYER_SHEETS_STORAGE_KEY,
        INITIAL_PLAYER_SHEETS
    );
    const seenCodes = new Set<string>();
    return raw.map((item, idx) => {
        const fallback = INITIAL_PLAYER_SHEETS[idx] ?? INITIAL_PLAYER_SHEETS[0];
        const accountCode =
            typeof item.accountCode === 'string' && item.accountCode.trim().length > 0
                ? item.accountCode.trim()
                : generateUniqueLocalAccountCode(seenCodes);
        seenCodes.add(accountCode);
        return {
            ...fallback,
            ...item,
            accountCode,
            assignedDiscordId: item.assignedDiscordId ?? '',
            assignedDiscordHandle: item.assignedDiscordHandle ?? 'jogador-demo',
            permissions: {
                ...DEFAULT_PERMISSIONS,
                ...(item.permissions ?? {}),
            },
        } as PlayerSheetRecord;
    });
}

export function savePlayerSheets(sheets: PlayerSheetRecord[]): void {
    saveToStorage(PLAYER_SHEETS_STORAGE_KEY, sheets);
}
