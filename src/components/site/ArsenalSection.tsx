import { ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import {
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
    type CSSProperties,
    type KeyboardEvent,
} from 'react';
import type { ModuleReleaseConfig } from '../../types/system';
import { ArsenalModel } from './ArsenalModel';
import {
    activeIndexFor,
    buildArsenalRing,
    decayVelocity,
    formatRingCounter,
    itemDepth,
    nearestAngleForIndex,
    ringRadiusFactor,
    ringStep,
    snapAngle,
} from './arsenalRing';
import { ChapterFrame } from './ChapterFrame';
import { KatanaSilhouette } from './KatanaSilhouette';
import { findModule } from './sections';

interface ArsenalSectionProps {
    modules: readonly ModuleReleaseConfig[];
}

const RING_ITEMS = buildArsenalRing();
const RING_COUNT = RING_ITEMS.length;

/** Velocidade do giro automático contínuo (graus por segundo). */
const AUTO_SPIN_DEG_PER_SEC = 10;
/** Graus de giro por pixel arrastado. */
const DRAG_DEG_PER_PX = 0.32;
/** Duração do encaixe animado; casa com a transição em site.css. */
const SNAP_MS = 380;
/** Espera para anunciar a arma em foco, para o leitor de tela não narrar cada quadro. */
const ANNOUNCE_MS = 350;
const MIN_INERTIA = 0.015;
const MAX_VELOCITY = 1.6;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void): () => void {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
}

/** Movimento reduzido, ao vivo (liga e desliga sem recarregar). No servidor: falso. */
function useReducedMotion(): boolean {
    return useSyncExternalStore(
        subscribeReducedMotion,
        () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
        () => false
    );
}

interface RingControl {
    step: (direction: 1 | -1) => void;
    goTo: (index: number) => void;
}

/**
 * Arsenal: só armas, num anel 3D em CSS com giro automático contínuo.
 * Não prende a rolagem da página; pausa na arma animada, no hover ou no foco e permite
 * arrastar (com inércia), usar setas ou botões anterior/próxima.
 * Com o capítulo de armas selado, nenhum dado do catálogo é renderizado.
 */
export function ArsenalSection({ modules }: ArsenalSectionProps) {
    const weapons = findModule(modules, 'weapons-gear');
    const released = weapons?.released ?? false;

    if (!released) {
        return (
            <ChapterFrame id="arsenal">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <p className="arsenal-sealed">
                        <Lock
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                        />
                        Registro selado pelo Mestre
                    </p>
                </div>
            </ChapterFrame>
        );
    }

    return (
        <ChapterFrame
            id="arsenal"
            lede="Do bastão articulado às lâminas Nichirin. As regras completas estão no Sistema."
        >
            <ArsenalRing />
        </ChapterFrame>
    );
}

function ArsenalRing() {
    const reduced = useReducedMotion();
    const [active, setActive] = useState(0);
    const [announced, setAnnounced] = useState(0);

    const trackRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const ringRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
    const angleRef = useRef(0);
    const activeRef = useRef(0);
    const controlRef = useRef<RingControl | null>(null);

    useEffect(() => {
        const stage = stageRef.current;
        const ring = ringRef.current;
        if (!stage || !ring) return;

        let spinFrame = 0;
        let inertiaFrame = 0;
        let settleTimer = 0;
        let announceTimer = 0;
        let dragging = false;
        let hovered = false;
        let focused = false;
        let snapping = false;
        let pointerId = -1;
        let lastX = 0;
        let lastTime = 0;
        let velocity = 0;

        const announce = (index: number, immediate: boolean) => {
            window.clearTimeout(announceTimer);
            if (immediate) setAnnounced(index);
            else announceTimer = window.setTimeout(() => setAnnounced(index), ANNOUNCE_MS);
        };

        const apply = (angle: number, animate: boolean) => {
            angleRef.current = angle;
            window.clearTimeout(settleTimer);
            snapping = animate;
            stage.dataset.snapping = animate ? 'true' : 'false';
            if (animate) {
                settleTimer = window.setTimeout(() => {
                    snapping = false;
                    stage.dataset.snapping = 'false';
                }, SNAP_MS);
            }
            ring.style.setProperty('--ring-angle', `${-angle}deg`);
            itemRefs.current.forEach((item, index) => {
                item?.style.setProperty('--depth', itemDepth(index, angle, RING_COUNT).toFixed(3));
            });
            const index = activeIndexFor(angle, RING_COUNT);
            if (index !== activeRef.current) {
                activeRef.current = index;
                setActive(index);
                announce(index, reduced);
            }
        };

        const stopInertia = () => {
            window.cancelAnimationFrame(inertiaFrame);
            inertiaFrame = 0;
        };

        const settleToNearest = () => {
            const target = snapAngle(angleRef.current, RING_COUNT);
            apply(target, !reduced && Math.abs(target - angleRef.current) > 0.01);
        };

        const step = (direction: 1 | -1) => {
            stopInertia();
            const base = snapAngle(angleRef.current, RING_COUNT);
            const target = base + direction * ringStep(RING_COUNT);
            apply(target, !reduced);
        };
        const goTo = (index: number) => {
            stopInertia();
            const target = nearestAngleForIndex(index, angleRef.current, RING_COUNT);
            apply(target, !reduced);
        };
        controlRef.current = { step, goTo };

        // Movimento reduzido: sem giro automático nem inércia.
        if (reduced) {
            apply(snapAngle(angleRef.current, RING_COUNT), false);
            return () => {
                controlRef.current = null;
                window.clearTimeout(settleTimer);
                window.clearTimeout(announceTimer);
                stage.dataset.snapping = 'false';
            };
        }

        // Aplica posição inicial sem salto.
        apply(angleRef.current, false);

        // Giro automático contínuo (pausa em hover, foco, arrasto, inércia ou aba oculta).
        let prevTick = performance.now();
        const spinTick = (now: number) => {
            const elapsedSec = Math.min(0.064, Math.max(0, (now - prevTick) / 1000));
            prevTick = now;
            if (
                !dragging &&
                !inertiaFrame &&
                !snapping &&
                !hovered &&
                !focused &&
                !document.hidden &&
                !RING_ITEMS[activeRef.current]?.model
            ) {
                const angle = angleRef.current + AUTO_SPIN_DEG_PER_SEC * elapsedSec;
                const nextItem = RING_ITEMS[activeIndexFor(angle, RING_COUNT)];
                if (nextItem?.model) apply(snapAngle(angle, RING_COUNT), true);
                else apply(angle, false);
            }
            spinFrame = window.requestAnimationFrame(spinTick);
        };
        spinFrame = window.requestAnimationFrame(spinTick);

        const runInertia = () => {
            let previous = performance.now();
            const tick = (now: number) => {
                const elapsed = Math.min(64, now - previous);
                previous = now;
                const nextAngle = angleRef.current + velocity * elapsed;
                velocity = decayVelocity(velocity, elapsed);
                apply(nextAngle, false);
                if (Math.abs(velocity) < MIN_INERTIA) {
                    inertiaFrame = 0;
                    settleToNearest();
                    return;
                }
                inertiaFrame = window.requestAnimationFrame(tick);
            };
            inertiaFrame = window.requestAnimationFrame(tick);
        };

        const onPointerDown = (event: PointerEvent) => {
            if (event.button !== 0 || dragging) return;
            if (event.target instanceof Element && event.target.closest('.arsenal-model')) return;
            dragging = true;
            pointerId = event.pointerId;
            lastX = event.clientX;
            lastTime = event.timeStamp;
            velocity = 0;
            stopInertia();
            snapping = false;
            stage.dataset.dragging = 'true';
            stage.dataset.snapping = 'false';
            stage.setPointerCapture(event.pointerId);
        };

        const onPointerMove = (event: PointerEvent) => {
            if (!dragging || event.pointerId !== pointerId) return;
            const dx = event.clientX - lastX;
            const elapsed = Math.max(1, event.timeStamp - lastTime);
            lastX = event.clientX;
            lastTime = event.timeStamp;
            const delta = -dx * DRAG_DEG_PER_PX;
            const instant = Math.max(-MAX_VELOCITY, Math.min(MAX_VELOCITY, delta / elapsed));
            velocity = velocity * 0.6 + instant * 0.4;
            apply(angleRef.current + delta, false);
        };

        const onPointerEnd = (event: PointerEvent) => {
            if (!dragging || event.pointerId !== pointerId) return;
            dragging = false;
            stage.dataset.dragging = 'false';
            if (stage.hasPointerCapture(event.pointerId))
                stage.releasePointerCapture(event.pointerId);
            if (event.timeStamp - lastTime > 80) velocity = 0;
            if (event.type !== 'pointercancel' && Math.abs(velocity) >= MIN_INERTIA) runInertia();
            else settleToNearest();
        };

        const onPointerEnter = () => {
            hovered = true;
        };
        const onPointerLeave = () => {
            hovered = false;
        };
        const onFocusIn = () => {
            focused = true;
        };
        const onFocusOut = (event: FocusEvent) => {
            if (!stage.contains(event.relatedTarget as Node | null)) focused = false;
        };

        const viewport = stage.querySelector<HTMLElement>('.arsenal-ring-viewport') ?? stage;
        viewport.addEventListener('pointerdown', onPointerDown);
        stage.addEventListener('pointermove', onPointerMove);
        stage.addEventListener('pointerup', onPointerEnd);
        stage.addEventListener('pointercancel', onPointerEnd);
        stage.addEventListener('pointerenter', onPointerEnter);
        stage.addEventListener('pointerleave', onPointerLeave);
        stage.addEventListener('focusin', onFocusIn);
        stage.addEventListener('focusout', onFocusOut);

        return () => {
            controlRef.current = null;
            viewport.removeEventListener('pointerdown', onPointerDown);
            stage.removeEventListener('pointermove', onPointerMove);
            stage.removeEventListener('pointerup', onPointerEnd);
            stage.removeEventListener('pointercancel', onPointerEnd);
            stage.removeEventListener('pointerenter', onPointerEnter);
            stage.removeEventListener('pointerleave', onPointerLeave);
            stage.removeEventListener('focusin', onFocusIn);
            stage.removeEventListener('focusout', onFocusOut);
            window.cancelAnimationFrame(spinFrame);
            stopInertia();
            window.clearTimeout(settleTimer);
            window.clearTimeout(announceTimer);
            stage.dataset.dragging = 'false';
            stage.dataset.snapping = 'false';
        };
    }, [reduced]);

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'ArrowRight') {
            event.preventDefault();
            controlRef.current?.step(1);
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            controlRef.current?.step(-1);
        }
    };

    const current = RING_ITEMS[active] ?? RING_ITEMS[0];
    const spoken = RING_ITEMS[announced] ?? RING_ITEMS[0];
    if (!current || !spoken) return null;

    const trackStyle = { '--ring-count': RING_COUNT } as CSSProperties;
    const stageStyle = { '--blade': current.color } as CSSProperties;
    const ringStyle = {
        '--ring-factor': ringRadiusFactor(RING_COUNT).toFixed(4),
        '--ring-angle': `${-angleRef.current}deg`,
    } as CSSProperties;

    return (
        <div
            ref={trackRef}
            className="arsenal-track"
            data-motion={reduced ? 'reduced' : 'full'}
            style={trackStyle}
        >
            <div
                ref={stageRef}
                className="arsenal-stage"
                style={stageStyle}
                role="group"
                aria-roledescription="carrossel"
                aria-label="Anel de armas"
                tabIndex={0}
                onKeyDown={onKeyDown}
                data-snapping="false"
                data-dragging="false"
                data-mode={current.model ? 'model' : 'blade'}
            >
                <span
                    className="arsenal-corner arsenal-corner-tl"
                    aria-hidden="true"
                />
                <span
                    className="arsenal-corner arsenal-corner-tr"
                    aria-hidden="true"
                />
                <span
                    className="arsenal-corner arsenal-corner-bl"
                    aria-hidden="true"
                />
                <span
                    className="arsenal-corner arsenal-corner-br"
                    aria-hidden="true"
                />
                <div className="arsenal-ring-viewport">
                    <span
                        className="arsenal-beam"
                        aria-hidden="true"
                    />
                    <span
                        className="arsenal-spotlight"
                        aria-hidden="true"
                    />
                    <span
                        className="arsenal-pedestal"
                        aria-hidden="true"
                    />
                    <div
                        ref={ringRef}
                        className="arsenal-ring"
                        style={ringStyle}
                    >
                        <ul className="arsenal-ring-list">
                            {RING_ITEMS.map((item, index) => (
                                <li
                                    key={item.id}
                                    ref={(node) => {
                                        itemRefs.current[index] = node;
                                    }}
                                    className="arsenal-ring-item"
                                    data-active={index === active ? 'true' : 'false'}
                                    data-has-model={item.model ? 'true' : 'false'}
                                    aria-hidden={index === active ? undefined : 'true'}
                                    style={
                                        {
                                            '--i': index,
                                            '--depth': itemDepth(
                                                index,
                                                angleRef.current,
                                                RING_COUNT
                                            ).toFixed(3),
                                            '--item-color': item.color,
                                        } as CSSProperties
                                    }
                                >
                                    <span className="arsenal-ring-blade">
                                        {item.model && index === active ? null : item.src ? (
                                            <img
                                                className={
                                                    item.model ? 'arsenal-model-poster' : undefined
                                                }
                                                src={item.src}
                                                alt=""
                                                loading="lazy"
                                                draggable={false}
                                            />
                                        ) : (
                                            <KatanaSilhouette
                                                color={item.color}
                                                steel={item.slug ? 'dark' : 'bone'}
                                            />
                                        )}
                                    </span>
                                    <span className="sr-only">{item.name}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    {current.model && current.src && (
                        <ArsenalModel
                            key={current.id}
                            url={current.model}
                            poster={current.src}
                            reduced={reduced}
                            hasPact={current.id === 'bastao-triplo-mecanico'}
                        />
                    )}
                </div>

                <button
                    type="button"
                    className="arsenal-control arsenal-control-prev"
                    aria-label="Arma anterior"
                    onClick={() => controlRef.current?.step(-1)}
                >
                    <ChevronLeft
                        className="size-5"
                        aria-hidden="true"
                    />
                </button>
                <button
                    type="button"
                    className="arsenal-control arsenal-control-next"
                    aria-label="Próxima arma"
                    onClick={() => controlRef.current?.step(1)}
                >
                    <ChevronRight
                        className="size-5"
                        aria-hidden="true"
                    />
                </button>

                <div className="arsenal-panel">
                    <div className="arsenal-panel-meta">
                        <p
                            className="arsenal-counter"
                            aria-hidden="true"
                        >
                            {formatRingCounter(active, RING_COUNT)}
                        </p>
                        <p className="arsenal-panel-name">{current.name}</p>
                        <p
                            className="arsenal-hint"
                            id="arsenal-weapon-hint"
                        >
                            {current.model
                                ? 'Arraste a arma para orbitar · setas laterais para trocar de arma'
                                : reduced
                                  ? 'Use as setas ← → do teclado.'
                                  : 'Arraste para girar · passe o mouse para pausar'}
                        </p>
                    </div>

                    <div
                        className="arsenal-rail"
                        role="tablist"
                        aria-label="Selecionar arma"
                    >
                        {RING_ITEMS.map((item, index) => {
                            const isCurrent = index === active;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isCurrent}
                                    aria-label={item.name}
                                    title={item.name}
                                    data-current={isCurrent ? 'true' : 'false'}
                                    data-kind={item.model ? '3d' : 'blade'}
                                    className="arsenal-rail-item"
                                    style={{ '--item-color': item.color } as CSSProperties}
                                    onClick={() => controlRef.current?.goTo(index)}
                                >
                                    <span className="arsenal-rail-idx">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    {item.src ? (
                                        <img
                                            src={item.src}
                                            alt=""
                                            loading="lazy"
                                            draggable={false}
                                            className="arsenal-rail-thumb"
                                        />
                                    ) : (
                                        <span
                                            className="arsenal-rail-swatch"
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <p
                    className="sr-only"
                    aria-live="polite"
                    aria-atomic="true"
                >
                    {`Arma em foco: ${spoken.name}`}
                </p>
            </div>
        </div>
    );
}
