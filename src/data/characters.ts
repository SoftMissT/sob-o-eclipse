export type FactionId = 'todas' | 'toemasa' | 'yusung' | 'dongbaek' | 'desconhecida';

export type CharacterStatus = 'ativo' | 'desaparecido' | 'hostil' | 'selado';

export interface FactionInfo {
    id: Exclude<FactionId, 'todas'>;
    label: string;
    hanja: string;
    hangul: string;
    note: string;
}

export interface CharacterCard {
    id: string;
    code: string;
    discovered: boolean;
    name: string;
    alias?: string;
    faction: Exclude<FactionId, 'todas'>;
    factionLabel: string;
    origin?: string;
    style?: string;
    status: CharacterStatus;
    summary: string;
    notes?: readonly string[];
    /** Caminho relativo a public/ para retrato 9:16 (opcional). */
    portrait?: string;
}

export const FACTIONS: readonly FactionInfo[] = [
    {
        id: 'toemasa',
        label: 'Toemasa',
        hanja: '退魔社',
        hangul: '퇴마사',
        note: 'Organização de extermínio atuante na Coreia contemporânea.',
    },
    {
        id: 'yusung',
        label: 'Yusung',
        hanja: '流星',
        hangul: '유성',
        note: 'Os 5 jogadores e o núcleo do Colégio Yusung em Yuseong-gu, Daejeon.',
    },
    {
        id: 'dongbaek',
        label: 'Dongbaek',
        hanja: '冬柏',
        hangul: '동백',
        note: 'Templo e tradição ancestral ligada à preservação das barreiras.',
    },
    {
        id: 'desconhecida',
        label: 'Facção ???',
        hanja: '封印',
        hangul: '봉인',
        note: 'Registros ainda não identificados ou selados pelo Mestre.',
    },
] as const;

/**
 * Catálogo público de fichas 9:16 para a tela #/fichas.
 * Regra anti-spoiler: nunca inclua termos selados ou identidades ocultas no código.
 * Entradas com `discovered: false` exibem apenas `???` e tarjas visuais.
 */
export const CHARACTER_CARDS: readonly CharacterCard[] = [
    // ── 5 JOGADORES (PCs) ──
    {
        id: 'pc-hwan-enko',
        code: 'PC · 01',
        discovered: true,
        name: 'Hwan Enko',
        alias: 'Caçador Iniciante · Yusung',
        faction: 'yusung',
        factionLabel: 'Yusung · Jogador',
        origin: 'Estudante · Retorno Sombrio',
        style: 'Lâmina Nichirin',
        status: 'ativo',
        portrait: 'personagens/hwan-enko.png',
        summary:
            'Um dos 5 protagonistas de Retorno Sombrio. Atravessou a Estrada do Rei e carrega o peso das escolhas feitas entre Seul e Daejeon.',
        notes: [
            'Presente desde o despertar na enfermaria de Yusung (Sessão 01).',
            'Aprovado na Seleção Final (Sessão 02 · Ato VI).',
        ],
    },
    {
        id: 'pc-son-min',
        code: 'PC · 02',
        discovered: true,
        name: 'Son Min',
        alias: 'Caçador Iniciante · Yusung',
        faction: 'yusung',
        factionLabel: 'Yusung · Jogador',
        origin: 'Estudante · Linhagem Son',
        style: 'Combate de linha de frente',
        status: 'ativo',
        portrait: 'personagens/son-min.png',
        summary:
            'Integrante dos 5 jogadores em Yuseong-gu. Enfrentou as seis paradas da Estrada do Rei e segue rumo às antigas portas da Toemasa.',
        notes: [
            'Aprovado na Seleção Final (Sessão 02 · Ato VI).',
            'Registro público verificado para consulta rápida em mesa.',
        ],
    },
    {
        id: 'pc-jong-un',
        code: 'PC · 03',
        discovered: true,
        name: 'Han Jong-Un',
        alias: 'Caçador Iniciante da Névoa',
        faction: 'yusung',
        factionLabel: 'Yusung · Jogador',
        origin: 'Estudante · Retorno Sombrio',
        style: 'Respiração da Névoa',
        status: 'ativo',
        portrait: 'personagens/han-jong-un.png',
        summary:
            'Um dos 5 protagonistas que atravessaram a Estrada do Rei. Equilibra disciplina marcial e presença constante nas vigílias em Daejeon.',
        notes: ['Acompanhou o grupo desde o Despertar (Sessão 01).'],
    },
    {
        id: 'pc-kim-min-jae',
        code: 'PC · 04',
        discovered: true,
        name: 'Kim Min-jae',
        alias: 'Caçador Iniciante · Metal e Sangue',
        faction: 'yusung',
        factionLabel: 'Yusung · Jogador',
        origin: 'Estudante · Yuseong-gu',
        style: 'Combate tático de campo',
        status: 'ativo',
        portrait: 'personagens/kim-min-jae.png',
        summary:
            'Um dos 5 jogadores ligados à rotina escolar de Yusung e às decisões do domingo em Daejeon. Equilibra a vida civil e o chamado da vigília.',
        notes: ['Sobrevivente da Seleção (Sessão 02 · A Estrada do Rei).'],
    },
    {
        id: 'pc-seong-hwan-ryu',
        code: 'PC · 05',
        discovered: true,
        name: 'Ryu Seong-hwan',
        alias: 'Caçador Iniciante · Magma',
        faction: 'yusung',
        factionLabel: 'Yusung · Jogador',
        origin: 'Estudante · Retorno Sombrio',
        style: 'Respiração do Magma',
        status: 'ativo',
        portrait: 'personagens/ryu-seong-hwan.png',
        summary:
            'Quinto integrante dos jogadores na linha de frente de Retorno Sombrio. Caminha com o grupo diante das antigas portas da Toemasa.',
        notes: ['Registro ativo para o Arco I · Sessão 04.'],
    },

    // ── COMANDO TOEMASA DESCOBERTO EM MESA ──
    {
        id: 'npc-ji-hye-fukuko',
        code: 'CMD · 8ª DIV',
        discovered: true,
        name: 'Ji-hye Fukuko',
        alias: 'Capitã da 8ª Divisão · Cardeal Norte',
        faction: 'toemasa',
        factionLabel: 'Toemasa · 8ª Divisão',
        origin: 'Inteligência, Arquivos e Contrainteligência',
        style: 'Respiração do Tempo · Cimitarras Gêmeas',
        status: 'ativo',
        portrait: 'personagens/ji-hye-fukuko.webp',
        summary:
            'Capitã da 8ª Divisão da Toemasa e Cardeal Norte. Comanda inteligência institucional, integridade de registros e contrainteligência portando suas cimitarras de ouro e prata.',
        notes: [
            '“Uma estrutura perfeita não salva uma pessoa quando o inesperado acontece.”',
            'Única usuária conhecida da Respiração do Tempo.',
        ],
    },
    {
        id: 'npc-kang-jinhyuk',
        code: 'CMD · 6ª DIV',
        discovered: true,
        name: 'Kang Jinhyuk',
        alias: 'Capitão da 6ª Divisão · Capitão do Trovão',
        faction: 'toemasa',
        factionLabel: 'Toemasa · 6ª Divisão',
        origin: 'Arsenal, Forja e Engenharia de Combate',
        style: 'Respiração do Trovão',
        status: 'ativo',
        portrait: 'personagens/kang-jinhyuk.webp',
        summary:
            'Capitão da 6ª Divisão da Toemasa, responsável pelo Bastião das Forjas, armamentos, relíquias e engenharia de combate.',
        notes: [
            '“A diferença entre um gênio e um idiota é simples: o gênio sabe quando apostar.”',
            'Atua também na Câmara das Urnas.',
        ],
    },
    {
        id: 'npc-alice-von-ataraxia',
        code: 'V-CMD · 6ª DIV',
        discovered: true,
        name: 'Alice von Ataraxia',
        alias: 'Vice-Capitã da 6ª Divisão',
        faction: 'toemasa',
        factionLabel: 'Toemasa · 6ª Divisão',
        origin: 'Arsenal e Engenharia de Combate',
        style: 'Respiração do Sangue · Espada Longa',
        status: 'ativo',
        portrait: 'personagens/alice-von-ataraxia.webp',
        summary:
            'Oficial de segundo comando da 6ª Divisão da Toemasa sob o Capitão Kang Jinhyuk. Porta uma espada longa europeia de aço vermelho e uniforme atravessado por veios escarlates.',
    },
    {
        id: 'npc-han-daewi',
        code: 'CMD · 4ª DIV',
        discovered: true,
        name: 'Han Daewi',
        alias: 'Capitão da 4ª Divisão',
        faction: 'toemasa',
        factionLabel: 'Toemasa · 4ª Divisão',
        origin: 'Defesa e Fortificação',
        style: 'Respirações da Tartaruga e do Cristal',
        status: 'ativo',
        portrait: 'personagens/han-daewi.webp',
        summary:
            'Capitão da 4ª Divisão da Toemasa, especialista em defesa prolongada e sustentação de linha. Combatente de assinatura desarmada e presença discreta de comando.',
        notes: [
            '“Eu não preciso que ninguém veja o peso que eu carrego. Só preciso garantir que ele não caia sobre quem não consegue suportar.”',
        ],
    },
    {
        id: 'npc-yoo-mira',
        code: 'V-CMD · 4ª DIV',
        discovered: true,
        name: 'Yoo Mira',
        alias: 'Vice-Capitã da 4ª Divisão · A Flor da Muralha',
        faction: 'toemasa',
        factionLabel: 'Toemasa · 4ª Divisão',
        origin: 'Defesa e Fortificação',
        style: 'Espada tradicional & coordenação defensiva',
        status: 'ativo',
        portrait: 'personagens/yoo-mira.webp',
        summary:
            'Vice-Capitã da 4ª Divisão da Toemasa. Coordena fortificação, setores, reservas e manutenção de posição ao lado do Capitão Han Daewi.',
        notes: [
            '“Uma muralha não é forte porque nunca cede. É forte porque sabe onde distribuir o peso.”',
        ],
    },
    {
        id: 'npc-kyrgios-rodgraim',
        code: 'V-CMD · 5ª DIV',
        discovered: true,
        name: 'Kyrgios Rodgraim',
        alias: 'Vice-Capitão da 5ª Divisão',
        faction: 'toemasa',
        factionLabel: 'Toemasa · 5ª Divisão',
        origin: 'Formação, Doutrina e Avaliação',
        style: 'Doutrina & Eletro-combate',
        status: 'ativo',
        portrait: 'personagens/kyrgios-rodgraim.webp',
        summary:
            'Vice-Capitão da 5ª Divisão da Toemasa no Quartel da Formação, responsável pela avaliação, doutrina e desenvolvimento tático dos caçadores.',
    },

    // ── OUTROS PERSONAGENS (ELENCO ESSENCIAL, YUSUNG, TOEMASA & DONGBAEK) ──
    {
        id: 'npc-kwon-seong-jin',
        code: 'NPC · 02',
        discovered: true,
        name: 'Kwon Seong-jin',
        alias: 'Elenco Essencial · Retorno Sombrio',
        faction: 'toemasa',
        factionLabel: 'Toemasa',
        origin: 'Contato-chave de campanha',
        style: 'Vigilância e suporte',
        status: 'ativo',
        portrait: 'personagens/kwon-seong-jin.webp',
        summary:
            'Figura recorrente do elenco essencial de Retorno Sombrio, ligada aos acontecimentos que cercam o grupo em Daejeon.',
    },
    {
        id: 'npc-park-seungah',
        code: 'NPC · 03',
        discovered: true,
        name: 'Park Seungah',
        alias: 'Elenco Essencial · Yusung',
        faction: 'yusung',
        factionLabel: 'Yusung',
        origin: 'Colégio Yusung',
        style: 'Vida civil & vínculos',
        status: 'ativo',
        portrait: 'personagens/park-seungah.webp',
        summary:
            'Presença marcante nos corredores do Colégio Yusung e no cotidiano que o grupo tenta proteger após o despertar.',
    },
    {
        id: 'npc-valeria-reyes',
        code: 'NPC · 04',
        discovered: true,
        name: 'Valeria Reyes',
        alias: 'Elenco Essencial · Yusung',
        faction: 'yusung',
        factionLabel: 'Yusung',
        origin: 'Colégio Yusung',
        style: 'Atletismo & campo',
        status: 'ativo',
        portrait: 'personagens/valeria-reyes.webp',
        summary:
            'Integrante do elenco essencial próxima ao núcleo estudantil de Yuseong-gu, com presença constante nas cenas de transição.',
    },
    {
        id: 'npc-kang-si-woo',
        code: 'NPC · 05',
        discovered: true,
        name: 'Kang Si-woo',
        alias: 'Elenco Essencial · Daejeon',
        faction: 'yusung',
        factionLabel: 'Yusung',
        origin: 'Núcleo urbano · Daejeon',
        style: 'Observação',
        status: 'ativo',
        portrait: 'personagens/kang-si-woo.webp',
        summary:
            'Contato recorrente do elenco essencial em Daejeon, envolvido nos desdobramentos entre o colégio e a cidade.',
    },
    {
        id: 'npc-han-gi-tae',
        code: 'NPC · 06',
        discovered: true,
        name: 'Han Gi-tae',
        alias: 'Diretor · Colégio Yusung',
        faction: 'yusung',
        factionLabel: 'Yusung',
        origin: 'Administração escolar',
        style: 'Gestão institucional',
        status: 'ativo',
        portrait: 'personagens/han-gi-tae.webp',
        summary:
            'Diretor do Colégio Yusung em Yuseong-gu. Mantém a rotina e o calendário escolar funcionando mesmo quando a noite cobra seu preço.',
    },
    {
        id: 'npc-park-seo-yun',
        code: 'NPC · 07',
        discovered: true,
        name: 'Park Seo-yun',
        alias: 'Vice-Diretora · Colégio Yusung',
        faction: 'yusung',
        factionLabel: 'Yusung',
        origin: 'Administração escolar',
        style: 'Disciplina e organização',
        status: 'ativo',
        portrait: 'personagens/park-seo-yun.webp',
        summary:
            'Vice-diretora atenta aos horários, faltas e desvios dos alunos do Colégio Yusung.',
    },
    {
        id: 'npc-kang-yu-gyeom',
        code: 'NPC · 08',
        discovered: true,
        name: 'Kang Yu-gyeom',
        alias: 'Staff de Operações · Toemasa',
        faction: 'toemasa',
        factionLabel: 'Toemasa',
        origin: 'Organização Toemasa',
        style: 'Coordenação operacional',
        status: 'ativo',
        portrait: 'personagens/kang-yu-gyeom.png',
        summary:
            'Oficial ligado ao staff de operações da Toemasa, conectado aos protocolos formais diante das antigas portas.',
    },
    {
        id: 'npc-baek-ji-ho',
        code: 'NPC · 09',
        discovered: true,
        name: 'Baek Ji-ho',
        alias: 'Guardião · Templo Dongbaek',
        faction: 'dongbaek',
        factionLabel: 'Dongbaek',
        origin: 'Templo Dongbaek',
        style: 'Tradição marcial',
        status: 'ativo',
        portrait: 'personagens/baek-ji-ho.png',
        summary:
            'Representante ligado ao Templo Dongbaek e ao silêncio ancestral que envolve as promessas feitas em Daejeon.',
    },
    {
        id: 'npc-yoon-tae-min',
        code: 'NPC · 10',
        discovered: true,
        name: 'Yoon Tae-min',
        alias: 'Templo Dongbaek · Elenco Essencial',
        faction: 'dongbaek',
        factionLabel: 'Dongbaek',
        origin: 'Templo Dongbaek',
        style: 'Disciplina tradicional',
        status: 'ativo',
        portrait: 'personagens/yoon-tae-min.png',
        summary:
            'Presença associada à tradição Dongbaek e ao elenco essencial que acompanha o desenrolar do Arco I.',
    },

    // ── REGISTROS SELADOS (ANTI-SPOILER) ──
    {
        id: 'arq-unknown-01',
        code: 'ARQ · ??',
        discovered: false,
        name: '???',
        faction: 'desconhecida',
        factionLabel: '???',
        status: 'selado',
        summary: 'Registro classificado pelo Mestre. Aguardando descoberta em sessão.',
    },
    {
        id: 'arq-unknown-02',
        code: 'ARQ · ??',
        discovered: false,
        name: '???',
        faction: 'desconhecida',
        factionLabel: '???',
        status: 'selado',
        summary: 'Identidade e afiliação ocultas até investigação em mesa.',
    },
    {
        id: 'arq-unknown-03',
        code: 'ARQ · ??',
        discovered: false,
        name: '???',
        faction: 'toemasa',
        factionLabel: 'Toemasa · ???',
        status: 'desaparecido',
        summary: 'Dossiê censurado. Liberação condicionada ao progresso da campanha.',
    },
] as const;
