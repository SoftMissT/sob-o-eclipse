import type { OriginRule, SpecializationRule } from '../types/system';

/** 20 Arquétipos/Origens de Oni (d20) — liberados com o Dossiê Oni. */
export const ONI_ORIGINS_DATA: OriginRule[] = [
    {
        id: 'oni-origem-passado-triste',
        rollNumber: 1,
        foundryKey: 'oni_origem_passado_triste',
        name: 'Passado Triste',
        epithet: 'Arquétipo Oni · d20 #01',
        accentHex: '#B91C1C',
        bannerImage: '/banners/oni-origens/oni-org-01.webp',
        factionTrack: 'oni',
        heroLine: 'Você se tornou Oni após uma perda, abandono, humilhação ou sofrimento profundo.',
        basePdv: 22,
        basePdr: 2,
        summary:
            'Você se tornou Oni após uma perda, abandono, humilhação ou sofrimento profundo. A transformação não foi glória. Foi uma segunda chance deformada.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Provocar Misericórdia',
                description:
                    'Você pode fazer testes de caça usando CAR. Além disso, uma vez por combate, ao receber dano que reduziria você a 0 PDV, pode fazer um teste de CAR contra o resultado de acerto que causou o dano. Sucesso: fica com 1 PDV.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Lamento Vivo',
                description:
                    'Custo: 3 PDK Ação: Ação Especial Alcance: 9m Teste: FDV do alvo contra CD 10 + CAR do Oni Escolha uma criatura que possa ver. O Oni manifesta a dor que restou de sua vida humana, forçando o alvo a encarar culpa, pena ou hesitação. Falha: o alvo fica Amedrontado até o início do próximo turno do Oni. Se o alvo já estiver Amedrontado, ele fica Distraído em vez disso. Sucesso: o alvo resiste ao efeito.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-personalidade-maligna',
        rollNumber: 2,
        foundryKey: 'oni_origem_personalidade_maligna',
        name: 'Personalidade Maligna',
        epithet: 'Arquétipo Oni · d20 #02',
        accentHex: '#DC2626',
        bannerImage: '/banners/oni-origens/oni-org-02.webp',
        factionTrack: 'oni',
        heroLine: 'Você já preferia o caos antes da transformação.',
        basePdv: 16,
        basePdr: 3,
        summary:
            'Você já preferia o caos antes da transformação. O sangue de Muzan não criou sua crueldade: apenas tirou dela as últimas limitações humanas.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Fúria do Mal',
                description:
                    'Quando causar um acerto crítico em um Exterminador, role: 1d20 + CAR Se o resultado for maior que 15, o alvo fica Amedrontado pelos próximos 2 turnos.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Prazer Cruel',
                description:
                    'Custo: 3 PDK Ação: Ação Especial Alcance: 9m Teste: FDV do alvo contra CD 10 + CAR do Oni Escolha uma criatura que tenha sofrido dano neste combate. O Oni explora a dor do alvo com palavras, gestos ou presença assassina. Falha: o alvo fica Amedrontado até o início do próximo turno do Oni. Se o alvo já estiver Amedrontado, o próximo ataque do Oni contra ele antes do fim do turno recebe +2 na rolagem de acerto. Sucesso: o alvo resiste ao efeito.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-rastreador-de-sangue',
        rollNumber: 3,
        foundryKey: 'oni_origem_rastreador_de_sangue',
        name: 'Rastreador de Sangue',
        epithet: 'Arquétipo Oni · d20 #03',
        accentHex: '#991B1B',
        bannerImage: '/banners/oni-origens/oni-org-03.webp',
        factionTrack: 'oni',
        heroLine: 'Você já sabia encontrar o que fugia antes da transformação.',
        basePdv: 20,
        basePdr: 1,
        summary:
            'Você já sabia encontrar o que fugia antes da transformação. Como Oni, seus sentidos se tornaram fome organizada. Sangue, medo, suor e passos contam histórias que os outros não conseguem ouvir.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Guiado pelo Medo',
                description:
                    'Quando caçar em cidades ou vilarejos à noite, recebe +2 em testes para encontrar humanos. Além disso, um acerto crítico no teste de caça permite encontrar um Marechi automaticamente.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Faro da Presa Ferida',
                description:
                    'Custo: 2 PDK Ação: Ação Especial Alcance: 12m Alvo: uma criatura que o Oni possa ver ou que tenha sofrido dano neste combate O Oni fixa o cheiro, o ritmo da respiração e o medo do alvo. Até o início do próximo turno do Oni, o próximo ataque contra esse alvo recebe +2 na rolagem de acerto. Se o alvo sair da linha de visão antes disso, o Oni ainda sabe a direção geral para onde ele foi até o fim da rodada. Esta habilidade não revela automaticamente criaturas Invisíveis ou Inalvejáveis. Ela apenas preserva o rastro.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-genio-do-mal',
        rollNumber: 4,
        foundryKey: 'oni_origem_genio_do_mal',
        name: 'Gênio do Mal',
        epithet: 'Arquétipo Oni · d20 #04',
        accentHex: '#7C3AED',
        bannerImage: '/banners/oni-origens/oni-org-04.webp',
        factionTrack: 'oni',
        heroLine: 'Você transformou a fome em método.',
        basePdv: 20,
        basePdr: 2,
        summary:
            'Você transformou a fome em método. Onde outros Onis atacam por impulso, você observa, calcula e força o inimigo a cometer o erro certo.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Racionalidade',
                description:
                    'Uma vez por combate, você pode analisar o ambiente e descobrir um ponto de vantagem narrativo do cenário, sem teste. Após isso, recebe +3 na próxima rolagem ligada diretamente a essa análise. Se essa rolagem ultrapassar 20, mesmo sem 20 natural ou margem natural de crítico, ela causa dano crítico. Se essa rolagem também for um crítico natural ou crítico pela margem da arma, você pode quebrar a arma do oponente com esse ataque, além de causar o dano.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Cálculo Predatório',
                description:
                    'Custo: 3 PDK Ação: Ação Especial Alcance: 12m Teste: INT do Oni contra CD 8 + SAB do alvo Escolha uma criatura que possa ver. O Oni observa postura, respiração, ritmo e vício de defesa do alvo. Sucesso: até o início do próximo turno do Oni, o próximo ataque do Oni contra esse alvo recebe +2 na rolagem de acerto. Sucesso por 5 ou mais: além do +2, o alvo fica Desequilibrado contra esse ataque. Falha: o alvo não sofre efeito.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-adepto-das-trevas',
        rollNumber: 5,
        foundryKey: 'oni_origem_adepto_das_trevas',
        name: 'Adepto das Trevas',
        epithet: 'Arquétipo Oni · d20 #05',
        accentHex: '#4C1D95',
        bannerImage: '/banners/oni-origens/oni-org-05.webp',
        factionTrack: 'oni',
        heroLine: 'Você nasceu para a Arte de Sangue.',
        basePdv: 19,
        basePdr: 4,
        summary:
            'Você nasceu para a Arte de Sangue. Sua carne é útil, mas seu verdadeiro poder está no sangue profano que obedece antes mesmo de você entender completamente o que ele quer fazer.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Arte de Sangue',
                description:
                    'Você começa com um Kekkijutsu já no Nível 1. Quando chegar ao Nível 3, em vez de aprender seu primeiro Kekkijutsu, você ganha uma técnica derivada, melhoria, forma alternativa ou ampliação temática do Kekkijutsu inicial, com aprovação do Mestre.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Canalização Profana',
                description:
                    'Custo: 2 PDK Ação: Ação Especial Duração: até o fim do turno atual Ao usar Canalização Profana, escolha um dos efeitos abaixo para o próximo Kekkijutsu usado neste turno: * recebe +1 na rolagem de acerto; * aumenta a CD do Kekkijutsu em +1; * reduz o custo do Kekkijutsu em 1 PDK, mínimo 1. Você só pode escolher um efeito por uso. Esta habilidade só pode ser usada 1 vez por turno.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-exterminador-corrompido',
        rollNumber: 6,
        foundryKey: 'oni_origem_exterminador_corrompido',
        name: 'Exterminador Corrompido',
        epithet: 'Arquétipo Oni · d20 #06',
        accentHex: '#E11D48',
        bannerImage: '/banners/oni-origens/oni-org-06.webp',
        factionTrack: 'oni',
        heroLine: 'Você era um Exterminador antes da queda.',
        basePdv: 30,
        basePdr: 2,
        summary:
            'Você era um Exterminador antes da queda. Ainda lembra das Formas, dos treinamentos, dos nomes dos antigos aliados e das fraquezas dos Onis. Agora está do outro lado. Um Exterminador só se torna Exterminador Corrompido se sobreviver ao Julgamento do Sangue com pelo menos 1 sucesso. Com 0 sucessos, ele vira um Oni selvagem comum, controlado pelo Mestre.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Respiração Profanada',
                description:
                    'Você mantém suas técnicas de Respiração conhecidas. O custo dessas técnicas passa a ser pago com PDK em vez de PDR. As técnicas de Respiração Profanada causam o tipo de dano original da técnica e também Dano Necrótico. Divida o dano da forma mais simples possível. Se a divisão quebrar, arredonde a parte Necrótica para baixo.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Memória do Caçador',
                description:
                    'Custo: 3 PDK Ação: Ação Especial Duração: até o fim do turno atual Escolha uma criatura que use Respiração ou uma arma que você conheça. Até o fim do turno, você recebe +2 na próxima rolagem contra esse alvo. Essa rolagem pode ser: * ataque; * Esquiva; * Bloqueio; * teste para resistir a uma técnica; * teste para identificar padrão de combate. Se o alvo já foi seu aliado, mestre, aluno ou companheiro de missão, o bônus aumenta para +3. Esta habilidade só pode ser usada 1 vez por turno.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-oni-comum',
        rollNumber: 7,
        foundryKey: 'oni_origem_oni_comum',
        name: 'Oni Comum',
        epithet: 'Arquétipo Oni · d20 #07',
        accentHex: '#64748B',
        bannerImage: '/banners/oni-origens/oni-org-07.webp',
        factionTrack: 'oni',
        heroLine: 'Você não foi escolhido por destino, linhagem ou grande trauma.',
        basePdv: 18,
        basePdr: 8,
        summary:
            'Você não foi escolhido por destino, linhagem ou grande trauma. O sangue demoníaco encontrou apenas medo, fome e instinto de sobrevivência. Você é o tipo mais simples de Oni. E é exatamente por isso que ainda é perigoso.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Regeneração Sombria',
                description:
                    'No início de cada um dos seus turnos, você recupera: 2 PDV Essa regeneração não acontece se você sofreu dano de Nichirin, Glicínia ou Solar desde o seu último turno.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Frenesi de Fome',
                description:
                    'Custo: 2 PDK Ação: Ação de Ataque Alvo: uma criatura adjacente Você realiza um ataque desarmado com mordida, garra ou golpe predatório. Se acertar, causa o dano normal do seu ataque desarmado e recupera: 1 PDK Se o alvo estiver com metade ou menos do PDV máximo, você recupera: 2 PDK Esta habilidade só recupera PDK se causar dano.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-oni-da-corte-palida',
        rollNumber: 8,
        foundryKey: 'oni_origem_oni_da_corte_palida',
        name: 'Oni da Corte Pálida',
        epithet: 'Arquétipo Oni · d20 #08',
        accentHex: '#94A3B8',
        bannerImage: '/banners/oni-origens/oni-org-08.webp',
        factionTrack: 'oni',
        heroLine: 'Você nasceu da autoridade corrompida.',
        basePdv: 18,
        basePdr: 18,
        summary:
            'Você nasceu da autoridade corrompida. Antes da transformação, já sabia mandar, julgar, manipular ou governar. Como Oni, sua presença não ameaça: ela decreta.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Aura de Majestade',
                description:
                    'Inimigos a até 9m recebem -1 em rolagens de acerto contra você enquanto puderem ver ou ouvir sua presença. Criaturas Amedrontadas por você recebem -2 em vez de -1. Esta passiva não afeta criaturas sem mente consciente.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Édito de Sangue',
                description:
                    'Custo: 3 PDK Ação: Ação Especial Alcance: 9m Teste: FDV do alvo contra CD 10 + CAR do Oni Escolha uma criatura que possa ver e ouvir você. O Oni pronuncia uma ordem carregada de autoridade demoníaca. Falha: o alvo fica Distraído até o início do próximo turno do Oni. Falha por 5 ou mais: o alvo também sofre -2 na próxima rolagem de Defesa feita antes do início do próximo turno do Oni. Sucesso: o alvo resiste completamente.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-oni-da-mare-negra',
        rollNumber: 9,
        foundryKey: 'oni_origem_oni_da_mare_negra',
        name: 'Oni da Maré Negra',
        epithet: 'Arquétipo Oni · d20 #09',
        accentHex: '#0F766E',
        bannerImage: '/banners/oni-origens/oni-org-09.webp',
        factionTrack: 'oni',
        heroLine: 'Você não pertence totalmente à terra nem ao mar.',
        basePdv: 20,
        basePdr: 17,
        summary:
            'Você não pertence totalmente à terra nem ao mar. O sangue demoníaco se misturou a algo profundo, úmido e antigo. Em terreno seco, você ainda é perigoso. Em água, lama ou chuva, você vira ambiente.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Natureza Anfíbia',
                description:
                    'Você não sofre penalidades de terreno em água, lama, areia molhada ou superfícies escorregadias. Além disso, enquanto estiver em terreno úmido, molhado ou aquático, recebe: +1 em Esquiva Se sofrer dano Solar, Fogo ou dano causado por Lâmina Nichirin, perde esse bônus de +1 em Esquiva até o início do seu próximo turno.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Maré de Caça',
                description:
                    'Custo: 3 PDK Ação: Ação Especial Duração: até o início do próximo turno Escolha uma das formas abaixo. Mar Calmo Até o início do próximo turno, você recebe: +2 em Bloqueio Além disso, o próximo ataque corpo a corpo que acertar você antes do início do seu próximo turno causa -2 de dano final. Mar Violento Até o início do próximo turno, seu próximo ataque corpo a corpo recebe: +2 na rolagem de acerto Se esse ataque acertar, você pode empurrar o alvo 3m. Se o alvo colidir com obstáculo sólido, sofre 1d6 de dano de Concussão.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-oni-da-raiz-podre',
        rollNumber: 10,
        foundryKey: 'oni_origem_oni_da_raiz_podre',
        name: 'Oni da Raiz Podre',
        epithet: 'Arquétipo Oni · d20 #10',
        accentHex: '#65A30D',
        bannerImage: '/banners/oni-origens/oni-org-10.webp',
        factionTrack: 'oni',
        heroLine: 'Você não é apenas um Oni.',
        basePdv: 23,
        basePdr: 16,
        summary:
            'Você não é apenas um Oni. É um pedaço de ambiente corrompido que aprendeu a andar. Sua carne parece madeira podre, metal oxidado, raízes negras e óleo escuro. Onde você pisa, o terreno começa a morrer.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Pele de Casca Férrea',
                description:
                    'Você recebe -2 de dano final contra danos Cortante, Perfurante e Concussão. Essa redução não se aplica contra dano Fogo, Solar, Ácido ou dano causado por Lâmina Nichirin. Se sofrer dano de Fogo, você recebe +1d4 de dano adicional.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Jardim Maldito',
                description:
                    'Custo: 4 PDK Ação: Ação Completa Área: raio de 6m centrado em você Duração: 3 rodadas Raízes negras, fungos e matéria apodrecida tomam o campo. A área se torna Terreno Difícil para inimigos. A primeira vez por rodada que um inimigo iniciar o turno dentro da área ou entrar nela, ele deve fazer: 1d20 + VIT contra CD 10 + FDV do Oni Falha: o alvo sofre 1d4 de dano Venenoso. Falha por 5 ou mais: além do dano, o alvo fica com Restrição de Movimentos até o início do próximo turno dele. Aliados do Oni não são afetados pelo terreno, se o Oni permitir.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-oni-da-realidade-distorcida',
        rollNumber: 11,
        foundryKey: 'oni_origem_oni_da_realidade_distorcida',
        name: 'Oni da Realidade Distorcida',
        epithet: 'Arquétipo Oni · d20 #11',
        accentHex: '#9333EA',
        bannerImage: '/banners/oni-origens/oni-org-11.webp',
        factionTrack: 'oni',
        heroLine: 'Sua transformação não quebrou apenas o corpo.',
        basePdv: 17,
        basePdr: 20,
        summary:
            'Sua transformação não quebrou apenas o corpo. Quebrou a forma como o mundo é percebido ao seu redor. Você distorce distância, sombra, som, reflexo e presença. Inimigos não sabem se estão vendo você, uma lembrança, um clone ou o próprio medo tomando forma.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Espelho da Loucura',
                description:
                    'No início do combate, escolha INT ou SAB como seu Atributo de Distorção. Uma vez por rodada, quando um ataque contra você errar, você pode criar 1 Clone Ilusório adjacente. Você pode manter um número máximo de Clones Ilusórios igual ao seu Atributo de Distorção. Clones Ilusórios: * não possuem PDV; * desaparecem se forem atingidos; * não causam dano; * não bloqueiam movimento; * servem apenas para confundir ataques contra você. Quando uma criatura atacar você enquanto houver pelo menos 1 Clone Ilusório ativo, role 1d10. Se o resultado for igual ou menor que o número de Clones Ilusórios ativos, o ataque atinge um clone em vez de você. O clone atingido desaparece.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Ruptura da Percepção',
                description:
                    'Custo: 4 PDK Ação: Ação Especial Alcance: 9m Teste: SAB do alvo contra CD 10 + INT ou SAB do Oni Escolha uma criatura que possa ver. O Oni força o alvo a enxergar uma versão impossível do campo de batalha. Falha: o alvo fica Confuso até o início do próximo turno do Oni. Falha por 5 ou mais: além de Confuso, o alvo também fica Amedrontado até o início do próximo turno do Oni. Sucesso: o alvo resiste ao efeito. Criaturas sem mente consciente são imunes a esta habilidade.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-oni-da-tela-do-submundo',
        rollNumber: 12,
        foundryKey: 'oni_origem_oni_da_tela_do_submundo',
        name: 'Oni da Tela do Submundo',
        epithet: 'Arquétipo Oni · d20 #12',
        accentHex: '#C026D3',
        bannerImage: '/banners/oni-origens/oni-org-12.webp',
        factionTrack: 'oni',
        heroLine: 'Você não mata por ódio.',
        basePdv: 18,
        basePdr: 20,
        summary:
            'Você não mata por ódio. Mata porque acredita que a morte é alívio. Sua Arte não parece combate comum. Parece ritual, pintura, julgamento ou despedida. O campo ao seu redor fica pesado, silencioso e difícil de atravessar com vontade intacta.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Atelier da Morte',
                description:
                    'Inimigos a até 9m de você sentem o peso cerimonial da sua presença. Uma vez por rodada, quando uma criatura dentro dessa área declarar um ataque contra você, ela deve fazer: 1d20 + FDV contra CD 10 + CAR do Oni Falha: o ataque sofre Desvantagem. Sucesso: o ataque acontece normalmente. Criaturas Amedrontadas, Distraídas ou Desorientadas fazem esse teste com -1.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Retrato da Alma',
                description:
                    'Custo: 4 PDK Ação: Ação de Ataque Alcance: 12m Teste: ataque com FDV contra Defesa do alvo O Oni pinta, escreve ou marca a essência do alvo no ar. O corpo entende a sentença antes da mente. Acerto: causa 1d8 + FDV de Dano Necrótico. Além disso, o alvo recebe Regeneração Suprimida até o início do próximo turno do Oni. Se o alvo já estiver com Regeneração Suprimida, o dano aumenta em +1d6. Erro: nada acontece.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-oni-de-outras-terras',
        rollNumber: 13,
        foundryKey: 'oni_origem_oni_de_outras_terras',
        name: 'Oni de Outras Terras',
        epithet: 'Arquétipo Oni · d20 #13',
        accentHex: '#D97706',
        bannerImage: '/banners/oni-origens/oni-org-13.webp',
        factionTrack: 'oni',
        heroLine: 'Você veio de fora do padrão que os Caçadores conhecem.',
        basePdv: 18,
        basePdr: 19,
        summary:
            'Você veio de fora do padrão que os Caçadores conhecem. Seu corpo, sua técnica e sua forma de pensar não seguem a lógica dos Onis locais. Você vence porque aparece onde não deveria estar, ataca por ângulos errados e transforma distância em erro do inimigo.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Dissonância Atmosférica',
                description:
                    'Inimigos a até 6m de você recebem -1 em testes de SAB ligados à percepção, leitura de movimento ou previsão de ataque. Além disso, uma vez por rodada, quando um inimigo entra nessa área pela primeira vez, ele deve fazer: 1d20 + SAB contra CD 10 + INT do Oni Falha: o alvo fica Desorientado até o início do próximo turno dele. Sucesso: o alvo resiste.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Fenda do Outro Mundo',
                description:
                    'Custo: 3 PDK Ação: Ação Especial ou Reação Alcance: 9m Escolha um dos efeitos abaixo. Salto Impossível Você se teletransporta para um ponto visível a até 9m. Esse deslocamento não gera Ataque de Oportunidade. Corte Redirecionado Quando for alvo de um ataque corpo a corpo, ataque à distância ou técnica que use rolagem de acerto, você pode usar sua Reação para distorcer a trajetória. Role: 1d20 + INT contra CD 10 + SAB do atacante Sucesso: o ataque sofre -2 na rolagem de acerto. Sucesso por 5 ou mais: além disso, você pode se mover 3m sem gerar Ataque de Oportunidade. Falha: o ataque acontece normalmente.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-oni-transfigurado',
        rollNumber: 14,
        foundryKey: 'oni_origem_oni_transfigurado',
        name: 'Oni Transfigurado',
        epithet: 'Arquétipo Oni · d20 #14',
        accentHex: '#EA580C',
        bannerImage: '/banners/oni-origens/oni-org-14.webp',
        factionTrack: 'oni',
        heroLine: 'Você rejeitou a estabilidade da própria forma.',
        basePdv: 24,
        basePdr: 16,
        summary:
            'Você rejeitou a estabilidade da própria forma. Seu corpo não é uma anatomia fixa, mas uma proposta em constante mutação. Bocas, olhos, juntas, ossos e músculos surgem onde são necessários. Golpes certeiros falham porque o ponto vital que deveriam atingir já não está mais ali.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Anatomia Amorfa',
                description:
                    'Acertos críticos contra você ainda acertam automaticamente, mas não dobram o dano final. Essa passiva não funciona contra: * Dano Solar; * Lâmina Carmesim; * Dano de Ferida; * efeitos que ignorem regeneração demoníaca. Além disso, uma vez por rodada, quando sofrer dano Cortante, Perfurante ou Concussão, você pode reduzir o dano final em: 1 + VIT',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Membros Extensíveis',
                description:
                    'Custo: 3 PDK Ação: Ação de Ataque Alcance: 6m Teste: ataque com FOR ou DEX contra Defesa do alvo Você reconstrói braços, garras, ossos ou tendões em tempo real para atacar além do alcance normal. Acerto: causa o dano normal do seu ataque desarmado. Além disso, escolha um efeito: * puxa o alvo 3m em sua direção; * empurra o alvo 3m; * deixa o alvo Desequilibrado até o próximo ataque recebido. Erro: nada acontece.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-oni-do-eco-eterno',
        rollNumber: 15,
        foundryKey: 'oni_origem_oni_do_eco_eterno',
        name: 'Oni do Eco Eterno',
        epithet: 'Arquétipo Oni · d20 #15',
        accentHex: '#0284C7',
        bannerImage: '/banners/oni-origens/oni-org-15.webp',
        factionTrack: 'oni',
        heroLine: 'Você carrega vozes que nunca terminaram de morrer.',
        basePdv: 18,
        basePdr: 19,
        summary:
            'Você carrega vozes que nunca terminaram de morrer. Sua presença não é barulho comum. É luto transformado em som: nomes repetidos, últimas palavras, gritos antigos e sussurros que tornam difícil saber de onde o perigo vem.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Vozes Sem Fim',
                description:
                    'Inimigos a até 9m recebem -1 em testes de SAB ligados à audição, percepção de movimento ou localização. Além disso, inimigos dentro dessa área não podem receber bônus de aliados por comandos verbais, gritos de aviso ou coordenação falada, a menos que passem em: 1d20 + SAB contra CD 10 + FDV do Oni Essa passiva não afeta criaturas surdas ou sem audição.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Chamado dos Mortos',
                description:
                    'Custo: 3 PDK Ação: Ação Especial Alcance: 9m Teste: FDV do alvo contra CD 10 + FDV do Oni Escolha uma criatura que possa ouvir você. As vozes ao redor repetem nomes, culpas ou lembranças que não pertencem totalmente ao alvo, mas ainda assim encontram rachaduras. Falha: o alvo fica Desorientado até o início do próximo turno do Oni. Falha por 5 ou mais: o alvo também sofre Surdez Parcial até o início do próximo turno do Oni. Sucesso: o alvo resiste ao efeito. Criaturas sem audição ou imunes a efeitos sonoros ignoram esta habilidade.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-espirito-ceifador',
        rollNumber: 16,
        foundryKey: 'oni_origem_espirito_ceifador',
        name: 'Espírito Ceifador',
        epithet: 'Arquétipo Oni · d20 #16',
        accentHex: '#475569',
        bannerImage: '/banners/oni-origens/oni-org-16.webp',
        factionTrack: 'oni',
        heroLine: 'Você nasceu perto demais da morte.',
        basePdv: 20,
        basePdr: 18,
        summary:
            'Você nasceu perto demais da morte. Coveiro, carrasco, médico de guerra, sacerdote funerário, sobrevivente de massacre ou alguém que passou tempo demais contando cadáveres. O sangue demoníaco não criou em você uma fome comum. Criou um ofício. Você não caça como animal. Você registra nomes.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Nome no Registro',
                description:
                    'No início do combate, escolha uma criatura viva que você possa ver. Essa criatura se torna o Nome Registrado. Contra o Nome Registrado, você recebe: +1 em rolagens de acerto Se o Nome Registrado estiver com metade ou menos do PDV máximo, o bônus aumenta para: +2 em rolagens de acerto Você só pode ter um Nome Registrado por vez. Se o Nome Registrado cair a 0 PDV ou morrer, você pode escolher outro Nome Registrado no início do seu próximo turno.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Chamada do Além',
                description:
                    'Custo: 3 PDK Ação: Ação Especial Alcance: 9m Alvo: Nome Registrado Teste: FDV do alvo contra CD 10 + FDV do Oni Você chama o nome espiritual do alvo. Por um instante, ele sente como se a própria morte tivesse reconhecido sua presença. Falha: o alvo fica Desorientado até o início do próximo turno do Oni. Falha por 5 ou mais: além de Desorientado, o alvo não pode usar Reação até o início do próximo turno do Oni. Sucesso: o alvo resiste ao efeito. Se o Oni acertar o Nome Registrado no mesmo turno em que ele falhou nesse teste, o ataque causa +1d6 de Dano Necrótico.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-oni-da-chama-negra',
        rollNumber: 17,
        foundryKey: 'oni_origem_oni_da_chama_negra',
        name: 'Oni da Chama Negra',
        epithet: 'Arquétipo Oni · d20 #17',
        accentHex: '#F97316',
        bannerImage: '/banners/oni-origens/oni-org-17.webp',
        factionTrack: 'oni',
        heroLine: 'Você nasceu do que o fogo não conseguiu apagar.',
        basePdv: 20,
        basePdr: 19,
        summary:
            'Você nasceu do que o fogo não conseguiu apagar. Seu corpo carrega marcas de cinza, brasas escuras e calor morto. A chama que você manifesta não ilumina. Ela escurece, corrói e impede que a carne lembre como se curar.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Cinzas que Permanecem',
                description:
                    'Quando você causa dano de Fogo ou Necrótico em uma criatura, ela recebe -1 na próxima cura de PDV que receber antes do início do seu próximo turno. Contra Onis ou criaturas com regeneração, esse efeito aplica Regeneração Suprimida até o início do seu próximo turno. Esse efeito só pode afetar a mesma criatura 1 vez por rodada.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Brasa Negra',
                description:
                    'Custo: 3 PDK Ação: Ação de Ataque Alcance: 9m Teste: ataque com FDV contra Defesa do alvo Você dispara ou espalha uma chama escura que não queima como fogo comum. Ela gruda na carne e apaga a recuperação do corpo. Acerto: causa 1d8 + FDV de Dano de Fogo. Além disso, o alvo deve fazer: 1d20 + VIT contra CD 10 + FDV do Oni Falha: o alvo fica Em Chamas até o início do próximo turno dele. Se o alvo já estiver com Regeneração Suprimida, o dano aumenta em +1d6. Erro: nada acontece.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-vampiro-de-linhagem',
        rollNumber: 18,
        foundryKey: 'oni_origem_vampiro_de_linhagem',
        name: 'Vampiro de Linhagem',
        epithet: 'Arquétipo Oni · d20 #18',
        accentHex: '#BE123C',
        bannerImage: '/banners/oni-origens/oni-org-18.webp',
        factionTrack: 'oni',
        heroLine: 'Você não é apenas um Oni faminto.',
        basePdv: 19,
        basePdr: 20,
        summary:
            'Você não é apenas um Oni faminto. Sua transformação refinou a sede em linhagem, elegância e domínio. Para você, sangue não é só alimento. É herança, vínculo, dívida e autoridade. Você caça como nobre. Você bebe como rito.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Sangue Nobre',
                description:
                    'Quando acertar uma mordida contra uma criatura viva, você recupera +1 PDK adicional além da recuperação normal de PDK por alimentação em combate. Se o alvo estiver com Sangramento, recupera +2 PDK adicionais em vez de +1. Além disso, você recebe +1 em testes de CAR contra criaturas que já tenham visto sua verdadeira forma vampírica e sobrevivido.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Comando Hemático',
                description:
                    'Custo: 3 PDK Ação: Ação Especial Alcance: 9m Alvo: uma criatura viva que esteja sangrando, ferida ou que tenha sofrido dano seu neste combate Teste: FDV do alvo contra CD 10 + CAR do Oni Você força o sangue do alvo a hesitar dentro do próprio corpo. Falha: o alvo fica Distraído até o início do próximo turno do Oni. Falha por 5 ou mais: além de Distraído, o alvo não pode usar Reação até o início do próximo turno do Oni. Sucesso: o alvo resiste ao efeito. Criaturas sem sangue ou sem corpo físico são imunes a esta habilidade.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-monarca-demoniaco',
        rollNumber: 19,
        foundryKey: 'oni_origem_monarca_demoniaco',
        name: 'Monarca Demoníaco',
        epithet: 'Arquétipo Oni · d20 #19',
        accentHex: '#CA8A04',
        bannerImage: '/banners/oni-origens/oni-org-19.webp',
        factionTrack: 'oni',
        heroLine: 'Você não nasceu apenas para sobreviver.',
        basePdv: 22,
        basePdr: 20,
        summary:
            'Você não nasceu apenas para sobreviver. Nasceu para governar. Sua transformação demoníaca organizou a fome em autoridade. Outros monstros caçam. Você conquista, comanda e transforma o campo de batalha em território sob sua vontade. Mesmo recém-transformado, há algo em você que parece exigir obediência.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Autoridade Soberana',
                description:
                    'No início do combate, escolha uma criatura inimiga que você possa ver. Ela se torna o Alvo do Decreto. Uma vez por rodada, quando você ou um aliado a até 9m acertar o Alvo do Decreto, o ataque causa: +1 de dano Se quem acertou for um Oni, servo, subordinado ou criatura sob seu comando direto, o bônus aumenta para: +2 de dano Você só pode ter um Alvo do Decreto por vez. Se o Alvo do Decreto cair a 0 PDV ou morrer, você pode escolher um novo alvo no início do seu próximo turno.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Ordem do Monarca',
                description:
                    'Custo: 4 PDK Ação: Ação Especial Alcance: 9m Alvo: você ou um aliado que possa ver, ouvir ou sentir sua presença Você impõe uma ordem carregada de autoridade demoníaca. Escolha um dos efeitos: * o alvo recebe +2 na próxima rolagem de acerto contra o Alvo do Decreto; * o alvo recebe +2 na próxima Esquiva ou Bloqueio antes do início do seu próximo turno; * o alvo pode se mover 3m sem gerar Ataque de Oportunidade. Se o alvo for Oni, servo, subordinado ou criatura sob seu comando direto, o custo desta habilidade é reduzido para: 3 PDK Esta habilidade não concede ação extra. Ela apenas fortalece ou reposiciona uma peça sob sua autoridade.',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-origem-demonio-de-linhagem-infernal',
        rollNumber: 20,
        foundryKey: 'oni_origem_demonio_de_linhagem_infernal',
        name: 'Demônio de Linhagem Infernal',
        epithet: 'Arquétipo Oni · d20 #20',
        accentHex: '#DC2626',
        bannerImage: '/banners/oni-origens/oni-org-20.webp',
        factionTrack: 'oni',
        heroLine: 'Você não é apenas um Oni.',
        basePdv: 21,
        basePdr: 20,
        summary:
            'Você não é apenas um Oni. Sua transformação organizou a fome em pacto, hierarquia e linhagem infernal. Você enxerga aliados como membros de uma casa. Inimigos como peças fora do tabuleiro. E o campo de batalha como um salão onde sua autoridade deve ser reconhecida.',
        abilities: [
            {
                level: 1,
                name: 'Passiva · Casa Infernal',
                description:
                    'No início do combate, escolha 1 aliado a até 9m. Esse aliado se torna sua Peça Infernal. Uma vez por rodada, quando sua Peça Infernal acertar uma criatura que você já atacou neste combate, ela causa: +1 de dano Se a Peça Infernal for Oni, servo, familiar, criatura pactuada ou subordinado direto, o bônus aumenta para: +2 de dano Você só pode ter 1 Peça Infernal por vez. Se a Peça Infernal cair a 0 PDV, você pode escolher outra no início do seu próximo turno.',
            },
            {
                level: 6,
                name: 'Habilidade 1 · Ordem da Peça',
                description:
                    'Custo: 3 PDK Ação: Ação Especial Alcance: 9m Alvo: sua Peça Infernal Você fortalece a função da sua Peça Infernal até o início do seu próximo turno. Escolha um efeito: * a Peça recebe +2 na próxima rolagem de acerto; * a Peça recebe +2 na próxima Esquiva ou Bloqueio; * a Peça pode se mover 3m sem gerar Ataque de Oportunidade. Esta habilidade não concede ação extra. Ela apenas fortalece ou reposiciona sua Peça Infernal. > 📂 [[Especializações de Oni]]',
            },
        ],
        awaitingFullPack: false,
    },
];

/** 10 Especializações (Classes) de Oni — liberadas com o Dossiê Oni. */
export const ONI_SPECIALIZATIONS_DATA: SpecializationRule[] = [
    {
        id: 'oni-classe-artista-marcial',
        foundryKey: 'oni_classe_artista_marcial',
        name: 'Artista Marcial',
        epithet: 'Especialização Oni · #01',
        accentHex: '#DC2626',
        bannerImage: '/banners/oni-classes/oni-cls-01.webp',
        factionTrack: 'oni',
        summary:
            'Artista Marcial é a Especialização de Onis cujo corpo demoníaco evolui para combate desarmado técnico. Este Oni não é apenas forte. Ele entende ritmo, postura, distância, intenção e fraqueza corporal. Cada golpe é uma leitura. Cada defesa é uma resposta. Cada erro do inimigo vira abertura.',
        ranks: [
            {
                rank: 'C',
                title: 'Nv 1 · Postura Predatória',
                description:
                    'Passiva Você recebe +1 em ataques desarmados contra criaturas que já tenham atacado você neste combate. Esse bônus só se aplica uma vez por rodada contra a mesma criatura. ---',
            },
            {
                rank: 'B',
                title: 'Nv 5 · Leitura de Postura',
                description:
                    'Reação Custo: 2 PDK Ação: Reação Gatilho: você é alvo de um ataque corpo a corpo de uma criatura que possa ver Você lê ombros, respiração, base e intenção do atacante. Receba: +2 em Esquiva ou Bloqueio contra esse ataque Você escolhe Esquiva ou Bloqueio no momento da defesa. ---',
            },
            {
                rank: 'A',
                title: 'Nv 10 · Contra-Golpe',
                description:
                    'Reação Custo: 3 PDK Ação: Reação Gatilho: uma criatura erra um ataque corpo a corpo contra você Você responde no espaço deixado pelo erro. Cause ao atacante: FOR de dano de Concussão Se o atacante for sua Marca de Duelo, o dano aumenta para: FOR + 1d6 de dano de Concussão Esse efeito não exige rolagem de ataque. ---',
            },
            {
                rank: 'S',
                title: 'Nv 15 · Sequência Demoníaca',
                description:
                    'Passiva Uma vez por turno, se acertar um ataque desarmado contra uma criatura, o próximo ataque desarmado contra essa mesma criatura antes do fim do seu próximo turno recebe: +1 na rolagem de acerto Se esse próximo ataque acertar, causa: +1d6 de dano de Concussão ---',
            },
            {
                rank: 'SS',
                title: 'Nv 20 · Forma Suprema do Punho',
                description:
                    'Forma Suprema Custo: 15 PDK Ação: Ação Completa Duração: 3 rodadas Limite: 1 vez por combate Você assume a forma máxima da Especialização Artista Marcial. Durante a duração, recebe: +2 FOR +2 DEX +2 em ataques desarmados +1d8 de dano de Concussão em ataques desarmados imunidade a Desequilibrado imunidade a Derrubado Além disso, uma vez durante esta forma, quando acertar sua Marca de Duelo com ataque desarmado, pode converter o dano adicional da Especialização em Dano de Impacto. Se fizer isso, o alvo deve fazer: 1d20 + VIT contra CD 10 + FOR do Oni Falha: o alvo fica Atordoado até o início do próximo turno dele. Sucesso: sofre o dano normalmente, mas não fica Atordoado. Esta forma termina imediatamente se o Oni sofrer Dano Solar decisivo, decapitação válida, Glicínia extrema, Lâmina Vermelha ou Carmesim, ou uma condição narrativa que destrua o centro marcial do corpo demoníaco. ---',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-classe-cacador-noturno',
        foundryKey: 'oni_classe_cacador_noturno',
        name: 'Caçador Noturno',
        epithet: 'Especialização Oni · #02',
        accentHex: '#475569',
        bannerImage: '/banners/oni-classes/oni-cls-02.webp',
        factionTrack: 'oni',
        summary:
            'Caçador Noturno é a Especialização de Onis cujo corpo demoníaco evolui para perseguição, emboscada e execução. Este Oni não precisa vencer no primeiro golpe. Ele observa, fareja, segue, isola e espera o momento em que a presa comete o erro final. Um Caçador Noturno vence quando fugir deixa de ser uma opção.',
        ranks: [
            {
                rank: 'C',
                title: 'Nv 1 · Faro Predatório',
                description:
                    'Passiva Você recebe +2 em testes de SAB para rastrear criaturas que estejam: id="9wxg2d" feridas sangrando amedrontadas exaustas com cheiro conhecido por você Esse bônus funciona por até 24 horas após o alvo deixar o rastro. O Mestre pode reduzir ou negar esse bônus se o rastro for apagado por chuva intensa, fogo, água corrente, ambiente saturado ou efeito sobrenatural. ---',
            },
            {
                rank: 'B',
                title: 'Nv 5 · Passo de Abate',
                description:
                    'Passiva Uma vez por rodada, quando acertar um ataque corpo a corpo, você pode se mover: id="v25war" 3m sem gerar Ataque de Oportunidade Esse movimento deve cumprir uma das funções abaixo: id="snl6ep" aproximar-se de uma presa reposicionar-se para continuar atacando sair de alcance imediato de um inimigo bloquear rota de fuga ---',
            },
            {
                rank: 'A',
                title: 'Nv 10 · Corte de Retirada',
                description:
                    'Passiva Uma vez por rodada, quando sua Presa Marcada se afastar voluntariamente de você, seu próximo ataque contra ela antes do fim do seu próximo turno causa: id="9tpiwx" +1d6 de dano Se esse ataque acertar, a Presa Marcada também sofre: id="3s9psi" -1,5m de deslocamento até o início do próximo turno dela Esse efeito representa tendões cortados, medo de fuga ou pressão de perseguição. ---',
            },
            {
                rank: 'S',
                title: 'Nv 15 · Emboscada Superior',
                description:
                    'Passiva O dano de Emboscada Cruel aumenta para: id="a07dyb" +2d6 Se o alvo também estiver com metade ou menos do PDV máximo, o dano adicional aumenta para: id="ozys20" +3d6 Além disso, quando Emboscada Cruel causar dano, o alvo sofre -1 na próxima rolagem de ataque contra você antes do início do próximo turno dele. ---',
            },
            {
                rank: 'SS',
                title: 'Nv 20 · Predador Absoluto',
                description:
                    'Forma Suprema Custo: 15 PDK Ação: Ação Completa Duração: 3 rodadas Limite: 1 vez por combate Você assume a forma máxima da Especialização Caçador Noturno. Durante a duração, recebe: id="ezdzld" +2 DEX +2 SAB +3m de deslocamento +2 em testes para rastrear +1 em Esquiva Além disso, sua Presa Marcada sofre: id="xtfcfd" -2 em Defesa contra seus ataques não pode se esconder de você por meios comuns não pode receber benefício de cobertura parcial contra ataques corpo a corpo seus Uma vez por rodada, quando acertar sua Presa Marcada, você causa: id="b0m3ai" +1d8 de dano adicional Esse dano é do mesmo tipo do ataque usado. Esta forma termina imediatamente se o Oni sofrer Dano Solar decisivo, decapitação válida, Glicínia extrema, Lâmina Vermelha ou Carmesim, ou uma condição narrativa que apague completamente o rastro da presa. ---',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-classe-espadachim-profano',
        foundryKey: 'oni_classe_espadachim_profano',
        name: 'Espadachim Profano',
        epithet: 'Especialização Oni · #03',
        accentHex: '#991B1B',
        bannerImage: '/banners/oni-classes/oni-cls-03.webp',
        factionTrack: 'oni',
        summary:
            'Espadachim Profano é a Especialização de Onis cujo corpo demoníaco evolui em torno de armas. Este Oni não luta como um espadachim humano. A arma não é apenas ferramenta. É extensão do sangue, da fome e da memória muscular demoníaca. Espadas, foices, lanças, correntes, naginatas, machados, lâminas duplas ou armas deformadas podem servir como foco desta Especialização.',
        ranks: [
            {
                rank: 'C',
                title: 'Nv 1 · Arma Vinculada',
                description:
                    'Passiva Escolha uma arma corpo a corpo. Essa arma se torna sua Arma Vinculada. Enquanto empunhar sua Arma Vinculada, você recebe: id="jxjtz6" +1 em rolagens de acerto com essa arma Se a arma for destruída, roubada ou perdida, você pode vincular uma nova arma após uma cena de alimentação, manutenção ou ritual de sangue. Você só pode ter uma Arma Vinculada por vez. ---',
            },
            {
                rank: 'B',
                title: 'Nv 5 · Corte de Reação',
                description:
                    'Reação Custo: 2 PDK Ação: Reação Gatilho: uma criatura erra um ataque corpo a corpo contra você Alcance: alcance da sua Arma Vinculada Você responde no espaço deixado pela falha. Faça um ataque padrão com sua Arma Vinculada contra o atacante. Esse ataque não pode ativar outro contra-ataque. ---',
            },
            {
                rank: 'A',
                title: 'Nv 10 · Corte de Sangue Menor',
                description:
                    'Ativa Custo: 4 PDK Ação: Ação de Ataque Área: linha de 6m Teste: DEX dos alvos contra CD 10 + DEX ou FDV do Oni Você projeta um corte de sangue condensado em linha reta. Falha: o alvo sofre: id="92xx42" 1d8 + FDV de dano Cortante Sucesso: sofre metade do dano. Esse ataque não aplica bônus da Arma Vinculada, a menos que uma habilidade diga o contrário. ---',
            },
            {
                rank: 'S',
                title: 'Nv 15 · Corte de Execução',
                description:
                    'Passiva Uma vez por turno, quando acertar uma criatura com metade ou menos do PDV máximo usando sua Arma Vinculada, causa: id="4gz0uu" +1d8 de dano Cortante Se o alvo estiver Desequilibrado ou Distraído, o dano adicional pode ser Necrótico em vez de Cortante. ---',
            },
            {
                rank: 'SS',
                title: 'Nv 20 · Espada Demoníaca Suprema',
                description:
                    'Forma Suprema Custo: 15 PDK Ação: Ação Completa Duração: 3 rodadas Limite: 1 vez por combate Você assume a forma máxima da Especialização Espadachim Profano. Durante a duração, sua Arma Vinculada se torna uma extensão perfeita do seu corpo demoníaco. Você recebe: id="tf9ad7" +2 DEX +2 FOR +2 em ataques com Arma Vinculada +2d8 de dano Cortante uma vez por turno ignora resistência física comum não pode ser desarmado por meios comuns Além disso, uma vez durante esta forma, quando acertar um ataque com Arma Vinculada, você pode transformar o corte em Execução Profana. O alvo deve fazer: id="nc1rv7" 1d20 + VIT contra CD 10 + FDV do Oni Falha: recebe Regeneração Suprimida por 2 rodadas. Falha por 5 ou mais: além disso, o dano adicional de +2d8 desta forma se torna Necrótico. Sucesso: sofre o dano normalmente, mas não recebe Regeneração Suprimida. Esta forma termina imediatamente se o Oni sofrer Dano Solar decisivo, decapitação válida, Glicínia extrema, Lâmina Vermelha ou Carmesim, ou uma condição narrativa que destrua a Arma Vinculada. ---',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-classe-marionetista',
        foundryKey: 'oni_classe_marionetista',
        name: 'Marionetista',
        epithet: 'Especialização Oni · #04',
        accentHex: '#7C3AED',
        bannerImage: '/banners/oni-classes/oni-cls-04.webp',
        factionTrack: 'oni',
        summary:
            'Marionetista é a Especialização de Onis cujo corpo demoníaco evolui para controle, fios, amarras e manipulação de movimento. Os fios podem surgir como cabelo, veias externas, tendões, sombras, sangue endurecido, nervos expostos ou linhas quase invisíveis. Este Oni não precisa matar no primeiro ataque. Ele prende. Puxa. Suspende. Corta.Força o inimigo a lutar no ritmo errado. Um Marionetista vence quando o campo de batalha deixa de pertencer aos combatentes e passa a pertencer aos fios.',
        ranks: [
            {
                rank: 'C',
                title: 'Nv 1 · Fios Finos',
                description:
                    'Passiva Você recebe +1 em testes de DEX ou INT para: id="pmtmbk" amarrar prender manipular objetos pequenos criar armadilhas simples perceber tensão em cordas, linhas ou fios Além disso, pode produzir fios demoníacos finos o bastante para uso narrativo simples, como deixar marcas, puxar objetos leves ou prender pequenos mecanismos. Esses fios não causam dano em combate sem uma habilidade que diga isso. ---',
            },
            {
                rank: 'B',
                title: 'Nv 5 · Puxão Cruel',
                description:
                    'Modificador Custo: 1 PDK Gatilho: uma criatura falha contra seus Fios de Controle Limite: 1 vez por rodada Você puxa os fios no instante em que eles fecham. Além da Restrição de Movimentos, mova o alvo até: id="zirqxz" 3m Esse movimento pode aproximar, afastar, deslocar lateralmente ou expor o alvo. Não pode arremessar o alvo diretamente para morte automática, mas pode colocá-lo em terreno perigoso, linha de ataque ou posição desfavorável. Se o alvo colidir com obstáculo sólido, aplica-se a regra de Empurrado, se o Mestre considerar apropriado. ---',
            },
            {
                rank: 'A',
                title: 'Nv 10 · Fios Cortantes',
                description:
                    'Passiva Quando uma criatura falhar por 5 ou mais contra Fios de Controle, Armadilha de Fios ou Teatro de Fios Menor, ela sofre: id="da9zue" 1d6 de dano Cortante Esse dano só pode acontecer 1 vez por rodada contra a mesma criatura. ---',
            },
            {
                rank: 'S',
                title: 'Nv 15 · Estrangulamento',
                description:
                    'Ativa Custo: 6 PDK Ação: Ação Especial Alcance: 9m Alvo: uma criatura sob Restrição de Movimentos causada por você Teste: VIT do alvo contra CD 10 + DEX ou INT do Oni Você fecha fios ao redor do pescoço, peito, membros ou centro de massa do alvo. Falha: o alvo sofre: id="d8tuz3" 2d6 de dano de Concussão Além disso, fica Desorientado até o início do próximo turno dele. Falha por 5 ou mais: também fica Derrubado. Sucesso: sofre metade do dano e não recebe status. Criaturas sem anatomia vulnerável a compressão podem sofrer apenas metade do dano, a critério do Mestre. ---',
            },
            {
                rank: 'SS',
                title: 'Nv 20 · Palco da Marionete Suprema',
                description:
                    'Forma Suprema Custo: 15 PDK Ação: Ação Completa Duração: 3 rodadas Limite: 1 vez por combate Você assume a forma máxima da Especialização Marionetista. Durante a duração, recebe: id="lk340e" +2 DEX +2 INT alcance de Fios de Controle aumenta para 12m Teatro de Fios aumenta para raio de 9m inimigos sob Restrição de Movimentos causada por você sofrem -2 em Defesa inimigos sob Restrição de Movimentos causada por você não podem usar Reação Além disso, uma vez durante esta forma, você pode usar Comando de Marionete Suprema. Comando de Marionete Suprema Custo: 8 PDK Ação: Ação Especial Alcance: 12m Alvo: uma criatura viva sob Restrição de Movimentos causada por você Teste: FDV do alvo contra CD 10 + CAR do Oni Falha: escolha dois efeitos: id="yq3chq" o alvo se move até metade do deslocamento o alvo larga um item empunhado o alvo fica Derrubado o alvo perde a próxima Ação de Movimento o alvo faz um ataque padrão contra uma criatura adjacente o alvo fica Distraído até receber dano ou até o início do próximo turno dele Sucesso: escolha apenas um efeito menor: id="v9jyi6" o alvo perde a próxima Reação o alvo sofre -1 na próxima Defesa o alvo se move 1,5m Esta forma termina imediatamente se o Oni sofrer Dano Solar decisivo, decapitação válida, Glicínia extrema, Lâmina Vermelha ou Carmesim, ou uma condição narrativa que rompa todos os fios demoníacos do campo. ---',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-classe-mestre-da-recuperacao',
        foundryKey: 'oni_classe_mestre_da_recuperacao',
        name: 'Mestre da Recuperação',
        epithet: 'Especialização Oni · #05',
        accentHex: '#10B981',
        bannerImage: '/banners/oni-classes/oni-cls-05.webp',
        factionTrack: 'oni',
        summary:
            'Todo Oni regenera. O Mestre da Recuperação transforma isso em identidade de combate. Seu corpo não apenas fecha feridas. Ele aprende com dano, reativa membros, reconecta nervos, força o sangue a continuar circulando e transforma sobrevivência em pressão contra o inimigo. Um Mestre da Recuperação não vence porque evita dano. Ele vence porque o inimigo percebe tarde demais que gastou tudo tentando matar algo que ainda está de pé.',
        ranks: [
            {
                rank: 'C',
                title: 'Nv 1 · Carne Teimosa',
                description:
                    'Passiva Você recebe +1 em testes de VIT contra: id="evzp07" Sangramento Hemorragia Envenenamento efeitos corporais de desgaste Além disso, a primeira vez por combate que sofrer dano contínuo no início do turno, reduza esse dano em 1. ---',
            },
            {
                rank: 'B',
                title: 'Nv 5 · Imposição',
                description:
                    'Ativa Custo: nenhum Ação: Ação Especial Alvo: você Teste: FDV, CD 12 Você força o próprio sangue demoníaco a produzir energia. Sucesso: recupera 3 PDK. Falha: nada acontece. Você não pode usar Imposição no mesmo turno em que usar Regeneração Oni. Essa habilidade preserva o núcleo original da Especialização. ---',
            },
            {
                rank: 'A',
                title: 'Nv 10 · Reanexação Instintiva',
                description:
                    'Ativa Custo: 3 PDK Ação: Ação Especial Alvo: você Condição: o membro decepado precisa estar ao alcance Você reanexa um membro perdido, como braço, perna, mão ou parte do corpo. O membro volta funcional no início do seu próximo turno. Esta habilidade não permite reanexar a cabeça após uma decapitação válida. Também não funciona se a perda foi causada por: id="o7nw9h" Dano Solar decisivo Lâmina Vermelha ou Carmesim Glicínia extrema efeito que impeça regeneração demoníaca ---',
            },
            {
                rank: 'S',
                title: 'Nv 15 · Sangue de Sobrevivência',
                description:
                    'Passiva Uma vez por combate, quando ficar com metade ou menos do seu PDV máximo, recupera imediatamente: id="fvy45w" 2 PDK Além disso, a próxima Regeneração Oni que você usar neste combate recupera: id="s31chz" +1d6 PDV Esse bônus é perdido se você sofrer Regeneração Suprimida antes de usar a regeneração. ---',
            },
            {
                rank: 'SS',
                title: 'Nv 20 · Imortalidade Imperfeita',
                description:
                    'Forma Suprema Custo: 15 PDK Ação: Ação Completa Duração: 3 rodadas Limite: 1 vez por combate Você assume a forma máxima da Especialização Mestre da Recuperação. Durante a duração, recebe: id="y5i2h2" +2 VIT +2 FDV Regeneração Oni não exige teste Regeneração Oni recupera o valor máximo possível Imposição recupera +2 PDK adicional Além disso, uma vez por rodada, quando recuperar PDV por Regeneração Oni, escolha um efeito: id="wqyi8n" remover um status físico simples permitido por Corpo Sem Fim receber RD 3 contra o próximo ataque físico comum recuperar +3 PDK Escolha apenas um efeito por rodada. Esta forma termina imediatamente se você sofrer: id="9sey3o" Dano Solar decisivo decapitação válida Lâmina Vermelha ou Carmesim Glicínia extrema Regeneração Suprimida aplicada por fonte superior condição narrativa específica capaz de impedir regeneração demoníaca Ao fim da forma, você recebe Fadiga Corporal até completar um descanso adequado ou consumir carne humana suficiente, a critério do Mestre. ---',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-classe-nobre-de-sangue',
        foundryKey: 'oni_classe_nobre_de_sangue',
        name: 'Nobre de Sangue',
        epithet: 'Especialização Oni · #06',
        accentHex: '#BE123C',
        bannerImage: '/banners/oni-classes/oni-cls-06.webp',
        factionTrack: 'oni',
        summary:
            'Nobre de Sangue é a Especialização de Onis cujo corpo demoníaco evolui para linhagem, presença e domínio pelo sangue. Este Oni não caça como animal. Ele seduz, intimida, marca, bebe e transforma sangue em vínculo. Para ele, alimentar-se não é apenas sobreviver. É afirmar hierarquia. Um Nobre de Sangue vence quando o inimigo percebe que já foi escolhido, marcado e colocado abaixo dele.',
        ranks: [
            {
                rank: 'C',
                title: 'Nv 1 · Sangue Aristocrático',
                description:
                    'Passiva Você recebe +1 em testes de CAR para intimidar, seduzir, comandar ou negociar com humanos que conheçam sua natureza demoníaca. Além disso, quando uma criatura viva vê você se alimentar pela primeira vez em uma cena, ela sofre -1 no próximo teste de FDV contra uma habilidade sua de Nobre de Sangue. ---',
            },
            {
                rank: 'B',
                title: 'Nv 5 · Presença de Linhagem',
                description:
                    'Passiva Inimigos vivos a até 6m recebem -1 em testes de FDV contra efeitos de: id="iqdty3" medo comando intimidação sedução predatória habilidades de Nobre de Sangue Criaturas que já sofreram sua mordida neste combate recebem -2 em vez de -1. ---',
            },
            {
                rank: 'A',
                title: 'Nv 10 · Servo Menor',
                description:
                    'Ativa Custo: 5 PDK Ação: Ação Especial Alcance: toque Alvo: uma criatura viva reduzida a 0 PDV, mas não morta Duração: até o fim da cena Limite: 1 vez por cena Você impõe uma ordem simples através do sangue. O alvo se torna um Servo Menor temporário. No turno dele, o Servo pode realizar apenas uma função simples: id="zx3civ" mover-se até metade do deslocamento proteger você, concedendo +1 na sua próxima Defesa atacar uma criatura adjacente com ataque simples bloquear passagem O Servo não pode usar técnicas complexas, Kekkijutsu, Respirações, Ação Única ou habilidades de chefe. O Mestre pode vetar criaturas importantes, chefes, personagens centrais ou alvos incompatíveis. ---',
            },
            {
                rank: 'S',
                title: 'Nv 15 · Corte Social',
                description:
                    'Passiva Uma vez por rodada, quando aplicar Amedrontado, Distraído ou impedir Reação com uma habilidade de Nobre de Sangue, você pode se mover: id="owy44m" 3m sem gerar Ataque de Oportunidade Esse movimento representa domínio de cena, aproximação predatória ou recuo elegante. ---',
            },
            {
                rank: 'SS',
                title: 'Nv 20 · Progenitor Demoníaco',
                description:
                    'Forma Suprema Custo: 15 PDK Ação: Ação Completa Duração: 3 rodadas Limite: 1 vez por combate Você assume a forma máxima da Especialização Nobre de Sangue. Durante a duração, recebe: id="g8d8c9" +2 CAR +2 FDV mordidas recuperam +3 PDK adicionais habilidades de Nobre de Sangue têm CD +1 sua Marca Rubra pode afetar até 2 alvos ao mesmo tempo Além disso, uma vez por rodada, quando acertar uma mordida ou fizer uma criatura falhar contra uma habilidade sua de Nobre de Sangue, escolha um efeito: id="zavhhf" recuperar VIT PDV recuperar +2 PDK aplicar Amedrontado até o início do próximo turno do alvo impedir Reação do alvo até o início do próximo turno dele Escolha apenas um efeito por rodada. Se seu Trono Hemático estiver ativo durante esta forma, o raio dele aumenta para 12m. Esta forma termina imediatamente se você sofrer Dano Solar decisivo, decapitação válida, Glicínia extrema, Lâmina Vermelha ou Carmesim, ou uma condição narrativa que purifique ou rompa sua linhagem de sangue. ---',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-classe-soberano-demoniaco',
        foundryKey: 'oni_classe_soberano_demoniaco',
        name: 'Soberano Demoníaco',
        epithet: 'Especialização Oni · #07',
        accentHex: '#CA8A04',
        bannerImage: '/banners/oni-classes/oni-cls-07.webp',
        factionTrack: 'oni',
        summary:
            'Soberano Demoníaco é a Especialização de Onis cujo corpo, sangue e presença evoluem para comando. Este Oni não quer apenas sobreviver. Ele quer território, vassalos, medo, obediência e reconhecimento. Sua força não está apenas no próprio corpo, mas na maneira como transforma o campo de batalha em uma hierarquia viva. Onde ele pisa, outros sentem que estão abaixo.',
        ranks: [
            {
                rank: 'C',
                title: 'Nv 1 · Presença Menor',
                description:
                    'Passiva Você recebe +1 em testes de CAR para intimidar, comandar ou impor autoridade sobre: humanos comuns Onis mais fracos servos subordinados criaturas amedrontadas Esse bônus não funciona contra criaturas de patente superior, chefes importantes ou personagens que não reconheçam hierarquia demoníaca. ---',
            },
            {
                rank: 'B',
                title: 'Nv 5 · Ordem de Campo',
                description:
                    'Ativa Custo: 3 PDK Ação: Ação Especial Alcance: 9m Alvo: você ou um aliado que possa ver, ouvir ou sentir sua presença Duração: até o início do seu próximo turno Você emite uma ordem curta e carregada de autoridade demoníaca. Escolha um efeito: +2 na próxima rolagem de ataque +2 na próxima Esquiva +2 no próximo Bloqueio mover 3m sem gerar Ataque de Oportunidade Esta habilidade não concede ação extra. Ela apenas fortalece ou reposiciona uma peça já ativa no combate. ---',
            },
            {
                rank: 'A',
                title: 'Nv 10 · Linha de Comando',
                description:
                    'Passiva O alcance das suas habilidades de Soberano Demoníaco aumenta em: +3m Esse aumento se aplica apenas a habilidades desta Especialização que tenham alcance definido. Além disso, aliados sob seu comando ainda podem receber suas ordens mesmo sob barulho, fumaça, escuridão ou caos de combate, desde que estejam dentro do alcance e não estejam Silenciados, Inconscientes ou completamente isolados. ---',
            },
            {
                rank: 'S',
                title: 'Nv 15 · Vassalo Leal',
                description:
                    'Aprimoramento Seu Vassalo Demoníaco recebe benefícios melhores enquanto estiver a até 9m de você: +2 em Defesa +2 em testes de FDV contra medo +1 em rolagens de ataque contra criaturas que você atacou neste combate Além disso, uma vez por rodada, quando seu Vassalo Demoníaco sofrer dano, você pode gastar 2 PDK para reduzir o dano final recebido por ele em: CAR Essa redução não se aplica contra Dano Solar, Dano de Ferida, Lâmina Vermelha/Carmesim ou efeitos que ignorem redução. ---',
            },
            {
                rank: 'SS',
                title: 'Nv 20 · Soberania Absoluta',
                description:
                    'Forma Suprema Custo: 15 PDK Ação: Ação Completa Duração: 3 rodadas Limite: 1 vez por combate Você assume a forma máxima da Especialização Soberano Demoníaco. Durante a duração, recebe: +2 CAR +2 FDV raio do Domínio do Monarca aumenta para 12m suas habilidades de Soberano Demoníaco têm CD +1 seu Vassalo Demoníaco recebe +2 em ataque e Defesa Servos Menores causam +1 de dano Além disso, uma vez por rodada, quando uma criatura inimiga dentro do seu Domínio cair a 0 PDV, escolha um efeito: você recupera 3 PDK seu Vassalo Demoníaco recupera 3 PDV um Servo Menor pode se mover 3m sem gerar Ataque de Oportunidade um inimigo dentro do Domínio deve testar FDV ou ficar Amedrontado por 1 turno Decreto Final Uma vez durante esta forma, você pode declarar um Decreto Final. Custo: 8 PDK Ação: Ação Especial Alcance: 12m Alvo: uma criatura que possa ver, ouvir ou sentir sua presença Teste: FDV do alvo contra CD 10 + CAR do Oni Falha: escolha dois efeitos: o alvo fica Amedrontado por 1 turno o alvo fica Distraído até receber dano ou até o início do próximo turno dele o alvo perde a próxima Reação o alvo sofre -2 na próxima Defesa o alvo não pode se aproximar voluntariamente de você até o início do próximo turno dele Sucesso: escolha apenas um efeito menor: o alvo sofre -1 na próxima rolagem de ataque o alvo sofre -1 no próximo teste de FDV contra você o alvo não pode usar Reação contra você até o início do próximo turno dele Esta forma termina imediatamente se o Oni sofrer Dano Solar decisivo, decapitação válida, Glicínia extrema, Lâmina Vermelha ou Carmesim, ou uma condição narrativa que quebre sua autoridade demoníaca. ---',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-classe-tecelao-de-sangue',
        foundryKey: 'oni_classe_tecelao_de_sangue',
        name: 'Tecelão de Sangue',
        epithet: 'Especialização Oni · #08',
        accentHex: '#E11D48',
        bannerImage: '/banners/oni-classes/oni-cls-08.webp',
        factionTrack: 'oni',
        summary:
            'Tecelão de Sangue é a Especialização de Onis cujo corpo demoníaco evolui para manipular Kekkijutsu com precisão técnica. Este Oni entende o sangue como fórmula, selo, rito e geometria. Outros Onis usam Arte de Sangue como instinto. O Tecelão escreve a Arte no campo de batalha. Ele vence alterando custo, alcance, duração, CD, forma e consequências do próprio Kekkijutsu.',
        ranks: [
            {
                rank: 'C',
                title: 'Nv 1 · Sangue Metódico',
                description:
                    'Passiva Você recebe +1 em testes de INT ou SAB para: id="o2ey45" identificar Kekkijutsu entender padrões demoníacos perceber selos de sangue analisar efeitos sobrenaturais de Onis Além disso, quando presenciar um Kekkijutsu pela primeira vez em uma cena, pode perguntar ao Mestre uma informação simples sobre ele: id="c9deuh" tipo de dano provável alcance aproximado se exige teste de resistência se cria área ou alvo único O Mestre responde de forma útil, mas não precisa revelar toda a técnica. ---',
            },
            {
                rank: 'B',
                title: 'Nv 5 · Selo de Ruptura',
                description:
                    'Modificador Custo: 2 PDK Gatilho: uma criatura falha em um teste contra seu Kekkijutsu Limite: 1 vez por rodada Você grava um selo de sangue no erro do alvo. Escolha um efeito adicional até o início do próximo turno da criatura: id="ub4qwx" Distraído Desorientado -1 na próxima Defesa Escolha apenas um efeito. Criaturas imunes a efeitos mentais ainda podem sofrer -1 na próxima Defesa, se o Kekkijutsu tiver componente físico ou espiritual. ---',
            },
            {
                rank: 'A',
                title: 'Nv 10 · Efeito Secundário',
                description:
                    'Modificador Custo: 2 PDK Gatilho: você acerta um Kekkijutsu ou uma criatura falha no teste contra ele Limite: 1 vez por rodada Escolha um efeito secundário simples: id="n2j3g0" mover o alvo 1,5m reduzir o deslocamento do alvo em 1,5m até o início do próximo turno dele aplicar -1 na próxima rolagem de ataque do alvo aplicar -1 na próxima Esquiva do alvo O efeito escolhido precisa combinar com o tema do Kekkijutsu. Este modificador não causa dano adicional. ---',
            },
            {
                rank: 'S',
                title: 'Nv 15 · Selo Persistente',
                description:
                    'Modificador Custo: 6 PDK Gatilho: um Kekkijutsu seu aplica um efeito com duração de 1 rodada Limite: 1 vez por combate A duração desse efeito aumenta em: id="jgid1i" +1 rodada Este modificador não pode prolongar: id="uismgx" Atordoamento Paralisia Sonhando Suprimido efeitos de morte instantânea efeitos definidos pelo Mestre como não prolongáveis ---',
            },
            {
                rank: 'SS',
                title: 'Nv 20 · Arte de Sangue Perfeita',
                description:
                    'Forma Suprema Custo: 15 PDK Ação: Ação Completa Duração: 3 rodadas Limite: 1 vez por combate Você assume a forma máxima da Especialização Tecelão de Sangue. Durante a duração, recebe: id="mlp7kp" +2 FDV +2 INT, SAB ou CAR Kekkijutsu têm CD +1 o primeiro modificador de Kekkijutsu usado em cada rodada custa -2 PDK uma vez por rodada, pode aplicar Selo de Ruptura sem custo adicional Além disso, uma vez durante esta forma, ao usar um Kekkijutsu, você pode declarar Forma Perfeita. Quando fizer isso, escolha dois efeitos: id="gq0i4h" CD +2 alcance +6m duração +1 rodada custo -3 PDK, mínimo 1 alvo sofre -2 no primeiro teste contra a técnica um aliado dentro da área ignora o efeito Se a Forma Perfeita falhar completamente, você sofre: id="3715cg" 2d6 de dano Necrótico e fica Silenciado até o início do seu próximo turno. Esta forma termina imediatamente se o Oni sofrer Dano Solar decisivo, decapitação válida, Glicínia extrema, Lâmina Vermelha ou Carmesim, ou uma condição narrativa que interrompa sua Arte de Sangue. ---',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-classe-titan',
        foundryKey: 'oni_classe_titan',
        name: 'Titan',
        epithet: 'Especialização Oni · #09',
        accentHex: '#64748B',
        bannerImage: '/banners/oni-classes/oni-cls-09.webp',
        factionTrack: 'oni',
        summary:
            'Titan é a Especialização de Onis cujo corpo evolui para massa, força bruta, impacto e domínio físico. Um Titan não vence por elegância. Ele vence porque o inimigo não consegue permanecer de pé. Seu corpo demoníaco cresce como uma arma de cerco: ossos densos, músculos compactos, pele rígida, garras pesadas e uma presença física difícil de ignorar.',
        ranks: [
            {
                rank: 'C',
                title: 'Nv 1 · Corpo Pesado',
                description:
                    'Passiva Você recebe +1 em testes de FOR ou VIT para resistir a: empurrões quedas agarrões deslocamento forçado ser derrubado Além disso, quando for empurrado contra um obstáculo, reduz o dano de colisão em 1. ---',
            },
            {
                rank: 'B',
                title: 'Nv 5 · Carregar',
                description:
                    'Ativa Custo: 2 PDK Ação: Ação Especial Duração: até o fim do turno atual Você prepara uma investida brutal. Na sua próxima Ação de Movimento deste turno, se mover em linha reta, seu deslocamento passa a ser: 7 + DEX + FOR metros Se terminar esse movimento adjacente a um inimigo, seu próximo ataque desarmado contra ele neste turno recebe: +1 na rolagem de acerto ---',
            },
            {
                rank: 'A',
                title: 'Nv 10 · Agarrão Monstruoso',
                description:
                    'Passiva Você recebe +2 em testes de FOR para: agarrar manter uma criatura agarrada impedir movimento resistir a fuga de agarrão Além disso, criaturas agarradas por você sofrem -1 em testes para escapar. ---',
            },
            {
                rank: 'S',
                title: 'Nv 15 · Passo Sísmico',
                description:
                    'Ativa Custo: 5 PDK Ação: Ação Especial Área: raio de 3m ao redor de você Teste: DEX dos alvos contra CD 10 + FOR do Oni Você pisa no chão com força demoníaca suficiente para quebrar postura e terreno. Falha: o alvo fica Desequilibrado até o início do próximo turno dele. Falha por 5 ou mais: o alvo também fica Derrubado. Sucesso: o alvo mantém a postura. Criaturas que não estejam tocando o chão são imunes a esta habilidade. ---',
            },
            {
                rank: 'SS',
                title: 'Nv 20 · Titã Absoluto',
                description:
                    'Forma Suprema Custo: 15 PDK Ação: Ação Completa Duração: 3 rodadas Limite: 1 vez por combate Você assume a forma máxima da Especialização Titan. Durante a duração, recebe: +2 FOR +2 VIT RD 5 contra Cortante, Perfurante e Concussão ataques desarmados empurram +1,5m adicional imunidade a Desequilibrado e Derrubado Além disso, uma vez durante essa forma, quando acertar um ataque desarmado, pode convertê-lo em Dano de Impacto. Se fizer isso, o alvo deve testar: 1d20 + VIT contra CD 10 + FOR do Oni Falha: o alvo fica Derrubado ou sofre Atordoamento até o início do próximo turno dele, à escolha do Oni. Sucesso: sofre apenas o dano normalmente. Esta forma termina imediatamente se o Oni for exposto a Dano Solar decisivo, decapitação válida ou condição narrativa que suprima sua regeneração demoníaca. ---',
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'oni-classe-toxico',
        foundryKey: 'oni_classe_toxico',
        name: 'Tóxico',
        epithet: 'Especialização Oni · #10',
        accentHex: '#65A30D',
        bannerImage: '/banners/oni-classes/oni-cls-10.webp',
        factionTrack: 'oni',
        summary:
            'Tóxico é a Especialização de Onis cujo corpo evolui para veneno, decomposição e contaminação. Seu sangue não apenas circula. Ele apodrece. Um Oni Tóxico vence por desgaste: enfraquece a carne, contamina feridas, dificulta cura e transforma cada troca de golpes em uma dívida biológica.',
        ranks: [
            {
                rank: 'C',
                title: 'Nv 1 · Sangue Irritante',
                description:
                    'Passiva Criaturas que mordam, bebam ou ingeriam seu sangue sofrem: id="03vcip" 1 de dano Venenoso Além disso, você recebe +1 em testes de VIT contra venenos comuns, doenças e toxinas narrativas. ---',
            },
            {
                rank: 'B',
                title: 'Nv 5 · Mordida Tóxica',
                description:
                    'Ativa Custo: 2 PDK Ação: Ação de Ataque Alvo: uma criatura adjacente Teste: ataque de mordida com FOR ou DEX contra Defesa do alvo Você injeta veneno diretamente pela mordida. Acerto: causa o dano normal da mordida. Além disso, o alvo deve fazer: id="c3bwxo" 1d20 + VIT contra CD 10 + VIT do Oni Falha: sofre Envenenamento por 2 rodadas, recebendo 1d4 de dano Venenoso no início de cada turno. Sucesso: não sofre Envenenamento. ---',
            },
            {
                rank: 'A',
                title: 'Nv 10 · Nuvem Pestilenta',
                description:
                    'Ativa Custo: 5 PDK Ação: Ação Completa Área: raio de 3m em um ponto a até 9m Duração: 2 rodadas Teste: VIT dos alvos contra CD 10 + CAR do Oni Você expele sangue vaporizado, bile demoníaca ou miasma venenoso. Inimigos que iniciarem o turno dentro da área ou entrarem nela pela primeira vez na rodada fazem o teste. Falha: sofrem 1d6 de dano Venenoso. Falha por 5 ou mais: também ficam Desorientados até o início do próximo turno deles. Sucesso: sofrem metade do dano e não ficam Desorientados. Criaturas que não respiram ainda podem ser afetadas se tiverem corpo orgânico exposto, a critério do Mestre. ---',
            },
            {
                rank: 'S',
                title: 'Nv 15 · Degradação Nervosa',
                description:
                    'Passiva Criaturas sofrendo Envenenamento causado por você recebem: id="hpfkci" -1 em Esquiva Além disso, se uma criatura envenenada por você falhar por 5 ou mais em um teste de VIT contra uma habilidade sua de Tóxico, ela fica Desorientada até o início do próximo turno dela. ---',
            },
            {
                rank: 'SS',
                title: 'Nv 20 · Pestilência Absoluta',
                description:
                    'Forma Suprema Custo: 15 PDK Ação: Ação Completa Duração: 3 rodadas Limite: 1 vez por combate Você assume a forma máxima da Especialização Tóxico. Durante a duração, recebe: id="nj25d1" imunidade a dano Venenoso +2 VIT +2 CAR suas habilidades de Tóxico têm CD +1 dano Venenoso causado por você recebe +1d6 Além disso, uma vez por rodada, quando causar dano Venenoso a uma criatura, pode escolher um efeito adicional: id="zebxqi" aplicar Regeneração Suprimida até o início do próximo turno dela aplicar Distraído até o início do próximo turno dela reduzir a cura recebida por ela em -4 até o início do próximo turno dela Escolha apenas um efeito por ativação. Esta forma termina imediatamente se o Oni for exposto a Dano Solar decisivo, Glicínia em dose extrema, decapitação válida ou condição narrativa que purifique ou neutralize seu sangue demoníaco.',
            },
        ],
        awaitingFullPack: false,
    },
];
