import { useLayoutEffect, useRef, type RefObject } from 'react';
import type { ModuleId, ModuleReleaseConfig } from '../../types/system';
import type { MergedSystemCatalog } from '../../utils/contentStore';
import { RulesSectionView } from '../RulesSectionView';
import { SealedModuleView, SealedVaultView } from '../SealedModuleView';
import {
    ChapterTabStrip,
    isListedModule,
    SEALED_VAULT_ID,
    SystemIndex,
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
            [
                { opacity: 0.28, transform: 'translateY(14px)' },
                { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: 360, easing: 'cubic-bezier(.2,.75,.25,1)' }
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

    const isWideShowcase =
        target === 'origins-specializations' ||
        target === 'breathings' ||
        target === 'weapons-gear' ||
        target === 'character-builder';

    return (
        <ChapterFrame
            id="sistema"
            lede="Regras de referência da campanha, capítulo a capítulo. Só os capítulos liberados pelo Mestre são exibidos."
        >
            <div
                className={
                    isWideShowcase
                        ? 'mt-6 max-w-384 mx-auto px-4 sm:px-8 lg:px-12'
                        : 'lg:hidden sticky top-(--site-header-h) z-20 mt-6'
                }
            >
                <ChapterTabStrip
                    modules={modules}
                    activeTarget={target}
                    onSelect={onSelectChapter}
                />
            </div>
            <div
                className="eclipse-view eclipse-interior"
                data-module={target}
            >
                <div
                    className={
                        isWideShowcase
                            ? 'max-w-384 mx-auto px-4 sm:px-8 lg:px-12 pt-6 lg:pt-8'
                            : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 lg:items-start'
                    }
                >
                    {!isWideShowcase && (
                        <aside className="hidden lg:block sticky top-[calc(var(--site-header-h)+1.5rem)]">
                            <SystemIndex
                                modules={modules}
                                activeTarget={target}
                                onSelect={onSelectChapter}
                                hasPreviewOverrides={hasPreviewOverrides}
                            />
                        </aside>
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
