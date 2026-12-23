interface EclipseMarkProps {
    className?: string;
    /** `seal`: emblema pequeno (anel + disco carmim + lua). `rings`: marca d'água de anéis. */
    variant?: 'seal' | 'rings';
}

/**
 * Marca do eclipse da campanha, desenhada em SVG (sem glifo nem emoji).
 * Usa currentColor para o traço; o carmim do disco é fixo. Sempre decorativa.
 */
export function EclipseMark({ className = '', variant = 'seal' }: EclipseMarkProps) {
    if (variant === 'rings') {
        return (
            <svg
                aria-hidden="true"
                className={className}
                viewBox="0 0 200 200"
                fill="none"
                stroke="currentColor"
            >
                <circle
                    cx="100"
                    cy="100"
                    r="98"
                    strokeWidth="1.2"
                />
                <circle
                    cx="100"
                    cy="100"
                    r="84"
                    strokeWidth="5"
                    strokeDasharray="1.5 7"
                />
                <circle
                    cx="100"
                    cy="100"
                    r="62"
                    strokeWidth="1.2"
                />
                <circle
                    cx="100"
                    cy="100"
                    r="44"
                    strokeWidth="9"
                />
                <circle
                    cx="112"
                    cy="94"
                    r="36"
                    fill="currentColor"
                    stroke="none"
                />
            </svg>
        );
    }
    return (
        <svg
            aria-hidden="true"
            className={className}
            viewBox="0 0 64 64"
            fill="none"
        >
            <circle
                cx="32"
                cy="32"
                r="29"
                stroke="currentColor"
                strokeWidth="2"
            />
            <circle
                cx="32"
                cy="32"
                r="21"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="1.5 3"
            />
            <circle
                cx="32"
                cy="32"
                r="14"
                fill="#B3121E"
            />
            <circle
                cx="36.5"
                cy="29.5"
                r="11.5"
                fill="#050407"
            />
        </svg>
    );
}
