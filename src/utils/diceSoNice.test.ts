import { describe, expect, it } from 'vitest';
import {
    DEFAULT_DICE_SO_NICE_PROFILE,
    exportDiceSoNiceJson,
    parseDiceFormula,
    parseDiceSoNiceJson,
    rollParsedFormula,
} from './diceSoNice';

describe('diceSoNice: parser oficial Foundry + motor de fórmulas', () => {
    it('faz parse do formato oficial exportado pelo Dice So Nice (appearance.global + sfxList)', () => {
        const sample = {
            appearance: {
                global: {
                    labelColor: '#FFD27A',
                    diceColor: '#B1121A',
                    outlineColor: '#5A0A0A',
                    edgeColor: '#FFF2C2',
                    texture: 'marble',
                    material: 'metal',
                    font: 'Bruno Ace',
                    colorset: 'custom',
                    system: 'standard',
                },
            },
            sfxList: [
                {
                    diceType: 'd20',
                    onResult: ['20'],
                    specialEffect: 'PlaySoundEpicWin',
                },
            ],
            settings: { enabled: true, scale: 75 },
        };

        const parsed = parseDiceSoNiceJson(sample, 'Meus Dados Soft');
        expect(parsed.ok).toBe(true);
        if (!parsed.ok) return;

        expect(parsed.profile.appearance.global.diceColor).toBe('#B1121A');
        expect(parsed.profile.appearance.global.labelColor).toBe('#FFD27A');
        expect(parsed.profile.appearance.global.edgeColor).toBe('#FFF2C2');
        expect(parsed.profile.appearance.global.material).toBe('metal');
        expect(parsed.profile.appearance.global.texture).toBe('marble');
        expect(parsed.profile.sfxList).toHaveLength(1);

        const exported = JSON.parse(exportDiceSoNiceJson(parsed.profile));
        expect(exported.appearance.global.diceColor).toBe('#B1121A');
    });

    it('aceita também colorset da API (foreground/background) e rejeita JSON inválido', () => {
        const apiParsed = parseDiceSoNiceJson({
            name: 'blood_moon',
            foreground: '#ffffff',
            background: '#4a0000',
            material: 'glass',
        });
        expect(apiParsed.ok).toBe(true);
        if (apiParsed.ok) {
            expect(apiParsed.profile.appearance.global.labelColor).toBe('#ffffff');
            expect(apiParsed.profile.appearance.global.diceColor).toBe('#4a0000');
            expect(apiParsed.profile.appearance.global.material).toBe('glass');
        }

        expect(parseDiceSoNiceJson({ foo: 'bar' }).ok).toBe(false);
        expect(parseDiceSoNiceJson(null).ok).toBe(false);
    });

    it('faz parse e rola fórmulas RPG com precisão e detecta crítico 20', () => {
        const f = parseDiceFormula('1d20 + 5');
        expect(f).toEqual({
            terms: [{ count: 1, sides: 20 }],
            modifier: 5,
            normalized: '1d20 + 5',
        });

        const crit = rollParsedFormula(f!, 'Ataque Padrão', () => 0.99);
        expect(crit.dice[0]).toEqual({ sides: 20, value: 20 });
        expect(crit.total).toBe(25);
        expect(crit.isCrit20).toBe(true);
        expect(crit.isFumble1).toBe(false);

        // Vantagem e Desvantagem em 1d20
        let seq = 0;
        const seqRng = () => [0.1, 0.9][seq++ % 2]; // 3 e 19
        const adv = rollParsedFormula(f!, 'Ataque', seqRng, 'adv');
        expect(adv.dice).toHaveLength(2);
        expect(adv.dice[0].dropped).toBe(true);
        expect(adv.dice[1].dropped).toBe(false);
        expect(adv.total).toBe(19 + 5);

        seq = 0;
        const dis = rollParsedFormula(f!, 'Ataque', seqRng, 'dis');
        expect(dis.dice[0].dropped).toBe(false);
        expect(dis.dice[1].dropped).toBe(true);
        expect(dis.total).toBe(3 + 5);

        expect(parseDiceFormula('1d7')).toBeNull();
        expect(DEFAULT_DICE_SO_NICE_PROFILE.appearance.global.material).toBe('metal');
    });
});
