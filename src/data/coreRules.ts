import type { CoreRulesData } from '../types/system';
export const CORE_RULES_DATA: CoreRulesData = {
    coreRollNote:
        'Testes de ação, acerto, defesa e resistência utilizam d20 somado ao atributo correspondente e modificadores aplicáveis. Em Testes de Morte utiliza-se 1d20 puro.',
    naturalAttributeCap: 7,
    attributes: [
        {
            key: 'VIT',
            name: 'Vitalidade',
            foundryKey: 'atr_vit_valor_config',
            summary: 'Resistência física, vigor orgânico e base de recuperação corporal.',
            mechanicalFocus:
                'Soma no PDV inicial, no Descanso de Campo (1d4 × VIT), redução de dano no Recuo Controlado e testes contra Dano Sonoro.',
        },
        {
            key: 'FOR',
            name: 'Força',
            foundryKey: 'atr_for_valor_config',
            summary: 'Potência muscular, impacto corpo a corpo e domínio de armas pesadas.',
            mechanicalFocus:
                'Acerto e dano com armas de Concussão/Morote, disputas de Derrubar e bônus de dano em Postura de Contra-Golpe e Ataque Imprudente.',
        },
        {
            key: 'DEX',
            name: 'Destreza',
            foundryKey: 'atr_dex_valor_config',
            summary: 'Agilidade, reflexos, velocidade de deslocamento e precisão técnica.',
            mechanicalFocus:
                'Deslocamento padrão (7m + 1m/DEX), Desengajar automático (DEX ≥ 2× DEX do inimigo), armas Manejável/Acuidade/Precisão e Furtividade.',
        },
        {
            key: 'INT',
            name: 'Inteligência',
            foundryKey: 'atr_int_valor_config',
            summary: 'Raciocínio tático, leitura de combate, análise e conhecimento técnico.',
            mechanicalFocus:
                'Usada em Finta, Redirecionamento, Fio da Abertura e disputas de percepção tática.',
        },
        {
            key: 'SAB',
            name: 'Sabedoria',
            foundryKey: 'atr_sab_valor_config',
            summary: 'Instinto, percepção sensorial, leitura de intenções e foco em mira.',
            mechanicalFocus:
                'Usada na mira da propriedade Precisão (1d20 + DEX + SAB vs 10 + DEX) e resistência contra Fintas e Furtividade.',
        },
        {
            key: 'CAR',
            name: 'Carisma',
            foundryKey: 'atr_car_valor_config',
            summary: 'Presença, persuasão, enganação e influência social ou em campo.',
            mechanicalFocus: 'Usada em Finta (INT/CAR vs SAB/INT) e interações sociais.',
        },
        {
            key: 'FDV',
            name: 'Força de Vontade',
            foundryKey: 'atr_fdv_valor_config',
            summary:
                'Determinação mental, controle da respiração e recusa em cair diante da morte.',
            mechanicalFocus:
                'Define Fôlego Máximo (2 + FDV), soma no PDR inicial e por nível (1 + FDV), CD da Explosão de Kiai e testes de Determinação Final.',
        },
    ],
    actionTypes: [
        {
            id: 'free-action',
            name: 'Ações Livres',
            frequency: 'Limitadas pelo Mestre',
            summary: 'Falas e gestos simples sem impacto mecânico direto.',
            details: [
                'Comunicação breve em combate ou gestos rápidos sem efeito mecânico direto.',
                'Habilidades específicas podem declarar uso como Ação Livre (como Oito Portões no Nv6 de Artista Marcial).',
            ],
        },
        {
            id: 'move-action',
            name: 'Ação de Movimento',
            frequency: '1 por turno',
            summary: 'Deslocamento padrão = 7m + 1m por ponto de DEX.',
            details: [
                'Movimentação que exija teste de terreno consome 2m da capacidade máxima.',
                'Pode ser combinada com Ataque para formar uma Ação Completa.',
            ],
        },
        {
            id: 'attack-action',
            name: 'Ação de Ataque',
            frequency: '1 por turno',
            summary: 'Usada para Ataque Padrão ou técnicas que exijam Ação de Ataque.',
            details: [
                'Permite realizar o ataque básico com arma empunhada ou executar técnicas compatíveis.',
            ],
        },
        {
            id: 'special-action',
            name: 'Ação Especial',
            frequency: '1 por turno',
            summary: 'Usada para técnicas de Ação Especial ou ações táticas específicas.',
            details: [
                'Exemplos de uso tático: mira com a propriedade Precisão, recarga de armas Municiadas ou Terceiro Corte (Nitoryu).',
            ],
        },
        {
            id: 'unique-action',
            name: 'Ação Única',
            frequency: 'Máximo 1 por RODADA',
            summary: 'Reservada para técnicas classificadas como Ação Única.',
            details: [
                'Limite absoluto de 1 por rodada.',
                'Nenhum buff ou efeito permite realizar mais de 1 Ação Única por rodada.',
            ],
        },
        {
            id: 'full-action',
            name: 'Ação Completa',
            frequency: '1 por turno',
            summary: 'Consome Ação de Movimento + Ação de Ataque no mesmo turno.',
            details: [
                'Permite técnicas completas ou Desengajar corpo a corpo sem sofrer Ataque de Oportunidade.',
                'Regra extra: se DEX ≥ 2 × DEX do inimigo engajado, pode Desengajar sem gastar ação.',
            ],
        },
        {
            id: 'reaction',
            name: 'Reação',
            frequency: '1',
            summary:
                'Usada para Esquiva, Bloqueio ou técnicas defensivas/reativas quando você for alvo.',
            details: [
                'Acionada em resposta a um ataque ou gatilho específico contra o personagem.',
            ],
        },
    ],
    rests: [
        {
            id: 'field-rest',
            name: 'Descanso de Campo',
            duration: '2 horas',
            pdvRecovery: '1d4 × VIT de PDV (mínimo 1d4 se VIT ≤ 0)',
            pdrRecovery: 'Metade do máximo de PDR (arredondado para baixo)',
            folegoRecovery: 'Fôlego cheio',
            exhaustionRecovery: 'Não reduz Exaustão',
            statusCleared:
                'Remove apenas status leves temporários: Amedrontado, Desequilibrado, Desorientado, Distraído, Empurrado e Surdez/Cegueira Parcial temporária.',
            notes: [
                'Se um Descanso Completo for interrompido após 2h+, conta como Descanso de Campo.',
            ],
        },
        {
            id: 'full-rest',
            name: 'Descanso Completo',
            duration: '8 horas',
            pdvRecovery: 'PDV até o máximo',
            pdrRecovery: 'PDR até o máximo',
            folegoRecovery: 'Fôlego cheio',
            exhaustionRecovery: 'Reduz 2 níveis de Exaustão',
            statusCleared: 'Remove status leves tratados.',
            notes: ['Se interrompido após 2h+, é convertido mecanicamente em Descanso de Campo.'],
        },
        {
            id: 'deep-recovery',
            name: 'Recuperação Profunda',
            duration: '24 horas ou mais',
            pdvRecovery: 'Recuperação integral com suporte seguro',
            pdrRecovery: 'Recuperação integral',
            folegoRecovery: 'Fôlego cheio',
            exhaustionRecovery: 'Conforme tratamento seguro em base',
            statusCleared:
                'Local seguro e tratamento para ferimentos graves (incluindo Dano Necrótico).',
            notes: [
                'Necessária para cura de dano Necrótico, que só cura com descanso longo ≥ 24h.',
            ],
        },
    ],
    restAntiAbuse:
        'Anti-Abuso: não é permitido acumular descansos seguidos sem nova cena de combate, perigo, missão ou avanço aprovado pelo Mestre.',
    deathAndDying: {
        brinkOfDeathTitle: 'À Beira da Morte (0 PDV)',
        brinkOfDeathEffects: [
            'Ao chegar a 0 PDV, o Exterminador fica À Beira da Morte.',
            'Fica caído, sem agir, mover, usar técnicas, manobras ou defesa.',
            'Entra na trilha de 0 / 3 Marcas de Morte.',
        ],
        deathMarksMax: 3,
        deathTestNote: 'Realizado no início do turno do personagem com 1d20 puro:',
        deathTestOutcomes: [
            {
                rollRange: '1 natural',
                label: 'Despertar Súbito',
                effect: 'Desperta com 1d4 + VIT de PDV e recebe +1 nível de Exaustão.',
                tone: 'success',
            },
            {
                rollRange: '2 – 10',
                label: 'Estabilização no Turno',
                effect: 'Estabiliza naquele turno sem acumular nova Marca de Morte.',
                tone: 'neutral',
            },
            {
                rollRange: '11 – 19',
                label: 'Agravamento',
                effect: 'Ganha +1 Marca de Morte na trilha (máximo 3).',
                tone: 'warning',
            },
            {
                rollRange: '20 natural',
                label: 'Ruptura Imediata',
                effect: 'Morreria imediatamente, podendo tentar Determinação Final.',
                tone: 'danger',
            },
        ],
        finalDeterminationTitle: 'Determinação Final',
        finalDeterminationTriggers: [
            'Atingir 3 Marcas de Morte',
            'Tirar 20 natural no Teste de Morte',
            'Receber dano enquanto está À Beira da Morte',
        ],
        finalDeterminationRequirement:
            'O jogador declara um Motivo Forte e realiza um teste de FDV contra a CD correspondente:',
        finalDeterminationCds: [
            {
                situation: 'Dano comum',
                cd: 15,
            },
            {
                situation: 'Oni forte ou golpe crítico',
                cd: 18,
            },
            {
                situation: 'Chefe de arco',
                cd: 20,
            },
        ],
        finalDeterminationOutcomes: [
            'Sucesso: volta com 1 PDV, +2 níveis de Exaustão e status Desorientado.',
            '20 natural: volta com 1d4 + VIT de PDV e +1 nível de Exaustão.',
            '1 natural ou falha: morte definitiva do personagem.',
        ],
    },
};
