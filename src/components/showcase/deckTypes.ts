export interface ShowcaseBannerStat {
    label: string;
    value: string;
}

export interface ShowcaseBannerItem {
    id: string;
    title: string;
    epithet?: string;
    badge?: string;
    summary: string;
    /** Chamada editorial exibida no hero; quando ausente, usa o resumo. */
    heroLine?: string;
    accentHex?: string;
    bannerImage?: string;
    /** Rota dedicada em tela cheia (#/sistema/origens/:id ou #/sistema/classes/:id). */
    pageHref?: string;
    stats?: readonly ShowcaseBannerStat[];
}

/**
 * Fundo dos detalhes de quem chama: `paper` para conteúdo que vai direto sobre o fundo do card
 * (Classes, Origens); `ink` envolve conteúdo escuro (Respirações, Metais)
 * num painel de tinta para manter o contraste.
 */
export type ShowcaseDetailsSurface = 'paper' | 'ink';
