export const PACT_SEGMENTS = [
    { id: 'left', label: 'Esquerdo' },
    { id: 'center', label: 'Central' },
    { id: 'right', label: 'Direito' },
] as const;

export type PactSegment = (typeof PACT_SEGMENTS)[number]['id'];
export type PactMarks = readonly PactSegment[] | null;

export function markPactSegment(marks: PactMarks, segment: PactSegment): PactMarks {
    if (!marks || marks.includes(segment)) return marks;
    return [...marks, segment];
}

/** GLTFLoader sanitiza espaços e pontuação nos nomes exportados pelo Blender. */
export function pactSegmentOf(nodeName: string): PactSegment | undefined {
    const name = nodeName
        .toLowerCase()
        .replace(/[_.·]+/g, ' ')
        .replace(/\s+/g, ' ');
    if (name.startsWith('segmento esquerdo') || name.startsWith('inlay esquerda')) return 'left';
    if (name.startsWith('segmento central') || name.startsWith('inlay centro')) return 'center';
    if (name.startsWith('segmento direito') || name.startsWith('inlay direita')) return 'right';
    return undefined;
}

const TAP_RADIUS_PX = 6;

export function withinPactTap(start: { x: number; y: number }, x: number, y: number) {
    return Math.hypot(x - start.x, y - start.y) <= TAP_RADIUS_PX;
}
