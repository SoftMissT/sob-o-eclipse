import type * as Three from 'three';
import type { SiteSectionId } from './sections';
import {
    BEACON_COLOR,
    BEAM_COLOR,
    BUILDING_COLORS,
    FOG_BANDS,
    FOG_COLOR,
    LANDSCAPE_FLOOR,
    LANDSCAPE_SPAN,
    landscapeBudgetFor,
    layoutSkyline,
    RIDGE_LAYERS,
    RIDGE_POINTS,
    ridgeProfile,
    ridgeSlopes,
    RIM_COLOR,
    SKYLINE_PARALLAX,
    STREET_GLOW,
    STREET_GLOW_COLOR,
    WINDOW_WARM,
    WINDOW_WHITE,
    type FogBand,
} from './landscape';

/*
 * Fundo vivo: poeira, cinzas e brasas subindo devagar diante de um halo de
 * eclipse, sobre uma paisagem noturna (três cristas com névoa e uma skyline de
 * apartamentos com janelas acesas; geração pura em `landscape.ts`). As funções
 * puras ficam no topo (testadas sem WebGL); three só entra por import() dentro
 * de `createEclipseScene`, em chunk separado.
 */

/** Preto quente do fundo (nunca #000). */
export const SCENE_INK = '#08060a';
/** Carmim vivo da coroa e das brasas. */
export const SCENE_CRIMSON = '#d3123a';
/** Carmim fundo do campo e da borda da coroa. */
export const SCENE_CRIMSON_DEEP = '#6e0a1f';

/** Quanto o capítulo ativo acende cada parte da cena (0 a 1, campo até 1). */
export interface SceneProfile {
    /** Brilho da coroa do eclipse. */
    halo: number;
    /** Campo carmim que cobre a tela inteira. */
    field: number;
    /** Opacidade da poeira e das cinzas. */
    dust: number;
    /** Opacidade das brasas. */
    ember: number;
    /** Cristas de montanha: quanto saem do preto e força do fio carmim. */
    mountains: number;
    /** Skyline: brilho e proporção de janelas acesas. */
    skyline: number;
    /** Névoa entre as camadas e na linha da rua. */
    fog: number;
    /** Feixe cônico vertical ao centro (só no Arsenal). */
    beam: number;
}

const DEFAULT_PROFILE: SceneProfile = {
    halo: 0.75,
    field: 0.18,
    dust: 0.7,
    ember: 0.8,
    mountains: 0.7,
    skyline: 0.6,
    fog: 0.6,
    beam: 0,
};

/**
 * Perfil por seção (não por tema): Arsenal mostra a cidade e as cordilheiras
 * atrás das armas, com campo e halo baixos (carmim só como brilho) e o feixe ao
 * centro; Dossiê e Sistema quase apagam o fundo; no Mundo a cidade fica mais acesa.
 */
export const CHAPTER_PROFILES: Readonly<Record<SiteSectionId, SceneProfile>> = {
    topo: {
        halo: 0.9,
        field: 0.22,
        dust: 0.75,
        ember: 0.85,
        mountains: 0.85,
        skyline: 0.7,
        fog: 0.7,
        beam: 0,
    },
    dossie: {
        halo: 0.18,
        field: 0.04,
        dust: 0.25,
        ember: 0.2,
        mountains: 0.14,
        skyline: 0.1,
        fog: 0.15,
        beam: 0,
    },
    arsenal: {
        halo: 0.3,
        field: 0.08,
        dust: 0.5,
        ember: 0.8,
        mountains: 0.95,
        skyline: 0.9,
        fog: 0.8,
        beam: 1,
    },
    mundo: {
        halo: 0.3,
        field: 0.08,
        dust: 0.35,
        ember: 0.3,
        mountains: 0.8,
        skyline: 1,
        fog: 0.7,
        beam: 0,
    },
    missoes: DEFAULT_PROFILE,
    sessoes: {
        halo: 0.3,
        field: 0.08,
        dust: 0.35,
        ember: 0.3,
        mountains: 0.55,
        skyline: 0.5,
        fog: 0.5,
        beam: 0,
    },
    fichas: {
        halo: 0.4,
        field: 0.08,
        dust: 0.4,
        ember: 0.35,
        mountains: 0.25,
        skyline: 0.2,
        fog: 0.25,
        beam: 0,
    },
    sistema: {
        halo: 0.45,
        field: 0.08,
        dust: 0.45,
        ember: 0.4,
        mountains: 0.15,
        skyline: 0.12,
        fog: 0.15,
        beam: 0,
    },
};

export function sceneProfileFor(chapter: string | null | undefined): SceneProfile {
    return (chapter && CHAPTER_PROFILES[chapter as SiteSectionId]) || DEFAULT_PROFILE;
}

/** Abaixo desta largura (px) o fundo é estático, como no toque. */
export const STATIC_MAX_WIDTH = 768;

export interface SceneEnvironment {
    reducedMotion: boolean;
    coarsePointer: boolean;
    width: number;
    /** Falso depois que o WebGL2 falhou nesta página. */
    webgl: boolean;
    /** Falso quando aceleração de hardware está desativada (SwiftShader/software). */
    hardwareAccelerated?: boolean;
}

export type SceneMode = 'static' | 'animated';

/** Celular, toque, movimento reduzido, sem GPU ou sem WebGL2: só o gradiente CSS, sem loop. */
export function decideSceneMode(env: SceneEnvironment): SceneMode {
    if (!env.webgl || env.hardwareAccelerated === false || env.reducedMotion || env.coarsePointer)
        return 'static';
    return env.width < STATIC_MAX_WIDTH ? 'static' : 'animated';
}

/**
 * Como desenhar: `none` (sem WebGL2 ou sem GPU, só o gradiente CSS), `still` (celular,
 * toque ou movimento reduzido: um quadro WebGL estático, sem loop) ou
 * `animated` (desktop com loop).
 */
export type SceneRender = 'none' | 'still' | 'animated';

export function decideSceneRender(env: SceneEnvironment): SceneRender {
    if (!env.webgl || env.hardwareAccelerated === false) return 'none';
    return decideSceneMode(env) === 'animated' ? 'animated' : 'still';
}

/** Teto de densidade de pixels: 2 no desktop, 1,5 no celular. */
export function pixelRatioFor(devicePixelRatio: number, mobile: boolean): number {
    const dpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
    return Math.min(dpr, mobile ? 1.5 : 2);
}

/** ~1500 partículas no desktop; menos em janelas estreitas. */
export function particleCountFor(width: number): number {
    if (width >= 1280) return 1500;
    if (width >= 1024) return 1200;
    return 900;
}

/** Posição na página de 0 (topo) a 1 (fim). */
export function scrollProgress(
    scrollY: number,
    scrollHeight: number,
    viewportHeight: number
): number {
    const range = scrollHeight - viewportHeight;
    if (!(range > 0)) return 0;
    return Math.min(1, Math.max(0, scrollY / range));
}

/**
 * Centro do halo em coordenadas de tela (0 a 1, y para cima): no topo coincide
 * com o eclipse da arte da capa (~77% x 24%); desce e vai para a esquerda
 * conforme a página rola; o ponteiro empurra um pouco.
 */
export function haloPlacement(
    progress: number,
    pointerX: number,
    pointerY: number
): [number, number] {
    const p = Math.min(1, Math.max(0, progress));
    return [0.77 - 0.12 * p + pointerX * 0.025, 0.76 - 0.36 * p + pointerY * 0.025];
}

/** Intensidade do halo: perfil do capítulo, um pouco mais fraco no fim da página. */
export function haloIntensity(profile: SceneProfile, progress: number): number {
    const p = Math.min(1, Math.max(0, progress));
    return profile.halo * (1 - 0.3 * p);
}

/** Aproxima `current` de `target` com meia-vida independente da taxa de quadros. */
export function approach(current: number, target: number, rate: number, dt: number): number {
    return current + (target - current) * (1 - Math.exp(-rate * dt));
}

/**
 * Deslocamento de uma camada da paisagem (unidades da cena): o ponteiro empurra
 * para o lado oposto e a rolagem afunda a camada; as próximas se mexem mais.
 */
export function layerOffset(
    parallax: { x: number; y: number },
    pointerX: number,
    pointerY: number,
    progress: number
): [number, number] {
    const p = Math.min(1, Math.max(0, progress));
    return [-pointerX * parallax.x, -pointerY * parallax.x * 0.5 - p * parallax.y];
}

export interface EclipseSceneOptions {
    width: number;
    height: number;
    pixelRatio: number;
    particleCount: number;
    chapter: string | null;
    /** Celular ou toque: metade dos prédios e das janelas. */
    mobile?: boolean;
}

export interface EclipseSceneHandle {
    start(): void;
    stop(): void;
    /**
     * Para o loop e desenha um quadro estático com o perfil do capítulo já
     * assentado. Enquanto estático, `resize` e `setChapter` redesenham sozinhos.
     */
    renderStill(): void;
    resize(width: number, height: number, pixelRatio: number): void;
    setChapter(chapter: string | null): void;
    /** Idempotente: pode ser chamado mais de uma vez (StrictMode). */
    dispose(): void;
}

const backdropVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Campo carmim + disco escuro do eclipse com coroa, num único quadro de tela cheia.
const backdropFragment = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uCrimson;
  uniform vec3 uDeep;
  uniform vec2 uHalo;
  uniform float uAspect;
  uniform float uRadius;
  uniform float uHaloIntensity;
  uniform float uField;
  uniform float uTime;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec2 d = vUv - uHalo;
    d.x *= uAspect;
    float r = length(d);
    float angle = atan(d.y, d.x);

    // Campo: carmim fundo que cresce de baixo e em volta do halo.
    float fieldShape = 0.55 * smoothstep(1.25, 0.0, r) + 0.45 * smoothstep(1.1, -0.2, vUv.y);
    vec3 color = mix(uInk, uDeep, clamp(uField * fieldShape, 0.0, 1.0));

    // Coroa: anel com raios lentos, de carmim vivo a carmim fundo.
    float rays = 0.82 + 0.18 * sin(angle * 9.0 + uTime * 0.25) * sin(angle * 4.0 - uTime * 0.17);
    float pulse = 0.92 + 0.08 * sin(uTime * 0.6);
    // t * t em vez de pow(): pow com base negativa é indefinido (NaN no ANGLE).
    float t = (r - uRadius) / (uRadius * 0.16);
    float ring = exp(-t * t);
    float glow = exp(-max(r - uRadius, 0.0) / (uRadius * 0.9));
    float corona = (ring * 0.9 + glow * 0.55 * rays) * pulse * uHaloIntensity;
    color += uCrimson * corona * 0.9 + uDeep * glow * uHaloIntensity * 0.6;

    // Disco escuro por cima, com borda macia.
    float disk = smoothstep(uRadius, uRadius * 0.965, r);
    color = mix(color, uInk * 0.85, disk);

    // Grão leve (também evita faixas no gradiente).
    color += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.018;
    gl_FragColor = vec4(color, 1.0);
  }
`;

// Posições calculadas no shader: nenhuma escrita de buffer por quadro.
const particleVertex = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uRise;
  uniform float uScroll;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uAspect;
  uniform float uTanHalf;
  uniform float uCameraZ;
  uniform float uPixelRatio;
  uniform float uDust;
  uniform float uEmber;
  varying float vAlpha;
  varying float vEmber;
  varying float vFlicker;

  void main() {
    float ember = step(0.82, aSeed.w);
    float z = position.z;
    float depth = uCameraZ - z;
    float halfH = uTanHalf * depth;
    float halfW = halfH * uAspect;
    float near = clamp(1.0 - depth / 22.0, 0.0, 1.0);

    // Subida lenta; brasas sobem mais rápido. A rolagem empurra mais os próximos.
    float speed = (0.018 + aSeed.x * 0.03) * (1.0 + ember * 0.8);
    float y = fract(position.y + uTime * speed * uRise + uScroll * (0.15 + near * 0.6));
    vec3 p;
    p.y = (y * 2.0 - 1.0) * halfH * 1.1;
    p.x = position.x * halfW * 1.1 + sin(uTime * (0.2 + aSeed.y * 0.3) + aSeed.z * 6.2831) * 0.35;
    p.z = z;

    // Paralaxe do ponteiro: mais forte perto da câmera.
    p.xy += uPointer * (0.15 + near * 0.9) * uPointerActive;

    // Brasas perto do cursor são puxadas de leve.
    vec2 target = uPointer * vec2(halfW, halfH);
    vec2 toPointer = target - p.xy;
    float reach = halfH * 0.35;
    float pull = ember * uPointerActive * smoothstep(reach, 0.0, length(toPointer)) * 0.35;
    p.xy += toPointer * pull;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float size = mix(1.2, 2.6, aSeed.y) * (1.0 + ember * 0.9);
    // Brasa mais próxima fica em ~11 px CSS; a poeira do fundo, em 1 px.
    gl_PointSize = min(size * uPixelRatio * (9.0 / -mv.z), 12.0 * uPixelRatio);

    float edge = smoothstep(0.0, 0.08, y) * smoothstep(1.0, 0.85, y);
    vAlpha = edge * mix(uDust, uEmber, ember) * mix(0.35, 1.0, near);
    vEmber = ember;
    vFlicker = 0.6 + 0.4 * sin(uTime * (1.5 + aSeed.z * 4.0) + aSeed.w * 40.0);
  }
`;

const particleFragment = /* glsl */ `
  uniform vec3 uAsh;
  uniform vec3 uCrimson;
  uniform vec3 uGlow;
  varying float vAlpha;
  varying float vEmber;
  varying float vFlicker;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.0, d);
    vec3 ember = mix(uCrimson, uGlow, smoothstep(0.25, 0.0, d));
    vec3 color = mix(uAsh, ember, vEmber);
    float flicker = mix(0.85 + 0.15 * vFlicker, vFlicker, vEmber);
    gl_FragColor = vec4(color, soft * vAlpha * flicker);
  }
`;

// Paisagem: tudo em unidades da cena (y de -1 a 1, x na mesma escala), levado
// direto ao clip space dividindo x pelo aspecto. A câmera não entra.
const ridgeVertex = /* glsl */ `
  attribute float aTop;
  attribute float aSlope;
  uniform float uAspect;
  uniform vec2 uOffset;
  varying float vDepth;
  varying float vSlope;
  varying float vX;

  void main() {
    vec2 p = position.xy + uOffset;
    vDepth = aTop - position.y;
    vSlope = aSlope;
    vX = p.x;
    gl_Position = vec4(p.x / uAspect, p.y, 0.0, 1.0);
  }
`;

const ridgeFragment = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uColor;
  uniform vec3 uRim;
  uniform float uLevel;
  uniform float uRimWidth;
  uniform vec2 uHalo;
  uniform float uHaloIntensity;
  varying float vDepth;
  varying float vSlope;
  varying float vX;

  void main() {
    float depth = max(vDepth, 0.0);
    vec3 color = mix(uInk, uColor, 0.35 + 0.65 * uLevel);
    // Névoa de altitude: o alto da crista fica um pouco mais claro.
    color += uColor * 0.7 * exp(-depth / 0.1) * uLevel;
    // Fio carmim: mais forte nas encostas voltadas para o eclipse e perto dele.
    float side = uHalo.x >= vX ? 1.0 : -1.0;
    float facing = clamp(0.5 - 0.75 * side * vSlope, 0.15, 1.0);
    float near = exp(-abs(vX - uHalo.x) * 0.9);
    float rim = exp(-depth / uRimWidth) * facing * (0.5 + 0.5 * near);
    color += uRim * rim * uLevel * (0.8 + 1.0 * uHaloIntensity);
    gl_FragColor = vec4(color, 1.0);
  }
`;

// Prédios: caixa unitária instanciada, vista de frente (silhueta). A
// skyline se repete a cada uPeriod; o centro de cada instância é que dá a volta.
const buildingVertex = /* glsl */ `
  uniform float uAspect;
  uniform vec2 uOffset;
  uniform float uPeriod;
  varying float vTopDist;
  varying float vStreet;

  void main() {
    vec2 center = vec2(instanceMatrix[3][0], instanceMatrix[3][1]);
    vec2 local = (instanceMatrix * vec4(position, 1.0)).xy - center;
    center.x = mod(center.x + uOffset.x + uPeriod * 0.5, uPeriod) - uPeriod * 0.5;
    vec2 p = center + local;
    vTopDist = (0.5 - position.y) * instanceMatrix[1][1];
    vStreet = p.y + 1.0;
    p.y += uOffset.y;
    gl_Position = vec4(p.x / uAspect, p.y, 0.0, 1.0);
  }
`;

const buildingFragment = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uColor;
  uniform vec3 uRim;
  uniform vec3 uHaze;
  uniform float uLevel;
  uniform float uFog;
  uniform float uRimWidth;
  varying float vTopDist;
  varying float vStreet;

  void main() {
    vec3 color = mix(uInk, uColor, 0.4 + 0.6 * uLevel);
    color += uRim * exp(-max(vTopDist, 0.0) / uRimWidth) * 0.3 * uLevel;
    color += uHaze * exp(-max(vStreet, 0.0) / 0.07) * 0.45 * uFog;
    gl_FragColor = vec4(color, 1.0);
  }
`;

// Janelas e luzes de aviso. aSeed: semente, calor da cor, nível, tipo (1 = aviso).
const windowVertex = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uAspect;
  uniform vec2 uOffset;
  uniform float uPeriod;
  uniform float uTime;
  uniform float uSkyline;
  uniform float uLayerDim;
  uniform float uSize;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vWarmth;
  varying float vKind;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec2 p = position.xy;
    p.x = mod(p.x + uOffset.x + uPeriod * 0.5, uPeriod) - uPeriod * 0.5;
    p.y += uOffset.y;
    gl_Position = vec4(p.x / uAspect, p.y, 0.0, 1.0);

    float beacon = aSeed.w;
    // Cada janela troca de estado em intervalos próprios (7 a 30 s).
    float rate = mix(0.033, 0.14, fract(aSeed.x * 7.13));
    float slot = floor(uTime * rate + aSeed.x * 31.0);
    float lit = step(1.0 - (0.1 + 0.5 * uSkyline), hash(vec2(aSeed.x * 113.0, slot)));
    float shimmer = 0.86 + 0.14 * sin(uTime * (1.3 + aSeed.y * 3.0) + aSeed.x * 40.0);
    float windowAlpha = lit * shimmer * aSeed.z * uSkyline * uLayerDim * 0.85;
    float blink = 0.15 + 0.85 * pow(max(0.0, sin(uTime * 1.9 + aSeed.x)), 6.0);
    float beaconAlpha = blink * (0.15 + 0.85 * uSkyline) * 0.85;
    vAlpha = mix(windowAlpha, beaconAlpha, beacon);
    vWarmth = aSeed.y;
    vKind = beacon;
    gl_PointSize = vAlpha < 0.004 ? 0.0 : mix(uSize, uSize * 1.9, beacon) * uPixelRatio;
  }
`;

const windowFragment = /* glsl */ `
  uniform vec3 uWarm;
  uniform vec3 uWhite;
  uniform vec3 uBeacon;
  varying float vAlpha;
  varying float vWarmth;
  varying float vKind;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float square = 1.0 - smoothstep(0.3, 0.5, max(abs(c.x), abs(c.y)));
    float round = smoothstep(0.5, 0.0, length(c));
    float shape = mix(square, round, vKind);
    vec3 color = mix(mix(uWarm, uWhite, vWarmth), uBeacon, vKind);
    gl_FragColor = vec4(color, shape * vAlpha);
  }
`;

// Faixas de névoa (e o brilho da rua): ruído 1D que deriva na horizontal.
const fogVertex = /* glsl */ `
  uniform float uAspect;
  uniform vec2 uOffset;
  uniform float uCenter;
  uniform float uHalf;
  varying float vV;
  varying float vX;

  void main() {
    vec2 p = position.xy + uOffset;
    vV = (position.y - uCenter) / uHalf;
    vX = position.x;
    gl_Position = vec4(p.x / uAspect, p.y, 0.0, 1.0);
  }
`;

const fogFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uDrift;
  uniform float uSeed;
  varying float vV;
  varying float vX;

  float hash1(float n) {
    return fract(sin(n) * 43758.5453);
  }

  float noise(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash1(i), hash1(i + 1.0), u);
  }

  void main() {
    float band = exp(-vV * vV * 2.5) * (1.0 - smoothstep(0.8, 1.0, abs(vV)));
    float x = vX * 1.6 + uTime * uDrift + uSeed;
    float n = 0.55 * noise(x) + 0.3 * noise(x * 2.3 + 5.1 - uTime * uDrift * 0.6) + 0.15 * noise(x * 5.0 + 1.7);
    gl_FragColor = vec4(uColor, band * (0.35 + 0.65 * n) * uOpacity);
  }
`;

// Feixe cônico do Arsenal: estreito no alto, abre para baixo (aditivo).
const beamFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uBeam;
  uniform float uAspect;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float x = (vUv.x - 0.5) * 2.0 * uAspect;
    float fromTop = 1.0 - vUv.y;
    float width = mix(0.035, 0.42, fromTop);
    float core = exp(-(x * x) / (width * width * 0.5));
    float fade = smoothstep(0.0, 0.12, fromTop) * (1.0 - 0.6 * smoothstep(0.7, 1.0, fromTop));
    float flicker = 0.93 + 0.07 * sin(uTime * 0.8);
    gl_FragColor = vec4(uColor, core * fade * flicker * uBeam * 0.32);
  }
`;

type ThreeSubset = Pick<
    typeof Three,
    | 'AdditiveBlending'
    | 'BoxGeometry'
    | 'BufferAttribute'
    | 'BufferGeometry'
    | 'Color'
    | 'InstancedMesh'
    | 'MathUtils'
    | 'Mesh'
    | 'PerspectiveCamera'
    | 'PlaneGeometry'
    | 'Points'
    | 'Scene'
    | 'ShaderMaterial'
    | 'Vector2'
    | 'WebGLRenderer'
>;

/** Desestruturado para o bundler descartar o resto de three do chunk. */
function loadThree(): Promise<ThreeSubset> {
    return import('three').then(
        ({
            AdditiveBlending,
            BoxGeometry,
            BufferAttribute,
            BufferGeometry,
            Color,
            InstancedMesh,
            MathUtils,
            Mesh,
            PerspectiveCamera,
            PlaneGeometry,
            Points,
            Scene,
            ShaderMaterial,
            Vector2,
            WebGLRenderer,
        }) => ({
            AdditiveBlending,
            BoxGeometry,
            BufferAttribute,
            BufferGeometry,
            Color,
            InstancedMesh,
            MathUtils,
            Mesh,
            PerspectiveCamera,
            PlaneGeometry,
            Points,
            Scene,
            ShaderMaterial,
            Vector2,
            WebGLRenderer,
        })
    );
}

/**
 * Cria a cena no canvas. Devolve null se three não carregar ou se não houver
 * WebGL2 (o WebGLRenderer lança erro): quem chama mostra o gradiente CSS.
 */
export async function createEclipseScene(
    canvas: HTMLCanvasElement,
    options: EclipseSceneOptions
): Promise<EclipseSceneHandle | null> {
    let THREE: ThreeSubset;
    try {
        THREE = await loadThree();
    } catch {
        return null;
    }

    let renderer: Three.WebGLRenderer;
    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: false,
            alpha: false,
            depth: false,
            stencil: false,
            powerPreference: 'low-power',
        });
    } catch {
        return null;
    }

    const ink = new THREE.Color(SCENE_INK);
    renderer.setClearColor(ink, 1);
    renderer.autoClear = false;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 60);
    const cameraZ = 10;
    camera.position.z = cameraZ;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

    const crimson = new THREE.Color(SCENE_CRIMSON);
    const deep = new THREE.Color(SCENE_CRIMSON_DEEP);

    // Fundo em quadro de tela cheia (desenhado por fora da câmera).
    const backdropGeometry = new THREE.PlaneGeometry(2, 2);
    const backdropMaterial = new THREE.ShaderMaterial({
        vertexShader: backdropVertex,
        fragmentShader: backdropFragment,
        depthTest: false,
        depthWrite: false,
        uniforms: {
            uInk: { value: ink },
            uCrimson: { value: crimson },
            uDeep: { value: deep },
            uHalo: { value: new THREE.Vector2(0.72, 0.68) },
            uAspect: { value: 1 },
            uRadius: { value: 0.16 },
            uHaloIntensity: { value: 0 },
            uField: { value: 0 },
            uTime: { value: 0 },
        },
    });
    const backdrop = new THREE.Mesh(backdropGeometry, backdropMaterial);
    backdrop.frustumCulled = false;
    const backdropScene = new THREE.Scene();
    backdropScene.add(backdrop);

    // Partículas: x e y normalizados, z em profundidade; o shader espalha pela tela.
    const count = Math.max(1, Math.floor(options.particleCount));
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i += 1) {
        positions[i * 3] = Math.random() * 2 - 1;
        positions[i * 3 + 1] = Math.random();
        positions[i * 3 + 2] = -8 + Math.random() * 14;
        seeds[i * 4] = Math.random();
        seeds[i * 4 + 1] = Math.random();
        seeds[i * 4 + 2] = Math.random();
        seeds[i * 4 + 3] = Math.random();
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
    const particleUniforms = {
        uTime: { value: 0 },
        uRise: { value: 1 },
        uScroll: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPointerActive: { value: 0 },
        uAspect: { value: 1 },
        uTanHalf: { value: tanHalf },
        uCameraZ: { value: cameraZ },
        uPixelRatio: { value: 1 },
        uDust: { value: 0 },
        uEmber: { value: 0 },
        uAsh: { value: new THREE.Color('#b9a9a4') },
        uCrimson: { value: crimson },
        uGlow: { value: new THREE.Color('#ff8a5c') },
    };
    const particleMaterial = new THREE.ShaderMaterial({
        vertexShader: particleVertex,
        fragmentShader: particleFragment,
        uniforms: particleUniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    particles.frustumCulled = false;
    scene.add(particles);

    // Paisagem: cristas, névoa, skyline e feixe, entre o fundo e as partículas.
    // Sem buffer de profundidade: a ordem vem de renderOrder (todos transparentes).
    const landscapeScene = new THREE.Scene();
    const disposables: { dispose(): void }[] = [];
    const inkColor = new THREE.Color(SCENE_INK);
    const rimColor = new THREE.Color(RIM_COLOR);
    const hazeColor = new THREE.Color(FOG_COLOR);
    const budget = landscapeBudgetFor(options.mobile ?? false);
    let order = 0;

    function addToLandscape<T extends Three.Object3D>(object: T): T {
        object.frustumCulled = false;
        object.renderOrder = order;
        order += 1;
        landscapeScene.add(object);
        return object;
    }

    function landscapeMaterial(
        vertexShader: string,
        fragmentShader: string,
        uniforms: Record<string, Three.IUniform>,
        additive = false
    ): Three.ShaderMaterial {
        const material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms,
            transparent: true,
            depthTest: false,
            depthWrite: false,
            ...(additive ? { blending: THREE.AdditiveBlending } : {}),
        });
        disposables.push(material);
        return material;
    }

    interface FogLayer {
        material: Three.ShaderMaterial;
        band: FogBand;
    }
    const ridgeMaterials: Three.ShaderMaterial[] = [];
    const fogLayers: FogLayer[] = [];

    function addFog(band: FogBand, color: Three.Color, additive: boolean) {
        const geometry = new THREE.PlaneGeometry(LANDSCAPE_SPAN * 2, band.height * 2, 1, 1);
        geometry.translate(0, band.y, 0);
        disposables.push(geometry);
        const material = landscapeMaterial(
            fogVertex,
            fogFragment,
            {
                uAspect: { value: 1 },
                uOffset: { value: new THREE.Vector2(0, 0) },
                uCenter: { value: band.y },
                uHalf: { value: band.height },
                uColor: { value: color },
                uOpacity: { value: 0 },
                uTime: { value: 0 },
                uDrift: { value: band.drift },
                uSeed: { value: band.seed },
            },
            additive
        );
        addToLandscape(new THREE.Mesh(geometry, material));
        fogLayers.push({ material, band });
    }

    RIDGE_LAYERS.forEach((layer, index) => {
        const profile = ridgeProfile({
            seed: layer.seed,
            points: RIDGE_POINTS,
            span: LANDSCAPE_SPAN,
            base: layer.base,
            amplitude: layer.amplitude,
            frequency: layer.frequency,
        });
        const slopes = ridgeSlopes(profile);
        const n = profile.xs.length;
        const position = new Float32Array(n * 2 * 3);
        const top = new Float32Array(n * 2);
        const slope = new Float32Array(n * 2);
        for (let i = 0; i < n; i += 1) {
            position.set(
                [profile.xs[i], profile.ys[i], 0, profile.xs[i], LANDSCAPE_FLOOR, 0],
                i * 6
            );
            top[i * 2] = top[i * 2 + 1] = profile.ys[i];
            slope[i * 2] = slope[i * 2 + 1] = slopes[i];
        }
        const indices: number[] = [];
        for (let i = 0; i < n - 1; i += 1) {
            const a = i * 2;
            indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
        geometry.setAttribute('aTop', new THREE.BufferAttribute(top, 1));
        geometry.setAttribute('aSlope', new THREE.BufferAttribute(slope, 1));
        geometry.setIndex(indices);
        disposables.push(geometry);
        const material = landscapeMaterial(ridgeVertex, ridgeFragment, {
            uAspect: { value: 1 },
            uOffset: { value: new THREE.Vector2(0, 0) },
            uInk: { value: inkColor },
            uColor: { value: new THREE.Color(layer.color) },
            uRim: { value: rimColor },
            uLevel: { value: 0 },
            uRimWidth: { value: 0.005 },
            uHalo: { value: new THREE.Vector2(1, 0.5) },
            uHaloIntensity: { value: 0 },
        });
        addToLandscape(new THREE.Mesh(geometry, material));
        ridgeMaterials.push(material);
        // Névoa logo à frente de cada crista.
        addFog(FOG_BANDS[index], hazeColor, false);
    });

    // Skyline em duas camadas, cada uma com suas janelas por cima.
    const skyline = layoutSkyline(budget);
    // Caixa unitária: o shader descarta z, então só a face frontal aparece.
    const buildingGeometry = new THREE.BoxGeometry(1, 1, 1);
    disposables.push(buildingGeometry);
    const buildingMaterials: Three.ShaderMaterial[] = [];
    const windowMaterials: Three.ShaderMaterial[] = [];
    const warmColor = new THREE.Color(WINDOW_WARM);
    const whiteColor = new THREE.Color(WINDOW_WHITE);
    const beaconColor = new THREE.Color(BEACON_COLOR);

    for (const layer of [0, 1] as const) {
        const buildings = skyline.buildings.filter((b) => b.layer === layer);
        if (buildings.length > 0) {
            const material = landscapeMaterial(buildingVertex, buildingFragment, {
                uAspect: { value: 1 },
                uOffset: { value: new THREE.Vector2(0, 0) },
                uPeriod: { value: budget.period },
                uInk: { value: inkColor },
                uColor: { value: new THREE.Color(BUILDING_COLORS[layer]) },
                uRim: { value: rimColor },
                uHaze: { value: hazeColor },
                uLevel: { value: 0 },
                uFog: { value: 0 },
                uRimWidth: { value: 0.005 },
            });
            const mesh = new THREE.InstancedMesh(buildingGeometry, material, buildings.length);
            const matrices = mesh.instanceMatrix.array as Float32Array;
            buildings.forEach((b, i) => {
                const height = b.top - LANDSCAPE_FLOOR;
                // Coluna principal: escala (largura, altura) e translação para o centro.
                matrices.set(
                    [
                        b.width,
                        0,
                        0,
                        0,
                        0,
                        height,
                        0,
                        0,
                        0,
                        0,
                        1,
                        0,
                        b.x,
                        LANDSCAPE_FLOOR + height / 2,
                        0,
                        1,
                    ],
                    i * 16
                );
            });
            mesh.instanceMatrix.needsUpdate = true;
            disposables.push(mesh);
            addToLandscape(mesh);
            buildingMaterials.push(material);
        }

        const lights = skyline.windows.filter((w) => w.layer === layer);
        const beacons = skyline.beacons.filter((b) => b.layer === layer);
        const total = lights.length + beacons.length;
        if (total > 0) {
            const position = new Float32Array(total * 3);
            const seed = new Float32Array(total * 4);
            lights.forEach((w, i) => {
                position.set([w.x, w.y, 0], i * 3);
                seed.set([w.seed, w.warmth, w.level, 0], i * 4);
            });
            beacons.forEach((b, j) => {
                const i = lights.length + j;
                position.set([b.x, b.y, 0], i * 3);
                seed.set([b.phase, 0, 1, 1], i * 4);
            });
            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
            geometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
            disposables.push(geometry);
            const material = landscapeMaterial(windowVertex, windowFragment, {
                uAspect: { value: 1 },
                uOffset: { value: new THREE.Vector2(0, 0) },
                uPeriod: { value: budget.period },
                uTime: { value: 0 },
                uSkyline: { value: 0 },
                uLayerDim: { value: layer === 0 ? 0.7 : 1 },
                uSize: { value: 2 },
                uPixelRatio: { value: 1 },
                uWarm: { value: warmColor },
                uWhite: { value: whiteColor },
                uBeacon: { value: beaconColor },
            });
            addToLandscape(new THREE.Points(geometry, material));
            windowMaterials.push(material);
        }
    }

    // Brilho quente da névoa na linha da rua (reflexo das janelas).
    addFog(STREET_GLOW, new THREE.Color(STREET_GLOW_COLOR), true);

    const beamMaterial = landscapeMaterial(
        backdropVertex,
        beamFragment,
        {
            uColor: { value: new THREE.Color(BEAM_COLOR) },
            uBeam: { value: 0 },
            uAspect: { value: 1 },
            uTime: { value: 0 },
        },
        true
    );
    const beam = addToLandscape(new THREE.Mesh(backdropGeometry, beamMaterial));
    beam.visible = false;

    // Estado animado (suavizado a cada quadro).
    const target = { ...sceneProfileFor(options.chapter) };
    const current: SceneProfile = {
        halo: 0,
        field: 0,
        dust: 0,
        ember: 0,
        mountains: 0,
        skyline: 0,
        fog: 0,
        beam: 0,
    };
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: 0, tActive: 0 };
    let scrollY = window.scrollY;
    let lastScrollY = scrollY;
    let scrollVelocity = 0;
    let progress = 0;
    let scrollOffset = 0;
    let time = 0;
    let last = 0;
    let frame = 0;
    let running = false;
    let disposed = false;

    function onPointerMove(event: PointerEvent) {
        if (event.pointerType === 'touch') return;
        pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.ty = -((event.clientY / window.innerHeight) * 2 - 1);
        pointer.tActive = 1;
    }

    function onPointerLeave() {
        pointer.tx = 0;
        pointer.ty = 0;
        pointer.tActive = 0;
    }

    function onScroll() {
        scrollY = window.scrollY;
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    let still = false;
    let viewHeight = Math.max(1, options.height);

    /** Escreve todos os uniforms a partir do estado atual. */
    function applyUniforms() {
        const viewport = window.innerHeight || 1;
        const [hx, hy] = haloPlacement(progress, pointer.x, pointer.y);
        const halo = haloIntensity(current, progress);
        const bu = backdropMaterial.uniforms;
        bu.uHalo.value.set(hx, hy);
        bu.uHaloIntensity.value = halo;
        bu.uField.value = current.field;
        bu.uTime.value = time;

        particleUniforms.uTime.value = time;
        particleUniforms.uRise.value = 1 + Math.min(3, Math.abs(scrollVelocity) / viewport) * 1.5;
        particleUniforms.uScroll.value = scrollOffset * 0.12;
        particleUniforms.uPointer.value.set(pointer.x, pointer.y);
        particleUniforms.uPointerActive.value = pointer.active;
        particleUniforms.uDust.value = current.dust * 0.55;
        particleUniforms.uEmber.value = current.ember;

        // Paralaxe por camada: ponteiro (x) e posição na página (y).
        const px = pointer.x * pointer.active;
        const py = pointer.y * pointer.active;
        const aspect = backdropMaterial.uniforms.uAspect.value as number;
        const haloX = (hx * 2 - 1) * aspect;
        const haloY = hy * 2 - 1;
        const offsets = [
            ...RIDGE_LAYERS.map((layer) => layerOffset(layer.parallax, px, py, progress)),
            ...SKYLINE_PARALLAX.map((parallax) => layerOffset(parallax, px, py, progress)),
        ];
        ridgeMaterials.forEach((material, i) => {
            const u = material.uniforms;
            u.uOffset.value.set(offsets[i][0], offsets[i][1]);
            u.uLevel.value = current.mountains;
            u.uHalo.value.set(haloX, haloY);
            u.uHaloIntensity.value = halo;
        });
        fogLayers.forEach(({ material, band }) => {
            const u = material.uniforms;
            // 0 a 2 seguem as cristas; 3 segue a skyline da frente.
            const o =
                offsets[band.follows >= RIDGE_LAYERS.length ? offsets.length - 1 : band.follows];
            u.uOffset.value.set(o[0], o[1]);
            u.uTime.value = time;
            // O brilho da rua depende das janelas acesas; a névoa, do perfil.
            const level =
                band === STREET_GLOW ? current.fog * (0.35 + 0.65 * current.skyline) : current.fog;
            u.uOpacity.value = band.opacity * level;
        });
        buildingMaterials.forEach((material, i) => {
            const u = material.uniforms;
            const o = offsets[RIDGE_LAYERS.length + i];
            u.uOffset.value.set(o[0], o[1]);
            u.uLevel.value = current.mountains;
            u.uFog.value = current.fog;
        });
        windowMaterials.forEach((material, i) => {
            const u = material.uniforms;
            const o = offsets[RIDGE_LAYERS.length + i];
            u.uOffset.value.set(o[0], o[1]);
            u.uTime.value = time;
            u.uSkyline.value = current.skyline;
        });
        beamMaterial.uniforms.uBeam.value = current.beam;
        beamMaterial.uniforms.uTime.value = time;
        beam.visible = current.beam > 0.002;
    }

    function draw() {
        renderer.clear();
        renderer.render(backdropScene, camera);
        renderer.render(landscapeScene, camera);
        renderer.render(scene, camera);
    }

    /** Quadro estático: perfil, rolagem e ponteiro já assentados, sem loop. */
    function drawStill() {
        if (disposed) return;
        Object.assign(current, target);
        const viewport = window.innerHeight || 1;
        scrollY = lastScrollY = window.scrollY;
        progress = scrollProgress(scrollY, document.documentElement.scrollHeight, viewport);
        scrollOffset = scrollY / viewport;
        scrollVelocity = 0;
        pointer.x = pointer.y = pointer.active = 0;
        applyUniforms();
        draw();
    }

    function tick(now: number) {
        frame = 0;
        if (!running || disposed) return;
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
        last = now;
        time += dt;

        // Rolagem: velocidade suavizada acelera a subida; o deslocamento dá profundidade.
        const delta = scrollY - lastScrollY;
        lastScrollY = scrollY;
        scrollVelocity = approach(scrollVelocity, delta / Math.max(dt, 1e-3), 4, dt);
        const viewport = window.innerHeight || 1;
        progress = approach(
            progress,
            scrollProgress(scrollY, document.documentElement.scrollHeight, viewport),
            3,
            dt
        );
        scrollOffset = approach(scrollOffset, scrollY / viewport, 6, dt);

        pointer.x = approach(pointer.x, pointer.tx, 3, dt);
        pointer.y = approach(pointer.y, pointer.ty, 3, dt);
        pointer.active = approach(pointer.active, pointer.tActive, 2, dt);

        for (const key of Object.keys(current) as (keyof SceneProfile)[]) {
            current[key] = approach(current[key], target[key], 1.6, dt);
        }

        applyUniforms();
        draw();
        frame = requestAnimationFrame(tick);
    }

    function resize(width: number, height: number, pixelRatio: number) {
        if (disposed || width <= 0 || height <= 0) return;
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        const aspect = width / height;
        viewHeight = height;
        backdropMaterial.uniforms.uAspect.value = aspect;
        backdropMaterial.uniforms.uRadius.value = aspect < 1.2 ? 0.2 : 0.16;
        particleUniforms.uAspect.value = aspect;
        particleUniforms.uPixelRatio.value = pixelRatio;

        // 1 px CSS em unidades da cena = 2 / altura.
        const rimWidth = 4.4 / viewHeight;
        const windowSize = Math.min(3.2, Math.max(1.5, viewHeight * 0.0024));
        for (const material of [...ridgeMaterials, ...buildingMaterials]) {
            material.uniforms.uAspect.value = aspect;
            material.uniforms.uRimWidth.value = rimWidth;
        }
        for (const { material } of fogLayers) material.uniforms.uAspect.value = aspect;
        for (const material of windowMaterials) {
            material.uniforms.uAspect.value = aspect;
            material.uniforms.uSize.value = windowSize;
            material.uniforms.uPixelRatio.value = pixelRatio;
        }
        beamMaterial.uniforms.uAspect.value = aspect;
        // setSize limpa o canvas: no modo estático, redesenha.
        if (still) drawStill();
    }

    resize(options.width, options.height, options.pixelRatio);

    return {
        start() {
            if (disposed || running) return;
            still = false;
            running = true;
            last = 0;
            lastScrollY = scrollY = window.scrollY;
            frame = requestAnimationFrame(tick);
        },
        stop() {
            running = false;
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
        },
        renderStill() {
            if (disposed) return;
            running = false;
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            still = true;
            drawStill();
        },
        resize,
        setChapter(chapter) {
            Object.assign(target, sceneProfileFor(chapter));
            if (still) drawStill();
        },
        dispose() {
            if (disposed) return;
            disposed = true;
            running = false;
            still = false;
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            window.removeEventListener('pointermove', onPointerMove);
            document.documentElement.removeEventListener('pointerleave', onPointerLeave);
            window.removeEventListener('scroll', onScroll);
            scene.remove(particles);
            backdropScene.remove(backdrop);
            landscapeScene.clear();
            for (const item of disposables) item.dispose();
            disposables.length = 0;
            particleGeometry.dispose();
            particleMaterial.dispose();
            backdropGeometry.dispose();
            backdropMaterial.dispose();
            renderer.dispose();
            renderer.forceContextLoss();
        },
    };
}
