import { ArrowRight, ChevronLeft, ChevronRight, Lock, Shield, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
    CHARACTER_CARDS,
    FACTIONS,
    type CharacterCard,
    type CharacterStatus,
    type FactionId,
} from '../../data/characters';
import { isSupabaseConfigured, type AuthProfile } from '../../lib/supabaseClient';
import {
    deleteRemoteSheet,
    fetchRemoteSheets,
    upsertRemoteSheet,
} from '../../lib/supabaseSheets';
import {
    loadPlayerSheets,
    savePlayerSheets,
    type PlayerSheetRecord,
} from '../../utils/playerSheetsStore';
import { GmSettingsView } from './GmSettingsView';
import { PlayerSheetView } from './PlayerSheetView';

export type FichasMode = 'arquivo' | 'minhas-fichas' | 'config-gm';

interface FichasViewProps {
    initialMode?: FichasMode;
    authProfile?: AuthProfile | null;
    onConnectDiscord?: () => void;
}

const STATUS_LABELS: Record<CharacterStatus, string> = {
    ativo: 'ATIVO',
    desaparecido: 'DESAPARECIDO',
    hostil: 'HOSTIL',
    selado: 'SELADO',
};

function prefersReducedMotion(): boolean {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function FichasView({
    initialMode = 'arquivo',
    authProfile = null,
    onConnectDiscord,
}: FichasViewProps = {}) {
    const [mode, setMode] = useState<FichasMode>(initialMode);
    const [selectedFaction, setSelectedFaction] = useState<FactionId>('todas');
    const [activeCard, setActiveCard] = useState<CharacterCard | null>(null);
    const [playerSheets, setPlayerSheets] = useState<PlayerSheetRecord[]>(() => loadPlayerSheets());
    const [previewSheetId, setPreviewSheetId] = useState<string | null>(null);
    const [syncError, setSyncError] = useState<string | null>(null);

    const isRemoteAuth = Boolean(authProfile);
    // Com Supabase ativo, somente sessões autenticadas com role = 'gm' veem Configurações do Mestre.
    const canShowGmSettings = isSupabaseConfigured ? authProfile?.role === 'gm' : true;

    // Quando autenticado via Discord/Supabase, carrega fichas direto do Postgres (respeitando RLS).
    useEffect(() => {
        if (!authProfile) return;
        let active = true;
        void fetchRemoteSheets().then(({ sheets, error }) => {
            if (!active) return;
            if (error) {
                setSyncError(error);
                return;
            }
            setSyncError(null);
            setPlayerSheets(sheets);
        });
        return () => {
            active = false;
        };
    }, [authProfile]);

    // Em modo prévia local (sem login), persiste em localStorage.
    useEffect(() => {
        if (!isRemoteAuth) {
            savePlayerSheets(playerSheets);
        }
    }, [playerSheets, isRemoteAuth]);

    // Handler unificado que aplica atualização otimista e sincroniza com Supabase quando logado.
    const handleChangePlayerSheets = (
        updater: (prev: PlayerSheetRecord[]) => PlayerSheetRecord[]
    ) => {
        setPlayerSheets((prev) => {
            const next = updater(prev);
            if (!isRemoteAuth) return next;

            const prevById = new Map(prev.map((s) => [s.id, s]));
            const nextById = new Map(next.map((s) => [s.id, s]));

            // Removidas
            for (const oldSheet of prev) {
                if (!nextById.has(oldSheet.id)) {
                    void deleteRemoteSheet(oldSheet.id).then(({ error }) => {
                        if (error) setSyncError(error);
                    });
                }
            }

            // Criadas ou atualizadas
            for (const item of next) {
                const before = prevById.get(item.id);
                if (!before) {
                    const tempId = item.id;
                    void upsertRemoteSheet(item, true).then(({ sheet, error }) => {
                        if (error) {
                            setSyncError(error);
                            return;
                        }
                        if (sheet) {
                            setPlayerSheets((curr) =>
                                curr.map((s) => (s.id === tempId ? sheet : s))
                            );
                        }
                    });
                } else if (before !== item) {
                    void upsertRemoteSheet(item, false).then(({ error }) => {
                        if (error) setSyncError(error);
                    });
                }
            }

            return next;
        });
    };

    useEffect(() => {
        setMode(initialMode);
    }, [initialMode]);

    const trackRef = useRef<HTMLDivElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const returnFocusRef = useRef<HTMLElement | null>(null);
    const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

    const filteredCards = useMemo(() => {
        if (selectedFaction === 'todas') return CHARACTER_CARDS;
        return CHARACTER_CARDS.filter((card) => card.faction === selectedFaction);
    }, [selectedFaction]);

    const countsByFaction = useMemo(() => {
        const counts: Record<FactionId, number> = {
            todas: CHARACTER_CARDS.length,
            toemasa: 0,
            yusung: 0,
            dongbaek: 0,
            desconhecida: 0,
        };
        for (const card of CHARACTER_CARDS) {
            counts[card.faction] += 1;
        }
        return counts;
    }, []);

    const activeFactionInfo = useMemo(
        () => FACTIONS.find((f) => f.id === selectedFaction) ?? null,
        [selectedFaction]
    );

    // Reseta o scroll horizontal ao trocar de facção para manter o primeiro card em foco.
    useEffect(() => {
        const track = trackRef.current;
        if (!track || typeof track.scrollTo !== 'function') return;
        track.scrollTo({ left: 0, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    }, [selectedFaction]);

    // Controle do modal de dossiê: foco inicial no botão fechar e retorno no Escape.
    useEffect(() => {
        if (!activeCard) return;
        closeButtonRef.current?.focus();
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            setActiveCard(null);
            returnFocusRef.current?.focus();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [activeCard]);

    const openCard = (card: CharacterCard, trigger: HTMLElement) => {
        if (!card.discovered) return;
        returnFocusRef.current = trigger;
        setActiveCard(card);
    };

    const closeModal = () => {
        setActiveCard(null);
        returnFocusRef.current?.focus();
    };

    const scrollByCard = (direction: -1 | 1) => {
        const track = trackRef.current;
        if (!track) return;
        const firstCard = track.querySelector<HTMLElement>('.fichas-card-slot');
        const step = firstCard ? firstCard.offsetWidth + 20 : 300;
        if (typeof track.scrollBy === 'function') {
            track.scrollBy({
                left: direction * step,
                behavior: prefersReducedMotion() ? 'instant' : 'smooth',
            });
        }
    };

    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0 || event.pointerType === 'touch') return;
        const track = trackRef.current;
        if (!track) return;
        dragState.current = {
            active: true,
            startX: event.clientX,
            scrollLeft: track.scrollLeft,
            moved: false,
        };
    };

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (!dragState.current.active) return;
        const track = trackRef.current;
        if (!track) return;
        const dx = event.clientX - dragState.current.startX;
        if (Math.abs(dx) > 6) dragState.current.moved = true;
        track.scrollLeft = dragState.current.scrollLeft - dx;
    };

    const onPointerUp = () => {
        dragState.current.active = false;
    };

    return (
        <section
            id="fichas-conteudo"
            aria-labelledby="fichas-titulo"
            className="site-chapter fichas-page"
            data-theme="black"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <header className="site-chapter-head">
                    <p className="site-kicker">
                        <span>Arquivo de Campo</span>
                        <span aria-hidden="true">·</span>
                        <span>Personagens &amp; Facções</span>
                    </p>
                    <div className="site-chapter-heading">
                        <ruby
                            className="site-chapter-hanja"
                            lang="ko"
                            aria-hidden="true"
                        >
                            人物
                            <rt>인물</rt>
                        </ruby>
                        <h1
                            id="fichas-titulo"
                            className="site-chapter-title"
                        >
                            Fichas
                        </h1>
                    </div>
                    <p className="site-chapter-lede">
                        Registros em formato 9:16 dos personagens já descobertos em mesa e dossiês
                        classificados como{' '}
                        <span className="font-mono text-(--accent-gold)">???</span> até a revelação
                        pelo Mestre.
                    </p>
                </header>

                {/* Alternador: Arquivo da Campanha vs Minhas Fichas (Jogador) */}
                <div
                    role="tablist"
                    aria-label="Modo de visualização das Fichas"
                    className="mb-6 border-b border-[#1E2434] flex items-center gap-1.5 overflow-x-auto pb-px"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === 'arquivo'}
                        onClick={() => setMode('arquivo')}
                        className={`shrink-0 min-h-11 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 rounded-t-sm transition-colors ${
                            mode === 'arquivo'
                                ? 'border-[#DC2626] text-[#ECEAE4] bg-[#141A26]/85'
                                : 'border-transparent text-[#A8B0C2] hover:text-[#ECEAE4] hover:bg-[#0E121C]'
                        }`}
                    >
                        Arquivo da Campanha
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === 'minhas-fichas'}
                        onClick={() => setMode('minhas-fichas')}
                        className={`shrink-0 min-h-11 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 rounded-t-sm transition-colors ${
                            mode === 'minhas-fichas'
                                ? 'border-[#DC2626] text-[#ECEAE4] bg-[#141A26]/85'
                                : 'border-transparent text-[#A8B0C2] hover:text-[#ECEAE4] hover:bg-[#0E121C]'
                        }`}
                    >
                        Minhas Fichas (Jogador)
                    </button>
                    {canShowGmSettings && (
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === 'config-gm'}
                            onClick={() => setMode('config-gm')}
                            className={`shrink-0 min-h-11 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 rounded-t-sm transition-colors ${
                                mode === 'config-gm'
                                    ? 'border-[#C69C4D] text-[#ECEAE4] bg-[#141A26]/85'
                                    : 'border-transparent text-[#C69C4D]/80 hover:text-[#ECEAE4] hover:bg-[#0E121C]'
                            }`}
                        >
                            Configurações do Mestre
                        </button>
                    )}
                </div>

                {syncError && (
                    <div
                        role="alert"
                        className="mb-4 editorial-frame px-4 py-2.5 border-[#DC2626]/60 text-xs text-[#FCA5A5] flex items-center justify-between gap-3"
                    >
                        <span>Sincronização Supabase: {syncError}</span>
                        <button
                            type="button"
                            onClick={() => setSyncError(null)}
                            className="font-mono text-[10px] uppercase tracking-wider text-[#ECEAE4]"
                        >
                            Fechar
                        </button>
                    </div>
                )}

                {mode === 'minhas-fichas' ? (
                    <PlayerSheetView
                        sheets={playerSheets}
                        onChangeSheets={handleChangePlayerSheets}
                        initialSheetId={previewSheetId}
                        discordUserLabel={authProfile?.display_name ?? null}
                        onConnectDiscord={onConnectDiscord}
                    />
                ) : mode === 'config-gm' && canShowGmSettings ? (
                    <GmSettingsView
                        sheets={playerSheets}
                        onChangeSheets={handleChangePlayerSheets}
                        onOpenSheetPreview={(sheetId) => {
                            setPreviewSheetId(sheetId);
                            setMode('minhas-fichas');
                        }}
                    />
                ) : (
                    <>
                        {/* Filtros de facção */}
                        <div className="fichas-toolbar">
                            <div
                                className="fichas-filters"
                                role="tablist"
                                aria-label="Filtrar por facção"
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={selectedFaction === 'todas'}
                                    className="fichas-filter-pill"
                                    onClick={() => setSelectedFaction('todas')}
                                >
                                    <span>Todas</span>
                                    <span className="fichas-filter-count">
                                        {countsByFaction.todas}
                                    </span>
                                </button>
                                {FACTIONS.map((faction) => (
                                    <button
                                        key={faction.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={selectedFaction === faction.id}
                                        className="fichas-filter-pill"
                                        onClick={() => setSelectedFaction(faction.id)}
                                    >
                                        <ruby
                                            className="fichas-filter-hanja"
                                            lang="ko"
                                            aria-hidden="true"
                                        >
                                            {faction.hanja}
                                            <rt>{faction.hangul}</rt>
                                        </ruby>
                                        <span>{faction.label}</span>
                                        <span className="fichas-filter-count">
                                            {countsByFaction[faction.id]}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            <div
                                className="fichas-carousel-nav"
                                aria-label="Controles do carrossel"
                            >
                                <button
                                    type="button"
                                    className="fichas-nav-btn"
                                    aria-label="Card anterior"
                                    onClick={() => scrollByCard(-1)}
                                >
                                    <ChevronLeft
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </button>
                                <button
                                    type="button"
                                    className="fichas-nav-btn"
                                    aria-label="Próximo card"
                                    onClick={() => scrollByCard(1)}
                                >
                                    <ChevronRight
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </button>
                            </div>
                        </div>

                        {activeFactionInfo && (
                            <p className="fichas-faction-note">
                                <Shield
                                    className="size-3.5 shrink-0 text-(--accent-gold)"
                                    aria-hidden="true"
                                />
                                <span>{activeFactionInfo.note}</span>
                            </p>
                        )}

                        {/* Carrossel 9:16 */}
                        <div
                            className="fichas-carousel-shell"
                            role="region"
                            aria-roledescription="carrossel"
                            aria-label="Arquivo de personagens 9:16"
                        >
                            <div
                                key={selectedFaction}
                                ref={trackRef}
                                className="fichas-carousel-track fichas-carousel-track--swap"
                                onPointerDown={onPointerDown}
                                onPointerMove={onPointerMove}
                                onPointerUp={onPointerUp}
                                onPointerCancel={onPointerUp}
                            >
                                {filteredCards.map((card, index) => (
                                    <div
                                        key={card.id}
                                        className="fichas-card-slot"
                                        style={
                                            { '--stagger-i': Math.min(index, 6) } as CSSProperties
                                        }
                                    >
                                        {card.discovered ? (
                                            <button
                                                type="button"
                                                className="fichas-card fichas-card--discovered"
                                                data-status={card.status}
                                                onClick={(event) => {
                                                    if (dragState.current.moved) {
                                                        dragState.current.moved = false;
                                                        return;
                                                    }
                                                    openCard(card, event.currentTarget);
                                                }}
                                                aria-label={`Abrir dossiê de ${card.name} (${card.factionLabel})`}
                                            >
                                                <span
                                                    className="fichas-card-media"
                                                    aria-hidden="true"
                                                >
                                                    {card.portrait ? (
                                                        <img
                                                            src={`${import.meta.env.BASE_URL}${card.portrait}`}
                                                            alt=""
                                                            loading="lazy"
                                                            decoding="async"
                                                            draggable={false}
                                                        />
                                                    ) : (
                                                        <span className="fichas-card-placeholder">
                                                            <span className="fichas-card-eclipse" />
                                                            <span className="fichas-card-ratio">
                                                                9:16
                                                            </span>
                                                        </span>
                                                    )}
                                                </span>

                                                <span
                                                    className="fichas-card-scrim"
                                                    aria-hidden="true"
                                                />

                                                <span className="fichas-card-top">
                                                    <span className="fichas-card-code">
                                                        {card.code}
                                                    </span>
                                                    <span
                                                        className="fichas-card-status"
                                                        data-status={card.status}
                                                    >
                                                        {STATUS_LABELS[card.status]}
                                                    </span>
                                                </span>

                                                <span className="fichas-card-bottom">
                                                    <span className="fichas-card-faction">
                                                        {card.factionLabel}
                                                    </span>
                                                    <span className="fichas-card-name">
                                                        {card.name}
                                                    </span>
                                                    {card.style && (
                                                        <span className="fichas-card-style">
                                                            {card.style}
                                                        </span>
                                                    )}
                                                    <span
                                                        className="fichas-card-cta"
                                                        aria-hidden="true"
                                                    >
                                                        <span>Abrir dossiê</span>
                                                        <ArrowRight className="size-3.5" />
                                                    </span>
                                                </span>
                                            </button>
                                        ) : (
                                            <article
                                                className="fichas-card fichas-card--sealed"
                                                aria-label={`Registro classificado: ${card.factionLabel}`}
                                            >
                                                <span
                                                    className="fichas-sealed-grid"
                                                    aria-hidden="true"
                                                />
                                                <span className="fichas-card-top">
                                                    <span className="fichas-card-code">
                                                        {card.code}
                                                    </span>
                                                    <span
                                                        className="fichas-card-status"
                                                        data-status={card.status}
                                                    >
                                                        {STATUS_LABELS[card.status]}
                                                    </span>
                                                </span>

                                                <div className="fichas-sealed-center">
                                                    <ruby
                                                        className="fichas-sealed-seal dojang-seal"
                                                        lang="ko"
                                                        aria-hidden="true"
                                                    >
                                                        封印
                                                        <rt>봉인</rt>
                                                    </ruby>
                                                    <p className="fichas-sealed-question">???</p>
                                                    <p className="fichas-sealed-label">
                                                        <Lock
                                                            className="size-3.5 shrink-0"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Registro selado pelo Mestre</span>
                                                    </p>
                                                    <div
                                                        className="fichas-sealed-bars"
                                                        aria-hidden="true"
                                                    >
                                                        <span style={{ width: '78%' }} />
                                                        <span style={{ width: '54%' }} />
                                                        <span style={{ width: '66%' }} />
                                                    </div>
                                                </div>

                                                <div className="fichas-card-bottom">
                                                    <span className="fichas-card-faction">
                                                        {card.factionLabel}
                                                    </span>
                                                    <span
                                                        className="fichas-card-cta fichas-card-cta--sealed"
                                                        aria-hidden="true"
                                                    >
                                                        Aguardando descoberta em mesa
                                                    </span>
                                                </div>
                                            </article>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Modal de Dossiê Completo */}
            {activeCard && (
                <div
                    className="fichas-modal-backdrop"
                    role="presentation"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) closeModal();
                    }}
                >
                    <div
                        className="fichas-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="fichas-modal-title"
                    >
                        <button
                            ref={closeButtonRef}
                            type="button"
                            className="fichas-modal-close"
                            aria-label="Fechar dossiê"
                            onClick={closeModal}
                        >
                            <X
                                className="size-5"
                                aria-hidden="true"
                            />
                        </button>

                        <div className="fichas-modal-grid">
                            <div className="fichas-modal-portrait">
                                {activeCard.portrait ? (
                                    <img
                                        src={`${import.meta.env.BASE_URL}${activeCard.portrait}`}
                                        alt={`Retrato de ${activeCard.name}`}
                                    />
                                ) : (
                                    <div className="fichas-card-placeholder">
                                        <span className="fichas-card-eclipse" />
                                        <span className="fichas-card-ratio">9:16</span>
                                    </div>
                                )}
                            </div>

                            <div className="fichas-modal-body">
                                <div className="fichas-modal-meta">
                                    <span className="fichas-card-code">{activeCard.code}</span>
                                    <span
                                        className="fichas-card-status"
                                        data-status={activeCard.status}
                                    >
                                        {STATUS_LABELS[activeCard.status]}
                                    </span>
                                </div>

                                <h2
                                    id="fichas-modal-title"
                                    className="fichas-modal-title"
                                >
                                    {activeCard.name}
                                </h2>
                                {activeCard.alias && (
                                    <p className="fichas-modal-alias">{activeCard.alias}</p>
                                )}

                                <dl className="fichas-modal-facts">
                                    <div>
                                        <dt>Facção</dt>
                                        <dd>{activeCard.factionLabel}</dd>
                                    </div>
                                    {activeCard.origin && (
                                        <div>
                                            <dt>Origem</dt>
                                            <dd>{activeCard.origin}</dd>
                                        </div>
                                    )}
                                    {activeCard.style && (
                                        <div>
                                            <dt>Estilo / Arma</dt>
                                            <dd>{activeCard.style}</dd>
                                        </div>
                                    )}
                                </dl>

                                <p className="fichas-modal-summary">{activeCard.summary}</p>

                                {activeCard.notes && activeCard.notes.length > 0 && (
                                    <div className="fichas-modal-notes">
                                        <h3>Notas de campo</h3>
                                        <ul>
                                            {activeCard.notes.map((note) => (
                                                <li key={note}>{note}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
