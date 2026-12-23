/**
 * Texto do hero (Ref. R3). Nada aqui reescreve conteúdo: só escolhe trechos já existentes.
 */

/**
 * Primeira frase de um resumo, sem alterar o texto. Corta no primeiro ., ! ou ?
 * seguido de espaço ou do fim; sem pontuação, devolve o resumo inteiro.
 */
export function firstSentence(summary: string): string {
    const text = summary.trim();
    const match = text.match(/^[\s\S]*?[.!?](?=\s|$)/);
    return (match ? match[0] : text).trim();
}

/** Chamada editorial do hero: a do dado (ex.: Artista Marcial) ou a 1ª frase do resumo. */
export function editorialLine(item: { heroLine?: string; summary: string }): string {
    return item.heroLine?.trim() || firstSentence(item.summary);
}

/** Chamadas acima disso usam o corpo menor para caber na coluna x 73–97%. */
export const LONG_LINE_CHARS = 170;

/**
 * Nome de duas palavras quebra em duas linhas intencionais (ARTISTA / MARCIAL).
 * Nomes maiores quebram naturalmente, só entre palavras.
 */
export function titleLines(title: string): string[] {
    const words = title.trim().split(/\s+/);
    return words.length === 2 ? words : [title.trim()];
}
