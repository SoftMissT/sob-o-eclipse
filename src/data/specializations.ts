import type { SpecializationRule } from '../types/system';

export const SPECIALIZATIONS_DATA: SpecializationRule[] = [
    {
        id: 'mestre-de-batalha',
        foundryKey: 'classe_mb',
        name: 'Mestre de Batalha',
        epithet: 'Lâmina da Linha de Frente',
        accentHex: '#DC2626',
        bannerImage: '/banners/classes/cls-01.webp',
        factionTrack: 'hunter',
        summary:
            'O Exterminador que vence no ataque básico repetido — transformando cada golpe simples com arma proficiente em pressão constante, aproveitamento de crítico, resistência física e contra-ataque. Os bônus valem apenas para ataques básicos (arma, golpe desarmado ou arma natural com rolagem de acerto, incluindo ataques extras de Nitoryu/Ryōtō) com arma proficiente; não se aplicam a Técnicas de Respiração, Kekkijutsu ou técnicas que substituam o ataque da arma.',
        ranks: [
            {
                rank: 'C',
                title: 'Ataque Dilacerador',
                description:
                    '+2 de dano em cada acerto de ataque básico com arma proficiente. Não vale para dano automático, Sangramento, Envenenamento, dano de terreno/aura ou técnica que substitua o dano da arma.',
                awaitingFullPack: false,
            },
            {
                rank: 'B',
                title: 'Ataque Dilacerador Aprimorado',
                description:
                    'O bônus de Ataque Dilacerador sobe de +2 para +4 (substitui, não soma). Além disso, ganha Pressão de Combate: 1x/turno, ao acertar um alvo, seu próximo ataque básico contra esse mesmo alvo no turno ganha +1 no acerto. Perde-se ao trocar de alvo, ao fim do turno ou se o próximo ataque for técnica. Não acumula consigo mesma.',
                awaitingFullPack: false,
            },
            {
                rank: 'A',
                title: 'Crítico Brutal',
                description:
                    'Crítico com ataque básico proficiente aplica Sangramento (1d4 de dano no início do turno do alvo, por metade de FOR ou DEX do usuário à escolha, arredondado para cima) e permite escolher 1 Ferimento Tático: Tendão Rompido (deslocamento -1,5m até o fim do próximo turno do alvo), Guarda Aberta (-1 Esquiva/Bloqueio no próximo ataque recebido) ou Impacto Profundo (+2 de dano no crítico). Apenas um por crítico; não acumula, mas renova a duração se repetido.',
                awaitingFullPack: false,
            },
            {
                rank: 'S',
                title: 'Corpo de Guerra',
                description:
                    'Uma única vez, role 2d6 e some ao PDV máximo. Ganha a passiva Aparar Instintivo: 1x/rodada, ao sofrer dano físico corpo a corpo, reduz o dano em 1d6 + FOR ou DEX (coerente com a arma/defesa usada). Vale apenas para dano físico (não veneno, sangramento, área ou dano automático) e não funciona Atordoado, Paralisado ou sem poder reagir fisicamente. Aparar Perfeito: se o dano for reduzido a 0, o atacante sofre -1 Esquiva/Bloqueio no próximo ataque até o início do próximo turno dele.',
                awaitingFullPack: false,
            },
            {
                rank: 'SS',
                title: 'Contraataque',
                description:
                    'Reação, 1x/rodada: quando um inimigo erra um ataque corpo a corpo contra você e está no alcance da sua arma, faça uma rolagem de ataque básico com arma proficiente contra ele; acerta com 17+ no dado natural. Causa dano normal + bônus de Ataque Dilacerador Aprimorado; se crítico, aplica Crítico Brutal normalmente. Funciona apenas contra ataques corpo a corpo, não ativa Nitoryu/Ryōtō/Terceiro Corte, não permite ataque extra de outra fonte e não funciona Atordoado, Paralisado ou impedido de atacar.',
                awaitingFullPack: false,
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'usuario-de-veneno',
        foundryKey: 'classe_usuario_de_veneno',
        name: 'Usuário de Veneno',
        epithet: 'Alquimista de Toxinas',
        accentHex: '#8E55C7',
        bannerImage: '/banners/classes/cls-02.webp',
        factionTrack: 'hunter',
        summary:
            'O Exterminador que vence por desgaste — cada acerto continua ferindo após a lâmina sair, acumulando doses de veneno e reduzindo a cura/regeneração inimiga. Vale para ataques com rolagem de acerto que atingem alvo diretamente e causam dano de arma/fixo/básico (não dano automático, área sem alvo direto, terreno, aura, Sangramento ou Envenenamento já ativo). Até o Rank S, o Veneno do Usuário é Efeito de Contato (aplicável apenas 1x por ação, mesmo com múltiplos acertos).',
        ranks: [
            {
                rank: 'C',
                title: 'Envenenar',
                description:
                    'Ao acertar com ataque válido, aplica Veneno do Usuário: causa CAR de dano no início de cada turno do alvo por 2 rodadas. Renova a duração se reaplicado; não acumula consigo mesmo; não afeta imunes a veneno.',
                awaitingFullPack: false,
            },
            {
                rank: 'B',
                title: 'Veneno Agravado',
                description:
                    'O dano do veneno sobe para CAR + 2 e a duração aumenta para 3 rodadas. Persistência Tóxica: reacertar um alvo já envenenado renova a duração para o máximo e impõe -1 em testes para resistir, tratar ou remover esse veneno (não acumula).',
                awaitingFullPack: false,
            },
            {
                rank: 'A',
                title: 'Ataque Adicional',
                description:
                    '1x/turno, ao declarar Ação de Ataque, faça um ataque adicional (nova rolagem, dano normal da arma). Pode aplicar veneno respeitando o Efeito de Contato (se a ação já aplicou veneno, o ataque adicional não aplica novamente). Não é Técnica de Respiração/Kekkijutsu, não ativa Nitoryu/Ryōtō/Terceiro Corte novamente e não funciona Atordoado, Paralisado ou impedido de atacar.',
                awaitingFullPack: false,
            },
            {
                rank: 'S',
                title: 'Maestria Suprema',
                description:
                    'O veneno deixa de ser Efeito de Contato: cada ataque válido que acertar pode aplicar uma instância. Um alvo suporta até 3 instâncias simultâneas, cada uma com sua própria duração, todas causando dano juntas no início do turno dele. Se já tiver 3 e for envenenado novamente, renove uma existente ou substitua a de menor duração.',
                awaitingFullPack: false,
            },
            {
                rank: 'SS',
                title: 'Corta-Cura',
                description:
                    'Inimigos que começam o turno envenenados por você têm cura e regeneração recebidas reduzidas em 50% (arredondado para cima) até o início do próximo turno deles. Ferida Tóxica: com 3 instâncias ativas, o alvo também sofre -1 Esquiva/Bloqueio até o início do próximo turno (não acumula). Não afeta cura de aliados, imunes ao seu veneno ou restauração que diga explicitamente que não pode ser reduzida.',
                awaitingFullPack: false,
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'kakushi',
        foundryKey: 'classe_kakushi',
        name: 'Kakushi',
        epithet: 'Suporte & Retirada Tática',
        accentHex: '#C69C4D',
        bannerImage: '/banners/classes/cls-03.webp',
        factionTrack: 'hunter',
        summary:
            'O Exterminador de suporte que mantém o grupo de pé por meio de cura direta, estabilização, reposicionamento, recuperação de PDR e incentivo tático. Pode afetar a si mesmo, aliados conscientes/inconscientes/a 0 PDV ou companheiros aceitos pelo Mestre. Habilidades de toque exigem alcance de 1,5m (salvo exceção de cena aprovada pelo Mestre) e não funcionam Atordoado, Paralisado, sem mover as mãos ou separado do alvo por barreira total.',
        ranks: [
            {
                rank: 'C',
                title: 'Amparar',
                description:
                    '1x/rodada, Ação de Ataque: você ou um aliado a até 1,5m recupera INT ou SAB (à escolha) em PDV. Se o alvo estiver a 0 PDV, primeiro estabiliza e depois cura (volta consciente se a cura passar de 0). Não causa dano, não remove status e não recupera PDR.',
                awaitingFullPack: false,
            },
            {
                rank: 'B',
                title: 'Amparar Aprimorado',
                description:
                    'A cura de Amparar sobe para 3 + INT ou SAB (substitui o Rank C). O aliado curado ganha +1 Esquiva ou Bloqueio (escolhido na hora de ser atacado) até o início do próximo turno dele. Você também identifica (sem remover) todos os status negativos visíveis no alvo curado.',
                awaitingFullPack: false,
            },
            {
                rank: 'A',
                title: 'Retirada Estratégica',
                description:
                    'Pode usar Desengajar como Ação Especial em vez de Ação Completa. Retirada Assistida: um aliado adjacente a 1,5m se move junto até 1,5m sem provocar Ataque de Oportunidade (não atravessa inimigos, obstáculos ou terreno difícil; não funciona se o aliado estiver Paralisado ou impossível de mover). Prioridade Médica: se usar isso para chegar perto de um aliado com ≤50% PDV, o próximo Amparar nele até o fim do seu próximo turno ganha +2 de cura (não acumula).',
                awaitingFullPack: false,
            },
            {
                rank: 'S',
                title: 'Injeção de Adrenalina',
                description:
                    '1x/combate, Ação de Ataque: você ou um aliado a até 1,5m recupera VIT do alvo + INT ou SAB do Kakushi em PDR. Escolha um Pulso de Sobrevivência: Firmar o Corpo (+1 em testes de resistência física até o início do próximo turno), Clarear a Mente (+1 contra medo, confusão ou controle mental) ou Levantar Agora (se o alvo estiver a 0 PDV, recupera 1 PDV antes do PDR). Não remove status, não cura PDV fora de Levantar Agora, não excede o PDR máximo e não funciona em alvo morto.',
                awaitingFullPack: false,
            },
            {
                rank: 'SS',
                title: 'Tatakaaaaeee!',
                description:
                    '1x/rodada, ao curar um aliado com qualquer habilidade Kakushi: role 1d20 + CAR. Com 15+, a cura ganha +2 por ponto de CAR e o aliado também ganha Vantagem no próximo teste (acerto, Esquiva, Bloqueio, resistência, escapar de Restrição, etc.) até o início do próximo turno dele. Não funciona ao se curar, não acumula com outro Tatakaaaaeee! e não vale em cura automática, aura ou passiva.',
                awaitingFullPack: false,
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'companheiro-de-oni',
        foundryKey: 'classe_companheiro_oni',
        name: 'Companheiro de Oni',
        epithet: 'Vínculo de Dois Mundos',
        accentHex: '#E11D48',
        bannerImage: '/banners/classes/cls-04.webp',
        factionTrack: 'hunter',
        summary:
            'Dois seres perigosos lutando lado a lado por confiança mútua — o Oni intercepta golpes fatais e coordena ataques com o Exterminador. O Oni Companheiro tem ficha própria aprovada pelo Mestre e progride junto até o limite da campanha; só age fora do próprio turno quando a habilidade permitir, não concede ações extras ao Exterminador salvo indicado, e fome, instinto ou lealdade podem exigir teste ou interpretação.',
        ranks: [
            {
                rank: 'C',
                title: 'Cercar & Proteger',
                description:
                    'Reação do Oni, 1x/rodada, custo de 2 PDK. Gatilho: o Exterminador falha em Esquiva/Bloqueio com o Oni a até 3m. O Oni faz nova defesa contra o mesmo ataque com -2; se passar, o ataque atinge o Oni em vez do Exterminador. Contra múltiplos acertos, defende apenas uma instância (o Oni escolhe qual). Não funciona se o Oni estiver Atordoado, Paralisado ou impedido de agir, contra ataques não interceptáveis fisicamente ou separado por barreira total.',
                awaitingFullPack: false,
            },
            {
                rank: 'B',
                title: 'Guarda Vinculada',
                description:
                    'Remove a penalidade de -2 de Cercar & Proteger (defesa normal). Reposicionamento Protetor: após usá-la, o Oni pode se mover até 1,5m para ficar adjacente ao Exterminador ou entre ele e o atacante (sem ação extra, sem teleporte e sem atravessar inimigos ou terreno difícil). Presença de Guarda: após o uso bem-sucedido, o próximo ataque corpo a corpo do mesmo inimigo contra o Exterminador sofre -1 no acerto até o início do próximo turno dele (não acumula).',
                awaitingFullPack: false,
            },
            {
                rank: 'A',
                title: 'Resistência Elemental',
                description:
                    'O Oni ganha Resistência a um tipo de dano coerente com seu Kekkijutsu, origem, mutação, história ou treino conjunto (escolha fixa que não muda livremente entre combates sem justificativa narrativa). Escudo Instintivo: 1x/rodada, se Cercar & Proteger interceptar um ataque do tipo resistido, aplica a Resistência antes de qualquer outro cálculo defensivo. Não concede resistência ao Exterminador, não anula dano e não afeta efeitos sem tipo de dano claro.',
                awaitingFullPack: false,
            },
            {
                rank: 'S',
                title: 'Presença Intimidadora',
                description:
                    'Com o Oni presente e influenciando a cena, o Exterminador ganha +2 em testes de Carisma em situações sociais fora de combate (intimidar, pressionar, impor respeito, negociar). Presença Ambígua: o Mestre pode negar ou penalizar se a presença do Oni assustar civis, gerar rejeição de Kakushi ou desconfiança da Corporação. Juramento Visível: se usada de forma exemplar para evitar violência contra inocentes, o Mestre pode trocar o bônus por Vantagem (raro).',
                awaitingFullPack: false,
            },
            {
                rank: 'SS',
                title: 'Sinergia de Kekkijutsu',
                description:
                    'O Kekkijutsu do Oni cria sinergia com a Respiração do Exterminador. Ataque Coordenado (1x/rodada): se a Técnica de Respiração do Exterminador acertar um alvo que o Oni também acertou desde o último turno dele, escolha 1 efeito — Pressão Conjunta (-1 Esquiva/Bloqueio do alvo contra o próximo ataque de qualquer um dos dois), Rastro de Sangue (+1 rodada de duração em um efeito contínuo já causado; não acumula) ou Abertura Demoníaca (+1 no acerto do próximo ataque do Oni contra esse alvo). Exige ambos conscientes, percebendo o mesmo alvo, sem controle inimigo e sem traição/fuga do Oni na cena. Nunca duplica dano completo, nunca dá ação extra e nunca ignora custo.',
                awaitingFullPack: false,
            },
        ],
        awaitingFullPack: false,
    },
    {
        id: 'usuario-de-duas-respiracoes',
        foundryKey: 'classe_usuario_de_duas_resp',
        name: 'Usuário de Duas Respirações',
        epithet: 'Convergência de Estilos',
        accentHex: '#38BDF8',
        bannerImage: '/banners/classes/cls-05.webp',
        factionTrack: 'hunter',
        summary:
            'Exterminador raro que sustenta uma Respiração Primária e uma Secundária (NR 1 no Nv2, NR 2 no Nv6, NR 3 no Nv10, NR 4 no Nv14) e cria Variações aprovadas e registradas na ficha — remodelando estrutura (Elemento, Forma, Movimento, Condição, Defesa ou Ritmo) sem jamais conceder buffs gratuitos. Usar técnica ou Variação da Secundária custa +1 PDR se Compatível, ou +2 PDR e +2 PDV se Incompatível.',
        unlocksSecondaryBreathing: true,
        ranks: [
            {
                rank: 'C',
                title: 'Segunda Respiração',
                description:
                    'Libera a Respiração Secundária e permite criar 1 Variação Menor (altera 1 traço simples: elemento, forma simples, movimento curto, condição leve ou ritmo simples). Não pode aumentar dano, adicionar ataque, reduzir custo, ignorar defesa, afetar mais de um alvo adicional ou aplicar condição forte sem contrapartida. Limite: 1 técnica da Secundária ou 1 Variação por turno.',
                awaitingFullPack: false,
            },
            {
                rank: 'B',
                title: 'Forja de Variações',
                description:
                    'Ganha mais 1 Variação Menor (total: 2) e pode revisar uma Variação existente ao subir de Rank, mantendo a técnica-base. Variações de Forma podem mudar geometria com mais liberdade (ex.: atingir 2 alvos adjacentes com dano reduzido); atingir mais alvos exige uma limitação clara (-1d6 de dano, apenas Dano Fixo, +1 PDR, exigir adjacência, impedir Efeito de Contato ou 1x/combate).',
                awaitingFullPack: false,
            },
            {
                rank: 'A',
                title: 'Técnica Derivada',
                description:
                    'Pode criar 1 Técnica Derivada (total: 2 Variações Menores + 1 Derivada), alterando até 2 traços combinados (ex.: Elemento+Forma, Forma+Condição, Defesa+Ritmo). Custo: base + compatibilidade + 1 PDR adicional (mais PDV se Incompatível). Não pode causar mais dano sem reduzir outro aspecto, adicionar ataque extra, duplicar Efeito de Contato ou usar efeito de técnica que o personagem não conhece.',
                awaitingFullPack: false,
            },
            {
                rank: 'S',
                title: 'Forma Intermediária',
                description:
                    'Cria uma postura híbrida com uma regra de funcionamento à escolha: Sequência (ativa após usar 1 técnica de cada Respiração no combate), Alternância (precisa alternar Primária/Secundária ou a Forma acaba), Sobrecarga (Variações mais fortes, sofrendo 1 PDV de dano interno por uso) ou Postura Fixa (Variações estáveis, perdendo uma condição de movimento, defesa ou alcance). Enquanto ativa, permite 2 Variações por turno (ações diferentes, custos pagos, nenhuma Ação Completa e nenhuma gerando ataque extra grátis). Não dá bônus de dano/acerto/defesa por si só e termina se Atordoado, Paralisado ou sem PDR suficiente.',
                awaitingFullPack: false,
            },
            {
                rank: 'SS',
                title: 'Forma Composta',
                description:
                    '1x/combate, Ação Especial: cria uma técnica híbrida registrada escolhendo 1 dos 5 tipos de mistura (Forma, Movimento, Condição, Defesa ou Execução condicional) — nunca soma as duas técnicas inteiras. Custo: maior custo entre as duas técnicas + compatibilidade + 2 PDR (+2 PDV se Incompatível). Exige 1 preço obrigatório além do PDR (1x/combate, 2 PDV de dano interno, encerrar a Forma Intermediária, travar a Secundária até o próximo turno, exigir Ação Completa, exigir alvo já com condição, Desvantagem na próxima defesa ou +1 Exaustão se falhar). Nunca ignora custo, nunca duplica Efeito de Contato, nunca cria ataque extra e nunca anula fraqueza da Secundária.',
                awaitingFullPack: false,
            },
        ],
        awaitingFullPack: false,
    },
];
