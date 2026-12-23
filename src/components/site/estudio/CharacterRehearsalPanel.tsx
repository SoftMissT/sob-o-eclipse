import {
    AlertTriangle,
    Compass,
    Link2,
    MapPin,
    MessageSquareQuote,
    ShieldAlert,
    Sparkles,
    Target,
    Users,
    Volume2,
    Zap,
} from 'lucide-react';
import type { CampaignStudioData, StudioCharacter } from '../../../data/gmStudio';

interface CharacterRehearsalPanelProps {
    character: StudioCharacter;
    campaign: CampaignStudioData;
    pronunciationCounts: Record<string, number>;
    onPracticePronunciation: (term: string, speakText?: string) => void;
    onSelectCharacter: (id: string) => void;
    onSelectScene: (id: string) => void;
    onOpenBrief: () => void;
}

export function CharacterRehearsalPanel({
    character,
    campaign,
    pronunciationCounts,
    onPracticePronunciation,
    onSelectCharacter,
    onSelectScene,
    onOpenBrief,
}: CharacterRehearsalPanelProps) {
    const linkedLocations = campaign.locations.filter((loc) =>
        character.locationIds.includes(loc.id)
    );
    const linkedEvents = campaign.events.filter((ev) => character.eventIds.includes(ev.id));
    const linkedDecisions = campaign.decisions.filter((dec) =>
        character.decisionIds.includes(dec.id)
    );
    const linkedScenes = campaign.scenes.filter((scene) => character.sceneIds.includes(scene.id));
    const linkedLocks = campaign.locks.filter((lock) => character.lockIds.includes(lock.id));

    const practicedCount = pronunciationCounts[character.pronunciation.term] ?? 0;

    return (
        <div className="estudio-panel-stack">
            {/* Cabeçalho do personagem + resumo */}
            <article className="estudio-card estudio-card--hero">
                <div className="estudio-card-top">
                    <div>
                        <p className="estudio-eyebrow">
                            <span>{character.code}</span>
                            <span aria-hidden="true">·</span>
                            <span>{character.faction}</span>
                            <span aria-hidden="true">·</span>
                            <span>{character.arcStatus}</span>
                        </p>
                        <h2 className="estudio-entity-title">{character.name}</h2>
                        <p className="estudio-entity-sub">
                            {character.alias} — {character.role}
                        </p>
                    </div>
                    <button
                        type="button"
                        className="estudio-action-btn"
                        onClick={onOpenBrief}
                    >
                        <Sparkles
                            className="size-4"
                            aria-hidden="true"
                        />
                        Gerar Roteiro de Preparo
                    </button>
                </div>

                <p className="estudio-body-copy">{character.summarySheet}</p>

                {/* Pronúncia destacada */}
                <div className="estudio-pronunciation-box">
                    <div>
                        <p className="estudio-label-mono">Pronúncia do nome</p>
                        <p className="estudio-pron-syllables">
                            {character.pronunciation.syllables}
                        </p>
                        <p className="estudio-pron-detail">
                            {character.pronunciation.phoneticPtBr}
                        </p>
                        <p className="estudio-pron-tip">Dica: {character.pronunciation.tip}</p>
                    </div>
                    <div className="estudio-pron-actions">
                        <button
                            type="button"
                            className="estudio-outline-btn"
                            onClick={() =>
                                onPracticePronunciation(
                                    character.pronunciation.term,
                                    character.pronunciation.term
                                )
                            }
                        >
                            <Volume2
                                className="size-4"
                                aria-hidden="true"
                            />
                            Ouvir &amp; treinar
                        </button>
                        <span
                            className="estudio-counter-pill"
                            aria-live="polite"
                        >
                            Treinos: {practicedCount}×
                        </span>
                    </div>
                </div>
            </article>

            {/* Grid: Objetivos, Voz, Personalidade & Conflitos */}
            <div className="estudio-two-col">
                <article className="estudio-card">
                    <h3 className="estudio-section-title">
                        <Target
                            className="size-4 text-(--accent-crimson-bright)"
                            aria-hidden="true"
                        />
                        Objetivos &amp; Conflitos
                    </h3>
                    <dl className="estudio-dl">
                        <div>
                            <dt>Objetivo imediato</dt>
                            <dd>{character.objectives.immediate}</dd>
                        </div>
                        <div>
                            <dt>Objetivo de fundo</dt>
                            <dd>{character.objectives.underlying}</dd>
                        </div>
                        <div>
                            <dt>Conflito interno</dt>
                            <dd>{character.conflicts.internal}</dd>
                        </div>
                        <div>
                            <dt>Conflito externo</dt>
                            <dd>{character.conflicts.external}</dd>
                        </div>
                    </dl>
                </article>

                <article className="estudio-card">
                    <h3 className="estudio-section-title">
                        <Volume2
                            className="size-4 text-(--accent-gold)"
                            aria-hidden="true"
                        />
                        Voz &amp; Personalidade
                    </h3>
                    <dl className="estudio-dl">
                        <div>
                            <dt>Timbre</dt>
                            <dd>{character.voice.timbre}</dd>
                        </div>
                        <div>
                            <dt>Ritmo</dt>
                            <dd>{character.voice.rhythm}</dd>
                        </div>
                        <div>
                            <dt>Registro &amp; dicção</dt>
                            <dd>
                                {character.voice.register} · {character.voice.diction}
                            </dd>
                        </div>
                        <div>
                            <dt>Virtude / Falha</dt>
                            <dd>
                                <strong>Virtude:</strong> {character.personality.virtue}
                                <br />
                                <strong>Falha:</strong> {character.personality.flaw}
                            </dd>
                        </div>
                    </dl>
                    <div
                        className="estudio-chip-row"
                        aria-label="Traços de personalidade"
                    >
                        {character.personality.traits.map((trait) => (
                            <span
                                key={trait}
                                className="estudio-tag"
                            >
                                {trait}
                            </span>
                        ))}
                    </div>
                </article>
            </div>

            {/* Exemplos de Fala */}
            <article className="estudio-card">
                <h3 className="estudio-section-title">
                    <MessageSquareQuote
                        className="size-4 text-(--accent-crimson-bright)"
                        aria-hidden="true"
                    />
                    Exemplos de Fala &amp; Subtexto
                </h3>
                <div className="estudio-dialogue-grid">
                    {character.dialogueSamples.map((sample) => (
                        <div
                            key={sample.id}
                            className="estudio-dialogue-item"
                        >
                            <p className="estudio-label-mono">{sample.context}</p>
                            <blockquote className="estudio-quote">“{sample.line}”</blockquote>
                            <p className="estudio-sub-note">
                                <strong>Subtexto:</strong> {sample.subtext}
                            </p>
                            <p className="estudio-sub-note">
                                <strong>Entrega:</strong> {sample.delivery}
                            </p>
                        </div>
                    ))}
                </div>
            </article>

            {/* Maneirismos, Gatilhos de Interpretação e Avisos */}
            <div className="estudio-two-col">
                <article className="estudio-card">
                    <h3 className="estudio-section-title">
                        <Zap
                            className="size-4 text-(--accent-gold)"
                            aria-hidden="true"
                        />
                        Gatilhos de Interpretação &amp; Maneirismos
                    </h3>
                    <div className="estudio-subblock">
                        <p className="estudio-label-mono">Maneirismos físicos e verbais</p>
                        <ul className="estudio-bullet-list">
                            {character.mannerisms.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </div>
                    <div className="estudio-subblock">
                        <p className="estudio-label-mono">Se os jogadores fizerem…</p>
                        <ul className="estudio-trigger-list">
                            {character.roleplayTriggers.map((trigger) => (
                                <li key={trigger.when}>
                                    <p className="estudio-trigger-when">{trigger.when}</p>
                                    <p className="estudio-trigger-do">→ {trigger.reaction}</p>
                                    <p className="estudio-trigger-avoid">Evite: {trigger.avoid}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </article>

                <article className="estudio-card estudio-card--warn">
                    <h3 className="estudio-section-title">
                        <AlertTriangle
                            className="size-4 text-(--accent-crimson-bright)"
                            aria-hidden="true"
                        />
                        Avisos para Não Se Perder na Narração
                    </h3>
                    <ul className="estudio-warning-list">
                        {character.narrationWarnings.map((warning) => (
                            <li key={warning}>{warning}</li>
                        ))}
                    </ul>

                    <div className="estudio-subblock">
                        <p className="estudio-label-mono">
                            <Compass
                                className="size-3.5 inline mr-1"
                                aria-hidden="true"
                            />
                            Direção Shaka
                        </p>
                        <p className="estudio-body-copy">{character.shakaDirection}</p>
                    </div>

                    {linkedLocks.length > 0 && (
                        <div className="estudio-subblock">
                            <p className="estudio-label-mono">
                                <ShieldAlert
                                    className="size-3.5 inline mr-1"
                                    aria-hidden="true"
                                />
                                Locks Protegidos (Tessia)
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

            {/* Relações e Vínculos Cruzados (Locais, Eventos, Decisões, Cenas) */}
            <article className="estudio-card">
                <h3 className="estudio-section-title">
                    <Link2
                        className="size-4 text-(--accent-gold)"
                        aria-hidden="true"
                    />
                    Relações &amp; Vínculos Canônicos (Locais, Eventos, Cenas e Decisões)
                </h3>

                <div className="estudio-links-grid">
                    <div>
                        <p className="estudio-label-mono">
                            <Users
                                className="size-3.5 inline mr-1"
                                aria-hidden="true"
                            />
                            Relações
                        </p>
                        <ul className="estudio-rel-list">
                            {character.relations.map((rel) => (
                                <li key={rel.targetName}>
                                    <div className="estudio-rel-head">
                                        {rel.targetId ? (
                                            <button
                                                type="button"
                                                className="estudio-inline-link"
                                                onClick={() => onSelectCharacter(rel.targetId!)}
                                            >
                                                {rel.targetName}
                                            </button>
                                        ) : (
                                            <strong>{rel.targetName}</strong>
                                        )}
                                    </div>
                                    <p className="estudio-sub-note">{rel.dynamic}</p>
                                    <p className="estudio-sub-note">
                                        <strong>Tensão:</strong> {rel.tension}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <p className="estudio-label-mono">
                            <MapPin
                                className="size-3.5 inline mr-1"
                                aria-hidden="true"
                            />
                            Locais &amp; Cenas Vinculadas
                        </p>
                        <div className="estudio-chip-row">
                            {linkedLocations.map((loc) => (
                                <span
                                    key={loc.id}
                                    className="estudio-tag"
                                >
                                    {loc.name}
                                </span>
                            ))}
                        </div>
                        <div className="estudio-chip-row mt-3">
                            {linkedScenes.map((scene) => (
                                <button
                                    key={scene.id}
                                    type="button"
                                    className="estudio-link-pill"
                                    onClick={() => onSelectScene(scene.id)}
                                >
                                    {scene.code} · {scene.title}
                                </button>
                            ))}
                        </div>

                        {linkedEvents.length > 0 && (
                            <div className="mt-4">
                                <p className="estudio-label-mono">Eventos registrados</p>
                                <ul className="estudio-bullet-list">
                                    {linkedEvents.map((ev) => (
                                        <li key={ev.id}>
                                            <strong>{ev.label}</strong> ({ev.when}): {ev.summary}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {linkedDecisions.length > 0 && (
                            <div className="mt-4">
                                <p className="estudio-label-mono">Decisões já registradas</p>
                                <ul className="estudio-bullet-list">
                                    {linkedDecisions.map((dec) => (
                                        <li key={dec.id}>
                                            <strong>{dec.title}:</strong> {dec.summary}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </article>
        </div>
    );
}
