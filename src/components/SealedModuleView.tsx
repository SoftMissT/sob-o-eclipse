import { ArrowLeft, ArrowRight, Lock, ShieldAlert } from 'lucide-react';
import type { ModuleId, ModuleReleaseConfig } from '../types/system';

interface SealedModuleViewProps {
    moduleConfig: ModuleReleaseConfig;
    onReturnOverview: (id: ModuleId) => void;
}

export function SealedModuleView({ moduleConfig, onReturnOverview }: SealedModuleViewProps) {
    return (
        <div className="max-w-3xl mx-auto py-8 sm:py-12">
            <div className="bujeok-card editorial-corners p-6 sm:p-10 shadow-[0_0_50px_rgba(200,30,30,0.12)] overflow-hidden">
                <div className="flex flex-col items-center text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-[#7F1D1D]/30 border border-[#B91C1C] text-[#FCA5A5] text-xs font-mono font-semibold tracking-[0.16em] uppercase mb-4">
                        <Lock className="w-3.5 h-3.5" />
                        REGISTRO SELADO PELO MESTRE
                    </div>

                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tracking-wide">
                        {moduleConfig.title}
                    </h1>

                    <div className="mt-2 text-xs font-mono uppercase tracking-[0.18em] text-[#9CA3B4]">
                        {moduleConfig.phase === 'phase2'
                            ? 'Fase 2 · Expansão de Portal'
                            : 'Fase 1 · Subsistema Avançado'}
                    </div>

                    <div className="w-40 manhwa-rule my-6" />

                    <p className="text-sm sm:text-base text-[#ECEAE4]/90 leading-relaxed max-w-xl">
                        {moduleConfig.sealNotice ||
                            'Este subsistema/capítulo ainda está selado e será liberado na mesa pelo Mestre.'}
                    </p>

                    <div className="mt-8 w-full max-w-lg rounded-xs bg-[#0B0E15] border border-[#1E2434] p-4 text-left flex items-start gap-3">
                        <ShieldAlert className="w-5 h-5 text-[#C69C4D] shrink-0 mt-0.5" />
                        <div className="text-xs text-[#9CA3B4] leading-relaxed">
                            <div className="font-semibold text-[#ECEAE4] mb-1">
                                Registro Selado pelo Mestre
                            </div>
                            Nenhum dado confidencial, regra secreta ou conteúdo futuro é exposto
                            enquanto este capítulo permanecer fechado para a mesa.
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => onReturnOverview('overview')}
                        className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-xs bg-[#C81E1E] hover:bg-[#DC2626] text-[#ECEAE4] text-sm font-medium transition-colors shadow-[0_0_20px_rgba(200,30,30,0.28)]"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Voltar à visão geral
                    </button>
                </div>
            </div>
        </div>
    );
}

interface SealedVaultViewProps {
    modules: ModuleReleaseConfig[];
    onSelectModule: (id: ModuleId) => void;
}

export function SealedVaultView({ modules, onSelectModule }: SealedVaultViewProps) {
    const sealed = modules.filter((m) => !m.released);

    return (
        <div className="space-y-6">
            <header>
                <div className="flex flex-wrap items-center gap-3.5">
                    <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tracking-wide">
                                Câmara de Registros Selados
                            </h1>
                            <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded-xs bg-[#7F1D1D]/35 border border-[#B91C1C] text-[#FCA5A5]">
                                {sealed.length} SELADOS
                            </span>
                        </div>
                        <p className="text-sm text-[#9CA3B4] mt-0.5">
                            Subsistemas avançados e capítulos da Fase 2 mantidos sob lacre
                            anti-spoiler até liberação do Mestre.
                        </p>
                    </div>
                </div>
                <div className="manhwa-rule mt-4" />
            </header>

            {sealed.length === 0 ? (
                <div className="editorial-frame p-8 text-center text-sm text-[#CBD5E1]">
                    Todos os módulos configurados encontram-se liberados na visualização atual.
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {sealed.map((mod) => (
                        <button
                            key={mod.id}
                            type="button"
                            onClick={() => onSelectModule(mod.id)}
                            className="bujeok-card group p-5 text-left transition-transform hover:-translate-y-0.5 flex flex-col justify-between gap-4"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-3 mb-4">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs text-[10px] font-mono uppercase tracking-wider bg-[#7F1D1D]/40 border border-[#B91C1C] text-[#FCA5A5]">
                                        <Lock className="w-3 h-3" />
                                        SELADO
                                    </span>
                                </div>
                                <h2 className="font-display text-lg font-bold text-[#ECEAE4] group-hover:text-[#f6efe6]">
                                    {mod.title}
                                </h2>
                                <div className="font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4] mt-1">
                                    {mod.phase === 'phase2'
                                        ? 'Fase 2 · Expansão de Portal'
                                        : 'Fase 1 · Subsistema Avançado'}
                                </div>
                                <p className="text-xs text-[#CBD5E1]/85 mt-3 leading-relaxed">
                                    {mod.sealNotice}
                                </p>
                            </div>

                            <div className="pt-3 border-t border-[#7F1D1D]/40 flex items-center justify-between text-xs font-mono text-[#FCA5A5]">
                                <span>Inspecionar lacre</span>
                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
