import {
    ChevronLeft,
    ChevronRight,
    Compass,
    Eye,
    EyeOff,
    MessageCircleQuestion,
    Mic,
    Volume2,
} from 'lucide-react';
import { useState } from 'react';
import type {
    DialogueSample,
    PronunciationGuide,
    RehearsalPrompt,
    SceneData,
    StudioCharacter,
} from '../../../data/gmStudio';

interface PracticeModePanelProps {
    character: StudioCharacter;
    scene: SceneData;
    pronunciationCounts: Record<string, number>;
    onPracticePronunciation: (term: string, speakText?: string) => void;
}

export function PracticeModePanel({
    character,
    scene,
    pronunciationCounts,
    onPracticePronunciation,
}: PracticeModePanelProps) {
    const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
    const [practiceDrafts, setPracticeDrafts] = useState<Record<string, string>>({});
    const [cueIndex, setCueIndex] = useState(0);

    const prompts: readonly (RehearsalPrompt & { source: string })[] = [
        ...character.rehearsalPrompts.map((p) => ({ ...p, source: character.name })),
        ...scene.rehearsalPrompts.map((p) => ({ ...p, source: `${scene.code} · ${scene.title}` })),
    ];

    const cueCards: readonly DialogueSample[] = character.dialogueSamples;
    const safeCueIndex = cueCards.length > 0 ? cueIndex % cueCards.length : 0;
    const activeCue = cueCards[safeCueIndex];

    // Unifica pronúncias do personagem + da cena sem duplicar termos
    const pronunciationsMap = new Map<string, PronunciationGuide>();
    pronunciationsMap.set(character.pronunciation.term, character.pronunciation);
    for (const pron of scene.pronunciations) {
        if (!pronunciationsMap.has(pron.term)) {
            pronunciationsMap.set(pron.term, pron);
        }
    }
    const pronunciations = Array.from(pronunciationsMap.values());

    const toggleReveal = (id: string) => {
        setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <div className="estudio-panel-stack">
            {/* 1. Leitura de Falas (Cue Cards) */}
            <article className="estudio-card estudio-card--hero">
                <div className="estudio-card-top">
                    <div>
                        <p className="estudio-eyebrow">
                            <Mic
                                className="size-3.5 inline mr-1"
                                aria-hidden="true"
                            />
                            Modo de Ensaio · Leitura de Falas ({character.name})
                        </p>
                        <h2 className="estudio-entity-title">Cartões de Fala em Voz Alta</h2>
                    </div>
                    {cueCards.length > 1 && (
                        <div className="estudio-btn-group">
                            <button
                                type="button"
                                className="estudio-outline-btn"
                                aria-label="Fala anterior"
                                onClick={() =>
                                    setCueIndex((i) => (i - 1 + cueCards.length) % cueCards.length)
                                }
                            >
                                <ChevronLeft
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Anterior
                            </button>
                            <span className="estudio-counter-pill">
                                {safeCueIndex + 1} / {cueCards.length}
                            </span>
                            <button
                                type="button"
                                className="estudio-outline-btn"
                                aria-label="Próxima fala"
                                onClick={() => setCueIndex((i) => (i + 1) % cueCards.length)}
                            >
                                Próxima
                                <ChevronRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    )}
                </div>

                {activeCue ? (
                    <div className="estudio-cue-stage">
                        <p className="estudio-label-mono">{activeCue.context}</p>
                        <blockquote className="estudio-cue-line">“{activeCue.line}”</blockquote>
                        <div className="estudio-cue-meta">
                            <p>
                                <strong>Subtexto:</strong> {activeCue.subtext}
                            </p>
                            <p>
                                <strong>Entrega sugerida:</strong> {activeCue.delivery}
                            </p>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                            <button
                                type="button"
                                className="estudio-outline-btn"
                                onClick={() =>
                                    onPracticePronunciation(`fala:${activeCue.id}`, activeCue.line)
                                }
                            >
                                <Volume2
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Ouvir cadência (síntese de voz)
                            </button>
                        </div>
                    </div>
                ) : (
                    <p className="estudio-body-copy">
                        Sem exemplos de fala cadastrados para este personagem.
                    </p>
                )}
            </article>

            {/* 2. Treino de Pronúncia + Sugestões de Interpretação (Shaka) */}
            <div className="estudio-two-col">
                <article className="estudio-card">
                    <h3 className="estudio-section-title">
                        <Volume2
                            className="size-4 text-(--accent-gold)"
                            aria-hidden="true"
                        />
                        Treino de Pronúncia (Nomes &amp; Locais)
                    </h3>
                    <ul className="estudio-pron-list">
                        {pronunciations.map((item) => {
                            const count = pronunciationCounts[item.term] ?? 0;
                            return (
                                <li
                                    key={item.term}
                                    className="estudio-pron-row"
                                >
                                    <div>
                                        <p className="estudio-pron-term">
                                            {item.term} <span className="estudio-pron-sep">→</span>{' '}
                                            <span className="estudio-pron-syllable-inline">
                                                {item.syllables}
                                            </span>
                                        </p>
                                        <p className="estudio-sub-note">{item.phoneticPtBr}</p>
                                        <p className="estudio-pron-tip">{item.tip}</p>
                                    </div>
                                    <div className="estudio-pron-actions">
                                        <button
                                            type="button"
                                            className="estudio-outline-btn"
                                            onClick={() =>
                                                onPracticePronunciation(item.term, item.term)
                                            }
                                        >
                                            <Volume2
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                            Praticar
                                        </button>
                                        <span className="estudio-counter-pill">{count}×</span>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </article>

                <article className="estudio-card">
                    <h3 className="estudio-section-title">
                        <Compass
                            className="size-4 text-(--accent-crimson-bright)"
                            aria-hidden="true"
                        />
                        Sugestões de Interpretação (Apoio Shaka)
                    </h3>
                    <div className="estudio-subblock">
                        <p className="estudio-label-mono">
                            Direção do personagem · {character.name}
                        </p>
                        <p className="estudio-body-copy">{character.shakaDirection}</p>
                    </div>
                    <div className="estudio-subblock">
                        <p className="estudio-label-mono">Direção da cena · {scene.code}</p>
                        <p className="estudio-body-copy">{scene.shakaDirection}</p>
                    </div>
                    <div className="estudio-subblock">
                        <p className="estudio-label-mono">Âncora corporal rápida</p>
                        <ul className="estudio-bullet-list">
                            {character.mannerisms.slice(0, 2).map((m) => (
                                <li key={m}>{m}</li>
                            ))}
                        </ul>
                    </div>
                </article>
            </div>

            {/* 3. Perguntas e Respostas de Ensaio (Q&A) */}
            <article className="estudio-card">
                <h3 className="estudio-section-title">
                    <MessageCircleQuestion
                        className="size-4 text-(--accent-gold)"
                        aria-hidden="true"
                    />
                    Simulador de Perguntas &amp; Respostas (Q&amp;A Pré-Sessão)
                </h3>
                <p className="estudio-sub-note mb-4">
                    Teste sua resposta antes de revelar o guia. O rascunho abaixo serve apenas para
                    ensaio e não altera o cânone.
                </p>

                <div className="estudio-qa-list">
                    {prompts.map((item) => {
                        const isRevealed = Boolean(revealedIds[item.id]);
                        return (
                            <div
                                key={item.id}
                                className="estudio-qa-card"
                            >
                                <p className="estudio-label-mono">
                                    {item.source} · {item.intent}
                                </p>
                                <p className="estudio-qa-question">{item.playerPrompt}</p>

                                <label
                                    className="sr-only"
                                    htmlFor={`qa-draft-${item.id}`}
                                >
                                    Seu rascunho de resposta para ensaio
                                </label>
                                <textarea
                                    id={`qa-draft-${item.id}`}
                                    rows={2}
                                    value={practiceDrafts[item.id] ?? ''}
                                    onChange={(e) =>
                                        setPracticeDrafts((prev) => ({
                                            ...prev,
                                            [item.id]: e.target.value,
                                        }))
                                    }
                                    placeholder="Rascunhe ou teste mentalmente como você responderia em mesa…"
                                    className="estudio-textarea"
                                />

                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        className="estudio-outline-btn"
                                        onClick={() => toggleReveal(item.id)}
                                    >
                                        {isRevealed ? (
                                            <>
                                                <EyeOff
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                Ocultar resposta-guia
                                            </>
                                        ) : (
                                            <>
                                                <Eye
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                Revelar resposta-guia
                                            </>
                                        )}
                                    </button>
                                </div>

                                {isRevealed && (
                                    <div className="estudio-qa-answer">
                                        <p>
                                            <strong>Resposta-guia:</strong> {item.suggestedAnswer}
                                        </p>
                                        <p className="estudio-qa-watch">
                                            <strong>Atenção (Tessia / Continuidade):</strong>{' '}
                                            {item.watchOut}
                                        </p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </article>
        </div>
    );
}
