import {
    AlertOctagon,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Pause,
    Play,
    RotateCcw,
    ShieldAlert,
    ShieldCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
    checkImprovisationAgainstLocks,
    type CanonLock,
    type PacingLevel,
} from '../../../data/gmStudio';

interface GuardrailBarProps {
    pacing: PacingLevel;
    onChangePacing: (level: PacingLevel) => void;
    activeLocks: readonly CanonLock[];
    contextLabel: string;
}

const PACING_OPTIONS: readonly { id: PacingLevel; label: string; hint: string }[] = [
    {
        id: 'calmo',
        label: 'Calmo',
        hint: 'Espaço para silêncio, atmosfera e diálogo entre jogadores.',
    },
    {
        id: 'equilibrado',
        label: 'Equilibrado',
        hint: 'Cadência firme: alterna descrição curta e reação da mesa.',
    },
    {
        id: 'acelerando',
        label: 'Acelerando!',
        hint: 'FREIO ATIVO: respire 5s e devolva a câmera aos jogadores.',
    },
];

const IMPROVISATION_CHECKS = [
    {
        id: 'new-fact',
        label: 'Estou inventando fato fora do definido',
        brake: 'Contenção segura: transforme o fato em boato ou percepção parcial do NPC, nunca em verdade absoluta do cânone.',
    },
    {
        id: 'skip-clue',
        label: 'Estou entregando pistas rápido demais',
        brake: 'Freio narrativo: entregue só 1 detalhe sensorial agora e pergunte "o que vocês fazem com isso?".',
    },
    {
        id: 'lock-pressure',
        label: 'Jogadores pressionando limite de um lock',
        brake: 'Acione Tessia abaixo: mantenha o NPC evasivo ou adie a confirmação até consultar o registro protegido.',
    },
] as const;

function formatTimer(totalSeconds: number): string {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function GuardrailBar({
    pacing,
    onChangePacing,
    activeLocks,
    contextLabel,
}: GuardrailBarProps) {
    const [timerRunning, setTimerRunning] = useState(false);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [activeImprovFlags, setActiveImprovFlags] = useState<string[]>([]);
    const [draftCheckText, setDraftCheckText] = useState('');

    useEffect(() => {
        if (!timerRunning) return;
        const id = window.setInterval(() => {
            setElapsedSeconds((prev) => prev + 1);
        }, 1000);
        return () => window.clearInterval(id);
    }, [timerRunning]);

    const lockResult = useMemo(
        () => checkImprovisationAgainstLocks(draftCheckText, activeLocks),
        [draftCheckText, activeLocks]
    );

    const toggleImprovFlag = (id: string) => {
        setActiveImprovFlags((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const activeBrakes = IMPROVISATION_CHECKS.filter((item) => activeImprovFlags.includes(item.id));
    const timerOverPace = elapsedSeconds >= 1800; // 30 min na mesma cena

    return (
        <aside
            aria-label="Sistema de alertas, freio de ritmo e validação de locks"
            className="estudio-guardrail"
            data-pacing={pacing}
        >
            <div className="estudio-guardrail-grid">
                {/* 1. Freio de Ritmo & Cronômetro */}
                <div className="estudio-guardrail-block">
                    <div className="estudio-guardrail-head">
                        <span className="estudio-guardrail-kicker">
                            <Clock
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Freio de Ritmo
                        </span>
                        <div
                            className="estudio-timer"
                            aria-label="Cronômetro de cena"
                        >
                            <span
                                className={`estudio-timer-value ${timerOverPace ? 'is-alert' : ''}`}
                            >
                                {formatTimer(elapsedSeconds)}
                            </span>
                            <button
                                type="button"
                                className="estudio-mini-btn"
                                onClick={() => setTimerRunning((r) => !r)}
                                aria-label={
                                    timerRunning
                                        ? 'Pausar cronômetro da cena'
                                        : 'Iniciar cronômetro da cena'
                                }
                            >
                                {timerRunning ? (
                                    <Pause
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <Play
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                )}
                            </button>
                            <button
                                type="button"
                                className="estudio-mini-btn"
                                onClick={() => {
                                    setTimerRunning(false);
                                    setElapsedSeconds(0);
                                }}
                                aria-label="Zerar cronômetro da cena"
                            >
                                <RotateCcw
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    </div>

                    <div
                        className="estudio-pacing-row"
                        role="group"
                        aria-label="Ritmo atual da narração"
                    >
                        {PACING_OPTIONS.map((option) => (
                            <button
                                key={option.id}
                                type="button"
                                className={`estudio-pacing-btn ${pacing === option.id ? 'is-active' : ''} ${
                                    option.id === 'acelerando' ? 'is-brake' : ''
                                }`}
                                aria-pressed={pacing === option.id}
                                onClick={() => onChangePacing(option.id)}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>

                    <p
                        className={`estudio-guardrail-note ${pacing === 'acelerando' || timerOverPace ? 'is-warn' : ''}`}
                    >
                        {pacing === 'acelerando' ? (
                            <>
                                <AlertOctagon
                                    className="size-4 shrink-0"
                                    aria-hidden="true"
                                />
                                <span>
                                    <strong>Freio acionado:</strong> reduza a velocidade da fala,
                                    conte 5 segundos em silêncio e devolva a decisão aos jogadores.
                                </span>
                            </>
                        ) : timerOverPace ? (
                            <>
                                <AlertTriangle
                                    className="size-4 shrink-0"
                                    aria-hidden="true"
                                />
                                <span>
                                    Cena acima de 30 min: verifique se já é hora de disparar a deixa
                                    de saída ou entregar a pista fallback.
                                </span>
                            </>
                        ) : (
                            <span>{PACING_OPTIONS.find((o) => o.id === pacing)?.hint}</span>
                        )}
                    </p>
                </div>

                {/* 2. Freio de Improviso */}
                <div className="estudio-guardrail-block">
                    <div className="estudio-guardrail-head">
                        <span className="estudio-guardrail-kicker">
                            <AlertTriangle
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Freio de Improviso
                        </span>
                        <span className="estudio-guardrail-meta">Sem alterar cânone</span>
                    </div>

                    <div className="estudio-improv-list">
                        {IMPROVISATION_CHECKS.map((item) => {
                            const checked = activeImprovFlags.includes(item.id);
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={`estudio-improv-chip ${checked ? 'is-active' : ''}`}
                                    aria-pressed={checked}
                                    onClick={() => toggleImprovFlag(item.id)}
                                >
                                    {item.label}
                                </button>
                            );
                        })}
                    </div>

                    {activeBrakes.length > 0 && (
                        <ul
                            className="estudio-brake-alerts"
                            role="status"
                            aria-live="polite"
                        >
                            {activeBrakes.map((item) => (
                                <li key={item.id}>{item.brake}</li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* 3. Verificador de Lock (Tessia Validator) */}
                <div className="estudio-guardrail-block">
                    <div className="estudio-guardrail-head">
                        <span className="estudio-guardrail-kicker">
                            <ShieldAlert
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Tessia Validator · Locks ({activeLocks.length})
                        </span>
                        <span className="estudio-guardrail-meta">{contextLabel}</span>
                    </div>

                    <label
                        className="sr-only"
                        htmlFor="tessia-lock-check-input"
                    >
                        Testar fala ou improviso contra locks protegidos
                    </label>
                    <input
                        id="tessia-lock-check-input"
                        type="text"
                        value={draftCheckText}
                        onChange={(e) => setDraftCheckText(e.target.value)}
                        placeholder="Teste uma fala ou improviso antes de narrar…"
                        className="estudio-lock-input"
                    />

                    <div
                        className={`estudio-lock-status is-${lockResult.status}`}
                        role="status"
                        aria-live="polite"
                    >
                        {lockResult.status === 'risco' ? (
                            <AlertOctagon
                                className="size-4 shrink-0"
                                aria-hidden="true"
                            />
                        ) : lockResult.status === 'atencao' ? (
                            <AlertTriangle
                                className="size-4 shrink-0"
                                aria-hidden="true"
                            />
                        ) : draftCheckText.trim() ? (
                            <CheckCircle2
                                className="size-4 shrink-0"
                                aria-hidden="true"
                            />
                        ) : (
                            <ShieldCheck
                                className="size-4 shrink-0"
                                aria-hidden="true"
                            />
                        )}
                        <div>
                            <p className="estudio-lock-summary">{lockResult.summary}</p>
                            {lockResult.matches.length > 0 && (
                                <p className="estudio-lock-advice">
                                    {lockResult.matches.map((m) => m.lock.title).join(' · ')} —{' '}
                                    {lockResult.tessiaAdvice}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </aside>
    );
}
