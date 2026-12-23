export type ModulePhase = 'phase1' | 'phase1-sealed' | 'phase2';

export type ModuleId =
    | 'overview'
    | 'core-rules'
    | 'combat-maneuvers'
    | 'origins-specializations'
    | 'breathings'
    | 'weapons-gear'
    | 'progression-civil'
    | 'character-builder'
    | 'pact-weapons'
    | 'crimson-mark'
    | 'player-system'
    | 'oni-dossier'
    | 'worldbuilding'
    | 'chronicles';

export interface ModuleReleaseConfig {
    id: ModuleId;
    key: string;
    hanja: string;
    title: string;
    phase: ModulePhase;
    released: boolean;
    sealNotice: string;
    releasedAt: string | null;
}

export interface GmConfigExport {
    schema: 'sob-o-eclipse-gm-config.v1';
    exportedAt: string;
    modules: ModuleReleaseConfig[];
}

export type AttributeKey = 'VIT' | 'FOR' | 'DEX' | 'INT' | 'SAB' | 'CAR' | 'FDV';

export interface AttributeRule {
    key: AttributeKey;
    name: string;
    foundryKey: keyof Pick<
        FoundryCsbProps,
        | 'atr_vit_valor_config'
        | 'atr_for_valor_config'
        | 'atr_dex_valor_config'
        | 'atr_int_valor_config'
        | 'atr_sab_valor_config'
        | 'atr_car_valor_config'
        | 'atr_fdv_valor_config'
    >;
    summary: string;
    mechanicalFocus: string;
}

export interface ActionTypeRule {
    id: string;
    name: string;
    frequency: string;
    summary: string;
    details: string[];
}

export interface RestRule {
    id: string;
    name: string;
    duration: string;
    pdvRecovery: string;
    pdrRecovery: string;
    folegoRecovery: string;
    exhaustionRecovery: string;
    statusCleared: string;
    notes: string[];
}

export interface DeathTestOutcome {
    rollRange: string;
    label: string;
    effect: string;
    tone: 'success' | 'neutral' | 'warning' | 'danger';
}

export interface FinalDeterminationCd {
    situation: string;
    cd: number;
}

export interface CoreRulesData {
    coreRollNote: string;
    naturalAttributeCap: number;
    attributes: AttributeRule[];
    actionTypes: ActionTypeRule[];
    rests: RestRule[];
    restAntiAbuse: string;
    deathAndDying: {
        brinkOfDeathTitle: string;
        brinkOfDeathEffects: string[];
        deathMarksMax: number;
        deathTestNote: string;
        deathTestOutcomes: DeathTestOutcome[];
        finalDeterminationTitle: string;
        finalDeterminationTriggers: string[];
        finalDeterminationRequirement: string;
        finalDeterminationCds: FinalDeterminationCd[];
        finalDeterminationOutcomes: string[];
    };
}

export type ManeuverCost = 1 | 2 | 3 | 4 | 5;

export type ManeuverCategory = 'ofensiva' | 'defensiva' | 'mobilidade' | 'tatica';

export interface ManeuverRule {
    id: string;
    name: string;
    cost: ManeuverCost;
    trigger: string;
    effect: string;
    category: ManeuverCategory;
}

export interface CombatBreathRules {
    formulaLabel: string;
    startOfCombat: string;
    turnRecovery: string;
    criticalRecovery: string;
    outOfCombatRecovery: string;
    usageLimit: string;
    distinctionRule: string;
}

export interface ManeuversData {
    breathRules: CombatBreathRules;
    maneuvers: ManeuverRule[];
}

export type DamageCategory = 'common' | 'special' | 'elemental';

export interface DamageTypeRule {
    id: string;
    name: string;
    category: DamageCategory;
    summary: string;
    relatedStatus?: string;
}

export interface StatusRule {
    id: string;
    name: string;
    severity: 'leve' | 'grave' | 'positivo' | 'tatico';
    summary: string;
    keyRestriction?: string;
}

export interface DamageAndStatusData {
    damageTypes: DamageTypeRule[];
    statuses: StatusRule[];
}

export interface OriginAbility {
    level: number;
    name: string;
    description: string;
}

export interface OriginRule {
    id: string;
    rollNumber: number;
    foundryKey: string;
    name: string;
    epithet?: string;
    accentHex?: string;
    bannerImage?: string;
    /** Linhagem da origem; ausente = 'hunter'. Itens 'oni' respeitam o gate do oni-dossier. */
    factionTrack?: 'hunter' | 'oni';
    basePdv: number;
    basePdr: number;
    summary: string;
    /** Chamada editorial do hero; o resumo completo continua na ficha. */
    heroLine?: string;
    abilities: OriginAbility[];
    awaitingFullPack?: boolean;
}

export type SpecializationRank = 'C' | 'B' | 'A' | 'S' | 'SS';

export interface SpecializationRankRule {
    rank: SpecializationRank;
    title?: string;
    description: string;
    awaitingFullPack?: boolean;
}

export interface SpecializationRule {
    id: string;
    foundryKey: string;
    name: string;
    epithet?: string;
    accentHex?: string;
    bannerImage?: string;
    factionTrack?: 'hunter' | 'oni';
    summary: string;
    unlocksSecondaryBreathing?: boolean;
    ranks: SpecializationRankRule[];
    awaitingFullPack?: boolean;
}

export interface BreathingForm {
    order: number;
    nrRequired: number;
    name: string;
    actionType?: string;
    pdrCost?: string;
    folegoCost?: string;
    description: string;
}

export interface BreathingStyle {
    id: string;
    slug: string;
    foundryKey: string;
    name: string;
    category: 'elemental' | 'derivada' | 'fundamental';
    concept: string;
    forms: BreathingForm[];
    awaitingFullPack?: boolean;
}

export interface WeaponPropertyRule {
    id: string;
    name: string;
    attributeHint?: string;
    summary: string;
    mechanics: string[];
}

export interface NichirinColorRule {
    id: string;
    slug: string;
    foundryKey: string;
    name: string;
    swatchHex: string;
    note: string;
}

export interface WeaponExample {
    id: string;
    name: string;
    properties: string[];
    note: string;
    awaitingFullPack?: boolean;
}

export interface WeaponsAndGearData {
    proficiencyRule: {
        title: string;
        summary: string;
        withoutProficiency: string[];
    };
    properties: WeaponPropertyRule[];
    nichirinColors: NichirinColorRule[];
    basicArsenal: WeaponExample[];
}

export interface RankTier {
    level: number;
    foundryLevelKey: string;
    rankName: string;
    milestone?: string;
}

export interface MasteryAbilityEntry {
    level: number;
    name: string;
    cost?: string;
    actionType?: string;
    limit?: string;
    description: string;
}

export interface MasteryExtensionTier {
    levelsLabel: string;
    minLevel: number;
    maxLevel: number;
    title: string;
    note: string;
    inEvaluation: boolean;
    abilities?: MasteryAbilityEntry[];
}

export interface NrUnlockEntry {
    nr: number;
    primaryLevel: number;
    secondaryLevel: number;
}

export interface CivilSportModule {
    id: string;
    name: string;
    context: string;
    summary: string;
}

export interface ProgressionAndCivilData {
    noXpRule: {
        title: string;
        summary: string;
        independentAxes: string[];
    };
    levelUpFormula: {
        summary: string;
        pdvPerLevel: string;
        pdrPerLevel: string;
    };
    ranks: RankTier[];
    masteryExtension: MasteryExtensionTier[];
    nrProgression: NrUnlockEntry[];
    civilSports: CivilSportModule[];
}

export type AttributesMap = Record<AttributeKey, number>;

export interface CharacterSheet {
    id: string;
    name: string;
    playerName: string;
    level: number;
    attributes: AttributesMap;
    originId: string;
    specializationId: string;
    specialAbilityNote: string;
    primaryBreathingId: string;
    secondaryBreathingId: string;
    nichirinColorId: string;
    proficientWeapon: string;
    weaponProperties: string[];
    hitMode: 'FOR' | 'DEX';
    notes: string;
    updatedAt: string;
}

export interface DerivedCharacterStats {
    maxPdv: number;
    maxPdr: number;
    maxFolego: number;
    movementMeters: number;
    rankName: string;
    inEvaluation: boolean;
    primaryNr: number;
    secondaryNr: number;
    hitAttributeLabel: string;
    hitAttributeValue: number;
}

export interface UnlockedModuleContent {
    summary: string;
    sections: Array<{
        title: string;
        body: string;
        bullets?: string[];
    }>;
}

export interface ContentPackV1 {
    schema: 'content-pack.v1';
    packName: string;
    version: string;
    exportedAt?: string;
    origins?: OriginRule[];
    specializations?: SpecializationRule[];
    breathings?: BreathingStyle[];
    maneuvers?: ManeuverRule[];
    weaponProperties?: WeaponPropertyRule[];
    basicArsenal?: WeaponExample[];
    unlockedModuleContent?: Partial<Record<ModuleId, UnlockedModuleContent>>;
}

export interface SobOEclipseActorV1 {
    schema: 'sob-o-eclipse-actor.v1';
    exportedAt: string;
    character: CharacterSheet;
    derived: DerivedCharacterStats;
}

export interface FoundryCsbProps {
    nvl_pj: string;
    atr_vit_valor_config: number;
    atr_for_valor_config: number;
    atr_dex_valor_config: number;
    atr_int_valor_config: number;
    atr_sab_valor_config: number;
    atr_car_valor_config: number;
    atr_fdv_valor_config: number;
    origem_dropdown: string;
    classe_escolhida: string;
    resp_escolhida: string;
    metal_escolhido: string;
    acerto_label: 'acerto_label_for' | 'acerto_label_dex';
}

export interface FoundryCsbActor {
    name: string;
    type: 'character';
    system: {
        props: FoundryCsbProps;
    };
    flags?: {
        'sob-o-eclipse'?: {
            schemaVersion: string;
            playerName?: string;
            actualLevel?: number;
            secondaryBreathingId?: string;
            proficientWeapon?: string;
            weaponProperties?: string[];
            specialAbilityNote?: string;
            notes?: string;
            derived?: DerivedCharacterStats;
        };
    };
}
