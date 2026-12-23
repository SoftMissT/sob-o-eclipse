import { WEAPONS_AND_GEAR_DATA } from '../../data/weaponsAndGear';

/** Uma arma do anel do Arsenal. `src` opcional: com arte, vira <img>; sem, silhueta SVG. */
export interface RingItem {
    id: string;
    name: string;
    note: string;
    /** Cor da lâmina (hex). */
    color: string;
    /** Slug da cor de Nichirin; a katana base não tem. */
    slug?: string;
    src?: string;
    model?: string;
}

/** Texto ausente nos dados públicos: nada é inventado no lugar. */
export const MISSING_TEXT = 'A DEFINIR';

/**
 * Cor de apresentação da katana base, que não tem cor de Nichirin nos dados.
 * É o token `--color-chapter-bone`, não um dado do catálogo.
 */
export const BASE_BLADE_COLOR = '#f1e8dd';

function textOrMissing(value: string | undefined): string {
    const trimmed = value?.trim();
    return trimmed ? trimmed : MISSING_TEXT;
}

/**
 * Itens do anel: a vitrine do bastão, a katana base de `basicArsenal` e uma
 * lâmina por cor de Nichirin. Lê só o catálogo estático público, para
 * que texto de pacote do Mestre não chegue ao portal.
 */
export function buildArsenalRing(): RingItem[] {
    const arsenalBase = `${import.meta.env.BASE_URL}arsenal/`;
    const items: RingItem[] = [
        {
            id: 'bastao-triplo-mecanico',
            name: 'Bastão Triplo Mecânico',
            note: MISSING_TEXT,
            color: '#bec9da',
            src: `${arsenalBase}bastao-triplo-loop.webp`,
            model: `${arsenalBase}bastao-triplo.glb`,
        },
        {
            id: 'extase-tesoura',
            name: 'Êxtase · Tesoura da Névoa Sagrada',
            note: MISSING_TEXT,
            color: '#E2E8F0',
            src: `${arsenalBase}extase-tesoura-loop.webp`,
            model: `${arsenalBase}extase-tesoura.glb`,
        },
        {
            id: 'correntes-de-jade',
            name: 'Correntes de Jade Ceifadoras de Chi',
            note: MISSING_TEXT,
            color: '#34D399',
            src: `${arsenalBase}correntes-de-jade-loop.webp`,
            model: `${arsenalBase}correntes-de-jade.glb`,
        },
        {
            id: 'imperators-edge',
            name: "Imperator's Edge · Estandarte das Cem Legiões",
            note: MISSING_TEXT,
            color: '#D4A037',
            src: `${arsenalBase}imperators-edge-loop.webp`,
            model: `${arsenalBase}imperators-edge.glb`,
        },
        {
            id: 'weal-and-woe',
            name: 'Weal and Woe · Lanças Gêmeas de Obsidiana',
            note: MISSING_TEXT,
            color: '#94A3B8',
            src: `${arsenalBase}weal-and-woe-loop.webp`,
            model: `${arsenalBase}weal-and-woe.glb`,
        },
        {
            id: 'orochimaru-jakkojin',
            name: 'Orochimaru Jakkojin · Serpente do Dia Fechado',
            note: MISSING_TEXT,
            color: '#CBD5E1',
            src: `${arsenalBase}orochimaru-jakkojin-loop.webp`,
            model: `${arsenalBase}orochimaru-jakkojin.glb`,
        },
        {
            id: 'leque-cartografico',
            name: 'Leque de Guerra Cartográfico Dourado',
            note: MISSING_TEXT,
            color: '#C69C4D',
            src: `${arsenalBase}leque-cartografico-loop.webp`,
            model: `${arsenalBase}leque-cartografico.glb`,
        },
    ];
    const katana = WEAPONS_AND_GEAR_DATA.basicArsenal.find((weapon) => weapon.id === 'katana');
    if (katana) {
        items.push({
            id: katana.id,
            name: textOrMissing(katana.name),
            note: textOrMissing(katana.note),
            color: BASE_BLADE_COLOR,
        });
    }
    for (const color of WEAPONS_AND_GEAR_DATA.nichirinColors) {
        items.push({
            id: `nichirin-${color.id}`,
            name: textOrMissing(color.name),
            note: textOrMissing(color.note),
            color: color.swatchHex,
            slug: color.slug,
        });
    }
    return items;
}

/** Graus entre dois itens vizinhos do anel. */
export function ringStep(count: number): number {
    return count > 0 ? 360 / count : 0;
}

/**
 * Raio do anel em múltiplos da largura do item: os itens ficam lado a lado no
 * perímetro com folga `gap` (1 = encostados). Com menos de 3 itens não há
 * polígono; usa uma largura.
 */
export function ringRadiusFactor(count: number, gap = 1.2): number {
    if (count < 3) return 1;
    return gap / 2 / Math.tan(Math.PI / count);
}

export function ringRadius(count: number, itemWidth: number, gap = 1.2): number {
    return itemWidth * ringRadiusFactor(count, gap);
}

/** Índice do item mais perto da frente, para qualquer ângulo (negativo ou > 360). */
export function activeIndexFor(angle: number, count: number): number {
    if (count <= 0) return 0;
    const raw = Math.round(angle / ringStep(count));
    return ((raw % count) + count) % count;
}

/** Ângulo encaixado no item mais próximo, sem dar a volta longa. */
export function snapAngle(angle: number, count: number): number {
    const step = ringStep(count);
    if (step === 0) return angle;
    return Math.round(angle / step) * step;
}

/**
 * Profundidade do item `index` com o anel girado em `angle`: 1 na frente,
 * 0 atrás (cosseno do ângulo relativo, levado a 0..1).
 */
export function itemDepth(index: number, angle: number, count: number): number {
    const relative = ((index * ringStep(count) - angle) * Math.PI) / 180;
    return (Math.cos(relative) + 1) / 2;
}

function clamp01(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return Math.min(1, Math.max(0, value));
}

/** Progresso 0..1 da rolagem vira ângulo do primeiro ao último item. */
export function angleFromProgress(progress: number, count: number): number {
    return clamp01(progress) * Math.max(0, count - 1) * ringStep(count);
}

/**
 * Progresso da seção pinada: 0 quando o topo do trilho encosta no header,
 * 1 quando o palco sticky chega ao fim do trilho.
 */
export function pinProgress(
    top: number,
    height: number,
    viewportHeight: number,
    headerHeight: number
): number {
    const travel = height - (viewportHeight - headerHeight);
    if (travel <= 0) return 0;
    return clamp01((headerHeight - top) / travel);
}

/** Ângulo do item `index` mais perto do ângulo atual (escolhe o caminho curto). */
export function nearestAngleForIndex(index: number, currentAngle: number, count: number): number {
    const step = ringStep(count);
    if (step === 0) return currentAngle;
    const target = index * step;
    const turns = Math.round((currentAngle - target) / 360);
    return target + turns * 360;
}

/**
 * Estado do giro. O ângulo exibido é `progresso + userOffset + residual (+ arrasto)`.
 * `userOffset` é sempre um múltiplo inteiro do passo e só muda por arrasto ou
 * botão; `residual` é o encaixe da rolagem (|residual| <= meio passo) e some à
 * medida que a página rola. Assim, sem arrasto, o topo do trilho sempre mostra o
 * primeiro item e o fim, o último.
 */
export interface RingMotion {
    userOffset: number;
    residual: number;
}

export function ringAngle(progressAngle: number, motion: RingMotion): number {
    return progressAngle + motion.userOffset + motion.residual;
}

/** O residual encolhe na mesma medida que a rolagem anda (sem salto). */
export function relaxResidual(residual: number, scrollDelta: number): number {
    const shrink = Math.abs(scrollDelta);
    if (residual > 0) return Math.max(0, residual - shrink);
    if (residual < 0) return Math.min(0, residual + shrink);
    return 0;
}

/** Encaixe depois de a rolagem parar: só exibe o item mais próximo, sem mudar o deslocamento do usuário. */
export function settleAfterScroll(
    progressAngle: number,
    motion: RingMotion,
    count: number
): RingMotion {
    return {
        userOffset: motion.userOffset,
        residual: snapAngle(progressAngle, count) - progressAngle,
    };
}

/**
 * Encaixe depois de arrasto ou inércia: o ângulo livre vai para o item mais
 * próximo e o deslocamento do usuário vira um número inteiro de passos.
 */
export function settleAfterDrag(
    freeAngle: number,
    progressAngle: number,
    count: number
): RingMotion {
    const step = ringStep(count);
    if (step === 0) return { userOffset: 0, residual: 0 };
    const base = snapAngle(progressAngle, count);
    const steps = Math.round((snapAngle(freeAngle, count) - base) / step);
    return { userOffset: steps * step, residual: base - progressAngle };
}

/** Botão ou seta: um passo a partir do item encaixado. */
export function stepRing(
    progressAngle: number,
    motion: RingMotion,
    direction: 1 | -1,
    count: number
): RingMotion {
    const step = ringStep(count);
    const base = snapAngle(progressAngle, count);
    return { userOffset: motion.userOffset + direction * step, residual: base - progressAngle };
}

/** Inércia: velocidade decai por frame de ~16 ms. */
export function decayVelocity(velocity: number, elapsedMs: number, friction = 0.94): number {
    return velocity * Math.pow(friction, elapsedMs / 16);
}

/** Contador "03 / 13". */
export function formatRingCounter(index: number, count: number): string {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${pad(index + 1)} / ${pad(count)}`;
}
