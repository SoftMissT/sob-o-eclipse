import { PROGRESSION_AND_CIVIL_DATA } from '../data/progressionAndCivil';
import type {
    AttributeKey,
    AttributesMap,
    BreathingStyle,
    CharacterSheet,
    ContentPackV1,
    DerivedCharacterStats,
    FoundryCsbActor,
    GmConfigExport,
    ModuleReleaseConfig,
    NichirinColorRule,
    OriginRule,
    SobOEclipseActorV1,
    SpecializationRule,
} from '../types/system';
export const ATTRIBUTE_KEYS: AttributeKey[] = ['VIT', 'FOR', 'DEX', 'INT', 'SAB', 'CAR', 'FDV'];
export const NATURAL_ATTRIBUTE_MAX = 7;
export function clampAttribute(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return Math.max(0, Math.min(NATURAL_ATTRIBUTE_MAX, Math.round(value)));
}
export function clampLevel(level: number): number {
    if (!Number.isFinite(level)) return 1;
    return Math.max(1, Math.min(20, Math.round(level)));
}
export function getPrimaryNr(level: number): number {
    const lvl = clampLevel(level);
    if (lvl >= 12) return 4;
    if (lvl >= 8) return 3;
    if (lvl >= 4) return 2;
    return 1;
}
export function getSecondaryNr(level: number): number {
    const lvl = clampLevel(level);
    if (lvl >= 14) return 4;
    if (lvl >= 10) return 3;
    if (lvl >= 6) return 2;
    if (lvl >= 2) return 1;
    return 0;
}
export function getRankForLevel(level: number): {
    rankName: string;
    inEvaluation: boolean;
    foundryLevelKey: string;
} {
    const lvl = clampLevel(level);
    if (lvl <= 14) {
        const found = PROGRESSION_AND_CIVIL_DATA.ranks.find((r) => r.level === lvl);
        return {
            rankName: found?.rankName ?? 'Aspirante',
            inEvaluation: false,
            foundryLevelKey: `nvl_${lvl}`,
        };
    }
    const ext = PROGRESSION_AND_CIVIL_DATA.masteryExtension.find(
        (tier) => lvl >= tier.minLevel && lvl <= tier.maxLevel
    );
    return {
        rankName: ext?.title ?? 'Grande Mestre',
        inEvaluation: true,
        foundryLevelKey: 'nvl_14',
    };
}
export function calculateDerivedStats(
    sheet: CharacterSheet,
    origins: OriginRule[],
    specializations: SpecializationRule[]
): DerivedCharacterStats {
    const level = clampLevel(sheet.level);
    const vit = clampAttribute(sheet.attributes.VIT);
    const fdv = clampAttribute(sheet.attributes.FDV);
    const dex = clampAttribute(sheet.attributes.DEX);
    const forAttr = clampAttribute(sheet.attributes.FOR);
    const origin = origins.find((o) => o.id === sheet.originId) ?? origins[0];
    const spec = specializations.find((s) => s.id === sheet.specializationId) ?? specializations[0];
    const maxPdv = origin ? level * (origin.basePdv + vit) : level * (10 + vit);
    const maxPdr = origin
        ? origin.basePdr + fdv + (level - 1) * (1 + fdv)
        : 5 + fdv + (level - 1) * (1 + fdv);
    const maxFolego = 2 + fdv;
    const movementMeters = (level >= 15 ? 10 : 7) + dex;
    const rankInfo = getRankForLevel(level);
    const primaryNr = getPrimaryNr(level);
    const secondaryNr = spec?.unlocksSecondaryBreathing ? getSecondaryNr(level) : 0;
    return {
        maxPdv,
        maxPdr,
        maxFolego,
        movementMeters,
        rankName: rankInfo.rankName,
        inEvaluation: rankInfo.inEvaluation,
        primaryNr,
        secondaryNr,
        hitAttributeLabel: sheet.hitMode,
        hitAttributeValue: sheet.hitMode === 'FOR' ? forAttr : dex,
    };
}
export function createDefaultCharacterSheet(
    origins: OriginRule[],
    specializations: SpecializationRule[],
    breathings: BreathingStyle[],
    nichirinColors: NichirinColorRule[]
): CharacterSheet {
    const id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `char-${Date.now()}`;
    return {
        id,
        name: 'Novo Exterminador',
        playerName: '',
        level: 1,
        attributes: { VIT: 2, FOR: 2, DEX: 2, INT: 1, SAB: 1, CAR: 1, FDV: 2 },
        originId: origins[0]?.id ?? 'artista-marcial',
        specializationId: specializations[0]?.id ?? 'mestre-de-batalha',
        specialAbilityNote: '',
        primaryBreathingId: breathings[0]?.id ?? 'chamas',
        secondaryBreathingId: '',
        nichirinColorId: nichirinColors[0]?.id ?? 'ambar',
        proficientWeapon: 'Katana',
        weaponProperties: ['Acuidade'],
        hitMode: 'DEX',
        notes: '',
        updatedAt: new Date().toISOString(),
    };
}
export function exportToSobOEclipseV1(
    sheet: CharacterSheet,
    origins: OriginRule[],
    specializations: SpecializationRule[]
): SobOEclipseActorV1 {
    const sanitizedSheet: CharacterSheet = {
        ...sheet,
        level: clampLevel(sheet.level),
        attributes: {
            VIT: clampAttribute(sheet.attributes.VIT),
            FOR: clampAttribute(sheet.attributes.FOR),
            DEX: clampAttribute(sheet.attributes.DEX),
            INT: clampAttribute(sheet.attributes.INT),
            SAB: clampAttribute(sheet.attributes.SAB),
            CAR: clampAttribute(sheet.attributes.CAR),
            FDV: clampAttribute(sheet.attributes.FDV),
        },
    };
    return {
        schema: 'sob-o-eclipse-actor.v1',
        exportedAt: new Date().toISOString(),
        character: sanitizedSheet,
        derived: calculateDerivedStats(sanitizedSheet, origins, specializations),
    };
}
export function exportToFoundryCsb(
    sheet: CharacterSheet,
    origins: OriginRule[],
    specializations: SpecializationRule[],
    breathings: BreathingStyle[],
    nichirinColors: NichirinColorRule[]
): FoundryCsbActor {
    const level = clampLevel(sheet.level);
    const rankInfo = getRankForLevel(level);
    const origin = origins.find((o) => o.id === sheet.originId) ?? origins[0];
    const spec = specializations.find((s) => s.id === sheet.specializationId) ?? specializations[0];
    const breathing = breathings.find((b) => b.id === sheet.primaryBreathingId) ?? breathings[0];
    const nichirin =
        nichirinColors.find((c) => c.id === sheet.nichirinColorId) ?? nichirinColors[0];
    const derived = calculateDerivedStats(sheet, origins, specializations);
    return {
        name: sheet.name.trim() || 'Exterminador Sem Nome',
        type: 'character',
        system: {
            props: {
                nvl_pj: rankInfo.foundryLevelKey,
                atr_vit_valor_config: clampAttribute(sheet.attributes.VIT),
                atr_for_valor_config: clampAttribute(sheet.attributes.FOR),
                atr_dex_valor_config: clampAttribute(sheet.attributes.DEX),
                atr_int_valor_config: clampAttribute(sheet.attributes.INT),
                atr_sab_valor_config: clampAttribute(sheet.attributes.SAB),
                atr_car_valor_config: clampAttribute(sheet.attributes.CAR),
                atr_fdv_valor_config: clampAttribute(sheet.attributes.FDV),
                origem_dropdown: origin?.foundryKey ?? 'origem_artista_marcial',
                classe_escolhida: spec?.foundryKey ?? 'classe_mb',
                resp_escolhida: breathing?.foundryKey ?? 'resp_slayer_chamas',
                metal_escolhido: nichirin?.foundryKey ?? 'metal_ambar',
                acerto_label: sheet.hitMode === 'FOR' ? 'acerto_label_for' : 'acerto_label_dex',
            },
        },
        flags: {
            'sob-o-eclipse': {
                schemaVersion: '1.0.0',
                playerName: sheet.playerName,
                actualLevel: level,
                secondaryBreathingId: sheet.secondaryBreathingId,
                proficientWeapon: sheet.proficientWeapon,
                weaponProperties: sheet.weaponProperties,
                specialAbilityNote: sheet.specialAbilityNote,
                notes: sheet.notes,
                derived,
            },
        },
    };
}
function sanitizeAttributes(raw: Partial<AttributesMap> | undefined): AttributesMap {
    return {
        VIT: clampAttribute(Number(raw?.VIT ?? 0)),
        FOR: clampAttribute(Number(raw?.FOR ?? 0)),
        DEX: clampAttribute(Number(raw?.DEX ?? 0)),
        INT: clampAttribute(Number(raw?.INT ?? 0)),
        SAB: clampAttribute(Number(raw?.SAB ?? 0)),
        CAR: clampAttribute(Number(raw?.CAR ?? 0)),
        FDV: clampAttribute(Number(raw?.FDV ?? 0)),
    };
}
export function parseImportedCharacterJson(
    rawInput: unknown,
    origins: OriginRule[],
    specializations: SpecializationRule[],
    breathings: BreathingStyle[],
    nichirinColors: NichirinColorRule[]
):
    | { ok: true; sheet: CharacterSheet; sourceFormat: 'v1' | 'foundry-csb' }
    | { ok: false; error: string } {
    if (!rawInput || typeof rawInput !== 'object') {
        return { ok: false, error: 'O arquivo JSON não contém um objeto válido.' };
    }
    const data = rawInput as Record<string, unknown>;
    if (
        data.schema === 'sob-o-eclipse-actor.v1' &&
        data.character &&
        typeof data.character === 'object'
    ) {
        const char = data.character as Partial<CharacterSheet>;
        const defaults = createDefaultCharacterSheet(
            origins,
            specializations,
            breathings,
            nichirinColors
        );
        const originExists = origins.some((o) => o.id === char.originId);
        const specExists = specializations.some((s) => s.id === char.specializationId);
        const breathExists = breathings.some((b) => b.id === char.primaryBreathingId);
        const colorExists = nichirinColors.some((c) => c.id === char.nichirinColorId);
        const sheet: CharacterSheet = {
            ...defaults,
            id: typeof char.id === 'string' && char.id.trim() ? char.id : defaults.id,
            name:
                typeof char.name === 'string' && char.name.trim()
                    ? char.name
                    : 'Exterminador Importado',
            playerName: typeof char.playerName === 'string' ? char.playerName : '',
            level: clampLevel(Number(char.level ?? 1)),
            attributes: sanitizeAttributes(char.attributes),
            originId: originExists && char.originId ? char.originId : defaults.originId,
            specializationId:
                specExists && char.specializationId
                    ? char.specializationId
                    : defaults.specializationId,
            specialAbilityNote:
                typeof char.specialAbilityNote === 'string' ? char.specialAbilityNote : '',
            primaryBreathingId:
                breathExists && char.primaryBreathingId
                    ? char.primaryBreathingId
                    : defaults.primaryBreathingId,
            secondaryBreathingId:
                typeof char.secondaryBreathingId === 'string' ? char.secondaryBreathingId : '',
            nichirinColorId:
                colorExists && char.nichirinColorId
                    ? char.nichirinColorId
                    : defaults.nichirinColorId,
            proficientWeapon:
                typeof char.proficientWeapon === 'string' ? char.proficientWeapon : 'Katana',
            weaponProperties: Array.isArray(char.weaponProperties)
                ? char.weaponProperties.filter((p): p is string => typeof p === 'string')
                : [],
            hitMode: char.hitMode === 'FOR' ? 'FOR' : 'DEX',
            notes: typeof char.notes === 'string' ? char.notes : '',
            updatedAt: new Date().toISOString(),
        };
        return { ok: true, sheet, sourceFormat: 'v1' };
    }
    if (
        data.type === 'character' &&
        data.system &&
        typeof data.system === 'object' &&
        (data.system as Record<string, unknown>).props &&
        typeof (data.system as Record<string, unknown>).props === 'object'
    ) {
        const props = (data.system as Record<string, unknown>).props as Record<string, unknown>;
        const flagsRoot =
            data.flags && typeof data.flags === 'object'
                ? ((data.flags as Record<string, unknown>)['sob-o-eclipse'] as
                      Record<string, unknown> | undefined)
                : undefined;
        const defaults = createDefaultCharacterSheet(
            origins,
            specializations,
            breathings,
            nichirinColors
        );
        const nvlRaw = typeof props.nvl_pj === 'string' ? props.nvl_pj : 'nvl_1';
        const parsedNvlMatch = /^nvl_(\d+)$/.exec(nvlRaw);
        const parsedLevelFromProps = parsedNvlMatch ? Number(parsedNvlMatch[1]) : 1;
        const actualLevel =
            flagsRoot && typeof flagsRoot.actualLevel === 'number'
                ? clampLevel(flagsRoot.actualLevel)
                : clampLevel(parsedLevelFromProps);
        const matchedOrigin = origins.find((o) => o.foundryKey === props.origem_dropdown);
        const matchedSpec = specializations.find((s) => s.foundryKey === props.classe_escolhida);
        const matchedBreathing = breathings.find((b) => b.foundryKey === props.resp_escolhida);
        const matchedColor = nichirinColors.find((c) => c.foundryKey === props.metal_escolhido);
        const hitMode: 'FOR' | 'DEX' = props.acerto_label === 'acerto_label_for' ? 'FOR' : 'DEX';
        const sheet: CharacterSheet = {
            ...defaults,
            name:
                typeof data.name === 'string' && data.name.trim()
                    ? data.name
                    : 'Exterminador Foundry',
            playerName:
                flagsRoot && typeof flagsRoot.playerName === 'string' ? flagsRoot.playerName : '',
            level: actualLevel,
            attributes: {
                VIT: clampAttribute(Number(props.atr_vit_valor_config ?? 0)),
                FOR: clampAttribute(Number(props.atr_for_valor_config ?? 0)),
                DEX: clampAttribute(Number(props.atr_dex_valor_config ?? 0)),
                INT: clampAttribute(Number(props.atr_int_valor_config ?? 0)),
                SAB: clampAttribute(Number(props.atr_sab_valor_config ?? 0)),
                CAR: clampAttribute(Number(props.atr_car_valor_config ?? 0)),
                FDV: clampAttribute(Number(props.atr_fdv_valor_config ?? 0)),
            },
            originId: matchedOrigin?.id ?? defaults.originId,
            specializationId: matchedSpec?.id ?? defaults.specializationId,
            specialAbilityNote:
                flagsRoot && typeof flagsRoot.specialAbilityNote === 'string'
                    ? flagsRoot.specialAbilityNote
                    : '',
            primaryBreathingId: matchedBreathing?.id ?? defaults.primaryBreathingId,
            secondaryBreathingId:
                flagsRoot && typeof flagsRoot.secondaryBreathingId === 'string'
                    ? flagsRoot.secondaryBreathingId
                    : '',
            nichirinColorId: matchedColor?.id ?? defaults.nichirinColorId,
            proficientWeapon:
                flagsRoot && typeof flagsRoot.proficientWeapon === 'string'
                    ? flagsRoot.proficientWeapon
                    : 'Katana',
            weaponProperties:
                flagsRoot && Array.isArray(flagsRoot.weaponProperties)
                    ? flagsRoot.weaponProperties.filter((p): p is string => typeof p === 'string')
                    : defaults.weaponProperties,
            hitMode,
            notes: flagsRoot && typeof flagsRoot.notes === 'string' ? flagsRoot.notes : '',
            updatedAt: new Date().toISOString(),
        };
        return { ok: true, sheet, sourceFormat: 'foundry-csb' };
    }
    return {
        ok: false,
        error: 'Formato não reconhecido. Envie um JSON "sob-o-eclipse-actor.v1" ou um ator Foundry VTT (CSB) com "type": "character" e "system.props".',
    };
}
export function validateContentPackV1(
    rawInput: unknown
): { ok: true; pack: ContentPackV1 } | { ok: false; error: string } {
    if (!rawInput || typeof rawInput !== 'object') {
        return { ok: false, error: 'Pacote inválido: esperado um objeto JSON.' };
    }
    const obj = rawInput as Record<string, unknown>;
    if (obj.schema !== 'content-pack.v1') {
        return {
            ok: false,
            error: 'Campo "schema" ausente ou inválido. Esperado "content-pack.v1".',
        };
    }
    if (typeof obj.packName !== 'string' || !obj.packName.trim()) {
        return { ok: false, error: 'Campo obrigatório "packName" ausente ou vazio.' };
    }
    if (typeof obj.version !== 'string' || !obj.version.trim()) {
        return { ok: false, error: 'Campo obrigatório "version" ausente ou vazio.' };
    }
    const arrayFields = [
        'origins',
        'specializations',
        'breathings',
        'maneuvers',
        'weaponProperties',
        'basicArsenal',
    ] as const;
    for (const field of arrayFields) {
        if (obj[field] !== undefined && !Array.isArray(obj[field])) {
            return { ok: false, error: `O campo "${field}" deve ser um array quando fornecido.` };
        }
    }
    return { ok: true, pack: obj as unknown as ContentPackV1 };
}
export function validateGmConfigJson(
    rawInput: unknown,
    baseModules: ModuleReleaseConfig[]
): { ok: true; modules: ModuleReleaseConfig[] } | { ok: false; error: string } {
    if (!rawInput || typeof rawInput !== 'object') {
        return { ok: false, error: 'Arquivo de configuração do GM inválido.' };
    }
    const obj = rawInput as Record<string, unknown>;
    const rawList = Array.isArray(rawInput)
        ? rawInput
        : Array.isArray(obj.modules)
          ? obj.modules
          : null;
    if (!rawList) {
        return { ok: false, error: 'Esperado um array de módulos ou objeto com "modules".' };
    }
    const byId = new Map();
    for (const item of rawList) {
        if (
            item &&
            typeof item === 'object' &&
            typeof (item as ModuleReleaseConfig).id === 'string'
        ) {
            byId.set((item as ModuleReleaseConfig).id, item as Partial<ModuleReleaseConfig>);
        }
    }
    const merged = baseModules.map((base) => {
        const incoming = byId.get(base.id);
        if (!incoming) return base;
        return {
            ...base,
            released: typeof incoming.released === 'boolean' ? incoming.released : base.released,
            sealNotice:
                typeof incoming.sealNotice === 'string' ? incoming.sealNotice : base.sealNotice,
            releasedAt:
                incoming.releasedAt === null || typeof incoming.releasedAt === 'string'
                    ? incoming.releasedAt
                    : base.releasedAt,
        };
    });
    return { ok: true, modules: merged };
}
export function exportGmConfigJson(modules: ModuleReleaseConfig[]): GmConfigExport {
    return { schema: 'sob-o-eclipse-gm-config.v1', exportedAt: new Date().toISOString(), modules };
}
export function generateGmConfigTsSource(modules: ModuleReleaseConfig[]): string {
    return `import type { ModuleReleaseConfig } from '../types/system';\n\nexport const GM_RELEASE_CONFIG: ModuleReleaseConfig[] = ${JSON.stringify(modules, null, 2)};\n`;
}
export function createSampleContentPackTemplate(): ContentPackV1 {
    return {
        schema: 'content-pack.v1',
        packName: 'Sob o Eclipse · Pacote Completo do Mestre',
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        breathings: [
            {
                id: 'chamas',
                slug: 'chamas',
                foundryKey: 'resp_slayer_chamas',
                name: 'Respiração das Chamas',
                category: 'elemental',
                concept:
                    'Estilo de golpes amplos, investida ardente e pressão ofensiva em arco contínuo.',
                forms: [
                    {
                        order: 1,
                        nrRequired: 1,
                        name: 'Exemplo de Forma (substituir pelos dados oficiais do Mestre)',
                        actionType: 'Ação de Ataque',
                        pdrCost: '2 PDR',
                        description: 'Substitua esta entrada pelas técnicas oficiais da sua mesa.',
                    },
                ],
                awaitingFullPack: false,
            },
        ],
        origins: [],
        specializations: [],
        maneuvers: [],
        weaponProperties: [],
        basicArsenal: [],
    };
}
export function slugifyFilename(name: string): string {
    return (
        name
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'exterminador'
    );
}
export function downloadJsonFile(filename: string, payload: unknown): void {
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
}
