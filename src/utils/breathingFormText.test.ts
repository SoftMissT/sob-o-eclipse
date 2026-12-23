import { describe, expect, it } from 'vitest';
import { BREATHINGS_DATA } from '../data/breathings';
import {
    parseBreathingFormText,
    splitBreathingFormName,
    type BreathingTextSegment,
    type TierSegment,
} from './breathingFormText';

const ALL_FORMS = BREATHINGS_DATA.flatMap((breath) =>
    breath.forms.map((form) => ({ id: `${breath.id}#${form.order}`, form }))
);

const tiers = (segments: BreathingTextSegment[]) =>
    segments.filter((s): s is TierSegment => s.kind === 'tier');

describe('parseBreathingFormText', () => {
    it('cobre o catálogo inteiro (72 formas, incluindo a 1ª da Água)', () => {
        expect(ALL_FORMS).toHaveLength(72);
    });

    it.each(ALL_FORMS)('não perde nem reordena texto: $id', ({ form }) => {
        const segments = parseBreathingFormText(form.description);
        expect(segments.map((s) => s.raw).join('')).toBe(form.description);
        expect(segments.every((s) => s.raw.length > 0)).toBe(true);
    });

    it.each(ALL_FORMS.filter(({ form }) => form.description.startsWith('Manobra ')))(
        'abertura "Manobra …" vira declaração (sem repetir no card): $id',
        ({ form }) => {
            expect(parseBreathingFormText(form.description)[0].kind).toBe('action');
        }
    );

    it('aceita tipos compostos na declaração', () => {
        const [first] = parseBreathingFormText(
            'Manobra Reação ou Completa (alcance 6 m). Base. NR 1 (1 PDR): x.'
        );
        expect(first).toMatchObject({
            kind: 'action',
            label: 'Manobra Reação ou Completa',
            note: 'alcance 6 m',
        });
    });

    it('separa declaração, introdução, escada e regra nomeada', () => {
        const chamas1 = BREATHINGS_DATA.find((b) => b.id === 'chamas')!.forms[0];
        const segments = parseBreathingFormText(chamas1.description);
        expect(segments.map((s) => s.kind)).toEqual([
            'action',
            'intro',
            'tier',
            'tier',
            'tier',
            'tier',
            'rule',
        ]);
        expect(segments[0]).toMatchObject({ kind: 'action', label: 'Manobra Especial' });
        expect(tiers(segments).map((t) => [t.level, t.detail])).toEqual([
            ['NR 1', '2 PDR'],
            ['NR 2', '3 PDR'],
            ['NR 3', '3 PDR'],
            ['NR 4', '4 PDR'],
        ]);
        expect(segments[6]).toMatchObject({ label: 'Combinação com Rengoku' });
    });

    it('não corta dentro de parênteses nem em menções soltas a NR', () => {
        const text =
            'Manobra Especial. Golpe (NR 3: 2d8; NR 4: 3d8). Atinge até 3 (NR 3) ou 4 (NR 4) alvos. NR 1 (2 PDR): 1d8.';
        const segments = parseBreathingFormText(text);
        expect(segments.map((s) => s.kind)).toEqual(['action', 'intro', 'tier']);
        expect(segments[1].raw).toBe(
            'Golpe (NR 3: 2d8; NR 4: 3d8). Atinge até 3 (NR 3) ou 4 (NR 4) alvos. '
        );
    });

    it('aceita marcadores sem custo, com faixa, com "+" e com nome', () => {
        const segments = parseBreathingFormText(
            'Passiva. Base. NR 2: a. NR 1–2 (3 PDR): b. NR 3+ (4 PDR): c. NR 1 (Corpo de Pedra): d.'
        );
        expect(
            tiers(segments).map((t) => ({
                l: t.level,
                f: t.from,
                to: t.to,
                p: t.orHigher,
                d: t.detail,
            }))
        ).toEqual([
            { l: 'NR 2', f: 2, to: undefined, p: false, d: undefined },
            { l: 'NR 1–2', f: 1, to: 2, p: false, d: '3 PDR' },
            { l: 'NR 3+', f: 3, to: undefined, p: true, d: '4 PDR' },
            { l: 'NR 1', f: 1, to: undefined, p: false, d: 'Corpo de Pedra' },
        ]);
    });

    it('reconhece regras com travessão, parêntese longo e enumerador de modo', () => {
        const neve1 = BREATHINGS_DATA.find((b) => b.id === 'neve')!.forms[0];
        const neve4 = BREATHINGS_DATA.find((b) => b.id === 'neve')!.forms[3];
        const labels = (d: string) =>
            parseBreathingFormText(d).flatMap((s) => (s.kind === 'rule' ? [s.label] : []));
        expect(labels(neve1.description)).toEqual([
            'Passiva Especial — Congelar',
            'Degelo Gradual',
        ]);
        expect(labels(neve4.description)[0]).toMatch(/^Estado de Frio Extremo \(/);
        expect(labels('Manobra Única. Base. (2) Modo Teste (alvo: 1): efeito.')).toEqual([
            '(2) Modo Teste (alvo: 1)',
        ]);
    });

    it('quebra listas de nível encadeadas por "; " (Nv da Recuperação)', () => {
        const recuperacao = BREATHINGS_DATA.find((b) => b.id === 'recuperacao')!.forms[0];
        const segments = parseBreathingFormText(recuperacao.description);
        const nv = tiers(segments).filter((t) => t.scale === 'Nv');
        expect(nv).toHaveLength(14);
        expect(nv[0]).toMatchObject({ level: 'Nv 1', detail: 'CD 14' });
        const heading = segments[segments.indexOf(nv[0]) - 1];
        expect(heading).toMatchObject({
            kind: 'rule',
            label: 'Progressão por Nível de Personagem',
            text: '',
        });
    });

    it('destaca a frase geral que vem depois do último nível', () => {
        const segments = parseBreathingFormText(
            'Manobra Ataque. Base. NR 1 (1 PDR): 1d6. NR 2 (2 PDR): 2d6. Vale sempre.'
        );
        expect(segments.map((s) => s.kind)).toEqual(['action', 'intro', 'tier', 'tier', 'text']);
        expect(segments[3]).toMatchObject({ text: '2d6.' });
    });

    it('devolve texto simples quando nada casa (pacotes importados)', () => {
        const free = 'Um texto livre qualquer, sem marcadores. Outra frase.';
        expect(parseBreathingFormText(free)).toEqual([{ kind: 'text', raw: free, text: free }]);
        expect(parseBreathingFormText('')).toEqual([]);
    });

    it('não quebra parênteses desbalanceados', () => {
        const text = 'Manobra Única. Base (sem fechar. NR 1 (1 PDR): x.';
        expect(
            parseBreathingFormText(text)
                .map((s) => s.raw)
                .join('')
        ).toBe(text);
    });
});

describe('splitBreathingFormName', () => {
    it('separa nome em português e romanização final', () => {
        expect(
            splitBreathingFormName('Céu em Chamas Ascendentes (Ni no Kata - Nobori En Ten)')
        ).toEqual({
            title: 'Céu em Chamas Ascendentes',
            romanization: 'Ni no Kata - Nobori En Ten',
        });
        expect(splitBreathingFormName('Passivas — Véu Nebuloso')).toEqual({
            title: 'Passivas — Véu Nebuloso',
        });
    });
});
