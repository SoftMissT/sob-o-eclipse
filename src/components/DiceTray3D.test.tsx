import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseDiceFormula, rollParsedFormula, type DiceRollMode } from '../utils/diceSoNice';
import { DiceTray3D, RollCard } from './DiceTray3D';

const QUICK = [
    { label: 'Ataque Padrão (FOR)', formula: '1d20 + 3' },
    { label: 'Batismo de Forja', formula: '1d6' },
] as const;

function roll(formula: string, seq: number[], mode: DiceRollMode = 'normal', label?: string) {
    const queue = [...seq];
    return rollParsedFormula(parseDiceFormula(formula)!, label, () => queue.shift() ?? 0, mode);
}

/** Atributos e texto de cada botão do seletor de modo. */
function modeButtons(html: string): Record<string, string> {
    const out: Record<string, string> = {};
    for (const m of html.matchAll(
        /<button[^>]*aria-pressed="(true|false)"[^>]*>([^<]+)<\/button>/g
    )) {
        out[m[2]] = m[1];
    }
    return out;
}

describe('mesa de dados: HUD no estilo do Foundry', () => {
    const html = renderToStaticMarkup(<DiceTray3D quickRolls={QUICK} />);

    it('abre em Normal, sem vantagem nem desvantagem ligadas', () => {
        expect(modeButtons(html)).toEqual({
            Normal: 'true',
            Vantagem: 'false',
            Desvantagem: 'false',
        });
    });

    it('um só registro de rolagens no lugar dos painéis Histórico e Resultado', () => {
        expect(html).toContain('aria-label="Registro de rolagens"');
        expect(html).not.toContain('Histórico');
        expect(html).not.toContain('Resultado da rolagem');
        expect(html).toContain('Nenhuma rolagem ainda.');
    });

    it('mantém o dock: fórmula, d4 a d100, rolagens rápidas, tela cheia e Dice So Nice', () => {
        expect(html).toContain('aria-label="Fórmula de dados"');
        for (const sides of [4, 6, 8, 10, 12, 20, 100])
            expect(html).toContain(`Adicionar 1d${sides} à fórmula`);
        for (const q of QUICK) expect(html).toContain(q.label);
        expect(html).toContain('Tela cheia');
        expect(html).toContain('Dice So Nice');
    });
});

describe('cartão de rolagem', () => {
    it('vantagem: notação 2d20kh, selo, descartado riscado e 20 natural em verde', () => {
        // 0.1 → 3 (descartado) e 0.95 → 20 (mantido).
        const card = renderToStaticMarkup(
            <RollCard result={roll('1d20 + 3', [0.1, 0.95], 'adv', 'Ataque')} />
        );
        expect(card).toContain('Ataque');
        expect(card).toContain('2d20kh + 3');
        expect(card).toContain('Vantagem');
        expect(card).toMatch(/title="d20: 3 \(descartado\)"[^]*?line-through[^]*?3/);
        expect(card).toMatch(/title="d20: 20 \(20 natural\)"[^]*?text-\[#86EFAC\][^]*?20/);
        expect(card).toMatch(/Total <\/span>23<\/p>/);
    });

    it('1 natural em vermelho; 3d6 com Vantagem ligada fica 3d6 sem selo', () => {
        const fumble = renderToStaticMarkup(
            <RollCard result={roll('1d20', [0], 'normal', 'Teste')} />
        );
        expect(fumble).toMatch(/title="d20: 1 \(1 natural\)"[^]*?text-\[#FCA5A5\]/);

        const d6 = renderToStaticMarkup(
            <RollCard result={roll('3d6', [0.1, 0.5, 0.9], 'adv', 'Dano')} />
        );
        expect(d6).toContain('>3d6<');
        expect(d6).not.toContain('Vantagem');
        expect(d6).not.toContain('line-through');
        expect(d6.match(/<li title="d6: /g)).toHaveLength(3);
    });
});
