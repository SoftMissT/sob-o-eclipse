import { useEffect } from 'react';
import type { MergedSystemCatalog } from '../utils/contentStore';
import { ClassPosterPGR } from './showcase/ClassPosterPGR';
import { OriginPosterHaozai } from './showcase/OriginPosterHaozai';
import type { SistemaSubKind } from './site/route';

interface EntityShowcasePageProps {
    kind: SistemaSubKind;
    entityId: string;
    catalog: MergedSystemCatalog;
    oniReleased?: boolean;
    onBackToSistema: () => void;
    onOpenBuildLab: () => void;
}

/** Pré-carrega as artes vizinhas para eliminar flicker/travada ao trocar de classe ou origem. */
function usePreloadAdjacent(urls: ReadonlyArray<string | undefined>, currentIndex: number) {
    useEffect(() => {
        if (typeof Image === 'undefined' || urls.length === 0) return;
        const n = urls.length;
        const targets = [
            urls[(currentIndex + 1) % n],
            urls[(currentIndex - 1 + n) % n],
        ];
        for (const url of targets) {
            if (!url) continue;
            const img = new Image();
            img.decoding = 'async';
            img.src = url;
        }
    }, [urls, currentIndex]);
}

/**
 * Página dedicada de cada Classe ou Origem (#/sistema/classes/:id e #/sistema/origens/:id).
 * Mantém o pôster montado entre entidades (sem `key` na raiz) para troca instantânea sem flicker.
 */
export function EntityShowcasePage({
    kind,
    entityId,
    catalog,
    oniReleased = false,
    onBackToSistema,
    onOpenBuildLab,
}: EntityShowcasePageProps) {
    const isOniClass =
        oniReleased &&
        kind === 'classes' &&
        catalog.specializations.some((c) => c.id === entityId && c.factionTrack === 'oni');
    const isOniOrigin =
        oniReleased &&
        kind === 'origens' &&
        catalog.origins.some((o) => o.id === entityId && o.factionTrack === 'oni');

    const classes = catalog.specializations.filter((c) =>
        isOniClass ? c.factionTrack === 'oni' : (c.factionTrack ?? 'hunter') === 'hunter'
    );
    const origins = catalog.origins.filter((o) =>
        isOniOrigin ? o.factionTrack === 'oni' : (o.factionTrack ?? 'hunter') === 'hunter'
    );

    const classIndex = Math.max(
        0,
        classes.findIndex((c) => c.id === entityId)
    );
    const originIndex = Math.max(
        0,
        origins.findIndex((o) => o.id === entityId)
    );

    usePreloadAdjacent(
        kind === 'classes'
            ? classes.map((c) => c.bannerImage)
            : origins.map((o) => o.bannerImage),
        kind === 'classes' ? classIndex : originIndex
    );

    if (kind === 'classes') {
        const spec = classes[classIndex];
        if (!spec) return null;
        return (
            <ClassPosterPGR
                spec={spec}
                index={classIndex}
                classes={classes}
                onBack={onBackToSistema}
                onOpenBuildLab={onOpenBuildLab}
            />
        );
    }

    const origin = origins[originIndex];
    if (!origin) return null;
    return (
        <OriginPosterHaozai
            origin={origin}
            index={originIndex}
            origins={origins}
            onBack={onBackToSistema}
            onOpenBuildLab={onOpenBuildLab}
        />
    );
}
