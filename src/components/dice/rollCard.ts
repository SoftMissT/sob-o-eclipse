/**
 * Dados do cartão de rolagem no estilo do chat do Foundry VTT: fórmula em
 * notação Foundry, um chip por dado (descartado riscado, 20 natural verde,
 * 1 natural vermelho) e o tipo de rolagem. Sem React e sem DOM.
 */
import type { DiceRollResult } from '../../utils/diceSoNice';

export type ChipTone = 'dropped' | 'crit' | 'fumble' | 'normal';

export interface CardDie {
    sides: number;
    value: number;
    dropped: boolean;
    tone: ChipTone;
}

/** Só existe vantagem/desvantagem de fato quando a rolagem descartou um dado. */
export function keepMode(result: DiceRollResult): 'kh' | 'kl' | null {
    if (!result.dice.some((d) => d.dropped)) return null;
    if (result.mode === 'adv') return 'kh';
    if (result.mode === 'dis') return 'kl';
    return null;
}

function formatModifier(mod: number): string {
    if (mod === 0) return '';
    return mod > 0 ? ` + ${mod}` : ` - ${Math.abs(mod)}`;
}

/**
 * Fórmula como o Foundry escreve: "2d20kh + 3", "2d20kl", "3d6", "1d20 + 2d6 - 1".
 * Os termos vêm dos dados rolados, não do modo: com Vantagem ligada, um 3d6
 * continua 3d6.
 */
export function foundryNotation(result: DiceRollResult): string {
    const keep = keepMode(result);
    const terms: { count: number; sides: number }[] = [];
    for (const die of result.dice) {
        const last = terms[terms.length - 1];
        if (last && last.sides === die.sides) last.count += 1;
        else terms.push({ count: 1, sides: die.sides });
    }
    // Sem dados (não acontece com fórmula válida): fica a fórmula original.
    if (terms.length === 0) return result.formula;
    const dice = terms
        .map((t) => `${t.count}d${t.sides}${keep && t.sides === 20 ? keep : ''}`)
        .join(' + ');
    return `${dice}${formatModifier(result.modifier)}`;
}

export function chipTone(sides: number, value: number, dropped: boolean): ChipTone {
    if (dropped) return 'dropped';
    if (sides === 20 && value === 20) return 'crit';
    if (sides === 20 && value === 1) return 'fumble';
    return 'normal';
}

export function cardDice(result: DiceRollResult): CardDie[] {
    return result.dice.map((d) => {
        const dropped = Boolean(d.dropped);
        return {
            sides: d.sides,
            value: d.value,
            dropped,
            tone: chipTone(d.sides, d.value, dropped),
        };
    });
}

/** Rótulo do tipo de rolagem, só quando houve descarte. */
export function keepLabel(result: DiceRollResult): 'Vantagem' | 'Desvantagem' | null {
    const keep = keepMode(result);
    return keep === 'kh' ? 'Vantagem' : keep === 'kl' ? 'Desvantagem' : null;
}

/** Texto lido pelo leitor de tela quando o cartão aparece. */
export function cardAnnouncement(result: DiceRollResult): string {
    const flavor = result.label ?? 'Rolagem';
    const tag = keepLabel(result);
    const nat = result.isCrit20 ? ', 20 natural' : result.isFumble1 ? ', 1 natural' : '';
    return `${flavor}${tag ? ` com ${tag.toLowerCase()}` : ''}: ${foundryNotation(result)}, total ${result.total}${nat}.`;
}
