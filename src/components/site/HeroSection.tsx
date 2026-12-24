import type { CSSProperties } from 'react';
import { ArrowRight, BookOpen, Calendar, Compass, Flame, Shield, Users } from 'lucide-react';
import { CHARACTER_CARDS } from '../../data/characters';
import { MESA_SESSIONS } from '../../data/mesa';
import { TIMELINE_EVENTS } from '../../data/timeline';
import { HeroAtmosphere } from './HeroAtmosphere';
import { NAV_SECTIONS, navHref } from './sections';

const PROTAGONISTS = CHARACTER_CARDS.filter(
    (char) => char.discovered && char.faction === 'yusung'
).slice(0, 5);

const PUBLIC_TIMELINE = TIMELINE_EVENTS.filter((ev) => ev.discovered).slice(0, 4);

const RECENT_SESSIONS = [...MESA_SESSIONS]
    .filter((s) => s.status === 'Finalizada')
    .slice(-3)
    .reverse();

const NEXT_SESSION = MESA_SESSIONS.find((s) => s.status === 'Próxima Sessão');

/** Capa / Landing Page da Campanha (#topo). */
export function HeroSection() {
    const base = import.meta.env.BASE_URL;

    return (
        <div className="relative">
            {/* 1. Hero Cinematográfico */}
            <section
                id="topo"
                className="eclipse-scene site-hero min-h-dvh"
                data-theme="black"
                aria-labelledby="topo-titulo"
            >
                <HeroAtmosphere base={base} />
                <div
                    className="eclipse-scene-shade"
                    aria-hidden="true"
                />
                <div className="eclipse-scene-content hero-headline max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                    <p className="site-kicker site-hero-kicker">
                        <span lang="ko">日蝕 · 일식</span>
                        <span
                            aria-hidden="true"
                            className="max-sm:hidden"
                        >
                            ·
                        </span>
                        <span>Campanha Retorno Sombrio · Daejeon, Coreia do Sul</span>
                    </p>
                    <h1
                        id="topo-titulo"
                        className="eclipse-scene-title font-display font-bold uppercase"
                    >
                        <span>Sob o</span> Eclipse
                    </h1>
                    <p className="max-w-152 text-base sm:text-lg leading-relaxed text-(--scene-text)">
                        Quando o eclipse carmesim se abre sobre Yuseong-gu, a fronteira entre a
                        Coreia contemporânea e as antigas linhagens de exterminadores volta a
                        sangrar. Explore o universo, conheça os protagonistas do Colégio Yusung e
                        acompanhe as crônicas da mesa.
                    </p>
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                        <a
                            href="#/dossie"
                            className="eclipse-scene-action eclipse-scene-action-primary inline-flex items-center gap-2.5"
                        >
                            Explorar o dossiê
                            <ArrowRight
                                className="size-4"
                                aria-hidden="true"
                            />
                        </a>
                        <a
                            href="#/sistema"
                            className="eclipse-scene-action inline-flex items-center gap-2.5"
                        >
                            <BookOpen
                                className="size-4"
                                aria-hidden="true"
                            />
                            Abrir o Sistema
                        </a>
                        <a
                            href="#/fichas"
                            className="eclipse-scene-action inline-flex items-center gap-2.5"
                        >
                            <Users
                                className="size-4"
                                aria-hidden="true"
                            />
                            Protagonistas
                        </a>
                    </div>
                </div>
            </section>

            {/* 01 · O Universo (Assimetria Editorial + Double-Bezel) */}
            <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 border-t border-[#f1e8dd14]">
                <div className="hero-reveal grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
                    <div className="lg:col-span-8 space-y-2">
                        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C69C4D]">
                            01 · <span lang="ko">世界 · 세계</span> · Premissa da Campanha
                        </p>
                        <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#ECEAE4] leading-tight">
                            O Universo sob o Eclipse
                        </h2>
                    </div>
                    <div className="lg:col-span-4 lg:text-right">
                        <a
                            href="#/mundo"
                            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#DC2626] hover:text-[#ECEAE4] transition-colors"
                        >
                            Ver ambientação completa
                            <ArrowRight
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        </a>
                    </div>
                </div>

                <div className="hero-reveal grid grid-cols-1 md:grid-cols-12 gap-5">
                    <div className="md:col-span-5 p-1.5 rounded-xs border border-[#f1e8dd18] bg-[#0B0E15]/60">
                        <article className="h-full p-6 rounded-xs border border-[#f1e8dd10] bg-chapter-black/90 flex flex-col justify-between gap-4">
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-[#DC2626]">
                                    <Compass
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
                                        Yuseong-gu · Daejeon
                                    </span>
                                </div>
                                <h3 className="font-display text-2xl font-bold text-[#ECEAE4]">
                                    A Cidade &amp; o Colégio Yusung
                                </h3>
                                <p className="text-sm text-[#9CA3B4] leading-relaxed">
                                    Entre laboratórios universitários, estações de metrô e montanhas
                                    nebulosas, jovens portadores de lâminas escondem uma guerra
                                    silenciosa sob a rotina sul-coreana.
                                </p>
                            </div>
                            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C69C4D]">
                                Cenário Contemporâneo · 36.36° N
                            </span>
                        </article>
                    </div>

                    <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="p-1.5 rounded-xs border border-[#f1e8dd18] bg-[#0B0E15]/60">
                            <article className="h-full p-6 rounded-xs border border-[#f1e8dd10] bg-chapter-black/90 space-y-3">
                                <div className="flex items-center gap-2 text-[#C69C4D]">
                                    <Shield
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
                                        退魔社 · 퇴마사
                                    </span>
                                </div>
                                <h3 className="font-display text-xl font-bold text-[#ECEAE4]">
                                    Toemasa &amp; Tradição Dongbaek
                                </h3>
                                <p className="text-sm text-[#9CA3B4] leading-relaxed">
                                    Herdeiros das antigas Respirações e templos de contenção
                                    sustentam barreiras seculares enquanto investigam
                                    desaparecimentos nas estradas da montanha.
                                </p>
                            </article>
                        </div>

                        <div className="p-1.5 rounded-xs border border-[#f1e8dd18] bg-[#0B0E15]/60">
                            <article className="h-full p-6 rounded-xs border border-[#f1e8dd10] bg-chapter-black/90 space-y-3">
                                <div className="flex items-center gap-2 text-[#DC2626]">
                                    <Flame
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
                                        Aetherion &amp; Lâminas
                                    </span>
                                </div>
                                <h3 className="font-display text-xl font-bold text-[#ECEAE4]">
                                    O Aço que Responde à Alma
                                </h3>
                                <p className="text-sm text-[#9CA3B4] leading-relaxed">
                                    Doze cores elementais de Aetherion despertam estilos únicos de
                                    combate — cada arma forjada carrega a assinatura espiritual e o
                                    risco do seu portador.
                                </p>
                            </article>
                        </div>
                    </div>
                </div>
            </section>

            {/* 02 · Os Protagonistas (Fatias Diagonais / Cartas 9:14) */}
            <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-[#f1e8dd14]">
                <div className="hero-reveal flex flex-wrap items-end justify-between gap-4 mb-12">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C69C4D]">
                            02 · <span lang="ko">流星 · 유성</span> · Núcleo Yusung
                        </p>
                        <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#ECEAE4] mt-2">
                            Os Protagonistas
                        </h2>
                    </div>
                    <a
                        href="#/fichas"
                        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#DC2626] hover:text-[#ECEAE4] transition-colors"
                    >
                        Abrir arquivo de personagens
                        <ArrowRight
                            className="size-3.5"
                            aria-hidden="true"
                        />
                    </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {PROTAGONISTS.map((char, idx) => (
                        <a
                            key={char.id}
                            href="#/fichas"
                            className="hero-reveal-card group relative p-1 rounded-xs border border-[#f1e8dd18] bg-[#0B0E15] hover:border-[#DC2626] transition-[border-color,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1"
                            style={{ '--reveal-i': idx } as CSSProperties}
                        >
                            <div className="relative aspect-9/14 w-full overflow-hidden bg-[#141720]">
                                {char.portrait && (
                                    <img
                                        src={`${base}${char.portrait}`}
                                        alt={char.name}
                                        loading="lazy"
                                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                                    />
                                )}
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0 bg-linear-to-t from-[#07080C] via-[#07080C]/25 to-transparent"
                                />
                                <span className="absolute top-2.5 left-2.5 font-mono text-[10px] tabular-nums px-1.5 py-0.5 bg-chapter-black/85 border border-[#f1e8dd18] text-[#C69C4D]">
                                    0{idx + 1}
                                </span>
                            </div>
                            <div className="p-3.5 space-y-1 bg-chapter-black">
                                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#C69C4D] truncate">
                                    {char.code} · {char.origin ?? char.factionLabel}
                                </span>
                                <h3 className="font-display text-lg font-bold text-[#ECEAE4] leading-tight">
                                    {char.name}
                                </h3>
                                {char.style && (
                                    <p className="text-[11px] text-[#9CA3B4] truncate">
                                        {char.style}
                                    </p>
                                )}
                            </div>
                        </a>
                    ))}
                </div>
            </section>

            {/* 03 · Linha do Tempo & Sessões Realizadas */}
            <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-[#f1e8dd14]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Cronologia */}
                    <div className="hero-reveal lg:col-span-5 space-y-6">
                        <div className="flex items-end justify-between gap-4">
                            <div>
                                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C69C4D]">
                                    03 · <span lang="ko">年代記 · 연대기</span>
                                </p>
                                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] mt-1">
                                    Linha do Tempo
                                </h2>
                            </div>
                            <a
                                href="#/mundo"
                                className="font-mono text-[11px] uppercase tracking-widest text-[#DC2626] hover:text-[#ECEAE4]"
                            >
                                Ver tudo →
                            </a>
                        </div>

                        <ol className="space-y-4 border-l border-[#C69C4D]/30 pl-4">
                            {PUBLIC_TIMELINE.map((ev) => (
                                <li
                                    key={ev.id}
                                    className="relative space-y-1"
                                >
                                    <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#C69C4D]">
                                        {ev.period}
                                        {ev.location ? ` · ${ev.location}` : ''}
                                    </span>
                                    <h3 className="font-display text-base font-bold text-[#ECEAE4]">
                                        {ev.title}
                                    </h3>
                                    <p className="text-xs text-[#9CA3B4] leading-relaxed">
                                        {ev.summary}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    </div>

                    {/* Sessões Realizadas */}
                    <div className="hero-reveal lg:col-span-7 space-y-6">
                        <div className="flex items-end justify-between gap-4">
                            <div>
                                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C69C4D]">
                                    <span lang="ko">日誌 · 일지</span> · Crônicas da Mesa
                                </p>
                                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] mt-1">
                                    Sessões que já aconteceram
                                </h2>
                            </div>
                            <a
                                href="#/sessoes"
                                className="font-mono text-[11px] uppercase tracking-widest text-[#DC2626] hover:text-[#ECEAE4]"
                            >
                                Diário completo →
                            </a>
                        </div>

                        {NEXT_SESSION && (
                            <div className="p-3.5 rounded-xs border border-[#DC2626]/45 bg-[#19090d]/85 flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-2 font-mono text-xs text-[#ECEAE4]">
                                    <Calendar
                                        className="size-3.5 text-[#DC2626]"
                                        aria-hidden="true"
                                    />
                                    Próxima sessão: <strong>{NEXT_SESSION.title}</strong> (
                                    {NEXT_SESSION.date})
                                </span>
                                <a
                                    href="#/sessoes"
                                    className="font-mono text-[10px] uppercase tracking-widest text-[#C69C4D] hover:text-[#ECEAE4]"
                                >
                                    Abrir pauta →
                                </a>
                            </div>
                        )}

                        <div className="space-y-3">
                            {RECENT_SESSIONS.map((ses) => (
                                <a
                                    key={ses.id}
                                    href="#/sessoes"
                                    className="group grid grid-cols-1 sm:grid-cols-12 gap-4 p-3.5 rounded-xs border border-[#f1e8dd14] bg-[#0B0E15]/85 hover:border-[#DC2626] transition-colors"
                                >
                                    {ses.cover && (
                                        <div className="sm:col-span-4 aspect-video overflow-hidden rounded-xs bg-[#141720]">
                                            <img
                                                src={`${base}${ses.cover.file}`}
                                                alt={ses.cover.alt}
                                                loading="eager"
                                                decoding="async"
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                                            />
                                        </div>
                                    )}
                                    <div className="sm:col-span-8 flex flex-col justify-center space-y-1">
                                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C69C4D]">
                                            {ses.date}
                                            {ses.arc ? ` · ${ses.arc}` : ''}
                                        </span>
                                        <h3 className="font-display text-lg font-bold text-[#ECEAE4] group-hover:text-[#DC2626] transition-colors">
                                            {ses.title}
                                        </h3>
                                        <p className="text-xs text-[#9CA3B4] line-clamp-2 leading-relaxed">
                                            {ses.summary}
                                        </p>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* 04 · Portais Dedicados */}
            <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#f1e8dd14]">
                <p className="hero-reveal font-mono text-[11px] uppercase tracking-[0.22em] text-[#C69C4D] mb-4">
                    04 · Acesso Direto aos Domínios
                </p>
                <div className="hero-reveal grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                    {NAV_SECTIONS.map((sec) => (
                        <a
                            key={sec.id}
                            href={navHref(sec.id)}
                            className="group px-3.5 py-3 rounded-xs border border-[#f1e8dd1a] bg-chapter-black/80 hover:border-[#dc2626] hover:bg-[#12090d]/90 transition-colors"
                        >
                            <span className="block font-mono text-[10px] text-[#C69C4D] uppercase tracking-wider">
                                {sec.number ?? 'Tela'}
                            </span>
                            <span className="block font-display text-sm font-bold text-[#ECEAE4] mt-0.5">
                                {sec.label}
                            </span>
                            <span className="block text-[10px] text-[#9CA3B4] truncate">
                                {sec.tagline}
                            </span>
                        </a>
                    ))}
                </div>
            </section>
        </div>
    );
}
