import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    ClipboardList,
    Drama,
    FileUp,
    Layers,
    Lock,
    Mic,
    Play,
    RotateCcw,
    Search,
    Sparkles,
    Users,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    generatePreparationBrief,
    RETORNO_SOMBRIO_STUDIO,
    searchStudio,
    STUDIO_STORAGE_KEYS,
    validateStudioPackJson,
    type CampaignStudioData,
    type PacingLevel,
    type SceneProgressStatus,
    type StageThemeTone,
} from '../../../data/gmStudio';
import { loadFromStorage, removeFromStorage, saveToStorage } from '../../../utils/contentStore';
import { CharacterRehearsalPanel } from './CharacterRehearsalPanel';
import { GuardrailBar } from './GuardrailBar';
import { PracticeModePanel } from './PracticeModePanel';
import { PrepBriefPanel } from './PrepBriefPanel';
import { StageBanner3D } from './StageBanner3D';
import { TableViewPanel } from './TableViewPanel';

type StudioTab = 'personagem' | 'mesa' | 'ensaio' | 'roteiro';

interface StudioDraftState {
    pacing: PacingLevel;
    sceneStatusMap: Record<string, SceneProgressStatus>;
    deliveredClues: Record<string, boolean>;
    checkedItems: Record<string, boolean>;
    pronunciationCounts: Record<string, number>;
}

const DEFAULT_DRAFT: StudioDraftState = {
    pacing: 'equilibrado',
    sceneStatusMap: {},
    deliveredClues: {},
    checkedItems: {},
    pronunciationCounts: {},
};

const WORKSPACE_TABS: readonly {
    id: StudioTab;
    label: string;
    hint: string;
    icon: typeof Users;
}[] = [
    {
        id: 'personagem',
        label: 'Ensaio de Personagem',
        hint: 'Voz, pronúncia e gatilhos',
        icon: Drama,
    },
    { id: 'mesa', label: 'Visão de Mesa', hint: 'Ordem, NPCs, pistas e itens', icon: Layers },
    { id: 'ensaio', label: 'Modo de Ensaio', hint: 'Q&A, falas e pronúncia', icon: Mic },
    {
        id: 'roteiro',
        label: 'Roteiro & Validação',
        hint: 'Shaka, Tessia, Yui e Yuna',
        icon: ClipboardList,
    },
];

const SCENE_TONES: readonly StageThemeTone[] = ['crimson', 'gold', 'cobalt', 'jade'];

function padIndex(n: number): string {
    return String(n).padStart(2, '0');
}

export function EstudioView() {
    const [customPack, setCustomPack] = useState<CampaignStudioData | null>(() =>
        loadFromStorage<CampaignStudioData | null>(STUDIO_STORAGE_KEYS.customPack, null)
    );
    const campaign = customPack ?? RETORNO_SOMBRIO_STUDIO;

    const [selectedActId, setSelectedActId] = useState<string>('todos');
    const [selectedSessionId, setSelectedSessionId] = useState<string>('todas');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<StudioTab>('personagem');
    const [selectedCharacterId, setSelectedCharacterId] = useState<string>(
        () => campaign.characters[0]?.id ?? ''
    );
    const [selectedSceneId, setSelectedSceneId] = useState<string>(
        () => campaign.scenes[0]?.id ?? ''
    );
    const [briefTargetType, setBriefTargetType] = useState<'scene' | 'character'>('scene');
    const [importMessage, setImportMessage] = useState<{
        type: 'ok' | 'error';
        text: string;
    } | null>(null);

    const [draft, setDraft] = useState<StudioDraftState>(() =>
        loadFromStorage<StudioDraftState>(STUDIO_STORAGE_KEYS.draftState, DEFAULT_DRAFT)
    );

    const searchInputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        saveToStorage(STUDIO_STORAGE_KEYS.draftState, draft);
    }, [draft]);

    // Atalho "/" foca a busca rápida dentro do Estúdio
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
            const tag = (document.activeElement?.tagName ?? '').toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
            event.preventDefault();
            searchInputRef.current?.focus();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const searchResults = useMemo(
        () => searchStudio(campaign, searchQuery),
        [campaign, searchQuery]
    );

    const filteredScenes = useMemo(() => {
        return searchResults.scenes
            .filter((scene) => (selectedActId === 'todos' ? true : scene.actId === selectedActId))
            .filter((scene) =>
                selectedSessionId === 'todas' ? true : scene.sessionId === selectedSessionId
            )
            .sort((a, b) => a.order - b.order);
    }, [searchResults.scenes, selectedActId, selectedSessionId]);

    const filteredCharacters = searchResults.characters;

    const activeCharacter =
        campaign.characters.find((c) => c.id === selectedCharacterId) ?? campaign.characters[0];
    const activeScene = campaign.scenes.find((s) => s.id === selectedSceneId) ?? campaign.scenes[0];

    const isSceneMode =
        activeTab === 'mesa' || (activeTab === 'roteiro' && briefTargetType === 'scene');

    const activeCharIndex = Math.max(
        0,
        filteredCharacters.findIndex((c) => c.id === activeCharacter?.id)
    );
    const activeSceneIndex = Math.max(
        0,
        filteredScenes.findIndex((s) => s.id === activeScene?.id)
    );

    const stageTone: StageThemeTone = isSceneMode
        ? SCENE_TONES[activeSceneIndex % SCENE_TONES.length]
        : (activeCharacter?.tone ?? 'crimson');

    const activeLocks = useMemo(() => {
        const ids = new Set<string>();
        if (!isSceneMode && activeCharacter) {
            for (const id of activeCharacter.lockIds) ids.add(id);
        } else if (activeScene) {
            for (const id of activeScene.lockIds) ids.add(id);
        }
        return campaign.locks.filter((lock) => ids.has(lock.id));
    }, [isSceneMode, activeCharacter, activeScene, campaign.locks]);

    const currentBrief = useMemo(() => {
        if (briefTargetType === 'character' && activeCharacter) {
            return generatePreparationBrief(
                { type: 'character', id: activeCharacter.id },
                campaign
            );
        }
        if (activeScene) {
            return generatePreparationBrief({ type: 'scene', id: activeScene.id }, campaign);
        }
        return null;
    }, [briefTargetType, activeCharacter, activeScene, campaign]);

    const handlePracticePronunciation = (term: string, speakText?: string) => {
        setDraft((prev) => ({
            ...prev,
            pronunciationCounts: {
                ...prev.pronunciationCounts,
                [term]: (prev.pronunciationCounts[term] ?? 0) + 1,
            },
        }));
        if (typeof window !== 'undefined' && 'speechSynthesis' in window && speakText) {
            try {
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(speakText);
                utterance.lang = 'pt-BR';
                utterance.rate = 0.88;
                window.speechSynthesis.speak(utterance);
            } catch {
                // Ambiente sem síntese de voz disponível
            }
        }
    };

    const handleSelectCharacter = (id: string) => {
        setSelectedCharacterId(id);
        setBriefTargetType('character');
        if (activeTab === 'mesa') setActiveTab('personagem');
    };

    const handleSelectScene = (id: string) => {
        setSelectedSceneId(id);
        setBriefTargetType('scene');
        if (activeTab === 'personagem') setActiveTab('mesa');
    };

    const stepShowcase = (delta: -1 | 1) => {
        if (isSceneMode) {
            if (filteredScenes.length === 0) return;
            const next = (activeSceneIndex + delta + filteredScenes.length) % filteredScenes.length;
            setSelectedSceneId(filteredScenes[next].id);
            setBriefTargetType('scene');
        } else {
            if (filteredCharacters.length === 0) return;
            const next =
                (activeCharIndex + delta + filteredCharacters.length) % filteredCharacters.length;
            setSelectedCharacterId(filteredCharacters[next].id);
            setBriefTargetType('character');
        }
    };

    const handleImportPack = async (file: File | null) => {
        if (!file) return;
        try {
            const text = await file.text();
            const parsed = JSON.parse(text) as unknown;
            const result = validateStudioPackJson(parsed);
            if (!result.ok) {
                setImportMessage({ type: 'error', text: result.error });
                return;
            }
            setCustomPack(result.pack);
            saveToStorage(STUDIO_STORAGE_KEYS.customPack, result.pack);
            if (result.pack.characters[0]) setSelectedCharacterId(result.pack.characters[0].id);
            if (result.pack.scenes[0]) setSelectedSceneId(result.pack.scenes[0].id);
            setImportMessage({
                type: 'ok',
                text: `Pacote local "${result.pack.name}" carregado apenas neste navegador.`,
            });
        } catch {
            setImportMessage({
                type: 'error',
                text: 'JSON inválido ao carregar pacote do Estúdio.',
            });
        }
    };

    const handleResetCustomPack = () => {
        setCustomPack(null);
        removeFromStorage(STUDIO_STORAGE_KEYS.customPack);
        setSelectedCharacterId(RETORNO_SOMBRIO_STUDIO.characters[0].id);
        setSelectedSceneId(RETORNO_SOMBRIO_STUDIO.scenes[0].id);
        setImportMessage({ type: 'ok', text: 'Catálogo base Retorno Sombrio restaurado.' });
    };

    const sessionsForAct = useMemo(
        () =>
            selectedActId === 'todos'
                ? campaign.sessions
                : campaign.sessions.filter((s) => s.actId === selectedActId),
        [campaign.sessions, selectedActId]
    );

    const stageTitle = isSceneMode
        ? (activeScene?.title ?? campaign.name)
        : (activeCharacter?.name ?? campaign.name);
    const stageWatermark = isSceneMode
        ? (activeScene?.code ?? 'CENA')
        : (activeCharacter?.name ?? campaign.name);
    const stageSubtitle = isSceneMode
        ? (activeScene?.objective ?? '')
        : (activeCharacter?.summarySheet ?? '');
    const stageCurrentNumber = isSceneMode ? activeSceneIndex + 1 : activeCharIndex + 1;
    const stageTotalCount = isSceneMode
        ? Math.max(1, filteredScenes.length)
        : Math.max(1, filteredCharacters.length);

    const activeLocation = activeScene
        ? campaign.locations.find((l) => l.id === activeScene.locationId)
        : undefined;

    return (
        <section
            id="estudio-conteudo"
            aria-labelledby="estudio-titulo"
            className="site-chapter estudio-page"
            data-theme="black"
            data-stage-tone={stageTone}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Top bar minimalista (estilo referências PGR / Kimetsu / ZZZ) */}
                <header className="estudio-topbar">
                    <div className="estudio-brand-lockup">
                        <ruby
                            className="site-chapter-hanja estudio-hanja-compact"
                            lang="ko"
                            aria-hidden="true"
                        >
                            準備
                            <rt>준비</rt>
                        </ruby>
                        <div>
                            <p className="estudio-top-kicker">
                                <span>{campaign.name}</span>
                                <span aria-hidden="true">·</span>
                                <span>{campaign.setting}</span>
                            </p>
                            <h1
                                id="estudio-titulo"
                                className="estudio-top-title"
                            >
                                Estúdio de Condução
                            </h1>
                        </div>
                    </div>

                    <div className="estudio-top-actions">
                        <span className="estudio-canon-badge">
                            <Lock
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Cânone Protegido · Somente Leitura
                        </span>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/json,.json"
                            className="sr-only"
                            onChange={(e) => void handleImportPack(e.target.files?.[0] ?? null)}
                        />
                        <button
                            type="button"
                            className="estudio-mini-action"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <FileUp
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Pacote JSON local
                        </button>
                        {customPack && (
                            <button
                                type="button"
                                className="estudio-mini-action"
                                onClick={handleResetCustomPack}
                            >
                                <RotateCcw
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                                Restaurar base
                            </button>
                        )}
                    </div>
                </header>

                {importMessage && (
                    <p
                        className={`estudio-import-msg is-${importMessage.type}`}
                        role="status"
                    >
                        {importMessage.text}
                    </p>
                )}

                {/* PALCO CINEMATOGRÁFICO (inspirado em Kimetsu + PGR + ZZZ + Cyberpunk) */}
                <section
                    aria-label="Palco de destaque de personagem e cena"
                    className="estudio-stage"
                    data-stage-tone={stageTone}
                >
                    {/* Banner 16:9 atmosférico 2.5D em Three.js */}
                    {activeScene?.banner && (
                        <StageBanner3D
                            src={`${import.meta.env.BASE_URL}${activeScene.banner}`}
                            tone={stageTone}
                        />
                    )}

                    {/* Tipografia gigante em marca d'água no fundo (inspiração ZZZ) */}
                    <span
                        className="estudio-stage-watermark"
                        aria-hidden="true"
                    >
                        {stageWatermark}
                    </span>

                    {/* Trilho vertical de fatias clicáveis à esquerda (inspiração Kimetsu) */}
                    <div
                        className="estudio-slice-rail"
                        aria-label={isSceneMode ? 'Selecionar cena' : 'Selecionar personagem'}
                    >
                        <div className="estudio-slice-arrows">
                            <button
                                type="button"
                                className="estudio-slice-arrow"
                                aria-label={isSceneMode ? 'Cena anterior' : 'Personagem anterior'}
                                onClick={() => stepShowcase(-1)}
                            >
                                <ChevronUp
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </button>
                            <button
                                type="button"
                                className="estudio-slice-arrow"
                                aria-label={isSceneMode ? 'Próxima cena' : 'Próximo personagem'}
                                onClick={() => stepShowcase(1)}
                            >
                                <ChevronDown
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </button>
                        </div>

                        <div className="estudio-slices">
                            {!isSceneMode
                                ? filteredCharacters.map((char, idx) => {
                                      const selected = activeCharacter?.id === char.id;
                                      return (
                                          <button
                                              key={char.id}
                                              type="button"
                                              className={`estudio-slice ${selected ? 'is-active' : ''}`}
                                              data-slice-tone={char.tone ?? 'crimson'}
                                              aria-pressed={selected}
                                              onClick={() => handleSelectCharacter(char.id)}
                                          >
                                              <span className="estudio-slice-num">
                                                  {padIndex(idx + 1)}
                                              </span>
                                              <span className="estudio-slice-info">
                                                  <span className="estudio-slice-name">
                                                      {char.name}
                                                  </span>
                                                  <span className="estudio-slice-sub">
                                                      {char.faction} ·{' '}
                                                      {char.pronunciation.syllables}
                                                  </span>
                                              </span>
                                          </button>
                                      );
                                  })
                                : filteredScenes.map((scene, idx) => {
                                      const selected = activeScene?.id === scene.id;
                                      const status = draft.sceneStatusMap[scene.id] ?? 'pendente';
                                      return (
                                          <button
                                              key={scene.id}
                                              type="button"
                                              className={`estudio-slice ${selected ? 'is-active' : ''}`}
                                              data-slice-tone={
                                                  SCENE_TONES[idx % SCENE_TONES.length]
                                              }
                                              aria-pressed={selected}
                                              onClick={() => handleSelectScene(scene.id)}
                                          >
                                              <span className="estudio-slice-num">
                                                  {padIndex(idx + 1)}
                                              </span>
                                              <span className="estudio-slice-info">
                                                  <span className="estudio-slice-name">
                                                      {scene.title}
                                                  </span>
                                                  <span className="estudio-slice-sub">
                                                      {scene.code} · {status}
                                                  </span>
                                              </span>
                                          </button>
                                      );
                                  })}
                        </div>
                    </div>

                    {/* Núcleo editorial central (inspiração PGR + Kimetsu) */}
                    <div className="estudio-stage-center">
                        <div className="estudio-stage-eyebrow">
                            <span>{isSceneMode ? activeScene?.code : activeCharacter?.code}</span>
                            <span
                                className="estudio-stage-rule"
                                aria-hidden="true"
                            />
                            <span>
                                {isSceneMode
                                    ? (activeLocation?.district ?? 'Yuseong-gu')
                                    : activeCharacter?.faction}
                            </span>
                        </div>

                        <h2 className="estudio-stage-headline">{stageTitle}</h2>
                        <p className="estudio-stage-copy">{stageSubtitle}</p>

                        {/* Ações limpas do palco (Button-in-Button cinético) */}
                        <div className="estudio-stage-actions">
                            {!isSceneMode && activeCharacter ? (
                                <button
                                    type="button"
                                    className="estudio-stage-btn-primary group"
                                    onClick={() =>
                                        handlePracticePronunciation(
                                            activeCharacter.pronunciation.term,
                                            activeCharacter.pronunciation.term
                                        )
                                    }
                                >
                                    <span>
                                        Ouvir Pronúncia ({activeCharacter.pronunciation.syllables})
                                    </span>
                                    <span
                                        className="estudio-btn-orb"
                                        aria-hidden="true"
                                    >
                                        <Play className="size-3.5 fill-current" />
                                    </span>
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="estudio-stage-btn-primary group"
                                    onClick={() => setActiveTab('ensaio')}
                                >
                                    <span>Iniciar Ensaio da Cena</span>
                                    <span
                                        className="estudio-btn-orb"
                                        aria-hidden="true"
                                    >
                                        <Play className="size-3.5 fill-current" />
                                    </span>
                                </button>
                            )}

                            <button
                                type="button"
                                className="estudio-stage-btn-ghost group"
                                onClick={() => {
                                    setBriefTargetType(isSceneMode ? 'scene' : 'character');
                                    setActiveTab('roteiro');
                                }}
                            >
                                <span>Gerar Roteiro (.md)</span>
                                <span
                                    className="estudio-btn-orb estudio-btn-orb--ghost"
                                    aria-hidden="true"
                                >
                                    <Sparkles className="size-3.5" />
                                </span>
                            </button>
                        </div>

                        {/* Rodapé do palco: contador gigante 01/04 + pips de progresso (inspiração PGR + Cyberpunk) */}
                        <div className="estudio-stage-footer">
                            <div
                                className="estudio-stage-fraction"
                                aria-live="polite"
                            >
                                <span className="estudio-fraction-now">
                                    {padIndex(stageCurrentNumber)}
                                </span>
                                <span className="estudio-fraction-slash">/</span>
                                <span className="estudio-fraction-total">
                                    {padIndex(stageTotalCount)}
                                </span>
                            </div>

                            <div
                                className="estudio-stage-pips"
                                aria-hidden="true"
                            >
                                {Array.from({ length: stageTotalCount }).map((_, idx) => (
                                    <span
                                        key={idx}
                                        className={`estudio-pip ${idx === stageCurrentNumber - 1 ? 'is-active' : ''}`}
                                    />
                                ))}
                            </div>

                            <div className="estudio-stage-nav-arrows">
                                <button
                                    type="button"
                                    className="estudio-mini-btn"
                                    aria-label="Anterior"
                                    onClick={() => stepShowcase(-1)}
                                >
                                    <ChevronLeft
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </button>
                                <button
                                    type="button"
                                    className="estudio-mini-btn"
                                    aria-label="Próximo"
                                    onClick={() => stepShowcase(1)}
                                >
                                    <ChevronRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Coluna vertical de especificações à direita (inspiração ZZZ) */}
                    <aside
                        className="estudio-stage-specs"
                        aria-label="Especificações rápidas"
                    >
                        {!isSceneMode && activeCharacter ? (
                            <>
                                <div className="estudio-spec-item">
                                    <span className="estudio-spec-label">Pronúncia</span>
                                    <strong className="estudio-spec-val">
                                        {activeCharacter.pronunciation.syllables}
                                    </strong>
                                </div>
                                <div className="estudio-spec-item">
                                    <span className="estudio-spec-label">Facção</span>
                                    <strong className="estudio-spec-val">
                                        {activeCharacter.faction}
                                    </strong>
                                </div>
                                <div className="estudio-spec-item">
                                    <span className="estudio-spec-label">Estado</span>
                                    <strong className="estudio-spec-val">
                                        {activeCharacter.arcStatus}
                                    </strong>
                                </div>
                                <div className="estudio-spec-item">
                                    <span className="estudio-spec-label">Locks Tessia</span>
                                    <strong className="estudio-spec-val">
                                        {activeLocks.length} protegido(s)
                                    </strong>
                                </div>
                            </>
                        ) : activeScene ? (
                            <>
                                <div className="estudio-spec-item">
                                    <span className="estudio-spec-label">Local</span>
                                    <strong className="estudio-spec-val">
                                        {activeLocation?.name ?? 'Yuseong-gu'}
                                    </strong>
                                </div>
                                <div className="estudio-spec-item">
                                    <span className="estudio-spec-label">Ritmo-alvo</span>
                                    <strong className="estudio-spec-val">
                                        {activeScene.pacingTarget}
                                    </strong>
                                </div>
                                <div className="estudio-spec-item">
                                    <span className="estudio-spec-label">Pistas / NPCs</span>
                                    <strong className="estudio-spec-val">
                                        {activeScene.clues.length} pistas ·{' '}
                                        {activeScene.npcBeats.length} NPCs
                                    </strong>
                                </div>
                                <div className="estudio-spec-item">
                                    <span className="estudio-spec-label">Locks Tessia</span>
                                    <strong className="estudio-spec-val">
                                        {activeLocks.length} protegido(s)
                                    </strong>
                                </div>
                            </>
                        ) : null}
                    </aside>
                </section>

                {/* Barra editorial de modos + busca e filtros por Ato/Sessão */}
                <div className="estudio-command-row">
                    <div
                        className="estudio-tabs"
                        role="tablist"
                        aria-label="Modos do Estúdio de Condução"
                    >
                        {WORKSPACE_TABS.map((tab) => {
                            const Icon = tab.icon;
                            const selected = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    className={`estudio-tab ${selected ? 'is-active' : ''}`}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    <Icon
                                        className="size-4 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <span className="estudio-tab-text">
                                        <span className="estudio-tab-label">{tab.label}</span>
                                        <span className="estudio-tab-hint">{tab.hint}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="estudio-filter-bar">
                        <div className="estudio-search-wrap">
                            <Search
                                className="size-4 text-(--accent-crimson-bright)"
                                aria-hidden="true"
                            />
                            <label
                                htmlFor="estudio-busca"
                                className="sr-only"
                            >
                                Buscar personagem ou cena
                            </label>
                            <input
                                ref={searchInputRef}
                                id="estudio-busca"
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Buscar personagem, cena, local ou pista… (atalho /)"
                                className="estudio-search-input"
                            />
                        </div>

                        <div className="estudio-select-group">
                            <label className="estudio-select-label">
                                <span>Ato</span>
                                <select
                                    value={selectedActId}
                                    onChange={(e) => {
                                        setSelectedActId(e.target.value);
                                        setSelectedSessionId('todas');
                                    }}
                                    className="estudio-select"
                                >
                                    <option value="todos">Todos os atos</option>
                                    {campaign.acts.map((act) => (
                                        <option
                                            key={act.id}
                                            value={act.id}
                                        >
                                            {act.number} · {act.title}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="estudio-select-label">
                                <span>Sessão</span>
                                <select
                                    value={selectedSessionId}
                                    onChange={(e) => setSelectedSessionId(e.target.value)}
                                    className="estudio-select"
                                >
                                    <option value="todas">Todas as sessões</option>
                                    {sessionsForAct.map((sess) => (
                                        <option
                                            key={sess.id}
                                            value={sess.id}
                                        >
                                            {sess.number} · {sess.title}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Barra de Freio de Ritmo, Improviso e Verificador Tessia */}
                <GuardrailBar
                    pacing={draft.pacing}
                    onChangePacing={(pacing) => setDraft((prev) => ({ ...prev, pacing }))}
                    activeLocks={activeLocks}
                    contextLabel={
                        !isSceneMode && activeCharacter
                            ? activeCharacter.name
                            : activeScene
                              ? `${activeScene.code} · ${activeScene.title}`
                              : campaign.name
                    }
                />

                {/* Conteúdo aberto e respirável do modo ativo (sem caixas aninhadas desnecessárias) */}
                <div
                    key={activeTab}
                    className="estudio-tab-stage estudio-main-flow"
                >
                    {activeTab === 'personagem' && activeCharacter && (
                        <CharacterRehearsalPanel
                            character={activeCharacter}
                            campaign={campaign}
                            pronunciationCounts={draft.pronunciationCounts}
                            onPracticePronunciation={handlePracticePronunciation}
                            onSelectCharacter={handleSelectCharacter}
                            onSelectScene={handleSelectScene}
                            onOpenBrief={() => {
                                setBriefTargetType('character');
                                setActiveTab('roteiro');
                            }}
                        />
                    )}

                    {activeTab === 'mesa' && activeScene && (
                        <TableViewPanel
                            scene={activeScene}
                            orderedScenes={
                                filteredScenes.length > 0 ? filteredScenes : campaign.scenes
                            }
                            campaign={campaign}
                            sceneStatusMap={draft.sceneStatusMap}
                            deliveredClues={draft.deliveredClues}
                            onChangeSceneStatus={(sceneId, status) =>
                                setDraft((prev) => ({
                                    ...prev,
                                    sceneStatusMap: { ...prev.sceneStatusMap, [sceneId]: status },
                                }))
                            }
                            onToggleClueDelivered={(clueId) =>
                                setDraft((prev) => ({
                                    ...prev,
                                    deliveredClues: {
                                        ...prev.deliveredClues,
                                        [clueId]: !prev.deliveredClues[clueId],
                                    },
                                }))
                            }
                            onSelectScene={(sceneId) => setSelectedSceneId(sceneId)}
                            onSelectCharacter={handleSelectCharacter}
                            onOpenBrief={() => {
                                setBriefTargetType('scene');
                                setActiveTab('roteiro');
                            }}
                        />
                    )}

                    {activeTab === 'ensaio' && activeCharacter && activeScene && (
                        <PracticeModePanel
                            character={activeCharacter}
                            scene={activeScene}
                            pronunciationCounts={draft.pronunciationCounts}
                            onPracticePronunciation={handlePracticePronunciation}
                        />
                    )}

                    {activeTab === 'roteiro' && currentBrief && (
                        <PrepBriefPanel
                            brief={currentBrief}
                            checkedItems={draft.checkedItems}
                            onToggleChecklist={(id) =>
                                setDraft((prev) => ({
                                    ...prev,
                                    checkedItems: {
                                        ...prev.checkedItems,
                                        [id]: !prev.checkedItems[id],
                                    },
                                }))
                            }
                            onSelectTargetType={setBriefTargetType}
                            targetType={briefTargetType}
                            sceneLabel={activeScene?.code ?? 'Cena'}
                            characterLabel={activeCharacter?.name ?? 'Personagem'}
                        />
                    )}
                </div>
            </div>
        </section>
    );
}
