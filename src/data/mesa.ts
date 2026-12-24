export interface MesaImage {
    /** Caminho de uma imagem pública, relativo a public/. */
    file: string;
    alt: string;
}

export interface MesaMaterial {
    title: string;
    text?: string;
    image?: MesaImage;
}

export interface MesaSession {
    id: string;
    /** Data da sessão no formato YYYY-MM-DD (define a ordem no diário). */
    date: string;
    arc?: string;
    status?: 'Finalizada' | 'Próxima Sessão';
    title: string;
    summary: string;
    quote?: string;
    cover?: MesaImage;
    materials?: readonly MesaMaterial[];
}

/**
 * Catálogo público da Timeline da Mesa (sem spoilers de mestre).
 * Pareado com os banners 16:9 oficiais em public/sessoes/.
 */
export const MESA_SESSIONS: readonly MesaSession[] = [
    {
        id: 'arco0-s01',
        date: '2026-10-09',
        arc: 'Arco 0 · Toemasa: A Montanha sem Nomes',
        status: 'Finalizada',
        title: 'Sessão 01 · A Vila que Espera',
        summary:
            'A estrada que leva até Mugwi-ri parou de aparecer nos mapas comuns. Sob a chuva fria da montanha, os últimos caçadores sobem para descobrir o que restou da antiga linha da Toemasa e encontram casas fechadas, papel votivo úmido nas portas e moradores que evitam responder perguntas simples.',
        quote: 'Quem entra em Mugwi-ri percebe cedo demais que a vila já esperava por visita.',
        cover: {
            file: 'sessoes/arco0-s01.png',
            alt: 'Banner 16:9 · Arco 0 Sessão 01 — A Vila que Espera',
        },
    },
    {
        id: 'arco0-s02',
        date: '2026-10-16',
        arc: 'Arco 0 · Toemasa: A Montanha sem Nomes',
        status: 'Finalizada',
        title: 'Sessão 02 · O Sacrifício dos Giju',
        summary:
            'Depois das vielas de madeira de Mugwi-ri, o caminho abre para o concreto molhado da Base Cheonmun. O abandono ali tem marca de pressa: registros deixados pela metade, portas travadas por dentro e sinais de quem tentou segurar a frente muito antes do grupo chegar. Avançar até o Pátio de Carga significa encarar o preço pago por quem ficou para trás.',
        cover: {
            file: 'sessoes/arco0-s02.png',
            alt: 'Banner 16:9 · Arco 0 Sessão 02 — O Sacrifício dos Giju',
        },
    },
    {
        id: 'arco0-s03',
        date: '2026-10-23',
        arc: 'Arco 0 · Toemasa: A Montanha sem Nomes',
        status: 'Finalizada',
        title: 'Sessão 03 · O Han dos Burocratas do Além',
        summary:
            'Sob a montanha, a ruína dá lugar a uma rotina que nunca encerrou expediente. Túneis estreitos, galerias encharcadas e arquivos de nomes apagados mostram um subterrâneo organizado demais para ser apenas assombração. Entre a Marcha Yin e a Mina dos Nomes Mortos, o rancor tem registro, fila e toque de sino.',
        cover: {
            file: 'sessoes/arco0-s03.png',
            alt: 'Banner 16:9 · Arco 0 Sessão 03 — O Han dos Burocratas do Além',
        },
    },
    {
        id: 'arco0-s04',
        date: '2026-10-30',
        arc: 'Arco 0 · Toemasa: A Montanha sem Nomes · Encerramento do Prólogo',
        status: 'Finalizada',
        title: 'Sessão 04 · O Último Beijo da Gumiho',
        summary:
            'No nível mais fundo sob a montanha, a investigação chega ao ponto em que recuar deixa de ser opção. Entre salões parados no tempo e nove portas que oferecem o que cada um mais teme perder, a primeira linha do tempo se fecha.',
        quote: 'O prólogo termina em Mugwi-ri para que outra história possa começar sete dias antes da Seleção Final.',
        cover: {
            file: 'sessoes/arco0-s04.png',
            alt: 'Banner 16:9 · Arco 0 Sessão 04 — O Último Beijo da Gumiho',
        },
    },
    {
        id: 'arco1-s01',
        date: '2026-11-06',
        arc: 'Arco I · Retorno Sombrio',
        status: 'Finalizada',
        title: 'Sessão 01 · O Despertar',
        summary:
            'Acordar na enfermaria de Yusung deveria trazer alívio, mas os registros não fecham e a memória do que acabou de acontecer pesa mais do que o corpo aguenta explicar. Lá fora, a escola segue o calendário normal, a viagem para Seul acontece como previsto e o palco se acende sob música e luzes — até o momento em que a noite racha e lembra a todos por que eles voltaram.',
        cover: {
            file: 'sessoes/arco1-s01.png',
            alt: 'Banner 16:9 · Arco I Sessão 01 — O Despertar',
        },
    },
    {
        id: 'arco1-s02',
        date: '2026-11-13',
        arc: 'Arco I · Retorno Sombrio · 왕의 길',
        status: 'Finalizada',
        title: 'Sessão 02 · A Estrada do Rei',
        summary:
            'A Seleção começa dentro de um vagão que não deveria existir e segue por uma linha onde o destino muda a cada parada. Fome, plataformas inundadas, ecos de tempo desalinhado e a travessia pelo Véu testam quanto o grupo consegue carregar sem quebrar. Na Estrada do Rei, chegar à estação final exige decidir o que fica pelo caminho.',
        cover: {
            file: 'sessoes/arco1-s02.png',
            alt: 'Banner 16:9 · Arco I Sessão 02 — A Estrada do Rei',
        },
        materials: [
            {
                title: 'Ato I · Entrada e Fome',
                text: 'A viagem começa dentro de um vagão fora de rota, com o vento gelado invadindo pela porta aberta enquanto um eclipse vigia no escuro. Ao pisar na primeira estação, a fome passa a ditar o ritmo de cada escolha. “Quando a porta se fecha, a fome escolhe quem continua.”',
                image: {
                    file: 'sessoes/arco1-s02-ato1.png',
                    alt: 'Banner 16:9 · A Estrada do Rei — Ato I: Entrada e Fome',
                },
            },
            {
                title: 'Ato II · Água, Sangue e Linha Morta',
                text: 'A água cobre os trilhos e esconde o que ainda se move abaixo da superfície. Entre marcas frescas nas paredes e pertences largados pelo caminho, avançar pelo túnel desativado exige atravessar um território que nunca ficou vazio. “Nem toda linha morta deixa de morder.”',
                image: {
                    file: 'sessoes/arco1-s02-ato2.png',
                    alt: 'Banner 16:9 · A Estrada do Rei — Ato II: Água, Sangue e Linha Morta',
                },
            },
            {
                title: 'Ato III · Ecos e Tempo que Não Concorda',
                text: 'Os relógios deixam de concordar entre si e os vidros da plataforma devolvem mais do que a imagem de quem passa. Nessa parada, lembranças e presente ocupam o mesmo trilho, e confiar no que os olhos mostram pode custar o rumo. “O que você chama de presente quando todos os reflexos mentem?”',
                image: {
                    file: 'sessoes/arco1-s02-ato3.png',
                    alt: 'Banner 16:9 · A Estrada do Rei — Ato III: Ecos e Tempo que Não Concorda',
                },
            },
            {
                title: 'Ato IV · Fogueira e Caminho do Véu',
                text: 'No meio da travessia, uma fogueira acesa no concreto molhado abre um intervalo breve para recuperar o fôlego. Logo adiante, a bruma já anuncia a próxima passagem, e ninguém descansa de olhos totalmente fechados. “Toda trégua é uma porta; toda porta exige alguém de vigia.”',
                image: {
                    file: 'sessoes/arco1-s02-ato4.png',
                    alt: 'Banner 16:9 · A Estrada do Rei — Ato IV: Fogueira e Caminho do Véu',
                },
            },
            {
                title: 'Ato V · O Véu',
                text: 'A estação se parte diante de uma fenda clara e fria. Atravessar o Véu traz vislumbres que nenhum mapa da linha registra e coloca cada um frente a frente com o peso do que carregou até aqui. “O caminho não mostra para onde você vai; mostra quem você tem sido.”',
                image: {
                    file: 'sessoes/arco1-s02-ato5.png',
                    alt: 'Banner 16:9 · A Estrada do Rei — Ato V: O Véu',
                },
            },
            {
                title: 'Ato VI · A Seleção',
                text: 'Quatro selos acesos no chão apontam para a única saída aberta no fim da plataforma. Entre talismãs rasgados e a última barreira antes da porta, a Estrada do Rei chega ao encerramento da prova. “A saída só reconhece quem aceitou carregar a própria marca.”',
                image: {
                    file: 'sessoes/arco1-s02-ato6.png',
                    alt: 'Banner 16:9 · A Estrada do Rei — Ato VI: A Seleção',
                },
            },
        ],
    },
    {
        id: 'arco1-s03',
        date: '2026-11-20',
        arc: 'Arco I · Retorno Sombrio',
        status: 'Finalizada',
        title: 'Sessão 03 · O Preço que Devo Pagar',
        summary:
            'Quando o sol nasce sobre Seul, a cidade desperta alheia à noite que passou. O domingo em Daejeon abre uma pausa breve para respirar, guardar lembranças e acertar contas pessoais antes que a semana recomece. Entre o silêncio do templo e as promessas que já não podem ser adiadas, cada escolha cobra seu valor.',
        cover: {
            file: 'sessoes/arco1-s03.png',
            alt: 'Banner 16:9 · Arco I Sessão 03 — O Preço que Devo Pagar',
        },
    },
    {
        id: 'arco1-s04',
        date: '2026-12-11',
        arc: 'Arco I · Retorno Sombrio',
        status: 'Finalizada',
        title: 'Sessão 04 · Novos Nomes, Antigas Portas',
        summary:
            'Segunda-feira em Yuseong-gu. Depois de um fim de semana longo, o sinal da escola devolve todos aos corredores de sempre, mas o grupo já tem um novo rosto caminhando por perto. Ao cair da tarde, um convite reservado abre espaço para os primeiros passos diante das antigas portas da Toemasa.',
        cover: {
            file: 'sessoes/arco1-s04.png',
            alt: 'Banner 16:9 · Arco I Sessão 04 — Novos Nomes, Antigas Portas',
        },
    },
    {
        id: 'arco1-s05',
        date: '2026-12-18',
        arc: 'Arco I · Retorno Sombrio',
        status: 'Finalizada',
        title: 'Sessão 05 · Contrato com o Demônio Negro',
        summary:
            'Diante do salão onde os nomes antigos ainda ecoam, o grupo encara o primeiro peso real de um contrato que não aceita meias palavras.',
        cover: {
            file: 'sessoes/arco1-s05.png',
            alt: 'Banner 16:9 · Arco I Sessão 05 — Contrato com o Demônio Negro',
        },
    },
    {
        id: 'arco1-s06',
        date: '2026-12-25',
        arc: 'Arco I · Retorno Sombrio',
        status: 'Finalizada',
        title: 'Sessão 06 · O Nome que a Névoa Não Apaga',
        summary:
            'Entre as sombras do passado e os caminhos ocultos pela névoa, Han Jong-Un enfrenta forças ancestrais que desafiam os limites de sua determinação e de sua vontade de alcançar o impossível.',
        cover: {
            file: 'foundry/sessoes/ses-06.webp',
            alt: 'Banner 16:9 · Arco I Sessão 06 · O Nome que a Névoa Não Apaga',
        },
    },
    {
        id: 'arco1-s07',
        date: '2027-01-01',
        arc: 'Arco I · Retorno Sombrio · Sessão Atual',
        status: 'Próxima Sessão',
        title: 'Sessão 07 · A Chama da Verdade',
        summary:
            'Entre chamas e neve, Hwan Enko confronta forças ancestrais que colocam sua determinação à prova e desafiam o verdadeiro significado de proteger aqueles que ama.',
        cover: {
            file: 'foundry/sessoes/ses-07.jpg',
            alt: 'Banner 16:9 · Arco I Sessão 07 · A Chama da Verdade',
        },
    },
];
