import { useEffect, useState } from 'react';

/** Uma vez por sessão do navegador. */
export const INTRO_STORAGE_KEY = 'soe_intro_v1';
/** Duração total: a cortina sobe no fim, quando o timeout remove a abertura. */
export const INTRO_DURATION_MS = 1800;

function hasSeenIntro(): boolean {
    try {
        return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
    } catch {
        // Sem armazenamento a abertura não pode se lembrar de si: não toca.
        return true;
    }
}

/** Toca só no navegador, sem movimento reduzido e na primeira vez da sessão. */
function shouldPlayIntro(): boolean {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !hasSeenIntro();
}

/**
 * Conteúdo visual da abertura. Tudo animado em CSS: a contagem é um contador
 * com `@property` animado (sem JavaScript por frame). Decorativo: o overlay
 * fica escondido de leitores de tela, que já encontram o conteúdo real no DOM.
 */
export function IntroContent() {
    return (
        <div className="site-intro-inner">
            <p className="site-intro-stamp">
                <span lang="ko">日蝕 · 일식</span>
            </p>
            <p className="site-intro-line">
                <span className="site-intro-type">Abrindo o dossiê</span>
            </p>
            <p className="site-intro-count">
                <span className="site-intro-num" />
                <span aria-hidden="true">%</span>
            </p>
            <div className="site-intro-track">
                <span className="site-intro-bar" />
            </div>
        </div>
    );
}

/**
 * Abertura de tela cheia. Só o estado de visível é React; as animações são CSS.
 * O único timeout remove a abertura ao fim. Qualquer tecla ou clique encerra antes.
 */
export function IntroOverlay() {
    const [visible, setVisible] = useState(shouldPlayIntro);

    useEffect(() => {
        if (!visible) return;
        try {
            window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
        } catch {
            // Sem armazenamento a abertura pode voltar; não é erro de tela.
        }

        const finish = () => setVisible(false);
        const timer = window.setTimeout(finish, INTRO_DURATION_MS);
        window.addEventListener('keydown', finish, { once: true });
        window.addEventListener('pointerdown', finish, { once: true });

        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('keydown', finish);
            window.removeEventListener('pointerdown', finish);
        };
    }, [visible]);

    if (!visible) return null;
    return (
        <div
            className="site-intro"
            aria-hidden="true"
        >
            <IntroContent />
        </div>
    );
}
