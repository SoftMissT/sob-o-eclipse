/**
 * Cena Three.js da mesa de dados. É o único arquivo que importa three: o
 * DiceTray3D o carrega por import dinâmico, então three e esta cena ficam num
 * chunk à parte.
 *
 * O renderer é criado uma vez. Cada rolagem só troca os dados da mesa; a
 * geometria de cada tipo de dado é feita uma vez, e o atlas e os materiais
 * uma vez por perfil Dice So Nice. A cena só desenha quando algo muda
 * (lançamento, destaque, resize, troca de perfil), sem laço contínuo.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type {
    DiceSoNiceAppearance,
    DiceSoNiceProfile,
    RolledDieResult,
} from '../../utils/diceSoNice';
import { atlasFor, ensureDiceFont, paintDieAtlas } from './diceAtlas';
import {
    DROP_OUT_MS,
    LANDED_AT,
    TABLE_CAMERA,
    THROW_DURATION_MS,
    bodiesForRoll,
    buildGeometryArrays,
    dropOutScale,
    getDieModel,
    planThrow,
    poseAt,
    seededRandom,
    supportHeight,
    tableRectForViewport,
    type DieBody,
    type DieKind,
    type ScreenInsets,
    type TableRect,
    type ThrowPlan,
} from './diceModels';

export interface DiceRollRequest {
    dice: readonly RolledDieResult[];
    seed: number;
    reducedMotion: boolean;
    /** Faixas da tela ocupadas pela HUD, em px: os dados param fora delas. */
    insets: ScreenInsets;
    /** Dado de vitrine (antes da primeira rolagem): sem destaque de 20 natural. */
    idle?: boolean;
}

export interface DiceSceneController {
    /** Lança os dados; devolve a duração da animação em ms (0 quando não anima). */
    roll(request: DiceRollRequest): number;
    setProfile(profile: DiceSoNiceProfile): void;
    resize(width: number, height: number, insets: ScreenInsets): void;
    dispose(): void;
}

/** Todos os dados são opacos; o descartado só se distingue por sair da mesa. */
type Variant = 'normal' | 'crit' | 'fumble';

interface KindSkin {
    color: THREE.CanvasTexture;
    glow: THREE.CanvasTexture;
    edge: THREE.LineBasicMaterial;
    materials: Map<Variant, THREE.MeshStandardMaterial>;
}

interface DieInstance {
    body: DieBody;
    plan: ThrowPlan;
    mesh: THREE.Mesh;
    edges: THREE.LineSegments;
    ring: THREE.Mesh | null;
}

/** Largura da borda de madeira e altura do trilho, em unidades de mundo. */
const FRAME_WIDTH = 1.0;
const RAIL_HEIGHT = 0.4;
/** Destaque do 20 natural e do 1 natural: pulso depois que o dado assenta. */
const PULSE_MS = 1800;
/** Pausa com os dois d20 parados antes de o descartado sair da mesa. */
const DROP_PAUSE_MS = 200;

function materialParams(appearance: DiceSoNiceAppearance): THREE.MeshPhysicalMaterialParameters {
    switch (appearance.material) {
        case 'metal':
            return {
                metalness: 0.82,
                roughness: 0.22,
                clearcoat: 0.55,
                clearcoatRoughness: 0.14,
                envMapIntensity: 1.35,
            };
        case 'chrome':
            return {
                metalness: 0.96,
                roughness: 0.1,
                clearcoat: 0.75,
                clearcoatRoughness: 0.08,
                envMapIntensity: 1.5,
            };
        case 'glass':
            // Vidro polido, mas opaco: na mesa nenhum dado fica translúcido.
            return {
                metalness: 0.04,
                roughness: 0.06,
                clearcoat: 1,
                clearcoatRoughness: 0.04,
                envMapIntensity: 1.4,
            };
        case 'wood':
            return { metalness: 0, roughness: 0.72, clearcoat: 0.12 };
        case 'stone':
            return { metalness: 0.04, roughness: 0.86, clearcoat: 0.05 };
        default:
            return {
                metalness: 0.08,
                roughness: 0.24,
                clearcoat: 0.85,
                clearcoatRoughness: 0.12,
                envMapIntensity: 1.25,
            };
    }
}

/** Aparência de cada corpo: o d100 usa d100/d10 do perfil antes da global. */
function appearanceFor(profile: DiceSoNiceProfile, kind: DieKind): DiceSoNiceAppearance {
    const a = profile.appearance;
    if (kind === 'd100-dezenas') return a.d100 ?? a.d10 ?? a.global;
    if (kind === 'd100-unidades') return a.d10 ?? a.d100 ?? a.global;
    return a[kind] ?? a.global;
}

/** Feltro: obsidiana/carmim da mesa Sob o Eclipse com fibras e selo sutil no centro. */
function paintFelt(): HTMLCanvasElement {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    const pool = ctx.createRadialGradient(
        size / 2,
        size * 0.48,
        size * 0.04,
        size / 2,
        size / 2,
        size * 0.74
    );
    pool.addColorStop(0, '#23161C');
    pool.addColorStop(0.45, '#141118');
    pool.addColorStop(1, '#07080C');
    ctx.fillStyle = pool;
    ctx.fillRect(0, 0, size, size);

    // Anel sutil do Eclipse gravado no feltro
    ctx.save();
    ctx.strokeStyle = 'rgba(198, 156, 77, 0.14)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(size / 2, size * 0.48, size * 0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200, 30, 30, 0.16)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(size / 2, size * 0.48, size * 0.245, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const random = seededRandom(31);
    ctx.lineWidth = 0.75;
    for (let i = 0; i < 1800; i += 1) {
        const x = random() * size;
        const y = random() * size;
        const angle = random() * Math.PI;
        const len = 1 + random() * 2.5;
        ctx.strokeStyle = random() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.09)';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
        ctx.stroke();
    }
    return canvas;
}

/** Madeira escura (ébano/nogueira carbonizada) com veios ondulados ao longo do comprimento. */
function paintWood(): HTMLCanvasElement {
    const width = 512;
    const height = 128;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    const base = ctx.createLinearGradient(0, 0, 0, height);
    base.addColorStop(0, '#2B1A16');
    base.addColorStop(0.5, '#1B110F');
    base.addColorStop(1, '#100A09');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);
    const random = seededRandom(11);
    for (let i = 0; i < 48; i += 1) {
        const y0 = random() * height;
        const amp = 0.8 + random() * 3.2;
        const freq = 0.008 + random() * 0.015;
        const phase = random() * Math.PI * 2;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 8) {
            const y = y0 + Math.sin(x * freq + phase) * amp;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = random() < 0.6 ? 'rgba(24,12,6,0.35)' : 'rgba(150,96,56,0.18)';
        ctx.lineWidth = 0.6 + random() * 1.8;
        ctx.stroke();
    }
    return canvas;
}

export async function createDiceScene(
    host: HTMLElement,
    initialProfile: DiceSoNiceProfile
): Promise<DiceSceneController> {
    let profile = initialProfile;
    await ensureDiceFont(profile.appearance.global.font);

    const hwAccel =
        typeof document !== 'undefined'
            ? document.documentElement.dataset.hwAccel !== 'false'
            : true;
    const renderer = new THREE.WebGLRenderer({
        antialias: hwAccel,
        alpha: true,
        powerPreference: hwAccel ? 'high-performance' : 'default',
    });
    renderer.setPixelRatio(hwAccel ? Math.min(window.devicePixelRatio || 1, 1.5) : 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = hwAccel;
    // PCFSoftShadowMap foi removido no r186; o PCF com raio dá a sombra suave.
    renderer.shadowMap.type = THREE.PCFShadowMap;
    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);
    const anisotropy = hwAccel ? Math.min(4, renderer.capabilities.getMaxAnisotropy()) : 1;

    const scene = new THREE.Scene();
    let envTexture: THREE.Texture | null = null;
    if (hwAccel) {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const room = new RoomEnvironment();
        envTexture = pmrem.fromScene(room, 0.04).texture;
        room.dispose();
        pmrem.dispose();
        scene.environment = envTexture;
        scene.environmentIntensity = 0.95;
    }

    const camera = new THREE.PerspectiveCamera(
        TABLE_CAMERA.fov,
        1,
        TABLE_CAMERA.near,
        TABLE_CAMERA.far
    );
    camera.position.set(...TABLE_CAMERA.position);
    camera.up.set(...TABLE_CAMERA.up);
    camera.lookAt(...TABLE_CAMERA.target);

    // Luz quente de lampião por cima, preenchimento suave e um contraluz dourado.
    scene.add(new THREE.HemisphereLight(0xfff1dc, 0x101410, hwAccel ? 0.5 : 0.95));
    const key = new THREE.DirectionalLight(0xfff0d8, hwAccel ? 2.4 : 2.8);
    key.position.set(-4.5, 14, 6.5);
    key.castShadow = hwAccel;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 3;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 40;
    scene.add(key, key.target);
    const rim = new THREE.DirectionalLight(0xe8c27a, 0.55);
    rim.position.set(7, 5, -9);
    scene.add(rim);

    // Mesa: feltro, trilhos de madeira, filete dourado e o chão escuro em volta.
    const plane = new THREE.PlaneGeometry(1, 1);
    plane.rotateX(-Math.PI / 2);
    const box = new THREE.BoxGeometry(1, 1, 1);
    const feltTexture = new THREE.CanvasTexture(paintFelt());
    feltTexture.colorSpace = THREE.SRGBColorSpace;
    feltTexture.anisotropy = anisotropy;
    const feltMaterial = new THREE.MeshStandardMaterial({
        map: feltTexture,
        roughness: 0.96,
        metalness: 0,
    });
    const felt = new THREE.Mesh(plane, feltMaterial);
    felt.receiveShadow = true;
    scene.add(felt);

    const woodTextureH = new THREE.CanvasTexture(paintWood());
    woodTextureH.colorSpace = THREE.SRGBColorSpace;
    woodTextureH.anisotropy = anisotropy;
    const woodTextureV = woodTextureH.clone();
    woodTextureV.center.set(0.5, 0.5);
    woodTextureV.rotation = Math.PI / 2;
    woodTextureV.needsUpdate = true;
    const woodH = new THREE.MeshStandardMaterial({
        map: woodTextureH,
        roughness: 0.46,
        metalness: 0,
    });
    const woodV = new THREE.MeshStandardMaterial({
        map: woodTextureV,
        roughness: 0.46,
        metalness: 0,
    });
    const rails = [woodH, woodH, woodV, woodV].map((material) => {
        const rail = new THREE.Mesh(box, material);
        rail.castShadow = true;
        rail.receiveShadow = true;
        scene.add(rail);
        return rail;
    });
    const inlayMaterial = new THREE.MeshStandardMaterial({
        color: 0xc69c4d,
        metalness: 1,
        roughness: 0.3,
    });
    const inlays = [0, 1, 2, 3].map(() => {
        const inlay = new THREE.Mesh(box, inlayMaterial);
        scene.add(inlay);
        return inlay;
    });
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x07080c,
        roughness: 1,
        metalness: 0,
    });
    const floor = new THREE.Mesh(plane, floorMaterial);
    floor.position.y = -0.9;
    floor.scale.set(90, 1, 90);
    scene.add(floor);

    // Anel de destaque no feltro sob o 20 natural (ouro) e o 1 natural (carmim).
    // Mistura normal (não aditiva): sobre o feltro verde o aditivo puxava o ouro para verde-claro.
    const ringGeometry = new THREE.RingGeometry(1.06, 1.2, 72);
    ringGeometry.rotateX(-Math.PI / 2);
    const ringMaterials: Record<'crit' | 'fumble', THREE.MeshBasicMaterial> = {
        crit: new THREE.MeshBasicMaterial({
            color: 0xf2c25c,
            transparent: true,
            opacity: 0,
            depthWrite: false,
        }),
        fumble: new THREE.MeshBasicMaterial({
            color: 0xdc2626,
            transparent: true,
            opacity: 0,
            depthWrite: false,
        }),
    };

    const diceGroup = new THREE.Group();
    scene.add(diceGroup);

    const geometries = new Map<
        DieKind,
        { mesh: THREE.BufferGeometry; edges: THREE.BufferGeometry }
    >();
    const skins = new Map<DieKind, KindSkin>();

    function geometryFor(kind: DieKind) {
        let entry = geometries.get(kind);
        if (!entry) {
            const model = getDieModel(kind);
            const arrays = buildGeometryArrays(model, atlasFor(model));
            const mesh = new THREE.BufferGeometry();
            mesh.setAttribute('position', new THREE.BufferAttribute(arrays.positions, 3));
            mesh.setAttribute('normal', new THREE.BufferAttribute(arrays.normals, 3));
            mesh.setAttribute('uv', new THREE.BufferAttribute(arrays.uvs, 2));
            mesh.computeBoundingSphere();
            const edges = new THREE.BufferGeometry();
            edges.setAttribute('position', new THREE.BufferAttribute(arrays.edgePositions, 3));
            entry = { mesh, edges };
            geometries.set(kind, entry);
        }
        return entry;
    }

    function skinFor(kind: DieKind): KindSkin {
        let skin = skins.get(kind);
        if (skin) return skin;
        const appearance = appearanceFor(profile, kind);
        const painted = paintDieAtlas(getDieModel(kind), appearance);
        const color = new THREE.CanvasTexture(painted.color);
        const glow = new THREE.CanvasTexture(painted.glow);
        for (const texture of [color, glow]) {
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.anisotropy = anisotropy;
        }
        const edgeColor = new THREE.Color(appearance.edgeColor);
        skin = {
            color,
            glow,
            edge: new THREE.LineBasicMaterial({
                color: edgeColor,
                transparent: true,
                opacity: 0.58,
            }),
            materials: new Map(),
        };
        skins.set(kind, skin);
        return skin;
    }

    function materialFor(kind: DieKind, variant: Variant): THREE.MeshStandardMaterial {
        const skin = skinFor(kind);
        let material = skin.materials.get(variant);
        if (material) return material;
        const params = materialParams(appearanceFor(profile, kind));
        const emissiveIntensity = variant === 'crit' ? 0.9 : variant === 'fumble' ? 0.65 : 0.18;
        if (!hwAccel) {
            material = new THREE.MeshStandardMaterial({
                metalness: params.metalness ?? 0.08,
                roughness: params.roughness ?? 0.32,
                map: skin.color,
                emissiveMap: skin.glow,
                emissive: 0xffffff,
                emissiveIntensity,
            });
        } else {
            material = new THREE.MeshPhysicalMaterial({
                ...params,
                map: skin.color,
                emissiveMap: skin.glow,
                emissive: 0xffffff,
                emissiveIntensity,
            });
        }
        skin.materials.set(variant, material);
        return material;
    }

    function disposeSkins() {
        for (const skin of skins.values()) {
            skin.color.dispose();
            skin.glow.dispose();
            skin.edge.dispose();
            for (const material of skin.materials.values()) material.dispose();
        }
        skins.clear();
    }

    let size = { width: 1, height: 1 };
    let feltRect: TableRect = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };
    let insets: ScreenInsets = { top: 0, right: 0, bottom: 0, left: 0 };
    let dice: DieInstance[] = [];
    let lastRequest: DiceRollRequest | null = null;
    let animElapsedMs = 0;
    let lastFrameNow = 0;
    let animating = false;
    let reducedMotion = false;
    let pulseUntil = 0;
    let landedAt = 0;
    /**
     * Instante em que o descartado começa a sair da mesa. Vem do relógio, não de
     * um flag: um resize ou a tela cheia remontam os dados e ele não volta.
     */
    let dropStart = Number.NEGATIVE_INFINITY;
    let relayoutPending = false;
    let raf = 0;
    let disposed = false;
    let profileToken = 0;

    const variantOf = (body: DieBody): Variant =>
        body.highlight === 'crit' ? 'crit' : body.highlight === 'fumble' ? 'fumble' : 'normal';
    const hasDropped = () => dice.some((d) => d.body.dropped);
    const dropEnd = () => dropStart + DROP_OUT_MS;

    function layoutTable() {
        const full = tableRectForViewport(TABLE_CAMERA, size.width, size.height, {
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
        });
        // Feltro recuado: a borda de madeira inteira fica dentro da tela, com o chão escuro além.
        const inset = FRAME_WIDTH + 0.25;
        const minX = full.minX + inset;
        const maxX = full.maxX - inset;
        const minZ = full.minZ + inset;
        const maxZ = full.maxZ - inset;
        const w = maxX - minX;
        const d = maxZ - minZ;
        const cx = (minX + maxX) / 2;
        const cz = (minZ + maxZ) / 2;
        felt.scale.set(w, 1, d);
        felt.position.set(cx, 0, cz);
        feltRect = { minX, maxX, minZ, maxZ };

        const fw = FRAME_WIDTH;
        const [far, near, left, right] = rails;
        far.scale.set(w + 2 * fw, RAIL_HEIGHT, fw);
        far.position.set(cx, RAIL_HEIGHT / 2 - 0.02, minZ - fw / 2);
        near.scale.set(w + 2 * fw, RAIL_HEIGHT, fw);
        near.position.set(cx, RAIL_HEIGHT / 2 - 0.02, maxZ + fw / 2);
        left.scale.set(fw, RAIL_HEIGHT, d);
        left.position.set(minX - fw / 2, RAIL_HEIGHT / 2 - 0.02, cz);
        right.scale.set(fw, RAIL_HEIGHT, d);
        right.position.set(maxX + fw / 2, RAIL_HEIGHT / 2 - 0.02, cz);
        woodTextureH.repeat.set(Math.max(1, w / 6), 1);
        woodTextureV.repeat.set(Math.max(1, d / 6), 1);

        const t = 0.06;
        const [inFar, inNear, inLeft, inRight] = inlays;
        inFar.scale.set(w, 0.03, t);
        inFar.position.set(cx, 0.015, minZ + t / 2);
        inNear.scale.set(w, 0.03, t);
        inNear.position.set(cx, 0.015, maxZ - t / 2);
        inLeft.scale.set(t, 0.03, d);
        inLeft.position.set(minX + t / 2, 0.015, cz);
        inRight.scale.set(t, 0.03, d);
        inRight.position.set(maxX - t / 2, 0.015, cz);

        // Sombra só na área da mesa, para não desperdiçar resolução.
        key.target.position.set(cx, 0, cz);
        const half = Math.max(w, d) / 2 + fw + 1.5;
        key.shadow.camera.left = -half;
        key.shadow.camera.right = half;
        key.shadow.camera.top = half;
        key.shadow.camera.bottom = -half;
        key.shadow.camera.updateProjectionMatrix();
    }

    function clearDice() {
        for (const die of dice) {
            diceGroup.remove(die.mesh);
            if (die.ring) diceGroup.remove(die.ring);
        }
        dice = [];
    }

    function buildDice(request: DiceRollRequest) {
        clearDice();
        const bodies = bodiesForRoll(request.dice).map((b) =>
            request.idle ? { ...b, highlight: null } : b
        );
        // Área livre da tela, recortada pelo feltro: dado nenhum para sobre a madeira.
        const free = tableRectForViewport(TABLE_CAMERA, size.width, size.height, request.insets);
        const margin = 0.12;
        const rect: TableRect = {
            minX: Math.max(free.minX, feltRect.minX + margin),
            maxX: Math.min(free.maxX, feltRect.maxX - margin),
            minZ: Math.max(free.minZ, feltRect.minZ + margin),
            maxZ: Math.min(free.maxZ, feltRect.maxZ - margin),
        };
        const plans = planThrow(bodies, rect, request.seed);
        dice = bodies.map((body, i) => {
            const geometry = geometryFor(body.kind);
            const skin = skinFor(body.kind);
            const mesh = new THREE.Mesh(geometry.mesh, materialFor(body.kind, variantOf(body)));
            mesh.castShadow = hwAccel;
            mesh.receiveShadow = hwAccel;
            const edges = new THREE.LineSegments(geometry.edges, skin.edge);
            mesh.add(edges);
            diceGroup.add(mesh);
            let ring: THREE.Mesh | null = null;
            if (body.highlight) {
                ring = new THREE.Mesh(ringGeometry, ringMaterials[body.highlight]);
                ring.renderOrder = 1;
                diceGroup.add(ring);
            }
            return { body, plan: plans[i], mesh, edges, ring };
        });
    }

    function applyPoses(t: number, now: number) {
        for (const die of dice) {
            const pose = poseAt(die.plan, t);
            die.mesh.position.set(...pose.position);
            die.mesh.quaternion.set(...pose.quaternion);
            die.mesh.scale.setScalar(die.plan.scale);
            die.mesh.visible = true;
            if (die.body.dropped && now >= dropStart) {
                // Descartado: encolhe sobre a mesa até sumir; o valor fica só no cartão.
                const k = dropOutScale(now - dropStart);
                const s = die.plan.scale * k;
                die.mesh.visible = k > 1e-3;
                die.mesh.scale.setScalar(Math.max(s, 1e-4));
                die.mesh.position.y = supportHeight(
                    getDieModel(die.body.kind),
                    die.plan.final.quaternion,
                    s
                );
            }
            if (die.ring) {
                const r = getDieModel(die.body.kind).radius * die.plan.scale;
                die.ring.position.set(
                    die.plan.final.position[0],
                    0.006,
                    die.plan.final.position[2]
                );
                die.ring.scale.setScalar(r);
            }
        }
    }

    function updateHighlights(now: number, t: number) {
        const landed = t >= LANDED_AT;
        let level = 0;
        if (landed) {
            if (reducedMotion || now >= pulseUntil) level = 0.55;
            else {
                const k = (now - landedAt) / 1000;
                level = 0.45 + 0.4 * Math.abs(Math.sin(k * Math.PI * 1.6));
            }
        }
        ringMaterials.crit.opacity = level;
        ringMaterials.fumble.opacity = level * 0.9;
        for (const skin of skins.values()) {
            const crit = skin.materials.get('crit');
            if (crit) crit.emissiveIntensity = landed ? 0.55 + level * 0.8 : 0.36;
            const fumble = skin.materials.get('fumble');
            if (fumble) fumble.emissiveIntensity = landed ? 0.4 + level * 0.5 : 0.36;
        }
    }

    function frame(now: number) {
        raf = 0;
        if (disposed) return;
        let t = 1;
        if (animating) {
            // Delta limitado a 34 ms: compilação de shader ou GC nunca faz o dado teleportar/travar.
            const dt = lastFrameNow === 0 ? 16 : Math.min(34, Math.max(0, now - lastFrameNow));
            lastFrameNow = now;
            animElapsedMs += dt;
            t = Math.min(1, animElapsedMs / THROW_DURATION_MS);
            if (t >= LANDED_AT && landedAt === 0) {
                landedAt = now;
                pulseUntil = dice.some((d) => d.ring) ? now + PULSE_MS : 0;
            }
            if (t >= 1) {
                animating = false;
                if (hasDropped()) {
                    dropStart = now + DROP_PAUSE_MS;
                }
                if (relayoutPending && lastRequest) {
                    relayoutPending = false;
                    buildDice({ ...lastRequest, insets });
                }
            }
        }
        applyPoses(t, now);
        updateHighlights(now, t);
        renderer.render(scene, camera);
        const droppingOut = !reducedMotion && hasDropped() && now < dropEnd();
        if (animating || droppingOut || (!reducedMotion && now < pulseUntil))
            raf = requestAnimationFrame(frame);
    }

    function requestRender() {
        if (!raf && !disposed) raf = requestAnimationFrame(frame);
    }

    return {
        roll(request) {
            if (disposed) return 0;
            lastRequest = request;
            insets = request.insets;
            reducedMotion = request.reducedMotion;
            buildDice(request);
            animating = !request.reducedMotion;
            animElapsedMs = 0;
            lastFrameNow = 0;
            // Sem animação, o descartado já começa fora da mesa; com animação, agenda no pouso.
            dropStart = animating ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
            landedAt = 0;
            pulseUntil = 0;
            relayoutPending = false;
            requestRender();
            return animating ? THROW_DURATION_MS : 0;
        },

        setProfile(next) {
            if (disposed || next === profile) return;
            profile = next;
            const token = (profileToken += 1);
            void ensureDiceFont(next.appearance.global.font).then(() => {
                if (disposed || token !== profileToken) return;
                // Repinta atlas e materiais e troca nos dados que estão na mesa, sem relançar.
                disposeSkins();
                for (const die of dice) {
                    const skin = skinFor(die.body.kind);
                    die.mesh.material = materialFor(die.body.kind, variantOf(die.body));
                    die.edges.material = skin.edge;
                }
                requestRender();
            });
        },

        resize(width, height, nextInsets) {
            if (disposed || width < 2 || height < 2) return;
            const changed = width !== size.width || height !== size.height;
            size = { width, height };
            insets = nextInsets;
            renderer.setSize(width, height, false);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            layoutTable();
            // Com a mesa redimensionada, os dados parados voltam para dentro da área livre.
            if (changed && lastRequest) {
                if (animating) relayoutPending = true;
                else buildDice({ ...lastRequest, insets });
            }
            requestRender();
        },

        dispose() {
            if (disposed) return;
            disposed = true;
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
            clearDice();
            disposeSkins();
            for (const entry of geometries.values()) {
                entry.mesh.dispose();
                entry.edges.dispose();
            }
            geometries.clear();
            for (const disposable of [
                plane,
                box,
                ringGeometry,
                feltTexture,
                feltMaterial,
                woodTextureH,
                woodTextureV,
                woodH,
                woodV,
                inlayMaterial,
                floorMaterial,
                ringMaterials.crit,
                ringMaterials.fumble,
            ]) {
                disposable.dispose();
            }
            envTexture?.dispose();
            key.shadow.map?.dispose();
            scene.environment = null;
            renderer.dispose();
            renderer.forceContextLoss();
            canvas.remove();
        },
    };
}
