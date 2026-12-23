import { useEffect, useRef, useState } from 'react';
import type { StageThemeTone } from '../../../data/gmStudio';

interface StageBanner3DProps {
    src: string;
    tone: StageThemeTone;
}

const TONE_RGB: Record<StageThemeTone, [number, number, number]> = {
    crimson: [0.83, 0.07, 0.23],
    cobalt: [0.23, 0.51, 0.96],
    gold: [0.78, 0.61, 0.3],
    jade: [0.06, 0.72, 0.5],
};

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform sampler2D uTexture;
  uniform vec2 uPointer;
  uniform float uTime;
  uniform vec3 uTint;
  uniform float uImageAspect;
  uniform float uCanvasAspect;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  vec2 coverUv(vec2 uv, float imgAspect, float cvsAspect) {
    vec2 s = vec2(1.0);
    if (cvsAspect > imgAspect) {
      s.y = imgAspect / cvsAspect;
    } else {
      s.x = cvsAspect / imgAspect;
    }
    return (uv - 0.5) * s + 0.5;
  }

  void main() {
    vec2 baseUv = coverUv(vUv, uImageAspect, uCanvasAspect);
    // Zoom sutil (6%) para evitar bordas durante o deslocamento 2.5D
    vec2 zoomedUv = (baseUv - 0.5) * 0.94 + 0.5;

    // Estima profundidade a partir da luminância local para efeito 2.5D orgânico
    vec3 probe = texture2D(uTexture, zoomedUv).rgb;
    float depth = dot(probe, vec3(0.299, 0.587, 0.114));
    vec2 parallax = uPointer * (0.018 + depth * 0.022);
    vec2 displacedUv = clamp(zoomedUv + parallax, 0.002, 0.998);

    // Leve aberração cromática cinematográfica proporcional ao deslocamento
    float r = texture2D(uTexture, clamp(displacedUv + uPointer * 0.003, 0.002, 0.998)).r;
    float g = texture2D(uTexture, displacedUv).g;
    float b = texture2D(uTexture, clamp(displacedUv - uPointer * 0.003, 0.002, 0.998)).b;
    vec3 col = vec3(r, g, b);

    // Névoa atmosférica animada na cor do personagem/cena
    float mist = noise(vUv * vec2(3.5, 2.2) + vec2(uTime * 0.08, -uTime * 0.05));
    float rim = smoothstep(0.15, 0.95, vUv.x) * (0.22 + mist * 0.22);
    col = mix(col, col + uTint * 0.42, rim * 0.65);

    // Vinheta editorial para legibilidade do texto à esquerda e à direita
    float leftFade = smoothstep(0.0, 0.48, vUv.x);
    float rightFade = smoothstep(1.0, 0.72, vUv.x);
    float alpha = (0.14 + leftFade * 0.34) * (0.45 + rightFade * 0.55);

    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Camada 2.5D em Three.js (WebGL2) para os banners 16:9 do Estúdio.
 * Faz fallback automático para <img> estático no SSR, em movimento reduzido
 * ou em dispositivos sem WebGL2.
 */
export function StageBanner3D({ src, tone }: StageBanner3DProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [webglReady, setWebglReady] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const coarse = window.matchMedia('(pointer: coarse)').matches;
        if (reduced || coarse) {
            setWebglReady(false);
            return;
        }

        const container = containerRef.current;
        if (!container) return;

        let disposed = false;
        let rafId = 0;
        let cleanup: (() => void) | null = null;

        void (async () => {
            try {
                const THREE = await import('three');
                if (disposed || !container) return;

                const renderer = new THREE.WebGLRenderer({
                    alpha: true,
                    antialias: false,
                    powerPreference: 'low-power',
                });
                renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
                renderer.setSize(container.clientWidth || 960, container.clientHeight || 420);
                renderer.domElement.className = 'estudio-stage-canvas';
                renderer.domElement.setAttribute('aria-hidden', 'true');
                container.appendChild(renderer.domElement);

                const scene = new THREE.Scene();
                const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

                const pointerTarget = new THREE.Vector2(0, 0);
                const pointerCurrent = new THREE.Vector2(0, 0);

                const loader = new THREE.TextureLoader();
                const texture = await loader.loadAsync(src);
                if (disposed) {
                    texture.dispose();
                    renderer.dispose();
                    return;
                }
                texture.minFilter = THREE.LinearFilter;
                texture.magFilter = THREE.LinearFilter;

                const img = texture.image as { width?: number; height?: number } | undefined;
                const imgAspect = img?.width && img?.height ? img.width / img.height : 16 / 9;

                const uniforms = {
                    uTexture: { value: texture },
                    uPointer: { value: pointerCurrent },
                    uTime: { value: 0 },
                    uTint: { value: new THREE.Vector3(...TONE_RGB[tone]) },
                    uImageAspect: { value: imgAspect },
                    uCanvasAspect: {
                        value:
                            (container.clientWidth || 960) /
                            Math.max(1, container.clientHeight || 420),
                    },
                };

                const geometry = new THREE.PlaneGeometry(2, 2);
                const material = new THREE.ShaderMaterial({
                    vertexShader: VERTEX_SHADER,
                    fragmentShader: FRAGMENT_SHADER,
                    uniforms,
                    transparent: true,
                    depthTest: false,
                    depthWrite: false,
                });

                const mesh = new THREE.Mesh(geometry, material);
                scene.add(mesh);

                const onPointerMove = (e: PointerEvent) => {
                    const rect = container.getBoundingClientRect();
                    if (rect.width <= 0 || rect.height <= 0) return;
                    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
                    pointerTarget.set(Math.max(-1, Math.min(1, nx)), Math.max(-1, Math.min(1, ny)));
                };

                const onPointerLeave = () => {
                    pointerTarget.set(0, 0);
                };

                const ro = new ResizeObserver(() => {
                    const w = Math.max(1, container.clientWidth);
                    const h = Math.max(1, container.clientHeight);
                    renderer.setSize(w, h);
                    uniforms.uCanvasAspect.value = w / h;
                });
                ro.observe(container);

                const parent = container.parentElement ?? container;
                parent.addEventListener('pointermove', onPointerMove, { passive: true });
                parent.addEventListener('pointerleave', onPointerLeave, { passive: true });

                setWebglReady(true);

                const clock = new THREE.Clock();
                const animate = () => {
                    if (disposed) return;
                    rafId = window.requestAnimationFrame(animate);
                    if (document.hidden) return;
                    const dt = Math.min(clock.getDelta(), 0.05);
                    uniforms.uTime.value += dt;
                    pointerCurrent.lerp(pointerTarget, 0.08);
                    renderer.render(scene, camera);
                };
                rafId = window.requestAnimationFrame(animate);

                cleanup = () => {
                    window.cancelAnimationFrame(rafId);
                    ro.disconnect();
                    parent.removeEventListener('pointermove', onPointerMove);
                    parent.removeEventListener('pointerleave', onPointerLeave);
                    geometry.dispose();
                    material.dispose();
                    texture.dispose();
                    renderer.dispose();
                    renderer.domElement.remove();
                };
            } catch {
                setWebglReady(false);
            }
        })();

        return () => {
            disposed = true;
            cleanup?.();
        };
    }, [src, tone]);

    return (
        <div
            ref={containerRef}
            className="estudio-stage-banner-wrap"
            aria-hidden="true"
        >
            <img
                src={src}
                alt=""
                className={`estudio-stage-banner ${webglReady ? 'is-webgl-active' : ''}`}
                loading="lazy"
                decoding="async"
            />
        </div>
    );
}
