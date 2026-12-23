import type { MergedSystemCatalog } from '../utils/contentStore';
import { ClassPosterPGR } from './showcase/ClassPosterPGR';
import { OriginPosterHaozai } from './showcase/OriginPosterHaozai';
import type { SistemaSubKind } from './site/route';

interface EntityShowcasePageProps {
    kind: SistemaSubKind;
    entityId: string;
    catalog: MergedSystemCatalog;
    onBackToSistema: () => void;
    onOpenBuildLab: () => void;
}

/**
 * Página dedicada de cada Classe ou Origem (#/sistema/classes/:id e #/sistema/origens/:id).
 * Classe = pôster da Ref. PGR; Origem = pôster da Ref. Haozai. A `key` por entidade
 * zera o rank, a habilidade e o estado de imagem ao trocar de página.
 */
export function EntityShowcasePage({
    kind,
    entityId,
    catalog,
    onBackToSistema,
    onOpenBuildLab,
}: EntityShowcasePageProps) {
    if (kind === 'classes') {
        // Só a linhagem de Caçador tem página dedicada: itens de Oni seguem o gate do oni-dossier.
        const classes = catalog.specializations.filter(
            (c) => (c.factionTrack ?? 'hunter') === 'hunter'
        );
        const index = Math.max(
            0,
            classes.findIndex((c) => c.id === entityId)
        );
        const spec = classes[index];
        if (!spec) return null;
        return (
            <ClassPosterPGR
                key={spec.id}
                spec={spec}
                index={index}
                classes={classes}
                onBack={onBackToSistema}
                onOpenBuildLab={onOpenBuildLab}
            />
        );
    }

    const origins = catalog.origins.filter((o) => (o.factionTrack ?? 'hunter') === 'hunter');
    const index = Math.max(
        0,
        origins.findIndex((o) => o.id === entityId)
    );
    const origin = origins[index];
    if (!origin) return null;
    return (
        <OriginPosterHaozai
            key={origin.id}
            origin={origin}
            index={index}
            origins={origins}
            onBack={onBackToSistema}
            onOpenBuildLab={onOpenBuildLab}
        />
    );
}
