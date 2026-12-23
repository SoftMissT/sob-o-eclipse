/**
 * Catálogo base do Estúdio de Condução de Sessão (Retorno Sombrio).
 *
 * Regras de segurança e integridade:
 * - Cânone protegido: os dados abaixo são somente leitura; nenhuma ação do
 *   Estúdio reescreve o cânone automaticamente.
 * - Gate anti-spoiler: este arquivo vai para o bundle público. Nunca inclua
 *   termos selados, reviravoltas ocultas ou conteúdo de `docs/`.
 * - Dados privados do Mestre podem ser importados em runtime via JSON local
 *   (salvo apenas em `localStorage` no navegador do Mestre).
 */

export type PacingLevel = 'calmo' | 'equilibrado' | 'acelerando';
export type SceneProgressStatus = 'pendente' | 'em-cena' | 'concluida';
export type LockSeverity = 'critico' | 'canonico' | 'continuidade';
export type LockCheckStatus = 'seguro' | 'atencao' | 'risco';
export type StageThemeTone = 'crimson' | 'cobalt' | 'gold' | 'jade';

export interface PronunciationGuide {
    term: string;
    syllables: string;
    phoneticPtBr: string;
    tip: string;
}

export interface DialogueSample {
    id: string;
    context: string;
    line: string;
    subtext: string;
    delivery: string;
}

export interface RoleplayTrigger {
    when: string;
    reaction: string;
    avoid: string;
}

export interface RehearsalPrompt {
    id: string;
    playerPrompt: string;
    intent: string;
    suggestedAnswer: string;
    watchOut: string;
}

export interface CharacterRelation {
    targetId?: string;
    targetName: string;
    dynamic: string;
    tension: string;
}

export interface CanonLock {
    id: string;
    title: string;
    rule: string;
    severity: LockSeverity;
    keywords: readonly string[];
    scope: string;
}

export interface RegisteredDecision {
    id: string;
    sessionLabel: string;
    title: string;
    summary: string;
    consequence: string;
    characterIds: readonly string[];
    sceneIds: readonly string[];
}

export interface StudioLocation {
    id: string;
    name: string;
    pronunciation: string;
    district: string;
    atmosphere: string;
    sensoryCues: readonly string[];
}

export interface StudioEvent {
    id: string;
    label: string;
    when: string;
    summary: string;
    characterIds: readonly string[];
    sceneIds: readonly string[];
}

export interface StudioCharacter {
    id: string;
    code: string;
    tone?: StageThemeTone;
    name: string;
    alias: string;
    faction: string;
    role: string;
    arcStatus: string;
    summarySheet: string;
    pronunciation: PronunciationGuide;
    objectives: {
        immediate: string;
        underlying: string;
    };
    voice: {
        timbre: string;
        rhythm: string;
        register: string;
        diction: string;
    };
    personality: {
        traits: readonly string[];
        virtue: string;
        flaw: string;
    };
    relations: readonly CharacterRelation[];
    conflicts: {
        internal: string;
        external: string;
    };
    dialogueSamples: readonly DialogueSample[];
    mannerisms: readonly string[];
    roleplayTriggers: readonly RoleplayTrigger[];
    narrationWarnings: readonly string[];
    rehearsalPrompts: readonly RehearsalPrompt[];
    locationIds: readonly string[];
    eventIds: readonly string[];
    decisionIds: readonly string[];
    sceneIds: readonly string[];
    lockIds: readonly string[];
    shakaDirection: string;
    yuiNextStep: string;
}

export interface SceneNpcBeat {
    characterId?: string;
    name: string;
    entryCue: string;
    exitCue: string;
    agenda: string;
}

export interface SceneClue {
    id: string;
    title: string;
    detail: string;
    where: string;
    fallbackPath: string;
}

export interface SceneConsequence {
    condition: string;
    outcome: string;
}

export interface SceneItem {
    name: string;
    holder: string;
    relevance: string;
}

export interface SceneData {
    id: string;
    order: number;
    code: string;
    title: string;
    /** Caminho relativo a public/ para o banner 16:9 da sessão/cena. */
    banner?: string;
    actId: string;
    sessionId: string;
    locationId: string;
    objective: string;
    summary: string;
    atmosphere: string;
    pacingTarget: string;
    npcBeats: readonly SceneNpcBeat[];
    clues: readonly SceneClue[];
    consequences: readonly SceneConsequence[];
    items: readonly SceneItem[];
    gmReminders: readonly string[];
    rehearsalPrompts: readonly RehearsalPrompt[];
    pronunciations: readonly PronunciationGuide[];
    characterIds: readonly string[];
    eventIds: readonly string[];
    decisionIds: readonly string[];
    lockIds: readonly string[];
    shakaDirection: string;
    yuiNextStep: string;
}

export interface SessionPlan {
    id: string;
    actId: string;
    number: string;
    title: string;
    focus: string;
    targetDuration: string;
    openingHook: string;
}

export interface ActData {
    id: string;
    number: string;
    title: string;
    theme: string;
}

export interface CampaignStudioData {
    schema: 'gm-studio-pack.v1';
    id: string;
    name: string;
    subtitle: string;
    setting: string;
    canonStatus: string;
    acts: readonly ActData[];
    sessions: readonly SessionPlan[];
    locations: readonly StudioLocation[];
    events: readonly StudioEvent[];
    decisions: readonly RegisteredDecision[];
    locks: readonly CanonLock[];
    characters: readonly StudioCharacter[];
    scenes: readonly SceneData[];
}

export interface LockCheckMatch {
    lock: CanonLock;
    matchedTerms: readonly string[];
}

export interface LockCheckResult {
    status: LockCheckStatus;
    summary: string;
    matches: readonly LockCheckMatch[];
    tessiaAdvice: string;
}

export interface PrepChecklistItem {
    id: string;
    label: string;
    owner: 'Shaka' | 'Tessia' | 'Yui' | 'Yuna';
}

export interface PrepBrief {
    targetType: 'scene' | 'character';
    targetId: string;
    title: string;
    subtitle: string;
    canonNotice: string;
    focusSummary: string;
    checklist: readonly PrepChecklistItem[];
    questions: readonly string[];
    nextActions: readonly string[];
    specialists: {
        shaka: string;
        tessia: string;
        yui: string;
        yuna: string;
    };
    activeLocks: readonly CanonLock[];
}

export const STUDIO_STORAGE_KEYS = {
    draftState: 'soe_gm_studio_draft_v1',
    customPack: 'soe_gm_studio_pack_v1',
} as const;

export const RETORNO_SOMBRIO_STUDIO: CampaignStudioData = {
    schema: 'gm-studio-pack.v1',
    id: 'retorno-sombrio',
    name: 'Retorno Sombrio',
    subtitle: 'Painel de Preparo, Ensaio e Condução · Yuseong-gu',
    setting: 'Yuseong-gu, Daejeon · Coreia do Sul contemporânea',
    canonStatus:
        'Cânone protegido (somente leitura) · alterações nunca são gravadas automaticamente',
    acts: [
        {
            id: 'ato-1',
            number: 'Arco I · Parte 1',
            title: 'O Despertar & A Estrada do Rei',
            theme: 'Enfermaria de Yusung, viagem a Seul e a travessia pelas seis paradas da Seleção.',
        },
        {
            id: 'ato-2',
            number: 'Arco I · Parte 2',
            title: 'O Preço & Antigas Portas',
            theme: 'O domingo em Daejeon, o silêncio do templo e os primeiros passos diante da Toemasa.',
        },
    ],
    sessions: [
        {
            id: 'sessao-01',
            actId: 'ato-1',
            number: 'Sessões 01–02',
            title: 'O Despertar & A Estrada do Rei',
            focus: 'Conectar o retorno na enfermaria de Yusung à travessia da Seleção Final (왕의 길).',
            targetDuration: 'Finalizadas · referência de continuidade',
            openingHook:
                'Acordar na enfermaria de Yusung deveria trazer alívio, mas os registros não fecham.',
        },
        {
            id: 'sessao-02',
            actId: 'ato-2',
            number: 'Sessões 03–04',
            title: 'O Preço que Devo Pagar → Novos Nomes, Antigas Portas',
            focus: 'Consolidar as promessas do domingo em Daejeon e conduzir a Sessão 04.',
            targetDuration: 'Sessão 04',
            openingHook:
                'Segunda-feira em Yuseong-gu. Um novo rosto caminha por perto antes do convite reservado à Toemasa.',
        },
    ],
    locations: [
        {
            id: 'loc-yusung',
            name: 'Colégio Yusung · Pátio Leste',
            pronunciation: 'Yu-SÓNG (sílaba tônica suave no segundo bloco)',
            district: 'Yuseong-gu, Daejeon',
            atmosphere:
                'Luz fluorescente fria refletida no asfalto molhado; silêncio cortado por passos apressados.',
            sensoryCues: [
                'Cheiro de chuva recente misturado a giz e café de máquina.',
                'Zumbido constante do poste de luz perto do portão lateral.',
                'Eco metálico quando alguém fecha o armário de equipamentos.',
            ],
        },
        {
            id: 'loc-dongbaek',
            name: 'Casa de Chá Dongbaek',
            pronunciation: 'Dong-BÉK (o "k" final é seco, quase preso)',
            district: 'Beco antigo próximo ao parque de Yuseong',
            atmosphere:
                'Madeira escura, vapor de chá de cevada e biombos que abafam o ruído da avenida.',
            sensoryCues: [
                'Aroma de chá torrado e madeira envernizada.',
                'Som discreto da chaleira antes de qualquer resposta importante.',
                'Iluminação âmbar baixa que esconde expressões até o rosto inclinar.',
            ],
        },
        {
            id: 'loc-estacao',
            name: 'Estação Yuseong Oncheon · Saída 4',
            pronunciation: 'Yu-SÓNG On-TCHÓN',
            district: 'Avenida principal de Yuseong-gu',
            atmosphere:
                'Neon úmido, anúncios automáticos repetitivos e sombras longas nas escadas rolantes.',
            sensoryCues: [
                'Voz gravada anunciando o último trem em ritmo monótono.',
                'Vento frio subindo do túnel antes dos faróis aparecerem.',
                'Reflexo vermelho dos semáforos nas poças da saída.',
            ],
        },
    ],
    events: [
        {
            id: 'ev-sinal-fora-hora',
            label: 'O Sétimo Toque',
            when: 'Sessão 01 · 19h40',
            summary:
                'O alarme interno do Colégio Yusung soa após o encerramento das atividades, sem registro no painel da portaria.',
            characterIds: ['char-seojin', 'char-minjae'],
            sceneIds: ['cena-01', 'cena-02'],
        },
        {
            id: 'ev-envelope-selado',
            label: 'Entrega do Envelope sem Remetente',
            when: 'Sessão 01 · 21h15',
            summary:
                'Um envelope com carimbo antigo da tradição Dongbaek aparece no balcão antes do fechamento.',
            characterIds: ['char-hyerin', 'char-seojin'],
            sceneIds: ['cena-02', 'cena-03'],
        },
        {
            id: 'ev-desvio-plataforma',
            label: 'Atraso na Saída 4',
            when: 'Sessão 02 · 23h05',
            summary:
                'Testemunhas relatam uma figura observando os trilhos e desaparecendo antes da chegada da patrulha.',
            characterIds: ['char-taehoon', 'char-minjae'],
            sceneIds: ['cena-04'],
        },
    ],
    decisions: [
        {
            id: 'dec-protocolo-silencio',
            sessionLabel: 'Registro prévio · Prólogo',
            title: 'Acordo de discrição em área civil',
            summary:
                'O grupo concordou em não expor operações da Toemasa diante de estudantes ou câmeras públicas.',
            consequence:
                'Qualquer ação ostensiva gera cobrança imediata de Seo-jin e atenção indesejada da imprensa local.',
            characterIds: ['char-seojin', 'char-minjae'],
            sceneIds: ['cena-01', 'cena-04'],
        },
        {
            id: 'dec-divida-cha',
            sessionLabel: 'Registro prévio · Sessão 01',
            title: 'Palavra empenhada à Casa Dongbaek',
            summary:
                'Hye-rin aceitou compartilhar mapas antigos sob condição de receber aviso antes de qualquer incursão noturna.',
            consequence:
                'Quebrar essa promessa fecha o acesso aos arquivos da Casa Dongbaek no Ato II.',
            characterIds: ['char-hyerin'],
            sceneIds: ['cena-02', 'cena-03'],
        },
    ],
    locks: [
        {
            id: 'lock-discrecao-civil',
            title: 'Sigilo da Toemasa perante civis',
            rule: 'A existência operacional da Toemasa nunca é confirmada abertamente a civis comuns em Yuseong-gu.',
            severity: 'critico',
            keywords: ['toemasa', 'polícia', 'imprensa', 'revelar', 'público', 'tv', 'civis'],
            scope: 'Campanha inteira · Retorno Sombrio',
        },
        {
            id: 'lock-seojin-protocolo',
            title: 'Seo-jin não abandona o protocolo sem prova material',
            rule: 'Han Seo-jin jamais autoriza uma escalada armada apenas por palpite; ele exige vestígio físico ou testemunho cruzado.',
            severity: 'canonico',
            keywords: ['seo-jin', 'ataque', 'ordem', 'autorizar', 'invadir', 'armado', 'sem prova'],
            scope: 'Personagem · Han Seo-jin',
        },
        {
            id: 'lock-dongbaek-neutralidade',
            title: 'Casa Dongbaek mantém neutralidade formal',
            rule: 'Baek Hye-rin não toma partido militar direto; ela negocia informações, proteção de barreiras e memória histórica.',
            severity: 'canonico',
            keywords: ['dongbaek', 'hye-rin', 'lutar', 'combate', 'exército', 'aliar'],
            scope: 'Personagem · Baek Hye-rin',
        },
        {
            id: 'lock-minjae-nao-sabe-tudo',
            title: 'Min-jae desconhece o arquivo classificado',
            rule: 'Park Min-jae é recruta de campo recente e não conhece dossiês selados de escalões superiores.',
            severity: 'continuidade',
            keywords: ['min-jae', 'dossiê', 'selado', 'segredo', 'arquivo', 'alto escalão'],
            scope: 'Personagem · Park Min-jae',
        },
        {
            id: 'lock-sem-reescrita-auto',
            title: 'Decisões registradas não podem ser apagadas em improviso',
            rule: 'Se um improviso contradisser uma decisão já firmada na mesa, pausar e consultar Tessia antes de consolidar.',
            severity: 'critico',
            keywords: ['desfazer', 'ignorar decisão', 'nunca aconteceu', 'mudar passado', 'retcon'],
            scope: 'Regra de Mesa · Continuidade',
        },
    ],
    characters: [
        {
            id: 'char-seojin',
            code: 'NPC · 01',
            tone: 'crimson',
            name: 'Han Seo-jin',
            alias: 'Supervisor de Campo · 1ª Divisão',
            faction: 'Toemasa',
            role: 'Comandante tático local e filtro entre o protocolo e a realidade das ruas.',
            arcStatus: 'Ativo · Em vigilância contida',
            summarySheet:
                'Veterano metódico da Toemasa destacado para Daejeon. Prefere conter crises antes que virem manchete e mede cada palavra como quem assina um relatório oficial.',
            pronunciation: {
                term: 'Han Seo-jin',
                syllables: 'Han · Só-djin',
                phoneticPtBr: 'Rân Só-djin ("Seo" soa como "Só" aberto; "jin" como "djin" breve)',
                tip: 'Mantenha o sobrenome curto e seco; não alongue o final de "jin".',
            },
            objectives: {
                immediate:
                    'Descobrir quem acionou o alarme no Colégio Yusung sem alarmar a diretoria.',
                underlying:
                    'Evitar que a divisão de Daejeon perca autonomia por causa de um incidente mal contido.',
            },
            voice: {
                timbre: 'Grave moderado, firme, sem gritar.',
                rhythm: 'Frases curtas com pausas medidas antes de dar uma ordem.',
                register: 'Formal, econômico, técnico quando sob pressão.',
                diction: 'Consonantes limpas; quase nunca usa gírias ou adjetivos exagerados.',
            },
            personality: {
                traits: [
                    'Observador',
                    'Pragmático',
                    'Protetor à distância',
                    'Desconfiado de atalhos',
                ],
                virtue: 'Assume a responsabilidade pelos erros da equipe perante superiores.',
                flaw: 'Esconde informações demais achando que está protegendo os recrutas.',
            },
            relations: [
                {
                    targetId: 'char-minjae',
                    targetName: 'Park Min-jae',
                    dynamic: 'Mentor rigoroso que testa a disciplina do recruta.',
                    tension: 'Teme que o impulso de Min-jae o coloque em risco cedo demais.',
                },
                {
                    targetId: 'char-hyerin',
                    targetName: 'Baek Hye-rin',
                    dynamic: 'Respeito cauteloso entre instituições que dependem uma da outra.',
                    tension: 'Discordam sobre quem deve guardar os registros antigos do distrito.',
                },
            ],
            conflicts: {
                internal:
                    'Dever burocrático contra a intuição de que algo maior está acordando em Yuseong-gu.',
                external:
                    'Pressão para encerrar o caso como "falso alarme" antes do fim da semana.',
            },
            dialogueSamples: [
                {
                    id: 'dlg-seojin-1',
                    context: 'Ao encontrar os jogadores no pátio chuvoso',
                    line: 'Se vocês estão aqui porque ouviram o toque, digam a hora exata. Palpites ficam fora do relatório.',
                    subtext:
                        'Ele já sabe que não foi falha elétrica, mas quer testar a atenção do grupo.',
                    delivery:
                        'Tom baixo, olhando primeiro para o relógio de pulso, depois para os jogadores.',
                },
                {
                    id: 'dlg-seojin-2',
                    context: 'Quando pressionado a revelar mais do que pode',
                    line: 'Eu libero o que vocês conseguem sustentar em pé. O resto só atrapalha a leitura da cena.',
                    subtext: 'Não é desprezo; é medo real de expor o grupo antes da hora.',
                    delivery: 'Pausa de dois segundos antes de responder; ombros imóveis.',
                },
                {
                    id: 'dlg-seojin-3',
                    context: 'Encerrando uma conversa tensa',
                    line: 'Tragam um vestígio verificável até meia-noite. Sem isso, a rua volta a ser só uma rua.',
                    subtext:
                        'Está dando margem controlada para os jogadores agirem sem ordem oficial.',
                    delivery: 'Vira meio corpo para sair, deixando a última frase no ar.',
                },
            ],
            mannerisms: [
                'Ajeita a manga do casaco escuro antes de fazer uma pergunta incômoda.',
                'Anota horários exatos num caderno pequeno de capa preta, nunca no celular em público.',
                'Quando desconfia de uma mentira, apenas inclina levemente a cabeça e fica em silêncio.',
            ],
            roleplayTriggers: [
                {
                    when: 'Um jogador improvisa uma desculpa apressada ou contraditória',
                    reaction:
                        'Ele repete a frase do jogador quase palavra por palavra, em tom neutro, esperando a correção.',
                    avoid: 'Não transforme Seo-jin em vilão autoritário que grita ou pune sem motivo.',
                },
                {
                    when: 'O grupo apresenta uma evidência concreta e bem observada',
                    reaction:
                        'Ele baixa a guarda por um instante, fecha o caderno e oferece uma concessão prática.',
                    avoid: 'Não entregue respostas prontas; recompense com acesso ou tempo.',
                },
            ],
            narrationWarnings: [
                'Não acelerar as falas de Seo-jin: ele controla a sala pelo silêncio, não pela quantidade de texto.',
                'Lembrar do lock: ele NÃO autoriza invasão armada sem prova material.',
                'Devolver a pergunta aos jogadores depois de cada instrução curta.',
            ],
            rehearsalPrompts: [
                {
                    id: 'qa-seojin-1',
                    playerPrompt: '“Chefe, por que a Toemasa não fecha logo o colégio inteiro?”',
                    intent: 'Testar o limite entre segurança operacional e sigilo civil.',
                    suggestedAnswer:
                        '“Fechar um colégio sem laudo traz três emissoras para a calçada em vinte minutos. Quer trabalhar sob holofote ou quer resolver o problema?”',
                    watchOut:
                        'Não revelar procedimentos internos selados nem nomes de divisões não apresentadas.',
                },
                {
                    id: 'qa-seojin-2',
                    playerPrompt: '“Você confia na gente para ir até a Casa Dongbaek?”',
                    intent: 'Medir o vínculo e o nível de autonomia do grupo.',
                    suggestedAnswer:
                        '“Confio no que vocês observam. Vá, ouça Baek Hye-rin com respeito e não prometa nada em nome da 1ª Divisão.”',
                    watchOut: 'Manter o respeito formal pela Casa Dongbaek (lock de neutralidade).',
                },
            ],
            locationIds: ['loc-yusung', 'loc-estacao'],
            eventIds: ['ev-sinal-fora-hora', 'ev-envelope-selado'],
            decisionIds: ['dec-protocolo-silencio'],
            sceneIds: ['cena-01', 'cena-03', 'cena-04'],
            lockIds: ['lock-discrecao-civil', 'lock-seojin-protocolo'],
            shakaDirection:
                'Interprete Seo-jin como uma lâmina ainda na bainha: contenção corporal, frases econômicas e peso no olhar. Deixe dois segundos de silêncio antes de cada decisão importante.',
            yuiNextStep:
                'Treine as 3 falas-chave em voz alta, confira o lock de protocolo com Tessia e marque o horário exato do Sétimo Toque na Cena 01.',
        },
        {
            id: 'char-minjae',
            code: 'NPC · 02',
            tone: 'cobalt',
            name: 'Park Min-jae',
            alias: 'Recruta de Reconhecimento · Yusung',
            faction: 'Yusung',
            role: 'Olhos e ouvidos no colégio; ponte emocional entre a vida estudantil e a vigília noturna.',
            arcStatus: 'Ativo · Ansioso para provar valor',
            summarySheet:
                'Estudante recém-iniciado que conhece cada corredor, portão e fofoca do Colégio Yusung. Observador nato, mas ainda tropeça quando precisa esconder nervosismo.',
            pronunciation: {
                term: 'Park Min-jae',
                syllables: 'Pák · Min-djé',
                phoneticPtBr:
                    'Pák Min-djé ("Park" soa próximo de "Pák", sem "r" forte; "jae" como "djé")',
                tip: 'Fale com energia leve; evite pronunciar "Parque" em português.',
            },
            objectives: {
                immediate:
                    'Entregar o croqui das câmeras cegas do pátio sem ser flagrado pelo inspetor.',
                underlying:
                    'Mostrar a Seo-jin que merece ficar na linha de frente em vez de só vigiar corredores.',
            },
            voice: {
                timbre: 'Médio-agudo, expressivo e caloroso.',
                rhythm: 'Rápido quando empolgado; gagueja levemente quando tenta parecer veterano.',
                register:
                    'Coloquial respeitoso, misturando gíria escolar com termos técnicos aprendidos ontem.',
                diction: 'Natural, com pequenas interrupções para checar se alguém está ouvindo.',
            },
            personality: {
                traits: ['Leal', 'Curioso', 'Impulsivo', 'Atento a detalhes cotidianos'],
                virtue: 'Percebe pequenas mudanças na rotina das pessoas antes dos veteranos.',
                flaw: 'Preenche silêncios constrangedores falando um pouco demais.',
            },
            relations: [
                {
                    targetId: 'char-seojin',
                    targetName: 'Han Seo-jin',
                    dynamic: 'Admira profundamente, mas fica tenso sob avaliação.',
                    tension: 'Acha que Seo-jin esconde o jogo por não confiar nele.',
                },
                {
                    targetId: 'char-taehoon',
                    targetName: 'Choi Tae-hoon',
                    dynamic: 'Contato de rua que Min-jae respeita com certo receio.',
                    tension: 'Não sabe até onde pode confiar nos avisos crípticos de Tae-hoon.',
                },
            ],
            conflicts: {
                internal: 'Medo real da noite contra a vontade de não decepcionar os colegas.',
                external: 'Equilibrar provas, horários da família e a vigília após o pôr do sol.',
            },
            dialogueSamples: [
                {
                    id: 'dlg-minjae-1',
                    context: 'Entregando uma pista às pressas',
                    line: 'Olha, eu sei que parece coisa pequena, mas o relógio da quadra atrasou quatro minutos exatamente quando o sinal tocou.',
                    subtext: 'Ele quer que validem sua observação; está com medo de soar bobo.',
                    delivery: 'Fala inclinando o corpo para frente, segurando a alça da mochila.',
                },
                {
                    id: 'dlg-minjae-2',
                    context: 'Quando alguém sugere ir sozinho',
                    line: 'Espera — se eu ficar só olhando o portão de novo, eu não vou aprender nada. Me deixa pelo menos acompanhar até a esquina.',
                    subtext: 'Coragem misturada com insegurança genuína.',
                    delivery: 'Começa firme, suaviza no final ao perceber o peso do pedido.',
                },
            ],
            mannerisms: [
                'Gira uma caneta entre os dedos enquanto pensa.',
                'Olha rapidamente por cima do ombro ao mencionar nomes de facções.',
                'Ajeita os fones no pescoço sempre que tenta disfarçar nervosismo.',
            ],
            roleplayTriggers: [
                {
                    when: 'Os jogadores elogiam uma pista que ele encontrou',
                    reaction:
                        'Ele se ilumina na hora e lembra de um detalhe extra sobre o ambiente.',
                    avoid: 'Não deixe Min-jae saber segredos de alto escalão (lock de continuidade).',
                },
                {
                    when: 'O grupo trata Min-jae com frieza excessiva',
                    reaction: 'Ele recua, fica formal demais e entrega apenas o mínimo combinado.',
                    avoid: 'Não o transforme em alívio cômico raso; ele sente o peso da situação.',
                },
            ],
            narrationWarnings: [
                'Cuidado para não acelerar o ritmo da mesa inteira por causa da fala rápida de Min-jae.',
                'Lock ativo: Min-jae NÃO conhece dossiês selados nem segredos antigos.',
            ],
            rehearsalPrompts: [
                {
                    id: 'qa-minjae-1',
                    playerPrompt: '“Min-jae, você viu quem entrou pelo portão leste?”',
                    intent: 'Extrair pista visual sem entregar a solução inteira.',
                    suggestedAnswer:
                        '“Não deu para ver o rosto por causa do guarda-chuva escuro, mas a pessoa sabia exatamente qual câmera estava quebrada desde terça.”',
                    watchOut: 'Manter a identidade do suspeito aberta e compatível com a Cena 02.',
                },
            ],
            locationIds: ['loc-yusung', 'loc-estacao'],
            eventIds: ['ev-sinal-fora-hora', 'ev-desvio-plataforma'],
            decisionIds: ['dec-protocolo-silencio'],
            sceneIds: ['cena-01', 'cena-04'],
            lockIds: ['lock-minjae-nao-sabe-tudo', 'lock-discrecao-civil'],
            shakaDirection:
                'Use Min-jae para humanizar o perigo: voz viva, gestos inquietos, mas um instante de silêncio sincero quando ele percebe que o risco é real.',
            yuiNextStep:
                'Revise o detalhe da câmera quebrada na Cena 01 e confirme que Min-jae não extrapola o conhecimento de recruta.',
        },
        {
            id: 'char-hyerin',
            code: 'NPC · 03',
            tone: 'gold',
            name: 'Baek Hye-rin',
            alias: 'Guardiã do Arquivo · Casa Dongbaek',
            faction: 'Dongbaek',
            role: 'Curadora da memória local, tradutora de sinais antigos e mediadora diplomática.',
            arcStatus: 'Ativa · Neutra e atenta',
            summarySheet:
                'Anfitriã serena da Casa de Chá Dongbaek. Fala com polidez impecável e lembra cada promessa feita sob seu teto.',
            pronunciation: {
                term: 'Baek Hye-rin',
                syllables: 'Bék · Riê-rin',
                phoneticPtBr:
                    'Bék Riê-rin ("Baek" como "Bék" seco; "Hye" como "Riê" suave com sopro)',
                tip: 'Fale sem pressa; o ritmo calmo já ajuda a acertar a sílaba "Hye".',
            },
            objectives: {
                immediate:
                    'Avaliar se o grupo respeita acordos antes de entregar o mapa antigo das galerias.',
                underlying:
                    'Preservar as barreiras tradicionais de Yuseong-gu sem transformar a casa em campo de batalha.',
            },
            voice: {
                timbre: 'Suave, aveludado e preciso.',
                rhythm: 'Lento e constante, nunca interrompe quem fala.',
                register: 'Culto, cortês, cheio de metáforas discretas sobre tempo e memória.',
                diction:
                    'Clarita impecável; usa o silêncio como resposta quando algo é indelicado.',
            },
            personality: {
                traits: ['Diplomática', 'Memória impecável', 'Cautelosa', 'Firme nos limites'],
                virtue: 'Nunca mente diretamente; prefere escolher o momento certo da verdade.',
                flaw: 'Pode parecer distante quando a urgência dos jogadores pede ação imediata.',
            },
            relations: [
                {
                    targetId: 'char-seojin',
                    targetName: 'Han Seo-jin',
                    dynamic: 'Aliança de conveniência baseada em palavra cumprida.',
                    tension: 'Considera a Toemasa apressada demais com o que não compreende.',
                },
            ],
            conflicts: {
                internal:
                    'Manter a neutralidade da Casa Dongbaek mesmo sabendo que a tempestade se aproxima.',
                external: 'Impedir que jovens recrutas quebrem protocolos antigos por impaciência.',
            },
            dialogueSamples: [
                {
                    id: 'dlg-hyerin-1',
                    context: 'Recebendo o grupo na Casa de Chá Dongbaek',
                    line: 'Sentem-se primeiro. Quem entra correndo traz a chuva para dentro e não enxerga o que já estava na mesa.',
                    subtext: 'Está testando se os jogadores sabem ouvir antes de exigir respostas.',
                    delivery:
                        'Serve o chá devagar, sem olhar diretamente até terminar de encher a xícara.',
                },
                {
                    id: 'dlg-hyerin-2',
                    context: 'Ao cobrar uma promessa ou acordo',
                    line: 'A Casa Dongbaek não empunha lâminas, mas também não esquece quem pisa em um acordo.',
                    subtext:
                        'Aviso elegante de que o acesso ao arquivo depende de confiança mútua.',
                    delivery: 'Sorriso quase imperceptível, postura perfeitamente ereta.',
                },
            ],
            mannerisms: [
                'Alinha as xícaras de porcelana antes de responder a uma pergunta delicada.',
                'Dobra o canto de um guardanapo ou marcador de livro quando registra uma promessa.',
                'Respira fundo antes de pronunciar nomes antigos de lugares.',
            ],
            roleplayTriggers: [
                {
                    when: 'Um jogador demonstra respeito genuíno pela tradição local',
                    reaction:
                        'Ela abre uma gaveta trancada e compartilha uma pista histórica valiosa.',
                    avoid: 'Não quebre a neutralidade formal dela oferecendo combate direto.',
                },
                {
                    when: 'Os jogadores tentam intimidar ou apressar a conversa',
                    reaction:
                        'Ela recolhe as xícaras com calma e encerra a audiência sem perder a polidez.',
                    avoid: 'Nunca faça Hye-rin perder a compostura ou levantar a voz.',
                },
            ],
            narrationWarnings: [
                'Use Hye-rin como freio natural da sessão quando a mesa estiver acelerando demais.',
                'Lock ativo: Dongbaek mantém neutralidade formal e não envia combatentes.',
            ],
            rehearsalPrompts: [
                {
                    id: 'qa-hyerin-1',
                    playerPrompt:
                        '“Se você sabe o que está acontecendo em Yuseong, por que não conta logo?”',
                    intent: 'Pressionar por exposição rápida.',
                    suggestedAnswer:
                        '“Porque um nome dito cedo demais parece história de fantasma. Mostre-me o que encontraram no pátio e eu digo o que o arquivo confirma.”',
                    watchOut: 'Não revelar lore selado fora do escopo da Cena 02/03.',
                },
            ],
            locationIds: ['loc-dongbaek'],
            eventIds: ['ev-envelope-selado'],
            decisionIds: ['dec-divida-cha'],
            sceneIds: ['cena-02', 'cena-03'],
            lockIds: ['lock-dongbaek-neutralidade', 'lock-sem-reescrita-auto'],
            shakaDirection:
                'Abaixe o volume da própria voz em 20%. Cada gesto de Hye-rin precisa ter cadência de cerimônia: o contraste com a pressa dos jogadores cria magnetismo imediato.',
            yuiNextStep:
                'Separe os três detalhes sensoriais da Casa de Chá e confirme o estado do acordo prévio antes de abrir a Cena 02.',
        },
        {
            id: 'char-taehoon',
            code: 'NPC · 04',
            tone: 'jade',
            name: 'Choi Tae-hoon',
            alias: 'Informante Noturno · Linha de Daejeon',
            faction: 'Independente',
            role: 'Vigia informal das estações e ruas de madrugada; vende alertas em troca de favores.',
            arcStatus: 'Ativo · Esquivo',
            summarySheet:
                'Ex-funcionário de manutenção ferroviária que conhece horários fantasma, saídas de serviço e quem circula em Yuseong-gu depois da meia-noite.',
            pronunciation: {
                term: 'Choi Tae-hoon',
                syllables: 'Tchuê · Té-run',
                phoneticPtBr:
                    'Tchuê Té-run ("Choi" soa próximo de "Tchuê"; "hoon" como "run" com R aspirado suave)',
                tip: 'Mantenha "Tae-hoon" fluido, sem pausa rígida entre as sílabas.',
            },
            objectives: {
                immediate:
                    'Passar o aviso sobre a Saída 4 sem ficar tempo demais sob as câmeras da estação.',
                underlying: 'Garantir proteção caso o que viu nos trilhos resolva segui-lo.',
            },
            voice: {
                timbre: 'Rouco leve, cansado, de quem dorme pouco.',
                rhythm: 'Cortado, em blocos curtos, como quem confere o corredor a cada frase.',
                register: 'Direto, urbano, prático.',
                diction: 'Engole finais de frase quando fica tenso.',
            },
            personality: {
                traits: ['Desconfiado', 'Prático', 'Sobrevivente', 'Observador de rotinas'],
                virtue: 'Nunca inventa um avistamento — se ele diz que viu, algo estava lá.',
                flaw: 'Some no primeiro sinal de encrenca oficial.',
            },
            relations: [
                {
                    targetId: 'char-minjae',
                    targetName: 'Park Min-jae',
                    dynamic:
                        'Passa dicas ao recruta por achar que o garoto ainda escuta sem julgar.',
                    tension: 'Acha perigoso envolver estudantes no turno da madrugada.',
                },
            ],
            conflicts: {
                internal:
                    'Vontade de sumir da cidade contra a culpa de deixar inocentes entrarem na estação sem aviso.',
                external: 'Evitar tanto a segurança da estação quanto qualquer facção armada.',
            },
            dialogueSamples: [
                {
                    id: 'dlg-taehoon-1',
                    context: 'Abordando o grupo perto da escada rolante',
                    line: 'Não olhem para a câmera do pilar três. Escutem rápido: o trem das onze não atrasou por pane elétrica.',
                    subtext:
                        'Está genuinamente assustado e pronto para ir embora se o grupo fizer cena.',
                    delivery: 'Fala olhando para o painel de horários, mãos nos bolsos da jaqueta.',
                },
            ],
            mannerisms: [
                'Bate o calcanhar de leve quando quer encerrar a conversa.',
                'Mantém o capuz baixo e o rosto sempre em ângulo lateral às câmeras.',
            ],
            roleplayTriggers: [
                {
                    when: 'Os jogadores oferecem discrição e um local coberto para conversar',
                    reaction: 'Ele entrega o horário exato e o mapa da porta de manutenção.',
                    avoid: 'Não o faça lutar ao lado do grupo; ele é informante, não combatente.',
                },
            ],
            narrationWarnings: [
                'Não prolongar a cena de Tae-hoon além de 10 minutos; ele existe para dar urgência e sair.',
            ],
            rehearsalPrompts: [
                {
                    id: 'qa-taehoon-1',
                    playerPrompt: '“Quanto você quer para levar a gente até o túnel de serviço?”',
                    intent: 'Negociar acesso direto.',
                    suggestedAnswer:
                        '“Eu não entro lá nem por dinheiro. Posso deixar a trava da porta destrancada por cinco minutos. O resto é problema de vocês.”',
                    watchOut: 'Preservar o instinto de sobrevivência do personagem.',
                },
            ],
            locationIds: ['loc-estacao'],
            eventIds: ['ev-desvio-plataforma'],
            decisionIds: [],
            sceneIds: ['cena-04'],
            lockIds: ['lock-discrecao-civil'],
            shakaDirection:
                'Fale como quem olha o relógio a cada dez segundos. Deixe a tensão física no ar, mas corte a fala antes de entregar tudo de bandeja.',
            yuiNextStep:
                'Ensaie a entrada rápida na Cena 04 e defina qual pista ele entrega antes de desaparecer na multidão.',
        },
    ],
    scenes: [
        {
            id: 'cena-01',
            order: 1,
            code: 'SESSÃO 01',
            title: 'O Despertar · Enfermaria de Yusung',
            banner: 'sessoes/arco1-s01.png',
            actId: 'ato-1',
            sessionId: 'sessao-01',
            locationId: 'loc-yusung',
            objective:
                'Abrir a sessão com atmosfera tátil, apresentar o desvio do alarme e colocar Min-jae e Seo-jin em contraste.',
            summary:
                'Às 19h40, o sinal do Colégio Yusung toca uma sétima vez sem registro no painel. Os jogadores chegam ao pátio leste enquanto Min-jae guarda um esboço das câmeras e Seo-jin exige disciplina.',
            atmosphere:
                'Chuva fina, luz branca piscando no poste lateral e corredores quase vazios.',
            pacingTarget: '25–35 min · abertura investigativa sem pressa',
            npcBeats: [
                {
                    characterId: 'char-minjae',
                    name: 'Park Min-jae',
                    entryCue:
                        'Já está no pátio, fingindo amarrar o cadarço perto do quadro de avisos.',
                    exitCue: 'Recua para o portão lateral assim que Seo-jin assume a conversa.',
                    agenda: 'Passar discretamente o croqui das câmeras cegas para o grupo.',
                },
                {
                    characterId: 'char-seojin',
                    name: 'Han Seo-jin',
                    entryCue:
                        'Surge sob um guarda-chuva preto cinco minutos após os jogadores examinarem o pátio.',
                    exitCue: 'Sai após impor o prazo de meia-noite para uma prova verificável.',
                    agenda: 'Conter rumores e testar o rigor de observação dos personagens.',
                },
            ],
            clues: [
                {
                    id: 'pista-01-relogio',
                    title: 'Relógio da quadra atrasado 4 minutos',
                    detail: 'Apenas o relógio próximo ao portão leste perdeu sincronia no instante exato do toque.',
                    where: 'Parede externa da quadra coberta ou relato de Min-jae.',
                    fallbackPath:
                        'Se o grupo não olhar o relógio, Min-jae menciona ao guardar o caderno.',
                },
                {
                    id: 'pista-01-camera',
                    title: 'Ponto cego da câmera 03',
                    detail: 'A câmera foi deslocada milímetros para cima na terça-feira, criando um corredor cego até o muro.',
                    where: 'Croqui rabiscado por Min-jae ou inspeção direta do poste.',
                    fallbackPath:
                        'Um reflexo na poça d’água chama atenção para o ângulo torto da lente.',
                },
            ],
            consequences: [
                {
                    condition: 'Se o grupo agir com discrição e cruzar as duas pistas',
                    outcome: 'Seo-jin libera o endereço da Casa de Chá Dongbaek sem impor escolta.',
                },
                {
                    condition: 'Se o grupo confrontar funcionários civis ou criar alarde',
                    outcome:
                        'Seo-jin restringe o prazo e cobra explicação formal (lock de sigilo civil).',
                },
            ],
            items: [
                {
                    name: 'Croqui das câmeras do pátio',
                    holder: 'Park Min-jae',
                    relevance:
                        'Indica o trajeto exato de saída em direção ao beco da Casa Dongbaek.',
                },
                {
                    name: 'Caderno preto de horários',
                    holder: 'Han Seo-jin',
                    relevance: 'Registra a diferença de 4 minutos entre o alarme e o log oficial.',
                },
            ],
            gmReminders: [
                'Comece com dois detalhes sensoriais (som da chuva + zumbido do poste) antes de qualquer diálogo.',
                'Deixe os jogadores reagirem ao Sétimo Toque por 3 minutos antes de entrar com Seo-jin.',
                'Não entregar o nome da Casa Dongbaek antes de o grupo conectar a saída pelo ponto cego.',
            ],
            rehearsalPrompts: [
                {
                    id: 'qa-cena01-1',
                    playerPrompt: '“A gente pode checar a sala de segurança do colégio agora?”',
                    intent: 'Testar iniciativa investigativa com risco de exposição.',
                    suggestedAnswer:
                        'Sim, mas há um vigia civil fazendo ronda. Exija abordagem discreta ou distração combinada para respeitar o acordo de sigilo.',
                    watchOut:
                        'Não transformar o vigia em obstáculo impossível nem quebrar o lock civil.',
                },
            ],
            pronunciations: [
                {
                    term: 'Yuseong-gu',
                    syllables: 'Yu · Sóng · Gu',
                    phoneticPtBr: 'Yu-Sóng-Gu (distrito real de Daejeon)',
                    tip: 'Mantenha o "gu" suave e curto no final.',
                },
                {
                    term: 'Daejeon',
                    syllables: 'Dé · Djón',
                    phoneticPtBr: 'Dé-Djón (cidade onde fica Yuseong-gu)',
                    tip: 'Evite ler "Dae-jeon" em três sílabas separadas.',
                },
            ],
            characterIds: ['char-minjae', 'char-seojin'],
            eventIds: ['ev-sinal-fora-hora'],
            decisionIds: ['dec-protocolo-silencio'],
            lockIds: ['lock-discrecao-civil', 'lock-seojin-protocolo', 'lock-minjae-nao-sabe-tudo'],
            shakaDirection:
                'Contraste o nervosismo vivo de Min-jae com a imobilidade de Seo-jin. Quando Seo-jin entrar, desacelere sua fala imediatamente.',
            yuiNextStep:
                'Revise as 2 pistas obrigatórias, pratique "Yuseong-gu" e "Han Seo-jin", e deixe a transição para a Cena 02 pronta.',
        },
        {
            id: 'cena-02',
            order: 2,
            code: 'SESSÃO 02',
            title: 'A Estrada do Rei · 왕의 길',
            banner: 'sessoes/arco1-s02.png',
            actId: 'ato-1',
            sessionId: 'sessao-01',
            locationId: 'loc-dongbaek',
            objective:
                'Conduzir uma cena diplomática tensa na Casa de Chá Dongbaek e introduzir o envelope sem remetente.',
            summary:
                'Seguindo o rastro do beco leste, o grupo chega à Casa Dongbaek. Baek Hye-rin serve chá sem pressa e testa a etiqueta dos visitantes antes de mostrar um envelope deixado no balcão.',
            atmosphere:
                'Vapor morno, madeira escura, silêncio cortês onde qualquer passo apressado ecoa.',
            pacingTarget: '30–40 min · cena de interpretação pura',
            npcBeats: [
                {
                    characterId: 'char-hyerin',
                    name: 'Baek Hye-rin',
                    entryCue:
                        'Abre o biombo interno no momento em que o sino da porta para de balançar.',
                    exitCue:
                        'Permanece no salão, encerrando a audiência com uma inclinação breve quando o acordo é selado.',
                    agenda: 'Avaliar confiabilidade e confirmar se o grupo respeitará a neutralidade da casa.',
                },
            ],
            clues: [
                {
                    id: 'pista-02-carimbo',
                    title: 'Carimbo desbotado no envelope',
                    detail: 'A tinta pertence a um arquivo municipal desativado há mais de dez anos perto da estação.',
                    where: 'Sobre a bandeja de madeira, revelado por Hye-rin após cortesia ou boa argumentação.',
                    fallbackPath:
                        'Se o grupo não conquistar Hye-rin, eles notam o selo parcialmente visível sob o pires.',
                },
                {
                    id: 'pista-02-horario',
                    title: 'Anotação de horário: 23h05',
                    detail: 'Um bilhete curto dentro do envelope marca a Saída 4 da estação para a noite seguinte.',
                    where: 'Interior do envelope sem remetente.',
                    fallbackPath:
                        'Hye-rin confirma o horário verbalmente em troca de aviso prévio.',
                },
            ],
            consequences: [
                {
                    condition: 'Se o grupo empenhar palavra e ouvir Hye-rin até o fim',
                    outcome: 'Ela empresta o mapa antigo das galerias de drenagem de Yuseong-gu.',
                },
                {
                    condition: 'Se o grupo pressionar ou desrespeitar a neutralidade',
                    outcome: 'Hye-rin entrega apenas a confirmação do horário e encerra a visita.',
                },
            ],
            items: [
                {
                    name: 'Envelope sem remetente',
                    holder: 'Baek Hye-rin',
                    relevance: 'Liga o incidente do colégio à Estação Yuseong Oncheon.',
                },
                {
                    name: 'Mapa antigo das galerias',
                    holder: 'Arquivo Dongbaek (condicional)',
                    relevance: 'Concede vantagem tática na Sessão 02.',
                },
            ],
            gmReminders: [
                'Respirar fundo antes de falar como Hye-rin; deixar espaço para os jogadores conversarem entre si.',
                'Reforçar a promessa registrada (decisão de palavra empenhada) sem alterar o cânone.',
            ],
            rehearsalPrompts: [
                {
                    id: 'qa-cena02-1',
                    playerPrompt: '“A Casa Dongbaek vai mandar alguém com a gente para a estação?”',
                    intent: 'Tentar recrutar reforço armado.',
                    suggestedAnswer:
                        '“Nossa casa guarda caminhos e memória, não armas. Posso emprestar o mapa antigo; os passos são de vocês.”',
                    watchOut: 'Lock de neutralidade da Casa Dongbaek.',
                },
            ],
            pronunciations: [
                {
                    term: 'Dongbaek',
                    syllables: 'Dong · Bék',
                    phoneticPtBr: 'Dong-Bék (camélia de inverno em coreano)',
                    tip: 'Não alongue a vogal final.',
                },
                {
                    term: 'Baek Hye-rin',
                    syllables: 'Bék · Riê · Rin',
                    phoneticPtBr: 'Bék Riê-rin',
                    tip: 'Ritmo calmo e suave.',
                },
            ],
            characterIds: ['char-hyerin'],
            eventIds: ['ev-envelope-selado'],
            decisionIds: ['dec-divida-cha'],
            lockIds: ['lock-dongbaek-neutralidade', 'lock-sem-reescrita-auto'],
            shakaDirection:
                'Esta cena é o respiro dramático da sessão. Use o som da chaleira e pausas longas para obrigar a mesa a baixar a guarda e escutar.',
            yuiNextStep:
                'Confira as duas pistas do envelope e prepare a fala de abertura de Hye-rin antes de chamar a cena.',
        },
        {
            id: 'cena-03',
            order: 3,
            code: 'SESSÃO 03',
            title: 'O Preço que Devo Pagar · Templo Dongbaek',
            banner: 'sessoes/arco1-s03.png',
            actId: 'ato-1',
            sessionId: 'sessao-01',
            locationId: 'loc-dongbaek',
            objective:
                'Cruzar o que foi descoberto com Seo-jin, consolidar consequências e plantar o gancho da Sessão 02.',
            summary:
                'Do lado de fora da Casa Dongbaek, sob a marquise molhada, Seo-jin recebe o relato do grupo. É o momento de decidir quanto compartilhar e qual promessa manter de pé.',
            atmosphere:
                'Rua estreita quase vazia, vapor subindo do bueiro e faróis passando ao longe.',
            pacingTarget: '20–25 min · fechamento com gancho limpo',
            npcBeats: [
                {
                    characterId: 'char-seojin',
                    name: 'Han Seo-jin',
                    entryCue:
                        'Aguarda do outro lado da rua sob a marquise, sem entrar na casa de chá.',
                    exitCue: 'Encerra a cena autorizando reconhecimento discreto na Saída 4.',
                    agenda: 'Verificar se o grupo trouxe prova material e alinhar o próximo movimento.',
                },
                {
                    characterId: 'char-hyerin',
                    name: 'Baek Hye-rin',
                    entryCue:
                        'Apenas observa da janela superior quando o grupo sai (presença silenciosa).',
                    exitCue: 'Apaga a lanterna da entrada assim que Seo-jin se afasta.',
                    agenda: 'Notar se os jogadores mantêm o combinado.',
                },
            ],
            clues: [
                {
                    id: 'pista-03-autorizacao',
                    title: 'Janela de reconhecimento aprovada',
                    detail: 'Seo-jin confirma que houve um atraso anômalo na estação há duas semanas no mesmo horário.',
                    where: 'Relato cruzado de Seo-jin ao ver o bilhete das 23h05.',
                    fallbackPath:
                        'Se o grupo esconder o bilhete, Seo-jin ainda comenta o padrão da linha ferroviária.',
                },
            ],
            consequences: [
                {
                    condition: 'Se o grupo for transparente sem trair o acordo com Hye-rin',
                    outcome: 'Ganham confiança dos dois lados e chegam preparados à Sessão 02.',
                },
                {
                    condition: 'Se o grupo ocultar tudo de Seo-jin',
                    outcome:
                        'Ele envia observação própria para a estação, aumentando a tensão na Cena 04.',
                },
            ],
            items: [
                {
                    name: 'Cópia do bilhete das 23h05',
                    holder: 'Grupo de jogadores',
                    relevance:
                        'Serve como prova material para destravar apoio limitado de Seo-jin.',
                },
            ],
            gmReminders: [
                'Encerrar a Sessão 01 no gancho da Estação Yuseong Oncheon, sem antecipar o encontro da Cena 04.',
                'Registrar no rascunho local (não automático) o que os jogadores prometeram a cada NPC.',
            ],
            rehearsalPrompts: [
                {
                    id: 'qa-cena03-1',
                    playerPrompt: '“Podemos ir direto para a estação hoje mesmo?”',
                    intent: 'Acelerar para o clímax antes do fim da sessão.',
                    suggestedAnswer:
                        'Seo-jin aponta o relógio: o horário marcado no bilhete é amanhã às 23h05; ir hoje sem plano só queima cobertura.',
                    watchOut:
                        'Usar o freio de ritmo para fechar a sessão em alta sem atropelar o Ato II.',
                },
            ],
            pronunciations: [
                {
                    term: 'Yuseong Oncheon',
                    syllables: 'Yu-Sóng · On-TCHÓN',
                    phoneticPtBr: 'Yu-Sóng On-Tchón',
                    tip: 'Estação real de Daejeon; destaque suave em "Tchón".',
                },
            ],
            characterIds: ['char-seojin', 'char-hyerin'],
            eventIds: ['ev-envelope-selado'],
            decisionIds: ['dec-protocolo-silencio', 'dec-divida-cha'],
            lockIds: ['lock-seojin-protocolo', 'lock-dongbaek-neutralidade'],
            shakaDirection:
                'Termine a cena com enquadramento cinematográfico: a luz da Casa Dongbaek se apaga atrás do grupo enquanto a chuva aperta na avenida.',
            yuiNextStep:
                'Anote as escolhas feitas pela mesa no seu caderno de sessão e valide com Yuna QA se o gancho da Sessão 02 ficou claro.',
        },
        {
            id: 'cena-04',
            order: 4,
            code: 'SESSÃO 04',
            title: 'Novos Nomes, Antigas Portas',
            banner: 'sessoes/arco1-s04.png',
            actId: 'ato-2',
            sessionId: 'sessao-02',
            locationId: 'loc-estacao',
            objective:
                'Introduzir Choi Tae-hoon, elevar a tensão urbana e testar o acordo de discrição em espaço público.',
            summary:
                'Às 23h05, o painel da Estação Yuseong Oncheon pisca sete minutos de atraso. Tae-hoon aborda o grupo fora do alcance das câmeras enquanto Min-jae vigia a escada rolante.',
            atmosphere:
                'Neon úmido, vento frio dos trilhos e anúncios gravados ecoando na plataforma quase vazia.',
            pacingTarget: '30–40 min · suspense crescente',
            npcBeats: [
                {
                    characterId: 'char-taehoon',
                    name: 'Choi Tae-hoon',
                    entryCue:
                        'Encosta no pilar fora do ângulo da câmera 03 e fala sem encarar diretamente.',
                    exitCue:
                        'Desaparece na saída de serviço assim que entrega a chave temporária da trava.',
                    agenda: 'Entregar o aviso e sair antes que alguém oficial apareça.',
                },
                {
                    characterId: 'char-minjae',
                    name: 'Park Min-jae',
                    entryCue: 'Sinaliza do topo da escada caso seguranças da estação se aproximem.',
                    exitCue: 'Fica na retaguarda mantendo comunicação por mensagem curta.',
                    agenda: 'Garantir cobertura civil sem se expor.',
                },
            ],
            clues: [
                {
                    id: 'pista-04-trava',
                    title: 'Porta de manutenção destravada por 5 minutos',
                    detail: 'Tae-hoon indica o acesso lateral ao corredor técnico que liga à galeria antiga.',
                    where: 'Corredor de serviço ao lado da Saída 4.',
                    fallbackPath:
                        'Se Tae-hoon fugir cedo, Min-jae encontra a marca de giz deixada por ele na parede.',
                },
            ],
            consequences: [
                {
                    condition: 'Se o grupo entrar pelo corredor técnico sem chamar atenção',
                    outcome: 'Preservam surpresa e mantêm intacto o acordo de discrição civil.',
                },
                {
                    condition: 'Se houver confronto aberto na plataforma',
                    outcome:
                        'Câmeras registram o tumulto e Seo-jin precisa intervir para conter a crise.',
                },
            ],
            items: [
                {
                    name: 'Cartão de manutenção vencido',
                    holder: 'Choi Tae-hoon',
                    relevance: 'Abre a porta lateral sem disparar o alarme sonoro principal.',
                },
            ],
            gmReminders: [
                'Manter o cronômetro de tensão leve: se a mesa travar, faça o anúncio do último trem soar.',
                'Lock crítico: ninguém revela a Toemasa em voz alta diante de passageiros.',
            ],
            rehearsalPrompts: [
                {
                    id: 'qa-cena04-1',
                    playerPrompt: '“Eu seguro Tae-hoon pelo braço para ele não ir embora.”',
                    intent: 'Forçar informação por intimidação.',
                    suggestedAnswer:
                        'Ele se solta de imediato, olha para a câmera acima e avisa que se fizerem cena ele grita por segurança — perdendo o acesso limpo.',
                    watchOut: 'Preservar o caráter esquivo do NPC e o risco de exposição civil.',
                },
            ],
            pronunciations: [
                {
                    term: 'Choi Tae-hoon',
                    syllables: 'Tchuê · Té · Run',
                    phoneticPtBr: 'Tchuê Té-run',
                    tip: 'Fala curta e apressada, combinando com a urgência da estação.',
                },
            ],
            characterIds: ['char-taehoon', 'char-minjae', 'char-seojin'],
            eventIds: ['ev-desvio-plataforma'],
            decisionIds: ['dec-protocolo-silencio'],
            lockIds: ['lock-discrecao-civil', 'lock-minjae-nao-sabe-tudo'],
            shakaDirection:
                'Trate a estação como um metrônomo: o anúncio automático do trem marca o ritmo e cria urgência sem você precisar apressar a própria fala.',
            yuiNextStep:
                'Ensaie a fala seca de Tae-hoon e confirme a pista alternativa (marca de giz) caso ele saia cedo.',
        },
    ],
};

function normalizeText(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

export interface StudioSearchResult {
    characters: readonly StudioCharacter[];
    scenes: readonly SceneData[];
}

/** Busca instantânea por personagem ou cena (nome, apelido, pronúncia, local, evento, pista). */
export function searchStudio(campaign: CampaignStudioData, rawQuery: string): StudioSearchResult {
    const q = normalizeText(rawQuery);
    if (!q) {
        return { characters: campaign.characters, scenes: campaign.scenes };
    }

    const locationMap = new Map(campaign.locations.map((loc) => [loc.id, loc]));
    const eventMap = new Map(campaign.events.map((ev) => [ev.id, ev]));

    const characters = campaign.characters.filter((char) => {
        const locNames = char.locationIds.map((id) => locationMap.get(id)?.name ?? '').join(' ');
        const evNames = char.eventIds.map((id) => eventMap.get(id)?.label ?? '').join(' ');
        const haystack = normalizeText(
            [
                char.name,
                char.alias,
                char.faction,
                char.role,
                char.summarySheet,
                char.pronunciation.phoneticPtBr,
                locNames,
                evNames,
            ].join(' ')
        );
        return haystack.includes(q);
    });

    const scenes = campaign.scenes.filter((scene) => {
        const locName = locationMap.get(scene.locationId)?.name ?? '';
        const clueText = scene.clues.map((c) => `${c.title} ${c.detail}`).join(' ');
        const npcText = scene.npcBeats.map((b) => b.name).join(' ');
        const haystack = normalizeText(
            [
                scene.code,
                scene.title,
                scene.objective,
                scene.summary,
                locName,
                clueText,
                npcText,
            ].join(' ')
        );
        return haystack.includes(q);
    });

    return { characters, scenes };
}

/**
 * Verificador não-destrutivo de risco de contradição (Tessia Validator).
 * Analisa uma ideia de improviso ou fala contra os locks ativos da cena/personagem.
 */
export function checkImprovisationAgainstLocks(
    inputText: string,
    locks: readonly CanonLock[]
): LockCheckResult {
    const normalized = normalizeText(inputText);
    if (!normalized) {
        return {
            status: 'seguro',
            summary:
                'Digite uma fala, improviso ou decisão planejada para validar contra os locks protegidos.',
            matches: [],
            tessiaAdvice: 'Tessia pronta: nenhum lock foi alterado nem violado.',
        };
    }

    const matches: LockCheckMatch[] = [];
    for (const lock of locks) {
        const matchedTerms = lock.keywords.filter((keyword) =>
            normalized.includes(normalizeText(keyword))
        );
        if (matchedTerms.length > 0) {
            matches.push({ lock, matchedTerms });
        }
    }

    if (matches.length === 0) {
        return {
            status: 'seguro',
            summary: 'Nenhum termo de lock sensível foi acionado nesta proposta.',
            matches: [],
            tessiaAdvice:
                'A proposta parece compatível com os locks listados. Ainda assim, confirme se não contradiz decisões recentes da mesa.',
        };
    }

    const hasCritical = matches.some((m) => m.lock.severity === 'critico');
    return {
        status: hasCritical ? 'risco' : 'atencao',
        summary: hasCritical
            ? `Risco direto em ${matches.length} lock(s) protegido(s): pare e revise antes de narrar.`
            : `Atenção: sua ideia toca em ${matches.length} lock(s) canônico(s) ou de continuidade.`,
        matches,
        tessiaAdvice: hasCritical
            ? 'Freie o improviso agora. Use uma resposta evasiva do NPC ou devolva a pergunta aos jogadores sem alterar o lock.'
            : 'Alinhe o detalhe com a regra do lock antes de confirmar em voz alta. O cânone permanece somente leitura.',
    };
}

/**
 * Gera apenas um roteiro de preparação, checklist, perguntas e próximas ações
 * para a cena ou personagem selecionado, sem executar mudanças automáticas.
 */
export function generatePreparationBrief(
    target: { type: 'scene'; id: string } | { type: 'character'; id: string },
    campaign: CampaignStudioData
): PrepBrief | null {
    const lockMap = new Map(campaign.locks.map((l) => [l.id, l]));

    if (target.type === 'character') {
        const char = campaign.characters.find((c) => c.id === target.id);
        if (!char) return null;
        const activeLocks = char.lockIds.flatMap((id) => lockMap.get(id) ?? []);

        return {
            targetType: 'character',
            targetId: char.id,
            title: `Roteiro de Preparação · ${char.name}`,
            subtitle: `${char.alias} · ${char.faction}`,
            canonNotice:
                'Roteiro gerado somente para preparo e ensaio. Nenhuma mudança automática foi aplicada ao cânone nem ao conteúdo protegido.',
            focusSummary: `${char.summarySheet} Objetivo imediato: ${char.objectives.immediate}`,
            checklist: [
                {
                    id: `chk-${char.id}-pron`,
                    label: `Treinar pronúncia: ${char.pronunciation.term} (${char.pronunciation.syllables})`,
                    owner: 'Shaka',
                },
                {
                    id: `chk-${char.id}-voice`,
                    label: `Calibrar voz e ritmo: ${char.voice.timbre} / ${char.voice.rhythm}`,
                    owner: 'Shaka',
                },
                {
                    id: `chk-${char.id}-locks`,
                    label: `Revisar ${activeLocks.length} lock(s) protegido(s) antes de improvisar falas`,
                    owner: 'Tessia',
                },
                {
                    id: `chk-${char.id}-triggers`,
                    label: `Memorizar gatilhos de interpretação (${char.roleplayTriggers.length} cenários)`,
                    owner: 'Yui',
                },
                {
                    id: `chk-${char.id}-qa`,
                    label: 'Validar que nenhum termo selado ou spoiler está misturado às notas de mesa',
                    owner: 'Yuna',
                },
            ],
            questions: [
                ...char.rehearsalPrompts.map((p) => p.playerPrompt),
                `Qual é o limite exato que ${char.name} NÃO cruza nesta sessão?`,
                `Qual gesto físico marca a entrada de ${char.name} sem precisar dizer o nome dele?`,
            ],
            nextActions: [
                char.yuiNextStep,
                `Ler em voz alta ao menos ${Math.min(char.dialogueSamples.length, 2)} exemplo(s) de fala com foco no subtexto.`,
                'Se surgir contradição durante a mesa, pausar e consultar o painel de Locks (Tessia) sem alterar o cânone.',
            ],
            specialists: {
                shaka: char.shakaDirection,
                tessia:
                    activeLocks.length > 0
                        ? `Locks ativos: ${activeLocks.map((l) => l.title).join(' · ')}. Valide qualquer improviso contra esses limites.`
                        : 'Sem locks críticos específicos; mantenha coerência com as decisões registradas da campanha.',
                yui: char.yuiNextStep,
                yuna: 'Checklist QA: pronúncia clara, subtexto definido, avisos de ritmo visíveis e zero vazamento de conteúdo selado.',
            },
            activeLocks,
        };
    }

    const scene = campaign.scenes.find((s) => s.id === target.id);
    if (!scene) return null;
    const activeLocks = scene.lockIds.flatMap((id) => lockMap.get(id) ?? []);
    const location = campaign.locations.find((l) => l.id === scene.locationId);

    return {
        targetType: 'scene',
        targetId: scene.id,
        title: `Roteiro de Preparação · ${scene.code}: ${scene.title}`,
        subtitle: `${location?.name ?? 'Local da cena'} · ${scene.pacingTarget}`,
        canonNotice:
            'Roteiro gerado somente para preparo e condução. Nenhuma mudança automática foi aplicada ao cânone nem ao conteúdo protegido.',
        focusSummary: `${scene.objective} Atmosfera: ${scene.atmosphere}`,
        checklist: [
            {
                id: `chk-${scene.id}-opening`,
                label: 'Separar 2 detalhes sensoriais de abertura antes do primeiro diálogo',
                owner: 'Shaka',
            },
            {
                id: `chk-${scene.id}-clues`,
                label: `Conferir ${scene.clues.length} pista(s) e seus caminhos alternativos (fallback)`,
                owner: 'Yui',
            },
            {
                id: `chk-${scene.id}-npcs`,
                label: `Alinhar entradas e saídas de ${scene.npcBeats.length} NPC(s) em cena`,
                owner: 'Shaka',
            },
            {
                id: `chk-${scene.id}-locks`,
                label: `Checar ${activeLocks.length} lock(s) protegido(s) da cena com Tessia`,
                owner: 'Tessia',
            },
            {
                id: `chk-${scene.id}-qa`,
                label: 'Revisar ritmo-alvo e confirmar que não há spoiler nem reescrita automática',
                owner: 'Yuna',
            },
        ],
        questions: [
            ...scene.rehearsalPrompts.map((p) => p.playerPrompt),
            'Qual pista precisa sair desta cena mesmo que os jogadores escolham outro caminho?',
            'Qual é a deixa exata para encerrar a cena antes que o ritmo caia ou acelere demais?',
        ],
        nextActions: [
            scene.yuiNextStep,
            'Revisar as consequências ("Se agirem / Se ignorarem") para responder sem improviso destrutivo.',
            'Ao final da cena, anotar decisões apenas no rascunho de mesa para revisão posterior.',
        ],
        specialists: {
            shaka: scene.shakaDirection,
            tessia:
                activeLocks.length > 0
                    ? `Risco monitorado em ${activeLocks.length} lock(s): ${activeLocks.map((l) => l.title).join(' · ')}.`
                    : 'Sem locks críticos nesta cena; preserve a continuidade das decisões anteriores.',
            yui: scene.yuiNextStep,
            yuna: 'Revisão QA: ordem das cenas conferida, pronúncias revisadas, pistas com fallback e alertas de freio armados.',
        },
        activeLocks,
    };
}

/** Exporta o roteiro de preparação em Markdown pronto para copiar ou baixar (somente leitura). */
export function formatBriefAsMarkdown(brief: PrepBrief): string {
    const lines = [
        `# ${brief.title}`,
        `> ${brief.subtitle}`,
        `> ${brief.canonNotice}`,
        '',
        '## Foco da Preparação',
        brief.focusSummary,
        '',
        '## Checklist Pré-Sessão',
        ...brief.checklist.map((item) => `- [ ] [${item.owner}] ${item.label}`),
        '',
        '## Perguntas de Ensaio',
        ...brief.questions.map((q) => `- ${q}`),
        '',
        '## Validação & Apoio',
        `- **Shaka (Direção & Interpretação):** ${brief.specialists.shaka}`,
        `- **Tessia Validator (Locks & Consistência):** ${brief.specialists.tessia}`,
        `- **Yui Companion (Próximo Passo):** ${brief.specialists.yui}`,
        `- **Yuna QA (Revisão de Qualidade):** ${brief.specialists.yuna}`,
        '',
        '## Locks Protegidos',
        ...(brief.activeLocks.length > 0
            ? brief.activeLocks.map(
                  (lock) => `- **${lock.title}** (${lock.severity}): ${lock.rule}`
              )
            : ['- Nenhum lock específico vinculado.']),
        '',
        '## Próximas Ações',
        ...brief.nextActions.map((action, index) => `${index + 1}. ${action}`),
    ];

    return lines.join('\n');
}

/** Valida um pacote JSON local opcional do Estúdio do Mestre (carregado apenas em localStorage). */
export function validateStudioPackJson(
    raw: unknown
): { ok: true; pack: CampaignStudioData } | { ok: false; error: string } {
    if (!raw || typeof raw !== 'object') {
        return { ok: false, error: 'O arquivo precisa ser um objeto JSON válido.' };
    }
    const data = raw as Partial<CampaignStudioData>;
    if (data.schema !== 'gm-studio-pack.v1') {
        return { ok: false, error: 'Schema inválido. Esperado: "gm-studio-pack.v1".' };
    }
    if (!data.name || typeof data.name !== 'string') {
        return { ok: false, error: 'Campo obrigatório ausente: "name".' };
    }
    if (
        !Array.isArray(data.acts) ||
        !Array.isArray(data.sessions) ||
        !Array.isArray(data.scenes) ||
        !Array.isArray(data.characters)
    ) {
        return {
            ok: false,
            error: 'O pacote precisa conter os arrays "acts", "sessions", "scenes" e "characters".',
        };
    }
    return { ok: true, pack: data as CampaignStudioData };
}
