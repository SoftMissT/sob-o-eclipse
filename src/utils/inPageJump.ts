/** O mínimo que o salto precisa do bloco de destino (o elemento real ou um fake de teste). */
export interface JumpTarget {
    scrollIntoView(options?: ScrollIntoViewOptions): void;
    focus(options?: FocusOptions): void;
}

/** Acesso ao documento e à preferência de movimento, injetável nos testes. */
export interface JumpEnv {
    getElementById(id: string): JumpTarget | null;
    reducedMotion(): boolean;
}

function browserJumpEnv(): JumpEnv {
    return {
        getElementById: (id) => document.getElementById(id),
        reducedMotion: () =>
            typeof window !== 'undefined' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    };
}

/**
 * Salto para um bloco da mesma página sem passar pelo hash. Num app com roteador
 * por hash, seguir `href="#id"` trocaria de tela; aqui o clique é cancelado, a
 * página rola até o bloco e o foco vai para ele, como o link de pular do App.
 * O bloco precisa de `tabIndex={-1}` para aceitar o foco.
 * Devolve `false` quando o bloco não existe (o clique continua cancelado).
 */
export function jumpToBlock(
    event: { preventDefault(): void },
    id: string,
    env: JumpEnv = browserJumpEnv()
): boolean {
    event.preventDefault();
    const target = env.getElementById(id);
    if (!target) return false;
    target.scrollIntoView({
        block: 'start',
        behavior: env.reducedMotion() ? 'instant' : 'smooth',
    });
    target.focus({ preventScroll: true });
    return true;
}
