import { FileText } from 'lucide-react';
import type { MesaImage, MesaSession } from '../../data/mesa';
import type { ModuleId, ModuleReleaseConfig } from '../../types/system';
import { isListedModule } from '../Sidebar';
import { ChapterFrame } from './ChapterFrame';
import { MediaSlot, SealedRecordList } from './DossierParts';
import { pickModules, SECTION_RECORDS } from './sections';

const sessionDate = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
});

function SessionImage({ file, alt }: MesaImage) {
    return (
        <img
            src={`${import.meta.env.BASE_URL}${file}`}
            alt={alt}
            loading="lazy"
            decoding="async"
        />
    );
}

/** Recortes das sessões publicadas (src/data/mesa.ts), do mais recente ao mais antigo. */
export function SessionDiary({ sessions }: { sessions: readonly MesaSession[] }) {
    const orderedSessions = [...sessions].sort((first, second) =>
        second.date.localeCompare(first.date)
    );

    if (orderedSessions.length === 0) {
        return (
            <div className="diary-empty">
                <FileText
                    size={26}
                    strokeWidth={1.4}
                    aria-hidden="true"
                />
                <div>
                    <h3 className="diary-empty-title">Sem relatos publicados</h3>
                    <p>
                        Os resumos e as pistas liberadas pelo mestre aparecem aqui após a publicação
                        de cada sessão.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <ol className="diary-list">
            {orderedSessions.map((session) => (
                <li key={session.id}>
                    <article className="diary-record">
                        {session.cover && <SessionImage {...session.cover} />}
                        <div className="diary-record-copy">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                <time dateTime={session.date}>
                                    {sessionDate.format(new Date(session.date))}
                                </time>
                                {session.arc && (
                                    <span className="font-mono text-[11px] uppercase tracking-wider opacity-75">
                                        · {session.arc}
                                    </span>
                                )}
                                {session.status && (
                                    <span
                                        className={`font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 border rounded-xs ${
                                            session.status === 'Próxima Sessão'
                                                ? 'border-[#b91c1c] bg-[#b91c1c]/20 text-[#fca5a5]'
                                                : 'border-current/25 opacity-75'
                                        }`}
                                    >
                                        {session.status}
                                    </span>
                                )}
                            </div>
                            <h3>{session.title}</h3>
                            <p>{session.summary}</p>
                            {session.quote && (
                                <blockquote className="mt-2 pl-3 border-l-2 border-[#b91c1c] italic opacity-90 text-sm">
                                    “{session.quote}”
                                </blockquote>
                            )}
                            {session.materials && session.materials.length > 0 && (
                                <div className="diary-materials">
                                    <h4>Materiais revelados</h4>
                                    {session.materials.map((material) => (
                                        <details key={material.title}>
                                            <summary>{material.title}</summary>
                                            {material.image && <SessionImage {...material.image} />}
                                            {material.text && <p>{material.text}</p>}
                                        </details>
                                    ))}
                                </div>
                            )}
                        </div>
                    </article>
                </li>
            ))}
        </ol>
    );
}

interface DiarioSectionProps {
    sessions: readonly MesaSession[];
    modules: readonly ModuleReleaseConfig[];
    onOpenChapter: (id: ModuleId) => void;
}

export function DiarioSection({ sessions, modules, onOpenChapter }: DiarioSectionProps) {
    // Registro não anunciado some enquanto selado e volta quando o Mestre libera.
    const records = pickModules(modules, SECTION_RECORDS.sessoes ?? []).filter(isListedModule);

    return (
        <ChapterFrame
            id="sessoes"
            lede="Relatos das sessões e materiais revelados durante a campanha."
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-7 space-y-6">
                    <SessionDiary sessions={sessions} />
                </div>
                <div className="lg:col-span-5 space-y-8">
                    <MediaSlot
                        ratio="3 / 4"
                        caption="Sessão 06 · O Nome que a Névoa Não Apaga"
                        src="foundry/sessoes/ses-06.webp"
                        alt="Banner oficial da Sessão 06 — O Nome que a Névoa Não Apaga"
                    />
                    <SealedRecordList
                        modules={records}
                        onOpenChapter={onOpenChapter}
                    />
                </div>
            </div>
        </ChapterFrame>
    );
}
