import { Droplet, Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ArsenalModelScene } from './arsenalModelScene';
import { markPactSegment, PACT_SEGMENTS, type PactMarks, type PactSegment } from './arsenalPact';

interface ArsenalModelProps {
    url: string;
    poster: string;
    reduced: boolean;
    hasPact?: boolean;
}

export function ArsenalModel({ url, poster, reduced, hasPact = false }: ArsenalModelProps) {
    const hostRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<ArsenalModelScene>(null);
    const [visible, setVisible] = useState(false);
    const [ready, setReady] = useState(false);
    const [paused, setPaused] = useState(false);
    const [marks, setMarks] = useState<PactMarks>(null);
    const pact = useRef({ marks, reduced });
    const pactTrigger = useRef<HTMLButtonElement>(null);
    const playing = !paused && !reduced;
    const playingRef = useRef(playing);
    const bound = marks?.length === PACT_SEGMENTS.length;
    const pickSegment = useCallback((segment: PactSegment) => {
        setMarks((previous) => markPactSegment(previous, segment));
    }, []);

    useEffect(() => {
        const host = hostRef.current;
        if (!host) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) {
                setReady(false);
                setMarks(null);
            }
            setVisible(entry.isIntersecting);
        });
        observer.observe(host);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        playingRef.current = playing;
        sceneRef.current?.setPlaying(playing);
    }, [playing]);

    useEffect(() => {
        pact.current = { marks, reduced };
        sceneRef.current?.setPact(marks, reduced);
    }, [marks, reduced]);

    useEffect(() => {
        const host = hostRef.current;
        if (!visible || !host) return;
        const controller = new AbortController();
        const { signal } = controller;
        void import('./arsenalModelScene')
            .then(async ({ mountArsenalModel }) => {
                if (signal.aborted) return;
                const scene = await mountArsenalModel(
                    host,
                    url,
                    signal,
                    () => {
                        setReady(false);
                        setMarks(null);
                    },
                    pickSegment
                );
                if (signal.aborted) {
                    scene.dispose();
                    return;
                }
                sceneRef.current = scene;
                scene.setPlaying(playingRef.current);
                scene.setPact(pact.current.marks, pact.current.reduced);
                requestAnimationFrame(() => {
                    if (!signal.aborted) setReady(true);
                });
            })
            .catch(() => {
                if (!signal.aborted) setReady(false);
            });
        return () => {
            controller.abort();
            sceneRef.current?.dispose();
            sceneRef.current = null;
        };
    }, [url, visible, pickSegment]);

    const Icon = playing ? Pause : Play;
    const playbackLabel = playing ? 'Pausar animação' : 'Reproduzir animação';
    return (
        <div
            ref={hostRef}
            className="arsenal-model"
            data-ready={visible && ready}
            data-pact={marks === null ? 'closed' : bound ? 'bound' : 'marking'}
            onKeyDown={(event) => {
                if (event.key !== 'Escape' || marks === null) return;
                event.stopPropagation();
                setMarks(null);
                pactTrigger.current?.focus();
            }}
        >
            <img
                className="arsenal-model-poster"
                src={poster}
                alt=""
                loading="lazy"
                draggable={false}
            />
            {visible && ready && marks === null && !reduced && (
                <button
                    type="button"
                    className="arsenal-model-playback"
                    aria-label={playbackLabel}
                    title={playbackLabel}
                    onClick={() => setPaused((value) => !value)}
                >
                    <Icon
                        size={16}
                        aria-hidden="true"
                    />
                </button>
            )}
            {visible && ready && hasPact && (
                <div className="arsenal-pact">
                    <button
                        ref={pactTrigger}
                        type="button"
                        className="arsenal-pact-trigger"
                        aria-expanded={marks !== null}
                        aria-controls={marks !== null ? 'arsenal-pact-segments' : undefined}
                        onClick={() => setMarks((previous) => (previous === null ? [] : null))}
                    >
                        <Droplet
                            size={15}
                            aria-hidden="true"
                        />
                        {marks === null ? 'Vínculo de sangue' : 'Sair do vínculo'}
                    </button>
                    {marks !== null && (
                        <div
                            id="arsenal-pact-segments"
                            className="arsenal-pact-segments"
                        >
                            <p
                                className="arsenal-pact-status"
                                aria-live="polite"
                                aria-atomic="true"
                            >
                                <span>{bound ? 'Vínculo firmado' : 'Marque os segmentos'}</span>
                                <span className="arsenal-pact-count">
                                    {marks.length}/{PACT_SEGMENTS.length}
                                </span>
                            </p>
                            <div
                                className="arsenal-pact-targets"
                                role="group"
                                aria-label="Segmentos do bastão"
                            >
                                {PACT_SEGMENTS.map(({ id, label }) => (
                                    <button
                                        key={id}
                                        type="button"
                                        aria-pressed={marks.includes(id)}
                                        aria-label={`Marcar segmento ${label.toLowerCase()}`}
                                        onClick={() => pickSegment(id)}
                                    >
                                        {label}
                                    </button>
                                ))}
                                {bound && (
                                    <button
                                        type="button"
                                        className="arsenal-pact-repeat"
                                        onClick={() => setMarks([])}
                                    >
                                        Repetir
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
