import {
    Check,
    CheckSquare,
    Compass,
    Copy,
    Download,
    Lock,
    Navigation,
    ShieldAlert,
    ShieldCheck,
    Square,
} from 'lucide-react';
import { useState } from 'react';
import { formatBriefAsMarkdown, type PrepBrief } from '../../../data/gmStudio';

interface PrepBriefPanelProps {
    brief: PrepBrief;
    checkedItems: Record<string, boolean>;
    onToggleChecklist: (id: string) => void;
    onSelectTargetType: (type: 'scene' | 'character') => void;
    targetType: 'scene' | 'character';
    sceneLabel: string;
    characterLabel: string;
}

export function PrepBriefPanel({
    brief,
    checkedItems,
    onToggleChecklist,
    onSelectTargetType,
    targetType,
    sceneLabel,
    characterLabel,
}: PrepBriefPanelProps) {
    const [copied, setCopied] = useState(false);

    const completedCount = brief.checklist.filter((item) => checkedItems[item.id]).length;
    const totalCount = brief.checklist.length;
    const allReady = totalCount > 0 && completedCount === totalCount;

    const handleCopyMarkdown = async () => {
        const md = formatBriefAsMarkdown(brief);
        try {
            await navigator.clipboard.writeText(md);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2200);
        } catch {
            // fallback silencioso se clipboard não estiver disponível
        }
    };

    const handleDownloadMarkdown = () => {
        const md = formatBriefAsMarkdown(brief);
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `roteiro-${brief.targetId}.md`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="estudio-panel-stack">
            {/* Cabeçalho do roteiro + seletor Cena/Personagem */}
            <article className="estudio-card estudio-card--hero">
                <div className="estudio-card-top">
                    <div>
                        <p className="estudio-eyebrow">
                            <Lock
                                className="size-3.5 inline mr-1"
                                aria-hidden="true"
                            />
                            Somente Leitura do Cânone · Sem Reescrita Automática
                        </p>
                        <h2 className="estudio-entity-title">{brief.title}</h2>
                        <p className="estudio-entity-sub">{brief.subtitle}</p>
                    </div>
                    <div className="estudio-btn-group">
                        <button
                            type="button"
                            className="estudio-outline-btn"
                            onClick={handleCopyMarkdown}
                        >
                            {copied ? (
                                <Check
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            ) : (
                                <Copy
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            )}
                            {copied ? 'Copiado (.md)' : 'Copiar Roteiro'}
                        </button>
                        <button
                            type="button"
                            className="estudio-action-btn"
                            onClick={handleDownloadMarkdown}
                        >
                            <Download
                                className="size-4"
                                aria-hidden="true"
                            />
                            Baixar .md
                        </button>
                    </div>
                </div>

                <div
                    className="estudio-target-switch"
                    role="group"
                    aria-label="Alvo do roteiro de preparação"
                >
                    <button
                        type="button"
                        className={`estudio-pacing-btn ${targetType === 'scene' ? 'is-active' : ''}`}
                        aria-pressed={targetType === 'scene'}
                        onClick={() => onSelectTargetType('scene')}
                    >
                        Roteiro da Cena ({sceneLabel})
                    </button>
                    <button
                        type="button"
                        className={`estudio-pacing-btn ${targetType === 'character' ? 'is-active' : ''}`}
                        aria-pressed={targetType === 'character'}
                        onClick={() => onSelectTargetType('character')}
                    >
                        Roteiro do Personagem ({characterLabel})
                    </button>
                </div>

                <p className="estudio-canon-notice">{brief.canonNotice}</p>
                <p className="estudio-body-copy">{brief.focusSummary}</p>
            </article>

            {/* Regra de Validação: Shaka, Tessia, Yui e Yuna QA */}
            <section
                aria-label="Painel de validação e apoio dos especialistas"
                className="estudio-specialists-grid"
            >
                <article
                    className="estudio-specialist-card"
                    data-role="shaka"
                >
                    <header className="estudio-specialist-head">
                        <Compass
                            className="size-4 text-(--accent-gold)"
                            aria-hidden="true"
                        />
                        <div>
                            <h3>Shaka</h3>
                            <span>Direção &amp; Interpretação</span>
                        </div>
                    </header>
                    <p>{brief.specialists.shaka}</p>
                </article>

                <article
                    className="estudio-specialist-card"
                    data-role="tessia"
                >
                    <header className="estudio-specialist-head">
                        <ShieldAlert
                            className="size-4 text-(--accent-crimson-bright)"
                            aria-hidden="true"
                        />
                        <div>
                            <h3>Tessia Validator</h3>
                            <span>Risco de Contradição &amp; Locks</span>
                        </div>
                    </header>
                    <p>{brief.specialists.tessia}</p>
                </article>

                <article
                    className="estudio-specialist-card"
                    data-role="yui"
                >
                    <header className="estudio-specialist-head">
                        <Navigation
                            className="size-4 text-(--accent-gold)"
                            aria-hidden="true"
                        />
                        <div>
                            <h3>Yui Companion</h3>
                            <span>Próximo Passo</span>
                        </div>
                    </header>
                    <p>{brief.specialists.yui}</p>
                </article>

                <article
                    className="estudio-specialist-card"
                    data-role="yuna"
                >
                    <header className="estudio-specialist-head">
                        <ShieldCheck
                            className="size-4 text-(--accent-crimson-bright)"
                            aria-hidden="true"
                        />
                        <div>
                            <h3>Yuna QA</h3>
                            <span>Revisão de Qualidade</span>
                        </div>
                    </header>
                    <p>{brief.specialists.yuna}</p>
                </article>
            </section>

            {/* Checklist + Perguntas & Próximas Ações */}
            <div className="estudio-two-col">
                <article className="estudio-card">
                    <div className="estudio-card-top">
                        <h3 className="estudio-section-title">Checklist de Preparação</h3>
                        <span className={`estudio-counter-pill ${allReady ? 'is-ready' : ''}`}>
                            {completedCount} / {totalCount} concluídos
                        </span>
                    </div>

                    <ul className="estudio-checklist">
                        {brief.checklist.map((item) => {
                            const checked = Boolean(checkedItems[item.id]);
                            return (
                                <li key={item.id}>
                                    <button
                                        type="button"
                                        className={`estudio-check-row ${checked ? 'is-done' : ''}`}
                                        aria-pressed={checked}
                                        onClick={() => onToggleChecklist(item.id)}
                                    >
                                        {checked ? (
                                            <CheckSquare
                                                className="size-4 text-(--accent-gold) shrink-0"
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <Square
                                                className="size-4 text-(--text-secondary) shrink-0"
                                                aria-hidden="true"
                                            />
                                        )}
                                        <span className="estudio-check-text">{item.label}</span>
                                        <span className="estudio-owner-badge">{item.owner}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </article>

                <article className="estudio-card">
                    <h3 className="estudio-section-title">Perguntas &amp; Próximas Ações</h3>
                    <div className="estudio-subblock">
                        <p className="estudio-label-mono">
                            Perguntas para responder antes da sessão
                        </p>
                        <ul className="estudio-bullet-list">
                            {brief.questions.map((question) => (
                                <li key={question}>{question}</li>
                            ))}
                        </ul>
                    </div>

                    <div className="estudio-subblock">
                        <p className="estudio-label-mono">Próximas ações (sem alterar o cânone)</p>
                        <ol className="estudio-numbered-list">
                            {brief.nextActions.map((action) => (
                                <li key={action}>{action}</li>
                            ))}
                        </ol>
                    </div>
                </article>
            </div>
        </div>
    );
}
