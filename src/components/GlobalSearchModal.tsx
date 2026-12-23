import { ArrowRight, Search, X } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { AETHERION_COLORS, AETHERION_COMBOS, AETHERION_STAGES } from '../data/aetherionGuide';
import { CORE_RULES_DATA } from '../data/coreRules';
import { DAMAGE_AND_STATUS_DATA } from '../data/damageAndStatus';
import { MANEUVERS_DATA } from '../data/maneuvers';
import { PROGRESSION_AND_CIVIL_DATA } from '../data/progressionAndCivil';
import { WEAPONS_AND_GEAR_DATA } from '../data/weaponsAndGear';
import type { ModuleId, ModuleReleaseConfig } from '../types/system';
import type { MergedSystemCatalog } from '../utils/contentStore';
import { isNavigableModule } from './Sidebar';

interface SearchEntry {
    id: string;
    moduleId: ModuleId;
    subTab?: string;
    category: string;
    title: string;
    snippet: string;
    keywords: string;
}

interface GlobalSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    modules: ModuleReleaseConfig[];
    catalog: MergedSystemCatalog;
    onNavigate: (moduleId: ModuleId, subTab?: string) => void;
}

export function GlobalSearchModal({
    isOpen,
    onClose,
    modules,
    catalog,
    onNavigate,
}: GlobalSearchModalProps) {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);

    const releasedSet = useMemo(() => {
        const set = new Set<ModuleId>();
        for (const mod of modules) {
            if (mod.released) set.add(mod.id);
        }
        return set;
    }, [modules]);

    // Anti-spoiler: index ONLY modules where released === true
    const entries = useMemo<SearchEntry[]>(() => {
        const items: SearchEntry[] = [];

        for (const mod of modules) {
            // Anti-spoiler + escopo da campanha: só módulos liberados e navegáveis.
            if (!mod.released || !isNavigableModule(mod)) continue;
            items.push({
                id: `mod-${mod.id}`,
                moduleId: mod.id,
                category: 'Seção',
                title: mod.title,
                snippet: `Abrir seção ${mod.title}`,
                keywords: `${mod.title} ${mod.key}`,
            });
        }

        if (releasedSet.has('core-rules')) {
            for (const attr of CORE_RULES_DATA.attributes) {
                items.push({
                    id: `attr-${attr.key}`,
                    moduleId: 'core-rules',
                    subTab: 'attributes',
                    category: 'Atributo',
                    title: `${attr.key} · ${attr.name}`,
                    snippet: attr.summary,
                    keywords: `${attr.key} ${attr.name} ${attr.mechanicalFocus}`,
                });
            }
            for (const act of CORE_RULES_DATA.actionTypes) {
                items.push({
                    id: `act-${act.id}`,
                    moduleId: 'core-rules',
                    subTab: 'actions',
                    category: 'Ação de Turno',
                    title: `${act.name} (${act.frequency})`,
                    snippet: act.summary,
                    keywords: `${act.name} ${act.summary} ${act.details.join(' ')}`,
                });
            }
            for (const rest of CORE_RULES_DATA.rests) {
                items.push({
                    id: `rest-${rest.id}`,
                    moduleId: 'core-rules',
                    subTab: 'rest',
                    category: 'Descanso',
                    title: `${rest.name} (${rest.duration})`,
                    snippet: `${rest.pdvRecovery} · ${rest.pdrRecovery}`,
                    keywords: `${rest.name} ${rest.statusCleared} ${rest.exhaustionRecovery}`,
                });
            }
            items.push({
                id: 'death-dying',
                moduleId: 'core-rules',
                subTab: 'death',
                category: 'Vida & Morte',
                title: 'À Beira da Morte · Teste de Morte · Determinação Final',
                snippet: '0 PDV, trilha 0/3 Marcas de Morte, 1d20 puro e CD 15/18/20 de FDV.',
                keywords: 'morte beira marca determinacao final cd 15 18 20 fdv',
            });
        }

        if (releasedSet.has('combat-maneuvers')) {
            items.push({
                id: 'folego-rule',
                moduleId: 'combat-maneuvers',
                subTab: 'maneuvers',
                category: 'Fôlego de Combate',
                title: MANEUVERS_DATA.breathRules.formulaLabel,
                snippet: `${MANEUVERS_DATA.breathRules.turnRecovery} ${MANEUVERS_DATA.breathRules.usageLimit}`,
                keywords: 'folego combate fdv critico manobra',
            });
            for (const m of catalog.maneuvers) {
                items.push({
                    id: `man-${m.id}`,
                    moduleId: 'combat-maneuvers',
                    subTab: 'maneuvers',
                    category: `Manobra · ${m.cost} Fôlego`,
                    title: m.name,
                    snippet: `${m.trigger} ${m.effect}`,
                    keywords: `${m.name} ${m.trigger} ${m.effect} ${m.cost} folego`,
                });
            }
            for (const d of DAMAGE_AND_STATUS_DATA.damageTypes) {
                items.push({
                    id: `dmg-${d.id}`,
                    moduleId: 'combat-maneuvers',
                    subTab: 'damage',
                    category: 'Tipo de Dano',
                    title: d.name,
                    snippet: d.summary,
                    keywords: `${d.name} ${d.summary} ${d.relatedStatus ?? ''}`,
                });
            }
            for (const st of DAMAGE_AND_STATUS_DATA.statuses) {
                items.push({
                    id: `st-${st.id}`,
                    moduleId: 'combat-maneuvers',
                    subTab: 'status',
                    category: 'Status',
                    title: st.name,
                    snippet: st.summary,
                    keywords: `${st.name} ${st.summary} ${st.keyRestriction ?? ''}`,
                });
            }
        }

        if (releasedSet.has('origins-specializations')) {
            // Mesmo critério da tela: linhagem ausente = Caçador; itens de Oni (só via
            // pacote) entram apenas com o oni-dossier liberado; qualquer outro valor fica fora.
            const oniReleased = releasedSet.has('oni-dossier');
            const isHunterTrack = (item: { factionTrack?: string }) =>
                (item.factionTrack ?? 'hunter') === 'hunter';
            const isVisibleOni = (item: { factionTrack?: string }) =>
                oniReleased && item.factionTrack === 'oni';
            for (const o of catalog.origins) {
                const isOni = isVisibleOni(o);
                if (!isHunterTrack(o) && !isOni) continue;
                items.push({
                    id: `orig-${o.id}`,
                    moduleId: 'origins-specializations',
                    subTab: isOni ? 'oni-origins' : 'origins',
                    category: `Origem d12 #${o.rollNumber}`,
                    title: o.name,
                    snippet: `${o.basePdv} + VIT PDV · ${o.basePdr} + FDV PDR`,
                    keywords: `${o.name} ${o.summary} ${o.abilities.map((a) => `${a.name} ${a.description}`).join(' ')}`,
                });
            }
            for (const s of catalog.specializations) {
                const isOni = isVisibleOni(s);
                if (!isHunterTrack(s) && !isOni) continue;
                items.push({
                    id: `spec-${s.id}`,
                    moduleId: 'origins-specializations',
                    subTab: isOni ? 'oni-classes' : 'specializations',
                    category: 'Especialização',
                    title: s.name,
                    snippet: s.summary,
                    keywords: `${s.name} ${s.summary} ${s.ranks.map((r) => `${r.rank} ${r.description}`).join(' ')}`,
                });
            }
        }

        if (releasedSet.has('breathings')) {
            for (const b of catalog.breathings) {
                items.push({
                    id: `br-${b.id}`,
                    moduleId: 'breathings',
                    category: 'Respiração',
                    title: b.name,
                    snippet: b.concept,
                    keywords: `${b.name} ${b.concept} ${b.foundryKey}`,
                });
            }
        }

        if (releasedSet.has('weapons-gear')) {
            for (const prop of catalog.weaponProperties) {
                items.push({
                    id: `wp-${prop.id}`,
                    moduleId: 'weapons-gear',
                    subTab: 'properties',
                    category: 'Propriedade de Arma',
                    title: prop.name,
                    snippet: prop.summary,
                    keywords: `${prop.name} ${prop.summary} ${prop.mechanics.join(' ')}`,
                });
            }
            for (const color of WEAPONS_AND_GEAR_DATA.nichirinColors) {
                items.push({
                    id: `nc-${color.id}`,
                    moduleId: 'weapons-gear',
                    subTab: 'nichirin',
                    category: 'Cor de Nichirin',
                    title: `Nichirin ${color.name}`,
                    snippet: color.foundryKey,
                    keywords: `${color.name} nichirin ${color.foundryKey}`,
                });
            }
            items.push({
                id: 'aetherion-guide',
                moduleId: 'weapons-gear',
                subTab: 'aetherion',
                category: 'Aetherion · Guia v3.1',
                title: 'Aetherion & as 12 Cores (Simulador + Travas)',
                snippet: '+1 Acerto em Ataque Padrão · Teto +51 PDR · Batismo & 4 Estágios',
                keywords: 'aetherion liga mithril acclorite batismo simulador travas combos cores',
            });
            for (const c of AETHERION_COLORS) {
                items.push({
                    id: `aeth-cor-${c.id}`,
                    moduleId: 'weapons-gear',
                    subTab: 'aetherion',
                    category: `Aetherion · d12 ${c.d12}`,
                    title: `Cor ${c.nome} (${c.traco})`,
                    snippet: c.resumo,
                    keywords: `aetherion cor ${c.nome} ${c.traco} ${c.passivo} ${c.ativo} ${c.oculto}`,
                });
            }
            for (const st of AETHERION_STAGES) {
                items.push({
                    id: `aeth-est-${st.id}`,
                    moduleId: 'weapons-gear',
                    subTab: 'aetherion',
                    category: 'Integração de Arma',
                    title: `Estágio ${st.sigla} · ${st.nome} (${st.nv})`,
                    snippet: `+${st.pdr} PDR Máximo · ${st.marco}`,
                    keywords: `aetherion integracao estagio ${st.sigla} ${st.nome} ${st.efeitos.join(' ')}`,
                });
            }
            for (const cb of AETHERION_COMBOS) {
                items.push({
                    id: `aeth-combo-${cb.titulo}`,
                    moduleId: 'weapons-gear',
                    subTab: 'aetherion',
                    category: `Combo · ${cb.badge}`,
                    title: cb.titulo,
                    snippet: cb.pecas,
                    keywords: `aetherion combo ${cb.titulo} ${cb.pecas} ${cb.desc}`,
                });
            }
        }

        if (releasedSet.has('progression-civil')) {
            for (const r of PROGRESSION_AND_CIVIL_DATA.ranks) {
                items.push({
                    id: `rank-${r.level}`,
                    moduleId: 'progression-civil',
                    category: `Patente · Nível ${r.level}`,
                    title: r.rankName,
                    snippet: `Nível ${r.level} (${r.foundryLevelKey})`,
                    keywords: `${r.rankName} nivel ${r.level} patente`,
                });
            }
            for (const sp of PROGRESSION_AND_CIVIL_DATA.civilSports) {
                items.push({
                    id: `sport-${sp.id}`,
                    moduleId: 'progression-civil',
                    category: 'Vida Civil',
                    title: sp.name,
                    snippet: sp.summary,
                    keywords: `${sp.name} ${sp.context} ${sp.summary} esporte escolar`,
                });
            }
        }

        return items;
    }, [modules, releasedSet, catalog]);

    const deferredQuery = useDeferredValue(query);

    const filtered = useMemo(() => {
        const q = deferredQuery.trim().toLowerCase();
        if (!q) return entries.slice(0, 12);
        return entries
            .filter(
                (e) =>
                    e.title.toLowerCase().includes(q) ||
                    e.category.toLowerCase().includes(q) ||
                    e.snippet.toLowerCase().includes(q) ||
                    e.keywords.toLowerCase().includes(q)
            )
            .slice(0, 18);
    }, [entries, deferredQuery]);

    useEffect(() => {
        if (isOpen) {
            setQuery('');
            setSelectedIndex(0);
            setTimeout(() => inputRef.current?.focus(), 20);
        }
    }, [isOpen]);

    useEffect(() => {
        setSelectedIndex(0);
    }, [query]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
            } else if (e.key === 'Tab') {
                // Mantém o foco dentro do diálogo modal.
                const dialog = dialogRef.current;
                const focusable = dialog?.querySelectorAll<HTMLElement>('input, button');
                if (!dialog || !focusable || focusable.length === 0) return;
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                const current = document.activeElement;
                if (!dialog.contains(current)) {
                    e.preventDefault();
                    first.focus();
                } else if (e.shiftKey && current === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && current === last) {
                    e.preventDefault();
                    first.focus();
                }
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) =>
                    filtered.length > 0 ? (prev + 1) % filtered.length : 0
                );
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) =>
                    filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
                );
            } else if (e.key === 'Enter' && filtered[selectedIndex]) {
                e.preventDefault();
                const item = filtered[selectedIndex];
                onNavigate(item.moduleId, item.subTab);
                onClose();
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [isOpen, filtered, selectedIndex, onNavigate, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
            <div
                className="fixed inset-0 bg-[#07050a]/80 backdrop-blur-xs"
                onClick={onClose}
            />
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label="Buscar regras"
                className="relative z-10 w-full max-w-2xl rounded-xs bg-[#0E1118] border border-[#7F1D1D]/80 shadow-[0_24px_80px_rgba(5,3,6,0.85)] overflow-hidden"
            >
                <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#232838] bg-[#141824]/70">
                    <Search className="w-4 h-4 text-[#DC2626] shrink-0" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Buscar regras, manobras, origens, status, respirações..."
                        aria-label="Buscar regras"
                        className="flex-1 bg-transparent text-sm text-[#ECEAE4] placeholder-[#9CA3B4]/60 focus:outline-none"
                    />
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1 rounded text-[#9CA3B4] hover:text-[#ECEAE4]"
                        aria-label="Fechar busca"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#232838]/60">
                    {filtered.length === 0 ? (
                        <div className="px-6 py-10 text-center text-sm text-[#9CA3B4]">
                            Nenhum registro liberado corresponde a &ldquo;{query}&rdquo;.
                        </div>
                    ) : (
                        filtered.map((item, idx) => {
                            const active = idx === selectedIndex;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onMouseEnter={() => setSelectedIndex(idx)}
                                    onClick={() => {
                                        onNavigate(item.moduleId, item.subTab);
                                        onClose();
                                    }}
                                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                                        active ? 'bg-[#141824]' : 'hover:bg-[#141824]/50'
                                    }`}
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] uppercase tracking-wider font-semibold text-[#C69C4D]">
                                                {item.category}
                                            </span>
                                        </div>
                                        <div className="text-sm font-medium text-[#ECEAE4] truncate">
                                            {item.title}
                                        </div>
                                        <div className="text-xs text-[#9CA3B4] truncate">
                                            {item.snippet}
                                        </div>
                                    </div>
                                    <ArrowRight
                                        className={`w-4 h-4 shrink-0 transition-opacity ${
                                            active
                                                ? 'text-[#DC2626] opacity-100'
                                                : 'opacity-20 text-[#9CA3B4]'
                                        }`}
                                    />
                                </button>
                            );
                        })
                    )}
                </div>

                <div className="px-4 py-2.5 bg-chapter-black border-t border-[#232838] flex items-center justify-between text-[11px] text-[#9CA3B4]">
                    <span>
                        Apenas módulos liberados pelo Mestre são indexados (Anti-Spoiler ativo).
                    </span>
                    <span className="font-mono hidden sm:inline">
                        ↑↓ navegar · Enter abrir · Esc fechar
                    </span>
                </div>
            </div>
        </div>
    );
}
