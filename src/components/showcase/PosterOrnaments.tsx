import type { CSSProperties } from 'react';

/** Ornamentos decorativos dos pôsteres. Todos são aria-hidden. */

interface ColorProps {
    color?: string;
    className?: string;
    style?: CSSProperties;
}

/** Três pontinhos (Ref. PGR e Season II). */
export function Dots({ color = '#121014', className = '' }: ColorProps) {
    return (
        <span
            aria-hidden="true"
            className={`inline-flex gap-1 ${className}`}
        >
            {[0, 1, 2].map((i) => (
                <span
                    key={i}
                    className="block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: color }}
                />
            ))}
        </span>
    );
}

/** Tabuleiro xadrez girado 45° (Ref. Season II). */
export function Checker({ color = '#121014', className = '' }: ColorProps) {
    return (
        <span
            aria-hidden="true"
            className={`block h-10 w-10 rotate-45 ${className}`}
            style={{
                backgroundImage: `repeating-conic-gradient(${color} 0 25%, transparent 0 50%)`,
                backgroundSize: '10px 10px',
            }}
        />
    );
}

/** Cruzes "+ + + +" desenhadas em SVG (Ref. Haozai). */
export function Crosses({
    color = '#121014',
    className = '',
    count = 4,
}: ColorProps & { count?: number }) {
    return (
        <svg
            aria-hidden="true"
            className={className}
            width={count * 22}
            height="14"
            viewBox={`0 0 ${count * 22} 14`}
        >
            {Array.from({ length: count }, (_, i) => (
                <path
                    key={i}
                    d={`M${i * 22 + 7} 1v12M${i * 22 + 1} 7h12`}
                    stroke={color}
                    strokeWidth="2.5"
                />
            ))}
        </svg>
    );
}

/** Alvo circular (Ref. Haozai). */
export function TargetMark({ color = '#121014', className = '' }: ColorProps) {
    return (
        <svg
            aria-hidden="true"
            className={className}
            viewBox="0 0 80 80"
            width="80"
            height="80"
        >
            <circle
                cx="40"
                cy="40"
                r="37"
                fill="none"
                stroke={color}
                strokeWidth="3"
            />
            <circle
                cx="40"
                cy="40"
                r="25"
                fill="none"
                stroke={color}
                strokeWidth="6"
            />
            <circle
                cx="40"
                cy="40"
                r="10"
                fill={color}
            />
        </svg>
    );
}

/** Cantoneiras de registro nos quatro cantos da moldura (Ref. Season II). */
export function CornerBrackets({ color = '#121014' }: { color?: string }) {
    const arm = 'absolute block';
    const corners: CSSProperties[] = [
        { top: -10, left: -10 },
        { top: -10, right: -10 },
        { bottom: -10, left: -10 },
        { bottom: -10, right: -10 },
    ];
    return (
        <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
        >
            {corners.map((pos, i) => (
                <span
                    key={i}
                    className="absolute h-7 w-7"
                    style={pos}
                >
                    <span
                        className={`${arm} inset-x-0 h-0.5 ${i < 2 ? 'top-2.25' : 'bottom-2.25'}`}
                        style={{ backgroundColor: color }}
                    />
                    <span
                        className={`${arm} inset-y-0 w-0.5 ${i % 2 === 0 ? 'left-2.25' : 'right-2.25'}`}
                        style={{ backgroundColor: color }}
                    />
                </span>
            ))}
            {/* Traço diagonal no canto superior direito, como na referência. */}
            <span
                className="absolute -right-6 -top-6 block h-0.5 w-10 -rotate-45"
                style={{ backgroundColor: color }}
            />
        </span>
    );
}

/** Ornamento gigante em marca d'água: rosa dos ventos (Ref. Season II). */
export function CompassWatermark({ color = '#121014', className = '', style }: ColorProps) {
    const star = Array.from({ length: 16 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 16 - Math.PI / 2;
        const r = i % 2 === 0 ? 96 : 40;
        return `${100 + r * Math.cos(angle)},${100 + r * Math.sin(angle)}`;
    }).join(' ');
    return (
        <svg
            aria-hidden="true"
            className={className}
            style={style}
            viewBox="0 0 200 200"
            fill="none"
        >
            <circle
                cx="100"
                cy="100"
                r="98"
                stroke={color}
                strokeWidth="1.5"
            />
            <circle
                cx="100"
                cy="100"
                r="82"
                stroke={color}
                strokeWidth="5"
                strokeDasharray="2 6"
            />
            <circle
                cx="100"
                cy="100"
                r="58"
                stroke={color}
                strokeWidth="1.5"
            />
            <polygon
                points={star}
                fill={color}
            />
            <circle
                cx="100"
                cy="100"
                r="14"
                fill="none"
                stroke={color}
                strokeWidth="4"
            />
        </svg>
    );
}

/** Emblema hexagonal claro atrás da figura (Ref. PGR). */
export function HexWatermark({ color = '#121014', className = '', style }: ColorProps) {
    return (
        <svg
            aria-hidden="true"
            className={className}
            style={style}
            viewBox="0 0 200 230"
            fill="none"
        >
            <polygon
                points="100,4 196,58 196,172 100,226 4,172 4,58"
                stroke={color}
                strokeWidth="2"
            />
            <polygon
                points="100,40 164,76 164,154 100,190 36,154 36,76"
                fill={color}
            />
        </svg>
    );
}
