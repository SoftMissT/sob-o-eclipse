/**
 * Quebra o texto corrido de uma Forma de Respiração em trechos tipados
 * (declaração da manobra, introdução, níveis NR/Nv e regras nomeadas).
 *
 * Contrato: SEM PERDA. Cada trecho guarda em `raw` a fatia exata do texto
 * original; `segments.map((s) => s.raw).join('')` é idêntico à entrada.
 * Os campos derivados (`label`, `text`, `detail`...) são só recortes dessas
 * fatias, sem reescrita. Cortes acontecem apenas no começo de frase de nível
 * superior (fora de parênteses), ou entre itens de nível separados por "; ".
 */

export type BreathingTierScale = 'NR' | 'Nv';

interface SegmentBase {
    /** Fatia crua do texto original, incluindo o espaço que a separa da próxima. */
    raw: string;
}

/** Frase de abertura do tipo "Manobra Especial (…)." ou "Passiva." */
export interface ActionSegment extends SegmentBase {
    kind: 'action';
    /** "Manobra Especial", "Passiva"… */
    label: string;
    /** Conteúdo do parêntese que segue o rótulo, sem os parênteses. */
    note?: string;
}

/** Frases corridas antes do primeiro nível ou regra. */
export interface IntroSegment extends SegmentBase {
    kind: 'intro';
    text: string;
}

/** Linha de escada: "NR 2 (3 PDR): …", "NR 3+: …", "Nv 4 (CD 12): …". */
export interface TierSegment extends SegmentBase {
    kind: 'tier';
    scale: BreathingTierScale;
    /** Marcador como escrito: "NR 1", "NR 1–2", "NR 3+", "Nv 14". */
    level: string;
    from: number;
    to?: number;
    orHigher: boolean;
    /** Conteúdo do parêntese do marcador: "3 PDR", "CD 12", "Corpo de Pedra". */
    detail?: string;
    text: string;
}

/** Bloco rotulado: "Degelo Gradual: …", "Sinergia (Água, Vento): …". */
export interface RuleSegment extends SegmentBase {
    kind: 'rule';
    label: string;
    text: string;
}

/** Texto sem nenhuma estrutura reconhecida (ex.: pacotes importados). */
export interface PlainSegment extends SegmentBase {
    kind: 'text';
    text: string;
}

export type BreathingTextSegment =
    ActionSegment | IntroSegment | TierSegment | RuleSegment | PlainSegment;

const TIER_RE = /^(NR|Nv)\s+(\d+)(?:\s*[–-]\s*(\d+))?(\+)?(?:\s*\(([^()]*)\))?\s*:(?:\s+|$)/u;
/** "Manobra Única", "Manobra Ataque + Especial", "Manobra Reação ou Completa", "Passiva". */
const ACTION_LABEL_RE =
    /^(Manobra\s+\p{Lu}\p{L}*(?:\s*(?:\+|&|\/|ou)\s*\p{Lu}\p{L}*)*|Passiva|Reação)/u;
const UPPER_START_RE = /^\p{Lu}/u;
/** Limite total do rótulo (parênteses longos como "Estado de Frio Extremo (…)" entram). */
const MAX_RULE_LABEL_CHARS = 320;
/** Limite do texto fora de parênteses: o nome em si precisa ser curto. */
const MAX_RULE_LABEL_OUTSIDE_CHARS = 70;
const MAX_RULE_LABEL_WORDS = 6;
/** Enumerador de modo no começo do rótulo: "(2) Modo Coagulação Protetora (…):". */
const ENUMERATOR_RE = /^\(\d+\)\s+/u;

/** Índices onde começam as frases de nível superior (parênteses em profundidade 0). */
function sentenceStarts(source: string): number[] {
    const starts = [0];
    let depth = 0;
    for (let i = 0; i < source.length; i++) {
        const ch = source[i];
        if (ch === '(') depth++;
        else if (ch === ')') depth = Math.max(0, depth - 1);
        else if (ch === '.' && depth === 0 && /\s/.test(source[i + 1] ?? '')) {
            let j = i + 1;
            while (j < source.length && /\s/.test(source[j])) j++;
            if (j < source.length) starts.push(j);
        }
    }
    return starts;
}

interface TierHead {
    headLength: number;
    scale: BreathingTierScale;
    level: string;
    from: number;
    to?: number;
    orHigher: boolean;
    detail?: string;
}

function matchTier(text: string): TierHead | null {
    const m = TIER_RE.exec(text);
    if (!m) return null;
    const [whole, scale, from, to, plus, detail] = m;
    const colon = whole.lastIndexOf(':');
    return {
        headLength: whole.length,
        scale: scale as BreathingTierScale,
        level: whole
            .slice(0, colon)
            .replace(/\s*\([^()]*\)\s*$/u, '')
            .trim(),
        from: Number(from),
        to: to ? Number(to) : undefined,
        orHigher: Boolean(plus),
        detail: detail?.trim() || undefined,
    };
}

/** Rótulo curto com maiúscula seguido de ":" fora de parênteses. */
function matchRuleLabel(text: string): { label: string; headLength: number } | null {
    const enumerator = ENUMERATOR_RE.exec(text)?.[0] ?? '';
    if (!UPPER_START_RE.test(text.slice(enumerator.length))) return null;
    let depth = 0;
    let outside = '';
    for (let i = enumerator.length; i < text.length && i <= MAX_RULE_LABEL_CHARS; i++) {
        const ch = text[i];
        if (ch === '(') {
            depth++;
            continue;
        }
        if (ch === ')') {
            depth = Math.max(0, depth - 1);
            continue;
        }
        if (depth > 0) continue;
        if (ch === ':') {
            const next = text[i + 1];
            if (next !== undefined && !/\s/.test(next)) return null;
            const words = outside.split(/\s+/).filter((word) => word && !/^[—–-]+$/.test(word));
            if (words.length === 0 || words.length > MAX_RULE_LABEL_WORDS) return null;
            let end = i + 1;
            while (end < text.length && /\s/.test(text[end])) end++;
            return { label: text.slice(0, i).trim(), headLength: end };
        }
        if (ch === '.' || ch === ';' || ch === ',') return null;
        outside += ch;
        if (outside.length > MAX_RULE_LABEL_OUTSIDE_CHARS) return null;
    }
    return null;
}

/** "Manobra Ataque (…)." sozinho na frase. */
function matchAction(sentence: string): { label: string; note?: string } | null {
    const m = ACTION_LABEL_RE.exec(sentence);
    if (!m) return null;
    const label = m[1];
    let i = label.length;
    while (i < sentence.length && /\s/.test(sentence[i])) i++;
    let note: string | undefined;
    if (sentence[i] === '(') {
        let depth = 0;
        const open = i;
        for (; i < sentence.length; i++) {
            if (sentence[i] === '(') depth++;
            else if (sentence[i] === ')') {
                depth--;
                if (depth === 0) break;
            }
        }
        if (depth !== 0) return null;
        note = sentence.slice(open + 1, i).trim();
        i++;
    }
    if (sentence[i] !== '.') return null;
    if (sentence.slice(i + 1).trim() !== '') return null;
    return { label, note };
}

function makeTier(raw: string, head: TierHead): TierSegment {
    return {
        kind: 'tier',
        raw,
        scale: head.scale,
        level: head.level,
        from: head.from,
        to: head.to,
        orHigher: head.orHigher,
        detail: head.detail,
        text: raw.slice(head.headLength).trim(),
    };
}

/**
 * Dentro de um trecho, separa itens de nível encadeados por "; " em profundidade 0
 * (ex.: "Progressão: Nv 1 (CD 14): …; Nv 2 (CD 14): …").
 */
function splitInlineTiers(segment: TierSegment | RuleSegment): BreathingTextSegment[] {
    const { raw } = segment;
    const head = segment.kind === 'rule' ? matchRuleLabel(raw) : matchTier(raw);
    if (!head) return [segment];
    const bodyStart = head.headLength;

    const cuts: number[] = [];
    // Uma regra cujo corpo já começa com um nível ("Progressão: Nv 1 …") vira cabeçalho.
    if (segment.kind === 'rule' && bodyStart < raw.length && matchTier(raw.slice(bodyStart))) {
        cuts.push(bodyStart);
    }
    let depth = 0;
    for (let i = bodyStart; i < raw.length; i++) {
        const ch = raw[i];
        if (ch === '(') depth++;
        else if (ch === ')') depth = Math.max(0, depth - 1);
        else if ((ch === ';' || ch === ':' || ch === '—') && depth === 0) {
            let j = i + 1;
            while (j < raw.length && /\s/.test(raw[j])) j++;
            if (j > i + 1 && j < raw.length && matchTier(raw.slice(j))) cuts.push(j);
        }
    }
    if (cuts.length === 0) return [segment];

    const firstRaw = raw.slice(0, cuts[0]);
    const pieces: BreathingTextSegment[] = [
        segment.kind === 'rule'
            ? {
                  kind: 'rule',
                  raw: firstRaw,
                  label: segment.label,
                  text: firstRaw.slice(bodyStart).trim(),
              }
            : makeTier(firstRaw, head as TierHead),
    ];
    cuts.forEach((start, index) => {
        const piece = raw.slice(start, cuts[index + 1] ?? raw.length);
        pieces.push(makeTier(piece, matchTier(piece) as TierHead));
    });
    return pieces;
}

function finalize(
    raw: string,
    kind: BreathingTextSegment['kind'],
    label?: string
): BreathingTextSegment {
    if (kind === 'tier') {
        const head = matchTier(raw);
        if (head) return makeTier(raw, head);
    }
    if (kind === 'rule' && label !== undefined) {
        const head = matchRuleLabel(raw);
        return {
            kind: 'rule',
            raw,
            label,
            text: head ? raw.slice(head.headLength).trim() : raw.trim(),
        };
    }
    if (kind === 'intro') return { kind: 'intro', raw, text: raw.trim() };
    return { kind: 'text', raw, text: raw.trim() };
}

export function parseBreathingFormText(description: string): BreathingTextSegment[] {
    if (!description) return [];
    const starts = sentenceStarts(description);
    const sentences = starts.map((start, i) =>
        description.slice(start, starts[i + 1] ?? description.length)
    );

    type Draft = { kind: BreathingTextSegment['kind']; raw: string; label?: string; note?: string };
    const drafts: Draft[] = [];

    sentences.forEach((sentence, index) => {
        if (matchTier(sentence)) {
            drafts.push({ kind: 'tier', raw: sentence });
            return;
        }
        const rule = matchRuleLabel(sentence);
        if (rule) {
            drafts.push({ kind: 'rule', raw: sentence, label: rule.label });
            return;
        }
        if (index === 0) {
            const action = matchAction(sentence);
            if (action) {
                drafts.push({
                    kind: 'action',
                    raw: sentence,
                    label: action.label,
                    note: action.note,
                });
                return;
            }
        }
        const current = drafts[drafts.length - 1];
        if (current && current.kind !== 'action') current.raw += sentence;
        else drafts.push({ kind: 'intro', raw: sentence });
    });

    const structured = drafts.some((d) => d.kind !== 'intro');
    if (!structured) return [{ kind: 'text', raw: description, text: description.trim() }];

    return drafts.flatMap((draft): BreathingTextSegment[] => {
        if (draft.kind === 'action') {
            return [
                {
                    kind: 'action',
                    raw: draft.raw,
                    label: draft.label ?? '',
                    note: draft.note || undefined,
                },
            ];
        }
        const segment = finalize(draft.raw, draft.kind, draft.label);
        const pieces =
            segment.kind === 'tier' || segment.kind === 'rule'
                ? splitInlineTiers(segment)
                : [segment];
        return pieces.flatMap(detachTrailingNote);
    });
}

/**
 * Um nível termina na primeira frase. Frases seguintes ("NR 4 (5 PDR): 2d10. Pode
 * consumir…") costumam valer para a Forma toda, então viram um trecho `text` logo
 * depois, na mesma posição do original.
 */
function detachTrailingNote(segment: BreathingTextSegment): BreathingTextSegment[] {
    if (segment.kind !== 'tier') return [segment];
    const { raw } = segment;
    const head = matchTier(raw);
    if (!head) return [segment];
    const cut = sentenceStarts(raw.slice(head.headLength))[1];
    if (cut === undefined) return [segment];
    const at = head.headLength + cut;
    const noteRaw = raw.slice(at);
    if (!noteRaw.trim()) return [segment];
    return [makeTier(raw.slice(0, at), head), { kind: 'text', raw: noteRaw, text: noteRaw.trim() }];
}

/** "Céu em Chamas (Ni no Kata - Nobori)" → título + romanização do parêntese final. */
export function splitBreathingFormName(name: string): { title: string; romanization?: string } {
    const trimmed = name.trim();
    if (!trimmed.endsWith(')')) return { title: trimmed };
    let depth = 0;
    for (let i = trimmed.length - 1; i >= 0; i--) {
        const ch = trimmed[i];
        if (ch === ')') depth++;
        else if (ch === '(') {
            depth--;
            if (depth === 0) {
                const title = trimmed.slice(0, i).trim();
                const romanization = trimmed.slice(i + 1, -1).trim();
                if (!title || !romanization) return { title: trimmed };
                return { title, romanization };
            }
        }
    }
    return { title: trimmed };
}
