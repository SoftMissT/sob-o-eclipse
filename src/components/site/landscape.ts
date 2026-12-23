/*
 * Paisagem do fundo vivo: cristas de montanha e skyline noturna de um bairro
 * residencial coreano genérico (torres de apartamento e blocos baixos, sem
 * marcos reais). Só funções puras e determinísticas (semente fixa), testadas
 * sem WebGL; `eclipseScene.ts` transforma o resultado em geometria three.
 *
 * Unidades da cena: y vai de -1 (base da tela) a 1 (topo); x é medido na mesma
 * escala de y, então a parte visível vai de -aspecto a +aspecto.
 */

/** Roxo-preto das cristas, da mais distante à mais próxima. */
export const RIDGE_COLORS = ['#120a0e', '#0f080c', '#0c070a'] as const;
/** Fio de luz voltado para o eclipse, no alto das cristas. */
export const RIM_COLOR = '#6e0a1f';
/** Silhuetas dos prédios: camada de trás e da frente. */
export const BUILDING_COLORS = ['#0e080b', '#0a0608'] as const;
/** Névoa entre as camadas (mistura normal, opacidade baixa). */
export const FOG_COLOR = '#2a1820';
/** Brilho quente da névoa na linha da rua (aditivo, fraco). */
export const STREET_GLOW_COLOR = '#4a2a1a';
/** Janelas: amarelo quente e branco quente (nunca branco puro). */
export const WINDOW_WARM = '#f2b766';
export const WINDOW_WHITE = '#f4e3c4';
/** Luzes de aviso nos topos. */
export const BEACON_COLOR = '#e0283c';
/** Feixe cônico do Arsenal (aditivo). */
export const BEAM_COLOR = '#ff6a5a';

/** Todas as cores novas da paisagem (para o teste de paleta). */
export const LANDSCAPE_PALETTE: readonly string[] = [
    ...RIDGE_COLORS,
    RIM_COLOR,
    ...BUILDING_COLORS,
    FOG_COLOR,
    STREET_GLOW_COLOR,
    WINDOW_WARM,
    WINDOW_WHITE,
    BEACON_COLOR,
    BEAM_COLOR,
];

/** Gerador pseudoaleatório determinístico (mulberry32), valores em [0, 1). */
export function seededRandom(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Ruído de valor 1D em grade periódica, interpolado com smoothstep. */
function valueNoise(lattice: Float32Array, x: number): number {
    const n = lattice.length;
    const i = Math.floor(x);
    const f = x - i;
    const a = lattice[((i % n) + n) % n];
    const b = lattice[(((i + 1) % n) + n) % n];
    const u = f * f * (3 - 2 * f);
    return a + (b - a) * u;
}

export interface RidgeOptions {
    seed: number;
    /** Número de vértices do perfil (>= 2). */
    points: number;
    /** Meia largura coberta pela crista, em unidades da cena. */
    span: number;
    /** Altura do vale mais baixo. */
    base: number;
    /** Diferença máxima entre vale e pico. */
    amplitude: number;
    /** Ondulações por unidade de x na primeira oitava. */
    frequency: number;
    octaves?: number;
    /** Peso de cada oitava em relação à anterior. */
    roughness?: number;
}

export interface RidgeProfile {
    /** x de cada vértice, de -span a +span. */
    xs: Float32Array;
    /** Altura do topo da crista em cada x, sempre em [base, base + amplitude]. */
    ys: Float32Array;
}

/**
 * Perfil de crista por fbm determinístico: mesma semente, mesmo perfil.
 * A saída é normalizada pela soma dos pesos e presa ao intervalo pedido.
 */
export function ridgeProfile(options: RidgeOptions): RidgeProfile {
    const points = Math.max(2, Math.floor(options.points));
    const octaves = Math.max(1, Math.floor(options.octaves ?? 5));
    const roughness = options.roughness ?? 0.5;
    const random = seededRandom(options.seed);
    const lattice = new Float32Array(64);
    for (let i = 0; i < lattice.length; i += 1) lattice[i] = random();
    const offset = random() * 32;

    const xs = new Float32Array(points);
    const ys = new Float32Array(points);
    let norm = 0;
    for (let o = 0, w = 1; o < octaves; o += 1, w *= roughness) norm += w;

    for (let i = 0; i < points; i += 1) {
        const x = -options.span + (2 * options.span * i) / (points - 1);
        let sum = 0;
        for (let o = 0, w = 1, f = options.frequency; o < octaves; o += 1, w *= roughness, f *= 2) {
            sum += w * valueNoise(lattice, x * f + offset + o * 7.31);
        }
        // Cristas mais agudas: eleva o fbm normalizado a uma potência > 1.
        const t = Math.min(1, Math.max(0, sum / norm));
        const shaped = Math.pow(t, 1.35);
        xs[i] = x;
        ys[i] = options.base + options.amplitude * shaped;
    }
    return { xs, ys };
}

/** Inclinação (dy/dx) normalizada para [-1, 1] em cada vértice do perfil. */
export function ridgeSlopes(profile: RidgeProfile): Float32Array {
    const n = profile.xs.length;
    const out = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
        const a = Math.max(0, i - 1);
        const b = Math.min(n - 1, i + 1);
        const dx = profile.xs[b] - profile.xs[a];
        const slope = dx > 0 ? (profile.ys[b] - profile.ys[a]) / dx : 0;
        out[i] = Math.max(-1, Math.min(1, slope * 2));
    }
    return out;
}

export interface RidgeLayer {
    seed: number;
    base: number;
    amplitude: number;
    frequency: number;
    color: string;
    /** Deslocamento máximo pelo ponteiro (x) e pela rolagem (y). */
    parallax: { x: number; y: number };
}

/** Três cristas, de longe para perto; as próximas se mexem mais. */
export const RIDGE_LAYERS: readonly RidgeLayer[] = [
    {
        seed: 1103,
        base: -0.04,
        amplitude: 0.3,
        frequency: 0.9,
        color: RIDGE_COLORS[0],
        parallax: { x: 0.012, y: 0.02 },
    },
    {
        seed: 2207,
        base: -0.24,
        amplitude: 0.26,
        frequency: 1.4,
        color: RIDGE_COLORS[1],
        parallax: { x: 0.026, y: 0.045 },
    },
    {
        seed: 3301,
        base: -0.42,
        amplitude: 0.2,
        frequency: 2.1,
        color: RIDGE_COLORS[2],
        parallax: { x: 0.045, y: 0.07 },
    },
];

/** Meia largura das cristas e das faixas de névoa (cobre telas até ~21:9 + paralaxe). */
export const LANDSCAPE_SPAN = 2.7;
/** Pé de tudo que nasce embaixo da tela (folga para a paralaxe vertical). */
export const LANDSCAPE_FLOOR = -1.3;
/** Vértices por crista. */
export const RIDGE_POINTS = 220;

export interface FogBand {
    /** Centro vertical da faixa. */
    y: number;
    /** Meia altura da faixa. */
    height: number;
    opacity: number;
    /** Velocidade da deriva horizontal (unidades de ruído por segundo). */
    drift: number;
    seed: number;
    /** Camada cuja paralaxe a faixa acompanha (índice em RIDGE_LAYERS, 3 = cidade). */
    follows: number;
}

/** Névoa entre as cristas e entre a crista próxima e a cidade. */
export const FOG_BANDS: readonly FogBand[] = [
    { y: -0.06, height: 0.14, opacity: 0.42, drift: 0.012, seed: 3.1, follows: 0 },
    { y: -0.26, height: 0.13, opacity: 0.46, drift: -0.016, seed: 7.7, follows: 1 },
    { y: -0.5, height: 0.16, opacity: 0.5, drift: 0.022, seed: 12.4, follows: 2 },
];

/** Faixa de brilho quente na linha da rua. */
export const STREET_GLOW: FogBand = {
    y: -0.98,
    height: 0.12,
    opacity: 0.55,
    drift: 0.03,
    seed: 19.2,
    follows: 3,
};

/** Paralaxe das duas camadas da skyline (trás, frente). */
export const SKYLINE_PARALLAX: readonly { x: number; y: number }[] = [
    { x: 0.065, y: 0.09 },
    { x: 0.085, y: 0.12 },
];

export interface LandscapeBudget {
    buildings: number;
    windows: number;
    beacons: number;
    /** Período horizontal da skyline (ela se repete além disso). */
    period: number;
}

/** ~120 prédios e ~2500 janelas no desktop; metade no celular (mesma densidade). */
export function landscapeBudgetFor(mobile: boolean): LandscapeBudget {
    return mobile
        ? { buildings: 60, windows: 1250, beacons: 4, period: 2.4 }
        : { buildings: 120, windows: 2500, beacons: 8, period: 4.8 };
}

export type BuildingKind = 'tower' | 'block';

export interface Building {
    /** 0 = trás, 1 = frente. */
    layer: 0 | 1;
    kind: BuildingKind;
    /** Centro em x. */
    x: number;
    width: number;
    /** y do telhado (a base fica em LANDSCAPE_FLOOR). */
    top: number;
}

export interface WindowLight {
    layer: 0 | 1;
    x: number;
    y: number;
    /** Semente do pisca (0 a 1). */
    seed: number;
    /** 0 = amarelo quente, 1 = branco quente. */
    warmth: number;
    /** Intensidade própria (0 a 1). */
    level: number;
}

export interface Beacon {
    layer: 0 | 1;
    x: number;
    y: number;
    /** Fase do pisca, em radianos. */
    phase: number;
}

export interface SkylineLayout {
    buildings: Building[];
    windows: WindowLight[];
    beacons: Beacon[];
}

/** Base da rua: o chão da skyline. */
const STREET_Y = -1;
const FLOOR_HEIGHT = 0.0125;
const COLUMN_WIDTH = 0.0115;

function between(random: () => number, min: number, max: number): number {
    return min + (max - min) * random();
}

/**
 * Skyline em duas camadas cobrindo [-period/2, period/2]: torres altas de
 * apartamento (grade regular de janelas) e blocos baixos. Contagens nunca
 * passam do orçamento; nenhum valor é NaN.
 */
export function layoutSkyline(budget: LandscapeBudget, seed = 4242): SkylineLayout {
    const random = seededRandom(seed);
    const half = budget.period / 2;
    const total = Math.max(0, Math.floor(budget.buildings));
    const backCount = Math.round(total * 0.55);
    const counts = [backCount, total - backCount];
    const buildings: Building[] = [];

    for (const layer of [0, 1] as const) {
        const n = counts[layer];
        if (n <= 0) continue;
        const towerChance = layer === 0 ? 0.6 : 0.3;
        const drafts: { kind: BuildingKind; width: number; height: number; gap: number }[] = [];
        for (let i = 0; i < n; i += 1) {
            const kind: BuildingKind = random() < towerChance ? 'tower' : 'block';
            const width =
                kind === 'tower' ? between(random, 0.05, 0.1) : between(random, 0.06, 0.15);
            const height =
                kind === 'tower'
                    ? layer === 0
                        ? between(random, 0.22, 0.48)
                        : between(random, 0.14, 0.32)
                    : layer === 0
                      ? between(random, 0.08, 0.2)
                      : between(random, 0.04, 0.15);
            drafts.push({ kind, width, height, gap: between(random, 0, 0.03) });
        }
        // Escala larguras e vãos para a camada cobrir o período inteiro.
        const used = drafts.reduce((sum, d) => sum + d.width + d.gap, 0);
        const scale = used > 0 ? budget.period / used : 1;
        let cursor = -half + between(random, 0, 0.02);
        for (const d of drafts) {
            const width = d.width * scale;
            buildings.push({
                layer,
                kind: d.kind,
                x: cursor + width / 2,
                width,
                top: STREET_Y + d.height,
            });
            cursor += width + d.gap * scale;
        }
    }

    // Candidatas a janela: grade por andar e coluna, com recuo nas bordas.
    const candidates: WindowLight[] = [];
    for (const b of buildings) {
        // A skyline se repete a cada período: janela e prédio precisam dar a volta
        // juntos, então nada de janela do outro lado da emenda.
        if (Math.abs(b.x) >= half) continue;
        const cols = Math.max(1, Math.floor((b.width * 0.86) / COLUMN_WIDTH));
        const floors = Math.max(1, Math.floor((b.top - STREET_Y - 0.02) / FLOOR_HEIGHT));
        const left = b.x - (cols - 1) * COLUMN_WIDTH * 0.5;
        const presence = b.kind === 'tower' ? 0.7 : 0.45;
        for (let f = 0; f < floors; f += 1) {
            const y = STREET_Y + 0.012 + f * FLOOR_HEIGHT;
            if (y > b.top - 0.01) break;
            for (let c = 0; c < cols; c += 1) {
                if (random() > presence) continue;
                const x = left + c * COLUMN_WIDTH;
                if (Math.abs(x) >= half) continue;
                candidates.push({
                    layer: b.layer,
                    x,
                    y,
                    seed: random(),
                    warmth: random(),
                    level: between(random, 0.55, 1),
                });
            }
        }
    }

    // Sorteio parcial (Fisher-Yates) até o orçamento: espalha as janelas.
    const limit = Math.min(candidates.length, Math.max(0, Math.floor(budget.windows)));
    for (let i = 0; i < limit; i += 1) {
        const j = i + Math.floor(random() * (candidates.length - i));
        const tmp = candidates[i];
        candidates[i] = candidates[j];
        candidates[j] = tmp;
    }
    const windows = candidates.slice(0, limit);

    // Luzes de aviso nas torres mais altas.
    const beacons = buildings
        .filter((b) => b.kind === 'tower')
        .sort((a, b) => b.top - a.top)
        .slice(0, Math.max(0, Math.floor(budget.beacons)))
        .map((b) => ({ layer: b.layer, x: b.x, y: b.top + 0.006, phase: random() * Math.PI * 2 }));

    return { buildings, windows, beacons };
}
