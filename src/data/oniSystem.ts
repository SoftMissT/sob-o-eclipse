export interface MetamorfosePath {
    id: string;
    name: string;
    attribute: string;
    quote: string;
    represents: string;
    preserves: string[];
    failureRisks: string[];
}

export interface MetamorfoseBloodMod {
    source: string;
    modifier: string;
}

export interface MetamorfoseOutcome {
    id: string;
    sucessos: string;
    title: string;
    result: string;
    summary: string;
    details: string[];
}

export interface MetamorfoseCompulsion {
    name: string;
    effect: string;
}

export interface OniWeakness {
    id: string;
    name: string;
    rule: string;
    detail: string;
}

export interface OniProgressionRow {
    level: number;
    title: string;
    tier: string;
    pdvBonus: string;
    pdkBonus: string;
}

export interface OniRankTier {
    levels: string;
    rank: string;
    role: string;
}

export interface OniKekkijutsuExample {
    id: string;
    name: string;
    subtitle: string;
    cost: string;
    cd?: string;
    description: string;
    effects: string[];
    realms?: { name: string; description: string }[];
}

export const ONI_PILLARS = [
    {
        label: 'Origem Oni',
        summary:
            'Define como o Oni nasceu, seu corpo monstruoso inicial e sua fórmula base de PDV e PDK.',
    },
    {
        label: 'Especialização',
        summary:
            'Define como o Oni evolui ao longo de 20 níveis (Ranks D a SS) após sustentar sua dieta.',
    },
    {
        label: 'Kekkijutsu',
        summary:
            'Define como o sangue demoníaco se manifesta em artes sobrenaturais alimentadas por PDK.',
    },
] as const;

export const METAMORFOSE_QUOTE =
    'O sangue demoníaco não concede poder. Ele pergunta quanto de você precisa morrer para que o resto continue andando.';

export const METAMORFOSE_PATHS: MetamorfosePath[] = [
    {
        id: 'corpo',
        name: 'Corpo',
        attribute: 'VIT',
        quote: 'Meu corpo ainda é meu.',
        represents: 'O corpo tentando sobreviver à rejeição biológica do sangue.',
        preserves: ['Corpo mais estável', 'Regeneração mais limpa', 'Mutações menos caóticas'],
        failureRisks: [
            'Fome física mais intensa',
            'Marcas corporais difíceis de ocultar',
            'Regeneração dolorosa ou aparência predatória em repouso',
        ],
    },
    {
        id: 'razao',
        name: 'Razão',
        attribute: 'INT',
        quote: 'Isso é apenas poder. Eu posso compreender. Eu posso conter.',
        represents: 'Lógica, memória técnica, análise e preservação racional da identidade.',
        preserves: [
            'Memória técnica e nomes de Formas',
            'Raciocínio analítico e leitura estratégica',
            'Conhecimento de combate',
        ],
        failureRisks: [
            'Esquecer nomes ou trocar memórias de lugar',
            'Confundir aliados e inimigos',
            'Repetir estratégias antigas de forma compulsiva',
        ],
    },
    {
        id: 'instinto',
        name: 'Instinto',
        attribute: 'SAB',
        quote: 'Eu sinto onde isso está tentando entrar.',
        represents:
            'Percepção interna, alerta, lucidez e leitura do perigo dentro do próprio sangue.',
        preserves: [
            'Percepção e leitura de perigo',
            'Instinto de caça e autoconsciência corporal',
            'Sentir armadilhas, medo e intenção hostil',
        ],
        failureRisks: [
            'Ouvir fome onde há silêncio ou farejar sangue inexistente',
            'Ver antigos aliados como presas',
            'Interpretar medo como convite e reagir antes de pensar',
        ],
    },
    {
        id: 'presenca',
        name: 'Presença',
        attribute: 'CAR',
        quote: 'Meu nome ainda significa alguma coisa.',
        represents: 'Força de identidade, ego, nome, autoridade pessoal e recusa em ser apagado.',
        preserves: [
            'Nome e presença social',
            'Controle de aparência e capacidade de mentir',
            'Autoridade para comandar ou intimidar',
        ],
        failureRisks: [
            'Obsessão por ser reconhecido e vaidade monstruosa',
            'Raiva ao ser ignorado e crueldade teatral',
            'Incapacidade de admitir fraqueza',
        ],
    },
    {
        id: 'ancora',
        name: 'Âncora',
        attribute: 'FDV',
        quote: 'Existe algo que eu não vou abandonar.',
        represents: 'Promessa, ódio, amor, missão, fé ou laço emocional que impede o colapso.',
        preserves: [
            'Memórias emocionais, laços e promessas',
            'Autocontrole e resistência a controle mental',
            'Recusa em obedecer instintos imediatos',
        ],
        failureRisks: [
            'Amor vira posse; proteção vira prisão',
            'Justiça vira punição; luto vira fome',
            'Promessa vira obsessão ou crueldade',
        ],
    },
];

export const METAMORFOSE_BLOOD_MODS: MetamorfoseBloodMod[] = [
    { source: 'Oni comum ou fraco', modifier: '+0' },
    { source: 'Oni de nível 5–8', modifier: '+1' },
    { source: 'Lua Inferior / Oni nível 9–12', modifier: '+2' },
    { source: 'Lua Minguante / Oni nível 13–16', modifier: '+4' },
    { source: 'Lua Superior / Oni nível 17–19', modifier: '+5' },
    { source: 'Progenitor / Mega Boss nível 20', modifier: '+8' },
];

export const METAMORFOSE_OUTCOMES: MetamorfoseOutcome[] = [
    {
        id: 'dominio-perfeito',
        sucessos: '3+ Sucessos',
        title: 'Domínio Perfeito',
        result: 'Oni Consciente (ou Exterminador Corrompido de Elite)',
        summary: 'O personagem assimilou a transformação sem perder quem é.',
        details: [
            'Começa com PDK máximo cheio.',
            'Mantém memória, personalidade, técnicas, perícias e autocontrole.',
            'Não possui compulsão inicial obrigatória e assume aparência humana com grande precisão.',
        ],
    },
    {
        id: 'a-cicatriz',
        sucessos: '2 Sucessos',
        title: 'A Cicatriz',
        result: 'Oni Consciente com Compulsão',
        summary: 'Sobreviveu ao julgamento, mas o sangue deixou uma rachadura permanente.',
        details: [
            'Começa com PDK máximo cheio e mantém memórias principais.',
            'Mantém controle na maior parte do tempo (jogável a critério do Mestre).',
            'Escolhe 1 Compulsão obrigatória que afeta combate, interação ou decisões.',
        ],
    },
    {
        id: 'besta-acorrentada',
        sucessos: '1 Sucesso',
        title: 'A Besta Acorrentada',
        result: 'Oni Instável',
        summary: 'Não foi apagado, mas também não venceu. Preserva um laço humano quebrado.',
        details: [
            'Recebe PDK inicial normalmente e mantém fragmentos de memória.',
            'Gatilhos (crítico sofrido, 0 PDK, humano ferido, Âncora ameaçada, nome humano sob estresse ou <25% PDV) exigem Teste de Estabilidade: 1d20 + FDV (CD 15).',
            'Falha gera Frenesi por 1 rodada: ataca a criatura mais próxima (prioriza humano ferido), +FDV de dano no 1º acerto, sem ações defensivas voluntárias; ao fim recupera 1d10 + VIT PDV.',
        ],
    },
    {
        id: 'colapso-do-ego',
        sucessos: '0 Sucessos',
        title: 'Colapso do Ego',
        result: 'Oni Selvagem (NPC)',
        summary: 'O personagem morreu como pessoa; apenas o corpo continua.',
        details: [
            'O corpo se torna um Oni Selvagem controlado pelo Mestre.',
            'A ficha do personagem é encerrada, salvo decisão especial da campanha.',
        ],
    },
];

export const METAMORFOSE_COMPULSIONS: MetamorfoseCompulsion[] = [
    {
        name: 'Fome de Sangue',
        effect: 'Ao ver humano ferido, teste FDV CD 13 ou perde a Ação Única tentando se controlar.',
    },
    {
        name: 'Nome Humano',
        effect: 'Ao ouvir seu nome antigo, teste FDV CD 12 ou fica Distraído por 1 rodada.',
    },
    {
        name: 'Crueldade Ritual',
        effect: 'Quando puder finalizar um inimigo indefeso, teste FDV CD 13 para não prolongar o sofrimento.',
    },
    {
        name: 'Obediência ao Sangue',
        effect: 'Diante de Oni superior, teste FDV CD 14 para contrariar ordem direta.',
    },
    {
        name: 'Proteção Corrompida',
        effect: 'Hesita contra alguém que lembre sua antiga âncora; teste FDV CD 13 ou sofre Desvantagem no 1º ataque.',
    },
    {
        name: 'Vaidade Demoníaca',
        effect: 'Quando for humilhado publicamente, teste FDV CD 13 ou prioriza quem o insultou.',
    },
    {
        name: 'Caça Seletiva',
        effect: 'Escolhe um tipo de vítima; ao encontrá-la, teste FDV CD 14 para não abandonar outro objetivo.',
    },
];

export const ONI_WEAKNESSES: OniWeakness[] = [
    {
        id: 'sol',
        name: 'Luz Solar',
        rule: '2d10 de Dano Solar no início de cada turno sob sol direto.',
        detail: 'Permanecer sob sol direto por 3 rodadas consecutivas inicia desintegração permanente.',
    },
    {
        id: 'glicinia',
        name: 'Glicínia',
        rule: '+50% de dano e reduz cura/regeneração pela metade até o início do próximo turno.',
        detail: 'Como veneno, pode exigir teste de VIT (CD 13 + potência); falha aplica Envenenado ou Restrição de Movimento por 1 rodada.',
    },
    {
        id: 'nichirin',
        name: 'Lâmina Nichirin',
        rule: 'Impede recuperação de PDV por regeneração até o início do próximo turno.',
        detail: 'Contra Onis de nível 13+, reduz a regeneração pela metade até o próximo turno (salvo propriedade que a negue por completo).',
    },
    {
        id: 'decapitacao',
        name: 'Decapitação por Nichirin',
        rule: 'Com 0 PDV, decapitação por Nichirin causa morte permanente.',
        detail: 'Mega Bosses (nível 17+ ou 20) com exceção declarada ainda sofrem perda severa de PDK, Ação Lendária ou exposição de fraqueza.',
    },
];

export const ONI_PROGRESSION_TIERS = [
    {
        range: 'Níveis 1–6',
        label: 'Onis fora das Doze Kizuki',
        note: 'Personagens jogáveis, ameaças locais e antagonistas recorrentes.',
    },
    {
        range: 'Nível 7',
        label: 'Candidato às Doze Kizuki',
        note: 'Limiar de ascensão antes do batismo de sangue das Luas.',
    },
    {
        range: 'Níveis 8–13',
        label: 'Luas Inferiores (6ª a 1ª)',
        note: 'Chefes, rivais de arco e ameaças regionais.',
    },
    {
        range: 'Níveis 14–19',
        label: 'Luas Superiores (6ª a 1ª)',
        note: 'Forças de campanha capazes de redefinir regiões inteiras.',
    },
    {
        range: 'Nível 20',
        label: 'Rei dos Onis',
        note: 'Ameaça final ou entidade central da crônica.',
    },
] as const;

export const ONI_PROGRESSION_TABLE: OniProgressionRow[] = [
    {
        level: 1,
        title: 'Oni Recém-Transformado',
        tier: 'Fora das Kizuki',
        pdvBonus: 'Base da Origem',
        pdkBonus: 'Base da Origem',
    },
    { level: 2, title: 'Oni Faminto', tier: 'Fora das Kizuki', pdvBonus: '+1d4', pdkBonus: '+4' },
    {
        level: 3,
        title: 'Oni Sanguinário',
        tier: 'Fora das Kizuki',
        pdvBonus: '+2d4',
        pdkBonus: '+8',
    },
    {
        level: 4,
        title: 'Oni Predador',
        tier: 'Fora das Kizuki',
        pdvBonus: '+2d4 + 1d6',
        pdkBonus: '+14',
    },
    {
        level: 5,
        title: 'Oni Notório',
        tier: 'Fora das Kizuki',
        pdvBonus: '+2d4 + 2d6',
        pdkBonus: '+20',
    },
    {
        level: 6,
        title: 'Oni Aberrante',
        tier: 'Fora das Kizuki',
        pdvBonus: '+2d4 + 3d6',
        pdkBonus: '+26',
    },
    {
        level: 7,
        title: 'Candidato às Doze Kizuki',
        tier: 'Candidato',
        pdvBonus: '+4d4 + 3d6',
        pdkBonus: '+34',
    },
    {
        level: 8,
        title: 'Lua Inferior Seis',
        tier: 'Lua Inferior',
        pdvBonus: '+6d4 + 3d6',
        pdkBonus: '+42',
    },
    {
        level: 9,
        title: 'Lua Inferior Cinco',
        tier: 'Lua Inferior',
        pdvBonus: '+8d4 + 3d6',
        pdkBonus: '+62*',
    },
    {
        level: 10,
        title: 'Lua Inferior Quatro',
        tier: 'Lua Inferior',
        pdvBonus: '+8d4 + 5d6',
        pdkBonus: '+72',
    },
    {
        level: 11,
        title: 'Lua Inferior Três',
        tier: 'Lua Inferior',
        pdvBonus: '+8d4 + 7d6',
        pdkBonus: '+82',
    },
    {
        level: 12,
        title: 'Lua Inferior Dois',
        tier: 'Lua Inferior',
        pdvBonus: '+8d4 + 9d6',
        pdkBonus: '+94',
    },
    {
        level: 13,
        title: 'Lua Inferior Um',
        tier: 'Lua Inferior',
        pdvBonus: '+8d4 + 9d6 + 30 + VIT',
        pdkBonus: '+106',
    },
    {
        level: 14,
        title: 'Lua Superior Seis',
        tier: 'Lua Superior',
        pdvBonus: '+8d4 + 9d6 + 60 + (VIT × 2)',
        pdkBonus: '+120',
    },
    {
        level: 15,
        title: 'Lua Superior Cinco',
        tier: 'Lua Superior',
        pdvBonus: '+8d4 + 9d6 + 90 + (VIT × 3)',
        pdkBonus: '+134',
    },
    {
        level: 16,
        title: 'Lua Superior Quatro',
        tier: 'Lua Superior',
        pdvBonus: '+8d4 + 9d6 + 130 + (VIT × 4)',
        pdkBonus: '+150',
    },
    {
        level: 17,
        title: 'Lua Superior Três',
        tier: 'Lua Superior',
        pdvBonus: '+8d4 + 9d6 + 170 + (VIT × 5)',
        pdkBonus: '+166',
    },
    {
        level: 18,
        title: 'Lua Superior Dois',
        tier: 'Lua Superior',
        pdvBonus: '+8d4 + 9d6 + 210 + (VIT × 6)',
        pdkBonus: '+184',
    },
    {
        level: 19,
        title: 'Lua Superior Um',
        tier: 'Lua Superior',
        pdvBonus: '+8d4 + 9d6 + 250 + (VIT × 7)',
        pdkBonus: '+204',
    },
    {
        level: 20,
        title: 'Rei dos Onis',
        tier: 'Rei dos Onis',
        pdvBonus: '+8d4 + 9d6 + 300 + (VIT × 12)',
        pdkBonus: '+254',
    },
];

export const ONI_SPEC_RANK_TIERS: OniRankTier[] = [
    { levels: '1–4', rank: 'Rank D', role: 'Mutação inicial' },
    { levels: '5–8', rank: 'Rank C', role: 'Especialização funcional' },
    { levels: '9–12', rank: 'Rank B', role: 'Forma avançada' },
    { levels: '13–16', rank: 'Rank A', role: 'Forma monstruosa' },
    { levels: '17–19', rank: 'Rank S', role: 'Nível de Lua Superior' },
    { levels: '20', rank: 'Rank SS', role: 'Forma absoluta' },
];

export const ONI_KEKKIJUTSU_EXAMPLES: OniKekkijutsuExample[] = [
    {
        id: 'lagrimas-da-fenix',
        name: 'Lágrimas da Fênix',
        subtitle: 'Kijutsu: Fushichō no Namida',
        cost: '4 PDK + 3 PDK de ativação',
        cd: 'FDV · CD 10 + (CAR + SAB) do Oni',
        description:
            'Aponta na direção de um alvo e projeta uma presença demoníaca que quebra a coragem da vítima.',
        effects: ['Em falha no teste de FDV, o alvo sofre Amedrontado por 3 turnos.'],
    },
    {
        id: 'tempestade-de-destruicao',
        name: 'Tempestade de Destruição',
        subtitle: 'Kekkijutsu: Arashi no Hōkai',
        cost: '18 PDK (12 + 6)',
        description:
            'Traça um círculo no ar com o próprio sangue e dispara uma rajada devastadora de relâmpagos e estrondo.',
        effects: ['5d12 de dano Trovejante (12 PDK)', '5d4 de dano Sonoro (6 PDK)'],
    },
    {
        id: 'rikudo-rinne',
        name: "Rikudō Rin'ne",
        subtitle: 'Kekkijutsu dos Seis Reinos',
        cost: '17 PDK',
        cd: 'FDV · CD 10 + FDV do Oni',
        description:
            'Imbui sua arma com a névoa de espíritos e arranca a mente do alvo em uma viagem astral através dos 6 reinos do ciclo cármico.',
        effects: [
            'Em falha: Restrição de Movimento por 5 turnos.',
            'Ao sair da viagem astral: Amedrontado por 2 turnos.',
            'Duração do Domínio aumenta em ⌈INT / 2⌉ turnos sem custo extra de PDK; concede vantagem em testes de Bloqueio.',
        ],
        realms: [
            {
                name: 'Jigoku-kai (Submundo)',
                description:
                    'Mar de lava e montanhas espinhentas onde os presos sofrem dor indescritível.',
            },
            {
                name: 'Gaki-kai (Espíritos Famintos)',
                description:
                    'Corpos esqueléticos e fome insaciável que leva os presos a devorarem uns aos outros.',
            },
            {
                name: 'Chikushō-kai (Feras Selvagens)',
                description:
                    'Lei do mais forte: caçar para se alimentar e sobreviver aos predadores.',
            },
            {
                name: 'Shura-kai (Asuras e Guerra)',
                description: 'Sangue eterno e batalhas sem fim onde matar é rotina.',
            },
            {
                name: 'Jin-kai (Mundo dos Humanos)',
                description: 'Instabilidade extrema entre tristeza, alegria, fúria e risos.',
            },
            {
                name: 'Ten-kai (Mundo Celestial)',
                description:
                    'Aparente felicidade onde qualquer pensamento instável derruba para os outros cinco reinos.',
            },
        ],
    },
    {
        id: 'tenkuhaja-chimimoryo',
        name: 'Tenkūhaja Chimimōryō',
        subtitle: 'Kekkijutsu Espectral',
        cost: 'Definido em cena',
        description:
            'Materializa espíritos malignos em meio a múltiplas ilusões, avançando em forma espectral para atacar diretamente ou detonar em explosão.',
        effects: ['Aplica Exaustão por 2 turnos.', 'Aplica Medo por 3 turnos.'],
    },
];
