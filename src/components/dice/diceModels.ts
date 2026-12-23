/**
 * Lógica pura dos dados 3D da mesa: geometria dos poliedros, faces e numeração,
 * orientação final, câmera, layout na mesa e trajetória do lançamento.
 *
 * Sem three e sem DOM. Este módulo entra no chunk do Lab; o three só é baixado
 * pela cena (diceScene.ts), que o DiceTray3D carrega por import dinâmico.
 * Convenções: vetores [x, y, z] com +Y para cima (a mesa é o plano y = 0) e
 * quaternions [x, y, z, w], na mesma ordem e com o mesmo produto do three.
 */
import type { RolledDieResult } from '../../utils/diceSoNice';

export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];
export type Quat = readonly [number, number, number, number];

/* ------------------------------------------------------------------ vetores */

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
];
export const length = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
export function normalize(a: Vec3): Vec3 {
    const l = length(a);
    return l === 0 ? [0, 0, 0] : scale(a, 1 / l);
}
/** Componente de `v` no plano perpendicular a `n` (n unitário). */
const projectOnPlane = (v: Vec3, n: Vec3): Vec3 => sub(v, scale(n, dot(v, n)));

/* -------------------------------------------------------------- quaternions */

export const IDENTITY_QUAT: Quat = [0, 0, 0, 1];

/** Produto a·b (aplica b primeiro, depois a), igual a Quaternion.multiplyQuaternions. */
export function quatMultiply(a: Quat, b: Quat): Quat {
    const [ax, ay, az, aw] = a;
    const [bx, by, bz, bw] = b;
    return [
        ax * bw + aw * bx + ay * bz - az * by,
        ay * bw + aw * by + az * bx - ax * bz,
        az * bw + aw * bz + ax * by - ay * bx,
        aw * bw - ax * bx - ay * by - az * bz,
    ];
}

export function quatFromAxisAngle(axis: Vec3, angle: number): Quat {
    const n = normalize(axis);
    const half = angle / 2;
    const s = Math.sin(half);
    return [n[0] * s, n[1] * s, n[2] * s, Math.cos(half)];
}

/** Gira o vetor pelo quaternion (mesma fórmula de Vector3.applyQuaternion). */
export function rotateVec(q: Quat, v: Vec3): Vec3 {
    const [qx, qy, qz, qw] = q;
    const tx = 2 * (qy * v[2] - qz * v[1]);
    const ty = 2 * (qz * v[0] - qx * v[2]);
    const tz = 2 * (qx * v[1] - qy * v[0]);
    return [
        v[0] + qw * tx + qy * tz - qz * ty,
        v[1] + qw * ty + qz * tx - qx * tz,
        v[2] + qw * tz + qx * ty - qy * tx,
    ];
}

export const quatLength = (q: Quat): number => Math.hypot(q[0], q[1], q[2], q[3]);

/**
 * Rotação que leva cada vetor da base do corpo ao vetor correspondente do mundo
 * (bases ortonormais e de mesma orientação). R = Σ w_k · b_kᵀ, convertida como
 * em Quaternion.setFromRotationMatrix.
 */
export function quatFromBases(body: readonly Vec3[], world: readonly Vec3[]): Quat {
    const m = (i: number, j: number) =>
        world[0][i] * body[0][j] + world[1][i] * body[1][j] + world[2][i] * body[2][j];
    const m11 = m(0, 0),
        m12 = m(0, 1),
        m13 = m(0, 2);
    const m21 = m(1, 0),
        m22 = m(1, 1),
        m23 = m(1, 2);
    const m31 = m(2, 0),
        m32 = m(2, 1),
        m33 = m(2, 2);
    const trace = m11 + m22 + m33;
    let q: Quat;
    if (trace > 0) {
        const s = 0.5 / Math.sqrt(trace + 1);
        q = [(m32 - m23) * s, (m13 - m31) * s, (m21 - m12) * s, 0.25 / s];
    } else if (m11 > m22 && m11 > m33) {
        const s = 2 * Math.sqrt(1 + m11 - m22 - m33);
        q = [0.25 * s, (m12 + m21) / s, (m13 + m31) / s, (m32 - m23) / s];
    } else if (m22 > m33) {
        const s = 2 * Math.sqrt(1 + m22 - m11 - m33);
        q = [(m12 + m21) / s, 0.25 * s, (m23 + m32) / s, (m13 - m31) / s];
    } else {
        const s = 2 * Math.sqrt(1 + m33 - m11 - m22);
        q = [(m13 + m31) / s, (m23 + m32) / s, 0.25 * s, (m21 - m12) / s];
    }
    const l = quatLength(q);
    return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
}

/* ------------------------------------------------------------- tipos de dado */

/** O d100 são dois corpos: o d10 das dezenas (00–90) e o das unidades (0–9). */
export type DieKind = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100-dezenas' | 'd100-unidades';

export const DIE_KINDS: readonly DieKind[] = [
    'd4',
    'd6',
    'd8',
    'd10',
    'd12',
    'd20',
    'd100-dezenas',
    'd100-unidades',
];

export interface DieFace {
    index: number;
    /** Índices dos vértices, em sentido anti-horário visto de fora. */
    vertices: readonly number[];
    normal: Vec3;
    /** Média dos vértices (origem das coordenadas locais da face). */
    center: Vec3;
    /** Direção do "alto" do número, no plano da face. */
    up: Vec3;
    /** right = up × normal: com o "alto" para cima, aponta para a direita de quem olha. */
    right: Vec3;
    /** Valor que a face representa (d4: sem uso, o valor fica no vértice). */
    value: number;
    label: string;
}

export interface DieModel {
    kind: DieKind;
    /** Quantidade de resultados possíveis. */
    sides: number;
    vertices: readonly Vec3[];
    faces: readonly DieFace[];
    /** Arestas dos polígonos (não das diagonais da triangulação). */
    edges: readonly (readonly [number, number])[];
    /** d4: o valor é o vértice de cima, e o dado apoia na face oposta. */
    restOn: 'face' | 'vertex';
    /** Só no d4: valor de cada vértice. */
    vertexValues?: readonly number[];
    /** Raio circunscrito, em unidades de mundo na escala 1. */
    radius: number;
}

const PHI = (1 + Math.sqrt(5)) / 2;
const COS36 = Math.cos(Math.PI / 5);
const EPS = 1e-7;

/** Altura dos dois anéis do d10 que deixa as pipas planas: z0 = h(1 − cos36°)/(1 + cos36°). */
export function d10RingHeight(apexHeight: number): number {
    return (apexHeight * (1 - COS36)) / (1 + COS36);
}

/** Proporção do d10: ápice a 1,08 do centro com anel de raio 1. */
const D10_APEX = 1.08;

function rawVertices(kind: DieKind): Vec3[] {
    switch (kind) {
        case 'd4':
            return [
                [1, 1, 1],
                [1, -1, -1],
                [-1, 1, -1],
                [-1, -1, 1],
            ];
        case 'd6': {
            const out: Vec3[] = [];
            for (const x of [-1, 1])
                for (const y of [-1, 1]) for (const z of [-1, 1]) out.push([x, y, z]);
            return out;
        }
        case 'd8':
            return [
                [1, 0, 0],
                [-1, 0, 0],
                [0, 1, 0],
                [0, -1, 0],
                [0, 0, 1],
                [0, 0, -1],
            ];
        case 'd12': {
            const out: Vec3[] = [];
            for (const x of [-1, 1])
                for (const y of [-1, 1]) for (const z of [-1, 1]) out.push([x, y, z]);
            const a = 1 / PHI;
            for (const s1 of [-1, 1]) {
                for (const s2 of [-1, 1]) {
                    out.push([0, s1 * a, s2 * PHI]);
                    out.push([s1 * a, s2 * PHI, 0]);
                    out.push([s1 * PHI, 0, s2 * a]);
                }
            }
            return out;
        }
        case 'd20': {
            const out: Vec3[] = [];
            for (const s1 of [-1, 1]) {
                for (const s2 of [-1, 1]) {
                    out.push([0, s1, s2 * PHI]);
                    out.push([s1, s2 * PHI, 0]);
                    out.push([s1 * PHI, 0, s2]);
                }
            }
            return out;
        }
        default: {
            // d10 e partes do d100: trapezoedro pentagonal. Dois ápices no eixo Y e
            // dez vértices em zigue-zague (anel de raio 1, alturas ±z0 alternadas).
            const z0 = d10RingHeight(D10_APEX);
            const out: Vec3[] = [
                [0, D10_APEX, 0],
                [0, -D10_APEX, 0],
            ];
            for (let k = 0; k < 10; k += 1) {
                const a = (k * Math.PI) / 5;
                out.push([Math.cos(a), k % 2 === 0 ? z0 : -z0, Math.sin(a)]);
            }
            return out;
        }
    }
}

/** Raio circunscrito de cada dado: tamanhos parecidos na mesa, como num jogo real. */
const DIE_RADIUS: Record<DieKind, number> = {
    d4: 0.98,
    d6: 0.86,
    d8: 0.88,
    d10: 0.84,
    d12: 0.88,
    d20: 0.92,
    'd100-dezenas': 0.84,
    'd100-unidades': 0.84,
};

const DIE_SIDES: Record<DieKind, number> = {
    d4: 4,
    d6: 6,
    d8: 8,
    d10: 10,
    d12: 12,
    d20: 20,
    'd100-dezenas': 10,
    'd100-unidades': 10,
};

/** Valores na ordem crescente; índice i é oposto a n − 1 − i (soma constante). */
function valuesFor(kind: DieKind): number[] {
    if (kind === 'd100-dezenas') return Array.from({ length: 10 }, (_, i) => i * 10);
    if (kind === 'd100-unidades') return Array.from({ length: 10 }, (_, i) => i);
    return Array.from({ length: DIE_SIDES[kind] }, (_, i) => i + 1);
}

export function labelFor(kind: DieKind, value: number): string {
    if (kind === 'd100-dezenas') return value === 0 ? '00' : String(value);
    return String(value);
}

/**
 * Faces do casco convexo de poucos pontos centrados na origem: cada plano que
 * deixa todos os vértices de um lado vira uma face, com os vértices desse plano.
 * Triângulos coplanares (as pipas do d10, os pentágonos do d12) caem na mesma face.
 */
function hullFaces(vertices: readonly Vec3[]): { vertices: number[]; normal: Vec3 }[] {
    const faces: { vertices: number[]; normal: Vec3 }[] = [];
    const n = vertices.length;
    for (let i = 0; i < n; i += 1) {
        for (let j = i + 1; j < n; j += 1) {
            for (let k = j + 1; k < n; k += 1) {
                let normal = cross(sub(vertices[j], vertices[i]), sub(vertices[k], vertices[i]));
                if (length(normal) < EPS) continue;
                normal = normalize(normal);
                let d = dot(normal, vertices[i]);
                if (d < 0) {
                    normal = scale(normal, -1);
                    d = -d;
                }
                if (!vertices.every((v) => dot(normal, v) <= d + EPS)) continue;
                if (faces.some((f) => dot(f.normal, normal) > 1 - 1e-9)) continue;
                const onPlane: number[] = [];
                vertices.forEach((v, idx) => {
                    if (Math.abs(dot(normal, v) - d) < 1e-6) onPlane.push(idx);
                });
                faces.push({ vertices: sortCounterClockwise(onPlane, vertices, normal), normal });
            }
        }
    }
    return faces;
}

/** Ordena os vértices de uma face convexa no sentido anti-horário em torno da normal. */
function sortCounterClockwise(
    indices: number[],
    vertices: readonly Vec3[],
    normal: Vec3
): number[] {
    const center = scale(
        indices.reduce<Vec3>((acc, i) => add(acc, vertices[i]), [0, 0, 0]),
        1 / indices.length
    );
    const first = indices.reduce((best, i) => (i < best ? i : best), indices[0]);
    const u = normalize(sub(vertices[first], center));
    const w = cross(normal, u);
    const angle = (i: number) => {
        const p = sub(vertices[i], center);
        const a = Math.atan2(dot(p, w), dot(p, u));
        return a < -1e-9 ? a + 2 * Math.PI : Math.max(0, a);
    };
    return [...indices].sort((a, b) => angle(a) - angle(b));
}

/** d10 e as duas partes do d100 têm a mesma forma (trapezoedro pentagonal). */
export const isD10Kind = (kind: DieKind): boolean =>
    kind === 'd10' || kind === 'd100-dezenas' || kind === 'd100-unidades';

function faceUp(
    kind: DieKind,
    verts: readonly Vec3[],
    idx: readonly number[],
    center: Vec3,
    normal: Vec3
): Vec3 {
    let target: Vec3;
    if (isD10Kind(kind)) {
        // Pipa: o alto do número aponta para o ápice (o vértice no polo).
        target = idx.reduce(
            (best, i) => (Math.abs(verts[i][1]) > Math.abs(best[1]) ? verts[i] : best),
            verts[idx[0]]
        );
    } else if (idx.length === 4) {
        // Quadrado: alinhado à aresta entre os dois primeiros vértices.
        target = scale(add(verts[idx[0]], verts[idx[1]]), 0.5);
    } else {
        // Triângulo e pentágono: o alto aponta para o primeiro vértice.
        target = verts[idx[0]];
    }
    return normalize(projectOnPlane(sub(target, center), normal));
}

function buildModel(kind: DieKind): DieModel {
    const raw = rawVertices(kind);
    const maxR = Math.max(...raw.map(length));
    const radius = DIE_RADIUS[kind];
    const vertices = raw.map((v) => scale(v, radius / maxR));
    const hull = hullFaces(vertices);

    const faces: DieFace[] = hull.map((f, index) => {
        const center = scale(
            f.vertices.reduce<Vec3>((acc, i) => add(acc, vertices[i]), [0, 0, 0]),
            1 / f.vertices.length
        );
        const up = faceUp(kind, vertices, f.vertices, center, f.normal);
        return {
            index,
            vertices: f.vertices,
            normal: f.normal,
            center,
            up,
            right: cross(up, f.normal),
            value: 0,
            label: '',
        };
    });

    const edgeKeys = new Set<string>();
    const edges: [number, number][] = [];
    for (const face of faces) {
        face.vertices.forEach((a, i) => {
            const b = face.vertices[(i + 1) % face.vertices.length];
            const key = a < b ? `${a}-${b}` : `${b}-${a}`;
            if (edgeKeys.has(key)) return;
            edgeKeys.add(key);
            edges.push(a < b ? [a, b] : [b, a]);
        });
    }

    const values = valuesFor(kind);
    if (kind === 'd4') {
        // d4 à moda real: cada vértice tem um valor, impresso no canto de cada face
        // que o toca; vale o número do vértice de cima.
        return {
            kind,
            sides: 4,
            vertices,
            faces: faces.map((f) => ({
                ...f,
                label: f.vertices.map((v) => String(values[v])).join(' '),
            })),
            edges,
            restOn: 'vertex',
            vertexValues: values,
            radius,
        };
    }

    // Faces opostas (normais antiparalelas) recebem valores que somam o mesmo total
    // (N + 1 nos dados de 1 a N; 90 nas dezenas; 9 nas unidades).
    const assigned = new Array<number | null>(faces.length).fill(null);
    let next = 0;
    for (const face of faces) {
        if (assigned[face.index] !== null) continue;
        const opposite = faces.find((g) => dot(g.normal, face.normal) < -1 + 1e-9);
        if (!opposite) throw new Error(`Face ${face.index} do ${kind} sem oposta.`);
        assigned[face.index] = values[next];
        assigned[opposite.index] = values[values.length - 1 - next];
        next += 1;
    }

    return {
        kind,
        sides: values.length,
        vertices,
        faces: faces.map((f) => {
            const value = assigned[f.index] ?? 0;
            return { ...f, value, label: labelFor(kind, value) };
        }),
        edges,
        restOn: 'face',
        radius,
    };
}

const modelCache = new Map<DieKind, DieModel>();

export function getDieModel(kind: DieKind): DieModel {
    let model = modelCache.get(kind);
    if (!model) {
        model = buildModel(kind);
        modelCache.set(kind, model);
    }
    return model;
}

/* ------------------------------------------------ rótulos desenhados nas faces */

export interface FaceGlyph {
    text: string;
    /** Posição no plano da face (x = right, y = up), relativa ao centro da face. */
    x: number;
    y: number;
    /** Giro anti-horário do número no plano da face (0 = em pé). */
    angle: number;
    /** Altura nominal da fonte, em unidades da face. */
    size: number;
    /** Largura máxima do número; números mais largos encolhem. */
    maxWidth: number;
    /** 6 e 9 sublinhados, para não confundir de cabeça para baixo. */
    underline: boolean;
}

/** Coordenadas 2D dos vértices da face no próprio plano (x = right, y = up). */
export function faceLocalPolygon(model: DieModel, face: DieFace): Vec2[] {
    return face.vertices.map((i) => {
        const p = sub(model.vertices[i], face.center);
        return [dot(p, face.right), dot(p, face.up)] as Vec2;
    });
}

/** Distância do centro até a aresta mais próxima (raio inscrito no polígono). */
function inradius2D(poly: readonly Vec2[]): number {
    let best = Infinity;
    poly.forEach((a, i) => {
        const b = poly[(i + 1) % poly.length];
        const ex = b[0] - a[0];
        const ey = b[1] - a[1];
        const dist = Math.abs(ex * -a[1] - ey * -a[0]) / Math.hypot(ex, ey);
        best = Math.min(best, dist);
    });
    return best;
}

const needsUnderline = (text: string) => text === '6' || text === '9';

export function faceGlyphs(model: DieModel, face: DieFace): FaceGlyph[] {
    const poly = faceLocalPolygon(model, face);
    const rho = inradius2D(poly);

    if (model.kind === 'd4') {
        // Número em cada canto, com o alto apontando para o canto.
        return face.vertices.map((vertex, i) => {
            const [px, py] = poly[i];
            const dist = Math.hypot(px, py);
            const dx = px / dist;
            const dy = py / dist;
            const text = String(model.vertexValues?.[vertex] ?? '');
            return {
                text,
                x: dx * rho * 1.02,
                y: dy * rho * 1.02,
                angle: Math.atan2(-dx, dy),
                size: rho * 0.78,
                maxWidth: rho * 0.9,
                underline: false,
            };
        });
    }

    const text = face.label;
    const underline = needsUnderline(text);
    if (isD10Kind(model.kind)) {
        // Pipa do d10: número na parte larga, logo acima da linha entre os vértices laterais.
        const ys = poly.map((p) => p[1]);
        const top = Math.max(...ys);
        const sides = poly.filter((p) => p[1] !== top && p[1] !== Math.min(...ys));
        const sideY = sides.reduce((acc, p) => acc + p[1], 0) / Math.max(1, sides.length);
        const halfWidth = Math.max(...sides.map((p) => Math.abs(p[0])), rho);
        return [
            {
                text,
                x: 0,
                y: sideY + 0.16 * (top - sideY),
                angle: 0,
                size: halfWidth * (text.length > 1 ? 0.78 : 0.92),
                maxWidth: halfWidth * 1.3,
                underline,
            },
        ];
    }
    if (poly.length === 3) {
        return [
            {
                text,
                x: 0,
                y: -0.1 * rho,
                angle: 0,
                size: rho * 1.12,
                maxWidth: rho * 1.62,
                underline,
            },
        ];
    }
    if (poly.length === 4) {
        return [{ text, x: 0, y: 0, angle: 0, size: rho * 1.18, maxWidth: rho * 1.5, underline }];
    }
    return [{ text, x: 0, y: 0, angle: 0, size: rho * 0.98, maxWidth: rho * 1.4, underline }];
}

/* ------------------------------------------------------------------- atlas UV */

export interface AtlasCell {
    faceIndex: number;
    /** Canto superior esquerdo da célula, em px do canvas. */
    originX: number;
    originY: number;
    /** Centro da face na célula, em px do canvas (y para baixo). */
    centerX: number;
    centerY: number;
    polygonPx: Vec2[];
    /** UV do polígono (v para cima, como o three lê um CanvasTexture com flipY). */
    polygonUv: Vec2[];
}

export interface AtlasLayout {
    cellPx: number;
    cols: number;
    rows: number;
    width: number;
    height: number;
    /** Escala única do atlas: px por unidade de mundo na face. */
    pxPerUnit: number;
    cells: AtlasCell[];
}

/**
 * Cada face ganha uma célula própria do atlas, com projeção planar na base
 * (right, up) da face: o número desenhado em pé na célula aparece em pé na face.
 */
export function atlasLayout(model: DieModel, cellPx = 256, gutterPx = 14): AtlasLayout {
    const count = model.faces.length;
    const cols = Math.ceil(Math.sqrt(count));
    const rows = Math.ceil(count / cols);
    const width = cols * cellPx;
    const height = rows * cellPx;
    const polys = model.faces.map((f) => faceLocalPolygon(model, f));
    const maxR = Math.max(...polys.flat().map(([x, y]) => Math.hypot(x, y)));
    const pxPerUnit = (cellPx / 2 - gutterPx) / maxR;

    const cells = model.faces.map((face, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const originX = col * cellPx;
        const originY = row * cellPx;
        const centerX = originX + cellPx / 2;
        const centerY = originY + cellPx / 2;
        const polygonPx = polys[i].map(
            ([x, y]) => [centerX + x * pxPerUnit, centerY - y * pxPerUnit] as Vec2
        );
        const polygonUv = polygonPx.map(([px, py]) => [px / width, 1 - py / height] as Vec2);
        return { faceIndex: face.index, originX, originY, centerX, centerY, polygonPx, polygonUv };
    });

    return { cellPx, cols, rows, width, height, pxPerUnit, cells };
}

export interface DieGeometryArrays {
    positions: Float32Array;
    normals: Float32Array;
    uvs: Float32Array;
    /** Pares de pontos das arestas reais do poliedro, para LineSegments. */
    edgePositions: Float32Array;
    triangleCount: number;
}

/** Triangula cada face em leque (faces convexas), com normal chapada e UV do atlas. */
export function buildGeometryArrays(model: DieModel, atlas: AtlasLayout): DieGeometryArrays {
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    model.faces.forEach((face, fi) => {
        const cell = atlas.cells[fi];
        for (let i = 1; i < face.vertices.length - 1; i += 1) {
            for (const corner of [0, i, i + 1]) {
                positions.push(...model.vertices[face.vertices[corner]]);
                normals.push(...face.normal);
                uvs.push(...cell.polygonUv[corner]);
            }
        }
    });
    const edgePositions: number[] = [];
    for (const [a, b] of model.edges)
        edgePositions.push(...model.vertices[a], ...model.vertices[b]);
    return {
        positions: new Float32Array(positions),
        normals: new Float32Array(normals),
        uvs: new Float32Array(uvs),
        edgePositions: new Float32Array(edgePositions),
        triangleCount: positions.length / 9,
    };
}

/* ---------------------------------------------------------- orientação final */

/** Direção da mesa que aparece "para cima" na tela (TABLE_CAMERA.up). */
const SCREEN_UP_ON_TABLE: Vec3 = [0, 0, -1];

const D4_YAW_DAMPING = 0.35;

/**
 * Quaternion de repouso para o valor: a face do valor virada para +Y com o
 * número em pé para a câmera; no d4, o vértice do valor em +Y e uma face
 * inclinada para a câmera. `yaw` gira em torno de Y (pequeno, para não ficar
 * tudo alinhado).
 */
export function restQuaternion(model: DieModel, value: number, yaw = 0): Quat {
    const yawQ = quatFromAxisAngle([0, 1, 0], yaw);
    if (model.restOn === 'vertex') {
        const vertex = model.vertexValues?.indexOf(value) ?? -1;
        if (vertex < 0) throw new Error(`Valor ${value} fora do ${model.kind}.`);
        const apex = normalize(model.vertices[vertex]);
        const front = model.faces.find((f) => f.vertices.includes(vertex));
        if (!front) throw new Error(`Vértice ${vertex} do ${model.kind} sem face.`);
        const lean = normalize(projectOnPlane(front.normal, apex));
        // Visto a pino, as faces do d4 encurtam cerca de 3x e amplificam o giro: aqui ele é reduzido.
        const toCamera = rotateVec(quatFromAxisAngle([0, 1, 0], yaw * D4_YAW_DAMPING), [0, 0, 1]);
        return quatFromBases(
            [cross(apex, lean), apex, lean],
            [cross([0, 1, 0], toCamera), [0, 1, 0], toCamera]
        );
    }
    const face = model.faces.find((f) => f.value === value);
    if (!face) throw new Error(`Valor ${value} fora do ${model.kind}.`);
    const screenUp = rotateVec(yawQ, SCREEN_UP_ON_TABLE);
    return quatFromBases(
        [face.right, face.normal, face.up],
        [cross(screenUp, [0, 1, 0]), [0, 1, 0], screenUp]
    );
}

/** Leitura independente do valor de cima (face mais alta, ou vértice mais alto no d4). */
export function topValue(model: DieModel, q: Quat): number {
    if (model.restOn === 'vertex') {
        let best = 0;
        model.vertices.forEach((v, i) => {
            if (rotateVec(q, v)[1] > rotateVec(q, model.vertices[best])[1]) best = i;
        });
        return model.vertexValues?.[best] ?? 0;
    }
    let bestFace = model.faces[0];
    for (const f of model.faces) {
        if (rotateVec(q, f.normal)[1] > rotateVec(q, bestFace.normal)[1]) bestFace = f;
    }
    return bestFace.value;
}

/** Até este ângulo entre a vertical e a direção da câmera, o dado fica deitado reto. */
export const VIEW_FREE_ANGLE = (10 * Math.PI) / 180;

/**
 * Repouso visto pela câmera: a face do resultado (no d4, o vértice) fica de
 * frente para a lente. Perto do centro o dado fica deitado reto; nas bordas,
 * onde a câmera o veria de lado, ele inclina só o que passa de VIEW_FREE_ANGLE,
 * e a face do resultado continua sendo a mais visível e em pé. O d4 inclina o
 * ângulo inteiro: as faces íngremes amplificam qualquer desvio da perspectiva.
 */
export function settledQuaternion(
    model: DieModel,
    value: number,
    yaw: number,
    x: number,
    z: number,
    cam: TableCamera = TABLE_CAMERA
): Quat {
    const rest = restQuaternion(model, value, yaw);
    const toCamera = normalize(sub(cam.position, [x, 0, z]));
    const excess =
        Math.acos(Math.min(1, Math.max(-1, toCamera[1]))) -
        (model.restOn === 'vertex' ? 0 : VIEW_FREE_ANGLE);
    if (!(excess > 1e-6)) return rest;
    const axis = normalize(cross([0, 1, 0], toCamera));
    return quatMultiply(quatFromAxisAngle(axis, excess), rest);
}

/** Altura do centro acima da mesa para o dado não afundar: −menor y dos vértices girados. */
export function supportHeight(model: DieModel, q: Quat, dieScale = 1): number {
    let minY = Infinity;
    for (const v of model.vertices) minY = Math.min(minY, rotateVec(q, v)[1]);
    return -minY * dieScale;
}

/* ------------------------------------------------- corpos físicos da rolagem */

export interface DieBody {
    kind: DieKind;
    /** Valor que este corpo mostra (no d100: dezena ou unidade). */
    value: number;
    /** Índice do dado em DiceRollResult.dice. */
    rollIndex: number;
    /** Corpos do mesmo dado (o par do d100) dividem o grupo. */
    group: number;
    dropped: boolean;
    highlight: 'crit' | 'fumble' | null;
}

export function splitD100(value: number): { tens: number; units: number } {
    return { tens: (Math.floor(value / 10) % 10) * 10, units: value % 10 };
}

/** 00 + 0 vale 100, como na mesa. */
export function joinD100(tens: number, units: number): number {
    const sum = tens + units;
    return sum === 0 ? 100 : sum;
}

const KIND_BY_SIDES: Partial<Record<number, DieKind>> = {
    4: 'd4',
    6: 'd6',
    8: 'd8',
    10: 'd10',
    12: 'd12',
    20: 'd20',
};

export function bodiesForRoll(dice: readonly RolledDieResult[]): DieBody[] {
    const bodies: DieBody[] = [];
    dice.forEach((die, rollIndex) => {
        const dropped = Boolean(die.dropped);
        const highlight =
            die.sides === 20 && !dropped
                ? die.value === 20
                    ? 'crit'
                    : die.value === 1
                      ? 'fumble'
                      : null
                : null;
        if (die.sides === 100) {
            const { tens, units } = splitD100(die.value);
            bodies.push({
                kind: 'd100-dezenas',
                value: tens,
                rollIndex,
                group: rollIndex,
                dropped,
                highlight: null,
            });
            bodies.push({
                kind: 'd100-unidades',
                value: units,
                rollIndex,
                group: rollIndex,
                dropped,
                highlight: null,
            });
            return;
        }
        const kind = KIND_BY_SIDES[die.sides];
        if (!kind) return;
        bodies.push({ kind, value: die.value, rollIndex, group: rollIndex, dropped, highlight });
    });
    return bodies;
}

/* -------------------------------------------------------------------- câmera */

export interface TableCamera {
    position: Vec3;
    target: Vec3;
    /** Direção do mundo que aparece para cima na tela (como camera.up no three). */
    up: Vec3;
    /** Campo de visão vertical, em graus (como PerspectiveCamera.fov). */
    fov: number;
    near: number;
    far: number;
}

/**
 * Câmera a pino sobre a mesa, como no Dice So Nice: olha reto para baixo, com o
 * fundo da mesa (−Z) no alto da tela. Lente fechada e câmera alta deixam pouca
 * distorção nas bordas, então a face de cima é a que se lê de frente.
 */
export const TABLE_CAMERA: TableCamera = {
    position: [0, 22, 0],
    target: [0, 0, 0],
    up: [0, 0, -1],
    fov: 24,
    near: 1,
    far: 60,
};

function cameraBasis(cam: TableCamera) {
    const forward = normalize(sub(cam.target, cam.position));
    const right = normalize(cross(forward, cam.up));
    const up = cross(right, forward);
    return { forward, right, up };
}

/** Projeção para coordenadas normalizadas da tela (−1..1, y para cima). */
export function projectToNdc(cam: TableCamera, aspect: number, p: Vec3): Vec2 {
    const { forward, right, up } = cameraBasis(cam);
    const v = sub(p, cam.position);
    const tanHalf = Math.tan((cam.fov * Math.PI) / 360);
    const depth = dot(v, forward);
    return [dot(v, right) / (depth * tanHalf * aspect), dot(v, up) / (depth * tanHalf)];
}

/** Ponto da mesa (plano y = planeY) visto num ponto da tela. */
export function ndcToTable(cam: TableCamera, aspect: number, ndc: Vec2, planeY = 0): Vec3 {
    const { forward, right, up } = cameraBasis(cam);
    const tanHalf = Math.tan((cam.fov * Math.PI) / 360);
    const dir = normalize(
        add(forward, add(scale(right, ndc[0] * tanHalf * aspect), scale(up, ndc[1] * tanHalf)))
    );
    const t = (planeY - cam.position[1]) / dir[1];
    return add(cam.position, scale(dir, t));
}

export interface TableRect {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
}

export interface ScreenInsets {
    top: number;
    right: number;
    bottom: number;
    left: number;
}

/**
 * Retângulo da mesa que cabe na área livre da tela (fora da HUD). A área vista
 * é um trapézio (mais largo no fundo); fica o retângulo inscrito.
 */
export function tableRectForViewport(
    cam: TableCamera,
    width: number,
    height: number,
    insets: ScreenInsets,
    planeY = 0
): TableRect {
    const aspect = width / Math.max(1, height);
    const toNdc = (px: number, py: number): Vec2 => [(px / width) * 2 - 1, 1 - (py / height) * 2];
    const left = Math.min(insets.left, width * 0.45);
    const right = Math.max(width - insets.right, width * 0.55);
    const top = Math.min(insets.top, height * 0.45);
    const bottom = Math.max(height - insets.bottom, height * 0.55);
    const tl = ndcToTable(cam, aspect, toNdc(left, top), planeY);
    const tr = ndcToTable(cam, aspect, toNdc(right, top), planeY);
    const bl = ndcToTable(cam, aspect, toNdc(left, bottom), planeY);
    const br = ndcToTable(cam, aspect, toNdc(right, bottom), planeY);
    return {
        minX: Math.max(tl[0], bl[0]),
        maxX: Math.min(tr[0], br[0]),
        minZ: Math.max(tl[2], tr[2]),
        maxZ: Math.min(bl[2], br[2]),
    };
}

/* -------------------------------------------------------- layout na mesa */

/** Gerador determinístico (mulberry32): a mesma semente repete o lançamento. */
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

export interface BodyPlacement {
    x: number;
    z: number;
    yaw: number;
}

export interface TableLayout {
    placements: BodyPlacement[];
    /** Escala comum dos dados (1 = tamanho cheio; diminui quando são muitos). */
    scale: number;
    /** Raio de colisão de cada corpo já na escala (o maior raio entre os dados). */
    bodyRadius: number;
}

export const MIN_DIE_SCALE = 0.3;
const CELL_GAP = 0.22;
const MAX_YAW = 0.2;

/**
 * Espalha os corpos numa grade com folga e sorteio dentro de cada célula.
 * O sorteio fica limitado à folga, então dois dados nunca se sobrepõem; o par
 * do d100 ocupa duas células vizinhas da mesma linha.
 */
export function layoutBodies(
    bodies: readonly DieBody[],
    rect: TableRect,
    seed: number
): TableLayout {
    const random = seededRandom(seed);
    const width = Math.max(0.01, rect.maxX - rect.minX);
    const depth = Math.max(0.01, rect.maxZ - rect.minZ);
    const maxR = Math.max(0.5, ...bodies.map((b) => getDieModel(b.kind).radius));

    const groups: number[][] = [];
    bodies.forEach((b, i) => {
        const last = groups[groups.length - 1];
        if (last && bodies[last[0]].group === b.group) last.push(i);
        else groups.push([i]);
    });

    const packRows = (cols: number) => {
        const rows: number[][][] = [[]];
        let used = 0;
        for (const g of groups) {
            if (used + g.length > cols && used > 0) {
                rows.push([]);
                used = 0;
            }
            rows[rows.length - 1].push(g);
            used += g.length;
        }
        return rows;
    };

    let dieScale = 1;
    let rows = packRows(1);
    for (;;) {
        const cell = (2 * maxR + CELL_GAP) * dieScale;
        const cols = Math.max(2, Math.floor(width / cell));
        const maxRows = Math.max(1, Math.floor(depth / cell));
        rows = packRows(cols);
        const fits = rows.length <= maxRows && cols * cell <= width + 1e-9;
        if (fits || dieScale <= MIN_DIE_SCALE) break;
        dieScale = Math.max(MIN_DIE_SCALE, dieScale * 0.94);
    }

    const bodyRadius = maxR * dieScale;
    const cellMin = (2 * maxR + CELL_GAP) * dieScale;
    const widest = Math.max(1, ...rows.map((r) => r.reduce((acc, g) => acc + g.length, 0)));
    const spacingX = Math.max(cellMin, Math.min(width / widest, cellMin * 1.7));
    const spacingZ = Math.max(cellMin, Math.min(depth / rows.length, cellMin * 1.7));
    const jitterX = Math.max(0, 0.45 * (spacingX - 2 * bodyRadius));
    const jitterZ = Math.max(0, 0.45 * (spacingZ - 2 * bodyRadius));
    const centerX = (rect.minX + rect.maxX) / 2;
    const centerZ = (rect.minZ + rect.maxZ) / 2;

    const placements: BodyPlacement[] = new Array(bodies.length);
    rows.forEach((row, r) => {
        const slots = row.reduce((acc, g) => acc + g.length, 0);
        const slack = Math.max(0, (width - slots * spacingX) / 2);
        const shift = (random() * 2 - 1) * Math.min(slack, spacingX * 0.35);
        const z = centerZ + (r - (rows.length - 1) / 2) * spacingZ;
        let slot = 0;
        for (const g of row) {
            const jx = (random() * 2 - 1) * jitterX;
            const jz = (random() * 2 - 1) * jitterZ;
            for (const bodyIndex of g) {
                placements[bodyIndex] = {
                    x: centerX + shift + (slot - (slots - 1) / 2) * spacingX + jx,
                    z: z + jz,
                    yaw: (random() * 2 - 1) * MAX_YAW,
                };
                slot += 1;
            }
        }
    });

    return { placements, scale: dieScale, bodyRadius };
}

/* -------------------------------------------------------------- lançamento */

export interface Pose {
    position: Vec3;
    quaternion: Quat;
}

export interface ThrowPlan {
    kind: DieKind;
    value: number;
    scale: number;
    final: Pose;
    /** Posição horizontal no início, antes da aproximação. */
    startX: number;
    startZ: number;
    spinAxisA: Vec3;
    spinA: number;
    spinAxisB: Vec3;
    spinB: number;
    /** Fator da altura dos quiques (variação entre dados). */
    hop: number;
}

export const THROW_DURATION_MS = 1650;
/** Instante (0..1) em que o último quique termina; daí em diante o dado só assenta. */
export const LANDED_AT = 0.66;

const DROP_END = 0.2;
const HOPS: readonly { dur: number; height: number }[] = [
    { dur: 0.21, height: 1.05 },
    { dur: 0.15, height: 0.4 },
    { dur: 0.1, height: 0.13 },
];
const START_HEIGHT = 3.1;
/** No início a formação está mais aberta e se fecha até o layout final. */
const START_SPREAD = 1.35;

const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Altura do arco de quique acima do apoio, em t ∈ [0, 1]. */
export function hopHeight(t: number, hop = 1): number {
    if (t < DROP_END) {
        const u = clamp01(t / DROP_END);
        return START_HEIGHT * hop * (1 - u * u);
    }
    let t0 = DROP_END;
    for (const h of HOPS) {
        if (t < t0 + h.dur) {
            const u = (t - t0) / h.dur;
            return 4 * h.height * hop * u * (1 - u);
        }
        t0 += h.dur;
    }
    return 0;
}

const randomAxis = (random: () => number): Vec3 => {
    const theta = random() * Math.PI * 2;
    const y = random() * 2 - 1;
    const r = Math.sqrt(1 - y * y);
    return [r * Math.cos(theta), y, r * Math.sin(theta)];
};

/**
 * Plano do lançamento. A rolagem já foi decidida (diceSoNice.ts): aqui só se
 * escolhe de onde os dados vêm e como giram até mostrar o valor.
 * Todos usam o mesmo vetor e a mesma suavização na horizontal, com a formação
 * se fechando até o layout final: a distância entre dois dados nunca fica menor
 * que a final, e no fim nenhum se sobrepõe.
 */
export function planThrow(bodies: readonly DieBody[], rect: TableRect, seed: number): ThrowPlan[] {
    const layout = layoutBodies(bodies, rect, seed);
    const random = seededRandom(seed ^ 0x9e3779b9);
    const side = random() < 0.5 ? -1 : 1;
    const throwX = side * (2.2 + random() * 2.2);
    const throwZ = 5.5 + random() * 2;
    const centerX = (rect.minX + rect.maxX) / 2;
    const centerZ = (rect.minZ + rect.maxZ) / 2;

    return bodies.map((body, i) => {
        const model = getDieModel(body.kind);
        const place = layout.placements[i];
        const quaternion = settledQuaternion(model, body.value, place.yaw, place.x, place.z);
        const final: Pose = {
            position: [place.x, supportHeight(model, quaternion, layout.scale), place.z],
            quaternion,
        };
        return {
            kind: body.kind,
            value: body.value,
            scale: layout.scale,
            final,
            startX: centerX + (place.x - centerX) * START_SPREAD + throwX,
            startZ: centerZ + (place.z - centerZ) * START_SPREAD + throwZ,
            spinAxisA: randomAxis(random),
            spinA: Math.PI * 2 * (2 + random() * 1.6),
            spinAxisB: randomAxis(random),
            spinB: Math.PI * 2 * (0.6 + random() * 0.8),
            hop: 0.82 + random() * 0.36,
        };
    });
}

/** Saída do dado descartado (vantagem/desvantagem) depois que ele assenta. */
export const DROP_OUT_MS = 600;

/**
 * Escala relativa do descartado `ms` depois de assentar: 1 → 0 suave em
 * DROP_OUT_MS; 0 daí em diante (e para ms inválido, ele já saiu da mesa).
 */
export function dropOutScale(ms: number): number {
    if (Number.isNaN(ms)) return 0;
    const u = clamp01(ms / DROP_OUT_MS);
    return 1 - u * u * (3 - 2 * u);
}

/**
 * Pose do dado no instante t ∈ [0, 1] da animação. Em t ≥ 1 (ou t inválido)
 * devolve exatamente a pose final do plano.
 */
export function poseAt(plan: ThrowPlan, t: number): Pose {
    if (!(t < 1)) return plan.final;
    const time = Math.max(0, t);
    const move = easeOutCubic(clamp01(time / 0.8));
    const settle = easeOutCubic(clamp01(time / 0.86));
    const rest = 1 - settle;
    const quaternion = quatMultiply(
        quatMultiply(plan.final.quaternion, quatFromAxisAngle(plan.spinAxisA, plan.spinA * rest)),
        quatFromAxisAngle(plan.spinAxisB, plan.spinB * rest)
    );
    const model = getDieModel(plan.kind);
    const x = plan.startX + (plan.final.position[0] - plan.startX) * move;
    const z = plan.startZ + (plan.final.position[2] - plan.startZ) * move;
    const hopScale = 0.6 + 0.4 * plan.scale;
    const y = supportHeight(model, quaternion, plan.scale) + hopHeight(time, plan.hop) * hopScale;
    return { position: [x, y, z], quaternion };
}
