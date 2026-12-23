import { Clock, Lock, MapPin } from 'lucide-react';
import { useMemo, useState, type CSSProperties } from 'react';
import { TIMELINE_ERAS, TIMELINE_EVENTS, type TimelineEra } from '../../data/timeline';
import type { ModuleId, ModuleReleaseConfig } from '../../types/system';
import { isListedModule } from '../Sidebar';
import { ChapterFrame } from './ChapterFrame';
import { MediaSlot, RedactedFile, SealedRecordList } from './DossierParts';
import { pickModules, SECTION_RECORDS } from './sections';

const CENSORED_LINES = [[64], [30, 52], [86], [41, 22], [73], [18, 35, 26]] as const;

interface MundoSectionProps {
    modules: readonly ModuleReleaseConfig[];
    onOpenChapter: (id: ModuleId) => void;
}

/** Ambientação e cronologia pública: eventos descobertos, marcos `???` e lacres. */
export function MundoSection({ modules, onOpenChapter }: MundoSectionProps) {
    // Registro não anunciado some enquanto selado e volta quando o Mestre libera.
    const records = pickModules(modules, SECTION_RECORDS.mundo ?? []).filter(isListedModule);
    const [selectedEra, setSelectedEra] = useState<TimelineEra>('todas');

    const visibleEvents = useMemo(() => {
        if (selectedEra === 'todas') return TIMELINE_EVENTS;
        return TIMELINE_EVENTS.filter((event) => event.era === selectedEra);
    }, [selectedEra]);

    return (
        <ChapterFrame
            id="mundo"
            lede="Arquivo de ambientação e cronologia da campanha. Os marcos são revelados pelo Mestre conforme a mesa avança."
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                <MediaSlot
                    ratio="21 / 9"
                    caption="Daejeon, Yuseong-gu ao amanhecer"
                    src="foundry/locais/loc-001.webp"
                    alt="Daejeon, Yuseong-gu ao amanhecer"
                />

                {/* Cronologia de eventos */}
                <div
                    className="timeline-shell"
                    aria-labelledby="mundo-cronologia-titulo"
                >
                    <div className="timeline-header">
                        <div>
                            <p className="timeline-kicker">
                                <Clock
                                    className="size-3.5 shrink-0"
                                    aria-hidden="true"
                                />
                                <span>Cronologia da Campanha</span>
                            </p>
                            <h3
                                id="mundo-cronologia-titulo"
                                className="timeline-heading"
                            >
                                Linha do Tempo de Eventos
                            </h3>
                        </div>

                        <div
                            className="timeline-filters"
                            role="tablist"
                            aria-label="Filtrar cronologia por era"
                        >
                            {TIMELINE_ERAS.map((era) => (
                                <button
                                    key={era.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={selectedEra === era.id}
                                    className="timeline-filter-btn"
                                    onClick={() => setSelectedEra(era.id)}
                                >
                                    {era.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <ol
                        key={selectedEra}
                        className="timeline-list timeline-list--swap"
                    >
                        {visibleEvents.map((event, index) => (
                            <li
                                key={event.id}
                                className="timeline-item"
                                data-discovered={event.discovered ? 'true' : 'false'}
                                style={{ '--stagger-i': Math.min(index, 6) } as CSSProperties}
                            >
                                <span
                                    className="timeline-marker"
                                    aria-hidden="true"
                                />
                                <article className="timeline-card">
                                    <header className="timeline-card-head">
                                        <span className="timeline-period">{event.period}</span>
                                        {event.discovered && event.location && (
                                            <span className="timeline-location">
                                                <MapPin
                                                    className="size-3 shrink-0"
                                                    aria-hidden="true"
                                                />
                                                <span>{event.location}</span>
                                            </span>
                                        )}
                                        {!event.discovered && (
                                            <span className="timeline-sealed-badge">
                                                <Lock
                                                    className="size-3 shrink-0"
                                                    aria-hidden="true"
                                                />
                                                <span>Marco histórico selado</span>
                                            </span>
                                        )}
                                    </header>

                                    <h4 className="timeline-card-title">{event.title}</h4>
                                    <p className="timeline-card-summary">{event.summary}</p>

                                    {event.discovered && event.tags && event.tags.length > 0 && (
                                        <ul
                                            className="timeline-tags"
                                            aria-label="Marcadores do evento"
                                        >
                                            {event.tags.map((tag) => (
                                                <li
                                                    key={tag}
                                                    className="timeline-tag"
                                                >
                                                    {tag}
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    {!event.discovered && (
                                        <div
                                            className="timeline-redacted-bars"
                                            aria-hidden="true"
                                        >
                                            <span style={{ width: '72%' }} />
                                            <span style={{ width: '48%' }} />
                                        </div>
                                    )}
                                </article>
                            </li>
                        ))}
                    </ol>
                </div>

                <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
                    {/* Sem registro listado, a ficha ocupa a linha: nada de coluna vazia. */}
                    <div className={records.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'}>
                        <RedactedFile
                            title="Registro 01 · Cenário"
                            lines={CENSORED_LINES}
                        >
                            <p className="redacted-file-lead">Coreia do Sul contemporânea.</p>
                        </RedactedFile>
                    </div>
                    {records.length > 0 && (
                        <div className="lg:col-span-5">
                            <SealedRecordList
                                modules={records}
                                onOpenChapter={onOpenChapter}
                            />
                        </div>
                    )}
                </div>
            </div>
        </ChapterFrame>
    );
}
