import { useEffect, useRef } from 'react';
import { isHardwareAccelerated } from '../../utils/hardwareAccel';
import {
    createEclipseScene,
    decideSceneMode,
    decideSceneRender,
    particleCountFor,
    pixelRatioFor,
    STATIC_MAX_WIDTH,
    type EclipseSceneHandle,
    type SceneMode,
    type SceneRender,
} from './eclipseScene';
import type { SiteSectionId } from './sections';

interface LivingBackgroundProps {
    /** Seção ativa (scroll-spy) ou `sistema`: muda cor e intensidade da cena. */
    chapter: SiteSectionId;
}

/**
 * Fundo vivo fixo atrás de todo o conteúdo. O contêiner já traz o gradiente
 * estático (CSS, com silhueta de montanhas); three entra por import() e desenha
 * num canvas criado aqui. No desktop com movimento liberado a cena anima; no
 * celular, no toque e com movimento reduzido ela desenha um quadro estático,
 * sem loop (e com metade dos prédios no celular). Sem WebGL2, só o gradiente.
 */
export function LivingBackground({ chapter }: LivingBackgroundProps) {
    const hostRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<EclipseSceneHandle | null>(null);
    const chapterRef = useRef<SiteSectionId>(chapter);

    // Capítulo: atributo no <body> (CSS do modo estático) e alvo da cena.
    useEffect(() => {
        chapterRef.current = chapter;
        document.body.dataset.chapter = chapter;
        sceneRef.current?.setChapter(chapter);
    }, [chapter]);

    useEffect(
        () => () => {
            delete document.body.dataset.chapter;
        },
        []
    );

    useEffect(() => {
        const host = hostRef.current;
        if (!host) return;

        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const coarse = window.matchMedia('(pointer: coarse)');
        let canvas: HTMLCanvasElement | null = null;
        let webgl = true;
        let disposed = false;
        let visible = !document.hidden;
        let onScreen = true;
        let render: SceneRender = 'none';
        // Classe de orçamento da cena atual; trocar de classe recria a cena.
        let sceneMobile: boolean | null = null;
        // Cada pedido de cena ganha um número; um pedido vencido descarta o resultado.
        let request = 0;

        const isMobile = () => coarse.matches || window.innerWidth < STATIC_MAX_WIDTH;
        const pixelRatio = () => pixelRatioFor(window.devicePixelRatio, isMobile());

        function setMode(mode: SceneMode) {
            host!.dataset.mode = mode;
        }

        function syncLoop() {
            const scene = sceneRef.current;
            if (!scene) return;
            if (render === 'still') scene.renderStill();
            else if (visible && onScreen) scene.start();
            else scene.stop();
        }

        function teardown() {
            request += 1;
            canvas?.removeEventListener('webglcontextlost', onContextLost);
            canvas?.removeEventListener('webglcontextrestored', onContextRestored);
            sceneRef.current?.dispose();
            sceneRef.current = null;
            sceneMobile = null;
            canvas?.remove();
            canvas = null;
        }

        async function ensureScene() {
            const mobile = isMobile();
            // Cena pronta ou pendente com outro orçamento: descarta e recria.
            if ((sceneRef.current || canvas) && sceneMobile !== mobile) teardown();
            if (sceneRef.current || canvas) return;
            const ticket = ++request;
            sceneMobile = mobile;
            const next = document.createElement('canvas');
            next.className = 'site-living-canvas';
            next.setAttribute('aria-hidden', 'true');
            canvas = next;
            const scene = await createEclipseScene(next, {
                width: window.innerWidth,
                height: window.innerHeight,
                pixelRatio: pixelRatio(),
                particleCount: particleCountFor(window.innerWidth),
                chapter: chapterRef.current,
                mobile,
            });
            if (disposed || ticket !== request) {
                scene?.dispose();
                if (canvas === next) canvas = null;
                return;
            }
            if (!scene) {
                webgl = false;
                canvas = null;
                sceneMobile = null;
                evaluate();
                return;
            }
            sceneRef.current = scene;
            next.addEventListener('webglcontextlost', onContextLost);
            next.addEventListener('webglcontextrestored', onContextRestored);
            host!.appendChild(next);
            host!.dataset.renderer = 'webgl';
            syncLoop();
        }

        function evaluate() {
            if (disposed) return;
            const hardwareAccelerated = isHardwareAccelerated();
            const mode = decideSceneMode({
                reducedMotion: motion.matches,
                coarsePointer: coarse.matches,
                width: window.innerWidth,
                webgl,
                hardwareAccelerated,
            });
            setMode(mode);
            render = decideSceneRender({
                reducedMotion: motion.matches,
                coarsePointer: coarse.matches,
                width: window.innerWidth,
                webgl,
                hardwareAccelerated,
            });
            if (render === 'none') {
                teardown();
                delete host!.dataset.renderer;
                return;
            }
            if (sceneRef.current && sceneMobile === isMobile()) syncLoop();
            else void ensureScene();
        }

        // Contexto perdido: volta ao gradiente; o three restaura sozinho e o loop volta.
        function onContextLost(event: Event) {
            event.preventDefault();
            sceneRef.current?.stop();
            delete host!.dataset.renderer;
        }

        function onContextRestored() {
            host!.dataset.renderer = 'webgl';
            syncLoop();
        }

        function onVisibility() {
            visible = !document.hidden;
            syncLoop();
        }

        const resizeObserver = new ResizeObserver(() => {
            evaluate();
            sceneRef.current?.resize(window.innerWidth, window.innerHeight, pixelRatio());
        });
        resizeObserver.observe(host);

        const intersection = new IntersectionObserver((entries) => {
            onScreen = entries[entries.length - 1]?.isIntersecting ?? true;
            syncLoop();
        });
        intersection.observe(host);

        document.addEventListener('visibilitychange', onVisibility);
        motion.addEventListener('change', evaluate);
        coarse.addEventListener('change', evaluate);
        evaluate();

        return () => {
            disposed = true;
            teardown();
            resizeObserver.disconnect();
            intersection.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
            motion.removeEventListener('change', evaluate);
            coarse.removeEventListener('change', evaluate);
        };
    }, []);

    return (
        <div
            ref={hostRef}
            className="site-living"
            data-mode="static"
            aria-hidden="true"
        />
    );
}
