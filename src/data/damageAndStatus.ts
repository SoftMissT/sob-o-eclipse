import type { DamageAndStatusData } from '../types/system';
export const DAMAGE_AND_STATUS_DATA: DamageAndStatusData = {
    damageTypes: [
        // Danos Comuns
        {
            id: 'cortante',
            name: 'Cortante',
            category: 'common',
            summary: 'Dano físico de lâminas e fios de corte.',
        },
        {
            id: 'perfurante',
            name: 'Perfurante',
            category: 'common',
            summary: 'Dano físico de estocadas, pontas, flechas e projéteis.',
        },
        {
            id: 'concussao',
            name: 'Concussão',
            category: 'common',
            summary: 'Dano físico de impacto direto, esmagamento e choque estrutural.',
        },
        // Danos Especiais
        {
            id: 'trovejante',
            name: 'Trovejante',
            category: 'special',
            summary:
                'Não pode ser reduzido por RD ou atenuações parciais; só pode ser completamente anulado.',
        },
        {
            id: 'sonoro',
            name: 'Sonoro',
            category: 'special',
            summary:
                'Não permite Esquiva nem Bloqueio; reduzido à metade com teste de VIT contra CD 10 + DEX + FDV.',
        },
        {
            id: 'dano-de-ferida',
            name: 'Dano de Ferida',
            category: 'special',
            summary: 'Reduz o PDV máximo permanentemente até tratamento adequado.',
        },
        {
            id: 'sangramento-envenenamento',
            name: 'Sangramento / Envenenamento',
            category: 'special',
            summary: 'Dano contínuo aplicado no início do turno do alvo afetado.',
            relatedStatus: 'Sangramento / Hemorragia / Envenenamento',
        },
        {
            id: 'necrotico',
            name: 'Necrótico',
            category: 'special',
            summary: 'Dano degenerativo que só pode ser curado com descanso longo ≥ 24 horas.',
        },
        // Danos Elementais
        {
            id: 'acido',
            name: 'Ácido',
            category: 'elemental',
            summary:
                'Corrói proteções e aplica o status Corroído (reduz RD ativa em -1 por acerto).',
            relatedStatus: 'Corroído',
        },
        {
            id: 'colapso',
            name: 'Colapso',
            category: 'elemental',
            summary: 'Dano elemental de ruptura severa associado ao status Colapso.',
            relatedStatus: 'Colapso',
        },
        {
            id: 'congelante',
            name: 'Congelante',
            category: 'elemental',
            summary:
                'Resfriamento extremo que impõe Hipotermia (-3m base, empilhando -1,5m até mínimo de 1,5m).',
            relatedStatus: 'Hipotermia',
        },
        {
            id: 'fogo',
            name: 'Fogo',
            category: 'elemental',
            summary: 'Combustão contínua que impõe o status Em Chamas (1d4 de dano por turno).',
            relatedStatus: 'Em Chamas',
        },
    ],
    statuses: [
        {
            id: 'vantagem',
            name: 'Vantagem',
            severity: 'positivo',
            summary: 'Condição favorável na rolagem ou situação tática.',
        },
        {
            id: 'desvantagem',
            name: 'Desvantagem',
            severity: 'tatico',
            summary: 'Condição desfavorável na rolagem ou situação tática.',
        },
        {
            id: 'sangramento-hemorragia-envenenamento',
            name: 'Sangramento / Hemorragia / Envenenamento',
            severity: 'grave',
            summary: 'Causa dano contínuo no início do turno do personagem afetado.',
        },
        {
            id: 'corroido',
            name: 'Corroído',
            severity: 'grave',
            summary: 'Reduz a Redução de Dano (RD) ativa em -1 por acerto.',
        },
        {
            id: 'em-chamas',
            name: 'Em Chamas',
            severity: 'grave',
            summary: 'Causa 1d4 de dano de Fogo por turno enquanto ativo.',
        },
        {
            id: 'resistencia',
            name: 'Resistência',
            severity: 'positivo',
            summary: 'Reduz ou mitiga o impacto de um tipo específico de dano ou efeito.',
        },
        {
            id: 'invisivel-inalvejavel',
            name: 'Invisível / Inalvejável',
            severity: 'positivo',
            summary: 'Impede detecção visual direta ou seleção como alvo comum.',
        },
        {
            id: 'vulneravel',
            name: 'Vulnerável',
            severity: 'grave',
            summary: 'Dobra o dano recebido após um acerto.',
            keyRestriction: 'NÃO impede o alvo de realizar Esquiva ou Bloqueio.',
        },
        {
            id: 'restricao-de-movimentos',
            name: 'Restrição de Movimentos',
            severity: 'tatico',
            summary: 'Limita ou impede o deslocamento livre pelo campo de combate.',
        },
        {
            id: 'hipotermia',
            name: 'Hipotermia',
            severity: 'grave',
            summary:
                'Reduz deslocamento em -3m base, empilhando -1,5m por acúmulo até o mínimo de 1,5m.',
        },
        {
            id: 'atordoamento',
            name: 'Atordoamento',
            severity: 'grave',
            summary: 'O personagem perde o próprio turno de ação.',
            keyRestriction: 'Ainda pode realizar defesas.',
        },
        {
            id: 'paralisia',
            name: 'Paralisia',
            severity: 'grave',
            summary: 'Imobilização severa que bloqueia ações motoras.',
        },
        {
            id: 'colapso-status',
            name: 'Colapso',
            severity: 'grave',
            summary: 'Estado crítico de ruptura física ou estrutural.',
        },
        {
            id: 'desequilibrado',
            name: 'Desequilibrado',
            severity: 'leve',
            summary:
                'Status leve temporário de perda de estabilidade corporal; removido em Descanso de Campo (2h).',
        },
        {
            id: 'desorientado',
            name: 'Desorientado',
            severity: 'leve',
            summary:
                'Status leve temporário de confusão sensorial (também aplicado ao voltar por Determinação Final); removido em Descanso de Campo (2h).',
        },
        {
            id: 'distraido',
            name: 'Distraído',
            severity: 'leve',
            summary:
                'Status leve temporário de atenção quebrada; removido em Descanso de Campo (2h).',
        },
        {
            id: 'empurrado',
            name: 'Empurrado',
            severity: 'leve',
            summary:
                'Status leve temporário de deslocamento forçado; removido em Descanso de Campo (2h).',
        },
        {
            id: 'fratura',
            name: 'Fratura',
            severity: 'grave',
            summary: 'Lesão óssea ou estrutural grave que exige tratamento adequado.',
        },
        {
            id: 'amedrontado',
            name: 'Amedrontado',
            severity: 'leve',
            summary:
                'Status leve temporário de abalo por medo; removido em Descanso de Campo (2h).',
        },
    ],
};
