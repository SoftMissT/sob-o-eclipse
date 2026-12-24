import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SiteHeader } from './SiteHeader';

function renderHeader(props: Partial<Parameters<typeof SiteHeader>[0]> = {}) {
    return renderToStaticMarkup(
        <SiteHeader
            activeSection="arsenal"
            onOpenSearch={() => {}}
            {...props}
        />
    );
}

describe('SiteHeader', () => {
    it('marca a aba ativa nas duas navegações e tinge o cabeçalho pelo capítulo', () => {
        const html = renderHeader();
        expect(
            html.match(/href="#\/arsenal" class="site-(nav|menu)-link" aria-current="page"/g)
        ).toHaveLength(2);
        expect(html.match(/aria-current="page"/g)).toHaveLength(2);
        expect(html).toContain('data-tone="black"');
        expect(renderHeader({ activeSection: 'dossie' })).toContain('data-tone="black"');
    });

    it('na capa nenhuma aba fica ativa', () => {
        expect(renderHeader({ activeSection: 'topo' })).not.toContain('aria-current');
    });

    it('na tela do Sistema a aba Sistema fica ativa como página, e o fundo é preto', () => {
        const html = renderHeader({ activeSection: 'sistema' });
        expect(
            html.match(/href="#\/sistema" class="site-(nav|menu)-link" aria-current="page"/g)
        ).toHaveLength(2);
        expect(html.match(/aria-current="location"/g)).toBeNull();
        expect(html).toContain('data-tone="black"');
    });

    it('as sete abas do menu têm nome e subtítulo, e todas apontam para suas telas dedicadas', () => {
        const html = renderHeader();
        const menu = html.slice(
            html.indexOf('<nav id="site-menu"'),
            html.indexOf('</nav>', html.indexOf('<nav id="site-menu"'))
        );
        const items = menu.match(/class="site-menu-link"/g) ?? [];
        expect(items).toHaveLength(7);
        const notes = [...menu.matchAll(/class="site-menu-note">([^<]+)</g)].map((m) => m[1]);
        expect(notes).toEqual([
            'Arquivo da campanha',
            'Lâminas e armas',
            'Cronologia',
            'Atuais &amp; Emergenciais',
            'Toda sexta, 21h',
            'Arquivo &amp; facções',
            'Manual de regras',
        ]);
        expect(menu).toContain('href="#/dossie"');
        expect(menu).toContain('href="#/arsenal"');
        expect(menu).toContain('href="#/fichas"');
        expect(menu).toContain('href="#/sistema"');
        expect(menu).toContain('href="#/sessoes"');
        expect(menu).not.toContain('href="#/estudio"');
    });

    it('o menu do celular começa fechado e é controlado pelo botão', () => {
        const html = renderHeader();
        expect(html).toMatch(
            /<nav id="site-menu" aria-label="Menu principal" class="site-menu lg:hidden" hidden="">/
        );
        expect(html).toContain('aria-label="Abrir menu"');
        expect(html).toMatch(/aria-expanded="false" aria-controls="site-menu"/);
    });

    it('não exibe o botão do Painel do Mestre no cabeçalho', () => {
        const html = renderHeader();
        expect(html).not.toContain('Painel do Mestre');
    });
});
