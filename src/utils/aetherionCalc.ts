import {
    AETHERION_COLORS,
    AETHERION_STAGES,
    type AetherionColorSpec,
    type AetherionStageSpec,
} from '../data/aetherionGuide';

export interface AetherionBuildInput {
    colorId: string;
    stageIndex: 0 | 1 | 2 | 3;
    baptismPdr: 0 | 5;
    breathingLevel: 1 | 2 | 3 | 4;
    blackCopy1Id?: string;
    blackCopy2Id?: string;
}

export interface AetherionBuildResult {
    color: AetherionColorSpec;
    stage: AetherionStageSpec;
    activeCopies: string[];
    duplicateCopyWarning: boolean;
    bonusHit: number;
    hitDetail: string;
    rosaPdr: number;
    totalPdr: number;
    pdrReduction: number;
    suppressionBase: number;
    suppressionWithInterference: number;
}

export function computeAetherionBuild(input: AetherionBuildInput): AetherionBuildResult {
    const color = AETHERION_COLORS.find((c) => c.id === input.colorId) ?? AETHERION_COLORS[0];
    const stage = AETHERION_STAGES[input.stageIndex] ?? AETHERION_STAGES[0];
    const isBlack = color.id === 'preta';

    const activeCopies: string[] = [];
    if (isBlack && input.blackCopy1Id && input.blackCopy1Id !== 'preta') {
        activeCopies.push(input.blackCopy1Id);
    }
    const duplicateCopyWarning =
        isBlack &&
        input.stageIndex === 3 &&
        Boolean(input.blackCopy1Id) &&
        input.blackCopy1Id === input.blackCopy2Id;

    if (
        isBlack &&
        input.stageIndex === 3 &&
        input.blackCopy2Id &&
        input.blackCopy2Id !== 'preta' &&
        input.blackCopy2Id !== input.blackCopy1Id
    ) {
        activeCopies.push(input.blackCopy2Id);
    }

    const hasColor = (id: string) => color.id === id || activeCopies.includes(id);

    const bonusHit = 1 + (hasColor('dourada') ? 4 : 0);
    const rosaPdr = hasColor('rosa') ? input.breathingLevel * 4 : 0;
    const totalPdr = stage.pdr + input.baptismPdr + rosaPdr;
    const pdrReduction = (hasColor('cinza') ? 1 : 0) + (input.stageIndex === 3 ? 1 : 0);

    const suppressionBase = color.id === 'roxa' && input.stageIndex === 3 ? 50 : 0;
    const suppressionWithInterference =
        suppressionBase > 0 && input.stageIndex >= 2 ? Math.min(100, suppressionBase + 25) : 0;

    let hitDetail = '+1 Aetherion (Ataque Padrão)';
    if (color.id === 'dourada') {
        const strikes = input.stageIndex === 3 ? 3 : 2;
        hitDetail = `+5 normal · Dom: ${strikes} golpes com +3 cada`;
    } else if (activeCopies.includes('dourada')) {
        hitDetail = '+1 Aetherion +4 Passivo Dourado copiado';
    }

    return {
        color,
        stage,
        activeCopies,
        duplicateCopyWarning,
        bonusHit,
        hitDetail,
        rosaPdr,
        totalPdr,
        pdrReduction,
        suppressionBase,
        suppressionWithInterference,
    };
}
