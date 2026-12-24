import type { OriginRule } from '../types/system';

export const ORIGINS_DATA: OriginRule[] = [
    {
        id: 'artista-marcial',
        rollNumber: 1,
        foundryKey: 'origem_artista_marcial',
        name: 'Artista Marcial',
        epithet: 'O Corpo de Diamante',
        accentHex: '#DC2626',
        bannerImage: '/banners/origens/org-01.webp',
        heroLine: 'A Respiração percorre ossos e tendões e se concentra no impacto.',
        basePdv: 16,
        basePdr: 10,
        summary:
            'O Corpo de Diamante — redireciona a Respiração para ossos, tendões e impacto corporal direto, lutando com ataques desarmados, manoplas, tonfas, bastões curtos, correntes leves ou armas flexíveis de curto alcance.',
        abilities: [
            {
                level: 1,
                name: 'Corpo de Diamante',
                description:
                    'Ataques desarmados contam como arma proficiente, e você pode escolher manoplas, tonfas, bastões curtos, correntes leves ou armas flexíveis de curto alcance como arma proficiente inicial. Ao acertar dois ou mais ataques no mesmo turno contra o mesmo alvo com ataque desarmado ou arma compatível, inicia uma Cadeia de Impacto: 1º acerto causa dano normal, 2º acerto +1 de dano e 3º acerto em diante +2 de dano. A cadeia termina ao errar, trocar de alvo ou usar Técnica de Respiração (não se aplica a armas longas, pesadas, de disparo ou Técnicas de Respiração).',
            },
            {
                level: 6,
                name: 'Oito Portões',
                description:
                    'Uma vez por rodada, como Ação Livre, gaste 2 PDR para abrir um portão até o fim do turno (apenas um por rodada): Portão da Força (próximo ataque corpo a corpo neste turno causa +1d6 de dano), Portão da Rocha (RD 2 contra o próximo dano físico sofrido até o início do próximo turno) ou Portão da Velocidade (mover +3m neste turno ou reposicionar-se após acertar um ataque corpo a corpo).',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'civilizado',
        rollNumber: 2,
        foundryKey: 'origem_civilizado',
        name: 'Civilizado',
        epithet: 'O Mestre da Lábia',
        accentHex: '#C69C4D',
        bannerImage: '/banners/origens/org-02.webp',
        basePdv: 10,
        basePdr: 5,
        summary:
            'O Mestre da Lábia — cresceu em ambientes sociais onde leitura de intenções, negociação e distração calculada decidem o conflito antes mesmo da lâmina.',
        abilities: [
            {
                level: 1,
                name: 'Rede de Informantes',
                description:
                    'Inicia com 2 Contatos (Submundo, Nobreza, Slayer Corps, Mercado ou Povo). Antes de uma missão (1 consulta por missão), pode consultar 1 Contato com teste social ou mental (CD 10): sucesso concede 1 informação útil sobre a missão; sucesso por 5 ou mais também concede +1 no primeiro teste relevante que use diretamente a informação; falha deixa o Contato indisponível, mal informado ou com medo; falha crítica gera complicação.',
            },
            {
                level: 6,
                name: 'Controle de Multidão',
                description:
                    'Uma vez por combate, como Ação Especial, escolha um inimigo visível ou audível a até 9m e faça um teste social ou mental contra a resistência definida pelo Mestre. Sucesso aplica um efeito: Abrir Guarda (+2 no Acerto do próximo ataque de um aliado contra o alvo), Forçar Foco (-2 no próximo ataque do alvo contra outra criatura) ou Hesitação Calculada (alvo não pode usar Reação até o início do próximo turno dele). Em falha, o alvo recebe +1 no próximo teste contra você neste combate. Criaturas sem mente racional ou incapazes de serem provocadas podem ser imunes.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'corsario',
        rollNumber: 3,
        foundryKey: 'origem_corsario',
        name: 'Corsário',
        epithet: 'Bandeira Negra',
        accentHex: '#EA580C',
        bannerImage: '/banners/origens/org-03.webp',
        basePdv: 14,
        basePdr: 7,
        summary:
            'Bandeira Negra — forjado em conveses e sobrevivência crua, transforma qualquer abertura em vantagem com armas curtas, leves, improvisadas, correntes, ganchos e truques sujos.',
        abilities: [
            {
                level: 1,
                name: 'Jūken-Ryū — A Arte do Golpe Sujo',
                description:
                    'Uma vez por turno, ao acertar um ataque corpo a corpo com arma curta, leve, flexível, improvisada ou desarmado (não se aplica a Técnicas de Respiração), reduza parte do dano para aplicar um Golpe Sujo: Areia nos Olhos (-2 dano; alvo sofre -2 no próximo teste de ataque até o fim do próximo turno dele), Joelhada Baixa (-1 dano; deslocamento do alvo -3m até o fim do próximo turno dele), Cotovelada no Plexo (-3 dano; alvo não pode usar Reações até o fim do próximo turno dele) ou Cabeçada (-3 dano; teste de resistência física CD 10 + FOR ou fica Cambaleante, sofrendo -2 na Defesa até o fim do próximo turno dele).',
            },
            {
                level: 6,
                name: 'Pólvora',
                description:
                    'Começa o combate com 0 Pólvora (máximo 3; perdida ao fim do combate). Ganha 1 carga ao aplicar Golpe Sujo com sucesso, sofrer dano de inimigo (máx. 1x por rodada) ou reduzir um inimigo a 0 PDV. Uma vez por rodada, como Ação Livre, gaste cargas: 1 Pólvora (Aposta Rápida: rerrola um teste recém-feito antes das consequências, aceitando o segundo resultado), 2 Pólvoras (Canhão Curto: próximo ataque corpo a corpo neste turno causa +1d6 de dano) ou 3 Pólvoras (Tudo ou Nada: após acertar ataque corpo a corpo, causa +1d6 de dano adicional e empurra 3m, causando +1d4 contundente se colidir com parede, objeto sólido ou outra criatura).',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'criado-ex-hashira',
        rollNumber: 4,
        foundryKey: 'origem_criado_ex_hashira',
        name: 'Criado por Ex-Hashira',
        epithet: 'O Legado Traumatizado',
        accentHex: '#B91C1C',
        bannerImage: '/banners/origens/org-04.webp',
        basePdv: 12,
        basePdr: 9,
        summary:
            'O Legado Traumatizado — treinado sob a disciplina implacável de um antigo Pilar quebrado, carregando precisão extrema e métodos cobrados no próprio corpo.',
        abilities: [
            {
                level: 1,
                name: 'Memória do Mestre',
                description:
                    'Uma vez por combate, ao rolar 1 natural em um teste de ataque, pode ignorar a falha crítica e rolar novamente (se acertar, causa dano normal; se errar, a falha crítica acontece normalmente). Além disso, enquanto estiver com metade dos seus PDV ou menos, recebe +1 em testes de ataque com sua arma proficiente.',
            },
            {
                level: 6,
                name: 'Forma Secreta',
                description:
                    'Uma vez por sessão, ao acertar um ataque com arma proficiente ou Técnica de Respiração, declara uma técnica ensinada pelo antigo mestre para causar +2d6 de dano adicional. Após resolver o ataque, você sofre 1d4 de dano irredutível. Se o ataque reduzir o alvo a 0 PDV, você recupera 1 PDR.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'descendente-perdido',
        rollNumber: 5,
        foundryKey: 'origem_descendente_perdido',
        name: 'Descendente Perdido',
        epithet: 'O Sangue Antigo',
        accentHex: '#9333EA',
        bannerImage: '/banners/origens/org-05.webp',
        basePdv: 12,
        basePdr: 10,
        summary:
            'O Sangue Antigo — portador de uma linhagem esquecida que os Onis reconhecem instintivamente, negociando com um poder ancestral que reage antes da razão.',
        abilities: [
            {
                level: 1,
                name: 'Ressonância Sanguínea',
                description:
                    'Sente perturbações no sangue quando um Oni relevante está a até 30m (indicando direção aproximada, intensidade relativa, natureza familiar/antiga/anormal ou múltiplas presenças, sem revelar identidade ou ficha). Uma vez por sessão, fora de combate, pode usar Pulso Ancestral (FDV CD 14): sucesso escolhe 1 benefício (descobrir fraqueza narrativa ou mecânica, +1 no primeiro ataque contra esse Oni na missão ou descobrir traço do Kekkijutsu/padrão de caça; sucesso crítico escolhe 2). Em falha, o Oni sente sua presença e recebe +1 no primeiro ataque ou teste hostil contra você na missão; falha crítica também causa 1d6 de dano irredutível.',
            },
            {
                level: 6,
                name: 'Marca Latente',
                description:
                    'Uma vez por combate, ao falhar em um teste de resistência contra Kekkijutsu, veneno sobrenatural, corrupção demoníaca ou efeito causado por sangue Oni, pode rolar novamente o teste (aceitando o segundo resultado). Em sucesso, recupera 1 PDR; em falha crítica, sofre 1d4 de dano irredutível.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'estrangeiro',
        rollNumber: 6,
        foundryKey: 'origem_estrangeiro',
        name: 'Estrangeiro',
        epithet: 'O Estilo Exótico',
        accentHex: '#0EA5E9',
        bannerImage: '/banners/origens/org-06.webp',
        basePdv: 13,
        basePdr: 8,
        summary:
            'O Estilo Exótico — forasteiro de técnicas incomuns, ângulos inesperados e ritmos difíceis de ler que exploram a hesitação do inimigo.',
        abilities: [
            {
                level: 1,
                name: 'Ritmo Desconhecido',
                description:
                    'Na primeira rodada de combate, recebe +2 na Defesa contra humanoides, Onis inteligentes ou criaturas capazes de interpretar padrões de luta. Uma vez por combate, ao acertar um alvo que ainda não havia sido atingido por você nesse combate, pode aplicar Movimento Exótico: Ângulo Inesperado (alvo sofre -2 na Defesa contra o próximo ataque até o início do seu próximo turno), Ritmo Quebrado (alvo sofre -2 no próximo teste de ataque até o fim do próximo turno dele) ou Passo Estranho (move 3m após o ataque sem provocar abertura óbvia). Não funciona contra criaturas sem instinto de combate ou percepção corporal.',
            },
            {
                level: 6,
                name: 'Adaptação Cultural',
                description:
                    'Uma vez por rodada, ao sofrer um ataque de um inimigo (precisa ser atingido; esquivar ou bloquear completamente não conta), registra o padrão daquele tipo de ameaça. A partir da rodada seguinte, recebe +1 na Defesa ou +1 no Acerto (escolhido ao registrar) contra inimigos do mesmo tipo. Mantém apenas 1 padrão registrado por vez (substituído ao registrar outro e perdido ao fim do combate).',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'isolado',
        rollNumber: 7,
        foundryKey: 'origem_isolado',
        name: 'Isolado',
        epithet: 'O Sobrevivente Primal',
        accentHex: '#16A34A',
        bannerImage: '/banners/origens/org-07.webp',
        basePdv: 16,
        basePdr: 4,
        summary:
            'O Sobrevivente Primal — forjado entre feras, frio e fome sem treinamento formal, sustentado por couro endurecido e instinto puro de sobrevivência.',
        abilities: [
            {
                level: 1,
                name: 'Pele Grossa',
                description:
                    'Reduz em 2 todo dano físico direto recebido (cortes, perfurações, impactos, mordidas, garras, quedas e similares). Não se aplica contra dano elemental, venenos, Kekkijutsu, dano espiritual, mental ou sobrenatural, nem efeitos sem dano físico direto.',
            },
            {
                level: 6,
                name: 'Segundo Fôlego',
                description:
                    'Uma vez por combate, quando um ataque reduziria seus PDV a 0 ou menos (exceto dano massivo que ultrapasse o limite de morte imediata), pode usar sua Reação para permanecer com 1 PDV e receber +2 no próximo ataque corpo a corpo até o fim do seu próximo turno. Após o uso, sofre -2 na Defesa até o fim do seu próximo turno.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'militar',
        rollNumber: 8,
        foundryKey: 'origem_militar',
        name: 'Militar',
        epithet: 'O Tático de Campo',
        accentHex: '#64748B',
        bannerImage: '/banners/origens/org-08.webp',
        basePdv: 13,
        basePdr: 6,
        summary:
            'O Tático de Campo — enxerga cada combate como uma campanha de posicionamento, cobertura, prioridade de alvos e coordenação de esquadrão.',
        abilities: [
            {
                level: 1,
                name: 'Ordem de Campo',
                description:
                    'Duas vezes por combate, como Ação Especial, dê uma ordem tática a um aliado (não pode escolher a si mesmo) que possa ouvi-lo a até 12m: Reposicionar (move 3m imediatamente sem gastar o próprio movimento), Foco de Ataque (+1 no próximo teste de ataque contra um alvo indicado) ou Recuar e Cobrir (+2 na Defesa até o início do próximo turno dele, desde que se afaste de um inimigo ou busque cobertura).',
            },
            {
                level: 6,
                name: 'Fogo de Cobertura',
                description:
                    'Duas vezes por combate, quando um inimigo visível declarar um ataque contra um aliado, use sua Reação para fazer um ataque com arma de disparo carregada ou pronta contra esse inimigo. Se acertar, causa o dano normal da arma e o ataque do inimigo sofre -2 no Acerto.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'monge',
        rollNumber: 9,
        foundryKey: 'origem_monge',
        name: 'Monge',
        epithet: 'O Pilar Espiritual',
        accentHex: '#D97706',
        bannerImage: '/banners/origens/org-09.webp',
        basePdv: 12,
        basePdr: 14,
        summary:
            'O Pilar Espiritual — guiado por devoção e mente serena, canaliza a Respiração para sustentar, curar e proteger aliados nos momentos mais críticos.',
        abilities: [
            {
                level: 1,
                name: 'Chama Interna',
                description:
                    'Duas vezes por combate, como Ação Especial (não pode ser usada no mesmo turno de uma Técnica de Respiração ofensiva), gaste PDR para canalizar cura ou purificação: Toque Restaurador (3 PDR: restaura 1d6 + FDV PDV de uma criatura adjacente), Purificação Menor (2 PDR: remove uma condição menor como Envenenado, Cego, Surdo ou Amedrontado de uma criatura adjacente, desde que não venha de fonte superior ou permanente) ou Autopreservação (4 PDR: restaura 1d8 + FDV PDV em si mesmo).',
            },
            {
                level: 6,
                name: 'Mantra de Proteção',
                description:
                    'Uma vez por combate, quando você ou um aliado a até 3m sofrer dano, use sua Reação para entoar um mantra e reduzir o dano recebido em 1d6 + FDV. Se essa redução impedir o alvo de cair a 0 PDV, ele recebe +1 na Defesa até o início do próximo turno dele.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'ninja',
        rollNumber: 10,
        foundryKey: 'origem_ninja',
        name: 'Ninja',
        epithet: 'A Sombra Silenciosa',
        accentHex: '#4F46E5',
        bannerImage: '/banners/origens/org-10.webp',
        basePdv: 13,
        basePdr: 14,
        summary:
            'A Sombra Silenciosa — compete em informação, infiltração e mobilidade, controlando quando o combate começa e de onde vem o primeiro golpe.',
        abilities: [
            {
                level: 1,
                name: 'Passo Fantasma',
                description:
                    'Ignora terreno difícil nos primeiros 3m de deslocamento do turno, escala superfícies simples, salta entre apoios próximos e ignora dano de queda de até 6m (havendo forma plausível de reduzir o impacto). Uma vez por combate, pode usar Desengajar ou Ficar Furtivo como Ação Livre.',
            },
            {
                level: 6,
                name: 'Ponto Cego',
                description:
                    'Uma vez por rodada, ao acertar um ataque com arma leve, curta, arremessável ou ataque desarmado (não se aplica a Técnicas de Respiração), causa +1d6 de dano adicional se pelo menos uma condição for verdadeira: o alvo ainda não agiu neste combate, você estava Furtivo, o alvo está Surpreso, o alvo está Flanqueado ou você atacou de posição elevada ou ângulo inesperado.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'samurai',
        rollNumber: 11,
        foundryKey: 'origem_samurai',
        name: 'Samurai',
        epithet: 'Honra Acima de Tudo',
        accentHex: '#E11D48',
        bannerImage: '/banners/origens/org-11.webp',
        basePdv: 14,
        basePdr: 6,
        summary:
            'Honra Acima de Tudo — soberano no duelo direto em campo aberto, usa o Bushidō como disciplina mental e marcial para manter a lâmina firme.',
        abilities: [
            {
                level: 1,
                name: 'Bushidō',
                description:
                    'Enquanto luta face a face contra um inimigo que possa vê-lo, usando uma espada como arma proficiente, recebe +1 no Acerto, além de vantagem em testes de resistência contra Medo, intimidação sobrenatural ou efeitos que tentem forçar fuga. Perde o benefício contra o alvo se atacar pelas costas, a partir de furtividade ou violando claramente o duelo direto.',
            },
            {
                level: 6,
                name: 'Iaidō — O Golpe do Desembainhar',
                description:
                    'Uma vez por combate, apenas no seu primeiro turno e com a espada embainhada, declare Iaidō antes de atacar: faz um ataque com espada com +2 no Acerto e, se acertar, maximiza apenas o dado base de dano da arma (bônus fixos e dados adicionais são rolados normalmente). Não se acumula com Técnicas de Respiração; após o Iaidō, a espada permanece desembainhada.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'tsuguko',
        rollNumber: 12,
        foundryKey: 'origem_tsuguko',
        name: 'Tsuguko',
        epithet: 'Herdeiro do Pilar',
        accentHex: '#F59E0B',
        bannerImage: '/banners/origens/org-12.webp',
        basePdv: 12,
        basePdr: 16,
        summary:
            'Herdeiro do Pilar — sucessor direto de um Hashira, moldado por repetição exaustiva para carregar o legado da Respiração adiante.',
        abilities: [
            {
                level: 1,
                name: 'Herança Viva',
                description:
                    'Escolha junto ao Mestre um Hashira mentor ou legado equivalente ligado à sua Respiração. Uma vez por combate, ao executar uma Técnica de Respiração da linhagem ensinada por esse mentor, recebe +1 no Acerto. Na primeira vez na missão em que usar uma Técnica de Respiração de um nível recém-desbloqueado, o bônus aumenta para +2 no Acerto.',
            },
            {
                level: 6,
                name: 'Sucessão Perfeita',
                description:
                    'Uma vez por sessão, ao executar uma Técnica de Respiração da sua linhagem, pode reduzir o custo dela para 0 PDR. Se a técnica acertar ou cumprir seu efeito principal, funciona normalmente; se errar ou falhar completamente, você sofre dano irredutível igual ao custo original da técnica. Não pode ser usada em técnica criada livremente por Versatilidade Criativa, a menos que o Mestre aprove que pertence ao legado do seu Hashira.',
            },
        ],
        awaitingFullPack: false,
    },
];
