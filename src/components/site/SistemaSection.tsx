import { useLayoutEffect, useRef, type RefObject } from 'react';
import type { ModuleId, ModuleReleaseConfig } from '../../types/system';
import type { MergedSystemCatalog } from '../../utils/contentStore';
import { RulesSectionView } from '../RulesSectionView';
import { SealedModuleView, SealedVaultView } from '../SealedModuleView';
import {
    ChapterTabStrip,
    isListedModule,
    SEALED_VAULT_ID,
    type SystemTargetId,
} from '../Sidebar';
import { ChapterFrame } from './ChapterFrame';

interface SistemaSectionProps {
    /**
     * Lista completa (com a prévia do Mestre). Os gates do RulesSectionView e do
     * BuildLabView procuram o oni-dossier aqui; as listas filtram por conta própria.
     */
    modules: ModuleReleaseConfig[];
    target: SystemTargetId;
    requestedSubTab: string | null;
    catalog: MergedSystemCatalog;
    hasPreviewOverrides: boolean;
    /** Contêiner do capítulo: alvo de rolagem e de foco ao abrir um capítulo. */
    contentRef: RefObject<HTMLDivElement | null>;
    onSelectChapter: (id: SystemTargetId) => void;
    onNavigateModule: (id: ModuleId, subTab?: string) => void;
    onOpenDataManager?: () => void;
    onOpenDiary: () => void;
}

/**
 * #/sistema: índice de capítulos e o capítulo escolhido. O gate anti-spoiler
 * continua aqui: módulo com released: false só renderiza o lacre.
 */
export function SistemaSection({
    modules,
    target,
    requestedSubTab,
    catalog,
    hasPreviewOverrides,
    contentRef,
    onSelectChapter,
    onNavigateModule,
    onOpenDataManager,
    onOpenDiary,
}: SistemaSectionProps) {
    const previousTarget = useRef(target);

    useLayoutEffect(() => {
        if (previousTarget.current === target) return;
        previousTarget.current = target;

        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (motion.matches) return;
        const entrance = contentRef.current?.animate?.(
            [{ opacity: 0.72 }, { opacity: 1 }],
            { duration: 140, easing: 'ease-out' }
        );
        if (!entrance) return;

        const respectReducedMotion = () => {
            if (motion.matches) entrance.cancel();
        };
        motion.addEventListener('change', respectReducedMotion);
        return () => {
            motion.removeEventListener('change', respectReducedMotion);
            entrance.cancel();
        };
    }, [target, contentRef]);

    const renderContent = () => {
        if (target === SEALED_VAULT_ID) {
            return (
                <SealedVaultView
                    modules={modules.filter(isListedModule)}
                    onSelectModule={(id) => onNavigateModule(id)}
                />
            );
        }
        const current = modules.find((m) => m.id === target) ?? modules[0];
        if (!current) return null;
        if (!current.released) {
            return (
                <SealedModuleView
                    moduleConfig={current}
                    onReturnOverview={(id) => onNavigateModule(id)}
                />
            );
        }
        return (
            <RulesSectionView
                moduleConfig={current}
                requestedSubTab={requestedSubTab}
                catalog={catalog}
                modules={modules}
                onNavigateModule={onNavigateModule}
                onOpenDataManager={onOpenDataManager}
                onOpenDiary={onOpenDiary}
            />
        );
    };

    return (
        <ChapterFrame
            id="sistema"
            lede="Regras de referência da campanha, capítulo a capítulo. Navegação unificada em tela cheia."
        >
            <div className="sticky top-(--site-header-h) z-20 mt-4 bg-[#07080C]/92 border-y border-[#1E2434]/80">
                <div className="max-w-384 mx-auto px-4 sm:px-8 lg:px-12">
                    <ChapterTabStrip
                        modules={modules}
                        activeTarget={target}
                        onSelect={onSelectChapter}
                    />
                </div>
            </div>
            <div
                className="eclipse-view eclipse-interior"
                data-module={target}
            >
                <div className="max-w-384 mx-auto px-4 sm:px-8 lg:px-12 pt-6 lg:pt-8">
                    {hasPreviewOverrides && (
                        <div className="mb-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300/90">
                            <span>Prévia local de selos GM ativa</span>
                        </div>
                    )}
                    <div
                        ref={contentRef}
                        id="sistema-conteudo"
                        className="system-content site-system-content min-w-0"
                        role="region"
                        aria-label="Capítulo do Sistema"
                        tabIndex={-1}
                    >
                        {renderContent()}
                    </div>
                </div>
            </div>
        </ChapterFrame>
    );
}
