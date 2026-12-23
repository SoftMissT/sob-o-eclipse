export type DiceSoNiceMaterial = 'metal' | 'plastic' | 'wood' | 'glass' | 'stone' | 'chrome';
export type DiceSoNiceTexture =
    'none' | 'marble' | 'fire' | 'ice' | 'swirl' | 'stars' | 'bronze' | 'eclipse';

export interface DiceSoNiceAppearance {
    labelColor: string;
    diceColor: string;
    outlineColor: string;
    edgeColor: string;
    texture: string;
    material: DiceSoNiceMaterial | string;
    font: string;
    colorset: string;
    system: string;
}

export interface DiceSoNiceSfxRule {
    diceType: string;
    onResult: string[];
    specialEffect: string;
    options?: {
        isGlobal?: boolean;
        muteSound?: boolean;
    };
}

export interface DiceSoNiceProfile {
    name: string;
    appearance: {
        global: DiceSoNiceAppearance;
        [dieType: string]: DiceSoNiceAppearance | undefined;
    };
    sfxList: DiceSoNiceSfxRule[];
    settings: Record<string, unknown>;
}

export interface ParsedDiceTerm {
    count: number;
    sides: number;
}

export interface ParsedDiceFormula {
    terms: ParsedDiceTerm[];
    modifier: number;
    normalized: string;
}

export type DiceRollMode = 'normal' | 'adv' | 'dis';

export interface RolledDieResult {
    sides: number;
    value: number;
    dropped?: boolean;
}

export interface DiceRollResult {
    formula: string;
    mode: DiceRollMode;
    dice: RolledDieResult[];
    modifier: number;
    total: number;
    isCrit20: boolean;
    isFumble1: boolean;
    label?: string;
}

export const DICE_SO_NICE_STORAGE_KEY = 'soe_dice_appearance_v1';

export const DEFAULT_DICE_SO_NICE_PROFILE: DiceSoNiceProfile = {
    name: 'Sob o Eclipse · Rubro & Ouro',
    appearance: {
        global: {
            labelColor: '#FFD27A',
            diceColor: '#B1121A',
            outlineColor: '#5A0A0A',
            edgeColor: '#FFF2C2',
            texture: 'marble',
            material: 'metal',
            font: 'Cinzel',
            colorset: 'custom',
            system: 'standard',
        },
    },
    sfxList: [
        {
            diceType: 'd20',
            onResult: ['20'],
            specialEffect: 'PlaySoundEpicWin',
            options: { isGlobal: false, muteSound: false },
        },
    ],
    settings: {
        enabled: true,
        hideAfterRoll: true,
        timeBeforeHide: '2000',
        scale: 75,
        soundsSurface: 'felt',
        immersiveDarkness: true,
    },
};

function asHex(value: unknown, fallback: string): string {
    if (typeof value === 'string' && /^#[0-9a-f]{3,8}$/i.test(value.trim())) {
        return value.trim();
    }
    return fallback;
}

function normalizeAppearanceBlock(
    raw: Record<string, unknown>,
    fallback: DiceSoNiceAppearance
): DiceSoNiceAppearance {
    return {
        labelColor: asHex(raw.labelColor ?? raw.foreground, fallback.labelColor),
        diceColor: asHex(raw.diceColor ?? raw.background, fallback.diceColor),
        outlineColor: asHex(raw.outlineColor ?? raw.outline, fallback.outlineColor),
        edgeColor: asHex(raw.edgeColor ?? raw.edge, fallback.edgeColor),
        texture:
            typeof raw.texture === 'string' && raw.texture.trim()
                ? raw.texture.trim()
                : fallback.texture,
        material:
            typeof raw.material === 'string' && raw.material.trim()
                ? raw.material.trim()
                : fallback.material,
        font: typeof raw.font === 'string' && raw.font.trim() ? raw.font.trim() : fallback.font,
        colorset:
            typeof raw.colorset === 'string' && raw.colorset.trim()
                ? raw.colorset.trim()
                : 'custom',
        system:
            typeof raw.system === 'string' && raw.system.trim() ? raw.system.trim() : 'standard',
    };
}

/**
 * Faz o parse de um JSON exportado do módulo Dice So Nice! (Foundry VTT),
 * aceitando tanto o formato completo (`appearance.global` com `labelColor`/`diceColor`)
 * quanto objetos colorset da API (`foreground`/`background`/`outline`/`edge`).
 */
export function parseDiceSoNiceJson(
    rawInput: unknown,
    profileName = 'Preset Importado (Dice So Nice)'
): { ok: true; profile: DiceSoNiceProfile } | { ok: false; error: string } {
    if (!rawInput || typeof rawInput !== 'object') {
        return { ok: false, error: 'O JSON do Dice So Nice precisa ser um objeto válido.' };
    }

    const data = rawInput as Record<string, unknown>;
    const baseGlobal = DEFAULT_DICE_SO_NICE_PROFILE.appearance.global;

    // Formato 1: Export oficial do Foundry ("Profiles & Data" -> Export JSON)
    if (data.appearance && typeof data.appearance === 'object') {
        const app = data.appearance as Record<string, unknown>;
        const rawGlobal =
            app.global && typeof app.global === 'object'
                ? (app.global as Record<string, unknown>)
                : {};
        const global = normalizeAppearanceBlock(rawGlobal, baseGlobal);

        const appearance: DiceSoNiceProfile['appearance'] = { global };
        for (const [key, val] of Object.entries(app)) {
            if (key === 'global' || !val || typeof val !== 'object') continue;
            appearance[key] = normalizeAppearanceBlock(val as Record<string, unknown>, global);
        }

        const sfxList = Array.isArray(data.sfxList)
            ? (data.sfxList as DiceSoNiceSfxRule[])
            : DEFAULT_DICE_SO_NICE_PROFILE.sfxList;

        const settings =
            data.settings && typeof data.settings === 'object'
                ? (data.settings as Record<string, unknown>)
                : DEFAULT_DICE_SO_NICE_PROFILE.settings;

        const name =
            typeof data.name === 'string' && data.name.trim() ? data.name.trim() : profileName;

        return {
            ok: true,
            profile: { name, appearance, sfxList, settings },
        };
    }

    // Formato 2: Colorset direto da API (foreground/background/outline/edge)
    if (
        'diceColor' in data ||
        'background' in data ||
        'labelColor' in data ||
        'foreground' in data
    ) {
        const global = normalizeAppearanceBlock(data, baseGlobal);
        return {
            ok: true,
            profile: {
                ...DEFAULT_DICE_SO_NICE_PROFILE,
                name:
                    typeof data.name === 'string' && data.name.trim()
                        ? data.name.trim()
                        : profileName,
                appearance: { global },
            },
        };
    }

    return {
        ok: false,
        error: 'Formato não reconhecido. Exporte pelo Dice So Nice! (Profiles & Data → Export JSON).',
    };
}

export function exportDiceSoNiceJson(profile: DiceSoNiceProfile): string {
    return JSON.stringify(
        {
            appearance: profile.appearance,
            sfxList: profile.sfxList,
            settings: profile.settings,
        },
        null,
        2
    );
}

const SUPPORTED_SIDES = new Set([4, 6, 8, 10, 12, 20, 100]);

/**
 * Faz o parse de notação RPG simples como "1d20 + 5", "2d6+3", "1d12 - 1".
 */
export function parseDiceFormula(rawFormula: string): ParsedDiceFormula | null {
    const cleaned = rawFormula.replace(/\s+/g, '');
    if (!cleaned) return null;

    const tokenRe = /([+-]?)(\d*)d(\d+)|([+-]?\d+)/gi;
    const terms: ParsedDiceTerm[] = [];
    let modifier = 0;
    let consumed = 0;

    for (const match of cleaned.matchAll(tokenRe)) {
        if (match.index !== consumed) return null;
        consumed += match[0].length;

        if (match[3]) {
            const sign = match[1] === '-' ? -1 : 1;
            if (sign < 0) return null;
            const count = Math.min(12, Math.max(1, Number(match[2] || '1')));
            const sides = Number(match[3]);
            if (!SUPPORTED_SIDES.has(sides)) return null;
            terms.push({ count, sides });
        } else if (match[4]) {
            modifier += Number(match[4]);
        }
    }

    if (consumed !== cleaned.length || terms.length === 0) return null;

    const diceStr = terms.map((t) => `${t.count}d${t.sides}`).join(' + ');
    const modStr = modifier > 0 ? ` + ${modifier}` : modifier < 0 ? ` - ${Math.abs(modifier)}` : '';
    return {
        terms,
        modifier,
        normalized: `${diceStr}${modStr}`,
    };
}

export function rollParsedFormula(
    parsed: ParsedDiceFormula,
    label?: string,
    rng: () => number = Math.random,
    mode: DiceRollMode = 'normal'
): DiceRollResult {
    const dice: RolledDieResult[] = [];
    let sum = 0;
    let isCrit20 = false;
    let isFumble1 = false;

    const isSingleD20AdvDis =
        mode !== 'normal' &&
        parsed.terms.length === 1 &&
        parsed.terms[0].sides === 20 &&
        parsed.terms[0].count === 1;

    if (isSingleD20AdvDis) {
        const r1 = 1 + Math.floor(rng() * 20);
        const r2 = 1 + Math.floor(rng() * 20);
        const keepFirst = mode === 'adv' ? r1 >= r2 : r1 <= r2;
        const kept = keepFirst ? r1 : r2;
        dice.push({ sides: 20, value: r1, dropped: !keepFirst });
        dice.push({ sides: 20, value: r2, dropped: keepFirst });
        sum = kept;
        isCrit20 = kept === 20;
        isFumble1 = kept === 1;
    } else {
        for (const term of parsed.terms) {
            for (let i = 0; i < term.count; i += 1) {
                const value = 1 + Math.floor(rng() * term.sides);
                dice.push({ sides: term.sides, value });
                sum += value;
                if (term.sides === 20 && value === 20) isCrit20 = true;
                if (term.sides === 20 && value === 1) isFumble1 = true;
            }
        }
    }

    return {
        formula: parsed.normalized,
        mode,
        dice,
        modifier: parsed.modifier,
        total: sum + parsed.modifier,
        isCrit20,
        isFumble1,
        label,
    };
}
