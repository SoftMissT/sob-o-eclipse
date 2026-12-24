export interface BloodGiftTier {
    level: 1 | 6 | 12;
    name: string;
    effect: string;
}

export interface BloodGiftRule {
    id: string;
    rollRange: string;
    name: string;
    summary: string;
    tiers: BloodGiftTier[];
    costNote?: string;
}

export const BLOOD_GIFT_ROLL_RULE =
    'Role 1d100 duas vezes e fique com o maior resultado. Se for Descendente Perdido ou possuir condição narrativa de sangue antigo, role três vezes e fique com o maior.';

export const BLOOD_GIFTS_DATA: BloodGiftRule[] = [
    {
        id: 'sem-habilidade',
        rollRange: '01–25',
        name: 'Sem Habilidade',
        summary:
            'Sem bônus sanguíneo, sem maldição. Evolui puramente por Origem, Respiração, Especialização e escolhas.',
        tiers: [
            { level: 1, name: 'Sem Dom', effect: 'Sem bônus, sem maldição.' },
            {
                level: 6,
                name: 'Caminho Próprio',
                effect: 'Evolui por Origem, Respiração, Especialização, equipamento e decisões narrativas.',
            },
            {
                level: 12,
                name: 'Livre de Maldição',
                effect: 'Nunca sofre custo, compulsão ou fraqueza vinda de Dom do Sangue.',
            },
        ],
    },
    {
        id: 'tato-sensitivo',
        rollRange: '26–36',
        name: 'Tato Sensitivo',
        summary: 'Defesa elevada e leitura tátil de impacto e vibrações no solo.',
        tiers: [
            {
                level: 1,
                name: 'Leitura de Impacto',
                effect: '+2 Bloqueio, +1 Esquiva. Ao defender ataque corpo a corpo, o Mestre revela uma informação simples sobre o atacante.',
            },
            {
                level: 6,
                name: 'Percepção Tremossísmica',
                effect: 'Sente vibrações no solo até 9m (número e posição aproximada de criaturas no chão, mesmo ocultas/no escuro). Bônus sobe para +3 Bloqueio, +2 Esquiva.',
            },
            {
                level: 12,
                name: 'O Contra-Leitor',
                effect: 'Após defender 2× contra o mesmo inimigo, a próxima Defesa contra ele tem Vantagem e concede Resistência ao dano físico; pode gastar 2 PDR para devolver dano de Concussão igual à FOR.',
            },
        ],
        costNote:
            'Dano Sonoro e Trovejante causam +1d4 contra você; armadura pesada impõe -2 Bloqueio/Esquiva.',
    },
    {
        id: 'audicao-sobrenatural',
        rollRange: '37–47',
        name: 'Audição Sobrenatural',
        summary: 'Percepção auditiva absoluta, leitura vocal e reação antecipada pelo som.',
        tiers: [
            {
                level: 1,
                name: 'Ouvido Absoluto',
                effect: '+2 Percepção auditiva e +2 em testes sociais por voz (mentira, intenção, medo). Detecta ocultos pelo som até 9m.',
            },
            {
                level: 6,
                name: 'Escuta do Espírito',
                effect: 'Bônus sobe para +3/+3. 1×/cena, ouve a condição espiritual de uma criatura (ferida, mentindo, preparando Kekkijutsu audível, quase sem PDR).',
            },
            {
                level: 12,
                name: 'Frequência do Medo',
                effect: 'Detecção sobe para 18m. 1×/combate, Reação ao ouvir ataque contra você ou aliado: +3 Defesa. Pode gastar 1 PDR para estender Amedrontado em +1 rodada.',
            },
        ],
        costNote:
            'Dano Sonoro causa +1d4 contra você; ambientes muito ruidosos podem impor Desvantagem em SAB/INT/CAR.',
    },
    {
        id: 'visao-agucada',
        rollRange: '48–58',
        name: 'Visão Aguçada',
        summary: 'Precisão visual, leitura de postura e previsão de padrões de combate.',
        tiers: [
            {
                level: 1,
                name: 'Olho Clínico',
                effect: '+1 Acerto, +1 Esquiva, +2 Percepção visual (rastreamento, leitura labial, armadilhas, postura).',
            },
            {
                level: 6,
                name: 'Análise de Combate',
                effect: 'Após observar o mesmo inimigo por 2 rodadas, identifica seu padrão: +2 Acerto e +2 Esquiva contra ele até o fim do combate.',
            },
            {
                level: 12,
                name: 'Visão Preditiva',
                effect: '1×/combate, ao ver técnica especial/Kekkijutsu, declara "Eu vi": na próxima repetição ganha Vantagem na Defesa (aliados avisados: +2 Defesa).',
            },
        ],
        costNote:
            'Após 5 rodadas de combate, teste VIT CD 12; falha impõe -1 Acerto e -2 Percepção visual até o fim do combate.',
    },
    {
        id: 'olfato-sobrenatural',
        rollRange: '59–69',
        name: 'Olfato Sobrenatural',
        summary: 'Rastreamento olfativo, detecção de Onis a longa distância e Fio da Abertura.',
        tiers: [
            {
                level: 1,
                name: 'Nariz de Predador',
                effect: 'Vantagem em rastreamento por cheiro. Detecta Onis até 30m e identifica estado emocional (SAB CD 12).',
            },
            {
                level: 6,
                name: 'Cheiro do Intervalo',
                effect: 'Detecção sobe para 60m. Gasta 1 PDR antes de atacar para farejar a defesa do alvo (Esquiva vs Bloqueio / regeneração Oni) e ganha +1 Acerto.',
            },
            {
                level: 12,
                name: 'A Linha do Intervalo',
                effect: 'Detecção sobe para 100m (distingue comum, Lua Inferior ou Superior). 1×/combate, ignora cobertura parcial, postura defensiva e distrações visuais; +1d6 contra Oni.',
            },
        ],
        costNote:
            'Sangue intenso, fumaça, gás venenoso ou 3+ Onis exigem VIT CD 14; falha impõe Desvantagem olfativa e -1 Acerto por 1 rodada.',
    },
    {
        id: 'metamorfose-carnivora',
        rollRange: '70–80',
        name: 'Metamorfose Carnívora',
        summary: 'Mordida predatória que assimila força, propriedades demoníacas e até Kekkijutsu.',
        tiers: [
            {
                level: 1,
                name: 'Dentes da Fera',
                effect: 'Ação de Ataque (1d20 + FOR ou DEX): 1d4 + FOR Perfurante. Ao morder Oni e causar dano, ganha +1 numa Característica até o fim do combate e Resistência a Envenenamento por 1h.',
            },
            {
                level: 6,
                name: 'Assimilação',
                effect: 'Mordida sobe para 1d6 + FOR. Ao morder Oni, absorve 1 propriedade por 3 rodadas: Força (+2 dano), Regeneração (2 PDV/turno), Carapaça (RD 2 físico) ou Instinto (+1 Acerto contra o alvo).',
            },
            {
                level: 12,
                name: 'Roubo de Sangue',
                effect: 'Mordida sobe para 1d8 + FOR. 1×/sessão, ao morder Oni poderoso: VIT CD 18 para usar uma habilidade básica do Kekkijutsu dele até o fim da cena (custo em PDV); falha causa 1d8 Necrótico.',
            },
        ],
        costNote:
            'Com sangue intenso ou ao morder Oni, teste SAB CD 14 (CD 16 no Nv12); falha obriga a atacar o alvo sangrando/demoníaco mais próximo.',
    },
    {
        id: 'tsuyoi',
        rollRange: '81–91',
        name: 'Tsuyoi (O Inabalável)',
        summary:
            'Constituição sobre-humana, dano crescente quando ferido e recusa biológica à morte.',
        tiers: [
            {
                level: 1,
                name: 'Constituição de Ferro',
                effect: '+2 PDV máximo por nível (retroativo), +1 VIT e +1 FOR permanentes.',
            },
            {
                level: 6,
                name: 'Limiar de Dor Invertido',
                effect: 'Abaixo de 50% PDV: +1 dano em todos os ataques (abaixo de 25%: +3). Bônus de vida sobe para +3 PDV/nível (retroativo).',
            },
            {
                level: 12,
                name: 'Recusa Biológica',
                effect: '1×/combate, ao chegar a 0 PDV: VIT CD 15 para permanecer com 1 PDV e +2 Acerto/Defesa/resistência por 2 rodadas. Bônus sobe para +4 PDV/nível (retroativo).',
            },
        ],
        costNote:
            'Fugir ou recusar um desafio ligado ao seu valor central impõe -2 Acerto/Defesa até restaurar a honra.',
    },
    {
        id: 'marechi',
        rollRange: '92–98',
        name: 'Marechi (O Sangue Raro)',
        summary:
            'Sangue irresistível para Onis: mais PDR, vantagem ofensiva e intoxicação sanguínea.',
        tiers: [
            {
                level: 1,
                name: 'Aroma Embriagante',
                effect: '+1 PDR máximo por nível (retroativo), Vantagem no Acerto contra Onis. Onis fracos até 3m testam SAB CD 12 ou ficam Distraídos.',
            },
            {
                level: 6,
                name: 'Sangue Denso',
                effect: 'Resistência a dano Cortante. Sangrando visivelmente, Onis até 6m testam SAB CD 12 + FDV ou ficam Distraídos.',
            },
            {
                level: 12,
                name: 'Intoxicação Sanguínea',
                effect: 'Oni que ingerir seu sangue testa VIT CD 10 + FDV: falha = Atordoado 1 rodada; sucesso = +2 dano contra você por 1 rodada e fica obcecado por você.',
            },
        ],
        costNote:
            'Abaixo de 75% PDV, Onis ganham +2 Acerto contra você e tendem a priorizá-lo à distância.',
    },
    {
        id: 'oketsu',
        rollRange: '99',
        name: 'Ōketsu (O Sangue Real)',
        summary:
            'Linhagem régia com vantagem plena contra Onis, aura intimidadora e ressonância Nichirin.',
        tiers: [
            {
                level: 1,
                name: 'Presença do Sangue',
                effect: 'Vantagem no Acerto e na Defesa contra Onis. +2 PDR máximo por nível (retroativo). Sente presença Oni relevante até 30m.',
            },
            {
                level: 6,
                name: 'Aura do Sangue Real',
                effect: '1×/combate, Ação Especial: Onis até 6m testam FDV CD 10 + sua FDV; falha = Amedrontado 1 rodada (Onis fracos: 2 rodadas).',
            },
            {
                level: 12,
                name: 'Ressonância Nichirin',
                effect: 'Margem de Crítico com Nichirin contra Onis sobe +1. Ao critar um Oni, recupera 2 PDR (1×/rodada).',
            },
        ],
        costNote:
            'Após combates contra Onis, teste VIT CD 14 (CD 16 no Nv12) ou sofre 1d6 Necrótico e -1 VIT até descanso longo. Aura causa 2 Necrótico automático.',
    },
    {
        id: 'marca-do-destino',
        rollRange: '100',
        name: 'Marca do Destino',
        summary:
            'Dom raríssimo de afinidade primordial: atributo permanente elevado e detecção crescente de Onis.',
        tiers: [
            {
                level: 1,
                name: 'A Marca Dorme',
                effect: 'Escolha 1 atributo: +2 permanente. A marca pulsa quando há Onis em até 9m (sem revelar direção ou quantidade).',
            },
            {
                level: 6,
                name: 'A Marca Acorda',
                effect: 'Bônus do atributo sobe para +3 permanente. Detecta Onis em até 15m (direção geral e potência relativa). 1×/sessão, rerrola resistência falha contra Oni/Kekkijutsu.',
            },
            {
                level: 12,
                name: 'A Marca Fala',
                effect: 'Detecção sobe para 30m (direção exata, distância e patamar: comum, Lua Inferior ou Superior). Interações avançadas são reveladas quando o módulo de Marca for liberado pelo Mestre.',
            },
        ],
        costNote:
            'A partir do Nível 12, a Marca se torna impossível de ocultar em tensão ou combate, atraindo atenção prioritária de Onis poderosos.',
    },
];
