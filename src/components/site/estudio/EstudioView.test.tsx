import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
    checkImprovisationAgainstLocks,
    formatBriefAsMarkdown,
    generatePreparationBrief,
    RETORNO_SOMBRIO_STUDIO,
    searchStudio,
    validateStudioPackJson,
} from '../../../data/gmStudio';
import { loadLocalSealedTerms } from '../../../test-utils/sealedTerms';
import { EstudioView } from './EstudioView';

describe('EstudioView: Estúdio de Condução (Retorno Sombrio)', () => {
    const html = renderToStaticMarkup(<EstudioView />);

    it('renderiza o cabeçalho com hanja coreano pareado e selo de cânone protegido', () => {
        expect(html).toContain('id="estudio-conteudo"');
        expect(html).toContain('準備');
        expect(html).toContain('준비');
        expect(html).toContain('Estúdio de Condução');
        expect(html).toContain('Cânone Protegido · Somente Leitura');
    });

    it('renderiza freios de ritmo/improviso, verificador Tessia e modos de trabalho', () => {
        expect(html).toContain('Freio de Ritmo');
        expect(html).toContain('Freio de Improviso');
        expect(html).toContain('Tessia Validator');
        expect(html).toContain('Ensaio de Personagem');
        expect(html).toContain('Visão de Mesa');
        expect(html).toContain('Modo de Ensaio');
        expect(html).toContain('Roteiro &amp; Validação');
    });

    it('nunca vaza termos selados no HTML renderizado', () => {
        for (const forbidden of loadLocalSealedTerms()) {
            expect(html).not.toContain(forbidden);
        }
    });
});

describe('gmStudio: busca, validação de locks e gerador de roteiro', () => {
    it('busca personagens e cenas por nome, pronúncia, local ou pista', () => {
        const byChar = searchStudio(RETORNO_SOMBRIO_STUDIO, 'Seo-jin');
        expect(byChar.characters.map((c) => c.id)).toContain('char-seojin');

        const byPlace = searchStudio(RETORNO_SOMBRIO_STUDIO, 'Dongbaek');
        expect(byPlace.characters.map((c) => c.id)).toContain('char-hyerin');
        expect(byPlace.scenes.map((s) => s.id)).toContain('cena-02');
    });

    it('Tessia Validator sinaliza risco quando um improviso toca em lock crítico', () => {
        const result = checkImprovisationAgainstLocks(
            'Vou revelar a Toemasa para a imprensa e a polícia na frente dos civis',
            RETORNO_SOMBRIO_STUDIO.locks
        );
        expect(result.status).toBe('risco');
        expect(result.matches.length).toBeGreaterThan(0);

        const safe = checkImprovisationAgainstLocks(
            'A chuva fina molha os degraus da escada',
            RETORNO_SOMBRIO_STUDIO.locks
        );
        expect(safe.status).toBe('seguro');
        expect(safe.matches).toHaveLength(0);
    });

    it('gera roteiro de preparação somente leitura com Shaka, Tessia, Yui e Yuna QA', () => {
        const brief = generatePreparationBrief(
            { type: 'scene', id: 'cena-01' },
            RETORNO_SOMBRIO_STUDIO
        );
        expect(brief).not.toBeNull();
        expect(brief?.canonNotice).toContain('Nenhuma mudança automática');
        expect(brief?.checklist.length).toBeGreaterThanOrEqual(4);
        expect(brief?.specialists.shaka.length).toBeGreaterThan(10);
        expect(brief?.specialists.tessia.length).toBeGreaterThan(10);
        expect(brief?.specialists.yui.length).toBeGreaterThan(10);
        expect(brief?.specialists.yuna.length).toBeGreaterThan(10);

        const md = formatBriefAsMarkdown(brief!);
        expect(md).toContain('# Roteiro de Preparação');
        expect(md).toContain('Shaka (Direção & Interpretação)');
        expect(md).toContain('Tessia Validator (Locks & Consistência)');
        expect(md).toContain('Yui Companion (Próximo Passo)');
        expect(md).toContain('Yuna QA (Revisão de Qualidade)');
    });

    it('valida schema do pacote JSON local do Estúdio', () => {
        expect(validateStudioPackJson(RETORNO_SOMBRIO_STUDIO).ok).toBe(true);
        expect(validateStudioPackJson({ schema: 'outro' }).ok).toBe(false);
    });
});
