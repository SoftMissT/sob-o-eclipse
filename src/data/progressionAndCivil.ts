import type { ProgressionAndCivilData } from '../types/system';

export const PROGRESSION_AND_CIVIL_DATA: ProgressionAndCivilData = {
    noXpRule: {
        title: 'Progressão sem XP',
        summary:
            'A evolução no sistema Sob o Eclipse ocorre por feitos relevantes e marcos narrativos aprovados pelo Mestre. Não há contagem numérica de XP.',
        independentAxes: [
            'Nível ≠ Patente ≠ Rank de Especialização ≠ Classe de Missão',
            'Nível representa a progressão estrutural do personagem (PDV, PDR e acesso a Níveis de Respiração).',
            'Patente reflete o reconhecimento hierárquico na organização (os estágios 15–20 não concedem patente institucional automática).',
            'Rank de Especialização (C, B, A, S, SS) e Classe de Missão avançam segundo critérios próprios da mesa.',
        ],
    },
    levelUpFormula: {
        summary:
            'A cada subida de nível a partir do Nível 2 (não some um segundo ganho ao criar no Nv 1):',
        pdvPerLevel:
            '+(PDV base da Origem + VIT) por nível (ex.: Origem 10 + VIT com VIT 4 → +14 PDV/nível)',
        pdrPerLevel: '+(1 + FDV) de PDR por nível',
    },
    ranks: [
        {
            level: 1,
            foundryLevelKey: 'nvl_1',
            rankName: 'Aspirante',
            milestone: 'Criação, Origem, proficiência nominal e Respiração NR 1.',
        },
        {
            level: 2,
            foundryLevelKey: 'nvl_2',
            rankName: 'Mizunoto',
            milestone: 'Seleção Final e equipamento inicial (NR 1 secundária se aplicável).',
        },
        {
            level: 3,
            foundryLevelKey: 'nvl_3',
            rankName: 'Mizunoe',
            milestone: '+1 em uma característica à escolha (respeitando o teto natural 7).',
        },
        {
            level: 4,
            foundryLevelKey: 'nvl_4',
            rankName: 'Kanoto',
            milestone: 'Escolha da Especialização (Rank C) e Respiração Primária NR 2.',
        },
        {
            level: 5,
            foundryLevelKey: 'nvl_5',
            rankName: 'Kanoe',
            milestone: 'Aumentos padrão de PDV e PDR.',
        },
        {
            level: 6,
            foundryLevelKey: 'nvl_6',
            rankName: 'Suchinoto',
            milestone:
                'Especialização Rank B, 2ª habilidade da Origem e NR 2 secundária (se aplicável).',
        },
        {
            level: 7,
            foundryLevelKey: 'nvl_7',
            rankName: 'Tsuchinoe',
            milestone: '+1 em uma característica à escolha (respeitando o teto natural 7).',
        },
        {
            level: 8,
            foundryLevelKey: 'nvl_8',
            rankName: 'Hinoto',
            milestone: 'Especialização Rank A e Respiração Primária NR 3.',
        },
        {
            level: 9,
            foundryLevelKey: 'nvl_9',
            rankName: 'Hinoe',
            milestone: 'Aumentos padrão de PDV e PDR.',
        },
        {
            level: 10,
            foundryLevelKey: 'nvl_10',
            rankName: 'Kinoto',
            milestone: 'Nova Técnica de Respiração com o Mestre e NR 3 secundária (se aplicável).',
        },
        {
            level: 11,
            foundryLevelKey: 'nvl_11',
            rankName: 'Kinoe',
            milestone: 'Especialização Rank S.',
        },
        {
            level: 12,
            foundryLevelKey: 'nvl_12',
            rankName: 'Hashira Novato',
            milestone: 'Especialização Rank SS e Respiração Primária NR 4.',
        },
        {
            level: 13,
            foundryLevelKey: 'nvl_13',
            rankName: 'Hashira Experiente',
            milestone:
                'Versatilidade Criativa: crie uma técnica de Respiração com orientação do Mestre.',
        },
        {
            level: 14,
            foundryLevelKey: 'nvl_14',
            rankName: 'Hashira de Elite',
            milestone:
                'Escolha +3 × VIT PDV máx. ou +2 × FDV PDR máx.; NR 4 secundária (se aplicável).',
        },
    ],
    masteryExtension: [
        {
            levelsLabel: 'Níveis 15–16',
            minLevel: 15,
            maxLevel: 16,
            title: 'Grande Mestre',
            note: 'Extensão além da escala oficial 1–14, mantida sob avaliação mecânica contínua da mesa.',
            inEvaluation: true,
            abilities: [
                {
                    level: 15,
                    name: 'Corpo Temperado (+1 Característica)',
                    actionType: 'Passiva',
                    limit: 'Permanente',
                    description:
                        '+1 em uma característica (teto 7) e +3m permanentes no deslocamento padrão (passando a 10m + DEX antes de outros modificadores).',
                },
                {
                    level: 16,
                    name: 'Intenção Marcial (+2 × VIT PDV máx.)',
                    cost: '3 PDR',
                    actionType: 'Durante teste de FDV',
                    limit: '1×/combate',
                    description:
                        'Aumenta PDV máximo em +2 × VIT (único). Ao falhar em teste de FDV contra medo, intimidação ou controle mental hostil, gasta 3 PDR para repetir o teste (não vale para 1 natural ou testes de morte).',
                },
            ],
        },
        {
            levelsLabel: 'Níveis 17–18',
            minLevel: 17,
            maxLevel: 18,
            title: 'Santo Marcial',
            note: 'Estágio avançado de maestria em avaliação mecânica; exportação Foundry CSB utiliza nvl_14 com registro do nível estendido nas flags.',
            inEvaluation: true,
            abilities: [
                {
                    level: 17,
                    name: 'Iluminação Marcial',
                    cost: 'Custo original (com Economia quando aplicável)',
                    actionType: 'Ação da técnica/manobra',
                    limit: '1×/combate',
                    description:
                        'Registra 1 técnica ou manobra conhecida com uma maestria: Precisão (+2 em uma rolagem), Economia (-2 PDR, mínimo 1 se positivo) ou Fluidez (+3m no movimento da técnica/manobra).',
                },
                {
                    level: 18,
                    name: 'Campo Marcial (+2 × FDV PDR máx.)',
                    cost: '6 PDR',
                    actionType: 'Ação Especial',
                    limit: '1×/combate · 3 turnos (raio 3m)',
                    description:
                        'Aumenta PDR máximo em +2 × FDV (único). Emite campo de 3m até o fim do 3º turno com um aspecto escolhido na ativação (1 aplicação por rodada no total): Pressão (+2 Acerto), Proteção (+2 Defesa) ou Estabilidade (+2 resistência).',
                },
            ],
        },
        {
            levelsLabel: 'Níveis 19–20',
            minLevel: 19,
            maxLevel: 20,
            title: 'Transcendente',
            note: 'Patamar máximo experimental da extensão 15–20, sujeito a ajustes do Mestre.',
            inEvaluation: true,
            abilities: [
                {
                    level: 19,
                    name: 'Unidade de Corpo e Alma (+1 Característica)',
                    cost: '4 PDR',
                    actionType: 'Durante a rolagem',
                    limit: '1×/combate',
                    description:
                        '+1 em uma característica (teto 7). Ao falhar por diferença de 1 a 3 pontos em Ataque, Defesa ou teste de técnica/manobra conhecida (exceto 1 natural, empate ou crítico defensivo inimigo), gasta 4 PDR e repete a rolagem.',
                },
                {
                    level: 20,
                    name: 'Forma Absoluta (+3 × VIT PDV ou +2 × FDV PDR)',
                    cost: '8 PDR (não reduzível)',
                    actionType: 'Conforme perfil',
                    limit: '1×/combate',
                    description:
                        'Escolha permanente de +3 × VIT PDV ou +2 × FDV PDR. Escolhe e registra 1 perfil: Ruptura (+4d12 de dano do tipo original em 1 acerto), Bastião (Reação: reduz em 4d12 um dano redutível em até 3m) ou Convergência (Ação Especial: +3 em 1 rolagem para até 2 aliados em até 6m).',
                },
            ],
        },
    ],
    nrProgression: [
        { nr: 1, primaryLevel: 1, secondaryLevel: 2 },
        { nr: 2, primaryLevel: 4, secondaryLevel: 6 },
        { nr: 3, primaryLevel: 8, secondaryLevel: 10 },
        { nr: 4, primaryLevel: 12, secondaryLevel: 14 },
    ],
    civilSports: [
        {
            id: 'futebol',
            name: 'Futebol',
            context: 'Vida Civil & Esportes Escolares',
            summary:
                'Subsistema aberto de interlúdio escolar para partidas e disputas atléticas em campo entre personagens durante a rotina civil na Coreia do Sul.',
        },
        {
            id: 'beisebol',
            name: 'Beisebol',
            context: 'Vida Civil & Esportes Escolares',
            summary:
                'Subsistema aberto de interlúdio escolar dedicado a duelos de arremesso, rebatida e leitura de tempo entre innings.',
        },
        {
            id: 'luta-x1',
            name: 'Luta X1',
            context: 'Vida Civil & Esportes Escolares',
            summary:
                'Subsistema aberto para confrontos individuais regrados em ambiente escolar ou de treino sem letalidade de campo.',
        },
    ],
};
