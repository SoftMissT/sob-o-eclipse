import {
    Bell,
    CheckSquare,
    GitBranch,
    MapPin,
    Package,
    SearchCheck,
    ShieldAlert,
    Sparkles,
    Square,
    Users,
} from 'lucide-react';
import type { CampaignStudioData, SceneData, SceneProgressStatus } from '../../../data/gmStudio';

interface TableViewPanelProps {
    scene: SceneData;
    orderedScenes: readonly SceneData[];
    campaign: CampaignStudioData;
    sceneStatusMap: Record<string, SceneProgressStatus>;
    deliveredClues: Record<string, boolean>;
    onChangeSceneStatus: (sceneId: string, status: SceneProgressStatus) => void;
    onToggleClueDelivered: (clueId: string) => void;
    onSelectScene: (sceneId: string) => void;
    onSelectCharacter: (charId: string) => void;
    onOpenBrief: () => void;
}

const STATUS_META: Record<SceneProgressStatus, { label: string; next: SceneProgressStatus }> = {
    pendente: { label: 'Pendente', next: 'em-cena' },
    'em-cena': { label: 'Em cena', next: 'concluida' },
    concluida: { label: 'Concluída', next: 'pendente' },
};

export function TableViewPanel({
    scene,
    orderedScenes,
    campaign,
    sceneStatusMap,
    deliveredClues,
    onChangeSceneStatus,
    onToggleClueDelivered,
    onSelectScene,
    onSelectCharacter,
    onOpenBrief,
}: TableViewPanelProps) {
    const location = campaign.locations.find((l) => l.id === scene.locationId);
    const linkedDecisions = campaign.decisions.filter((d) => scene.decisionIds.includes(d.id));
    const linkedLocks = campaign.locks.filter((l) => scene.lockIds.includes(l.id));
    const currentStatus = sceneStatusMap[scene.id] ?? 'pendente';

    return (
        <div className="estudio-panel-stack">
            {/* Ordem das cenas na mesa */}
            <article className="estudio-card">
                <div className="estudio-card-top">
                    <div>
                        <p className="estudio-eyebrow">Visão de Mesa · Ordem das Cenas</p>
                        <h2 className="estudio-entity-title">
                            {scene.code} · {scene.title}
                        </h2>
                        <p className="estudio-entity-sub">
                            {location
                                ? `${location.name} (${location.district})`
                                : 'Local definido na cena'}{' '}
                            · {scene.pacingTarget}
                        </p>
                    </div>
                    <div className="estudio-btn-group">
                        <button
                            type="button"
                            className={`estudio-status-pill is-${currentStatus}`}
                            onClick={() =>
                                onChangeSceneStatus(scene.id, STATUS_META[currentStatus].next)
                            }
                            title="Alterar apenas no rascunho local da sessão"
                        >
                            Status (rascunho): {STATUS_META[currentStatus].label}
                        </button>
                        <button
                            type="button"
                            className="estudio-action-btn"
                            onClick={onOpenBrief}
                        >
                            <Sparkles
                                className="size-4"
                                aria-hidden="true"
                            />
                            Gerar Roteiro
                        </button>
                    </div>
                </div>

                <ol
                    className="estudio-scene-strip"
                    aria-label="Ordem das cenas da sessão"
                >
                    {orderedScenes.map((item) => {
                        const st = sceneStatusMap[item.id] ?? 'pendente';
                        const isSelected = item.id === scene.id;
                        return (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    className={`estudio-scene-step ${isSelected ? 'is-selected' : ''} is-${st}`}
                                    aria-current={isSelected ? 'step' : undefined}
                                    onClick={() => onSelectScene(item.id)}
                                >
                                    <span className="estudio-scene-step-code">{item.code}</span>
                                    <span className="estudio-scene-step-title">{item.title}</span>
                                    <span className="estudio-scene-step-state">
                                        {STATUS_META[st].label}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ol>

                <p className="estudio-body-copy">{scene.summary}</p>
                <div className="estudio-meta-banner">
                    <MapPin
                        className="size-4 shrink-0 text-(--accent-gold)"
                        aria-hidden="true"
                    />
                    <div>
                        <strong>Atmosfera &amp; pistas sensoriais:</strong> {scene.atmosphere}
                        {location && location.sensoryCues.length > 0 && (
                            <span className="estudio-sensory-inline">
                                {' '}
                                · {location.sensoryCues.join(' · ')}
                            </span>
                        )}
                    </div>
                </div>
            </article>

            {/* Entradas e Saídas de NPCs + Pistas */}
            <div className="estudio-two-col">
                <article className="estudio-card">
                    <h3 className="estudio-section-title">
                        <Users
                            className="size-4 text-(--accent-crimson-bright)"
                            aria-hidden="true"
                        />
                        Entradas e Saídas de NPCs
                    </h3>
                    <ul className="estudio-npc-beat-list">
                        {scene.npcBeats.map((beat) => (
                            <li
                                key={beat.name}
                                className="estudio-npc-beat"
                            >
                                <div className="estudio-npc-beat-head">
                                    {beat.characterId ? (
                                        <button
                                            type="button"
                                            className="estudio-inline-link"
                                            onClick={() => onSelectCharacter(beat.characterId!)}
                                        >
                                            {beat.name}
                                        </button>
                                    ) : (
                                        <strong>{beat.name}</strong>
                                    )}
                                    <span className="estudio-tag">{beat.agenda}</span>
                                </div>
                                <p className="estudio-sub-note">
                                    <strong>Entrada:</strong> {beat.entryCue}
                                </p>
                                <p className="estudio-sub-note">
                                    <strong>Saída:</strong> {beat.exitCue}
                                </p>
                            </li>
                        ))}
                    </ul>
                </article>

                <article className="estudio-card">
                    <h3 className="estudio-section-title">
                        <SearchCheck
                            className="size-4 text-(--accent-gold)"
                            aria-hidden="true"
                        />
                        Pistas da Cena (marcação só no rascunho)
                    </h3>
                    <ul className="estudio-clue-list">
                        {scene.clues.map((clue) => {
                            const delivered = Boolean(deliveredClues[clue.id]);
                            return (
                                <li
                                    key={clue.id}
                                    className={`estudio-clue-item ${delivered ? 'is-done' : ''}`}
                                >
                                    <button
                                        type="button"
                                        className="estudio-clue-toggle"
                                        aria-pressed={delivered}
                                        onClick={() => onToggleClueDelivered(clue.id)}
                                    >
                                        {delivered ? (
                                            <CheckSquare
                                                className="size-4 text-(--accent-gold) shrink-0"
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <Square
                                                className="size-4 text-(--text-secondary) shrink-0"
                                                aria-hidden="true"
                                            />
                                        )}
                                        <span className="estudio-clue-title">{clue.title}</span>
                                    </button>
                                    <p className="estudio-sub-note">{clue.detail}</p>
                                    <p className="estudio-sub-note">
                                        <strong>Onde:</strong> {clue.where}
                                    </p>
                                    <p className="estudio-sub-note">
                                        <strong>Se travarem (fallback):</strong> {clue.fallbackPath}
                                    </p>
                                </li>
                            );
                        })}
                    </ul>
                </article>
            </div>

            {/* Consequências, Itens e Lembretes do Mestre */}
            <div className="estudio-two-col">
                <article className="estudio-card">
                    <h3 className="estudio-section-title">
                        <GitBranch
                            className="size-4 text-(--accent-crimson-bright)"
                            aria-hidden="true"
                        />
                        Consequências &amp; Itens em Cena
                    </h3>
                    <div className="estudio-subblock">
                        <p className="estudio-label-mono">Ramificações previstas</p>
                        <ul className="estudio-trigger-list">
                            {scene.consequences.map((item) => (
                                <li key={item.condition}>
                                    <p className="estudio-trigger-when">{item.condition}</p>
                                    <p className="estudio-trigger-do">→ {item.outcome}</p>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="estudio-subblock">
                        <p className="estudio-label-mono">
                            <Package
                                className="size-3.5 inline mr-1"
                                aria-hidden="true"
                            />
                            Itens em jogo
                        </p>
                        <ul className="estudio-bullet-list">
                            {scene.items.map((item) => (
                                <li key={item.name}>
                                    <strong>{item.name}</strong> ({item.holder}) — {item.relevance}
                                </li>
                            ))}
                        </ul>
                    </div>
                </article>

                <article className="estudio-card estudio-card--warn">
                    <h3 className="estudio-section-title">
                        <Bell
                            className="size-4 text-(--accent-gold)"
                            aria-hidden="true"
                        />
                        Lembretes do Mestre &amp; Locks da Cena
                    </h3>
                    <ul className="estudio-warning-list">
                        {scene.gmReminders.map((reminder) => (
                            <li key={reminder}>{reminder}</li>
                        ))}
                    </ul>

                    {linkedDecisions.length > 0 && (
                        <div className="estudio-subblock">
                            <p className="estudio-label-mono">
                                Decisões anteriores ligadas a esta cena
                            </p>
                            <ul className="estudio-bullet-list">
                                {linkedDecisions.map((dec) => (
                                    <li key={dec.id}>
                                        <strong>{dec.title}:</strong> {dec.consequence}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {linkedLocks.length > 0 && (
                        <div className="estudio-subblock">
                            <p className="estudio-label-mono">
                                <ShieldAlert
                                    className="size-3.5 inline mr-1"
                                    aria-hidden="true"
                                />
                                Locks protegidos (Tessia Validator)
                            </p>
                            <ul className="estudio-lock-list">
                                {linkedLocks.map((lock) => (
                                    <li key={lock.id}>
                                        <strong>{lock.title}:</strong> {lock.rule}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </article>
            </div>
        </div>
    );
}
