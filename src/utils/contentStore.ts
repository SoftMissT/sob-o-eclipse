import { BREATHINGS_DATA } from '../data/breathings';
import { MANEUVERS_DATA } from '../data/maneuvers';
import { ONI_ORIGINS_DATA, ONI_SPECIALIZATIONS_DATA } from '../data/oniCatalog';
import { ORIGINS_DATA } from '../data/origins';
import { SPECIALIZATIONS_DATA } from '../data/specializations';
import { WEAPONS_AND_GEAR_DATA } from '../data/weaponsAndGear';
import type {
    BreathingStyle,
    CharacterSheet,
    ContentPackV1,
    ManeuverRule,
    ModuleId,
    ModuleReleaseConfig,
    OriginRule,
    SpecializationRule,
    UnlockedModuleContent,
    WeaponExample,
    WeaponPropertyRule,
} from '../types/system';

export const STORAGE_KEYS = {
    characters: 'soe_characters_v1',
    contentPack: 'soe_content_pack_v1',
    gmPreviewOverrides: 'soe_gm_preview_overrides_v1',
} as const;

export interface MergedSystemCatalog {
    origins: OriginRule[];
    specializations: SpecializationRule[];
    breathings: BreathingStyle[];
    maneuvers: ManeuverRule[];
    weaponProperties: WeaponPropertyRule[];
    nichirinColors: typeof WEAPONS_AND_GEAR_DATA.nichirinColors;
    basicArsenal: WeaponExample[];
    unlockedModuleContent: Partial<Record<ModuleId, UnlockedModuleContent>>;
    activePackMeta: { packName: string; version: string } | null;
}

function mergeById<T extends { id: string }>(base: T[], incoming?: T[]): T[] {
    if (!incoming || incoming.length === 0) return base;
    const map = new Map<string, T>();
    for (const item of base) {
        map.set(item.id, item);
    }
    for (const item of incoming) {
        if (item && typeof item.id === 'string') {
            const prev = map.get(item.id);
            map.set(item.id, prev ? { ...prev, ...item } : item);
        }
    }
    return Array.from(map.values());
}

const BASE_ORIGINS: OriginRule[] = [...ORIGINS_DATA, ...ONI_ORIGINS_DATA];
const BASE_SPECIALIZATIONS: SpecializationRule[] = [
    ...SPECIALIZATIONS_DATA,
    ...ONI_SPECIALIZATIONS_DATA,
];

export function buildMergedCatalog(pack: ContentPackV1 | null): MergedSystemCatalog {
    if (!pack) {
        return {
            origins: BASE_ORIGINS,
            specializations: BASE_SPECIALIZATIONS,
            breathings: BREATHINGS_DATA,
            maneuvers: MANEUVERS_DATA.maneuvers,
            weaponProperties: WEAPONS_AND_GEAR_DATA.properties,
            nichirinColors: WEAPONS_AND_GEAR_DATA.nichirinColors,
            basicArsenal: WEAPONS_AND_GEAR_DATA.basicArsenal,
            unlockedModuleContent: {},
            activePackMeta: null,
        };
    }

    return {
        origins: mergeById(BASE_ORIGINS, pack.origins).map((origin) => ({
            ...origin,
            awaitingFullPack: origin.abilities.length > 0 ? false : origin.awaitingFullPack,
        })),
        specializations: mergeById(BASE_SPECIALIZATIONS, pack.specializations).map((spec) => ({
            ...spec,
            awaitingFullPack: spec.ranks.some((r) => !r.awaitingFullPack)
                ? spec.ranks.some((r) => r.awaitingFullPack)
                : spec.awaitingFullPack,
        })),
        breathings: mergeById(BREATHINGS_DATA, pack.breathings).map((breath) => ({
            ...breath,
            awaitingFullPack: breath.forms.length > 0 ? false : breath.awaitingFullPack,
        })),
        maneuvers: mergeById(MANEUVERS_DATA.maneuvers, pack.maneuvers),
        weaponProperties: mergeById(WEAPONS_AND_GEAR_DATA.properties, pack.weaponProperties),
        nichirinColors: WEAPONS_AND_GEAR_DATA.nichirinColors,
        basicArsenal: mergeById(WEAPONS_AND_GEAR_DATA.basicArsenal, pack.basicArsenal),
        unlockedModuleContent: pack.unlockedModuleContent ?? {},
        activePackMeta: {
            packName: pack.packName,
            version: pack.version,
        },
    };
}

export function applyGmPreviewOverrides(
    baseModules: ModuleReleaseConfig[],
    overrides: Partial<Record<ModuleId, boolean>> | null
): ModuleReleaseConfig[] {
    if (!overrides) return baseModules;
    return baseModules.map((mod) => {
        const override = overrides[mod.id];
        if (typeof override !== 'boolean') return mod;
        return {
            ...mod,
            released: override,
        };
    });
}

export function loadFromStorage<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return fallback;
        return JSON.parse(raw) as T;
    } catch {
        return fallback;
    }
}

export function saveToStorage<T>(key: string, value: T): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Ignore storage quota errors silently
    }
}

export function removeFromStorage(key: string): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
        window.localStorage.removeItem(key);
    } catch {
        // Ignore storage errors
    }
}

export function loadSavedCharacters(): CharacterSheet[] {
    const parsed = loadFromStorage<unknown>(STORAGE_KEYS.characters, []);
    return Array.isArray(parsed) ? (parsed as CharacterSheet[]) : [];
}

export function saveSavedCharacters(list: CharacterSheet[]): void {
    saveToStorage(STORAGE_KEYS.characters, list);
}
