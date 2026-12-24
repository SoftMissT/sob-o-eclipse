import { type SiteSectionId } from './sections';

/** Telas dedicadas do portal (arquitetura escalável por domínio). */
export type SiteScreen = SiteSectionId;

export type SistemaSubKind = 'classes' | 'origens';

export interface RouteState {
    screen: SiteScreen;
    target: SiteSectionId | null;
    subKind?: SistemaSubKind | null;
    subId?: string | null;
    /** Sobe a cada troca de tela: dispara scroll-to-top e transição suave. */
    seq: number;
}

export const INITIAL_ROUTE: RouteState = {
    screen: 'topo',
    target: null,
    subKind: null,
    subId: null,
    seq: 0,
};

const DEDICATED_SCREENS: readonly SiteScreen[] = [
    'dossie',
    'arsenal',
    'mundo',
    'missoes',
    'sessoes',
    'fichas',
    'sistema',
];

/**
 * Resolve o hash para uma tela dedicada (`#/dossie`, `#/arsenal`, `#/mundo`,
 * `#/missoes`, `#/sessoes`, `#/fichas`, `#/sistema`), aceitando também âncoras
 * legadas (`#dossie`, `#/mapa` → `missoes`, etc.). Qualquer outro hash abre a capa (`topo`).
 */
export function parseRoute(hash: string): SiteScreen {
    const clean = hash.replace(/^#\/?/, '').split('/')[0]?.toLowerCase() ?? '';
    if (clean === 'mapa') return 'missoes';
    const match = DEDICATED_SCREENS.find((s) => s === clean);
    return match ?? 'topo';
}

export function parseSistemaSubRoute(hash: string): {
    subKind: SistemaSubKind | null;
    subId: string | null;
} {
    const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts[0]?.toLowerCase() !== 'sistema') {
        return { subKind: null, subId: null };
    }
    const kind = parts[1]?.toLowerCase();
    const id = parts[2] ?? null;
    // Sem id (#/sistema/classes) a página abre direto na primeira entidade, sem clique extra.
    if (kind === 'classes' || kind === 'origens') {
        return { subKind: kind, subId: id };
    }
    return { subKind: null, subId: null };
}

export function nextRouteState(hash: string, prev: RouteState): RouteState {
    const screen = parseRoute(hash);
    const { subKind, subId } = parseSistemaSubRoute(hash);
    if (
        prev.screen === screen &&
        prev.target === null &&
        (prev.subKind ?? null) === subKind &&
        (prev.subId ?? null) === subId
    ) {
        return prev;
    }
    return { screen, target: null, subKind, subId, seq: prev.seq + 1 };
}
