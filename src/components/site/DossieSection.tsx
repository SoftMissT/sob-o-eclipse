import { ArrowRight, BookOpen, Flame, ScrollText, Shield } from 'lucide-react';
import type { ModuleId, ModuleReleaseConfig } from '../../types/system';
import { isListedModule } from '../Sidebar';
import { ChapterFrame } from './ChapterFrame';
import { SealedRecordList } from './DossierParts';
import { pickModules, SECTION_RECORDS } from './sections';

const CAMPAIGN_PILLARS = [
    {
        code: '01',
        title: 'Prepare seu Exterminador',
        body: 'Combine com o Mestre a origem, a classe e a respiração do seu personagem. Tudo está estruturado no manual digital.',
        href: '#/sistema',
        cta: 'Abrir o Sistema',
        icon: BookOpen,
    },
    {
        code: '02',
        title: 'Quadro de Missões & Salário',
        body: 'Consulte missões atuais, alertas emergenciais da Corporação e a tabela oficial de pagamento em Moedas de Honra.',
        href: '#/missoes',
        cta: 'Abrir Missões',
        icon: Flame,
    },
    {
        code: '03',
        title: 'Fichas & Diário da Mesa',
        body: 'Acesse o arquivo de personagens 9:16, sua ficha vinculada pelo Mestre e os relatos até a Sessão 07.',
        href: '#/fichas',
        cta: 'Abrir Fichas',
        icon: ScrollText,
    },
] as const;

interface DossieSectionProps {
    modules: readonly ModuleReleaseConfig[];
    onOpenChapter: (id: ModuleId) => void;
}

export function DossieSection({ modules, onOpenChapter }: DossieSectionProps) {
    const records = pickModules(modules, SECTION_RECORDS.dossie ?? []).filter(isListedModule);
    const base = import.meta.env.BASE_URL;

    return (
        <ChapterFrame
            id="dossie"
            lede="Arquivo oficial da campanha Retorno Sombrio na Coreia contemporânea."
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                {/* Hero Banner 16:9 Oficial da Campanha (sem listras / sem distorção) */}
                <div className="relative overflow-hidden rounded-xs border border-chapter-bone/15 bg-chapter-black shadow-2xl">
                    <div className="relative w-full aspect-video">
                        <img
                            src={`${base}foundry/capa/capa-01.webp`}
                            alt="Capa oficial da campanha Retorno Sombrio"
                            loading="eager"
                            decoding="async"
                            className="absolute inset-0 w-full h-full object-cover object-center"
                        />
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-linear-to-t from-chapter-black via-chapter-black/35 to-transparent"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-wrap items-end justify-between gap-4">
                            <div className="space-y-1.5 max-w-2xl">
                                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#C69C4D]">
                                    Arco I · Retorno Sombrio · Sessão Atual: 07
                                </p>
                                <h2 className="font-display text-2xl sm:text-4xl font-bold text-chapter-bone leading-tight">
                                    A caça aos Onis atravessa as ruas da Coreia do Sul contemporânea.
                                </h2>
                            </div>
                            <a
                                href="#/sessoes"
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xs bg-[#DC2626] hover:bg-[#B91C1C] font-mono text-[11px] font-bold uppercase tracking-wider text-white transition-colors"
                            >
                                <span>Sessão 07 · A Chama da Verdade</span>
                                <ArrowRight className="size-3.5" aria-hidden="true" />
                            </a>
                        </div>
                    </div>
                </div>

                {/* 3 Pilares Operacionais em Cards Editoriais */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {CAMPAIGN_PILLARS.map((item) => {
                        const Icon = item.icon;
                        return (
                            <article
                                key={item.code}
                                className="editorial-frame editorial-frame-interactive p-6 flex flex-col justify-between gap-5"
                            >
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C69C4D]">
                                            Ficha {item.code}
                                        </span>
                                        <Icon
                                            className="size-4 text-[#DC2626]"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <h3 className="font-display text-xl font-bold text-chapter-bone">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm text-[#9CA3B4] leading-relaxed">
                                        {item.body}
                                    </p>
                                </div>
                                <a
                                    href={item.href}
                                    className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#C69C4D] hover:text-[#ECEAE4] transition-colors"
                                >
                                    <span>{item.cta}</span>
                                    <ArrowRight className="size-3.5" aria-hidden="true" />
                                </a>
                            </article>
                        );
                    })}
                </div>

                {/* Dados da Mesa & Registros Selados */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 editorial-frame p-6 space-y-4">
                        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#C69C4D]">
                            <Shield className="size-4 text-[#DC2626]" aria-hidden="true" />
                            <span>Protocolo da Mesa · Toemasa</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                            <div className="p-3.5 rounded-xs border border-[#1E2434] bg-chapter-black/70">
                                <span className="block font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    Frequência
                                </span>
                                <strong className="block font-display text-base text-[#ECEAE4] mt-1">
                                    Toda sexta, 21h
                                </strong>
                            </div>
                            <div className="p-3.5 rounded-xs border border-[#1E2434] bg-chapter-black/70">
                                <span className="block font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    Cenário Atual
                                </span>
                                <strong className="block font-display text-base text-[#ECEAE4] mt-1">
                                    Daejeon · Yuseong-gu
                                </strong>
                            </div>
                            <div className="p-3.5 rounded-xs border border-[#1E2434] bg-chapter-black/70">
                                <span className="block font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                    Plataforma
                                </span>
                                <strong className="block font-display text-base text-[#ECEAE4] mt-1">
                                    Foundry VTT + Discord
                                </strong>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <SealedRecordList
                            modules={records}
                            onOpenChapter={onOpenChapter}
                        />
                    </div>
                </div>
            </div>
        </ChapterFrame>
    );
}
