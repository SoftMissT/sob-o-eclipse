import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BREATHINGS_DATA } from '../../data/breathings';
import { BreathingFormCard } from './BreathingFormCard';

const formOf = (id: string, order: number) =>
    BREATHINGS_DATA.find((b) => b.id === id)!.forms.find((f) => f.order === order)!;

const textOf = (html: string) =>
    html
        .replace(/<[^>]+>/g, '')
        .replace(/&#x27;/g, "'")
        .replace(/&amp;/g, '&');

describe('BreathingFormCard', () => {
    it('segue o modelo do operador (Água, 1º Estilo)', () => {
        const html = renderToStaticMarkup(
            <BreathingFormCard
                form={formOf('agua', 1)}
                accent="#3B82F6"
            />
        );
        const text = textOf(html);

        expect(text).toContain('1º Estilo - Barra de Superfície da Água');
        expect(text).toContain('Ichi no Kata - Minamo Giri');
        expect(text).toContain('Tipo de Manobra: Única');
        expect(text).not.toContain('Manobra Única.');
        expect(text).toContain(
            'Nível 1 - Acrescenta 1d6 de dano ao próximo ataque bem-sucedido. 1 PDR.'
        );
        expect(text).toContain('Nível 4 - O dano adicional aumenta para 4d6. 3 PDR.');
        expect(html).not.toContain('NR 1<');
        expect(text).not.toContain('a partir do NR');
        expect(html).toContain('max-w-[72ch]');
    });

    it('mostra requisito de NR e regras nomeadas na ordem do texto', () => {
        const text = textOf(
            renderToStaticMarkup(
                <BreathingFormCard
                    form={formOf('chamas', 9)}
                    accent="#DC2626"
                />
            )
        );

        // O requisito já está na nota da manobra; não repete numa linha "Requisito".
        expect(text).toContain('Tipo de Manobra: Completa (disponível a partir do NR 2;');
        expect(text).not.toContain('Requisito:');
        expect(text).toContain('Nível 2 - ');
        expect(text.indexOf('Brasas Supremas')).toBeLessThan(text.indexOf('Sinergia (Amor'));
    });

    it('mostra "Requisito" só quando o texto não diz o NR, e não dobra ordinal', () => {
        const base = formOf('agua', 1);
        const text = textOf(
            renderToStaticMarkup(
                <BreathingFormCard
                    form={{ ...base, nrRequired: 3, name: '2º Pacto Teste (Kata)' }}
                    accent="#fff"
                />
            )
        );
        expect(text).toContain('Requisito: a partir do NR 3');
        expect(text).toContain('2º Pacto Teste');
        expect(text).not.toContain('Estilo - 2º Pacto');
    });

    it('renderiza todo o conteúdo das regras sem perder trechos', () => {
        for (const breath of BREATHINGS_DATA) {
            for (const form of breath.forms) {
                const text = textOf(
                    renderToStaticMarkup(
                        <BreathingFormCard
                            form={form}
                            accent="#C69C4D"
                        />
                    )
                );
                // Toda palavra do texto original precisa estar no card.
                for (const word of form.description.split(/\s+/)) {
                    const core = word.replace(/^[(]+|[).,;:]+$/g, '');
                    // "Manobra X." de abertura vira "Tipo de Manobra: X" (pedido do operador).
                    if (core.length > 2 && core !== 'Manobra')
                        expect(text, `${breath.id}#${form.order}: ${core}`).toContain(core);
                }
            }
        }
    });
});
