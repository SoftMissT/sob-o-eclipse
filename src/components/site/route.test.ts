import { describe, expect, it } from 'vitest';
import { INITIAL_ROUTE, nextRouteState, parseRoute, type RouteState } from './route';

describe('rota por hash (arquitetura multi-telas)', () => {
    it('cada domínio abre sua própria tela dedicada e #/estudio não é mais rota pública', () => {
        expect(parseRoute('#/sistema')).toBe('sistema');
        expect(parseRoute('#/sistema/regras')).toBe('sistema');
        expect(parseRoute('#/fichas')).toBe('fichas');
        expect(parseRoute('#/dossie')).toBe('dossie');
        expect(parseRoute('#dossie')).toBe('dossie');
        expect(parseRoute('#/arsenal')).toBe('arsenal');
        expect(parseRoute('#/mundo')).toBe('mundo');
        expect(parseRoute('#/missoes')).toBe('missoes');
        expect(parseRoute('#/mapa')).toBe('missoes');
        expect(parseRoute('#/sessoes')).toBe('sessoes');
        expect(parseRoute('#/estudio')).toBe('topo');
        expect(parseRoute('')).toBe('topo');
        expect(parseRoute('#topo')).toBe('topo');
    });

    it('nextRouteState atualiza screen e incrementa seq ao trocar de tela', () => {
        const dossie = nextRouteState('#/dossie', INITIAL_ROUTE);
        expect(dossie.screen).toBe('dossie');
        expect(dossie.seq).toBeGreaterThan(INITIAL_ROUTE.seq);

        const arsenal = nextRouteState('#/arsenal', dossie);
        expect(arsenal.screen).toBe('arsenal');
        expect(arsenal.seq).toBeGreaterThan(dossie.seq);
    });

    it('um hashchange que repete a mesma tela devolve o mesmo objeto', () => {
        const current: RouteState = nextRouteState('#/sistema', INITIAL_ROUTE);
        expect(nextRouteState('#/sistema', current)).toBe(current);
        const arsenal = nextRouteState('#/arsenal', INITIAL_ROUTE);
        expect(nextRouteState('#/arsenal', arsenal)).toBe(arsenal);
    });
});
