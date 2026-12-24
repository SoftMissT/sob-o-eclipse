import {
    lazy,
    Suspense,
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    type MouseEvent,
} from 'react';
import { flushSync } from 'react-dom';
import {
    isNavigableModule,
    isNavigableModuleId,
    SEALED_VAULT_ID,
    type SystemTargetId,
} from './components/Sidebar';
import { AmbientLayer } from './components/site/AmbientLayer';
import { EntityShowcasePage } from './components/EntityShowcasePage';
import { ArsenalSection } from './components/site/ArsenalSection';
import { SiteCursor } from './components/site/SiteCursor';
import { DiarioSection } from './components/site/DiarioSection';
import { DossieSection } from './components/site/DossieSection';
import { FichasView, type FichasMode } from './components/site/FichasView';
import { HeroSection } from './components/site/HeroSection';
import { IntroOverlay } from './components/site/IntroOverlay';
import { LivingBackground } from './components/site/LivingBackground';
import { MapaSection } from './components/site/MapaSection';
import { MundoSection } from './components/site/MundoSection';
import { PrivacyPolicyModal } from './components/site/PrivacyPolicyModal';
import { deleteOwnAccount, exportOwnPersonalData } from './lib/supabaseClient';
import {
    INITIAL_ROUTE,
    nextRouteState,
    type RouteState,
    type SiteScreen,
} from './components/site/route';
import { SISTEMA_HASH, type SiteSectionId } from './components/site/sections';
import { SiteHeader } from './components/site/SiteHeader';
import { SistemaSection } from './components/site/SistemaSection';
import { GM_RELEASE_CONFIG } from './config/gmReleaseConfig';
import { MESA_SESSIONS } from './data/mesa';
import { useDiscordAuth } from './hooks/useDiscordAuth';
import type { ContentPackV1, ModuleId } from './types/system';
import {
    applyGmPreviewOverrides,
    buildMergedCatalog,
    loadFromStorage,
    STORAGE_KEYS,
} from './utils/contentStore';
import './Atmosphere.css';
import './components/site/site.css';

const GlobalSearchModal = lazy(() =>
    import('./components/GlobalSearchModal').then((m) => ({
        default: m.GlobalSearchModal,
    }))
);

/**
 * Pedido de abertura de capítulo no Sistema. A rolagem e o foco acontecem num
 * efeito, depois do render, porque a altura do capítulo muda nele.
 */
interface ChapterRequest {
    seq: number;
    /** "always": busca e links externos; "if-needed": índice do próprio Sistema. */
    scroll: 'always' | 'if-needed';
    focus: boolean;
}

function prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Estado de rota do primeiro render: a prop existe para testes sem `window`. */
function initialRouteState(initialHash?: string): RouteState {
    const hash = initialHash ?? (typeof window === 'undefined' ? '' : window.location.hash);
    return nextRouteState(hash, INITIAL_ROUTE);
}

export default function App({ initialHash }: { initialHash?: string } = {}) {
    const [route, setRoute] = useState<RouteState>(() => initialRouteState(initialHash));
    const isSistema = route.screen === 'sistema';
    const [systemTarget, setSystemTarget] = useState<SystemTargetId>('overview');
    const [requestedSubTab, setRequestedSubTab] = useState<string | null>(null);
    const [chapterRequest, setChapterRequest] = useState<ChapterRequest>({
        seq: 0,
        scroll: 'if-needed',
        focus: false,
    });
    const handledChapterSeq = useRef(0);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [discordNoticeOpen, setDiscordNoticeOpen] = useState(false);
    const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [dsarFeedback, setDsarFeedback] = useState<string | null>(null);
    const [fichasMode, setFichasMode] = useState<FichasMode>('arquivo');
    const {
        profile: authProfile,
        authError,
        isSupabaseConfigured,
        loginWithDiscord,
        logout,
    } = useDiscordAuth();
    const searchButtonRef = useRef<HTMLButtonElement>(null);
    const searchReturnFocus = useRef<HTMLElement | null>(null);
    const searchNavigated = useRef(false);
    const systemContentRef = useRef<HTMLDivElement>(null);

    const [contentPack] = useState<ContentPackV1 | null>(() =>
        loadFromStorage<ContentPackV1 | null>(STORAGE_KEYS.contentPack, null)
    );

    const [gmOverrides] = useState<Partial<Record<ModuleId, boolean>> | null>(() =>
        loadFromStorage<Partial<Record<ModuleId, boolean>> | null>(
            STORAGE_KEYS.gmPreviewOverrides,
            null
        )
    );

    const activeModules = useMemo(
        () => applyGmPreviewOverrides(GM_RELEASE_CONFIG, gmOverrides),
        [gmOverrides]
    );

    // Lista completa de módulos (com a prévia do Mestre). Não filtrar por selo aqui:
    // os gates do RulesSectionView/BuildLabView procuram o oni-dossier nesta lista.
    // Selados não anunciados saem só das listas (isListedModule, em Sidebar).
    const navModules = useMemo(() => activeModules.filter(isNavigableModule), [activeModules]);

    const catalog = useMemo(() => buildMergedCatalog(contentPack), [contentPack]);

    // Única fonte de navegação por hash: usa View Transitions API apenas ao trocar
    // de tela principal (evita freeze/flicker ao alternar entre Classes ou Origens).
    const routeRef = useRef(route);
    routeRef.current = route;

    const commitRoute = useCallback((hash: string) => {
        const current = routeRef.current;
        const next = nextRouteState(hash, current);
        const apply = () => setRoute(next);
        const sameScreen = current.screen === next.screen;
        if (
            !sameScreen &&
            typeof document !== 'undefined' &&
            'startViewTransition' in document &&
            !prefersReducedMotion()
        ) {
            (
                document as Document & { startViewTransition: (cb: () => void) => void }
            ).startViewTransition(() => {
                flushSync(apply);
            });
            return;
        }
        apply();
    }, []);

    const navigate = useCallback(
        (hash: string) => {
            commitRoute(hash);
            if (window.location.hash !== hash) window.location.hash = hash;
        },
        [commitRoute]
    );

    // Links de âncora e botões de voltar do navegador caem aqui.
    useEffect(() => {
        const onHashChange = () => commitRoute(window.location.hash);
        window.addEventListener('hashchange', onHashChange);
        return () => window.removeEventListener('hashchange', onHashChange);
    }, [commitRoute]);

    // Rolagem para o topo sempre que trocar de tela dedicada.
    const lastScreen = useRef<SiteScreen | null>(null);
    useLayoutEffect(() => {
        const firstRun = lastScreen.current === null;
        const screenChanged = lastScreen.current !== route.screen;
        lastScreen.current = route.screen;
        if (!firstRun && !screenChanged) return;
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [route]);

    const openSearch = useCallback(() => {
        if (document.activeElement instanceof HTMLElement) {
            searchReturnFocus.current = document.activeElement;
        }
        setIsSearchOpen(true);
    }, []);

    const closeSearch = useCallback(() => {
        setIsSearchOpen(false);
        const target = searchReturnFocus.current;
        searchReturnFocus.current = null;
        // Resultado escolhido: o foco vai para o capítulo aberto (efeito abaixo).
        if (searchNavigated.current) {
            searchNavigated.current = false;
            return;
        }
        requestAnimationFrame(() => {
            if (target && target.isConnected && target !== document.body) {
                target.focus({ preventScroll: true });
            } else {
                searchButtonRef.current?.focus();
            }
        });
    }, []);

    const isSearchOpenRef = useRef(isSearchOpen);
    useEffect(() => {
        isSearchOpenRef.current = isSearchOpen;
    }, [isSearchOpen]);

    // Global Ctrl+K / Cmd+K shortcut
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (isSearchOpenRef.current) closeSearch();
                else openSearch();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [openSearch, closeSearch]);

    // Abre um capítulo do Sistema, indo para a tela do Sistema se preciso.
    const openChapter = useCallback(
        (
            id: SystemTargetId,
            subTab?: string,
            request: Omit<ChapterRequest, 'seq'> = { scroll: 'always', focus: true }
        ) => {
            if (id !== SEALED_VAULT_ID && !isNavigableModuleId(id)) return;
            setSystemTarget(id);
            setRequestedSubTab(subTab ?? null);
            setChapterRequest((prev) => ({ seq: prev.seq + 1, ...request }));
            navigate(SISTEMA_HASH);
        },
        [navigate]
    );

    // Links de dentro do Sistema (índice, faixa, atalhos do capítulo): só rola
    // se o topo do capítulo já saiu da vista, sem roubar o foco.
    const selectChapterInPlace = useCallback(
        (id: SystemTargetId, subTab?: string) =>
            openChapter(id, subTab, { scroll: 'if-needed', focus: false }),
        [openChapter]
    );

    const handleSearchNavigate = useCallback(
        (id: ModuleId, subTab?: string) => {
            searchNavigated.current = true;
            openChapter(id, subTab);
        },
        [openChapter]
    );

    useEffect(() => {
        if (
            !isSistema ||
            chapterRequest.seq === 0 ||
            chapterRequest.seq === handledChapterSeq.current
        )
            return;
        const content = systemContentRef.current;
        if (!content) return;
        handledChapterSeq.current = chapterRequest.seq;
        const offset = parseFloat(getComputedStyle(content).scrollMarginTop) || 0;
        const top = content.getBoundingClientRect().top;
        const outOfView = top < offset - 1 || top > window.innerHeight * 0.6;
        if (chapterRequest.scroll === 'always' || outOfView) {
            content.scrollIntoView({
                block: 'start',
                behavior: prefersReducedMotion() ? 'instant' : 'smooth',
            });
        }
        if (chapterRequest.focus) content.focus({ preventScroll: true });
    }, [chapterRequest, isSistema]);

    const hasPreviewOverrides = Boolean(gmOverrides && Object.keys(gmOverrides).length > 0);

    const openDiary = useCallback(() => navigate('#/sessoes'), [navigate]);
    const openChapterFromPage = useCallback(
        (id: ModuleId, subTab?: string) => openChapter(id, subTab),
        [openChapter]
    );

    // O link de pular é só foco: não passa pelo hash, que trocaria de tela.
    const skipToMain = (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        document.getElementById('main')?.focus();
    };

    const headerSection: SiteSectionId = route.screen;

    const renderDedicatedScreen = () => {
        switch (route.screen) {
            case 'dossie':
                return (
                    <DossieSection
                        modules={navModules}
                        onOpenChapter={openChapterFromPage}
                    />
                );
            case 'arsenal':
                return <ArsenalSection modules={navModules} />;
            case 'mundo':
                return (
                    <MundoSection
                        modules={navModules}
                        onOpenChapter={openChapterFromPage}
                    />
                );
            case 'mapa':
                return <MapaSection />;
            case 'sessoes':
                return (
                    <DiarioSection
                        sessions={MESA_SESSIONS}
                        modules={navModules}
                        onOpenChapter={openChapterFromPage}
                    />
                );
            case 'fichas':
                return (
                    <FichasView
                        initialMode={fichasMode}
                        authProfile={authProfile}
                        onConnectDiscord={() => setDiscordNoticeOpen(true)}
                    />
                );
            case 'sistema':
                if (route.subKind) {
                    const oniReleased =
                        navModules.find((m) => m.id === 'oni-dossier')?.released === true;
                    const isOniEntity =
                        oniReleased &&
                        (route.subKind === 'classes'
                            ? catalog.specializations.some(
                                  (c) => c.id === route.subId && c.factionTrack === 'oni'
                              )
                            : catalog.origins.some(
                                  (o) => o.id === route.subId && o.factionTrack === 'oni'
                              ));
                    return (
                        <EntityShowcasePage
                            kind={route.subKind}
                            entityId={route.subId ?? ''}
                            catalog={catalog}
                            oniReleased={oniReleased}
                            onBackToSistema={() => {
                                const backSubTab =
                                    route.subKind === 'classes'
                                        ? isOniEntity
                                            ? 'oni-classes'
                                            : 'specializations'
                                        : isOniEntity
                                          ? 'oni-origins'
                                          : 'origins';
                                openChapter('origins-specializations', backSubTab);
                            }}
                            onOpenBuildLab={() => {
                                openChapter('character-builder');
                            }}
                        />
                    );
                }
                return (
                    <SistemaSection
                        modules={navModules}
                        target={systemTarget}
                        requestedSubTab={requestedSubTab}
                        catalog={catalog}
                        hasPreviewOverrides={hasPreviewOverrides}
                        contentRef={systemContentRef}
                        onSelectChapter={selectChapterInPlace}
                        onNavigateModule={selectChapterInPlace}
                        onOpenDiary={openDiary}
                    />
                );
            default:
                return <HeroSection />;
        }
    };

    return (
        <div className="eclipse-shell site-shell min-h-screen text-[#ECEAE4]">
            <IntroOverlay />
            <AmbientLayer />
            <LivingBackground chapter={headerSection} />
            <SiteCursor />
            <a
                href="#main"
                className="site-skip"
                onClick={skipToMain}
            >
                Pular para o conteúdo
            </a>
            <SiteHeader
                activeSection={headerSection}
                onOpenSearch={openSearch}
                onDiscordLogin={() => setDiscordNoticeOpen((prev) => !prev)}
                searchButtonRef={searchButtonRef}
            />

            {discordNoticeOpen && (
                <div
                    role="dialog"
                    aria-label="Login com Discord"
                    className="fixed top-[calc(var(--site-header-h)+0.75rem)] right-4 z-50 max-w-sm rounded-xs border border-[#5865F2]/50 bg-[#0B0E15]/95 backdrop-blur-md p-4 shadow-2xl space-y-2.5"
                >
                    <div className="flex items-center justify-between gap-2">
                        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8EA1E1]">
                            {authProfile
                                ? authProfile.role === 'gm'
                                    ? 'Sessão Ativa · GM Master'
                                    : 'Sessão Ativa · Jogador'
                                : 'Login com Discord'}
                        </p>
                        <button
                            type="button"
                            onClick={() => setDiscordNoticeOpen(false)}
                            className="text-xs font-mono text-[#9CA3B4] hover:text-[#ECEAE4]"
                        >
                            Fechar
                        </button>
                    </div>
                    {authProfile ? (
                        <div className="space-y-2.5">
                            <div className="flex items-center gap-2.5 p-2.5 rounded-xs border border-[#1E2434] bg-chapter-black">
                                {authProfile.avatar_url && (
                                    <img
                                        src={authProfile.avatar_url}
                                        alt={authProfile.display_name}
                                        className="w-9 h-9 rounded-full border border-[#5865F2]/60 shrink-0"
                                    />
                                )}
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-[#ECEAE4] truncate">
                                        {authProfile.display_name}
                                    </p>
                                    <p className="font-mono text-[10px] text-[#C69C4D] tracking-wider">
                                        {authProfile.account_code}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setDiscordNoticeOpen(false);
                                    setFichasMode('minhas-fichas');
                                    navigate('#/fichas');
                                }}
                                className="w-full py-2 px-3 rounded-xs bg-[#5865F2] hover:bg-[#4752C4] font-mono text-[11px] font-bold uppercase tracking-wider text-[#ECEAE4] transition-colors"
                            >
                                Abrir Minhas Fichas
                            </button>
                            {authProfile.role === 'gm' && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setDiscordNoticeOpen(false);
                                        setFichasMode('config-gm');
                                        navigate('#/fichas');
                                    }}
                                    className="w-full py-2 px-3 rounded-xs border border-[#C69C4D]/60 bg-[#C69C4D]/12 hover:bg-[#C69C4D]/22 font-mono text-[11px] font-bold uppercase tracking-wider text-[#C69C4D] transition-colors"
                                >
                                    Configurações do Mestre
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={async () => {
                                    setDsarFeedback(null);
                                    const { payload, error } = await exportOwnPersonalData(
                                        authProfile
                                    );
                                    if (error || !payload) {
                                        setDsarFeedback(
                                            error ?? 'Não foi possível exportar seus dados.'
                                        );
                                        return;
                                    }
                                    const blob = new Blob([JSON.stringify(payload, null, 2)], {
                                        type: 'application/json',
                                    });
                                    const url = URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = `sob-o-eclipse-dados-${authProfile.account_code}.json`;
                                    a.click();
                                    URL.revokeObjectURL(url);
                                    setDsarFeedback('Exportação JSON gerada com sucesso.');
                                }}
                                className="w-full py-1.5 px-3 rounded-xs border border-[#263046] hover:border-[#C69C4D] font-mono text-[10px] uppercase tracking-wider text-[#CBD5E1] hover:text-[#ECEAE4] transition-colors"
                            >
                                Exportar meus dados (JSON)
                            </button>
                            {!confirmDeleteOpen ? (
                                <button
                                    type="button"
                                    onClick={() => setConfirmDeleteOpen(true)}
                                    className="w-full py-1.5 px-3 rounded-xs border border-[#7F1D1D]/70 bg-[#7F1D1D]/15 hover:bg-[#7F1D1D]/30 font-mono text-[10px] uppercase tracking-wider text-[#FCA5A5] transition-colors"
                                >
                                    Excluir minha conta (LGPD)
                                </button>
                            ) : (
                                <div className="p-2.5 rounded-xs border border-[#DC2626]/70 bg-[#7F1D1D]/20 space-y-2">
                                    <p className="text-[11px] text-[#FECACA] leading-snug">
                                        Esta ação remove permanentemente seu perfil, fichas e diário
                                        do banco de dados. Confirmar exclusão?
                                    </p>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setConfirmDeleteOpen(false)}
                                            className="py-1 px-2 rounded-xs border border-[#263046] font-mono text-[10px] uppercase text-[#CBD5E1]"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                const { error } = await deleteOwnAccount();
                                                if (error) {
                                                    setDsarFeedback(error);
                                                    return;
                                                }
                                                setConfirmDeleteOpen(false);
                                                setDiscordNoticeOpen(false);
                                            }}
                                            className="py-1 px-2 rounded-xs bg-[#DC2626] font-mono text-[10px] font-bold uppercase text-white"
                                        >
                                            Confirmar
                                        </button>
                                    </div>
                                </div>
                            )}
                            {dsarFeedback && (
                                <p className="text-[11px] font-mono text-[#C69C4D]">
                                    {dsarFeedback}
                                </p>
                            )}
                            <button
                                type="button"
                                onClick={() => {
                                    void logout();
                                    setConfirmDeleteOpen(false);
                                    setDiscordNoticeOpen(false);
                                }}
                                className="w-full py-1.5 px-3 rounded-xs border border-[#263046] hover:border-[#DC2626] font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4] hover:text-[#ECEAE4] transition-colors"
                            >
                                Sair da Conta
                            </button>
                        </div>
                    ) : (
                        <>
                            <p className="text-xs text-[#D6D2C9] leading-relaxed">
                                Entre com o Discord para acessar suas fichas atribuídas pelo Mestre,
                                seu código único da conta e seu diário privado sincronizado no
                                Supabase.
                            </p>
                            {authError && (
                                <p className="text-[11px] text-[#FCA5A5] font-mono">{authError}</p>
                            )}
                            {isSupabaseConfigured && (
                                <button
                                    type="button"
                                    onClick={() => void loginWithDiscord()}
                                    className="w-full py-2 px-3 rounded-xs bg-[#5865F2] hover:bg-[#4752C4] font-mono text-[11px] font-bold uppercase tracking-wider text-[#ECEAE4] transition-colors"
                                >
                                    Entrar com Discord
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => {
                                    setDiscordNoticeOpen(false);
                                    setFichasMode('minhas-fichas');
                                    navigate('#/fichas');
                                }}
                                className="w-full py-2 px-3 rounded-xs border border-[#263046] hover:border-[#C69C4D] font-mono text-[11px] uppercase tracking-wider text-[#ECEAE4] transition-colors"
                            >
                                Abrir Minhas Fichas (Prévia)
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setDiscordNoticeOpen(false);
                                    setPrivacyModalOpen(true);
                                }}
                                className="w-full text-center font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4] hover:text-[#C69C4D] underline underline-offset-4 pt-1"
                            >
                                Política de Privacidade & LGPD (18+)
                            </button>
                        </>
                    )}
                </div>
            )}

            <main
                id="main"
                tabIndex={-1}
                className="site-main"
            >
                <div
                    key={route.screen}
                    className="site-screen-stage"
                >
                    {renderDedicatedScreen()}
                </div>
            </main>

            <footer className="site-footer">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
                    <p>
                        <span lang="ko">日蝕 · 일식</span> · Sob o Eclipse
                    </p>
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            onClick={() => setPrivacyModalOpen(true)}
                            className="site-footer-link"
                        >
                            Privacidade & LGPD
                        </button>
                        <a
                            href="#topo"
                            className="site-footer-link"
                        >
                            Voltar à capa
                        </a>
                    </div>
                </div>
            </footer>
            {/* Sentinela de fim de página do scroll-spy (SCROLL_END_ATTRIBUTE). */}
            <div
                data-scroll-end=""
                aria-hidden="true"
                className="h-px"
            />

            <PrivacyPolicyModal
                isOpen={privacyModalOpen}
                onClose={() => setPrivacyModalOpen(false)}
            />

            {isSearchOpen && (
                <Suspense fallback={null}>
                    <GlobalSearchModal
                        isOpen={isSearchOpen}
                        onClose={closeSearch}
                        modules={navModules}
                        catalog={catalog}
                        onNavigate={handleSearchNavigate}
                    />
                </Suspense>
            )}
        </div>
    );
}
