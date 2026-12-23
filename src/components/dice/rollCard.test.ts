import { describe, expect, it } from 'vitest';
import {
    parseDiceFormula,
    rollParsedFormula,
    type DiceRollMode,
    type DiceRollResult,
} from '../../utils/diceSoNice';
import { cardAnnouncement, cardDice, chipTone, foundryNotation, keepLabel } from './rollCard';

/** Rola com uma sequência fixa: cada número r vira 1 + floor(r × lados). */
function roll(
    formula: string,
    seq: number[],
    mode: DiceRollMode = 'normal',
    label?: string
): DiceRollResult {
    const parsed = parseDiceFormula(formula);
    if (!parsed) throw new Error(`fórmula inválida: ${formula}`);
    const queue = [...seq];
    return rollParsedFormula(parsed, label, () => queue.shift() ?? 0, mode);
}

describe('cartão de rolagem: notação Foundry', () => {
    it('1d20 + 3 normal fica 1d20 + 3', () => {
        expect(foundryNotation(roll('1d20 + 3', [0.5]))).toBe('1d20 + 3');
    });

    it('vantagem vira 2d20kh e desvantagem 2d20kl, com o modificador', () => {
        expect(foundryNotation(roll('1d20 + 3', [0.95, 0.1], 'adv'))).toBe('2d20kh + 3');
        expect(foundryNotation(roll('1d20', [0.95, 0.1], 'dis'))).toBe('2d20kl');
        expect(foundryNotation(roll('1d20 - 2', [0.3, 0.6], 'dis'))).toBe('2d20kl - 2');
    });

    it('com Vantagem ligada, um 3d6 continua 3d6 (sem kh e sem selo de vantagem)', () => {
        const r = roll('3d6', [0.1, 0.5, 0.9], 'adv');
        expect(r.mode).toBe('adv');
        expect(foundryNotation(r)).toBe('3d6');
        expect(keepLabel(r)).toBeNull();
        expect(cardDice(r).every((d) => !d.dropped)).toBe(true);
    });

    it('fórmula mista e d100 seguem a ordem dos termos', () => {
        expect(foundryNotation(roll('1d20 + 2d6 - 1', [0.5, 0.2, 0.7]))).toBe('1d20 + 2d6 - 1');
        expect(foundryNotation(roll('1d100', [0.36]))).toBe('1d100');
        expect(foundryNotation(roll('2d4 + 1d8 + 5', [0.1, 0.9, 0.4]))).toBe('2d4 + 1d8 + 5');
    });

    it('o selo segue o descarte: Vantagem, Desvantagem ou nada', () => {
        expect(keepLabel(roll('1d20', [0.95, 0.1], 'adv'))).toBe('Vantagem');
        expect(keepLabel(roll('1d20', [0.95, 0.1], 'dis'))).toBe('Desvantagem');
        expect(keepLabel(roll('1d20', [0.95]))).toBeNull();
    });
});

describe('cartão de rolagem: chips dos dados', () => {
    it('descartado é riscado e cinza mesmo mostrando 20', () => {
        expect(chipTone(20, 20, true)).toBe('dropped');
        expect(chipTone(20, 1, true)).toBe('dropped');
    });

    it('d20 mantido em 20 é verde, em 1 é vermelho; d6 em 6 fica neutro', () => {
        expect(chipTone(20, 20, false)).toBe('crit');
        expect(chipTone(20, 1, false)).toBe('fumble');
        expect(chipTone(20, 13, false)).toBe('normal');
        expect(chipTone(6, 6, false)).toBe('normal');
        expect(chipTone(6, 1, false)).toBe('normal');
    });

    it('vantagem: os dois d20 aparecem, o menor riscado, na ordem rolada', () => {
        // 0.1 → 3 e 0.95 → 20: com vantagem, fica o 20 e o 3 é descartado.
        const r = roll('1d20 + 3', [0.1, 0.95], 'adv');
        expect(cardDice(r)).toEqual([
            { sides: 20, value: 3, dropped: true, tone: 'dropped' },
            { sides: 20, value: 20, dropped: false, tone: 'crit' },
        ]);
        expect(r.total).toBe(23);
    });

    it('desvantagem com 1 natural: o 1 fica vermelho e o outro riscado', () => {
        const r = roll('1d20', [0.0, 0.6], 'dis');
        expect(cardDice(r).map((d) => d.tone)).toEqual(['fumble', 'dropped']);
        expect(r.total).toBe(1);
    });

    it('o anúncio traz rótulo, notação, total e o natural', () => {
        const r = roll('1d20 + 3', [0.95, 0.1], 'adv', 'Ataque Padrão');
        expect(cardAnnouncement(r)).toBe(
            'Ataque Padrão com vantagem: 2d20kh + 3, total 23, 20 natural.'
        );
        expect(cardAnnouncement(roll('3d6', [0, 0, 0]))).toBe('Rolagem: 3d6, total 3.');
    });
});
