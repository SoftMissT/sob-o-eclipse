import type { BreathingStyle } from '../types/system';

export const BREATHINGS_DATA: BreathingStyle[] = [
    {
        id: 'chamas',
        slug: 'chamas',
        foundryKey: 'resp_slayer_chamas',
        name: 'Respiração das Chamas',
        category: 'elemental',
        concept:
            'Honō no Kokyū — Utiliza golpes intensos e movimentos explosivos que acumulam Pontos de Fogo Fátuo na arma e Pontos de Brasas Ardentes nos inimigos, elevando progressivamente o poder ofensivo.',
        awaitingFullPack: false,
        forms: [
            {
                order: 1,
                nrRequired: 1,
                name: 'Fogo Desconhecido / Tempestade Ígnea (Ichi no Kata - Shiranui)',
                actionType: 'Especial',
                pdrCost: '2 / 3 / 3 / 4 PDR',
                description:
                    'Manobra Especial. Envolve a arma ou projétil em chamas e concede 4 Pontos de Fogo Fátuo na arma independentemente de acertar. NR 1 (2 PDR): +2d4 de dano ao próximo Ataque Padrão ou técnica de ataque bem-sucedida no turno. NR 2 (3 PDR): igual ao NR 1, podendo realizar 1 Ataque Padrão adicional neste turno (sem gastar segunda Ação de Ataque). NR 3 (3 PDR): igual ao NR 2, e o Ataque Padrão adicional recebe +1d4 de dano. NR 4 (4 PDR): ataque principal e Ataque Padrão adicional recebem +2d4 de dano cada. Combinação com Rengoku: pode ser usada no mesmo turno de Rengoku, somando os dados adicionais ao golpe de Rengoku e mantendo o Ataque Padrão adicional mesmo com o gasto de Ação Completa.',
            },
            {
                order: 2,
                nrRequired: 1,
                name: 'Céu em Chamas Ascendentes (Ni no Kata - Nobori En Ten)',
                actionType: 'Ataque',
                pdrCost: '3 PDR',
                description:
                    'Manobra Ataque. Corte ascendente concentrado (1 ataque por turno). Concede 5 Pontos de Fogo Fátuo na arma independentemente de acertar; se acertar, aplica 7 Brasas Ardentes (já incluindo o ponto de Esquentar). Com 10+ Pontos de Fogo Fátuo, recebe +2 em Acerto (soma com os bônus da técnica). Se acertar, é Acerto Crítico Automático (dobra o dano final, incluindo dados de Fogo e bônus). NR 1 (3 PDR): dano da arma + 2d10 Fogo. NR 2 (3 PDR): dano da arma + 4d10 Fogo e −2 em Bloqueio no alvo por 2 turnos. NR 3 (3 PDR): dano da arma + 6d10 Fogo + FOR e +1 adicional em Acerto (mantém efeitos anteriores). NR 4 (3 PDR): dano da arma + 8d10 Fogo + FOR + FDV e +2 adicional em Acerto (mantém efeitos anteriores).',
            },
            {
                order: 3,
                nrRequired: 1,
                name: 'Esquentar (San no Kata - Hīto Appu)',
                actionType: 'Passiva',
                pdrCost: '0 PDR',
                description:
                    'Passiva. Acumula calor em dois recursos (zerados ao fim do combate): (1) Brasas Ardentes (por inimigo; +1 por Ataque Padrão ou técnica ofensiva que acertar, somado aos pontos da Forma; apenas o maior patamar aplica Dano de Fogo no início do turno do alvo, sem novo teste): 5 pts = 1d8/turno (Queimando); 10 pts = 2d8/turno; 20 pts = 3d8/turno + 1 Exaustão (uma vez); 30 pts = 4d8/turno; 40 pts = 5d8/turno + 1 Exaustão (uma vez); 50 pts = 6d8/turno + teste único de VIT (CD 8 + FOR + metade do Nível de Personagem, arredondado para baixo) ou Atordoado por 1 turno; 60 pts = 8d8/turno e dano adicional FDV × FOR se atingido por Rengoku. (2) Fogo Fátuo (na arma; patamar substitui o anterior): 5 pts = +1 Acerto/+1 dano da arma; 10 pts = +1/+2; 20 pts = +2/+3; 30 pts = +2/+4 e +1d6 em técnicas ofensivas; 40 pts = +3/+4 e +1d8; 50 pts = +3/+5 e +2d8; 60 pts = +4/+6 e +3d10 (sem multiplicador de +100% de dano final). Sobreaquecimento em 60+: sofre 12 de Dano de Concussão ao atingir 60 e no início de cada turno seguinte. Resfriamento: usar com sucesso uma Forma da Respiração da Recuperação com 60+ Fogo Fátuo reduz os pontos para 30.',
            },
            {
                order: 4,
                nrRequired: 1,
                name: 'Ondulação da Chama Fluorescente (Shi no Kata - Sei En no Uneri)',
                actionType: 'Reação',
                pdrCost: '1 / 1 / 2 / 3 PDR',
                description:
                    'Manobra Reação. Gira a arma ou projétil criando barreira circular de chamas para interceptar um ataque anunciado. Concede 4 Pontos de Fogo Fátuo na arma. NR 1 (1 PDR): +1 em Bloqueio. NR 2 (1 PDR): +2 em Bloqueio. NR 3 (2 PDR): +3 em Bloqueio. NR 4 (3 PDR): +4 em Bloqueio. Proteção de Aliados: com 30+ Pontos de Fogo Fátuo na arma, pode interceptar um ataque direcionado a um aliado a até 3 m, tornando-se o alvo e rolando Bloqueio com o bônus da Forma.',
            },
            {
                order: 5,
                nrRequired: 1,
                name: 'Tigre Ardente (Go no Kata - Enko)',
                actionType: 'Ataque',
                pdrCost: '3 / 3 / 4 / 5 PDR',
                description:
                    'Manobra Ataque. Sequência feroz de cortes em forma de tigre com uma única rolagem de Acerto. Concede 6 Pontos de Fogo Fátuo na arma; se acertar, aplica 9 Brasas Ardentes (já incluindo o ponto de Esquentar). Com 30+ Pontos de Fogo Fátuo, ataca com Vantagem. NR 1 (3 PDR): 3 golpes, 4d10 de dano total. NR 2 (3 PDR): 4 golpes, 5d10 de dano total. NR 3 (4 PDR): 5 golpes, 6d10 de dano total. NR 4 (5 PDR): 5 golpes, 6d10 de dano total; se o dano ultrapassar 30 pontos, o inimigo recebe 1 Ponto de Exaustão.',
            },
            {
                order: 6,
                nrRequired: 3,
                name: 'Tormenta de Chamas (Roku no Kata - Honō Arashi)',
                actionType: 'Ataque',
                pdrCost: '6 / 8 PDR',
                description:
                    'Manobra Ataque (disponível a partir do NR 3). Corte horizontal que libera tempestade de chamas em raio de 10 m atingindo todos os personagens próximos (incluindo aliados). Concede 7 Pontos de Fogo Fátuo na arma; inimigos atingidos recebem 11 Brasas Ardentes (aliados sofrem dano, mas não recebem as Brasas automáticas). Todos na área fazem Esquiva contra CD 16 (sucesso reduz o dano à metade). NR 3 (6 PDR): 8d8 de dano. NR 4 (8 PDR): 8d8 + 1d8 por Ponto de Brasas Ardentes em cada inimigo atingido (calculado após aplicar as 11 Brasas da Forma).',
            },
            {
                order: 7,
                nrRequired: 1,
                name: 'Universo Flamejante (Shichi no Kata - Kien Banshō)',
                actionType: 'Única',
                pdrCost: '3 / 4 / 6 / 7 PDR',
                description:
                    'Manobra Única. Fortalece o próximo Ataque Padrão realizado no turno com avanço e corte vertical descendente. Concede 5 Pontos de Fogo Fátuo na arma; se acertar, aplica 7 Brasas Ardentes (já incluindo Esquentar) e o alvo testa VIT contra CD 8 + FOR + metade do Nível de Personagem (arredondado para baixo) ou fica Derrubado. NR 1 (3 PDR): avança até 3 m e +2d10 Dano Cortante. NR 2 (4 PDR): avança até 4,5 m e +3d10. NR 3 (6 PDR): avança até 6 m e +4d10. NR 4 (7 PDR): avança até 7,5 m e +5d10.',
            },
            {
                order: 8,
                nrRequired: 3,
                name: 'Ignição (Hachi no Kata - Tenka)',
                actionType: 'Especial',
                pdrCost: '5 PDR',
                description:
                    'Manobra Especial (disponível a partir do NR 3). Envolve o corpo em chamas intensas. Concede 5 Pontos de Fogo Fátuo na arma. NR 3 (5 PDR): sofre 5 pontos de dano por turno durante 3 turnos; enquanto ativa, Ataques Padrão e técnicas ofensivas recebem +2d8 de dano concussivo. NR 4 (5 PDR): igual ao NR 3, mas o bônus aumenta para +4d8 de dano concussivo. Os bônus acumulam com Fogo Fátuo.',
            },
            {
                order: 9,
                nrRequired: 2,
                name: 'Rengoku (Ku no Kata - Rengoku)',
                actionType: 'Completa',
                pdrCost: '9 / 11 / 13 PDR',
                description:
                    'Manobra Completa (disponível a partir do NR 2; limite: 1 vez por combate; dano Cortante e Fogo). Ao anunciar, ganha 8 Pontos de Fogo Fátuo e todos os aliados (incluindo o usuário) recebem Encorajado até o fim do combate. Se acertar, aplica 13 Brasas Ardentes e Regeneração Suprimida por 2 turnos; o alvo testa VIT contra a mesma CD de FDV ou fica Em Chamas (1d4 Fogo/turno). Antes do golpe, o alvo testa FDV contra a CD do nível: falha = acerto automático, Crítico e Vulnerável a este golpe (dobra 2x); sucesso = rolagem de Acerto com +4 + bônus de Fogo Fátuo. Em todos os níveis soma +6 de dano fixo da arma. NR 2 (9 PDR): 12d12 Cortante + 4d10 Fogo + FOR + FDV + 3 por Fogo Fátuo (CD 25 + FOR + FDV). NR 3 (11 PDR): 21d12 Cortante + 8d10 Fogo + 6×FOR + 6×FDV + 10 por Fogo Fátuo (CD 33 + FOR + FDV). NR 4 (13 PDR): 42d12 Cortante + 12d10 Fogo + 6×FOR + 6×FDV + 10 por Fogo Fátuo + 1d12 Fogo por Brasa Ardente no alvo e aplica 1 Exaustão (CD 40 + FOR + FDV). Brasas Supremas (60+ Brasas): +FDV × FOR antes dos multiplicadores. Sinergia (Amor, Vento, Magma, Sol): 2 PDR por aliado para +5 de dano (após multiplicadores). Pode ser combinada com o 1º Estilo no mesmo turno.',
            },
        ],
    },
    {
        id: 'neve',
        slug: 'neve',
        foundryKey: 'resp_slayer_neve',
        name: 'Respiração da Neve',
        category: 'derivada',
        concept:
            'Yuki no Kokyū — Estilo criado por Takeshi Sato que usa o frio para aplicar acúmulos de Congelar, enfraquecer inimigos, restringir movimentos, ocultar aliados e acessar o Estado de Frio Extremo.',
        awaitingFullPack: false,
        forms: [
            {
                order: 1,
                nrRequired: 1,
                name: 'Fluxo de Neve (Ichi no Kata - Yuki no Nagare)',
                actionType: 'Especial',
                pdrCost: '1 / 1 / 2 / 2 PDR',
                description:
                    'Manobra Especial. Dispara rajada cortante de neve corpo a corpo ou até 5 m. Rolagem de Acerto com +2; ao atingir, aplica 1 acúmulo de Congelar. NR 1 (1 PDR): 2d4 de dano. NR 2 (1 PDR): 2d6. NR 3 (2 PDR): 2d8. NR 4 (2 PDR): 2d10. Passiva Especial — Congelar: 1–2 acúmulos = −1 em Acerto; 3–4 acúmulos = −2 em Acerto; 5 acúmulos = consome os 5 e aplica Prisão Glacial (Restrição de Movimentos até o fim do próximo turno; pode gastar Ação de Ataque em teste de FOR CD 8 + CAR para se libertar). Degelo Gradual: após 1 turno completo sem receber Congelar, perde 1 acúmulo ao fim de cada turno.',
            },
            {
                order: 2,
                nrRequired: 1,
                name: 'Inverno Sombrio (Ni no Kata - Yūtsuna Fuyu)',
                actionType: 'Especial',
                pdrCost: '2 / 2 / 3 / 4 PDR',
                description:
                    'Manobra Especial (recarga: 3 turnos). Queda térmica em raio de 5 m ao redor do usuário. Todos os inimigos na área rolam Esquiva contra o Acerto do usuário; atingidos recebem 1 Congelar e penalidades por 2 turnos (não acumula penalidade de Acerto com Congelar; aplica-se a maior). NR 1 (2 PDR): −1 em Acerto e dano. NR 2 (2 PDR): −2 em Acerto e dano. NR 3 (3 PDR): −3 em Acerto e dano. NR 4 (4 PDR): −3 em Acerto e −4 em dano.',
            },
            {
                order: 3,
                nrRequired: 1,
                name: 'Nevasca (San no Kata - Burizado)',
                actionType: 'Única',
                pdrCost: '3 PDR',
                description:
                    'Manobra Única. Desencadeia nevasca por turnos iguais à CAR (duração proposta: 2 a 4 turnos). Uma vez por rodada no seu turno, concede Furtividade (não é Invisibilidade) a um aliado na área (não a si mesmo). NR 1 (3 PDR): concede Furtividade a 1 aliado/rodada. NR 2 (3 PDR): aliado pode usar movimentação normal sob cobertura. NR 3 (3 PDR): +1 em testes de Furtividade na nevasca. NR 4 (3 PDR): +2 em testes de Furtividade na nevasca. Sinergia (Água, Vento, Cristal): aliado beneficiado recupera 2 PDR (1x por ativação).',
            },
            {
                order: 4,
                nrRequired: 1,
                name: 'Coração de Gelo (Shi no Kata - Aisu Hāto)',
                actionType: 'Especial',
                pdrCost: '3 PDR',
                description:
                    'Manobra Especial. Reduz a temperatura corporal por 2 turnos. NR 1 (3 PDR): +1 em Esquiva e Bloqueio. NR 2 (3 PDR): +2 em Esquiva e Bloqueio. NR 3 (3 PDR): +2 Esquiva/Bloqueio, +1 Acerto e desbloqueia Estado de Frio Extremo. NR 4 (3 PDR): +2 Esquiva/Bloqueio/Acerto e intensificação aprimorada. Estado de Frio Extremo (NR 3+, 1x/combate, 2 turnos, ativado com 4ª ou 6ª Forma sem PDR extra): sofre 1 Exaustão imediata; ao terminar, sofre dano físico inevitável ao PDV atual (NR 3: 2d8; NR 4: 3d8). Intensificação de Coração de Gelo: onda térmica em até 3 (NR 3) ou 4 (NR 4) inimigos a 5 m testando VIT CD 8 + CAR (falha = 2 Congelar, sucesso = 1). Ressonância Glacial (1x por rodada no estado): Congelamento Direcionado (+1 Congelar ao afetar com outra Forma) ou Proteção Térmica (RD 3 ao aliado protegido/ocultado até o próximo turno).',
            },
            {
                order: 5,
                nrRequired: 1,
                name: 'Avalanche Negativa (Go no Kata - Fu no Nadare)',
                actionType: 'Ataque',
                pdrCost: '2 / 3 / 4 / 5 PDR',
                description:
                    'Manobra Ataque. Golpe horizontal que libera avalanche de neve compactada. Ao atingir, aplica 1 Congelar e empurra o alvo até 1,5 m. NR 1 (2 PDR): +1 Acerto e 2d6 de dano. NR 2 (3 PDR): +1 Acerto e 4d8. NR 3 (4 PDR): +2 Acerto e 6d10. NR 4 (5 PDR): +2 Acerto e 8d10. Sinergia com Nevasca: aliado beneficiado pela Furtividade da 3ª Forma causa +1d4 de dano adicional ao acertar o alvo (1x por uso). Pode receber +1 Congelar via Ressonância Glacial em Frio Extremo.',
            },
            {
                order: 6,
                nrRequired: 1,
                name: 'Abaixo de Zero (Roku no Kata - Zero Ika)',
                actionType: 'Especial',
                pdrCost: '2 / 3 / 3 / 4 PDR',
                description:
                    'Manobra Especial (duração: 3 turnos; não cumulativa consigo mesma). Reveste a Nichirin ou projéteis com gelo; o primeiro ataque bem-sucedido por turno aplica 1 Congelar. NR 1 (2 PDR): +FDV em Acerto com a arma revestida. NR 2 (3 PDR): efeitos anteriores + FDV no dano de cada ataque. NR 3 (3 PDR): efeitos anteriores + ao aplicar Congelar, recupera 2 PDV ou 1 PDR (1x/turno, máx. 2x por ativação) e desbloqueia intensificação extrema. NR 4 (4 PDR): efeitos anteriores + quando um inimigo atingir 5 Congelar durante a Forma, explosão de gelo causa 6d4 de Concussão automático (1x por ativação, não desfaz Prisão Glacial). Intensificação em Frio Extremo (NR 3+): primeiro ataque bem-sucedido por turno aplica 2 Congelar ao todo.',
            },
            {
                order: 7,
                nrRequired: 1,
                name: 'A Canção de um Dia Frio (Shichi no Kata - Samui Hi no Uta)',
                actionType: 'Reação',
                pdrCost: '3 / 5 / 5 / 6 PDR',
                description:
                    'Manobra Reação (declarada antes da resolução de um Kekkijutsu). Redemoinho protetor de gelo e neve. NR 1 (3 PDR): anula efeitos negativos do Kekkijutsu contra o usuário (exceto dano). NR 2 (5 PDR): efeito anterior + reduz em 50% o dano do Kekkijutsu. NR 3 (5 PDR): efeitos anteriores + pode proteger um aliado a até 5 m em vez de si mesmo (inclusive contra área). NR 4 (6 PDR): efeitos anteriores + aplica 1 Congelar ao usuário do Kekkijutsu se estiver a até 5 m. Sinergia (NR 3+, Água/Vento/Cristal): aliado protegido pode realizar imediatamente um Ataque Padrão como Ataque de Oportunidade se em alcance. Em Frio Extremo, Proteção Térmica aplica RD 3 após a redução de 50%.',
            },
        ],
    },
    {
        id: 'pedra',
        slug: 'pedra',
        foundryKey: 'resp_slayer_pedra',
        name: 'Respiração da Pedra',
        category: 'elemental',
        concept:
            'Iwa no Kokyū — Combina força esmagadora, estabilidade corporal, percepção sísmica e Dano de Concussão que acumula Status de Quebra para expandir a margem de Acerto Crítico.',
        awaitingFullPack: false,
        forms: [
            {
                order: 0,
                nrRequired: 1,
                name: 'Passiva Especial — Status de Quebra',
                actionType: 'Passiva',
                pdrCost: '0 PDR',
                description:
                    'Passiva. Sempre que uma ação do praticante causar efetivamente Dano de Concussão, recebe 1 acúmulo de Quebra (máximo de 1 por ação, até o limite igual à FOR do praticante; permanece até o fim do combate e acompanha o praticante mesmo ao trocar de arma). Cada acúmulo reduz em 1 o resultado natural necessário para obter Acerto Crítico (ex.: FOR 5 permite reduzir de 20 para 15). Efeitos sísmicos e danos automáticos de Concussão também geram Quebra; danos reduzidos a zero não geram.',
            },
            {
                order: 1,
                nrRequired: 1,
                name: 'Serpentino Duplo (Ichi no Kata - Jamongan Sōkyoku)',
                actionType: 'Única',
                pdrCost: '1 / 2 / 2 / 3 PDR',
                description:
                    'Manobra Única. Após acertar um ataque, transmite um segundo impacto (sem nova rolagem de Acerto). O alvo testa VIT contra CD 10 + FOR + 1 para cada 10 pontos de dano efetivo do ataque inicial (sucesso evita o segundo impacto). O Dano de Ferida reduz o PDV Máximo; a Concussão pode gerar 1 Quebra. NR 1 (1 PDR): +1d4 Ferida + 1d6 Concussão. NR 2 (2 PDR): +1d6 Ferida + 2d6 Concussão. NR 3 (2 PDR): +2d4 Ferida + 3d6 Concussão. NR 4 (3 PDR): +2d4 Ferida + 4d6 + FOR Concussão.',
            },
            {
                order: 2,
                nrRequired: 1,
                name: 'Quebra Superior / Esmagamento da Superfície / Pedregulho Gigante (Ni no Kata)',
                actionType: 'Ataque',
                pdrCost: '3 / 3 / 4 / 4 PDR',
                description:
                    'Manobra Ataque (Tenmen Kudaki / Hyōmen Kurasshu / Kyoseki — variações visuais conforme a arma com os mesmos efeitos mecânicos). Exige rolagem de Acerto e pode gerar 1 Quebra. Aplica Sangramento no início dos próximos 2 turnos do alvo. NR 1 (3 PDR): 3d10 Concussão + Sangramento de 4 pontos por 2 turnos. NR 2 (3 PDR): 3d10 Concussão + Sangramento de 5 pontos por 2 turnos. NR 3 (4 PDR): 4d10 Concussão + Sangramento de 6 pontos por 2 turnos. NR 4 (4 PDR): 5d10 Concussão + Sangramento de 7 pontos por 2 turnos.',
            },
            {
                order: 3,
                nrRequired: 1,
                name: "Pele de Pedra / Flechas de Pedra (San no Kata - Ganku no Hadae / Sutōn'arō)",
                actionType: 'Reação',
                pdrCost: '3 / 3 / 3 / 4 PDR',
                description:
                    'Manobra Reação. Protege o praticante ou um aliado a até 3 m escolhendo 1 modalidade: (1) Defesa Circular — reduz o Acerto de ataques de uma mesma sequência ofensiva (antes das Defesas): NR 1 (3 PDR): −(1 + FOR ou DEX) em 1 ataque; NR 2 (3 PDR): −(2 + FOR ou DEX) em até 2 ataques; NR 3 (3 PDR): até 3 ataques + +1 em Bloqueio contra o agressor por 2 turnos; NR 4 (4 PDR): até 4 ataques + se o agressor errar um ataque afetado, realiza 1 Ataque Padrão imediato (se em alcance, 1x por ativação). (2) Barreira Sísmica — reduz dano de 1 ataque ou efeito físico (Cortante, Perfurante ou Concussão, inclusive em área; não reduz Trovejante): NR 1 (3 PDR): 1d6 + FOR; NR 2 (3 PDR): 2d6 + FOR; NR 3 (3 PDR): 3d6 + FOR; NR 4 (4 PDR): 4d6 + FOR. Sinergia (Metal, Cristal, Madeira): aliado protegido testa FDV CD 16 − CAR do praticante da Pedra para recuperar metade da CAR (arredondada para cima) em PDR.',
            },
            {
                order: 4,
                nrRequired: 3,
                name: 'Riólito, Subjugação Rápida / Ravina (Shi no Kata - Ryūmongan, Sokusei / Keikoku)',
                actionType: 'Ataque + Especial',
                pdrCost: '6 PDR',
                description:
                    'Manobra Ataque + Especial (disponível a partir do NR 3). Desfere 2 golpes esmagadores com rolagens de Acerto independentes; pode gerar até 2 acúmulos de Quebra se ambos causarem Concussão efetiva. NR 3 (6 PDR): 2 ataques de 6d6 Concussão por acerto. NR 4 (6 PDR): 2 ataques de 8d6 Concussão por acerto. Recuperação por Crítico: se obtiver pelo menos um Acerto Crítico na execução, recupera 2 PDR (1x por utilização).',
            },
            {
                order: 5,
                nrRequired: 1,
                name: 'Coração da Montanha (Go no Kata - Kaifuku-ryoku)',
                actionType: 'Especial',
                pdrCost: '5 PDR (+1 PDR/Contra-Impacto)',
                description:
                    'Manobra Especial (custo fixo 5 PDR; duração: 3 turnos; limite: 1x por combate; benefícios cumulativos por NR). NR 1 (Corpo de Pedra): Resistência a Cortante, Perfurante e Concussão (metade do dano após reduções) + Vantagem contra Derrubado e Empurrado apoiado no solo. NR 2 (Sentido Sísmico): percebe posição aproximada de criaturas em movimento em raio de 6 m no mesmo terreno. NR 3 (Contra-Impacto Sísmico): 1x/rodada após Bloqueio bem-sucedido, gasta 1 PDR (sem nova Reação) para onda contra agressor a até 3 m no solo (FOR CD 10 + FOR ou sofre 1d6 Concussão e é empurrado 1,5 m; pode gerar Quebra). NR 4 (Terremoto de Retaliação): Contra-Impacto causa 2d6 Concussão e em falha escolhe Empurrar até 3 m ou Derrubar, podendo criar Terreno Difícil de 1,5 m de raio até o próximo turno. Sinergia com Marca do Exterminador: ao ativar a Marca após já ter usado esta Forma no combate, reativa automaticamente sem ação nem custo inicial até o fim do combate.',
            },
        ],
    },
    {
        id: 'nevoa',
        slug: 'nevoa',
        foundryKey: 'resp_slayer_nevoa',
        name: 'Respiração da Névoa',
        category: 'derivada',
        concept:
            'Kasumi no Kokyū — Combina velocidade, mudanças bruscas de ritmo, cortes precisos e névoa física verdadeira gerada automaticamente pelas Formas para encobrir movimentos e prejudicar a pontaria adversária.',
        awaitingFullPack: false,
        forms: [
            {
                order: 0,
                nrRequired: 1,
                name: 'Passivas — Véu Nebuloso e Instinto Nebuloso',
                actionType: 'Passiva',
                pdrCost: '0 PDR',
                description:
                    'Passiva Elemental — Véu Nebuloso: ao usar qualquer Forma, gera névoa física automaticamente (0 PDR extra, antes das rolagens) em 4,5 m de raio até o início do próximo turno (salvo área/duração própria da Forma). Inimigos e aliados sofrem −2 em Acerto quando atacante, alvo ou linha de ataque atravessam a névoa (o praticante é imune à própria névoa; penalidades não acumulam). Passiva — Instinto Nebuloso: concede bônus em Acerto nas Formas ofensivas da Névoa (NR 1–2: +2; NR 3: +3; NR 4: +4; não soma com outro bônus fixo de Acerto da Forma, usando o maior; não vale para Ataque Padrão isolado).',
            },
            {
                order: 1,
                nrRequired: 1,
                name: 'Céu Suspenso (Ichi no Kata - Suiten Tōgasumi)',
                actionType: 'Especial',
                pdrCost: '1 / 1 / 2 / 2 PDR',
                description:
                    'Manobra Especial. Névoa de 4,5 m de raio. Efeito de Contato que dura até o fim do próximo turno e aplica dano adicional uma única vez no próximo Ataque Padrão ou Forma ofensiva que acertar (se errar, não é consumido). NR 1 (1 PDR): +SAB de dano. NR 2 (1 PDR): +SAB + 1. NR 3 (2 PDR): +SAB + 2. NR 4 (2 PDR): +SAB + 3.',
            },
            {
                order: 2,
                nrRequired: 1,
                name: 'Névoa de Oito Camadas (Ni no Kata - Yaekasumi)',
                actionType: 'Ataque',
                pdrCost: '3 PDR',
                description:
                    'Manobra Ataque. Névoa de 4,5 m de raio. Oito cortes sucessivos resolvidos em uma única rolagem de Acerto (com Instinto Nebuloso). NR 1 (3 PDR): 3d6 Cortante + dano normal da arma uma vez. NR 2 (3 PDR): 4d6 Cortante + dano da arma. NR 3 (3 PDR): 5d6 Cortante + dano da arma. NR 4 (3 PDR): 6d6 Cortante + dano da arma.',
            },
            {
                order: 3,
                nrRequired: 1,
                name: 'Expansão de Névoa (San no Kata - Kasan no Shibuki)',
                actionType: 'Reação',
                pdrCost: '3 PDR',
                description:
                    'Manobra Reação. Gera névoa de 6 m de raio centrada no praticante. Reduz o dano de 1 ataque recebido (corpo a corpo, à distância ou Kekkijutsu ofensivo redutível). Se anular completamente o dano, pode mover-se até 1,5 m como parte da Reação. NR 1–2 (3 PDR): reduz 1d6 + Nível de Exterminador. NR 3–4 (3 PDR): reduz 1d6 + Nível de Exterminador + SAB.',
            },
            {
                order: 4,
                nrRequired: 1,
                name: 'Corte de Advecção / Flecha Neblinada (Shi no Kata - Iryūgiri)',
                actionType: 'Especial',
                pdrCost: '2 / 2 / 3 / 3 PDR',
                description:
                    'Manobra Especial. Névoa de 4,5 m no ponto de ativação. Avança até 3 m e concede Vantagem à primeira rolagem elegível (Ataque Padrão ou Forma ofensiva) no turno; se acertar, soma dano adicional uma única vez. NR 1 (2 PDR): +1d6 Cortante. NR 2 (2 PDR): +2d6 Cortante. NR 3 (3 PDR): +3d6 Cortante. NR 4 (3 PDR): +4d6 Cortante.',
            },
            {
                order: 5,
                nrRequired: 1,
                name: 'Mar de Nuvens Neblinadas (Go no Kata - Kaun no Umi)',
                actionType: 'Ataque',
                pdrCost: '3 / 3 / 4 / 5 PDR',
                description:
                    'Manobra Ataque. Move-se até 3 m (sem provocar Ataques de Oportunidade dos alvos escolhidos) e ataca até 3 inimigos ao alcance com 1 rolagem de Acerto por alvo (com Instinto Nebuloso). Gera névoa de 6 m de raio no ponto final. O dano é total por alvo (sem somar o dano da arma). NR 1 (3 PDR): 3d6 Cortante. NR 2 (3 PDR): 4d6 Cortante. NR 3 (4 PDR): 5d6 Cortante. NR 4 (5 PDR): 6d6 Cortante.',
            },
            {
                order: 6,
                nrRequired: 1,
                name: 'Névoa sob o Luar (Roku no Kata - Tsuki no Kashō)',
                actionType: 'Completa',
                pdrCost: '4 / 5 / 6 / 7 PDR',
                description:
                    'Manobra Completa. Ataca todos os inimigos em cone de 6 m (1 rolagem de Acerto por inimigo, com Instinto Nebuloso; dano total por alvo sem somar dano da arma). Gera névoa de 6 m de raio ao redor do praticante. NR 1 (4 PDR): 4d6 Cortante. NR 2 (5 PDR): 5d6 Cortante. NR 3 (6 PDR): 6d6 Cortante. NR 4 (7 PDR): 8d6 Cortante.',
            },
            {
                order: 7,
                nrRequired: 2,
                name: 'Neblina — Oboro (Shichi no Kata - Oboro)',
                actionType: 'Especial',
                pdrCost: '4 / 5 / 6 PDR',
                description:
                    'Manobra Especial (disponível a partir do NR 2; duração: turno de ativação e turno seguinte). Cria Neblina Móvel de 6 m de raio que acompanha o praticante (inimigos que o atacarem na nuvem sofrem −3 em Acerto, substituindo o −2). Pode reposicionar-se até 3 m ao ativar e mais 3 m no turno seguinte sem gastar ação. Concede Vantagem no primeiro ataque ofensivo de cada um dos dois turnos. NR 2 (4 PDR): +2 em Esquiva. NR 3 (5 PDR): +3 em Esquiva. NR 4 (6 PDR): +4 em Esquiva.',
            },
            {
                order: 8,
                nrRequired: 2,
                name: 'Ofuscamento (Hachi no Kata - Nandoku-ka)',
                actionType: 'Única',
                pdrCost: '5 / 5 / 6 PDR',
                description:
                    'Manobra Única (disponível a partir do NR 2; duração: 3 turnos; névoa de 4,5 m de raio). Escolhe 1 inimigo e 1 aliado. NR 2 (5 PDR): inimigo recebe −3 em Acerto contra o praticante e o aliado (não soma com Véu/Oboro, usa o maior); ambos não recebem novos níveis de Exaustão durante o efeito. NR 3 (5 PDR): efeitos anteriores + praticante (não soma com Instinto Nebuloso) e aliado recebem +2 em Acerto contra o alvo. NR 4 (6 PDR): efeitos anteriores + Acertos Críticos desse inimigo contra o praticante ou aliado causam dano normal (sem multiplicador).',
            },
        ],
    },
    {
        id: 'metal',
        slug: 'metal',
        foundryKey: 'resp_slayer_metal',
        name: 'Respiração do Metal',
        category: 'derivada',
        concept:
            'Kinzoku no Kokyū — Derivada da Respiração da Pedra, segue o princípio da forja: acumula Temperatura via Forja Viva, transforma resistência e bloqueios em contra-impacto e desbloqueia o Estado Supremo Metal Branco.',
        awaitingFullPack: false,
        forms: [
            {
                order: 0,
                nrRequired: 1,
                name: 'Passivas e Estado Supremo — Forja Viva, Metal Branco e Martelo do Julgamento',
                actionType: 'Passiva / Única',
                pdrCost: '0 PDR',
                description:
                    'Forja Viva (Passiva): acumula Temperatura (0 a 6, máx. +3/rodada): +1 por Bloqueio bem-sucedido, +1 ao resistir condição física, +1 ao sofrer dano e ficar consciente. Benefícios em Bloqueio (somam com Formas): 2–3 pts = +1; 4–5 pts = +2; 6 pts = +3 e libera Metal Branco. Metal Branco (Ação Única, consome 6 Temperatura, 0 PDR, 3 turnos, 1x/combate): +3 Bloqueio, Resistência a Concussão, +1d8 Concussão no 1º acerto/turno, 1x/rodada ao bloquear corpo a corpo devolve VIT em Concussão, imune a Derrubado/Restrição física, Vantagem contra Fratura/Atordoamento físico; ao terminar, recebe 1 Exaustão (não acumula Temperatura ativo). Martelo do Julgamento (Passiva, NR 1+): ao obter Acerto Crítico com Ataque Padrão, realiza outro Ataque Padrão na mesma ação (0 PDR, metade do dano arredondado para cima, ignora Resistências). Sinergia (Chamas, Pedra, Magma): 1 aliado pode gastar 1 PDR para esse ataque causar dano total.',
            },
            {
                order: 1,
                nrRequired: 1,
                name: 'Metalizado (Ichi no Kata - Metaraizu)',
                actionType: 'Única',
                pdrCost: '2 / 3 / 3 / 3 PDR',
                description:
                    'Manobra Única (não reutilizável enquanto ativa; soma com Forja Viva). Cobre o corpo com camada metálica para reforçar Bloqueios. NR 1 (2 PDR): +metade da VIT (arredondada para cima) em Bloqueio por 2 turnos. NR 2 (3 PDR): +VIT em Bloqueio por 2 turnos. NR 3 (3 PDR): +VIT em Bloqueio por 3 turnos. NR 4 (3 PDR): +VIT em Bloqueio por 4 turnos.',
            },
            {
                order: 2,
                nrRequired: 1,
                name: 'Inabalável (Ni no Kata - Yuruginai)',
                actionType: 'Especial',
                pdrCost: '2 PDR',
                description:
                    'Manobra Especial (custo fixo 2 PDR em todos os níveis; duração: 2 turnos; não reutilizável enquanto ativa). Concede Resistência a dano Cortante e Perfurante (metade do dano final). Erro Crítico do Inimigo: se um inimigo obtiver Erro Crítico ao tentar acertar o usuário, o Ataque de Oportunidade normal do sistema recebe dano adicional de Concussão se acertar (NR 1: +1d4; NR 2: +2d4; NR 3: +3d4; NR 4: +4d4).',
            },
            {
                order: 3,
                nrRequired: 1,
                name: "Reação em Cadeia (San no Kata - Rensa Han'nō)",
                actionType: 'Especial',
                pdrCost: '2 / 3 / 3 / 4 PDR',
                description:
                    'Manobra Especial (duração: FDV turnos; efeito de contato 1x por ação; não reutilizável enquanto ativa). Metaliza a Nichirin, fortalecendo ataques Cortantes ou Perfurantes: NR 1 (2 PDR): +2 de dano; NR 2 (3 PDR): +4; NR 3 (3 PDR): +6; NR 4 (4 PDR): +8. Passiva Especial — O Dobro ou Nada: enquanto ativa, se obtiver resultado inferior a 10 na rolagem de Acerto (dado + atributo), pode repetir a rolagem (0 PDR); se a nova rolagem também não superar a Defesa do inimigo, recebe 1 ponto de Exaustão.',
            },
            {
                order: 4,
                nrRequired: 2,
                name: 'Duro como Aço (Shi no Kata - Hagane no Yō ni Katai)',
                actionType: 'Completa',
                pdrCost: '2 / 4 / 5 PDR',
                description:
                    'Manobra Completa (disponível a partir do NR 2; protege contra o próximo ataque inimigo que tiver o usuário como alvo). NR 2 (2 PDR): Vantagem na rolagem de Defesa (Esquiva ou Bloqueio). NR 3 (4 PDR): anula completamente o próximo ataque (sem rolagem de Bloqueio). NR 4 (5 PDR): anula completamente o próximo ataque e ganha um contra-ataque padrão contra o agressor após a anulação.',
            },
            {
                order: 5,
                nrRequired: 1,
                name: 'Forjado na Batalha (Go no Kata - Tatakai de Kitaerareta)',
                actionType: 'Especial',
                pdrCost: '4 PDR',
                description:
                    'Manobra Especial (custo fixo 4 PDR; duração: 8 turnos; usada durante um Ataque Padrão). Acumula Status de Metal por acerto bem-sucedido (até 4; cada estágio substitui o anterior): 1 acerto (Duro como Ferro) = +1 FOR; 2 acertos (Versátil como Chumbo) = +1 FOR, +1 FDV; 3 acertos (Precioso como Titânio) = +2 FOR, +1 FDV; 4 acertos (Banhado a Ouro) = +2 FOR, +2 FDV. Passiva Especial — Magnetismo: enquanto possuir VIT ou FOR 6+, pode escolher até 1 inimigo e forçá-lo a usar sua Ação de Ataque do turno contra o usuário do Metal (ou incluí-lo entre os alvos se for ataque múltiplo).',
            },
            {
                order: 6,
                nrRequired: 1,
                name: 'Batida de Martelo Sobre Batida de Martelo (Roku no Kata - Tettsui no Renzuchi)',
                actionType: 'Ataque',
                pdrCost: '3 / 4 / 5 / 6 PDR',
                description:
                    'Manobra Ataque (rolagem única de Acerto). Impacto esmagador que exige teste de VIT do alvo (CD 10 + FOR do usuário) se acertar. NR 1 (3 PDR): 2d8 + FOR Concussão; falha = Desequilibrado. NR 2 (4 PDR): 3d8 + FOR Concussão; falha = Derrubado. NR 3 (5 PDR): 4d8 + FOR Concussão (+1d8 se já estava Derrubado); falha = Derrubado. NR 4 (6 PDR): 5d8 + FOR Concussão (+2d8 se já estava Derrubado); falha = Derrubado (e Atordoado por 1 turno se já estava Derrubado).',
            },
            {
                order: 7,
                nrRequired: 1,
                name: 'A Têmpera que Ninguém Viu (Shichi no Kata - Mienai Tamagane)',
                actionType: 'Reação',
                pdrCost: '2 / 3 / 4 / 5 PDR',
                description:
                    'Manobra Reação (declarada ao receber condição física como Derrubado, Fratura, Restrição de Movimentos ou Atordoamento físico; não funciona contra condições mentais/espirituais nem anula o dano). Se a fonte não permitir teste original, nos NR 1–3 rola VIT CD 10 + FDV da fonte. NR 1 (2 PDR): +3 em VIT. NR 2 (3 PDR): +4 em VIT. NR 3 (4 PDR): +6 em VIT (inclusive contra condições físicas de fontes sobrenaturais). NR 4 (5 PDR): nega completamente a condição física sem teste.',
            },
            {
                order: 8,
                nrRequired: 3,
                name: 'A Forja que Criou a Si Mesma (Hachi no Kata - Mizukara o Tsukutta Tatara)',
                actionType: 'Completa',
                pdrCost: '8 / 10 PDR',
                description:
                    'Manobra Completa (disponível a partir do NR 3; requisito: 2+ acertos da 5ª Forma; limite: 1x por combate; consome todos os acertos da 5ª Forma acertando ou errando). NR 3 (8 PDR): 6d10 + FOR Concussão + 1d8 por acerto da 5ª Forma (máx. 4); ignora Resistência a Concussão. NR 4 (10 PDR): 8d10 + FOR Concussão + 1d10 por acerto da 5ª Forma (máx. 4); ignora Resistências físicas aplicáveis; se acertar, alvo testa VIT CD 10 + FOR ou fica Derrubado. Golpe de Forja: se Metal Branco estiver ativo, soma +2d10 Concussão e encerra Metal Branco imediatamente (aplicando o 1 nível de Exaustão previsto).',
            },
        ],
    },
    {
        id: 'magma',
        slug: 'magma',
        foundryKey: 'resp_slayer_magma',
        name: 'Respiração do Magma',
        category: 'derivada',
        concept:
            'Maguma no Kokyū — Estilo híbrido de pressão tectônica e calor abrasivo que aplica Camadas de Magma contínuas sobre inimigos, molda Zonas de Fusão no terreno e ergue defesas de obsidiana.',
        awaitingFullPack: false,
        forms: [
            {
                order: 0,
                nrRequired: 1,
                name: 'Passivas — Magma Aderido e Domínio Magmático',
                actionType: 'Passiva',
                pdrCost: '0 PDR',
                description:
                    'Magma Aderido: Formas aplicam Camadas de Magma (máx. por alvo: NR 1 = 4; NR 2 = 6; NR 3 = 8; NR 4 = 10). Cada Camada causa 1d4 Fogo no início do turno do alvo (roladas juntas; substitui o dano de Em Chamas; críticos não duplicam). O alvo perde 2 Camadas se não recebeu novas desde o turno anterior, ou gasta Ação de Movimento em VIT CD 10 + FDV (sucesso remove 2, falha remove 1). Domínio Magmático: 2ª e 4ª Formas criam Zonas de Fusão (máx. 3 simultâneas, duram até o início do 3º turno seguinte; Terreno Difícil + Dano de Fogo 1x/rodada ao entrar ou iniciar turno: NR 1 = 1d4; NR 2 = 1d6; NR 3 = 2d4; NR 4 = 2d6). O usuário é imune às próprias Zonas, pode criar passagens seguras para aliados e ganha +2 de dano fixo no 1º golpe de espada bem-sucedido do turno enquanto estiver em uma Zona.',
            },
            {
                order: 1,
                nrRequired: 1,
                name: 'Erupção de Ódio (Ichi no Kata - Funka ga Kirai)',
                actionType: 'Reação',
                pdrCost: '3 / 3 / 4 / 4 PDR',
                description:
                    'Manobra Reação. Quando prestes a receber Amedrontado, Desequilibrado, Desorientado ou Distraído, testa FDV contra a CD do efeito para anulá-lo antes da aplicação (não anula Atordoamento ou Paralisia). NR 1–2 (3 PDR): anula a condição em sucesso. NR 3 (4 PDR): efeito anterior + inimigo causador testa FDV (CD 10 + FDV do usuário) ou fica Desequilibrado. NR 4 (4 PDR): efeito anterior + ignora outra aplicação da mesma condição pela mesma fonte até o próximo turno.',
            },
            {
                order: 2,
                nrRequired: 1,
                name: 'Explosão Vulcânica (Ni no Kata - Kazan Bakuhatsu)',
                actionType: 'Especial',
                pdrCost: '3 / 3 / 4 / 5 PDR',
                description:
                    'Manobra Especial. Erupção sob 1 inimigo a até 9 m sobre superfície material. O alvo testa Esquiva CD 10 + FDV (sem Bloqueio; sucesso evita dano e Camadas). Cria Zona de Fusão de 1,5 m de raio no ponto mesmo se o alvo escapar. NR 1 (3 PDR): 2d6 + FDV Concussão + 1 Camada. NR 2 (3 PDR): 3d8 + FDV Concussão + 2 Camadas. NR 3 (4 PDR): 4d10 + FDV Concussão + 2 Camadas. NR 4 (5 PDR): 5d12 + FDV Concussão + 2 Camadas.',
            },
            {
                order: 3,
                nrRequired: 1,
                name: 'Rio de Lava (San no Kata - Yogan Kawa)',
                actionType: 'Ataque',
                pdrCost: '3 / 4 / 5 / 6 PDR',
                description:
                    'Manobra Ataque. Lança 3 ondas consecutivas de magma contra 1 inimigo a até 9 m (rolagem de Acerto por onda; dano substitui o da arma; cada onda que causar dano aplica 1 Camada). Se as 3 ondas causarem dano, alvo testa FOR CD 10 + FDV ou é Empurrado 1,5 m. NR 1 (3 PDR): 1d6 + FDV Cortante por onda. NR 2 (4 PDR): 1d8 + FDV Cortante por onda. NR 3 (5 PDR): 2d6 + FDV Cortante por onda; com 2+ ondas acertando, converte até 2 pontos em Dano de Ferida. NR 4 (6 PDR): 2d8 + FDV Cortante por onda; com 2+ ondas acertando, converte até 3 pontos em Dano de Ferida.',
            },
            {
                order: 4,
                nrRequired: 2,
                name: 'Cataclisma (Shi no Kata - Dai Hendo)',
                actionType: 'Completa',
                pdrCost: '6 / 7 / 8 PDR',
                description:
                    'Manobra Completa (disponível a partir do NR 2). Erupção circular ao redor do usuário (pode excluir aliados identificados e criar passagens seguras). Inimigos na área testam VIT CD 10 + FDV (sucesso = metade do dano, sem Camadas ou condições). A área torna-se uma Zona de Fusão do mesmo raio. NR 2 (6 PDR): 4d8 + FDV Concussão em 3 m; falha = 2 Camadas + Desequilibrado. NR 3 (7 PDR): 5d8 + FDV Concussão em 3 m; falha = 2 Camadas + Derrubado. NR 4 (8 PDR): 6d10 + FDV Concussão em 4,5 m; falha = 2 Camadas + Derrubado.',
            },
            {
                order: 5,
                nrRequired: 1,
                name: 'Proteção de Magma (Go no Kata - Maguma Hogo)',
                actionType: 'Reação ou Completa',
                pdrCost: '2 / 3 / 4 / 5 PDR',
                description:
                    'Manobra Reação ou Completa (alcance 6 m). Como Reação (reduz 1 ocorrência de dano): NR 1 (2 PDR): 1d6 + FDV; NR 2 (3 PDR): 1d10 + FDV; NR 3 (4 PDR): 2d8 + FDV; NR 4 (5 PDR): 2d10 + FDV. Pode consumir 1 Zona de Fusão própria a até 6 m para +1d8 de redução (NR 3+: se anular ataque corpo a corpo, agressor sofre 1d6 Cortante, 1x/rodada). Como Ação Completa (muralha de obsidiana 3×2 m, RD 0, dura até o início do 2º turno seguinte, máx. 2 construtos): NR 1 (2 PDR): 12 + FDV PDV; NR 2 (3 PDR): 18 + FDV PDV; NR 3 (4 PDR): 24 + FDV PDV; NR 4 (5 PDR): 36 + FDV PDV (pode criar 2ª muralha por +1 PDR). Consumir Zona de Fusão acrescenta +8 PDV à muralha.',
            },
            {
                order: 6,
                nrRequired: 2,
                name: 'Armadura do Rei / da Rainha (Roku no Kata - O no Yoroi)',
                actionType: 'Especial',
                pdrCost: '3 / 4 / 5 PDR',
                description:
                    'Manobra Especial (disponível a partir do NR 2; requisitos: VIT 3+ e FDV 3+; dura até o início do próximo turno). Concede RD contra Cortante, Perfurante e Concussão (não acumula com a RD da 8ª Forma; usa a maior). NR 2 (3 PDR): RD 4. NR 3 (4 PDR): RD 6 + primeiro inimigo em contato corpo a corpo na rodada sofre 1d6 Concussão. NR 4 (5 PDR): RD 8 + primeiro inimigo em contato corpo a corpo na rodada sofre 1d8 + FDV Concussão.',
            },
            {
                order: 7,
                nrRequired: 1,
                name: 'Pressão Sufocante (Shichi no Kata - Chissoku Atsu)',
                actionType: 'Especial',
                pdrCost: '2 / 2 / 3 / 4 PDR',
                description:
                    'Manobra Especial. Detona Camadas de Magma em 1 inimigo a até 9 m (Camadas são consumidas). Alvo testa VIT CD 10 + FDV (sucesso = metade do dano e evita condição). NR 1 (2 PDR): consome 2 Camadas; falha = Desequilibrado. NR 2 (2 PDR): consome 3 Camadas; falha = 2d6 Concussão + Desequilibrado. NR 3 (3 PDR): consome 4 Camadas; falha = 3d8 Concussão + Desorientado por 1 turno. NR 4 (4 PDR): consome 6 Camadas; falha = 4d8 + FDV Concussão + Desorientado por 1 turno + pode tentar Empurrar 3 m (FOR CD 10 + FDV); se falhar na VIT por 5+, pode trocar Desorientado por Atordoamento até o fim do próximo turno (1x/combate).',
            },
            {
                order: 8,
                nrRequired: 2,
                name: 'Núcleo da Perdição (Hachi no Kata - Unmei no Kaku)',
                actionType: 'Completa',
                pdrCost: '8 / 9 / 10 PDR',
                description:
                    'Manobra Completa (disponível a partir do NR 2; requisito: metade ou menos do PDV máximo; 1x por combate). Concede RD (não acumula com a 6ª Forma), margem de crítico ampliada com espada e dano extra no 1º golpe de espada bem-sucedido por turno (não dobra em crítico nem aplica Camadas). A partir do turno seguinte, perde 2 PDV no início de cada turno (ignora RD). Qualquer cura normal encerra a técnica. NR 2 (8 PDR): RD 5, crítico 19–20, +1d6 dano, 3 turnos (ao fim: 1 Exaustão). NR 3 (9 PDR): RD 8, crítico 19–20, +1d8 dano, 3 turnos (ao fim: 1 Exaustão). NR 4 (10 PDR): RD 10, crítico 18–20, +1d12 dano, 4 turnos (ao fim: 2 Exaustão; 1x durante o efeito, um ataque inimigo que reduziria a 0 PDV deixa com 1 PDV).',
            },
        ],
    },
    {
        id: 'sangue',
        slug: 'sangue',
        foundryKey: 'resp_slayer_sangue',
        name: 'Respiração do Sangue',
        category: 'derivada',
        concept:
            'Chi no Kokyū — Derivada da Respiração do Metal, voltada a medicina de batalha, desgaste por Sangramento, coagulação, drenagem e controle circulatório alimentados pela Aura de Sangue (Gotas de Vida).',
        awaitingFullPack: false,
        forms: [
            {
                order: 0,
                nrRequired: 1,
                name: 'Passiva Especial — Aura de Sangue (Maré Crescente) e Banho de Sangue',
                actionType: 'Passiva / Especial',
                pdrCost: '0 PDR (Banho: 3 PDR)',
                description:
                    'Aura de Sangue: acumula Gotas de Vida (0 a 7, máx. +3/rodada; zeradas ao fim do combate ou ao ficar Inconsciente/À Beira da Morte). Fontes válidas: dano hostil efetivo sofrido e dano efetivo de Sangramento/Hemorragia dos Pactos (1–9 PDV = +1 Gota; 10–19 = +2; 20+ = +3; autolesão/sacrifício de PDV não gera). Maré Crescente: acrescenta bônus de cura a cada alvo do 5º Pacto (e do Modo I do 8º Pacto) sem consumir Gotas: 2–3 Gotas = +1d4; 4–5 = +2d4; 6–7 = +3d4. Estado Supremo — Banho de Sangue (Ação Especial, 3 PDR, requisito 7 Gotas, 1x/combate, dura turno atual + próximo, não consome Gotas): escolha Modo Veia (1x por turno, cura 1d8 + VIT em si ou aliado a até 6 m, sem ação extra e sem Maré Crescente) ou Modo Artéria (1x por turno, Pacto ofensivo que acerte alvo com sangue manipulável causa +2d6 e recupera metade do dano adicional efetivo, limitado à VIT).',
            },
            {
                order: 1,
                nrRequired: 1,
                name: '1º Pacto — Coagulação Sanguínea (Saisho no Kyotei Ketsueki Gyōko)',
                actionType: 'Especial',
                pdrCost: '1 / 2 / 3 / 4 PDR',
                description:
                    'Manobra Especial (duração: 2 turnos; modos não acumulativos). Escolha: (1) Modo Lâmina Coagulada (efeito de contato 1x por ação de ataque padrão que acertar): NR 1 (1 PDR): +1d8; NR 2 (2 PDR): +2d8; NR 3 (3 PDR): +3d8; NR 4 (4 PDR): +4d8. Amplificação opcional ofensiva: pague PDV igual ao PDR gasto para receber bônus de Bloqueio igual à VIT pelo mesmo período. (2) Modo Coagulação Protetora (alvo por toque; 1x/turno reduz dano direto redutível; NR 2–4 também encerra 1 Sangramento comum): NR 1 (1 PDR): reduz 1d4 + metade da VIT (cima); NR 2 (2 PDR): 2d4 + metade da VIT; NR 3 (3 PDR): 3d4 + metade da VIT; NR 4 (4 PDR): 4d4 + metade da VIT.',
            },
            {
                order: 2,
                nrRequired: 1,
                name: '2º Pacto — Hemodiálise (Dai Ni Kyotei Ketsueki Tōseki)',
                actionType: 'Ataque ou Única (NR 3+: Reação)',
                pdrCost: '2 / 2 / 3 / 4 PDR',
                description:
                    'Manobra Ataque ou Única (a partir do NR 3, também Reação após a ocorrência; máx. 1x/rodada; alcance: usuário ou aliado a 1,5 m). NR 1 (2 PDR): recupera 1d6 + VIT PDV e remove Envenenamento. NR 2 (2 PDR): recupera 1d8 + VIT PDV e remove Envenenamento e Sangramento. NR 3 (3 PDR): recupera 2d6 + VIT PDV e remove Envenenamento, Sangramento e 1 efeito negativo removível de técnica/Kekkijutsu. NR 4 (4 PDR): recupera 2d8 + VIT PDV, remove os efeitos anteriores e 1 nível de Exaustão. Amplificação opcional: pague 2 PDV para +1d6 de cura no alvo. Não cura Necrótico em combate nem Ferida permanente; cura em 0 PDV segue regras normais.',
            },
            {
                order: 3,
                nrRequired: 1,
                name: '3º Pacto — Dose de Hemorragia (Dai San Kyotei Shukketsu-ryō)',
                actionType: 'Única',
                pdrCost: '2 / 2 / 3 / 3 PDR',
                description:
                    'Manobra Única (requisito: ter acertado um ataque padrão ou técnica ofensiva válida no alvo neste turno). O alvo testa VIT contra CD 12 + CAR; em falha, sofre Sangramento no início de cada turno (alimenta a Aura de Sangue; não acumula consigo mesmo, apenas renova duração). NR 1 (2 PDR): 1d6 por 2 turnos. NR 2 (2 PDR): 2d6 por 2 turnos. NR 3 (3 PDR): 3d6 por 2 turnos. NR 4 (3 PDR): 3d6 por 3 turnos. Amplificação opcional: pague 2 PDV na ativação para aplicar Regeneração Suprimida até o fim do próximo turno do alvo em caso de falha.',
            },
            {
                order: 4,
                nrRequired: 1,
                name: '4º Pacto — Drenagem (Dai Shi Kyotei Haisui)',
                actionType: 'Especial',
                pdrCost: '3 PDR',
                description:
                    'Manobra Especial (custo fixo 3 PDR). O primeiro acerto válido do turno gera 1 acúmulo (máx. 3; encerra se terminar o turno sem acertar). Bônus de dano (1x por ação; dano direto não gera Gotas): 1 acúmulo = VIT do inimigo; 2 acúmulos = VIT do inimigo + 2; 3 acúmulos = VIT do inimigo + 4. Drenagem de vida (1x/turno contra alvo com sangue manipulável): recupera metade do bônus de dano efetivo (arredondado para baixo), até o máximo de VIT do usuário + NR. A partir do NR 2, pode transferir essa cura a 1 aliado a até 3 m. Amplificação opcional: pague 2 PDV ao ativar para +1d4 na próxima recuperação transferida a um aliado.',
            },
            {
                order: 5,
                nrRequired: 1,
                name: '5º Pacto — Gotas de Sangue (Dai Go Kyotei Chi no Shizuku)',
                actionType: 'Completa',
                pdrCost: '3 / 3 / 4 / 5 PDR',
                description:
                    'Manobra Completa (raio de 6 m; todos os aliados elegíveis, incluindo o usuário, sem limite numérico). Recebe o bônus da Maré Crescente em cada alvo (+1d4 com 2–3 Gotas; +2d4 com 4–5; +3d4 com 6–7; não consome Gotas). NR 1 (3 PDR): 1d4 + VIT PDV. NR 2 (3 PDR): 1d6 + VIT PDV. NR 3 (4 PDR): 2d6 + VIT PDV. NR 4 (5 PDR): 3d6 + VIT PDV. Sinergia: aliados de Água, Amor, Veneno ou Luz que recuperem 1+ PDV também recuperam 1 PDR (1x por uso). Amplificação opcional: pague 2 PDV para +1d4 na cura de 1 único alvo.',
            },
            {
                order: 6,
                nrRequired: 1,
                name: '6º Pacto — Genética Aprimorada (Dai Roku Kyotei Kyōka Sareta Iden-gaku)',
                actionType: 'Especial',
                pdrCost: '2 / 3 / 3 / 4 PDR',
                description:
                    'Manobra Especial (escolha 1 modo; não acumulam). (1) Modo Fortalecimento (usuário; duração: VIT turnos): NR 1 (2 PDR): +1 Esquiva ou Bloqueio e 1 RD; NR 2 (3 PDR): +2 Esquiva/Bloqueio e 2 RD; NR 3 (3 PDR): +2, 2 RD e imune a novas aplicações de Vulnerável e Exaustão por ataques/técnicas; NR 4 (4 PDR): efeitos do NR 3 + deslocamento padrão dobrado. (2) Modo Regeneração (usuário, ou aliado por toque no NR 2+; recupera PDV no início dos próximos 2 turnos do alvo): NR 1 (2 PDR): 1d4/turno; NR 2 (3 PDR): 1d6/turno; NR 3 (3 PDR): 1d8/turno; NR 4 (4 PDR): 1d10/turno. Amplificação opcional (Regeneração): pague 2 PDV para +2 PDV na primeira recuperação.',
            },
            {
                order: 7,
                nrRequired: 2,
                name: '7º Pacto — Supressão (Dai Shichi Kyotei Yokusei)',
                actionType: 'Ataque',
                pdrCost: '4 / 4 / 5 PDR',
                description:
                    'Manobra Ataque (disponível a partir do NR 2; requisito: ter acertado o mesmo alvo no turno anterior). Rolagem de Acerto com bônus igual à FDV; se acertar, alvo testa VIT contra CD 12 + CAR. NR 2 (4 PDR): 4d12 de dano; falha = Amedrontado por 3 turnos. NR 3 (4 PDR): 6d12 de dano; falha = Amedrontado por 3 turnos. NR 4 (5 PDR): 6d12 de dano; falha = Amedrontado por 3 turnos + 1 Exaustão. Variação Colapso Circulatório (com Sangramento do usuário no alvo e 6+ Gotas): NR 2–3 substitui Amedrontado por 1 Exaustão (1x por combate por alvo); NR 4 mantém 1 Exaustão e pode trocar Amedrontado por Restrição de Movimentos até o fim do próximo turno. Amplificação opcional: pague 2 PDV para aplicar Regeneração Suprimida até o fim do próximo turno em caso de falha.',
            },
            {
                order: 8,
                nrRequired: 2,
                name: '8º Pacto — O Último Sacrifício (Dai Hachi Kyotei Saigo no Gisei)',
                actionType: 'Completa',
                pdrCost: '6 PDR',
                description:
                    'Manobra Completa (disponível a partir do NR 2; custo fixo 6 PDR; 1x por combate). Escolha 1 modo: (1) Modo I — Última Transfusão (todos os aliados elegíveis em 6 m, inclusive usuário; recebe Maré Crescente sem gastar Gotas; sem sacrifício de PDV): NR 2: 3d8 + VIT; NR 3: 4d8 + VIT; NR 4: 5d8 + VIT. Amplificação opcional: pague 2 PDV para +2d8 em 1 único aliado. (2) Modo II — Sacrifício Escarlate (requisitos: 5+ PDV e VIT 3+; área visível de 6 m contra inimigos): NR 2: 10d20 de dano, cai a 0 PDV (À Beira da Morte e realiza Teste de Morte); NR 3: 12d20 de dano, cai a 0 PDV e rola 2 Testes de Morte escolhendo o resultado mais favorável; NR 4: 12d20 + (4×FOR) ou + (4×DEX), permanece com 1 PDV e fica desmaiado pelo restante do combate.',
            },
        ],
    },
    {
        id: 'raposa',
        slug: 'raposa',
        foundryKey: 'resp_slayer_raposa',
        name: 'Respiração da Raposa',
        category: 'derivada',
        concept:
            'Kitsune no Kokyū — Estilo de proteção espiritual, recuperação, percepção e ilusão que une a guarda da Kitsune à astúcia da Gumiho, acumulando Véus até o Estado Supremo Nona Cauda.',
        awaitingFullPack: false,
        forms: [
            {
                order: 0,
                nrRequired: 1,
                name: 'Passivas e Estado Supremo — Olhos Escarlates, Véus da Raposa e Nona Cauda',
                actionType: 'Passiva / Ataque (Finalização)',
                pdrCost: '0 PDR (Finalização: 6 PDR)',
                description:
                    'Olhos Escarlates (Passiva): +2 em SAB/INT para Percepção visual, +1 PDR Máximo desde NR 1, imune a surpresa por ataques físicos; contraponto: −1 em Acerto de Ataques Padrão e Técnicas de Ataque. Véus da Raposa (0 a 9 Véus, máx. +2/rodada): +2 por Esquiva perfeita; +1 ao aplicar Distraído/Desorientado, usar Reação defensiva com sucesso, impedir dano a aliado ou curar aliado com Forma. Limiares: 1–3 Véus (+1 Esquiva/Véu, máx. +3); 4–6 Véus (+3 Esquiva, +1 Acerto/Véu acima de 3, máx. +3, e 1x/rodada inimigo que errar fica Distraído); 7–8 Véus (Vantagem no 1º ataque do turno; Desorientado dura 2 turnos). Estado Supremo — Nona Cauda (NR 4, consome 9 Véus, 1x/combate, dura FDV turnos máx. 3; encerra se sofrer dano que impeça Esquiva): ataques contra si têm Desvantagem, seus ataques têm Vantagem e libera Finalização Especial A Última Mentira é a Verdade (Ataque, 6 PDR: ataca com Vantagem; causa dano máximo dos dados da arma + 6d10 Cortante + FDV; alvo Distraído/Desorientado não usa Reações defensivas; encerra o estado e aplica 1 Exaustão).',
            },
            {
                order: 1,
                nrRequired: 1,
                name: 'Cauda da Primavera (Ichi no Kata - Tobimushi)',
                actionType: 'Ataque',
                pdrCost: '1 / 2 / 3 / 4 PDR',
                description:
                    'Manobra Ataque. Onda espiritual em cone que aplica Exaustão Temporária (dura 3 turnos) em inimigos e restaura aliados. NR 1 (1 PDR): 1 Exaustão em até 2 inimigos por 3 turnos. NR 2 (2 PDR): igual + remove 1 Exaustão dos aliados alcançados. NR 3 (3 PDR): 2 Exaustão em até 2 inimigos por 3 turnos + remove 1 Exaustão, Sangramento e Envenenamento de aliados. NR 4 (4 PDR): 2 Exaustão em até 3 inimigos por 3 turnos + remove 2 Exaustão, Sangramento e Envenenamento de aliados. Manifestação Gumiho: após atingir 1+ inimigo, pode consumir 1 Véu para deixar 1 alvo atingido Distraído.',
            },
            {
                order: 2,
                nrRequired: 1,
                name: 'Cauda Solar (Ni no Kata - Sōrātēru)',
                actionType: 'Especial',
                pdrCost: '2 / 2 / 3 / 3 PDR',
                description:
                    'Manobra Especial (dentro ou fora de combate). Restaura PDV do praticante e aliados (não restaura Dano de Ferida). NR 1 (2 PDR): 1d4 PDV (praticante e 1 aliado). NR 2 (2 PDR): 1d4 + 2 PDV. NR 3 (3 PDR): 1d4 + FDV + 2 PDV. NR 4 (3 PDR): 1d4 + FDV + 2 PDV (praticante e até 2 aliados). Manifestação Kitsune: após curar um aliado, pode consumir 1 Véu para o aliado deslocar-se até 1,5 m sem Ataques de Oportunidade.',
            },
            {
                order: 3,
                nrRequired: 2,
                name: 'Cauda do Outono (San no Kata - Aki no Shippo)',
                actionType: 'Reação',
                pdrCost: '3 PDR (+1 PDR pessoal)',
                description:
                    'Manobra Reação (disponível a partir do NR 2; escolha 1 modalidade). (1) Devorar o Kekkijutsu: anula 1 Kekkijutsu de alvo único direcionado a um aliado (NR 2–4: 3 PDR; uso em si mesmo custa +1 PDR; não funciona contra área/múltiplos alvos). (2) Cauda que Varre o Rastro (protege a si ou aliado a até 3 m): concede bônus em Esquiva contra ataque físico — NR 2 (3 PDR): +2; NR 3 (3 PDR): +3; NR 4 (3 PDR): +4. Em Esquiva bem-sucedida, pode consumir 1 Véu para deslocar o protegido 1,5 m sem Ataque de Oportunidade e deixar o agressor Distraído.',
            },
            {
                order: 4,
                nrRequired: 1,
                name: 'Cauda Lunar (Shi no Kata - Tsuki no O)',
                actionType: 'Passiva & Única',
                pdrCost: '2 / 3 / 4 / 5 PDR',
                description:
                    'Manobra Passiva & Única (dentro ou fora de combate; máx. 1 aliado protegido por vez; transferir exige Ação Única e novo custo). Amplia PDV Máximo e PDR Máximo do aliado (não recupera pontos gastos): NR 1 (2 PDR): +2; NR 2 (3 PDR): +3; NR 3 (4 PDR): +5; NR 4 (5 PDR): +6 e torna o aliado elegível à 9ª Forma. Manifestação Gumiho: 1x/rodada, quando o protegido for alvo de ataque, pode consumir 1 Véu (sem gastar Reação) para impor −2 na rolagem de Acerto desse ataque.',
            },
            {
                order: 5,
                nrRequired: 1,
                name: 'Cauda do Inverno (Go no Kata - Fuyu no Shippo)',
                actionType: 'Completa',
                pdrCost: '3 / 3 / 4 / 4 PDR',
                description:
                    'Manobra Completa. Posiciona-se costas com costas com 1 aliado criando escudo compartilhado até o próximo turno (não anula Kekkijutsus). NR 1 (3 PDR): anula o dano do próximo ataque físico que atingir qualquer um dos dois. NR 2 (3 PDR): igual + um dos dois recebe +2 no Acerto do próximo ataque. NR 3 (4 PDR): substitui o +2 por Vantagem no próximo ataque. NR 4 (4 PDR): igual ao NR 3 + aliado torna-se elegível à 9ª Forma. Manifestação Gumiho: quando o escudo anular um ataque, pode consumir 2 Véus para deixar o agressor Distraído.',
            },
            {
                order: 6,
                nrRequired: 2,
                name: 'Cauda da Sacerdotisa (Roku no Kata - Miko no Shippo)',
                actionType: 'Movimento',
                pdrCost: '1 PDR',
                description:
                    'Manobra Movimento (disponível a partir do NR 2; requisito: já ter usado Respiração da Recuperação neste combate; custo fixo 1 PDR; limite: metade da FDV arredondada para cima por combate). Concede uma utilização adicional da Respiração da Recuperação (ainda exige Ação Especial e teste de FDV). Manifestação Kitsune: se a utilização adicional for bem-sucedida, recebe 1 Véu (respeitando o limite por rodada).',
            },
            {
                order: 7,
                nrRequired: 2,
                name: 'Cauda do Profeta (Shichi no Kata - Yogen-sha no Shippo)',
                actionType: 'Ataque / Completa',
                pdrCost: '6 PDR',
                description:
                    'Disponível a partir do NR 2 (2 modalidades). (1) Fúria das Sete Caudas (Ataque, 6 PDR, dura 3 turnos consumindo a Ação de Ataque de cada turno): 1 rolagem de Acerto + FDV/turno (Vantagem se o alvo usar Bloqueio); cada acerto aplica Restrição de Movimentos por 1 turno. NR 2: 6d10/turno; NR 3: 9d10/turno; NR 4: 12d10/turno. Pode consumir 2 Véus na ativação para não arriscar atingir aliados adjacentes; ao encerrar, recebe 1 Exaustão. (2) Raposa de Nove Sombras (Completa, NR 3+, requisito 6+ Véus, consome 3 Véus, 6 PDR): cria 2 imagens ilusórias por 2 turnos (NR 3) ou 3 turnos (NR 4). Na 1ª tentativa de ataque por turno, inimigo testa INT CD 10 + INT do praticante; em falha, acerta e destrói uma imagem sem causar dano.',
            },
            {
                order: 8,
                nrRequired: 1,
                name: 'Cauda dos Espíritos (Hachi no Kata - Seirei no Shippo)',
                actionType: 'Ataque',
                pdrCost: '1–2 PDR (Mod. 1) / 5–6 PDR (Mod. 2)',
                description:
                    'Manobra Ataque (2 modalidades). (1) Vínculo Espiritual (máx. 1 ligação por vez): NR 1 (1 PDR): praticante e aliado recebem +1 Acerto e +1 dano; NR 2 (1 PDR): +2 Acerto e +1 dano; NR 3 (2 PDR): +2 Acerto e +2 dano; NR 4 (2 PDR): +2 Acerto, +2 dano e +1 em testes de resistência contra técnicas de CD fixa sem Esquiva/Bloqueio. (2) A Gumiho que Devorou Nove Corações (NR 3+, requisito 7+ Véus, consome 3 Véus; rolagem única de Acerto e dano): NR 3 (5 PDR): 2d8 Cortante; NR 4 (6 PDR): 2d12 Cortante. Se acertar, alvo testa FDV CD 10 + INT ou fica Confuso por 1 turno (automático se já estiver Distraído ou Desorientado).',
            },
            {
                order: 9,
                nrRequired: 4,
                name: 'O Canto Final da Raposa (Ku no Kata - Kitsune no Saigo no Uta)',
                actionType: 'Completa',
                pdrCost: '5 PDR',
                description:
                    'Manobra Completa (exclusiva do NR 4; custo fixo 5 PDR; não exige Véus nem Nona Cauda). Condições: aliado ao lado do praticante caído a 0 ou menos PDV ou morto neste combate, que tenha recebido a 4ª ou 5ª Forma em NR 4 no mesmo combate. O praticante sacrifica irreversivelmente a própria vida (morre imediatamente, sem testes de morte) para ressuscitar o aliado com PDV Máximo, PDR Máximo e +3 em todas as rolagens até o fim do combate.',
            },
        ],
    },
    {
        id: 'agua',
        slug: 'agua',
        foundryKey: 'resp_slayer_agua',
        name: 'Respiração da Água',
        category: 'elemental',
        concept:
            'Estilo versátil de fluxo contínuo, adaptação defensiva e transição suave entre formas.',
        forms: [
            {
                order: 1,
                nrRequired: 1,
                name: 'Barra de Superfície da Água (Ichi no Kata - Minamo Giri)',
                actionType: 'Única',
                pdrCost: '1 / 2 / 3 / 3 PDR',
                description:
                    'Manobra Única. O praticante concentra sua força em um corte rápido e preciso, semelhante a uma lâmina atravessando a superfície da água. A técnica acrescenta dano ao próximo ataque bem-sucedido, sem ser considerada um efeito de contato. NR 1 (1 PDR): Acrescenta 1d6 de dano ao próximo ataque bem-sucedido. NR 2 (2 PDR): O dano adicional aumenta para 2d6. NR 3 (3 PDR): O dano adicional aumenta para 3d6. NR 4 (3 PDR): O dano adicional aumenta para 4d6.',
            },
        ],
        awaitingFullPack: true,
    },
    {
        id: 'trovao',
        slug: 'trovao',
        foundryKey: 'resp_slayer_trovao',
        name: 'Respiração do Trovão',
        category: 'elemental',
        concept:
            'Estilo explosivo de aceleração instantânea nos membros inferiores e saque fulminante.',
        forms: [],
        awaitingFullPack: true,
    },
    {
        id: 'vento',
        slug: 'vento',
        foundryKey: 'resp_slayer_vento',
        name: 'Respiração do Vento',
        category: 'elemental',
        concept: 'Estilo agressivo de rajadas cortantes e avanço incessante sem conceder espaço.',
        forms: [],
        awaitingFullPack: true,
    },
    {
        id: 'recuperacao',
        slug: 'recuperacao',
        foundryKey: 'resp_slayer_recuperacao',
        name: 'Respiração da Recuperação',
        category: 'fundamental',
        concept:
            'Kaifuku no Kokyū — Estilo único fundamental que controla circulação, coração e fôlego para recuperar PDV e PDR simultaneamente sem custo de PDR (1 sucesso por combate).',
        awaitingFullPack: false,
        forms: [
            {
                order: 1,
                nrRequired: 1,
                name: 'Estilo Único — Respiração da Recuperação (Níveis de Personagem 1 a 14)',
                actionType: 'Especial',
                pdrCost: '0 PDR',
                description:
                    'Manobra Especial (0 PDR; limite: 1 sucesso por combate; pode usar com 0 PDR sofrendo penalidades de Esgotamento; bloqueada por Ofegante ou À Beira da Morte). Teste: 1d20 + FDV contra CD do nível (falha gasta a Ação Especial mas permite tentar novamente; 20 natural recupera +2 PDR por Nível de Respiração; sob Fadiga Espiritual, PDR recuperado cai pela metade arredondado para baixo; não cura Ferida permanente nem Necrótico bloqueado). Progressão por Nível de Personagem: Nv 1 (CD 14): 2d8+VIT PDV e 1d6+FDV PDR; Nv 2 (CD 14): 3d8+VIT e 2d6+FDV; Nv 3 (CD 14): 4d8+VIT e 2d6+FDV; Nv 4 (CD 12): 4d10+VIT e 3d6+FDV; Nv 5 (CD 12): 5d10+VIT e 3d6+FDV; Nv 6 (CD 12): 6d10+VIT e 4d6+FDV; Nv 7 (CD 12): 7d10+VIT e 4d6+FDV; Nv 8 (CD 10): 7d12+VIT e 5d8+FDV; Nv 9 (CD 10): 8d12+VIT e 5d8+FDV; Nv 10 (CD 10): 9d12+VIT e 6d8+FDV; Nv 11 (CD 10): 10d12+VIT e 6d8+FDV; Nv 12 (CD 8): 11d12+VIT e 7d8+FDV; Nv 13 (CD 8): 12d12+VIT e 8d8+FDV; Nv 14 (CD 8): 14d12+VIT e 9d8+FDV.',
            },
            {
                order: 2,
                nrRequired: 1,
                name: 'Efeitos Adicionais (Autocontrole Celular e Marcos de Nível)',
                actionType: 'Passiva / Aprimoramento',
                pdrCost: '0 PDR',
                description:
                    'Aprimoramentos integrados à mesma técnica: Passiva — Autocontrole Celular (Nv 1+): Vantagem em testes para resistir à aplicação de Envenenamento e Hemorragia (não se aplica ao teste de ativação). Nv 4 — Controle de Sangramento: em um sucesso, remove Sangramento e Hemorragia ativos em si. Nv 8 — Controle de Envenenamento: em um sucesso, se Envenenado, ignora 1 ocorrência do dano periódico no início do próximo turno (não remove o status nem Paralisia). Nv 12 — Controle de Fadiga: em um sucesso, ignora penalidades de 1 Fadiga (Corporal, Espiritual ou Mental) até o próximo turno (não anula Exaustão). Nv 14 — Domínio Máximo: dados máximos do Nível 14.',
            },
            {
                order: 3,
                nrRequired: 1,
                name: 'Última Chance',
                actionType: 'Reação',
                pdrCost: '0 PDR',
                description:
                    'Manobra Reação (0 PDR). Se um ataque reduziria o usuário a 0 PDV, pode tentar a Recuperação antes de entrar À Beira da Morte via 1d20 + FDV contra CD 15. Requisitos: ter Reação disponível, poder usar Respirações e não ter tentado Recuperação neste combate (inclusive com falha). Sucesso: recupera PDV e PDR do nível antes da incapacitação, permanece consciente se acima de 0 PDV e consome a única Recuperação do combate. Falha: aplicam-se as regras normais de 0 PDV e não pode repetir Última Chance no combate. Não impede morte direta, decapitação, destruição do corpo, PDV Máximo zerado ou Exaustão 8.',
            },
        ],
    },
    {
        id: 'concentracao-total',
        slug: 'concentracao-total',
        foundryKey: 'resp_slayer_concentracao_total',
        name: 'Respiração de Concentração Total',
        category: 'fundamental',
        concept:
            'Fundamento central dos Exterminadores para oxigenação máxima e sustentação contínua.',
        forms: [],
        awaitingFullPack: true,
    },
];
