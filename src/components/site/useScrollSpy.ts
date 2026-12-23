import { useEffect, useState } from 'react';
import {
    ACTIVATION_RATIO,
    parseSectionHash,
    PORTAL_SECTION_IDS,
    pickActiveSection,
    type SiteSectionId,
} from './sections';

/** Marca o fim da página; quando visível, a última seção fica ativa. */
export const SCROLL_END_ATTRIBUTE = 'data-scroll-end';

function readHashSection(): SiteSectionId | null {
    if (typeof window === 'undefined') return null;
    return parseSectionHash(window.location.hash);
}

/**
 * Acompanha a seção visível do portal (IntersectionObserver) e mantém o hash
 * em sincronia sem empilhar histórico. Com `enabled` falso (tela do Sistema)
 * não observa nem mexe no hash, para não apagar `#/sistema`.
 */
export function useScrollSpy(enabled: boolean): SiteSectionId {
    const [active, setActive] = useState<SiteSectionId>(
        () => readHashSection() ?? PORTAL_SECTION_IDS[0]
    );

    useEffect(() => {
        if (!enabled || typeof IntersectionObserver === 'undefined') return;
        const sections = PORTAL_SECTION_IDS.flatMap((id) => document.getElementById(id) ?? []);
        if (sections.length === 0) return;
        let atBottom = false;

        const update = () => {
            const line = window.innerHeight * ACTIVATION_RATIO;
            const next = pickActiveSection(
                sections.map((el) => ({
                    id: el.id as SiteSectionId,
                    top: el.getBoundingClientRect().top,
                })),
                line,
                atBottom
            );
            if (next) setActive(next);
        };

        // Faixa de 1% da janela na linha de ativação: dispara quando uma borda de
        // seção cruza a linha; a seção ativa é recalculada pelas posições reais.
        const ratio = Math.round(ACTIVATION_RATIO * 100);
        const band = new IntersectionObserver(update, {
            rootMargin: `-${ratio}% 0px -${99 - ratio}% 0px`,
        });
        sections.forEach((el) => band.observe(el));

        const end = new IntersectionObserver((entries) => {
            atBottom = entries[entries.length - 1]?.isIntersecting ?? false;
            update();
        });
        const sentinel = document.querySelector(`[${SCROLL_END_ATTRIBUTE}]`);
        if (sentinel) end.observe(sentinel);

        return () => {
            band.disconnect();
            end.disconnect();
        };
    }, [enabled]);

    // Hash acompanha a seção ativa. replaceState não rola nem cria entrada no
    // histórico; sem hash na URL, a capa não ganha "#topo".
    useEffect(() => {
        if (!enabled) return;
        const current = window.location.hash;
        if (!current && active === PORTAL_SECTION_IDS[0]) return;
        const next = `#${active}`;
        if (current === next) return;
        window.history.replaceState(window.history.state, '', next);
    }, [active, enabled]);

    return active;
}
