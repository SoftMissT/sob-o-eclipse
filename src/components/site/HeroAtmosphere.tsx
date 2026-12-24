import { useEffect, useRef, type CSSProperties } from 'react';
import './hero.css';

/** Camadas renderizadas no Blender (assets/hero/build_hero_layers.py), servidas de public/hero/. */
export const HERO_LAYERS = {
    corona: 'hero/corona.png',
    rainFar: 'hero/rain-far.png',
    rainNear: 'hero/rain-near.png',
    mist: 'hero/mist.png',
    embers: 'hero/embers.png',
} as const;

export const HERO_PAINTING = 'eclipse-night.webp';

/** Atributo lido pelo CSS para pausar os laços quando a capa sai da tela. */
export const HERO_LIVE_ATTR = 'data-live';

type ObserverCtor = new (
    callback: (entries: Array<Pick<IntersectionObserverEntry, 'isIntersecting'>>) => void,
    options?: IntersectionObserverInit
) => Pick<IntersectionObserver, 'observe' | 'disconnect'>;

/**
 * Marca o elemento como vivo (laços rodando) só enquanto ele cruza a viewport.
 * Sem IntersectionObserver, os laços ficam ligados. Devolve a limpeza.
 */
export function watchHeroVisibility(
    target: Pick<Element, 'setAttribute'>,
    Observer: ObserverCtor | undefined
): () => void {
    target.setAttribute(HERO_LIVE_ATTR, 'true');
    if (!Observer) return () => {};
    const observer = new Observer(
        (entries) => {
            const entry = entries[entries.length - 1];
            if (entry) target.setAttribute(HERO_LIVE_ATTR, entry.isIntersecting ? 'true' : 'false');
        },
        { rootMargin: '64px 0px' }
    );
    observer.observe(target as Element);
    return () => observer.disconnect();
}

/**
 * Pintura da capa e atmosfera registrada sobre ela.
 *
 * `.hero-stage` reproduz a geometria de `object-fit: cover` + `object-position: 62% 30%`
 * da pintura 3:2; tudo o que vive dentro dele (coroa, névoa) fica preso a pixels da
 * pintura. Chuva e brasas são camadas de tela, em profundidades diferentes.
 */
export function HeroAtmosphere({ base }: { base: string }) {
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        return watchHeroVisibility(
            root,
            typeof IntersectionObserver === 'undefined' ? undefined : IntersectionObserver
        );
    }, []);

    const layerVars = {
        '--hero-rain-far': `url("${base}${HERO_LAYERS.rainFar}")`,
        '--hero-rain-near': `url("${base}${HERO_LAYERS.rainNear}")`,
        '--hero-mist': `url("${base}${HERO_LAYERS.mist}")`,
        '--hero-embers': `url("${base}${HERO_LAYERS.embers}")`,
    } as CSSProperties;

    return (
        <div
            ref={rootRef}
            className="hero-atmo"
            style={layerVars}
            aria-hidden="true"
        >
            <div className="hero-stage">
                <img
                    src={`${base}${HERO_PAINTING}`}
                    alt=""
                    className="hero-stage-art"
                    decoding="async"
                    fetchPriority="high"
                />
                <div className="hero-mist-band">
                    <div className="hero-mist hero-loop" />
                </div>
                <div className="hero-corona-anchor">
                    <div className="hero-corona-scroll">
                        <img
                            src={`${base}${HERO_LAYERS.corona}`}
                            alt=""
                            className="hero-corona hero-loop"
                            decoding="async"
                        />
                    </div>
                    <img
                        src={`${base}${HERO_LAYERS.corona}`}
                        alt=""
                        className="hero-corona-flare"
                        decoding="async"
                    />
                </div>
            </div>
            <div className="hero-depth hero-depth-far">
                <div className="hero-rain hero-rain-far hero-loop" />
            </div>
            <div className="hero-depth hero-depth-embers">
                <div className="hero-embers-sway hero-loop">
                    <div className="hero-embers hero-loop" />
                </div>
            </div>
            <div className="hero-depth hero-depth-near">
                <div className="hero-rain hero-rain-near hero-loop" />
            </div>
        </div>
    );
}
