import { useEffect, useRef } from 'react';

/**
 * Camada fixa atrás de todo o conteúdo: grão estático e brilho em deriva
 * lenta (90 s). Pausa com a aba oculta; com reduced motion fica parada (CSS).
 */
export function AmbientLayer() {
    const layerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const layer = layerRef.current;
        if (!layer) return;
        const sync = () => {
            layer.dataset.paused = document.hidden ? 'true' : 'false';
        };
        sync();
        document.addEventListener('visibilitychange', sync);
        return () => document.removeEventListener('visibilitychange', sync);
    }, []);

    return (
        <div
            ref={layerRef}
            className="site-ambient"
            aria-hidden="true"
        >
            <div className="site-ambient-drift" />
            <div className="site-ambient-grain" />
        </div>
    );
}
