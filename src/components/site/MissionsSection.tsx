import { AlertTriangle, CheckCircle2, Coins, Flame, MapPin, Shield } from 'lucide-react';
import { useState } from 'react';
import {
    CAMPAIGN_MISSIONS,
    MISSION_KILL_BONUS,
    MISSION_REFERENCE_COSTS,
    MISSION_SALARY_TABLE,
    type MissionPriority,
} from '../../data/missions';
import { ChapterFrame } from './ChapterFrame';

type MissionFilter = 'todas' | MissionPriority | 'salario';

const FILTER_TABS: ReadonlyArray<{ id: MissionFilter; label: string }> = [
    { id: 'todas', label: 'Todas as Missões' },
    { id: 'emergencial', label: 'Emergenciais' },
    { id: 'atual', label: 'Atuais' },
    { id: 'concluida', label: 'Concluídas' },
    { id: 'salario', label: 'Salário da Corporação' },
];

export function MissionsSection() {
    const [filter, setFilter] = useState<MissionFilter>('todas');

    const visibleMissions =
        filter === 'todas'
            ? CAMPAIGN_MISSIONS
            : filter === 'salario'
              ? []
              : CAMPAIGN_MISSIONS.filter((m) => m.priority === filter);

    return (
        <ChapterFrame
            id="missoes"
            lede="Quadro operacional da Toemasa: alertas emergenciais, ordens ativas e guia oficial de salário em Moedas de Honra."
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                {/* Abas de filtro */}
                <div
                    role="tablist"
                    aria-label="Filtrar quadro de missões"
                    className="border-b border-[#1E2434] flex items-center gap-1.5 overflow-x-auto pb-px"
                >
                    {FILTER_TABS.map((tab) => {
                        const active = filter === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setFilter(tab.id)}
                                className={`shrink-0 min-h-11 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 rounded-t-sm transition-colors ${
                                    active
                                        ? 'border-[#DC2626] text-[#ECEAE4] bg-[#141A26]/85'
                                        : 'border-transparent text-[#A8B0C2] hover:text-[#ECEAE4] hover:bg-[#0E121C]'
                                }`}
                            >
                                {tab.id === 'emergencial' && (
                                    <AlertTriangle
                                        className="size-3.5 text-[#DC2626]"
                                        aria-hidden="true"
                                    />
                                )}
                                {tab.id === 'salario' && (
                                    <Coins
                                        className="size-3.5 text-[#C69C4D]"
                                        aria-hidden="true"
                                    />
                                )}
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Lista de Missões (Emergenciais / Atuais / Concluídas) */}
                {filter !== 'salario' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        {visibleMissions.map((mission) => {
                            const isEmergency = mission.priority === 'emergencial';
                            const isDone = mission.priority === 'concluida';
                            return (
                                <article
                                    key={mission.id}
                                    className={`editorial-frame p-6 space-y-4 ${
                                        isEmergency
                                            ? 'border-[#DC2626]/70 shadow-[0_0_32px_rgba(220,38,38,0.14)]'
                                            : ''
                                    }`}
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1E2434]">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C69C4D]">
                                                {mission.code}
                                            </span>
                                            <span
                                                className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-xs border ${
                                                    isEmergency
                                                        ? 'border-[#DC2626] bg-[#7F1D1D]/40 text-[#FECACA]'
                                                        : isDone
                                                          ? 'border-[#10B981]/50 bg-[#064E3B]/25 text-[#6EE7B7]'
                                                          : 'border-[#C69C4D]/50 bg-[#C69C4D]/15 text-[#FDE68A]'
                                                }`}
                                            >
                                                {isEmergency ? (
                                                    <Flame
                                                        className="size-3"
                                                        aria-hidden="true"
                                                    />
                                                ) : isDone ? (
                                                    <CheckCircle2
                                                        className="size-3"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <Shield
                                                        className="size-3"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                <span>
                                                    {isEmergency
                                                        ? 'Emergencial'
                                                        : isDone
                                                          ? 'Concluída'
                                                          : 'Ativa'}
                                                </span>
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-xs border border-[#263046] bg-chapter-black text-[#ECEAE4]">
                                                Classe {mission.rank}
                                            </span>
                                            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-xs border border-[#C69C4D]/45 bg-[#C69C4D]/10 text-[#C69C4D]">
                                                {mission.rewardBaseMh} MH
                                            </span>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <h2 className="font-display text-xl sm:text-2xl font-bold text-chapter-bone">
                                            {mission.title}
                                        </h2>
                                        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#9CA3B4]">
                                            <MapPin
                                                className="size-3.5 text-[#DC2626]"
                                                aria-hidden="true"
                                            />
                                            <span>{mission.location}</span>
                                        </p>
                                        <p className="text-sm text-[#CBD5E1] leading-relaxed">
                                            {mission.summary}
                                        </p>
                                    </div>

                                    <div className="space-y-1.5 pt-1">
                                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C69C4D]">
                                            Objetivos de Campo
                                        </p>
                                        <ul className="space-y-1 text-xs sm:text-sm text-[#9CA3B4]">
                                            {mission.objectives.map((obj) => (
                                                <li
                                                    key={obj}
                                                    className="flex items-start gap-2"
                                                >
                                                    <span className="text-[#DC2626] mt-0.5">▸</span>
                                                    <span>{obj}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    {mission.bonusNote && (
                                        <p className="pt-2 border-t border-[#1E2434] font-mono text-[11px] text-[#C69C4D]/90">
                                            {mission.bonusNote}
                                        </p>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}

                {/* Guia Oficial de Recompensas e Salário da Corporação */}
                {(filter === 'todas' || filter === 'salario') && (
                    <section className="space-y-5 pt-2">
                        <div className="space-y-1">
                            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C69C4D]">
                                Guia de Recompensas · Moedas de Honra (MH)
                            </p>
                            <h2 className="font-display text-2xl sm:text-3xl font-bold text-chapter-bone">
                                Salário da Corporação por Classe de Missão
                            </h2>
                            <p className="text-sm text-[#9CA3B4] max-w-3xl">
                                A recompensa é paga por Exterminador sobrevivente (não dividida pelo
                                grupo). Se a Classe Real provada em relatório for superior à Classe
                                Oficial anunciada, aplica-se o Adicional de Reclassificação.
                            </p>
                        </div>

                        <div className="editorial-frame overflow-x-auto">
                            <table className="sistema-table">
                                <thead>
                                    <tr>
                                        <th>Classe</th>
                                        <th>Perigo</th>
                                        <th>Salário Base</th>
                                        <th>Bônus Secundário (até 2)</th>
                                        <th>Total Esperado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {MISSION_SALARY_TABLE.map((row) => (
                                        <tr key={row.rank}>
                                            <td className="font-mono font-bold text-[#C69C4D]">
                                                Classe {row.rank}
                                            </td>
                                            <td>{row.danger}</td>
                                            <td className="font-mono font-semibold text-[#ECEAE4]">
                                                {row.base}
                                            </td>
                                            <td className="font-mono">{row.bonusRange}</td>
                                            <td className="font-mono text-[#CBD5E1]">
                                                {row.expected}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            <div className="editorial-frame overflow-x-auto">
                                <table className="sistema-table">
                                    <thead>
                                        <tr>
                                            <th>Bônus de Abate (não previsto, com prova)</th>
                                            <th>Adicional</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {MISSION_KILL_BONUS.map((row) => (
                                            <tr key={row.threat}>
                                                <td>{row.threat}</td>
                                                <td className="font-mono font-semibold text-[#C69C4D]">
                                                    {row.bonus}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="editorial-frame overflow-x-auto">
                                <table className="sistema-table">
                                    <thead>
                                        <tr>
                                            <th>Referência Econômica & Regras</th>
                                            <th>Valor / Condição</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {MISSION_REFERENCE_COSTS.map((row) => (
                                            <tr key={row.service}>
                                                <td>{row.service}</td>
                                                <td className="font-mono font-semibold text-[#ECEAE4]">
                                                    {row.cost}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </ChapterFrame>
    );
}
