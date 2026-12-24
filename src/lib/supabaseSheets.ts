import { supabase } from './supabaseClient';
import {
    DEFAULT_PERMISSIONS,
    type PlayerChecklistItem,
    type PlayerDiaryEntry,
    type PlayerInventoryItem,
    type PlayerSheetRecord,
    type PlayerTechnique,
} from '../utils/playerSheetsStore';
interface SheetDataJson {
    meta?: Array<[string, string]>;
    vitals?: {
        pdv?: [number, number];
        energy?: [number, number];
        folego?: [number, number];
    };
    attributes?: Array<[string, number, string]>;
    weapon?: {
        icon?: string;
        name?: string;
        description?: string;
    };
    breathingIcon?: string;
    techHeading?: string;
    inventoryMeta?: string;
    playerLevel?: number;
}
interface RemoteSheetRow {
    id: string;
    owner_id: string | null;
    assigned_discord_id: string | null;
    assigned_discord_handle: string;
    faction_track: 'hunter' | 'oni';
    name: string;
    level: number;
    badge: string;
    kicker: string;
    hanja: string;
    quote: string;
    portrait_url: string;
    sheet_data: SheetDataJson | null;
    custom_techniques: PlayerTechnique[] | null;
    inventory: PlayerInventoryItem[] | null;
    diary_entries: PlayerDiaryEntry[] | null;
    checklist: PlayerChecklistItem[] | null;
    allow_player_edit_sheet: boolean;
    allow_player_edit_techniques: boolean;
    allow_player_edit_inventory: boolean;
    allow_player_edit_diary: boolean;
    profiles?: {
        account_code?: string;
        player_level?: number;
        discord_handle?: string;
    } | null;
}
const DEFAULT_ATTRS: Array<[string, number, string]> = [
    ['VIT', 2, '#dc2626'],
    ['FOR', 2, '#f59e0b'],
    ['DEX', 2, '#3b82f6'],
    ['INT', 2, '#eab308'],
    ['SAB', 2, '#94a3b8'],
    ['CAR', 2, '#a855f7'],
    ['FDV', 2, '#14b8a6'],
];
function sanitizeMediaUrl(url: string | undefined, fallback: string): string {
    if (!url) return fallback;
    const trimmed = url.trim();
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'https:') return parsed.toString();
    } catch {
        // URL inválida cai no fallback seguro
    }
    return fallback;
}

function rowToRecord(row: RemoteSheetRow): PlayerSheetRecord {
    const data = row.sheet_data ?? {};
    const isOni = row.faction_track === 'oni';
    const profileCode = row.profiles?.account_code;
    const profileLevel = row.profiles?.player_level;
    return {
        id: row.id,
        accountCode: profileCode || 'AGUARDANDO 1º LOGIN',
        assignedDiscordId: row.assigned_discord_id ?? '',
        assignedDiscordHandle:
            row.assigned_discord_handle || row.profiles?.discord_handle || 'jogador',
        track: row.faction_track,
        name: row.name,
        level: row.level,
        playerLevel: profileLevel ?? data.playerLevel ?? 1,
        badge: row.badge || (isOni ? 'Oni' : 'Caçador'),
        kicker: row.kicker || (isOni ? 'Linhagem Sombria' : 'Corporação de Exterminadores'),
        hanja: row.hanja || (isOni ? '鬼' : '劍'),
        quote: row.quote || '',
        portrait: sanitizeMediaUrl(row.portrait_url, '/banners/origens/org-11.webp'),
        meta: Array.isArray(data.meta) ? data.meta : [],
        vitals: {
            pdv: data.vitals?.pdv ?? [20, 20],
            energy: data.vitals?.energy ?? [10, 10],
            folego: data.vitals?.folego ?? [4, 4],
        },
        attributes:
            Array.isArray(data.attributes) && data.attributes.length === 7
                ? data.attributes
                : DEFAULT_ATTRS,
        weapon: {
            icon: sanitizeMediaUrl(data.weapon?.icon, '/icons/weapons/orochimaru-jakkojin.webp'),
            name: data.weapon?.name || 'Arma Principal',
            description: data.weapon?.description || '',
        },
        breathingIcon: sanitizeMediaUrl(
            data.breathingIcon,
            isOni ? '/icons/breathing/resp-sangue.webp' : '/icons/breathing/resp-chamas.webp'
        ),
        techHeading:
            data.techHeading ||
            (isOni ? 'Kekkijutsus & Evolução Oni · PDK' : 'Respirações & Formas Conhecidas'),
        techniques: Array.isArray(row.custom_techniques) ? row.custom_techniques : [],
        inventoryMeta: data.inventoryMeta || 'Peso: 0.0 / 60 kg',
        inventory: Array.isArray(row.inventory) ? row.inventory : [],
        checklist: Array.isArray(row.checklist) ? row.checklist : [],
        diary: Array.isArray(row.diary_entries) ? row.diary_entries : [],
        permissions: {
            allowEditSheet: row.allow_player_edit_sheet ?? DEFAULT_PERMISSIONS.allowEditSheet,
            allowEditTechniques:
                row.allow_player_edit_techniques ?? DEFAULT_PERMISSIONS.allowEditTechniques,
            allowEditInventory:
                row.allow_player_edit_inventory ?? DEFAULT_PERMISSIONS.allowEditInventory,
            allowEditDiary: row.allow_player_edit_diary ?? DEFAULT_PERMISSIONS.allowEditDiary,
        },
    };
}
function recordToPayload(record: PlayerSheetRecord) {
    return {
        assigned_discord_id: record.assignedDiscordId.trim() || null,
        assigned_discord_handle: record.assignedDiscordHandle.trim(),
        faction_track: record.track,
        name: record.name,
        level: record.level,
        badge: record.badge,
        kicker: record.kicker,
        hanja: record.hanja,
        quote: record.quote,
        portrait_url: record.portrait,
        sheet_data: {
            meta: record.meta,
            vitals: record.vitals,
            attributes: record.attributes,
            weapon: record.weapon,
            breathingIcon: record.breathingIcon,
            techHeading: record.techHeading,
            inventoryMeta: record.inventoryMeta,
            playerLevel: record.playerLevel,
        },
        custom_techniques: record.techniques,
        inventory: record.inventory,
        diary_entries: record.diary,
        checklist: record.checklist,
        allow_player_edit_sheet: record.permissions.allowEditSheet,
        allow_player_edit_techniques: record.permissions.allowEditTechniques,
        allow_player_edit_inventory: record.permissions.allowEditInventory,
        allow_player_edit_diary: record.permissions.allowEditDiary,
    };
}
export async function fetchRemoteSheets(): Promise<{
    sheets: PlayerSheetRecord[];
    error: string | null;
}> {
    if (!supabase)
        return {
            sheets: [],
            error: 'Supabase não configurado',
        };
    const { data, error } = await supabase
        .from('player_sheets')
        .select(
            'id, owner_id, assigned_discord_id, assigned_discord_handle, faction_track, name, level, badge, kicker, hanja, quote, portrait_url, sheet_data, custom_techniques, inventory, diary_entries, checklist, allow_player_edit_sheet, allow_player_edit_techniques, allow_player_edit_inventory, allow_player_edit_diary, profiles:owner_id(account_code, player_level, discord_handle)'
        )
        .order('created_at', {
            ascending: false,
        });
    if (error)
        return {
            sheets: [],
            error: error.message,
        };
    return {
        sheets: ((data ?? []) as unknown as RemoteSheetRow[]).map(rowToRecord),
        error: null,
    };
}
export async function upsertRemoteSheet(
    record: PlayerSheetRecord,
    isNew: boolean
): Promise<{
    sheet: PlayerSheetRecord | null;
    error: string | null;
}> {
    if (!supabase)
        return {
            sheet: null,
            error: 'Supabase não configurado',
        };
    const payload = recordToPayload(record);
    if (isNew) {
        const { data, error } = await supabase
            .from('player_sheets')
            .insert(payload)
            .select(
                'id, owner_id, assigned_discord_id, assigned_discord_handle, faction_track, name, level, badge, kicker, hanja, quote, portrait_url, sheet_data, custom_techniques, inventory, diary_entries, checklist, allow_player_edit_sheet, allow_player_edit_techniques, allow_player_edit_inventory, allow_player_edit_diary, profiles:owner_id(account_code, player_level, discord_handle)'
            )
            .single();
        if (error)
            return {
                sheet: null,
                error: error.message,
            };
        return {
            sheet: rowToRecord(data as unknown as RemoteSheetRow),
            error: null,
        };
    }
    const { data, error } = await supabase
        .from('player_sheets')
        .update(payload)
        .eq('id', record.id)
        .select(
            'id, owner_id, assigned_discord_id, assigned_discord_handle, faction_track, name, level, badge, kicker, hanja, quote, portrait_url, sheet_data, custom_techniques, inventory, diary_entries, checklist, allow_player_edit_sheet, allow_player_edit_techniques, allow_player_edit_inventory, allow_player_edit_diary, profiles:owner_id(account_code, player_level, discord_handle)'
        )
        .single();
    if (error)
        return {
            sheet: null,
            error: error.message,
        };
    return {
        sheet: rowToRecord(data as unknown as RemoteSheetRow),
        error: null,
    };
}
export async function deleteRemoteSheet(sheetId: string): Promise<{
    error: string | null;
}> {
    if (!supabase)
        return {
            error: 'Supabase não configurado',
        };
    const { error } = await supabase.from('player_sheets').delete().eq('id', sheetId);
    return {
        error: error ? error.message : null,
    };
}
