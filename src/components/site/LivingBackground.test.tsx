import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LivingBackground } from './LivingBackground';

describe('LivingBackground', () => {
    it('renderiza o contêiner decorativo, estático até o efeito decidir', () => {
        const html = renderToStaticMarkup(<LivingBackground chapter="topo" />);
        expect(html).toBe('<div class="site-living" data-mode="static" aria-hidden="true"></div>');
    });

    it('não desenha canvas nem texto no HTML inicial', () => {
        const html = renderToStaticMarkup(<LivingBackground chapter="arsenal" />);
        expect(html).not.toContain('<canvas');
        expect(html).toMatch(/aria-hidden="true"/);
    });
});
