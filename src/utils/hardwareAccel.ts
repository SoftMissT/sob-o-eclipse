const SOFTWARE_RENDERER_RE = /swiftshader|llvmpipe|software|microsoft basic render|subzero/i;

let cachedHwAccel: boolean | null = null;

/**
 * Pure predicate for tests and runtime checks: returns false when a WebGL
 * renderer string identifies a CPU software rasterizer.
 */
export function isSoftwareRendererName(renderer: string | null | undefined): boolean {
    if (!renderer) return false;
    return SOFTWARE_RENDERER_RE.test(renderer);
}

/**
 * Detects whether GPU hardware acceleration is active in the browser.
 * Safely defaults to `true` in SSR/jsdom environments without real WebGL.
 */
export function isHardwareAccelerated(): boolean {
    if (cachedHwAccel !== null) return cachedHwAccel;
    if (typeof document === 'undefined') return true;

    try {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;

        const strictCtx =
            canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ??
            canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });

        if (strictCtx) {
            const dbg = (strictCtx as WebGLRenderingContext).getExtension(
                'WEBGL_debug_renderer_info'
            );
            if (dbg) {
                const rendererName = String(
                    (strictCtx as WebGLRenderingContext).getParameter(
                        dbg.UNMASKED_RENDERER_WEBGL
                    ) ?? ''
                );
                if (isSoftwareRendererName(rendererName)) {
                    cachedHwAccel = false;
                    return false;
                }
            }
            cachedHwAccel = true;
            return true;
        }

        // If strict failed, check whether WebGL exists at all (software fallback) vs jsdom (no WebGL)
        const fallbackCtx = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
        if (fallbackCtx) {
            cachedHwAccel = false;
            return false;
        }
    } catch {
        // Ignore probe errors in restricted environments
    }

    cachedHwAccel = true;
    return true;
}

export function applyHardwareAccelAttribute(): boolean {
    const hw = isHardwareAccelerated();
    if (typeof document !== 'undefined') {
        document.documentElement.dataset.hwAccel = hw ? 'true' : 'false';
    }
    return hw;
}

export function resetHardwareAccelCacheForTests(): void {
    cachedHwAccel = null;
}
