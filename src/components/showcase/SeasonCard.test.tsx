import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { jumpToBlock, type JumpEnv, type JumpTarget } from '../../utils/inPageJump';
import { SeasonCard } from './SeasonCard';

/* Sem jsdom no projeto: o salto é testado com fakes mínimos, e o markup pelo SSR. */

function renderCard() {
    return renderToStaticMarkup(
        <SeasonCard
            item={{ id: 'teste', title: 'Mestre Teste', summary: 'Resumo curto.' }}
            index={0}
            total={1}
            categoryLabel="Classes · Caçadores"
            broken={false}
            onBroken={() => {}}
            details={<p>Habilidades</p>}
            detailsSurface="paper"
        />
    );
}

function fakeEnv(target: JumpTarget | null, reduced = false) {
    const asked: string[] = [];
    const env: JumpEnv = {
        getElementById: (id) => {
            asked.push(id);
            return target;
        },
        reducedMotion: () => reduced,
    };
    return { env, asked };
}

function fakeTarget() {
    const calls: { scroll: ScrollIntoViewOptions[]; focus: FocusOptions[] } = {
        scroll: [],
        focus: [],
    };
    const target: JumpTarget = {
        scrollIntoView: (options) => calls.scroll.push(options ?? {}),
        focus: (options) => calls.focus.push(options ?? {}),
    };
    return { target, calls };
}

describe('SeasonCard: "Ver habilidades" rola até a ficha sem trocar de rota', () => {
    it('o link aponta para o bloco da ficha, que aceita foco por script', () => {
        const html = renderCard();
        expect(html).toContain('href="#habilidades-teste"');
        expect(html).toMatch(/<div id="habilidades-teste" tabindex="-1"/i);
    });

    it('cancela a navegação por hash, rola até o bloco e passa o foco para ele', () => {
        const { target, calls } = fakeTarget();
        const { env, asked } = fakeEnv(target);
        let prevented = 0;

        const ok = jumpToBlock(
            { preventDefault: () => (prevented += 1) },
            'habilidades-teste',
            env
        );

        expect(ok).toBe(true);
        expect(prevented).toBe(1);
        expect(asked).toEqual(['habilidades-teste']);
        expect(calls.scroll).toEqual([{ block: 'start', behavior: 'smooth' }]);
        expect(calls.focus).toEqual([{ preventScroll: true }]);
    });

    it('com movimento reduzido, a rolagem é instantânea', () => {
        const { target, calls } = fakeTarget();
        const { env } = fakeEnv(target, true);
        jumpToBlock({ preventDefault: () => {} }, 'habilidades-teste', env);
        expect(calls.scroll).toEqual([{ block: 'start', behavior: 'instant' }]);
    });

    it('sem o bloco, o clique continua cancelado e nada quebra', () => {
        const { env } = fakeEnv(null);
        let prevented = false;
        const ok = jumpToBlock({ preventDefault: () => (prevented = true) }, 'nao-existe', env);
        expect(ok).toBe(false);
        expect(prevented).toBe(true);
    });
});
