import { useState } from 'react';
import type { OriginRule } from '../../types/system';
import { INK_FOCUS, INK_SOFT } from './posterKit';

interface OriginAbilityMenuProps {
    origin: OriginRule;
    accent: string;
}

interface MenuEntry {
    id: string;
    label: string;
    body: string;
}

/**
 * Menu-lista da esquerda (Ref. Haozai) com os blocos de texto.
 * Regra do operador: todo texto de habilidade fica visível desde o início.
 * O menu não esconde nada: cada item rola até o seu bloco e o destaca.
 */
export function OriginAbilityMenu({ origin, accent }: OriginAbilityMenuProps) {
    const [highlighted, setHighlighted] = useState(0);
    const entries: MenuEntry[] = [
        { id: 'resumo', label: 'Resumo', body: origin.summary },
        ...origin.abilities.map((ab) => ({
            id: `nv-${ab.level}`,
            label: `Nível ${ab.level} · ${ab.name}`,
            body: ab.description,
        })),
    ];
    const blockId = (id: string) => `origin-${origin.id}-${id}`;

    const goTo = (index: number) => {
        setHighlighted(index);
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        document
            .getElementById(blockId(entries[index].id))
            ?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    };

    return (
        <div className="space-y-6">
            <nav aria-label={`Habilidades de ${origin.name}`}>
                <ul className="flex flex-col gap-1.5">
                    {entries.map((entry, i) => {
                        const isHighlighted = i === highlighted;
                        return (
                            <li key={entry.id}>
                                <button
                                    type="button"
                                    aria-current={isHighlighted ? 'true' : undefined}
                                    aria-controls={blockId(entry.id)}
                                    onClick={() => goTo(i)}
                                    className={`relative w-full min-h-10 border border-[#1E2434] px-4 py-2 text-center font-sans text-xs font-semibold leading-snug transition-colors ${
                                        isHighlighted
                                            ? 'bg-[#1E2434] text-[#ECEAE4]'
                                            : 'bg-transparent text-[#ECEAE4] hover:bg-[#111622]'
                                    } ${INK_FOCUS}`}
                                >
                                    {isHighlighted && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-y-0 left-0 w-1"
                                            style={{ backgroundColor: accent }}
                                        />
                                    )}
                                    {entry.label}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            <div className="space-y-5">
                {entries.map((entry, i) => (
                    <article
                        key={entry.id}
                        id={blockId(entry.id)}
                        aria-labelledby={`${blockId(entry.id)}-titulo`}
                        className="scroll-mt-[calc(var(--site-header-h)+1rem)] border-l-[3px] pl-3 transition-colors"
                        style={{ borderColor: i === highlighted ? accent : '#1E2434' }}
                    >
                        <h2
                            id={`${blockId(entry.id)}-titulo`}
                            className="font-sans text-[13px] font-bold leading-snug tracking-normal"
                        >
                            {entry.label}
                        </h2>
                        <p
                            className="mt-1 text-[12.5px] leading-relaxed"
                            style={{ color: INK_SOFT }}
                        >
                            {entry.body}
                        </p>
                    </article>
                ))}
            </div>
        </div>
    );
}
