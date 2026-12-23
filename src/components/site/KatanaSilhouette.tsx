import { useId, type CSSProperties } from 'react';

interface KatanaSilhouetteProps {
    /** Cor da Nichirin: entra só como brilho de borda e halo, nunca chapada. */
    color: string;
    /** `dark`: aço escuro com fio claro (Nichirin). `bone`: aço claro-osso (katana base). */
    steel?: 'dark' | 'bone';
    className?: string;
}

/** Losangos do tsuka-ito: pares de diagonais de 8 em 8 unidades do viewBox. */
const WRAP_PATH = Array.from({ length: 7 }, (_, i) => {
    const y = 166 + i * 8;
    return `M45.5 ${y} L55.5 ${y + 8} M55.5 ${y} L45.5 ${y + 8}`;
}).join(' ');

/**
 * Silhueta de katana em diagonal, placeholder até haver arte. A cor da
 * Nichirin vai na variável `--edge` (halo e fio); aço, tsuba, cabo e fio claro
 * vêm de tokens no CSS (`.katana-*`). Sem preto ou branco puros. Quando houver
 * arte real, `ArsenalSection` usa `<img>` no lugar deste componente.
 */
export function KatanaSilhouette({ color, steel = 'dark', className }: KatanaSilhouetteProps) {
    const uid = useId().replace(/:/g, '');
    const steelId = `katana-steel-${uid}`;
    const classes = ['katana', `katana-${steel}`, className].filter(Boolean).join(' ');

    return (
        <svg
            className={classes}
            viewBox="0 0 100 240"
            aria-hidden="true"
            focusable="false"
            style={{ '--edge': color } as CSSProperties}
        >
            <defs>
                <linearGradient
                    id={steelId}
                    x1="0"
                    x2="1"
                    y1="0"
                    y2="0"
                >
                    <stop
                        offset="0"
                        className="katana-steel-a"
                    />
                    <stop
                        offset="0.5"
                        className="katana-steel-b"
                    />
                    <stop
                        offset="1"
                        className="katana-steel-a"
                    />
                </linearGradient>
            </defs>
            <g transform="rotate(16 50 120)">
                {/* Lâmina com leve curvatura e ponta. */}
                <path
                    d="M50 6 C59 36 59 108 56 150 L45 150 C47 108 46 44 50 6 Z"
                    fill={`url(#${steelId})`}
                />
                {/* Hamon: linha ondulada fina da têmpera. */}
                <path
                    className="katana-hamon"
                    d="M48.6 40 Q50.4 36 51.6 44 T52.8 80 T52.2 112 T50.6 146"
                    fill="none"
                    strokeWidth="0.7"
                />
                {/* Reflexo longitudinal. */}
                <path
                    className="katana-glint"
                    d="M47.6 22 C48.6 60 48.6 110 47 146"
                    fill="none"
                    strokeWidth="0.9"
                />
                {/* Fio: luz clara fina, com a cor da Nichirin por baixo. */}
                <path
                    className="katana-edge"
                    d="M50 10 C57 40 57 106 55 148"
                    fill="none"
                    strokeWidth="1"
                />
                {/* Habaki e tsuba. */}
                <rect
                    className="katana-collar"
                    x="44"
                    y="149"
                    width="13"
                    height="7"
                    rx="1"
                />
                <ellipse
                    className="katana-guard"
                    cx="50.5"
                    cy="160"
                    rx="15"
                    ry="4.5"
                />
                {/* Tsuka-ito com losangos sutis. */}
                <rect
                    className="katana-grip"
                    x="45.5"
                    y="164"
                    width="10"
                    height="60"
                    rx="2.5"
                />
                <path
                    className="katana-wrap"
                    d={WRAP_PATH}
                    strokeWidth="1"
                />
                <rect
                    className="katana-collar"
                    x="45"
                    y="222"
                    width="11"
                    height="6"
                    rx="1.5"
                />
            </g>
        </svg>
    );
}
