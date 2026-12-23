import type { ModuleId, ModuleReleaseConfig } from '../../types/system';

/**
 * Telas do site: cada domínio tem sua própria rota dedicada (#/dossie, #/arsenal,
 * #/mundo, #/mapa, #/sessoes, #/fichas, #/sistema), mantendo a capa em #topo.
 */
export type SiteSectionId =
    'topo' | 'dossie' | 'arsenal' | 'mundo' | 'mapa' | 'sessoes' | 'fichas' | 'sistema';

/** Fundo do capítulo; os valores vêm dos tokens `--color-chapter-*` de index.css. */
export type ChapterTheme = 'black' | 'crimson' | 'paper';

export interface SiteSection {
    id: SiteSectionId;
    /** Rótulo curto do cabeçalho e do menu. */
    label: string;
    /** Número do capítulo ("01"…); capa e Sistema não têm número. */
    number: string | null;
    /** Assunto exibido no cabeçalho de cada capítulo ("Dossiê · 0N · assunto"). */
    subject: string;
    /** Subtítulo pequeno, em mono, embaixo do nome na aba do menu. */
    tagline: string;
    /** Palavra sino-coreana em hanja (o cenário é coreano, não japonês). */
    hanja: string;
    /** Leitura em hangul do hanja. */
    hangul: string;
    theme: ChapterTheme;
}

/** Hash da tela do Sistema. */
export const SISTEMA_HASH = '#/sistema';
/** Hash da tela do Arquivo de Personagens (Fichas 9:16). */
export const FICHAS_HASH = '#/fichas';

/** Ordem do documento e do menu: o scroll-spy e as emendas de fundo dependem dela. */
export const SITE_SECTIONS: readonly SiteSection[] = [
    {
        id: 'topo',
        label: 'Início',
        number: null,
        subject: 'Capa',
        tagline: 'Capa',
        hanja: '日蝕',
        hangul: '일식',
        theme: 'black',
    },
    {
        id: 'dossie',
        label: 'Dossiê',
        number: '01',
        subject: 'Arquivo da campanha',
        tagline: 'Arquivo da campanha',
        hanja: '文書',
        hangul: '문서',
        theme: 'crimson',
    },
    {
        id: 'arsenal',
        label: 'Arsenal',
        number: '02',
        subject: 'Lâminas e técnicas',
        tagline: 'Lâminas e armas',
        hanja: '武器',
        hangul: '무기',
        theme: 'black',
    },
    {
        id: 'mundo',
        label: 'Mundo',
        number: '03',
        subject: 'Ambientação',
        tagline: 'Cronologia',
        hanja: '世界',
        hangul: '세계',
        theme: 'paper',
    },
    // Âncora reservada: o mapa interativo vem em outra entrega.
    {
        id: 'mapa',
        label: 'Mapa',
        number: '04',
        subject: 'Cartografia',
        tagline: 'Yuseong-gu',
        hanja: '地圖',
        hangul: '지도',
        theme: 'crimson',
    },
    {
        id: 'sessoes',
        label: 'Sessões',
        number: '05',
        subject: 'Relatos da mesa',
        tagline: 'Toda sexta, 21h',
        hanja: '日誌',
        hangul: '일지',
        theme: 'paper',
    },
    {
        id: 'fichas',
        label: 'Fichas',
        number: null,
        subject: 'Arquivo de personagens',
        tagline: 'Arquivo & facções',
        hanja: '人物',
        hangul: '인물',
        theme: 'black',
    },
    {
        id: 'sistema',
        label: 'Sistema',
        number: null,
        subject: 'Manual de regras',
        tagline: 'Manual de regras',
        hanja: '體系',
        hangul: '체계',
        theme: 'black',
    },
];

/** Seções principais de conteúdo (sem Fichas e Sistema, para compatibilidade de índices). */
export const PORTAL_SECTION_IDS: readonly SiteSectionId[] = SITE_SECTIONS.filter(
    (s) => s.id !== 'sistema' && s.id !== 'fichas'
).map((s) => s.id);

/** Abas do menu fixo: tudo menos a capa. */
export const NAV_SECTIONS: readonly SiteSection[] = SITE_SECTIONS.filter((s) => s.id !== 'topo');

export function getSiteSection(id: SiteSectionId): SiteSection {
    return SITE_SECTIONS.find((s) => s.id === id) ?? SITE_SECTIONS[0];
}

/** Href de uma aba do menu: cada tela possui rota própria (#/dossie, #/arsenal, etc.). */
export function navHref(id: SiteSectionId): string {
    if (id === 'topo') return '#topo';
    return `#/${id}`;
}

/** Tema do capítulo anterior, para a emenda em gradiente no topo de cada seção. */
export function getPreviousTheme(id: SiteSectionId): ChapterTheme | null {
    const index = PORTAL_SECTION_IDS.indexOf(id);
    return index > 0 ? getSiteSection(PORTAL_SECTION_IDS[index - 1]).theme : null;
}

/** Âncora do portal a partir do hash. `#sistema` (sem a barra) não é âncora: vira topo. */
export function parseSectionHash(hash: string): SiteSectionId | null {
    let id: string;
    try {
        id = decodeURIComponent(hash.replace(/^#/, ''));
    } catch {
        return null;
    }
    return PORTAL_SECTION_IDS.find((sectionId) => sectionId === id) ?? null;
}

/** Fração da altura da janela onde fica a linha de ativação do scroll-spy. */
export const ACTIVATION_RATIO = 0.35;

/**
 * Seção ativa: a última (em ordem de documento) cujo topo já passou da linha
 * de ativação. No fim da página vale a última, mesmo que seja curta.
 */
export function pickActiveSection(
    sections: ReadonlyArray<{ id: SiteSectionId; top: number }>,
    line: number,
    atBottom: boolean
): SiteSectionId | null {
    if (sections.length === 0) return null;
    if (atBottom) return sections[sections.length - 1].id;
    let active = sections[0].id;
    for (const section of sections) {
        if (section.top > line) break;
        active = section.id;
    }
    return active;
}

/**
 * Registros selados mostrados dentro de cada capítulo do portal, além da Câmara
 * do Sistema. Só posiciona módulos de gmReleaseConfig: o texto exibido continua
 * sendo apenas título e aviso de lacre.
 */
export const SECTION_RECORDS: Readonly<Partial<Record<SiteSectionId, readonly ModuleId[]>>> = {
    dossie: ['oni-dossier'],
    arsenal: ['pact-weapons', 'crimson-mark'],
    mundo: ['worldbuilding'],
    sessoes: ['chronicles'],
};

/** Módulos na ordem pedida; ids ausentes da configuração são ignorados. */
export function pickModules(
    modules: readonly ModuleReleaseConfig[],
    ids: readonly ModuleId[]
): ModuleReleaseConfig[] {
    return ids.flatMap((id) => modules.find((m) => m.id === id) ?? []);
}

export function findModule(
    modules: readonly ModuleReleaseConfig[],
    id: ModuleId
): ModuleReleaseConfig | undefined {
    return modules.find((m) => m.id === id);
}
