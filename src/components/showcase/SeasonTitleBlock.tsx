import { Checker, Dots } from './PosterOrnaments';
import { TITLE_WRAP, pad2 } from './posterKit';

interface SeasonTitleBlockProps {
    categoryLabel: string;
    total: number;
    accent: string;
}

/**
 * Bloco de título grande (Ref. Season II "■ 2023 NEW PROJECT · SEASON II ·
 * barra preta de subtítulo · xadrez"): o nome da categoria faz o papel de "SEASON",
 * o total de itens o do "II" e o resto do rótulo vai na barra preta.
 */
export function SeasonTitleBlock({ categoryLabel, total, accent }: SeasonTitleBlockProps) {
    const [head, ...rest] = categoryLabel.split(' · ');
    const tail = rest.join(' · ');

    return (
        <div className="@container relative w-full">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#ECEAE4]">
                <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5"
                    style={{ backgroundColor: accent }}
                />
                Sob o Eclipse · Sistema
            </p>
            <div className="mt-2 flex flex-wrap items-end gap-x-3 border-b-2 border-[#1E2434] pb-1 text-[#ECEAE4]">
                <p
                    className={`font-display text-[clamp(2rem,11cqi,4.5rem)] font-extrabold uppercase leading-[0.9] ${TITLE_WRAP}`}
                >
                    {head}
                </p>
                <p
                    aria-hidden="true"
                    className="ml-auto font-display text-[clamp(2.75rem,22cqi,7rem)] font-extrabold leading-[0.8] tabular-nums"
                >
                    {pad2(total)}
                </p>
            </div>
            {tail && (
                <p className="mt-2 inline-block bg-[#1E2434] px-3 py-1 font-sans text-sm font-bold text-[#ECEAE4]">
                    {tail}
                </p>
            )}
            <p className="mt-3 max-w-88 text-xs leading-relaxed text-[#9CA3B4]">
                {total} no elenco. Escolha uma fatia para trocar o card acima.
            </p>
            <div className="mt-4 flex items-center gap-5">
                <Checker
                    color="#9CA3B4"
                    className="h-6 w-6"
                />
                <Dots color="#9CA3B4" />
            </div>
        </div>
    );
}
