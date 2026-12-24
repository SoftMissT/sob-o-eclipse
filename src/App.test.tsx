import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App na capa (#topo)', () => {
    const html = renderToStaticMarkup(<App />);

    it('monta a capa isolada com atalhos para todas as telas dedicadas', () => {
        const ids = [...html.matchAll(/<section id="([a-z]+)"/g)].map((match) => match[1]);
        expect(ids).toEqual(['topo']);
        for (const id of ['dossie', 'arsenal', 'mundo', 'missoes', 'sessoes', 'fichas', 'sistema']) {
            expect(html).toContain(`href="#/${id}"`);
        }
        expect(html).not.toContain('href="#/estudio"');
    });

    it('tem link de salto para o main focável e a camada de ambiente atrás de tudo', () => {
        expect(html).toMatch(/<a href="#main" class="site-skip">/);
        expect(html).toMatch(/<main id="main" tabindex="-1"/i);
        expect(html).toMatch(/<div class="site-ambient" aria-hidden="true">/);
        expect(html.indexOf('site-ambient')).toBeLessThan(html.indexOf('<header'));
    });

    it('o cabeçalho fixo leva às 7 telas dedicadas, com busca e sem Estúdio/Painel do Mestre', () => {
        for (const id of ['dossie', 'arsenal', 'mundo', 'missoes', 'sessoes', 'fichas', 'sistema']) {
            expect(html).toContain(`href="#/${id}"`);
        }
        expect(html).toContain('href="#topo"');
        expect(html).toContain('aria-keyshortcuts="Control+K"');
        expect(html).not.toContain('aria-label="Painel do Mestre"');
        expect(html).not.toContain('Estúdio');
    });
});

describe('App em telas dedicadas (#/dossie, #/arsenal, #/sistema, #/fichas)', () => {
    it('abre #/dossie isolado com retorno à capa pelo logo e rodapé', () => {
        const dossie = renderToStaticMarkup(<App initialHash="#/dossie" />);
        expect(dossie).toContain('id="dossie"');
        expect(dossie).not.toContain('id="arsenal"');
        expect(dossie).toMatch(/<a href="#topo" class="site-logo"/);
        expect(dossie).toMatch(/<a href="#topo" class="site-footer-link">/);
        expect(dossie).toMatch(/href="#\/dossie" class="site-nav-link" aria-current="page"/);
    });

    it('abre #/arsenal isolado, sem misturar outras seções', () => {
        const arsenal = renderToStaticMarkup(<App initialHash="#/arsenal" />);
        expect(arsenal).toContain('id="arsenal"');
        expect(arsenal).not.toContain('id="dossie"');
        expect(arsenal).not.toContain('id="sessoes"');
        expect(arsenal).toMatch(/href="#\/arsenal" class="site-nav-link" aria-current="page"/);
    });

    it('abre #/sistema isolado com o índice lateral e a visão geral', () => {
        const sistema = renderToStaticMarkup(<App initialHash="#/sistema" />);
        expect(sistema).toContain('id="sistema-conteudo"');
        expect(sistema).toContain('Referência rápida');
        expect(sistema).not.toMatch(/<section id="dossie"/);
        expect(sistema).toMatch(/href="#\/sistema" class="site-nav-link" aria-current="page"/);
    });

    it('abre #/fichas isolado com o arquivo 9:16', () => {
        const fichas = renderToStaticMarkup(<App initialHash="#/fichas" />);
        expect(fichas).toContain('id="fichas-conteudo"');
        expect(fichas).not.toMatch(/<section id="dossie"/);
        expect(fichas).toMatch(/href="#\/fichas" class="site-nav-link" aria-current="page"/);
    });
});
