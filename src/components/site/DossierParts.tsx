import { ArrowRight, Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ModuleId, ModuleReleaseConfig } from '../../types/system';

type AspectRatio = `${number} / ${number}`;

interface MediaSlotProps {
    ratio: AspectRatio;
    /** Para onde vai a mídia; aparece na legenda e no nome acessível. */
    caption: string;
    /** Imagem pública opcional (servida a partir de public/). Quando presente, substitui o placeholder listrado. */
    src?: string;
    alt?: string;
}

/** Moldura editorial de mídia: exibe a arte pública quando disponível ou o espaço reservado com proporção. */
export function MediaSlot({ ratio, caption, src, alt }: MediaSlotProps) {
    const ratioLabel = ratio.replace(/\s*\/\s*/, ':');
    if (src) {
        const resolvedSrc =
            src.startsWith('http') || src.startsWith('/')
                ? src
                : `${import.meta.env.BASE_URL}${src}`;
        return (
            <figure className="media-slot-figure">
                <div
                    className="relative w-full overflow-hidden rounded-xs border border-chapter-bone/15 bg-chapter-black shadow-2xl"
                    style={{ aspectRatio: ratio }}
                >
                    <img
                        src={resolvedSrc}
                        alt={alt ?? caption}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                </div>
                <figcaption className="media-slot-caption">{caption}</figcaption>
            </figure>
        );
    }
    return (
        <figure className="media-slot-figure">
            <div
                className="media-slot"
                style={{ aspectRatio: ratio }}
                role="img"
                aria-label={`Espaço reservado para imagem, GIF ou vídeo, proporção ${ratioLabel}: ${caption}`}
            >
                <span className="media-slot-kind">Imagem, GIF ou vídeo</span>
                <span className="media-slot-ratio">{ratioLabel}</span>
            </div>
            <figcaption className="media-slot-caption">{caption}</figcaption>
        </figure>
    );
}

interface RedactedFileProps {
    title: string;
    /** Larguras (%) das tarjas de cada linha. Não há texto por baixo das tarjas. */
    lines: ReadonlyArray<readonly number[]>;
    children?: ReactNode;
}

/** Ficha com tarjas de censura puramente visuais: nenhum texto real é ocultado. */
export function RedactedFile({ title, lines, children }: RedactedFileProps) {
    return (
        <div className="redacted-file">
            <p className="redacted-file-title">{title}</p>
            {children}
            <div
                className="redacted-file-body"
                aria-hidden="true"
            >
                {lines.map((bars, line) => (
                    <div
                        key={line}
                        className="redacted-line"
                    >
                        {bars.map((width, bar) => (
                            <span
                                key={bar}
                                className="redacted"
                                style={{ width: `${width}%` }}
                            />
                        ))}
                    </div>
                ))}
            </div>
            <p className="redacted-file-note">Conteúdo censurado até a liberação do Mestre.</p>
        </div>
    );
}

function phaseLabel(module: ModuleReleaseConfig): string {
    return module.phase === 'phase2'
        ? 'Fase 2 · Expansão de Portal'
        : 'Fase 1 · Subsistema Avançado';
}

interface SealedRecordCardProps {
    module: ModuleReleaseConfig;
    onOpenChapter: (id: ModuleId) => void;
}

/**
 * Registro de um módulo de gmReleaseConfig. Selado: só título e aviso de lacre.
 * Liberado (inclusive na prévia do Mestre): link para o capítulo na rota #/sistema,
 * que é o único lugar onde o conteúdo do módulo é renderizado.
 */
export function SealedRecordCard({ module, onOpenChapter }: SealedRecordCardProps) {
    const titleId = `registro-${module.id}`;
    return (
        <article
            className="sealed-record"
            data-state={module.released ? 'released' : 'sealed'}
            aria-labelledby={titleId}
        >
            <div className="min-w-0">
                <p className="sealed-record-label">
                    {module.released ? (
                        'Registro liberado'
                    ) : (
                        <>
                            <Lock
                                className="size-3 shrink-0"
                                aria-hidden="true"
                            />
                            Registro selado pelo Mestre
                        </>
                    )}
                </p>
                <h3
                    id={titleId}
                    className="sealed-record-title"
                >
                    {module.title}
                </h3>
                <p className="sealed-record-phase">{phaseLabel(module)}</p>
                {module.released ? (
                    <button
                        type="button"
                        className="sealed-record-open"
                        onClick={() => onOpenChapter(module.id)}
                    >
                        Abrir no Sistema
                        <ArrowRight
                            className="size-3.5"
                            aria-hidden="true"
                        />
                    </button>
                ) : (
                    <p className="sealed-record-note">
                        {module.sealNotice ||
                            'Este registro ainda está selado e será liberado na mesa pelo Mestre.'}
                    </p>
                )}
            </div>
        </article>
    );
}

interface SealedRecordListProps {
    modules: readonly ModuleReleaseConfig[];
    onOpenChapter: (id: ModuleId) => void;
}

export function SealedRecordList({ modules, onOpenChapter }: SealedRecordListProps) {
    if (modules.length === 0) return null;
    return (
        <div className="grid gap-4">
            {modules.map((mod) => (
                <SealedRecordCard
                    key={mod.id}
                    module={mod}
                    onOpenChapter={onOpenChapter}
                />
            ))}
        </div>
    );
}

type ChapterActionProps =
    | { href: string; onClick?: never; children: ReactNode }
    | { onClick: () => void; href?: never; children: ReactNode };

/** Ação de capítulo: âncora da página ou botão que abre um capítulo do Sistema. */
export function ChapterAction(props: ChapterActionProps) {
    const content = (
        <>
            <span>{props.children}</span>
            <ArrowRight
                className="size-3.5 shrink-0"
                aria-hidden="true"
            />
        </>
    );
    if (props.href !== undefined) {
        return (
            <a
                href={props.href}
                className="site-action"
            >
                {content}
            </a>
        );
    }
    return (
        <button
            type="button"
            onClick={props.onClick}
            className="site-action"
        >
            {content}
        </button>
    );
}
