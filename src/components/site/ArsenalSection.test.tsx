import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GM_RELEASE_CONFIG } from '../../config/gmReleaseConfig';
import { WEAPONS_AND_GEAR_DATA } from '../../data/weaponsAndGear';
import { applyGmPreviewOverrides } from '../../utils/contentStore';
import { isNavigableModule } from '../Sidebar';
import { ArsenalSection } from './ArsenalSection';
import { buildArsenalRing } from './arsenalRing';

const modules = GM_RELEASE_CONFIG.filter(isNavigableModule);
const html = renderToStaticMarkup(<ArsenalSection modules={modules} />);

describe('Arsenal: anel de armas', () => {
    it('mantém a âncora e o cabeçalho do capítulo', () => {
        expect(html).toContain('id="arsenal"');
        expect(html).toContain('武器');
        expect(html).toContain('무기');
    });

    it('renderiza o anel com todas as armas, a primeira em foco', () => {
        const ring = buildArsenalRing();
        expect(html).toContain('class="arsenal-ring"');
        expect(html.match(/class="arsenal-ring-item"/g)).toHaveLength(ring.length);
        expect(html.match(/data-active="true"/g)).toHaveLength(1);
        expect(html).toContain(`01 / ${ring.length}`);
        expect(html).toContain('class="arsenal-model-poster"');
        expect(html).toContain('aria-roledescription="carrossel"');
    });

    it('tem região viva que anuncia só o nome, e botões de anterior e próxima', () => {
        expect(html).toMatch(/aria-live="polite"[^>]*>Arma em foco: Bastão Triplo Mecânico</);
        expect(html).toContain('aria-label="Arma anterior"');
        expect(html).toContain('aria-label="Próxima arma"');
        expect(html).toContain('Arraste a arma para orbitar');
    });

    it('o painel mostra só o nome e o contador, sem descrição nem rótulo de categoria', () => {
        expect(html).toContain('arsenal-panel-name');
        expect(html).toContain('arsenal-counter');
        expect(html).not.toContain('arsenal-panel-note');
        expect(html).not.toContain('arsenal-panel-kicker');
        expect(html).not.toContain('Arma base');
        expect(html).not.toContain(buildArsenalRing()[0].note);
    });

    it('o feixe de luz e o brilho do chão ficam no palco', () => {
        expect(html).toContain('arsenal-beam');
        expect(html).toContain('arsenal-spotlight');
    });

    it('mostra só armas: sem respirações, grade de cores, mídia ou registros selados', () => {
        for (const absent of [
            'Respirações',
            'Cores de Nichirin',
            'Armas de Pacto',
            'Ver Armas',
            'media-slot',
            'sealed-record',
            'Registro selado pelo Mestre',
        ]) {
            expect(html, absent).not.toContain(absent);
        }
    });

    it('não usa preto nem branco puros nem travessão', () => {
        expect(html).not.toMatch(/#000(000)?\b|#fff(fff)?\b/i);
        expect(html).not.toContain(String.fromCharCode(0x2014));
    });

    it('com o capítulo de armas selado, não mostra nenhum dado do catálogo', () => {
        const sealed = applyGmPreviewOverrides(GM_RELEASE_CONFIG, { 'weapons-gear': false }).filter(
            isNavigableModule
        );
        const sealedHtml = renderToStaticMarkup(<ArsenalSection modules={sealed} />);

        expect(sealedHtml).toContain('id="arsenal"');
        expect(sealedHtml).toContain('Registro selado pelo Mestre');
        expect(sealedHtml).not.toContain('arsenal-ring');
        for (const color of WEAPONS_AND_GEAR_DATA.nichirinColors) {
            expect(sealedHtml, color.name).not.toContain(color.note);
            expect(sealedHtml, color.name).not.toContain(color.swatchHex);
        }
        expect(sealedHtml).not.toContain('Katana');
        expect(sealedHtml).not.toContain('Bastão Triplo Mecânico');
        expect(sealedHtml).not.toContain('arsenal-model');
    });
});
