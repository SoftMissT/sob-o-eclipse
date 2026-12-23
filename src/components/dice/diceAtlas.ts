/**
 * Pintura do atlas de cada dado no canvas 2D: fundo na cor do perfil Dice So
 * Nice, textura procedural, sombreado de chanfro nas bordas da face e o número
 * em cada face. Gera também um mapa só com os números (emissivo), que mantém a
 * leitura mesmo nos materiais metálicos. Sem three: a cena transforma os canvas
 * em texturas.
 */
import type { DiceSoNiceAppearance } from '../../utils/diceSoNice';
import {
    atlasLayout,
    faceGlyphs,
    seededRandom,
    type AtlasCell,
    type AtlasLayout,
    type DieKind,
    type DieModel,
    type FaceGlyph,
} from './diceModels';

/** Resolução da célula por face: o d4 tem números menores, então ganha mais pixels. */
export function atlasCellPx(kind: DieKind): number {
    return kind === 'd4' ? 448 : 320;
}

export const ATLAS_GUTTER_RATIO = 0.055;

export function atlasFor(model: DieModel): AtlasLayout {
    const cellPx = atlasCellPx(model.kind);
    return atlasLayout(model, cellPx, Math.round(cellPx * ATLAS_GUTTER_RATIO));
}

/** Nome de fonte do perfil sem caracteres que quebrem a declaração CSS. */
function cleanFontName(font: string): string {
    return font.replace(/["'\\;{}<>]/g, '').trim();
}

export function diceFontStack(font: string): string {
    const name = cleanFontName(font);
    return name && name.toLowerCase() !== 'cinzel'
        ? `"${name}", "Cinzel", Georgia, serif`
        : '"Cinzel", Georgia, serif';
}

/**
 * Espera a fonte do perfil (e a Cinzel de reserva) carregar antes de pintar,
 * com prazo: um perfil importado pode citar uma fonte que o site não tem.
 */
export async function ensureDiceFont(font: string, timeoutMs = 1200): Promise<void> {
    if (typeof document === 'undefined' || !document.fonts?.load) return;
    const families = [...new Set([cleanFontName(font), 'Cinzel'].filter(Boolean))];
    const loads = families.map((family) =>
        document.fonts.load(`700 64px "${family}"`, '0123456789').catch(() => [])
    );
    await Promise.race([
        Promise.all(loads),
        new Promise((resolve) => window.setTimeout(resolve, timeoutMs)),
    ]);
}

export interface PaintedAtlas {
    layout: AtlasLayout;
    /** Cor do dado com textura, chanfro e números. */
    color: HTMLCanvasElement;
    /** Só os números, sobre preto: mapa emissivo. */
    glow: HTMLCanvasElement;
}

function makeCanvas(width: number, height: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
}

/** Cor hexadecimal com alfa (aceita #rgb e #rrggbb do perfil). */
function withAlpha(hex: string, alpha: number): string {
    let h = hex.replace('#', '');
    if (h.length === 3)
        h = h
            .split('')
            .map((c) => c + c)
            .join('');
    h = h.slice(0, 6).padEnd(6, '0');
    const n = Number.parseInt(h, 16);
    if (Number.isNaN(n)) return `rgba(255,255,255,${alpha})`;
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function tracePolygon(ctx: CanvasRenderingContext2D, poly: AtlasCell['polygonPx']) {
    ctx.beginPath();
    poly.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
}

/** Textura procedural da célula, com sorteio próprio da face (cada face difere). */
function paintTexture(
    ctx: CanvasRenderingContext2D,
    appearance: DiceSoNiceAppearance,
    cell: AtlasCell,
    size: number,
    seed: number
) {
    const random = seededRandom(seed);
    const { originX: ox, originY: oy } = cell;
    const at = (u: number, v: number): [number, number] => [ox + u * size, oy + v * size];
    const edge = appearance.edgeColor;

    switch (appearance.texture) {
        case 'marble':
            for (let i = 0; i < 9; i += 1) {
                ctx.beginPath();
                const [x0, y0] = at(-0.1, random());
                ctx.moveTo(x0, y0);
                const [c1x, c1y] = at(0.3 + random() * 0.2, random());
                const [c2x, c2y] = at(0.6 + random() * 0.2, random());
                const [x1, y1] = at(1.1, random());
                ctx.bezierCurveTo(c1x, c1y, c2x, c2y, x1, y1);
                ctx.strokeStyle =
                    i % 3 === 0 ? 'rgba(0,0,0,0.22)' : withAlpha(edge, 0.16 + random() * 0.14);
                ctx.lineWidth = size * (0.004 + random() * 0.016);
                ctx.stroke();
            }
            break;
        case 'swirl': {
            const [cx, cy] = at(0.3 + random() * 0.4, 0.3 + random() * 0.4);
            for (let r = 0.06; r < 0.9; r += 0.07) {
                ctx.beginPath();
                const start = random() * Math.PI * 2;
                ctx.arc(cx, cy, r * size, start, start + Math.PI * (0.8 + random()));
                ctx.strokeStyle = withAlpha(edge, 0.12 + random() * 0.12);
                ctx.lineWidth = size * 0.012;
                ctx.stroke();
            }
            break;
        }
        case 'fire': {
            const [cx, cy] = at(0.5, 1.05);
            const grad = ctx.createRadialGradient(cx, cy, size * 0.05, cx, cy, size * 0.95);
            grad.addColorStop(0, 'rgba(255,190,90,0.5)');
            grad.addColorStop(0.45, 'rgba(255,90,30,0.22)');
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(ox, oy, size, size);
            for (let i = 0; i < 6; i += 1) {
                ctx.beginPath();
                const [x0, y0] = at(0.1 + random() * 0.8, 1);
                ctx.moveTo(x0, y0);
                const [qx, qy] = at(random(), 0.5);
                const [x1, y1] = at(random(), 0.1 + random() * 0.3);
                ctx.quadraticCurveTo(qx, qy, x1, y1);
                ctx.strokeStyle = 'rgba(255,170,80,0.18)';
                ctx.lineWidth = size * 0.02;
                ctx.stroke();
            }
            break;
        }
        case 'eclipse': {
            const [cx, cy] = at(0.72, 0.28);
            const corona = ctx.createRadialGradient(cx, cy, size * 0.12, cx, cy, size * 0.42);
            corona.addColorStop(0, withAlpha(edge, 0.5));
            corona.addColorStop(0.35, withAlpha(edge, 0.16));
            corona.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = corona;
            ctx.fillRect(ox, oy, size, size);
            ctx.beginPath();
            ctx.arc(cx, cy, size * 0.14, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0,0,0,0.42)';
            ctx.fill();
            break;
        }
        case 'stars':
            for (let i = 0; i < 70; i += 1) {
                const [x, y] = at(random(), random());
                ctx.beginPath();
                ctx.arc(x, y, size * (0.002 + random() * 0.006), 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255,255,255,${0.35 + random() * 0.55})`;
                ctx.fill();
            }
            break;
        case 'ice':
            for (let i = 0; i < 14; i += 1) {
                ctx.beginPath();
                const [x0, y0] = at(random(), random());
                const len = size * (0.2 + random() * 0.5);
                ctx.moveTo(x0, y0);
                ctx.lineTo(x0 + len, y0 - len * 0.6);
                ctx.strokeStyle = 'rgba(235,248,255,0.16)';
                ctx.lineWidth = size * (0.003 + random() * 0.01);
                ctx.stroke();
            }
            break;
        case 'bronze':
            for (let i = 0; i < 90; i += 1) {
                const y = oy + random() * size;
                ctx.fillStyle = random() < 0.5 ? 'rgba(255,214,150,0.07)' : 'rgba(40,20,0,0.08)';
                ctx.fillRect(ox, y, size, size * 0.004);
            }
            break;
        default:
            break;
    }

    // Grão fino em toda textura: tira o aspecto de cor chapada.
    for (let i = 0; i < 160; i += 1) {
        const [x, y] = at(random(), random());
        ctx.fillStyle = random() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(x, y, size * 0.006, size * 0.006);
    }
}

/** Chanfro: borda interna escurecida e um fio de luz na aresta da face. */
function paintBevel(
    ctx: CanvasRenderingContext2D,
    cell: AtlasCell,
    size: number,
    edgeColor: string
) {
    ctx.save();
    tracePolygon(ctx, cell.polygonPx);
    ctx.clip();
    const glow = ctx.createRadialGradient(
        cell.centerX,
        cell.centerY,
        0,
        cell.centerX,
        cell.centerY,
        size * 0.5
    );
    glow.addColorStop(0, 'rgba(255,255,255,0.07)');
    glow.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = glow;
    ctx.fillRect(cell.originX, cell.originY, size, size);
    tracePolygon(ctx, cell.polygonPx);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,0.32)';
    ctx.lineWidth = size * 0.07;
    ctx.stroke();
    tracePolygon(ctx, cell.polygonPx);
    ctx.strokeStyle = withAlpha(edgeColor, 0.55);
    ctx.lineWidth = size * 0.016;
    ctx.stroke();
    ctx.restore();
}

function drawGlyph(
    targets: { color: CanvasRenderingContext2D; glow: CanvasRenderingContext2D },
    glyph: FaceGlyph,
    cell: AtlasCell,
    pxPerUnit: number,
    appearance: DiceSoNiceAppearance,
    fontStack: string
) {
    const x = cell.centerX + glyph.x * pxPerUnit;
    const y = cell.centerY - glyph.y * pxPerUnit;
    let fontPx = glyph.size * pxPerUnit;
    const measureCtx = targets.color;
    measureCtx.font = `700 ${fontPx}px ${fontStack}`;
    const width = measureCtx.measureText(glyph.text).width;
    const maxWidth = glyph.maxWidth * pxPerUnit;
    if (width > maxWidth) fontPx *= maxWidth / width;
    const font = `700 ${fontPx}px ${fontStack}`;

    for (const [ctx, isGlow] of [
        [targets.color, false],
        [targets.glow, true],
    ] as const) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-glyph.angle);
        ctx.font = font;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        const m = ctx.measureText(glyph.text);
        const ascent = m.actualBoundingBoxAscent || fontPx * 0.7;
        const descent = m.actualBoundingBoxDescent || 0;
        const baseline = (ascent - descent) / 2;
        const barW = m.width * 0.64;
        const barH = Math.max(2, fontPx * 0.08);
        const barY = baseline + fontPx * 0.12;

        if (!isGlow) {
            // Sombra curta e contorno: número gravado e legível sobre qualquer textura.
            ctx.fillStyle = 'rgba(0,0,0,0.38)';
            ctx.fillText(glyph.text, fontPx * 0.03, baseline + fontPx * 0.04);
            ctx.lineJoin = 'round';
            ctx.lineWidth = fontPx * 0.15;
            ctx.strokeStyle = appearance.outlineColor;
            ctx.strokeText(glyph.text, 0, baseline);
            if (glyph.underline) ctx.strokeRect(-barW / 2, barY, barW, barH);
        }
        ctx.fillStyle = appearance.labelColor;
        ctx.fillText(glyph.text, 0, baseline);
        if (glyph.underline) ctx.fillRect(-barW / 2, barY, barW, barH);
        ctx.restore();
    }
}

export function paintDieAtlas(model: DieModel, appearance: DiceSoNiceAppearance): PaintedAtlas {
    const layout = atlasFor(model);
    const color = makeCanvas(layout.width, layout.height);
    const glow = makeCanvas(layout.width, layout.height);
    const colorCtx = color.getContext('2d');
    const glowCtx = glow.getContext('2d');
    if (!colorCtx || !glowCtx) return { layout, color, glow };

    colorCtx.fillStyle = appearance.diceColor;
    colorCtx.fillRect(0, 0, layout.width, layout.height);
    glowCtx.fillStyle = '#000000';
    glowCtx.fillRect(0, 0, layout.width, layout.height);

    const fontStack = diceFontStack(appearance.font);
    model.faces.forEach((face, i) => {
        const cell = layout.cells[i];
        colorCtx.save();
        colorCtx.beginPath();
        colorCtx.rect(cell.originX, cell.originY, layout.cellPx, layout.cellPx);
        colorCtx.clip();
        paintTexture(colorCtx, appearance, cell, layout.cellPx, 97 * (i + 1) + model.sides);
        colorCtx.restore();
        paintBevel(colorCtx, cell, layout.cellPx, appearance.edgeColor);
        for (const glyph of faceGlyphs(model, face)) {
            drawGlyph(
                { color: colorCtx, glow: glowCtx },
                glyph,
                cell,
                layout.pxPerUnit,
                appearance,
                fontStack
            );
        }
    });

    return { layout, color, glow };
}
