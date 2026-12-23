import type { ReactNode } from 'react';
import type { BreathingForm } from '../../types/system';
import {
    parseBreathingFormText,
    splitBreathingFormName,
    type ActionSegment,
    type BreathingTextSegment,
    type TierSegment,
} from '../../utils/breathingFormText';

interface BreathingFormCardProps {
    form: BreathingForm;
    /** Cor de destaque da Respiração (borda e marcadores). */
    accent: string;
}

/** "NR 2" → "Nível 2"; "NR 1–2" → "Nível 1–2"; "Nv 4" → "Nível 4". */
function tierLevelLabel(tier: TierSegment): string {
    const range = tier.to !== undefined ? `${tier.from}–${tier.to}` : String(tier.from);
    return `Nível ${range}${tier.orHigher ? '+' : ''}`;
}

/** Só a pontuação de separação da lista ("; ") sai; o texto da regra fica intacto. */
function tierEffectText(text: string): string {
    const trimmed = text.replace(/[;,]\s*$/u, '').trimEnd();
    return /[.!?)]$/u.test(trimmed) ? trimmed : `${trimmed}.`;
}

function isCost(detail: string | undefined): detail is string {
    return Boolean(detail && /\bPDR\b/u.test(detail));
}

function TierLine({ tier }: { tier: TierSegment }) {
    const cost = isCost(tier.detail) ? tier.detail : undefined;
    const named = !cost && tier.detail ? tier.detail : undefined;
    return (
        <li className="pl-4 -indent-4 text-[13.5px] leading-[1.7] text-[#D6D2C9]">
            <strong className="font-semibold text-[#ECEAE4]">
                {tierLevelLabel(tier)}
                {named ? ` (${named})` : ''} -
            </strong>{' '}
            {tierEffectText(tier.text)}
            {cost ? (
                <>
                    {' '}
                    <strong className="font-semibold text-[#C69C4D] whitespace-nowrap">
                        {cost}.
                    </strong>
                </>
            ) : null}
        </li>
    );
}

function LabeledLine({ label, children }: { label: string; children: ReactNode }) {
    return (
        <p className="text-[13.5px] leading-[1.7] text-[#D6D2C9]">
            <strong className="font-semibold text-[#ECEAE4]">{label}:</strong> {children}
        </p>
    );
}

type Block =
    | { type: 'tiers'; tiers: TierSegment[] }
    | { type: 'segment'; segment: Exclude<BreathingTextSegment, TierSegment | ActionSegment> };

/**
 * Agrupa níveis consecutivos numa lista, mantendo a ordem do texto original.
 * A declaração "Manobra X." sai daqui: ela vira a linha "Tipo de Manobra".
 */
function toBlocks(segments: BreathingTextSegment[]): Block[] {
    const blocks: Block[] = [];
    for (const segment of segments) {
        if (segment.kind === 'action') continue;
        if (segment.kind === 'tier') {
            const last = blocks[blocks.length - 1];
            if (last?.type === 'tiers') last.tiers.push(segment);
            else blocks.push({ type: 'tiers', tiers: [segment] });
        } else {
            blocks.push({ type: 'segment', segment });
        }
    }
    return blocks;
}

export function BreathingFormCard({ form, accent }: BreathingFormCardProps) {
    const { title, romanization } = splitBreathingFormName(form.name);
    const segments = parseBreathingFormText(form.description);
    const action = segments.find((s) => s.kind === 'action');
    const actionValue = action
        ? `${action.label.replace(/^Manobra\s+/u, '')}${action.note ? ` (${action.note})` : ''}`
        : form.actionType;
    // "1º Pacto …" já traz o ordinal; não vira "1º Estilo - 1º Pacto".
    const heading =
        form.order > 0 && !/^\d+º/u.test(title) ? `${form.order}º Estilo - ${title}` : title;
    // A nota da manobra costuma já dizer "disponível a partir do NR X" ou "exclusiva do NR 4".
    const requirementInNote = Boolean(
        action?.note &&
        new RegExp(`(a partir do|exclusiva do) NR ${form.nrRequired}\\b`, 'u').test(action.note)
    );
    const blocks = toBlocks(segments);
    // O custo por nível já aparece no fim de cada linha; o resumo só entra quando falta.
    const levelsShowCost = segments.some((s) => s.kind === 'tier' && isCost(s.detail));

    return (
        <article
            className="border border-[#1E2434] border-l-2 bg-[#0B0E15]/80 px-6 py-5"
            style={{ borderLeftColor: accent }}
            aria-label={heading}
        >
            <div className="max-w-[72ch] space-y-4">
                <header className="space-y-1">
                    <h4 className="font-display text-[19px] leading-snug text-[#ECEAE4]">
                        {heading}
                    </h4>
                    {romanization ? (
                        <p className="text-[13px] font-medium text-[#9CA3B4]">{romanization}</p>
                    ) : null}
                </header>

                <div className="space-y-0.5">
                    {actionValue ? (
                        <LabeledLine label="Tipo de Manobra">{actionValue}</LabeledLine>
                    ) : null}
                    {form.nrRequired > 1 && !requirementInNote ? (
                        <LabeledLine label="Requisito">
                            a partir do NR {form.nrRequired}
                        </LabeledLine>
                    ) : null}
                    {form.pdrCost && !levelsShowCost ? (
                        <LabeledLine label="Custo">{form.pdrCost}</LabeledLine>
                    ) : null}
                    {form.folegoCost ? (
                        <LabeledLine label="Fôlego">{form.folegoCost}</LabeledLine>
                    ) : null}
                </div>

                {blocks.map((block, index) => {
                    if (block.type === 'tiers') {
                        return (
                            <ol
                                key={index}
                                className="space-y-1.5"
                                aria-label="Níveis"
                            >
                                {block.tiers.map((tier, tierIndex) => (
                                    <TierLine
                                        key={tierIndex}
                                        tier={tier}
                                    />
                                ))}
                            </ol>
                        );
                    }
                    const { segment } = block;
                    if (segment.kind === 'rule') {
                        return (
                            <section
                                key={index}
                                className="space-y-1"
                            >
                                <h5
                                    className="text-[13.5px] font-semibold leading-snug text-[#C69C4D]"
                                    style={{
                                        borderLeft: `2px solid ${accent}`,
                                        paddingLeft: '0.5rem',
                                    }}
                                >
                                    {segment.label}
                                </h5>
                                {segment.text ? (
                                    <p className="text-[13.5px] leading-[1.7] text-[#D6D2C9]">
                                        {segment.text}
                                    </p>
                                ) : null}
                            </section>
                        );
                    }
                    return (
                        <p
                            key={index}
                            className="text-[13.5px] leading-[1.7] text-[#D6D2C9]"
                        >
                            {segment.text}
                        </p>
                    );
                })}
            </div>
        </article>
    );
}
