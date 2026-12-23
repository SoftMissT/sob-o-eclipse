import { Lock } from 'lucide-react';
import { FULL_BLEED } from './posterKit';

interface SealedOniPanelProps {
    notice?: string;
    /** Título do card (ex.: "Origens de Oni" ou "Classes de Oni"). */
    title?: string;
    onBack: () => void;
}

const CHAMFER_CLIP =
    'polygon(22px 0, 100% 0, 100% calc(100% - 22px), calc(100% - 22px) 100%, 0 100%, 0 22px)';

/**
 * Aba Onis selada = Ref. Demon Oni: painel vermelho escuro, a palavra "ONI" gigante
 * desfocada atrás, miniatura chanfrada à esquerda (só o cadeado: nenhuma arte ou nome
 * de Oni) e card de vidro chanfrado com o aviso de selo. A liberação continua em
 * gmReleaseConfig (oni-dossier).
 */
export function SealedOniPanel({
    notice,
    title = 'Classes & Linhagens de Oni',
    onBack,
}: SealedOniPanelProps) {
    return (
        <section
            aria-labelledby="oni-seal-title"
            className={`${FULL_BLEED} isolate flex min-h-[78svh] items-center overflow-hidden`}
            style={{
                backgroundColor: '#3B0B14',
                backgroundImage:
                    'radial-gradient(ellipse 55% 65% at 50% 42%, #B91C1C 0%, #7F1D1D 48%, transparent 100%), radial-gradient(circle at 85% 15%, rgba(248,113,113,0.25), transparent 40%)',
            }}
        >
            {/* Título gigante desfocado atrás (Ref. Demon Oni "DEMON AWAKEN") */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 flex select-none items-center justify-center font-sans text-[clamp(9rem,36vw,32rem)] font-bold uppercase leading-none tracking-tight text-[#F3EFE7]/75 blur-[7px]"
            >
                Oni
            </span>

            <div className="relative mx-auto grid w-full max-w-384 items-end gap-8 px-6 py-14 sm:px-10 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,30rem)] lg:px-16">
                {/* Miniatura chanfrada: só o selo, sem arte */}
                <div
                    aria-hidden="true"
                    className="hidden h-52 w-44 flex-col items-center justify-center gap-3 bg-[#F3EFE7] lg:flex"
                    style={{ clipPath: CHAMFER_CLIP }}
                >
                    <Lock className="h-12 w-12 text-[#7F1D1D]" />
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-chapter-crimson">
                        Selado
                    </span>
                </div>

                <p
                    aria-hidden="true"
                    className="hidden self-center text-center font-sans text-2xl font-medium uppercase tracking-[0.5em] text-[#F3EFE7] lg:block"
                >
                    Linhagem selada
                </p>

                {/* Card de vidro chanfrado com o aviso */}
                <div
                    className="space-y-4 border border-[#F3EFE7]/25 bg-[#2A070D]/75 p-6 backdrop-blur-md sm:p-7"
                    style={{ clipPath: CHAMFER_CLIP }}
                >
                    <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#F3EFE7]">
                        <Lock
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                        />
                        Linhagem Selada pelo Mestre
                    </p>
                    <h3
                        id="oni-seal-title"
                        className="font-sans text-3xl font-bold uppercase leading-[0.95] tracking-normal text-[#F3EFE7] sm:text-4xl"
                    >
                        {title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#E7DCD8]">
                        {notice ??
                            'Os arquétipos e manifestações exclusivos de Onis permanecem selados até liberação oficial do Mestre na campanha.'}
                    </p>
                    <button
                        type="button"
                        onClick={onBack}
                        className="min-h-10 bg-[#F3EFE7] px-4 font-mono text-[11px] font-bold uppercase tracking-widest text-chapter-crimson transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3EFE7]"
                    >
                        Voltar aos Caçadores
                    </button>
                </div>
            </div>
        </section>
    );
}
