export type AetherionColorCategory = 'ofensivo' | 'defesa' | 'recurso' | 'tatico';

export interface AetherionColorSpec {
    id: string;
    d12: number;
    nome: string;
    traco: string;
    hex: string;
    hexReal?: string;
    cat: AetherionColorCategory;
    resumo: string;
    passivo: string;
    ativo: string;
    oculto: string;
    limite: string;
}

export interface AetherionStageSpec {
    id: 0 | 1 | 2 | 3;
    sigla: 'I' | 'II' | 'III' | 'IV';
    nome: string;
    nv: string;
    resp: number;
    pdr: number;
    efeitos: readonly string[];
    marco: string;
}

export interface AetherionComboSpec {
    titulo: string;
    badge: string;
    pecas: string;
    desc: string;
    trava: string;
}

export interface AetherionLockRule {
    regra: string;
    pode: string;
    naoPode: string;
}

export interface AetherionLegacyMetal {
    d6: number;
    nome: string;
    vantagem: string;
    fraqueza: string;
    status: string;
}

export interface AetherionReferenceWeapon {
    id: string;
    nome: string;
    papel: string;
    nota: string;
}

export const AETHERION_CONSTITUENTS = [
    {
        papel: 'Estrutura Física',
        nome: 'Mithril',
        desc: 'Entrega leveza, resistência e maleabilidade qualitativa. Não reduz peso na ficha nem dá RD extra.',
    },
    {
        papel: 'Natureza Base',
        nome: 'Ferro de Areia Solar',
        desc: 'Preserva a natureza Nichirin da arma para enfrentar criaturas sobrenaturais, sem dominar a liga.',
    },
    {
        papel: 'Estabilidade Energética',
        nome: 'Acclorite Refinado',
        desc: 'Condução e estabilidade energética para suportar Formas e reforjas. Não cria consciência própria.',
    },
    {
        papel: 'Fixação Espiritual',
        nome: 'Cristal de Essência',
        desc: 'Fixa a ressonância do portador na matéria física, permitindo que a Cor e os Dons se manifestem.',
    },
] as const;

export const AETHERION_BAPTISMS = [
    {
        faixa: '1–2',
        resultado: 'Perturbado',
        pdr: 0,
        efeito: 'Exige cena de reconciliação distinta do marco de Simbiose.',
    },
    {
        faixa: '3–4',
        resultado: 'Comum',
        pdr: 0,
        efeito: 'Dualidade padrão; evolução normal por marcos.',
    },
    {
        faixa: '5',
        resultado: 'Purificado',
        pdr: 0,
        efeito: 'Reconhecimento inicial já cumprido; ainda exige nível e marco para Simbiose.',
    },
    {
        faixa: '6',
        resultado: 'Mestre',
        pdr: 5,
        efeito: 'Dualidade Avançada, Cor intensa no primeiro toque e +5 PDR Máximo persistente.',
    },
] as const;

export const AETHERION_COLORS: readonly AetherionColorSpec[] = [
    {
        id: 'cinza',
        d12: 1,
        nome: 'Cinza',
        traco: 'Silêncio',
        hex: '#969CA8',
        cat: 'recurso',
        resumo: 'Eficiência de PDR (−1 custo em Formas)',
        passivo:
            'Custo de PDR de Formas de Respiração usadas com esta lâmina reduzido em 1 (mínimo 0).',
        ativo: 'Nenhum Dom Ativo.',
        oculto: 'Silêncio Absoluto: os benefícios da própria Cor Cinza não podem ser suprimidos por corrupção espiritual. Não concede imunidade à Possessão nem aumenta a redução de PDR.',
        limite: 'Acumula com Identidade (−2 PDR total, mín. 0). Único caso com Despertar Latente permanente (1×, substitui Cinza sem somar passivos).',
    },
    {
        id: 'laranja',
        d12: 2,
        nome: 'Laranja',
        traco: 'Ferida',
        hex: '#F08A32',
        cat: 'ofensivo',
        resumo: '+3 Sangramento no contato + 1d4/turno (2 turnos)',
        passivo:
            'Ataques que acertam causam +3 de dano de Sangramento no contato e o alvo perde 1d4 PDV no início dos próximos 2 turnos (não cumulativo; renova duração).',
        ativo: '1×/combate: em acerto crítico, o Sangramento torna-se Permanente até o fim do combate, sem resistência ao status.',
        oculto: 'Três alvos sangrando simultaneamente por esta Cor ativam Desvantagem em Testes de Vitalidade contra o portador.',
        limite: '1 aplicação de +3 por ação por alvo; não ignora imunidade expressa; não duplica ticks entre armas do mesmo portador.',
    },
    {
        id: 'azul',
        d12: 3,
        nome: 'Azul',
        traco: 'Controle',
        hex: '#377DD2',
        cat: 'defesa',
        resumo: '+3 Esquiva/Bloqueio e contra-golpe automático',
        passivo: '+3 em Esquiva e Bloqueio.',
        ativo: 'Reação, 1×/rodada: após Bloqueio bem-sucedido corpo a corpo, gasta Reação para contra-golpe imediato sem rolagem de acerto (dano mínimo da arma).',
        oculto: 'Postura Azul: quase-bloqueios (defesas falhas por 2 ou menos) também ativam o contra-golpe.',
        limite: 'Em quase-bloqueio ainda sofre o dano original. Não vale contra ataque crítico, defesa crítica negativa ou golpe imbloqueável.',
    },
    {
        id: 'verde',
        d12: 4,
        nome: 'Verde',
        traco: 'Raízes',
        hex: '#42A66B',
        cat: 'defesa',
        resumo: 'Regeneração de PDV por turno + cura de emergência',
        passivo: 'Recupera PDV igual ao modificador de FDV no início do próprio turno.',
        ativo: '1×/combate, sem ação: ao cair abaixo de 25% do PDV máximo (vivo), recupera 2×FDV em PDV imediatamente.',
        oculto: 'Aura de 3m: aliados recuperam 1 PDV no início do próprio turno enquanto a lâmina estiver Íntegra.',
        limite: 'Limitada ao PDV máximo e a danos recuperáveis. Não substitui retorno a 1 PDV nem cura morte.',
    },
    {
        id: 'branca',
        d12: 5,
        nome: 'Branca',
        traco: 'Clareza',
        hex: '#F4F5F6',
        cat: 'tatico',
        resumo: '+3 Percepção Visual, luz 3m e anti-emboscada',
        passivo:
            '+3 em Testes de Sabedoria (percepção visual). Emite brilho suave de 3m que não apaga por meios comuns.',
        ativo: '1×/combate: revela a posição de um Oni oculto ou invisível a até 15m (direção mecânica; ponto exato narrativo).',
        oculto: 'O portador nunca pode ser surpreendido.',
        limite: 'Única Cor com luz própria mecânica. Não concede iniciativa automática, visão onisciente ou ações extras.',
    },
    {
        id: 'preta',
        d12: 6,
        nome: 'Preta',
        traco: 'Absorção',
        hex: '#505466',
        hexReal: '#24242C',
        cat: 'tatico',
        resumo: '+4 Bloqueio e cópia de Passivos de outras Cores',
        passivo: '+4 em Bloqueio.',
        ativo: '1×/sessão: mediante contato físico entre armas ou portadores, copia o Bônus Passivo Base de outra Nichirin por 1 cena.',
        oculto: 'Copia até 2 Cores distintas simultaneamente durante a sessão inteira.',
        limite: 'Não copia outra Preta, Dom Ativo/Oculto, Rank, Material ou Batismo. Não soma passivo repetido; copiar Rosa aumenta teto sem preencher PDR atual.',
    },
    {
        id: 'dourada',
        d12: 7,
        nome: 'Dourada',
        traco: 'Trovão',
        hex: '#D4AF37',
        cat: 'ofensivo',
        resumo: '+4 Acerto e rajada de 2 ou 3 ataques padrão',
        passivo:
            '+4 em rolagens de Acerto com esta lâmina (+5 total com Aetherion em Ataque Padrão).',
        ativo: '1×/combate: ao usar Ação de Ataque para Ataque Padrão, faz 2 ataques com −2 Acerto cada (+3 líquido com Aetherion+Cor).',
        oculto: 'Passa a permitir 3 ataques no mesmo Ataque Padrão (mantendo −2 Acerto em cada golpe).',
        limite: 'Substitui a mesma Ação de Ataque; não multiplica Nitoryu/Ryōtō (escolher uma substituição).',
    },
    {
        id: 'roxa',
        d12: 8,
        nome: 'Roxa',
        traco: 'Veneno',
        hex: '#8E55C7',
        cat: 'ofensivo',
        resumo: '+3 Dano Venenoso e supressão de regeneração',
        passivo:
            '+3 Dano Venenoso por ataque (Teste de Vitalidade CD 12; sucesso reduz à metade = 1). Resolve no início do turno do alvo.',
        ativo: '1×/combate: após 3 ataques consecutivos no mesmo alvo sem trocar, o veneno da 3ª aplicação ignora resistências.',
        oculto: 'O veneno suprime a regeneração de Oni em 50% enquanto durar.',
        limite: 'Imunidades explícitas permanecem. Combina com Interferência de Unificação (+25% → 75% de supressão por 2 turnos, máx. 100%).',
    },
    {
        id: 'coral',
        d12: 9,
        nome: 'Coral',
        traco: 'Urgência',
        hex: '#FF796D',
        cat: 'tatico',
        resumo: '+4 Iniciativa e controle de ordem de turno',
        passivo: '+4 em Iniciativa. Sempre.',
        ativo: '1×/combate: rouba a Iniciativa de um inimigo para agir imediatamente antes dele.',
        oculto: 'O portador age sempre no topo da Iniciativa.',
        limite: 'Se o inimigo já agiu nesta rodada, reposiciona para o próximo turno disponível — não duplica turno na mesma rodada.',
    },
    {
        id: 'rosa',
        d12: 10,
        nome: 'Rosa',
        traco: 'Proteção',
        hex: '#E99ABA',
        cat: 'recurso',
        resumo: '+4 PDR Máx./Nível de Respiração e Escudo Espiritual',
        passivo: '+4 PDR Máximo por Nível de Respiração (máximo +16 no Nível 4).',
        ativo: '1×/combate, Reação: aliado adjacente alvo de ataque recebe Escudo Espiritual com RD 3 contra aquele golpe (0 PDR).',
        oculto: 'Substitui o escudo individual por aura coletiva: todos os aliados a 3m recebem RD 2 até o início do próximo turno do portador.',
        limite: 'Usa apenas o maior Nível de Respiração (não soma primária + secundária). Em Identidade não soma RD 3 + RD 2.',
    },
    {
        id: 'vermelha',
        d12: 11,
        nome: 'Vermelha',
        traco: 'Luto Armado',
        hex: '#CB3545',
        cat: 'ofensivo',
        resumo: '+2 a +8 Dano Fixo consecutivo e Dano Máximo',
        passivo:
            '+2 Dano Fixo no 1º golpe; +2 extra por ataque consecutivo no mesmo alvo sem trocar, até +8 total (4º golpe).',
        ativo: '1×/combate: declara Alvo do Luto por 1 turno — todos os ataques do portador contra ele causam Dano Máximo sem rolar dados.',
        oculto: 'Alvo do Luto dura o combate inteiro e o acúmulo consecutivo não reseta enquanto o alvo viver.',
        limite: 'Dano Máximo vale só para ataques do próprio portador (não maximiza aliados, familiares ou dano contínuo independente).',
    },
    {
        id: 'ambar',
        d12: 12,
        nome: 'Âmbar',
        traco: 'Legado',
        hex: '#D99829',
        cat: 'tatico',
        resumo: 'Resistência a medo, rerrolagem e retorno a 1 PDV',
        passivo:
            '+2 em Resistência contra Amedrontado/medo. 1×/Descanso Curto, ao falhar teste ou ataque, rerrola com Vantagem.',
        ativo: '1×/combate, sem ação: ao ser reduzido a 0 PDV, retorna imediatamente a 1 PDV.',
        oculto: 'Dom Ativo funciona 2×/combate. Após retornar a 1 PDV, ganha +2 Acerto até o fim do combate (fonte única).',
        limite: 'Sem rerrolagens em cadeia. Não anula morte expressa por Ação Épica, Exaustão 8 ou sacrifício voluntário; 2 armas Âmbar continuam dando 2×.',
    },
];

export const AETHERION_STAGES: readonly AetherionStageSpec[] = [
    {
        id: 0,
        sigla: 'I',
        nome: 'Dualidade',
        nv: 'Nível 1+',
        resp: 1,
        pdr: 0,
        efeitos: [
            'Passivo Base e Dom Ativo da Cor disponíveis (se houver).',
            'Sob estresse extremo (<25% PDV): Teste de FDV CD 10; falha impõe −1 em ataques com a arma pelo resto do combate.',
        ],
        marco: 'Priorizar a missão acima da preservação da arma.',
    },
    {
        id: 1,
        sigla: 'II',
        nome: 'Simbiose',
        nv: 'Nível 4+',
        resp: 2,
        pdr: 10,
        efeitos: [
            'Substitui o bônus anterior para +10 PDR Máximo.',
            'Elimina o teste de estresse de Dualidade.',
            'Aquece narrativamente perto de Oni camuflado a até 9m; 1×/sessão o Mestre pode dar pista automática de perigo iminente.',
        ],
        marco: 'Enfrentar um teste real da confiança entre portador e arma.',
    },
    {
        id: 2,
        sigla: 'III',
        nome: 'Unificação',
        nv: 'Nível 8+',
        resp: 3,
        pdr: 20,
        efeitos: [
            'Substitui o bônus anterior para +20 PDR Máximo.',
            'Interferência de Regeneração (1×/combate): contra Oni Nv 3+, aumenta em +25 pontos percentuais a supressão já existente da arma por 2 turnos (máx. 100%).',
            '+3 em resistência contra efeitos que separam/corrompem o vínculo (e tais efeitos têm Desvantagem).',
            'Primeiro recuo de até 1,5m no próprio turno não provoca Ataque de Oportunidade.',
        ],
        marco: 'Sobreviver a algo que deveria ter matado o portador, usando a arma no limite.',
    },
    {
        id: 3,
        sigla: 'IV',
        nome: 'Identidade',
        nv: 'Nível 12+',
        resp: 4,
        pdr: 30,
        efeitos: [
            'Substitui o bônus anterior para +30 PDR Máximo.',
            'Indesarmável: Desarmar tem Desvantagem; se cair a até 3m, recupera imediatamente sem ação ou Reação.',
            'Latência Zero: Dom Ativo dispara sem declaração prévia quando elegível.',
            'Formas de Respiração usadas com esta arma custam −1 PDR (mínimo 0).',
            'Desbloqueia o Dom Oculto da Cor.',
        ],
        marco: 'Estágio final (não há 5º estágio; níveis 13–20 evoluem por Rank, Respirações e ficha).',
    },
];

export const AETHERION_LOCKS: readonly AetherionLockRule[] = [
    {
        regra: 'PDR Máximo (4 Armas)',
        pode: 'Somar maior Integração (+30) + maior Batismo (+5) + 1 passivo Rosa (+16) = +51 PDR máx.',
        naoPode:
            'Somar 4 armas em Identidade (+120) ou 4 Batismos Mestre (+20). Trocar de arma não recupera PDR gasto.',
    },
    {
        regra: 'Bônus de Aetherion',
        pode: '+1 Acerto em Ataque Padrão proficiente com a arma empunhada.',
        naoPode:
            'Somar por peças modulares, múltiplos Núcleos ou aplicar automaticamente a Formas de Respiração.',
    },
    {
        regra: 'Redução de PDR',
        pode: 'Cinza (−1) + Identidade (−1) acumulam entre si = −2 PDR (mín. 0).',
        naoPode:
            'Somar duas armas Cinza ou criar loop infinito reativando Forma gratuita na mesma ação.',
    },
    {
        regra: 'Ataques Múltiplos',
        pode: 'Dom Dourado substitui a Ação de Ataque por 2 golpes (3 em Identidade) com −2 Acerto cada.',
        naoPode:
            'Multiplicar substituições com Nitoryu/Ryōtō (escolher uma). Ataque de Reação não gera nova Ação de Ataque.',
    },
    {
        regra: 'Dons & Retorno a 1 PDV',
        pode: 'Cada Cor tem limite próprio por personagem (ex.: Âmbar Identidade = 2×/combate).',
        naoPode:
            'Duplicar recarga carregando duas armas da mesma Cor; disparar dois retornos a 1 PDV no mesmo golpe.',
    },
    {
        regra: 'Cópia da Cor Preta',
        pode: 'Copia 1 Passivo Base por cena (ou 2 Cores distintas pela sessão em Identidade) mediante contato físico.',
        naoPode:
            'Copiar outra Preta, copiar Dom Ativo/Oculto, Rank, Material, Batismo ou somar passivo que já possui.',
    },
];

export const AETHERION_COMBOS: readonly AetherionComboSpec[] = [
    {
        titulo: 'Tempestade de Precisão',
        badge: 'Dano / Acerto',
        pecas: 'Aetherion (+1) + Dourada (+4 Acerto) + Identidade',
        desc: 'Ataque Padrão regular rola com +5 Acerto. Ao acionar o Dom Dourado em Identidade, dispara 3 ataques na mesma Ação de Ataque mantendo +3 líquido em cada golpe (+1 metal +4 Cor −2 Dom).',
        trava: 'Não multiplica substituições de Nitoryu/Ryōtō; escolher uma substituição por Ação de Ataque.',
    },
    {
        titulo: 'Respiração Custo Zero',
        badge: 'Economia PDR',
        pecas: 'Cinza (−1 PDR) + Identidade (−1 PDR)',
        desc: 'Acumulam entre si para −2 PDR em toda Forma de Respiração usada com a lâmina (mínimo 0). Formas de custo 1 ou 2 saem a 0 PDR.',
        trava: 'Conserva ação, gatilho e limites; proibido reativar a mesma Forma gratuita em loop na mesma ação.',
    },
    {
        titulo: 'Teto Absoluto de Reserva (+51 PDR)',
        badge: 'Recurso Máximo',
        pecas: 'Identidade (+30) + Batismo Mestre (+5) + Rosa Nv 4 (+16)',
        desc: 'Alcança o teto máximo permitido pela camada: +51 PDR adicional sobre o PDR base do personagem.',
        trava: 'Carregar 4 armas com Mestre+Identidade continua dando +35 (+51 com Rosa), nunca +140.',
    },
    {
        titulo: 'Camaleão Tático (Dupla Cópia)',
        badge: 'Versatilidade',
        pecas: 'Preta (+4 Bloqueio) em Identidade + 2 Cores Aliadas',
        desc: 'Mantém +4 Bloqueio e copia dois Passivos Base distintos pela sessão inteira — ex.: Dourada (+4 Acerto) + Coral (+4 Iniciativa).',
        trava: 'Exige contato físico; não copia Dons, Rank, outra Preta ou passivo já existente. Copiar Rosa amplia o teto sem preencher PDR atual.',
    },
    {
        titulo: 'Corte Anti-Regeneração (75%)',
        badge: 'Caçador de Chefe',
        pecas: 'Roxa em Identidade (50%) + Unificação (Interferência +25%)',
        desc: 'Aplica +3 Dano Venenoso (VIT CD 12) com supressão de 50% de regeneração e declara Interferência contra Oni Nv 3+, elevando para 75% por 2 turnos.',
        trava: 'Interferência não cria supressão do zero — exige supressão já presente na arma. Teto absoluto: 100%.',
    },
    {
        titulo: 'Muralha de Contra-Golpe',
        badge: 'Defesa Ativa',
        pecas: 'Azul (+3 Esquiva/Bloqueio) + Identidade (Postura Azul)',
        desc: 'Bloqueia corpo a corpo com +3 e responde com contra-golpe automático (dano mínimo, sem rolagem). Em Identidade, quase-bloqueios (falha por ≤2) também ativam.',
        trava: 'Gasta Reação (1×/rodada). No quase-bloqueio o portador ainda sofre o dano do ataque inimigo.',
    },
    {
        titulo: 'Execução Sustentada',
        badge: 'Alvo Único',
        pecas: 'Vermelha (+2 a +8 fixo) + Alvo do Luto em Identidade',
        desc: 'Escala dano fixo até +8 no 4º golpe consecutivo sem resetar enquanto o Alvo do Luto viver, com todos os ataques do portador causando Dano Máximo.',
        trava: 'Maximiza apenas os ataques do próprio portador; não maximiza aliados, familiares ou dano contínuo separado.',
    },
    {
        titulo: 'Âncora da Morte',
        badge: 'Sobrevivência',
        pecas: 'Âmbar (+2 medo + rerrolagem) + Identidade (2× 1 PDV)',
        desc: 'Intercepta queda a 0 PDV duas vezes por combate (retornando a 1 PDV sem ação) e garante +2 Acerto até o fim do combate.',
        trava: 'Duas armas Âmbar ainda limitam a 2 retornos/combate; +2 Acerto não soma na 2ª ativação; não cancela morte por Ação Épica ou Exaustão 8.',
    },
];

export const AETHERION_LEGACY_METALS: readonly AetherionLegacyMetal[] = [
    {
        d6: 1,
        nome: 'Ferro de Areia Solar',
        vantagem: '1ª Carga de Névoa Espiritual de cada sessão não contava (pré-v3.1).',
        fraqueza: 'Nenhum custo extra (metal equilibrado).',
        status: 'Névoa removida na v3.1; fundido na receita base do Aetherion.',
    },
    {
        d6: 2,
        nome: 'Aço Estelar',
        vantagem:
            '1×/arco, o Dom Ativo da Cor podia ser usado 1 vez a mais no mesmo combate (pré-v3.1).',
        fraqueza: 'Visibilidade espiritual ampliada.',
        status: 'Substituído por Aetherion (+1 Acerto) na migração.',
    },
    {
        d6: 3,
        nome: 'Bronze de Sino',
        vantagem: '+1 em Resistência de vínculo e +2 contra possessão.',
        fraqueza: '−1 na Iniciativa.',
        status: 'Compensável com Cor Coral (+4) até migração.',
    },
    {
        d6: 4,
        nome: 'Prata de Luto',
        vantagem: '+1 Dano contra vampiros, criaturas de linhagem sangrenta e mortos-vivos.',
        fraqueza: 'Quebradiça: em 1 natural no ataque, sofre dano (−1 Acerto até manutenção).',
        status: 'Mitigável com Âmbar ou Dourada até migração.',
    },
    {
        d6: 5,
        nome: 'Aço de Trilho',
        vantagem:
            '+2 em testes contra efeitos de tempo, espaço e rota (loops, portas falsas, labirintos).',
        fraqueza: 'Interferência narrativa 1×/arco através da arma.',
        status: 'Combo clássico com Cor Branca (+3 Percepção Visual).',
    },
    {
        d6: 6,
        nome: 'Ferro Negro de Relicário',
        vantagem: 'Batismo de Forja rola com Vantagem (2d6, fica o maior).',
        fraqueza: 'Memória alheia residual na têmpera.',
        status: 'Eleva chance de Batismo Mestre (+5 PDR) de 16,7% para 30,6%.',
    },
];

export const AETHERION_REFERENCE_WEAPONS: readonly AetherionReferenceWeapon[] = [
    {
        id: 'ref-katana',
        nome: 'Katana',
        papel: 'Corte balanceado',
        nota: 'Silhueta padrão de lâmina curva em Aetherion.',
    },
    {
        id: 'ref-machado',
        nome: 'Machado',
        papel: 'Impacto e quebra',
        nota: 'Cabeça pesada com núcleo de condução central.',
    },
    {
        id: 'ref-manoplas',
        nome: 'Manoplas',
        papel: 'Combate próximo',
        nota: 'Placas articuladas em liga única (+1 único, não por peça).',
    },
    {
        id: 'ref-soqueiras',
        nome: 'Soqueiras',
        papel: 'Velocidade curta',
        nota: 'Apoio compacto para golpes sequenciais.',
    },
    {
        id: 'ref-lanca',
        nome: 'Lança',
        papel: 'Alcance e controle',
        nota: 'Ponta em Aetherion com haste balanceada.',
    },
];
