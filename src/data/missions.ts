export type MissionPriority = 'emergencial' | 'atual' | 'concluida';
export type MissionRank = 'C' | 'B' | 'A' | 'S' | 'SS';

export interface CampaignMission {
    id: string;
    code: string;
    title: string;
    priority: MissionPriority;
    rank: MissionRank;
    location: string;
    rewardBaseMh: number;
    summary: string;
    objectives: readonly string[];
    bonusNote?: string;
}

/**
 * Quadro público de missões (sem spoilers de termos selados).
 * Sincronizado com a Sessão 07 (A Chama da Verdade) e o Guia de Recompensas da Corporação.
 */
export const CAMPAIGN_MISSIONS: readonly CampaignMission[] = [
    {
        id: 'ms-emerg-07',
        code: 'EMG · 07',
        title: 'A Chama da Verdade',
        priority: 'emergencial',
        rank: 'A',
        location: 'Fronteira de Chamas e Neve · Sessão 07',
        rewardBaseMh: 80,
        summary:
            'Entre chamas e neve, Hwan Enko confronta forças ancestrais que colocam sua determinação à prova e desafiam o verdadeiro significado de proteger aqueles que ama.',
        objectives: [
            'Sustentar a frente diante da anomalia térmica ancestral',
            'Proteger aliados e civis na zona de confronto',
            'Retornar ao Q.G. com relatório validado para eventual adicional de reclassificação',
        ],
        bonusNote: 'Sujeita a Adicional de Reclassificação caso a Classe Real exceda Classe A.',
    },
    {
        id: 'ms-atual-yuseong',
        code: 'OPS · 04',
        title: 'Vigilância Noturna em Yuseong-gu',
        priority: 'atual',
        rank: 'B',
        location: 'Daejeon · Corredor Yusung / Estação',
        rewardBaseMh: 50,
        summary:
            'Ronda coordenada após o fechamento das aulas no Colégio Yusung para rastrear movimentação anômala nos acessos ferroviários e margens do rio.',
        objectives: [
            'Confirmar ou descartar presença de Onis no perímetro escolar',
            'Preservar provas materiais para o relatório da Toemasa',
            'Evitar baixas civis durante a patrulha',
        ],
        bonusNote: '+10 a +20 MH por objetivo secundário validado + Bônus Civil.',
    },
    {
        id: 'ms-atual-dongbaek',
        code: 'OPS · 05',
        title: 'Verificação dos Selos de Dongbaek',
        priority: 'atual',
        rank: 'C',
        location: 'Encosta do Templo Dongbaek',
        rewardBaseMh: 30,
        summary:
            'Inspeção periódica das barreiras externas e escolta de suprimentos de glicínia entre o núcleo urbano e os guardiões do templo.',
        objectives: [
            'Entregar carga intacta aos guardiões de Dongbaek',
            'Registrar qualquer fissura nos talismãs de fronteira',
        ],
        bonusNote: 'Cobre manutenção padrão de equipamento (30 MH por sobrevivente).',
    },
    {
        id: 'ms-done-06',
        code: 'REG · 06',
        title: 'O Nome que a Névoa Não Apaga',
        priority: 'concluida',
        rank: 'A',
        location: 'Salão Encoberto pela Névoa · Sessão 06',
        rewardBaseMh: 80,
        summary:
            'Entre as sombras do passado e os caminhos ocultos pela névoa, Han Jong-Un enfrenta forças ancestrais que desafiam os limites de sua determinação e de sua vontade de alcançar o impossível.',
        objectives: [
            'Atravessar o domínio da névoa sem romper a formação',
            'Consolidar registro de campo da Sessão 06',
        ],
    },
];

export const MISSION_SALARY_TABLE = [
    {
        rank: 'C',
        danger: 'Pouco perigo',
        base: '30 MH',
        bonusRange: '+5 a +15 MH',
        expected: '30 a 40 MH',
    },
    {
        rank: 'B',
        danger: 'Perigo intermediário',
        base: '50 MH',
        bonusRange: '+10 a +20 MH',
        expected: '50 a 65 MH',
    },
    {
        rank: 'A',
        danger: 'Perigo considerável',
        base: '80 MH',
        bonusRange: '+15 a +30 MH',
        expected: '80 a 110 MH',
    },
    {
        rank: 'S',
        danger: 'Perigo extremo',
        base: '100 MH',
        bonusRange: '+20 a +40 MH',
        expected: '100 a 140 MH',
    },
    {
        rank: 'SS',
        danger: 'Perigo mortal',
        base: '130 MH',
        bonusRange: '+30 a +50 MH',
        expected: '130 a 180 MH',
    },
] as const;

export const MISSION_KILL_BONUS = [
    { threat: 'Minion forte não previsto', bonus: '+5 MH' },
    { threat: 'Oni comum não previsto', bonus: '+10 MH' },
    { threat: 'Oni Elite não previsto', bonus: '+20 MH' },
    { threat: 'Subchefe não previsto', bonus: '+30 MH' },
    { threat: 'Boss de Missão não previsto', bonus: '+40 MH' },
    { threat: 'Lua Inferior ou equivalente', bonus: '+60 MH' },
    { threat: 'Lua Superior ou equivalente', bonus: '+100 MH' },
] as const;

export const MISSION_REFERENCE_COSTS = [
    { service: 'Consertar 1 Recurso de arma/equipamento', cost: '30 Moedas de Honra' },
    { service: 'Aplicar Modificação de Arma', cost: '50 Moedas de Honra (1 semana)' },
    { service: 'Treinamento de Respiração (+1 PDR Máximo)', cost: '10 dias de treino autorizado' },
    { service: 'Salário Mínimo Garantido (tentativa honesta)', cost: '50% do Salário Base' },
] as const;
