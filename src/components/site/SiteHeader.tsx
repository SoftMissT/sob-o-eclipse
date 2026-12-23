import { Menu, Search, X } from 'lucide-react';
import { useEffect, useRef, useState, type Ref } from 'react';
import { getSiteSection, NAV_SECTIONS, navHref, type SiteSectionId } from './sections';

interface SiteHeaderProps {
    activeSection: SiteSectionId;
    onOpenSearch: () => void;
    onDiscordLogin?: () => void;
    discordUserLabel?: string | null;
    searchButtonRef?: Ref<HTMLButtonElement>;
}

const MENU_ID = 'site-menu';

/** Atributo de aba ativa: todas as abas abrem telas próprias. */
function currentAttr(id: SiteSectionId): 'page' | 'location' {
    return id === 'topo' ? 'location' : 'page';
}

/**
 * Cabeçalho fixo: abas (nome e subtítulo em mono) e busca.
 * Em telas estreitas as mesmas abas ficam no painel do botão de menu.
 */
export function SiteHeader({
    activeSection,
    onOpenSearch,
    onDiscordLogin,
    discordUserLabel,
    searchButtonRef,
}: SiteHeaderProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const burgerRef = useRef<HTMLButtonElement>(null);

    // Menu do celular (disclosure): Esc fecha e devolve o foco ao botão;
    // em telas largas o menu deixa de existir.
    useEffect(() => {
        if (!menuOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            setMenuOpen(false);
            burgerRef.current?.focus();
        };
        const wide = window.matchMedia('(min-width: 64rem)');
        const onWide = () => {
            if (wide.matches) setMenuOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        wide.addEventListener('change', onWide);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            wide.removeEventListener('change', onWide);
        };
    }, [menuOpen]);

    const closeMenu = () => setMenuOpen(false);

    return (
        <header
            className="site-header"
            data-tone={getSiteSection(activeSection).theme}
        >
            <div className="max-w-384 mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center gap-3 lg:gap-4">
                <a
                    href="#topo"
                    className="site-logo"
                    aria-label="Sob o Eclipse, voltar à capa"
                    onClick={closeMenu}
                >
                    <ruby
                        className="site-logo-hanja"
                        lang="ko"
                        aria-hidden="true"
                    >
                        日蝕
                        <rt>일식</rt>
                    </ruby>
                    <span
                        className="site-logo-name"
                        aria-hidden="true"
                    >
                        Sob o Eclipse
                    </span>
                </a>

                <nav
                    aria-label="Navegação principal"
                    className="site-nav hidden lg:flex"
                >
                    {NAV_SECTIONS.map((section) => (
                        <a
                            key={section.id}
                            href={navHref(section.id)}
                            className="site-nav-link"
                            aria-current={
                                activeSection === section.id ? currentAttr(section.id) : undefined
                            }
                        >
                            {section.number && (
                                <span
                                    className="site-nav-num"
                                    aria-hidden="true"
                                >
                                    {section.number}
                                </span>
                            )}
                            <span className="site-nav-text">
                                <span className="site-nav-label">{section.label}</span>
                                <span className="site-nav-sub">{section.tagline}</span>
                            </span>
                        </a>
                    ))}
                </nav>

                <div className="ml-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <button
                        ref={searchButtonRef}
                        type="button"
                        onClick={() => {
                            closeMenu();
                            onOpenSearch();
                        }}
                        className="hud-command"
                        aria-label="Buscar regras (Ctrl+K)"
                        aria-keyshortcuts="Control+K"
                    >
                        <Search
                            className="size-4 text-(--accent-crimson-bright)"
                            aria-hidden="true"
                        />
                        <span
                            className="hud-command-text"
                            aria-hidden="true"
                        >
                            Buscar regras…
                        </span>
                        <kbd
                            className="hud-command-kbd"
                            aria-hidden="true"
                        >
                            Ctrl K
                        </kbd>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            closeMenu();
                            onDiscordLogin?.();
                        }}
                        className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xs border border-[#5865F2]/50 bg-[#5865F2]/15 hover:bg-[#5865F2]/28 text-[#ECEAE4] text-xs font-medium tracking-wide transition-colors shrink-0"
                        aria-label={
                            discordUserLabel
                                ? `Conta Discord: ${discordUserLabel}`
                                : 'Entrar com Discord'
                        }
                    >
                        <svg
                            className="size-4 text-[#8EA1E1] shrink-0"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
                        </svg>
                        <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-wider">
                            {discordUserLabel ?? 'Discord'}
                        </span>
                    </button>

                    <button
                        ref={burgerRef}
                        type="button"
                        className="site-burger lg:hidden"
                        aria-expanded={menuOpen}
                        aria-controls={MENU_ID}
                        aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        {menuOpen ? (
                            <X
                                className="size-5"
                                aria-hidden="true"
                            />
                        ) : (
                            <Menu
                                className="size-5"
                                aria-hidden="true"
                            />
                        )}
                    </button>
                </div>
            </div>

            <nav
                id={MENU_ID}
                aria-label="Menu principal"
                className="site-menu lg:hidden"
                hidden={!menuOpen}
            >
                <ol>
                    {NAV_SECTIONS.map((section) => (
                        <li key={section.id}>
                            <a
                                href={navHref(section.id)}
                                className="site-menu-link"
                                aria-current={
                                    activeSection === section.id
                                        ? currentAttr(section.id)
                                        : undefined
                                }
                                onClick={closeMenu}
                            >
                                <span
                                    className="site-menu-num"
                                    aria-hidden="true"
                                >
                                    {section.number ?? ''}
                                </span>
                                <span className="site-menu-label">{section.label}</span>
                                <span className="site-menu-note">{section.tagline}</span>
                            </a>
                        </li>
                    ))}
                </ol>
            </nav>
        </header>
    );
}
