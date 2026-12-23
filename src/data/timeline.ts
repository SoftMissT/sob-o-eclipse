export type TimelineEra = 'todas' | 'antiguidade' | 'contemporaneo' | 'selado';

export interface TimelineEvent {
    id: string;
    /** Rótulo temporal exibido no marcador (ex.: "Século XVI", "Atualidade", "???"). */
    period: string;
    era: Exclude<TimelineEra, 'todas'>;
    discovered: boolean;
    title: string;
    location?: string;
    summary: string;
    tags?: readonly string[];
}

export const TIMELINE_ERAS: ReadonlyArray<{ id: TimelineEra; label: string }> = [
    { id: 'todas', label: 'Toda a cronologia' },
    { id: 'antiguidade', label: 'Era Antiga' },
    { id: 'contemporaneo', label: 'Contemporâneo' },
    { id: 'selado', label: '???' },
] as const;

/**
 * Cronologia pública exibida no capítulo Mundo (#mundo).
 * Regra anti-spoiler: eventos com `discovered: false` exibem apenas `???` e tarjas,
 * sem nenhum texto secreto no bundle.
 */
export const TIMELINE_EVENTS: readonly TimelineEvent[] = [
    {
        id: 'tl-primeiros-cacadores',
        period: 'Era Antiga',
        era: 'antiguidade',
        discovered: true,
        title: 'Os Primeiros Caçadores e as Respirações',
        location: 'Península Coreana',
        summary:
            'Registro público das primeiras linhagens de exterminadores e da transmissão das técnicas de Respiração contra os Onis.',
        tags: ['Origem', 'Respirações'],
    },
    {
        id: 'tl-dongbaek',
        period: '1549',
        era: 'antiguidade',
        discovered: true,
        title: 'Fundação da Tradição Dongbaek',
        location: 'Coreia',
        summary:
            'Estabelecimento da casa tradicional ligada à preservação de registros antigos e métodos de contenção.',
        tags: ['Dongbaek', 'Tradição'],
    },
    {
        id: 'tl-selado-01',
        period: '???',
        era: 'selado',
        discovered: false,
        title: '???',
        summary: 'Marco histórico classificado pelo Mestre. Aguardando descoberta em sessão.',
    },
    {
        id: 'tl-yuseong-gu',
        period: 'Atualidade',
        era: 'contemporaneo',
        discovered: true,
        title: 'Vigília em Yuseong-gu',
        location: 'Daejeon · Coreia do Sul',
        summary:
            'Ponto de partida da campanha Retorno Sombrio: patrulhas noturnas da Toemasa e recrutamento ligado ao Colégio Yusung.',
        tags: ['Daejeon', 'Retorno Sombrio'],
    },
    {
        id: 'tl-selado-02',
        period: '???',
        era: 'selado',
        discovered: false,
        title: '???',
        summary: 'Evento recente censurado até a revelação em mesa.',
    },
] as const;
