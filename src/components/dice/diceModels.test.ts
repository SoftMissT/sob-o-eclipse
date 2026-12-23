import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { parseDiceFormula, rollParsedFormula, type RolledDieResult } from '../../utils/diceSoNice';
import {
    DIE_KINDS,
    LANDED_AT,
    MIN_DIE_SCALE,
    TABLE_CAMERA,
    add,
    atlasLayout,
    bodiesForRoll,
    buildGeometryArrays,
    cross,
    DROP_OUT_MS,
    d10RingHeight,
    dot,
    dropOutScale,
    faceGlyphs,
    getDieModel,
    joinD100,
    layoutBodies,
    normalize,
    planThrow,
    poseAt,
    projectToNdc,
    quatLength,
    restQuaternion,
    settledQuaternion,
    rotateVec,
    scale,
    seededRandom,
    splitD100,
    sub,
    supportHeight,
    tableRectForViewport,
    topValue,
    type DieBody,
    type DieKind,
    type DieModel,
    type Quat,
    type TableRect,
    type Vec3,
} from './diceModels';

const EXPECTED: Record<
    DieKind,
    { faces: number; vertices: number; edges: number; values: number[]; labels: string[] }
> = {
    d4: { faces: 4, vertices: 4, edges: 6, values: [1, 2, 3, 4], labels: ['1', '2', '3', '4'] },
    d6: { faces: 6, vertices: 8, edges: 12, values: range(1, 6), labels: range(1, 6).map(String) },
    d8: { faces: 8, vertices: 6, edges: 12, values: range(1, 8), labels: range(1, 8).map(String) },
    d10: {
        faces: 10,
        vertices: 12,
        edges: 20,
        values: range(1, 10),
        labels: range(1, 10).map(String),
    },
    d12: {
        faces: 12,
        vertices: 20,
        edges: 30,
        values: range(1, 12),
        labels: range(1, 12).map(String),
    },
    d20: {
        faces: 20,
        vertices: 12,
        edges: 30,
        values: range(1, 20),
        labels: range(1, 20).map(String),
    },
    'd100-dezenas': {
        faces: 10,
        vertices: 12,
        edges: 20,
        values: range(0, 9).map((v) => v * 10),
        labels: ['00', '10', '20', '30', '40', '50', '60', '70', '80', '90'],
    },
    'd100-unidades': {
        faces: 10,
        vertices: 12,
        edges: 20,
        values: range(0, 9),
        labels: range(0, 9).map(String),
    },
};

/** Soma de faces opostas em cada dado de faces (N + 1 nos dados de 1 a N). */
const OPPOSITE_SUM: Partial<Record<DieKind, number>> = {
    d6: 7,
    d8: 9,
    d10: 11,
    d12: 13,
    d20: 21,
    'd100-dezenas': 90,
    'd100-unidades': 9,
};

function range(from: number, to: number): number[] {
    return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

function valuesOf(model: DieModel): number[] {
    return model.restOn === 'vertex'
        ? [...(model.vertexValues ?? [])]
        : model.faces.map((f) => f.value);
}

const ASPECT = 1440 / 836;

/** Direção na tela (NDC) de um vetor da face, com o dado na pose dada. */
function screenDir(
    position: Vec3,
    q: Quat,
    local: Vec3,
    dir: Vec3,
    dieScale = 1
): [number, number] {
    const p0 = add(position, scale(rotateVec(q, local), dieScale));
    const p1 = add(p0, scale(rotateVec(q, dir), 0.05));
    const a = projectToNdc(TABLE_CAMERA, ASPECT, p0);
    const b = projectToNdc(TABLE_CAMERA, ASPECT, p1);
    // NDC x vai de −1 a 1 na largura: corrige o aspecto para medir ângulos reais.
    return [(b[0] - a[0]) * ASPECT, b[1] - a[1]];
}

const angleFromScreenUp = ([dx, dy]: [number, number]) => Math.abs(Math.atan2(dx, dy));

const RECT: TableRect = tableRectForViewport(TABLE_CAMERA, 1440, 836, {
    top: 70,
    right: 300,
    bottom: 150,
    left: 270,
});
const SPOTS: Vec3[] = [
    [0, 0, 0],
    [RECT.minX + 0.8, 0, RECT.minZ + 0.8],
    [RECT.maxX - 0.8, 0, RECT.maxZ - 0.8],
];

describe('modelos dos dados: faces, rótulos e geometria', () => {
    it.each(DIE_KINDS)('%s tem o número certo de faces, vértices e arestas', (kind) => {
        const model = getDieModel(kind);
        expect(model.faces).toHaveLength(EXPECTED[kind].faces);
        expect(model.vertices).toHaveLength(EXPECTED[kind].vertices);
        expect(model.edges).toHaveLength(EXPECTED[kind].edges);
        expect(model.sides).toBe(EXPECTED[kind].values.length);
    });

    it.each(DIE_KINDS)('%s: os rótulos cobrem exatamente o conjunto esperado', (kind) => {
        const model = getDieModel(kind);
        expect(valuesOf(model).sort((a, b) => a - b)).toEqual(EXPECTED[kind].values);
        if (model.restOn === 'vertex') {
            // d4: cada face mostra, nos cantos, o valor de cada um dos seus três vértices.
            for (const face of model.faces) {
                const glyphs = faceGlyphs(model, face)
                    .map((g) => g.text)
                    .sort();
                expect(glyphs).toEqual(
                    face.vertices.map((v) => String(model.vertexValues?.[v])).sort()
                );
            }
        } else {
            expect(model.faces.map((f) => f.label).sort()).toEqual(
                [...EXPECTED[kind].labels].sort()
            );
            for (const face of model.faces) {
                expect(faceGlyphs(model, face).map((g) => g.text)).toEqual([face.label]);
            }
        }
    });

    it.each(Object.entries(OPPOSITE_SUM) as [DieKind, number][])(
        '%s: faces opostas somam %i',
        (kind, sum) => {
            const model = getDieModel(kind);
            for (const face of model.faces) {
                const opposite = model.faces.filter((g) => dot(g.normal, face.normal) < -0.9999);
                expect(opposite).toHaveLength(1);
                expect(face.value + opposite[0].value).toBe(sum);
            }
        }
    );

    it.each(DIE_KINDS)('%s: faces planas, convexas e com a frente para fora', (kind) => {
        const model = getDieModel(kind);
        for (const face of model.faces) {
            const [a, b, c] = face.vertices.map((i) => model.vertices[i]);
            expect(dot(cross(sub(b, a), sub(c, a)), face.normal)).toBeGreaterThan(0);
            expect(dot(face.normal, face.center)).toBeGreaterThan(0);
            const d = dot(face.normal, a);
            for (const i of face.vertices) {
                expect(Math.abs(dot(face.normal, model.vertices[i]) - d)).toBeLessThan(1e-9);
            }
            // Nenhum outro vértice à frente do plano da face (casco convexo).
            for (const v of model.vertices)
                expect(dot(face.normal, v)).toBeLessThanOrEqual(d + 1e-9);
            // Base da face ortonormal, com right = up × normal.
            expect(Math.abs(dot(face.up, face.normal))).toBeLessThan(1e-9);
            expect(dot(face.right, cross(face.up, face.normal))).toBeCloseTo(1, 9);
        }
    });

    it('d10: trapezoedro pentagonal com dois ápices, anel em zigue-zague e pipas planas', () => {
        const model = getDieModel('d10');
        const ys = model.vertices.map((v) => v[1]);
        const apex = Math.max(...ys);
        expect(Math.min(...ys)).toBeCloseTo(-apex, 12);
        const ring = model.vertices.filter((v) => Math.abs(v[1]) < apex - 1e-9);
        expect(ring).toHaveLength(10);
        const ringRadius = Math.hypot(ring[0][0], ring[0][2]);
        const z0 = d10RingHeight(apex / ringRadius) * ringRadius;
        // Metade do anel em +z0 e metade em −z0, alternando.
        expect(ring.filter((v) => Math.abs(v[1] - z0) < 1e-9)).toHaveLength(5);
        expect(ring.filter((v) => Math.abs(v[1] + z0) < 1e-9)).toHaveLength(5);
        expect(d10RingHeight(1)).toBeCloseTo(
            (1 - Math.cos(Math.PI / 5)) / (1 + Math.cos(Math.PI / 5)),
            15
        );
        for (const face of model.faces) expect(face.vertices).toHaveLength(4);
    });

    it.each(DIE_KINDS)(
        '%s: o UV de cada face fica na própria célula e não sai espelhado',
        (kind) => {
            const model = getDieModel(kind);
            const atlas = atlasLayout(model);
            atlas.cells.forEach((cell) => {
                const uv = cell.polygonUv;
                let area = 0;
                uv.forEach(([u0, v0], i) => {
                    const [u1, v1] = uv[(i + 1) % uv.length];
                    area += u0 * v1 - u1 * v0;
                });
                // CCW visto de fora + flipY do CanvasTexture => área positiva no UV (sem espelho).
                expect(area).toBeGreaterThan(0);
                for (const [px, py] of cell.polygonPx) {
                    expect(px).toBeGreaterThanOrEqual(cell.originX);
                    expect(px).toBeLessThanOrEqual(cell.originX + atlas.cellPx);
                    expect(py).toBeGreaterThanOrEqual(cell.originY);
                    expect(py).toBeLessThanOrEqual(cell.originY + atlas.cellPx);
                }
            });
            const geo = buildGeometryArrays(model, atlas);
            const triangles = model.faces.reduce((acc, f) => acc + f.vertices.length - 2, 0);
            expect(geo.triangleCount).toBe(triangles);
            expect(geo.positions).toHaveLength(triangles * 9);
            expect(geo.normals).toHaveLength(triangles * 9);
            expect(geo.uvs).toHaveLength(triangles * 6);
            expect(geo.edgePositions).toHaveLength(model.edges.length * 6);
            expect([...geo.positions, ...geo.uvs].every(Number.isFinite)).toBe(true);
        }
    );

    it('6 e 9 saem sublinhados; os demais números não', () => {
        for (const kind of DIE_KINDS) {
            const model = getDieModel(kind);
            for (const face of model.faces) {
                for (const g of faceGlyphs(model, face)) {
                    expect(g.underline).toBe(g.text === '6' || g.text === '9');
                }
            }
        }
    });
});

describe('orientação final: o valor rolado fica para cima e legível', () => {
    it.each(DIE_KINDS)('%s: para todo valor, a face (ou vértice) certa aponta para +Y', (kind) => {
        const model = getDieModel(kind);
        for (const value of valuesOf(model)) {
            for (const yaw of [0, 0.2, -0.2]) {
                const q = restQuaternion(model, value, yaw);
                expect(quatLength(q)).toBeCloseTo(1, 12);
                expect(topValue(model, q)).toBe(value);

                if (model.restOn === 'vertex') {
                    const vertex = model.vertexValues!.indexOf(value);
                    const apex = rotateVec(q, model.vertices[vertex]);
                    expect(apex[0]).toBeCloseTo(0, 9);
                    expect(apex[2]).toBeCloseTo(0, 9);
                    expect(apex[1]).toBeCloseTo(model.radius, 9);
                    // Apoiado na face oposta, que fica deitada na mesa.
                    const lowest = Math.min(...model.faces.map((f) => rotateVec(q, f.normal)[1]));
                    expect(lowest).toBeCloseTo(-1, 9);
                    // Uma das faces do ápice se inclina para a câmera (+Z) e o número do ápice fica em pé.
                    const front = model.faces.find(
                        (f) => f.vertices.includes(vertex) && rotateVec(q, f.normal)[2] > 0.5
                    );
                    expect(front).toBeDefined();
                    const glyph = faceGlyphs(model, front!).find((g) => g.text === String(value))!;
                    const glyphUp: Vec3 = add(
                        scale(front!.right, -Math.sin(glyph.angle)),
                        scale(front!.up, Math.cos(glyph.angle))
                    );
                    const local = add(
                        front!.center,
                        add(scale(front!.right, glyph.x), scale(front!.up, glyph.y))
                    );
                    for (const spot of SPOTS) {
                        const pos: Vec3 = [spot[0], supportHeight(model, q), spot[2]];
                        // A pose medida é a exibida: nas bordas o dado inclina para a câmera (settledQuaternion).
                        const shown = settledQuaternion(model, value, yaw, spot[0], spot[2]);
                        expect(
                            angleFromScreenUp(screenDir(pos, shown, local, glyphUp))
                        ).toBeLessThan(0.45);
                    }
                    continue;
                }

                const face = model.faces.find((f) => f.value === value)!;
                const normal = rotateVec(q, face.normal);
                expect(normal[1]).toBeGreaterThan(0.9999);
                // Única face de cima: a segunda mais alta está bem inclinada.
                const others = model.faces
                    .filter((f) => f !== face)
                    .map((f) => rotateVec(q, f.normal)[1]);
                expect(Math.max(...others)).toBeLessThan(0.99);
                // O alto do número aponta para o alto da tela, e a direita para a direita (sem espelho).
                for (const spot of SPOTS) {
                    const pos: Vec3 = [spot[0], supportHeight(model, q), spot[2]];
                    const upOnScreen = screenDir(pos, q, face.center, face.up);
                    expect(angleFromScreenUp(upOnScreen)).toBeLessThan(0.4);
                    expect(screenDir(pos, q, face.center, face.right)[0]).toBeGreaterThan(0);
                }
            }
        }
    });

    it('o quaternion vale o mesmo no three (mesma convenção e ordem do produto)', () => {
        for (const kind of DIE_KINDS) {
            const model = getDieModel(kind);
            for (const value of valuesOf(model)) {
                const q = restQuaternion(model, value, 0.13);
                const tq = new THREE.Quaternion(q[0], q[1], q[2], q[3]);
                if (model.restOn === 'vertex') {
                    const v = model.vertices[model.vertexValues!.indexOf(value)];
                    const out = new THREE.Vector3(...v).applyQuaternion(tq).normalize();
                    expect(out.y).toBeGreaterThan(0.9999);
                } else {
                    const face = model.faces.find((f) => f.value === value)!;
                    const out = new THREE.Vector3(...face.normal).applyQuaternion(tq);
                    expect(out.y).toBeGreaterThan(0.9999);
                    const mine = rotateVec(q, face.up);
                    const theirs = new THREE.Vector3(...face.up).applyQuaternion(tq);
                    expect(theirs.x).toBeCloseTo(mine[0], 12);
                    expect(theirs.y).toBeCloseTo(mine[1], 12);
                    expect(theirs.z).toBeCloseTo(mine[2], 12);
                }
            }
        }
    });

    it('a projeção da câmera da mesa bate com a PerspectiveCamera do three', () => {
        const cam = new THREE.PerspectiveCamera(
            TABLE_CAMERA.fov,
            ASPECT,
            TABLE_CAMERA.near,
            TABLE_CAMERA.far
        );
        cam.position.set(...TABLE_CAMERA.position);
        cam.up.set(...TABLE_CAMERA.up);
        cam.lookAt(...TABLE_CAMERA.target);
        cam.updateMatrixWorld();
        for (const p of [
            [0, 0, 0],
            [3, 0.5, -2],
            [-5, 1, 2.5],
        ] as Vec3[]) {
            const ndc = projectToNdc(TABLE_CAMERA, ASPECT, p);
            const ref = new THREE.Vector3(...p).project(cam);
            expect(ndc[0]).toBeCloseTo(ref.x, 9);
            expect(ndc[1]).toBeCloseTo(ref.y, 9);
        }
    });

    it('d100: dezenas e unidades de cima reproduzem todo valor de 1 a 100 (00 + 0 = 100)', () => {
        const tensModel = getDieModel('d100-dezenas');
        const unitsModel = getDieModel('d100-unidades');
        for (let v = 1; v <= 100; v += 1) {
            const { tens, units } = splitD100(v);
            expect(joinD100(tens, units)).toBe(v);
            const bodies = bodiesForRoll([{ sides: 100, value: v }]);
            expect(bodies.map((b) => b.kind)).toEqual(['d100-dezenas', 'd100-unidades']);
            const readTens = topValue(tensModel, restQuaternion(tensModel, bodies[0].value));
            const readUnits = topValue(unitsModel, restQuaternion(unitsModel, bodies[1].value));
            expect(joinD100(readTens, readUnits)).toBe(v);
        }
    });
});

describe('corpos da rolagem', () => {
    it('vantagem: os dois d20 aparecem e o descartado vem marcado', () => {
        const parsed = parseDiceFormula('1d20 + 3')!;
        const seq = [0.95, 0.1];
        const roll = rollParsedFormula(parsed, 'Teste', () => seq.shift() ?? 0, 'adv');
        const bodies = bodiesForRoll(roll.dice);
        expect(bodies).toHaveLength(2);
        expect(bodies.map((b) => b.dropped)).toEqual([false, true]);
        expect(bodies[0].value).toBe(20);
        expect(bodies[0].highlight).toBe('crit');
        expect(bodies[1].highlight).toBeNull();
    });

    it('20 natural e 1 natural recebem destaque; d100 vira dois corpos do mesmo grupo', () => {
        const dice: RolledDieResult[] = [
            { sides: 20, value: 1 },
            { sides: 20, value: 20 },
            { sides: 100, value: 37 },
            { sides: 6, value: 6 },
        ];
        const bodies = bodiesForRoll(dice);
        expect(bodies.map((b) => b.highlight)).toEqual(['fumble', 'crit', null, null, null]);
        expect(bodies[2].group).toBe(bodies[3].group);
        expect(bodies.map((b) => b.value)).toEqual([1, 20, 30, 7, 6]);
    });
});

const MIX: DieKind[] = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'];

function randomBodies(count: number, seed: number): DieBody[] {
    const random = seededRandom(seed);
    const dice: RolledDieResult[] = [];
    let bodies = 0;
    while (bodies < count) {
        const pick = random();
        if (pick > 0.85 && bodies + 2 <= count) {
            dice.push({ sides: 100, value: 1 + Math.floor(random() * 100) });
            bodies += 2;
        } else {
            const kind = MIX[Math.floor(random() * MIX.length)];
            const sides = Number(kind.slice(1));
            dice.push({ sides, value: 1 + Math.floor(random() * sides) });
            bodies += 1;
        }
    }
    return bodiesForRoll(dice);
}

describe('layout na mesa', () => {
    it('de 1 a 30 corpos: todos dentro da área livre e sem sobreposição', () => {
        for (let n = 1; n <= 30; n += 1) {
            const bodies = randomBodies(n, 1000 + n);
            const layout = layoutBodies(bodies, RECT, n * 7919);
            expect(layout.placements).toHaveLength(bodies.length);
            const r = layout.bodyRadius;
            for (const p of layout.placements) {
                expect(p.x - r).toBeGreaterThanOrEqual(RECT.minX - 1e-9);
                expect(p.x + r).toBeLessThanOrEqual(RECT.maxX + 1e-9);
                expect(p.z - r).toBeGreaterThanOrEqual(RECT.minZ - 1e-9);
                expect(p.z + r).toBeLessThanOrEqual(RECT.maxZ + 1e-9);
            }
            for (let i = 0; i < bodies.length; i += 1) {
                for (let j = i + 1; j < bodies.length; j += 1) {
                    const a = layout.placements[i];
                    const b = layout.placements[j];
                    expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThanOrEqual(2 * r - 1e-9);
                }
            }
        }
    });

    it('com muitos dados (12 de cada tipo), a escala diminui mas não passa do mínimo', () => {
        const dice: RolledDieResult[] = [];
        for (const sides of [4, 6, 8, 10, 12, 20, 100]) {
            for (let i = 0; i < 12; i += 1) dice.push({ sides, value: 1 });
        }
        const bodies = bodiesForRoll(dice);
        expect(bodies).toHaveLength(96);
        const layout = layoutBodies(bodies, RECT, 42);
        expect(layout.scale).toBeLessThan(1);
        expect(layout.scale).toBeGreaterThanOrEqual(MIN_DIE_SCALE);
        expect(layout.placements.every((p) => Number.isFinite(p.x) && Number.isFinite(p.z))).toBe(
            true
        );
    });

    it('a área livre encolhe com a HUD e fica dentro do que a câmera vê', () => {
        const full = tableRectForViewport(TABLE_CAMERA, 1440, 836, {
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
        });
        expect(RECT.minX).toBeGreaterThan(full.minX);
        expect(RECT.maxX).toBeLessThan(full.maxX);
        expect(RECT.minZ).toBeGreaterThan(full.minZ);
        expect(RECT.maxZ).toBeLessThan(full.maxZ);
        for (const [x, z] of [
            [RECT.minX, RECT.minZ],
            [RECT.maxX, RECT.maxZ],
        ]) {
            const [nx, ny] = projectToNdc(TABLE_CAMERA, ASPECT, [x, 0, z]);
            expect(Math.abs(nx)).toBeLessThanOrEqual(1 + 1e-9);
            expect(Math.abs(ny)).toBeLessThanOrEqual(1 + 1e-9);
        }
    });
});

describe('animação do lançamento', () => {
    const bodies = randomBodies(9, 77);
    const plans = planThrow(bodies, RECT, 2024);

    it('em t = 1 o estado é exatamente o final, e o final mostra o valor rolado', () => {
        for (const [i, plan] of plans.entries()) {
            expect(poseAt(plan, 1)).toEqual(plan.final);
            expect(poseAt(plan, 1.5)).toBe(plan.final);
            expect(poseAt(plan, Number.NaN)).toBe(plan.final);
            const model = getDieModel(plan.kind);
            expect(topValue(model, plan.final.quaternion)).toBe(bodies[i].value);
            // Apoiado na mesa: o vértice mais baixo encosta em y = 0.
            expect(plan.final.position[1]).toBeCloseTo(
                supportHeight(model, plan.final.quaternion, plan.scale),
                12
            );
            // Contínuo: um instante antes do fim já está colado na pose final.
            const near = poseAt(plan, 0.999999);
            expect(Math.hypot(...sub(near.position, plan.final.position))).toBeLessThan(1e-4);
        }
    });

    it('quadros intermediários: sem NaN, quaternion unitário, nada abaixo da mesa', () => {
        for (let step = 0; step <= 100; step += 1) {
            const t = step / 100;
            for (const plan of plans) {
                const pose = poseAt(plan, t);
                expect([...pose.position, ...pose.quaternion].every(Number.isFinite)).toBe(true);
                expect(Math.abs(quatLength(pose.quaternion) - 1)).toBeLessThan(1e-9);
                const model = getDieModel(plan.kind);
                const lowest = Math.min(
                    ...model.vertices.map(
                        (v) => pose.position[1] + rotateVec(pose.quaternion, v)[1] * plan.scale
                    )
                );
                expect(lowest).toBeGreaterThanOrEqual(-1e-9);
            }
        }
    });

    it('a distância entre dois dados nunca fica menor que a final (sem atravessar)', () => {
        const finalDist = (a: number, b: number) =>
            Math.hypot(
                plans[a].final.position[0] - plans[b].final.position[0],
                plans[a].final.position[2] - plans[b].final.position[2]
            );
        for (let step = 0; step <= 100; step += 1) {
            const poses = plans.map((p) => poseAt(p, step / 100));
            for (let a = 0; a < plans.length; a += 1) {
                for (let b = a + 1; b < plans.length; b += 1) {
                    const d = Math.hypot(
                        poses[a].position[0] - poses[b].position[0],
                        poses[a].position[2] - poses[b].position[2]
                    );
                    expect(d).toBeGreaterThanOrEqual(finalDist(a, b) - 1e-9);
                }
            }
        }
    });

    it('os quiques terminam antes do fim e o dado só assenta depois disso', () => {
        for (const plan of plans) {
            const after = poseAt(plan, LANDED_AT + 0.01);
            const model = getDieModel(plan.kind);
            expect(after.position[1]).toBeCloseTo(
                supportHeight(model, after.quaternion, plan.scale),
                12
            );
        }
    });
});

/* Área livre da HUD em coluna única à direita (chat de rolagens) e dock embaixo. */
const CHAT_RECT: TableRect = tableRectForViewport(TABLE_CAMERA, 1440, 836, {
    top: 70,
    right: 330,
    bottom: 130,
    left: 16,
});

/** Direção do ponto (já no mundo) até a câmera da mesa. */
const toCameraFrom = (p: Vec3): Vec3 => normalize(sub(TABLE_CAMERA.position, p));

describe('pose exibida: o resultado é a face mais voltada para a câmera e fica em pé', () => {
    const spots = (rect: TableRect): [number, number][] => [
        [(rect.minX + rect.maxX) / 2, (rect.minZ + rect.maxZ) / 2],
        [rect.minX + 0.8, rect.minZ + 0.8],
        [rect.maxX - 0.8, rect.minZ + 0.8],
        [rect.minX + 0.8, rect.maxZ - 0.8],
        [rect.maxX - 0.8, rect.maxZ - 0.8],
    ];

    it.each(DIE_KINDS.filter((k) => k !== 'd4'))(
        '%s: em toda a área livre, a face do valor ganha das outras',
        (kind) => {
            const model = getDieModel(kind);
            for (const rect of [RECT, CHAT_RECT]) {
                for (const [x, z] of spots(rect)) {
                    for (const value of valuesOf(model)) {
                        for (const yaw of [0, 0.2, -0.2]) {
                            const q = settledQuaternion(model, value, yaw, x, z);
                            const pos: Vec3 = [x, supportHeight(model, q), z];
                            const facing = (f: DieModel['faces'][number]) =>
                                dot(
                                    rotateVec(q, f.normal),
                                    toCameraFrom(add(pos, rotateVec(q, f.center)))
                                );
                            const face = model.faces.find((f) => f.value === value)!;
                            const best = Math.max(
                                ...model.faces.filter((f) => f !== face).map(facing)
                            );
                            expect(facing(face)).toBeGreaterThan(best + 0.05);
                            // Em pé e sem espelho na tela, na pose que a cena mostra.
                            expect(
                                angleFromScreenUp(screenDir(pos, q, face.center, face.up))
                            ).toBeLessThan(0.4);
                            expect(screenDir(pos, q, face.center, face.right)[0]).toBeGreaterThan(
                                0
                            );
                        }
                    }
                }
            }
        }
    );

    it('d4: o vértice do valor é o mais próximo da câmera em toda a área livre', () => {
        const model = getDieModel('d4');
        for (const rect of [RECT, CHAT_RECT]) {
            for (const [x, z] of spots(rect)) {
                for (const value of valuesOf(model)) {
                    const q = settledQuaternion(model, value, 0.15, x, z);
                    const pos: Vec3 = [x, supportHeight(model, q), z];
                    const toCam = toCameraFrom(pos);
                    const reach = model.vertices.map((v) => dot(rotateVec(q, v), toCam));
                    const vertex = model.vertexValues!.indexOf(value);
                    expect(Math.max(...reach.filter((_, i) => i !== vertex))).toBeLessThan(
                        reach[vertex] - 0.1
                    );
                }
            }
        }
    });

    it('o plano do lançamento usa essa pose: em cada dado o valor rolado é o mais visível', () => {
        for (const seed of [3, 41, 977]) {
            const bodies = randomBodies(12, seed);
            const plans = planThrow(bodies, CHAT_RECT, seed * 31);
            plans.forEach((plan, i) => {
                const model = getDieModel(plan.kind);
                const q = plan.final.quaternion;
                const pos = plan.final.position;
                if (model.restOn === 'vertex') {
                    const toCam = toCameraFrom(pos);
                    const reach = model.vertices.map((v) => dot(rotateVec(q, v), toCam));
                    expect(model.vertexValues![reach.indexOf(Math.max(...reach))]).toBe(
                        bodies[i].value
                    );
                    return;
                }
                const facing = model.faces.map((f) =>
                    dot(
                        rotateVec(q, f.normal),
                        toCameraFrom(add(pos, scale(rotateVec(q, f.center), plan.scale)))
                    )
                );
                expect(model.faces[facing.indexOf(Math.max(...facing))].value).toBe(
                    bodies[i].value
                );
            });
        }
    });
});

describe('saída do dado descartado', () => {
    it('começa inteiro, some em DROP_OUT_MS e nunca cresce no meio', () => {
        expect(DROP_OUT_MS).toBeGreaterThanOrEqual(400);
        expect(DROP_OUT_MS).toBeLessThanOrEqual(800);
        expect(dropOutScale(0)).toBe(1);
        expect(dropOutScale(-50)).toBe(1);
        expect(dropOutScale(DROP_OUT_MS)).toBe(0);
        expect(dropOutScale(DROP_OUT_MS * 3)).toBe(0);
        expect(dropOutScale(Number.POSITIVE_INFINITY)).toBe(0);
        expect(dropOutScale(Number.NaN)).toBe(0);
        let prev = 1;
        for (let ms = 0; ms <= DROP_OUT_MS; ms += 10) {
            const k = dropOutScale(ms);
            expect(k).toBeLessThanOrEqual(prev + 1e-12);
            expect(k).toBeGreaterThanOrEqual(0);
            prev = k;
        }
    });

    it('vantagem: o descartado rola com o mesmo plano do mantido (os dois inteiros na mesa)', () => {
        const parsed = parseDiceFormula('1d20 + 3')!;
        const seq = [0.1, 0.95];
        const roll = rollParsedFormula(parsed, 'Teste', () => seq.shift() ?? 0, 'adv');
        const bodies = bodiesForRoll(roll.dice);
        const plans = planThrow(bodies, CHAT_RECT, 5);
        expect(bodies.map((b) => [b.value, b.dropped])).toEqual([
            [3, true],
            [20, false],
        ]);
        // Mesma escala e cada um mostrando o próprio valor: a cena só encolhe o descartado depois.
        expect(plans[0].scale).toBe(plans[1].scale);
        expect(topValue(getDieModel('d20'), plans[0].final.quaternion)).toBe(3);
        expect(topValue(getDieModel('d20'), plans[1].final.quaternion)).toBe(20);
    });
});
