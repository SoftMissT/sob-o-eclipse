import { describe, expect, it } from 'vitest';
import { GM_RELEASE_CONFIG } from '../../config/gmReleaseConfig';
import {
    getPreviousTheme,
    NAV_SECTIONS,
    navHref,
    parseSectionHash,
    PORTAL_SECTION_IDS,
    pickActiveSection,
    pickModules,
    SECTION_RECORDS,
    SITE_SECTIONS,
} from './sections';

describe('seções da página única', () => {
    it('mantém a ordem das seções principais, sem Fichas e Sistema', () => {
        expect(PORTAL_SECTION_IDS).toEqual([
            'topo',
            'dossie',
            'arsenal',
            'mundo',
            'mapa',
            'sessoes',
        ]);
        expect(PORTAL_SECTION_IDS).not.toContain('fichas');
        expect(PORTAL_SECTION_IDS).not.toContain('sistema');
    });

    it('o menu tem sete abas (sem Estúdio) e cada uma aponta para sua tela dedicada', () => {
        expect(NAV_SECTIONS.map((s) => s.label)).toEqual([
            'Dossiê',
            'Arsenal',
            'Mundo',
            'Mapa',
            'Sessões',
            'Fichas',
            'Sistema',
        ]);
        expect(NAV_SECTIONS.map((s) => navHref(s.id))).toEqual([
            '#/dossie',
            '#/arsenal',
            '#/mundo',
            '#/mapa',
            '#/sessoes',
            '#/fichas',
            '#/sistema',
        ]);
    });

    it('cada aba do menu tem subtítulo curto', () => {
        expect(NAV_SECTIONS.map((s) => s.tagline)).toEqual([
            'Arquivo da campanha',
            'Lâminas e armas',
            'Cronologia',
            'Yuseong-gu',
            'Toda sexta, 21h',
            'Arquivo & facções',
            'Manual de regras',
        ]);
        for (const section of NAV_SECTIONS) {
            expect(section.tagline.length, section.id).toBeGreaterThan(0);
        }
    });

    it('numera só os capítulos principais; a capa, Fichas e o Sistema ficam sem número', () => {
        expect(NAV_SECTIONS.map((s) => s.number)).toEqual([
            '01',
            '02',
            '03',
            '04',
            '05',
            null,
            null,
        ]);
        expect(SITE_SECTIONS.find((s) => s.id === 'topo')?.number).toBeNull();
    });

    it('alterna os fundos e informa o tema anterior para a emenda', () => {
        expect(getPreviousTheme('topo')).toBeNull();
        expect(getPreviousTheme('dossie')).toBe('black');
        expect(getPreviousTheme('arsenal')).toBe('crimson');
        expect(getPreviousTheme('mapa')).toBe('paper');
        expect(getPreviousTheme('sessoes')).toBe('crimson');
        expect(getPreviousTheme('sistema')).toBeNull();
    });

    it('aceita só hashes de âncoras do portal', () => {
        expect(parseSectionHash('#sessoes')).toBe('sessoes');
        expect(parseSectionHash('sessoes')).toBe('sessoes');
        expect(parseSectionHash('#diario')).toBeNull();
        expect(parseSectionHash('#sistema')).toBeNull();
        expect(parseSectionHash('#/sistema')).toBeNull();
        expect(parseSectionHash('#diario-da-mesa')).toBeNull();
        expect(parseSectionHash('#%E0%A4%A')).toBeNull();
        expect(parseSectionHash('')).toBeNull();
    });
});

describe('pickActiveSection', () => {
    const tops = [
        { id: 'topo' as const, top: -1800 },
        { id: 'dossie' as const, top: -900 },
        { id: 'arsenal' as const, top: 120 },
        { id: 'mundo' as const, top: 1400 },
    ];

    it('escolhe a última seção cujo topo passou da linha de ativação', () => {
        expect(pickActiveSection(tops, 300, false)).toBe('arsenal');
        expect(pickActiveSection(tops, 100, false)).toBe('dossie');
    });

    it('fica na primeira seção antes de qualquer borda cruzar a linha', () => {
        expect(
            pickActiveSection(
                [
                    { id: 'topo', top: 0 },
                    { id: 'dossie', top: 900 },
                ],
                300,
                false
            )
        ).toBe('topo');
    });

    it('ativa a última seção no fim da página, mesmo curta', () => {
        expect(pickActiveSection(tops, 300, true)).toBe('mundo');
        expect(pickActiveSection([], 300, true)).toBeNull();
    });
});

describe('registros por capítulo', () => {
    it('só referencia módulos existentes e selados por padrão', () => {
        for (const ids of Object.values(SECTION_RECORDS)) {
            const modules = pickModules(GM_RELEASE_CONFIG, ids ?? []);
            expect(modules).toHaveLength(ids?.length ?? 0);
            expect(modules.every((m) => !m.released)).toBe(true);
        }
    });
});
