import {
    ACESFilmicToneMapping,
    AnimationMixer,
    DirectionalLight,
    Mesh,
    OrthographicCamera,
    PMREMGenerator,
    Raycaster,
    Scene,
    Vector2,
    Vector3,
    WebGLRenderer,
    type Object3D,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PACT_SEGMENTS, withinPactTap, type PactMarks, type PactSegment } from './arsenalPact';
import { createPactSurface } from './arsenalPactSurface';
export interface ArsenalModelScene {
    setPlaying: (playing: boolean) => void;
    setPact: (marks: PactMarks, reduced: boolean) => void;
    dispose: () => void;
}
const PACT_REACTION_SEC = 1.45;
const PACT_MARK_SEC = 0.22;

/** Cache em memória dos bytes GLB para eliminar travada e re-download ao alternar armas. */
const glbBufferCache = new Map<string, Promise<ArrayBuffer>>();

async function loadGlbBuffer(url: string, signal: AbortSignal): Promise<ArrayBuffer> {
    let pending = glbBufferCache.get(url);
    if (!pending) {
        pending = fetch(url).then(async (res) => {
            if (!res.ok) throw new Error('Falha ao carregar o modelo do Arsenal.');
            return res.arrayBuffer();
        });
        glbBufferCache.set(url, pending);
        pending.catch(() => glbBufferCache.delete(url));
    }
    const buf = await pending;
    signal.throwIfAborted();
    return buf.slice(0);
}

/** Guarda a silhueta de todo o ciclo para a câmera não mudar de escala a cada pose. */
function sampleAnimatedBounds(model: Object3D, mixer: AnimationMixer, duration: number) {
    const meshes: {
        object: Mesh;
        corners: Vector3[];
    }[] = [];
    model.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        object.geometry.computeBoundingBox();
        const box = object.geometry.boundingBox;
        if (!box) return;
        const corners: Vector3[] = [];
        for (const x of [box.min.x, box.max.x]) {
            for (const y of [box.min.y, box.max.y]) {
                for (const z of [box.min.z, box.max.z]) corners.push(new Vector3(x, y, z));
            }
        }
        meshes.push({
            object,
            corners,
        });
    });
    const steps = Math.ceil(duration * 15);
    const points = new Float32Array((steps + 1) * meshes.length * 8 * 3);
    const point = new Vector3();
    let offset = 0;
    for (let step = 0; step <= steps; step++) {
        mixer.setTime((step * duration) / steps);
        model.updateMatrixWorld(true);
        for (const { object, corners } of meshes) {
            for (const corner of corners) {
                point.copy(corner).applyMatrix4(object.matrixWorld).toArray(points, offset);
                offset += 3;
            }
        }
    }
    mixer.setTime(0);
    return points;
}
export async function mountArsenalModel(
    host: HTMLElement,
    url: string,
    signal: AbortSignal,
    onContextLost: () => void,
    onPactHit: (segment: PactSegment) => void
): Promise<ArsenalModelScene> {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
    });
    if (!context) throw new Error('WebGL indisponível.');
    const cleanups: (() => void)[] = [];
    const dispose = () => {
        while (cleanups.length) cleanups.pop()?.();
    };
    signal.addEventListener('abort', dispose, {
        once: true,
    });
    cleanups.push(() => signal.removeEventListener('abort', dispose));
    try {
        const renderer = new WebGLRenderer({
            canvas,
            context,
            alpha: true,
            antialias: true,
        });
        cleanups.push(() => {
            renderer.dispose();
            renderer.forceContextLoss();
            canvas.remove();
        });
        const buffer = await loadGlbBuffer(url, signal);
        const gltf = await new GLTFLoader().parseAsync(buffer, '');
        cleanups.push(() =>
            gltf.scene.traverse((object) => {
                if (!(object instanceof Mesh)) return;
                object.geometry.dispose();
                const materials = Array.isArray(object.material)
                    ? object.material
                    : [object.material];
                for (const material of materials) material.dispose();
            })
        );
        signal.throwIfAborted();
        const [clip] = gltf.animations;
        if (!clip || clip.duration <= 0) throw new Error('Modelo sem animação.');
        const hwAccel =
            typeof document !== 'undefined'
                ? document.documentElement.dataset.hwAccel !== 'false'
                : true;
        renderer.setPixelRatio(hwAccel ? Math.min(window.devicePixelRatio || 1, 1.5) : 1);
        renderer.toneMapping = ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.28;
        canvas.tabIndex = 0;
        canvas.setAttribute('aria-label', 'Bastão triplo em 3D. Use as setas para orbitar.');
        canvas.setAttribute('aria-describedby', 'arsenal-weapon-hint');
        const scene = new Scene();
        const room = new RoomEnvironment();
        const generator = new PMREMGenerator(renderer);
        try {
            const reflections = generator.fromScene(room, 0.045);
            scene.environment = reflections.texture;
            scene.environmentIntensity = 0.88;
            cleanups.push(() => reflections.dispose());
        } finally {
            room.dispose();
            generator.dispose();
        }
        const key = new DirectionalLight(0xdfe9ff, 2.4);
        const rim = new DirectionalLight(0xbfc5ff, 1.1);
        key.position.set(1, 4, 2);
        rim.position.set(-2, 1, -3);
        scene.add(key, rim, gltf.scene);
        const camera = new OrthographicCamera(-2, 2, 1.3, -1.3, 0.1, 30);
        camera.position.set(0.65, 2.15, 6.25);
        const controls = new OrbitControls(camera, canvas);
        controls.enablePan = false;
        controls.enableZoom = false;
        controls.update();
        cleanups.push(() => controls.dispose());
        const mixer = new AnimationMixer(gltf.scene);
        mixer.clipAction(clip).play();
        cleanups.push(() => {
            mixer.stopAllAction();
            mixer.uncacheRoot(gltf.scene);
        });
        const bounds = sampleAnimatedBounds(gltf.scene, mixer, clip.duration);
        const pactSurface = createPactSurface(gltf.scene);
        cleanups.push(() => pactSurface.dispose());
        const turntable = gltf.scene.children.find((object) => object.name.startsWith('Giro'));
        const initialHeading = turntable?.quaternion.clone();
        // A pose de abertura das duas juntas está no quadro 76 do clipe 1–211.
        const openPoseTime = clip.duration * (75 / 210);
        const render = () => renderer.render(scene, camera);
        let aspect = 1;
        function fitView() {
            camera.updateMatrixWorld();
            const axes = camera.matrixWorld.elements;
            let halfHeight = 0;
            let halfWidth = 0;
            for (let i = 0; i < bounds.length; i += 3) {
                const x = bounds[i],
                    y = bounds[i + 1],
                    z = bounds[i + 2];
                halfWidth = Math.max(halfWidth, Math.abs(x * axes[0] + y * axes[1] + z * axes[2]));
                halfHeight = Math.max(
                    halfHeight,
                    Math.abs(x * axes[4] + y * axes[5] + z * axes[6])
                );
            }
            const verticalSpan = Math.max(
                2.1,
                4.1 / aspect,
                2.16 * halfHeight,
                (2.16 * halfWidth) / aspect
            );
            camera.top = verticalSpan / 2;
            camera.bottom = -camera.top;
            camera.right = camera.top * aspect;
            camera.left = -camera.right;
            camera.updateProjectionMatrix();
            render();
        }
        function resize() {
            const width = Math.max(host.clientWidth, 1);
            const height = Math.max(host.clientHeight, 1);
            aspect = width / height;
            renderer.setSize(width, height, false);
            fitView();
        }
        let frame = 0;
        let previous = 0;
        let playing = false;
        let marks: PactMarks = null;
        let reaction = PACT_REACTION_SEC;
        let markFade = PACT_MARK_SEC;
        let pointerStart: {
            id: number;
            x: number;
            y: number;
        } | null = null;
        function setPactPose(time: number) {
            mixer.setTime(time);
            if (turntable && initialHeading) turntable.quaternion.copy(initialHeading);
        }
        function showReaction() {
            const progress = reaction / PACT_REACTION_SEC;
            setPactPose((1 - (1 - progress) ** 3) * openPoseTime);
            const binding = Math.min(reaction * 2, 1);
            const freshAmount = Math.min(reaction / PACT_MARK_SEC, 1);
            pactSurface.paint(marks, Math.sin(Math.PI * progress), binding, freshAmount);
        }
        const needsFrame = () =>
            marks ? reaction < PACT_REACTION_SEC || markFade < PACT_MARK_SEC : playing;
        function animate(now: number) {
            const elapsed = previous ? (now - previous) / 1000 : 0;
            previous = now;
            if (marks?.length === PACT_SEGMENTS.length) {
                reaction = Math.min(reaction + elapsed, PACT_REACTION_SEC);
                showReaction();
            } else if (marks) {
                markFade = Math.min(markFade + elapsed, PACT_MARK_SEC);
                pactSurface.paint(marks, 0, 0, markFade / PACT_MARK_SEC);
            } else {
                mixer.update(elapsed);
            }
            render();
            if (needsFrame()) frame = requestAnimationFrame(animate);
        }
        function updatePlayback() {
            cancelAnimationFrame(frame);
            previous = 0;
            if (needsFrame() && !document.hidden) frame = requestAnimationFrame(animate);
        }
        const raycaster = new Raycaster();
        const pointer = new Vector2();
        function startPointer(event: PointerEvent) {
            if (
                !marks ||
                marks.length === PACT_SEGMENTS.length ||
                event.button !== 0 ||
                !event.isPrimary
            ) {
                pointerStart = null;
                return;
            }
            pointerStart = {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
            };
        }
        function movePointer(event: PointerEvent) {
            if (
                pointerStart?.id === event.pointerId &&
                !withinPactTap(pointerStart, event.clientX, event.clientY)
            ) {
                pointerStart = null;
            }
        }
        function endPointer(event: PointerEvent) {
            if (pointerStart?.id !== event.pointerId) return;
            const isTap = withinPactTap(pointerStart, event.clientX, event.clientY);
            pointerStart = null;
            if (!isTap) return;
            const box = canvas.getBoundingClientRect();
            pointer.set(
                ((event.clientX - box.left) / box.width) * 2 - 1,
                1 - ((event.clientY - box.top) / box.height) * 2
            );
            raycaster.setFromCamera(pointer, camera);
            const [hit] = raycaster.intersectObjects(pactSurface.meshes, false);
            const segment = hit && pactSurface.segments.get(hit.object);
            if (segment) onPactHit(segment);
        }
        function cancelPointer() {
            pointerStart = null;
        }
        function orbitByKey(event: KeyboardEvent) {
            const step = Math.PI / 16;
            switch (event.key) {
                case 'ArrowLeft':
                    controls.rotateLeft(step);
                    break;
                case 'ArrowRight':
                    controls.rotateLeft(-step);
                    break;
                case 'ArrowUp':
                    controls.rotateUp(step);
                    break;
                case 'ArrowDown':
                    controls.rotateUp(-step);
                    break;
                default:
                    return;
            }
            event.preventDefault();
            event.stopPropagation();
        }
        function handleContextLost() {
            dispose();
            onContextLost();
        }
        const sizeObserver = new ResizeObserver(resize);
        cleanups.push(() => {
            cancelAnimationFrame(frame);
            sizeObserver.disconnect();
            canvas.removeEventListener('keydown', orbitByKey);
            canvas.removeEventListener('webglcontextlost', handleContextLost);
            canvas.removeEventListener('pointerdown', startPointer);
            canvas.removeEventListener('pointermove', movePointer);
            canvas.removeEventListener('pointerup', endPointer);
            canvas.removeEventListener('pointercancel', cancelPointer);
            document.removeEventListener('visibilitychange', updatePlayback);
        });
        host.prepend(canvas);
        resize();
        sizeObserver.observe(host);
        controls.addEventListener('change', fitView);
        canvas.addEventListener('keydown', orbitByKey);
        canvas.addEventListener('webglcontextlost', handleContextLost);
        canvas.addEventListener('pointerdown', startPointer);
        canvas.addEventListener('pointermove', movePointer);
        canvas.addEventListener('pointerup', endPointer);
        canvas.addEventListener('pointercancel', cancelPointer);
        document.addEventListener('visibilitychange', updatePlayback);
        return {
            setPlaying(value) {
                if (!cleanups.length) return;
                playing = value;
                updatePlayback();
            },
            setPact(nextMarks, reduced) {
                if (!cleanups.length || (marks === null && nextMarks === null)) return;
                const previousCount = marks?.length ?? 0;
                marks = nextMarks;
                cancelPointer();
                if (marks?.length === PACT_SEGMENTS.length) {
                    markFade = PACT_MARK_SEC;
                    if (reduced) reaction = PACT_REACTION_SEC;
                    else if (previousCount !== PACT_SEGMENTS.length) reaction = 0;
                    showReaction();
                } else {
                    reaction = PACT_REACTION_SEC;
                    markFade = !reduced && (marks?.length ?? 0) > previousCount ? 0 : PACT_MARK_SEC;
                    setPactPose(0);
                    pactSurface.paint(marks, 0, 0, markFade / PACT_MARK_SEC);
                }
                render();
                updatePlayback();
            },
            dispose,
        };
    } catch (error) {
        dispose();
        throw error;
    }
}
