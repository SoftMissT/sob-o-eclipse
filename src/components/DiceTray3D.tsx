import {
    Download,
    Maximize2,
    Minimize2,
    Palette,
    RotateCcw,
    ScrollText,
    Sparkles,
    Upload,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AETHERION_COLORS } from '../data/aetherionGuide';
import { loadFromStorage, saveToStorage } from '../utils/contentStore';
import {
    DEFAULT_DICE_SO_NICE_PROFILE,
    DICE_SO_NICE_STORAGE_KEY,
    exportDiceSoNiceJson,
    parseDiceFormula,
    parseDiceSoNiceJson,
    rollParsedFormula,
    type DiceRollMode,
    type DiceRollResult,
    type DiceSoNiceProfile,
} from '../utils/diceSoNice';
import { splitD100, type ScreenInsets } from './dice/diceModels';
import type { DiceRollRequest, DiceSceneController } from './dice/diceScene';
import {
    cardAnnouncement,
    cardDice,
    foundryNotation,
    keepLabel,
    type CardDie,
    type ChipTone,
} from './dice/rollCard';

export interface QuickRollPreset {
    label: string;
    formula: string;
}

interface DiceTray3DProps {
    quickRolls: readonly QuickRollPreset[];
    externalRollTrigger?: { seq: number; label: string; formula: string } | null;
}

const DOCK_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;
const NO_INSETS: ScreenInsets = { top: 0, right: 0, bottom: 0, left: 0 };
/** Cartões guardados no registro (os mais antigos saem do topo). */
const LOG_LIMIT = 40;

interface LogEntry {
    id: number;
    result: DiceRollResult;
}

type SceneState = 'loading' | 'ready' | 'error';

function prefersReducedMotion(): boolean {
    return (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
}

/** Silhueta de cada dado para o dock (traço em currentColor). */
function DieIcon({ sides, className = 'w-5 h-5' }: { sides: number; className?: string }) {
    const common = {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinejoin: 'round' as const,
    };
    let shape;
    switch (sides) {
        case 4:
            shape = (
                <>
                    <path
                        d="M12 3 21 19H3Z"
                        {...common}
                    />
                    <path
                        d="M12 3v16"
                        {...common}
                        strokeWidth={1}
                        opacity={0.6}
                    />
                </>
            );
            break;
        case 6:
            shape = (
                <>
                    <path
                        d="M12 3 20 7.5v9L12 21l-8-4.5v-9Z"
                        {...common}
                    />
                    <path
                        d="M4 7.5 12 12l8-4.5M12 12v9"
                        {...common}
                        strokeWidth={1}
                        opacity={0.6}
                    />
                </>
            );
            break;
        case 8:
            shape = (
                <>
                    <path
                        d="M12 2.5 20.5 12 12 21.5 3.5 12Z"
                        {...common}
                    />
                    <path
                        d="M3.5 12h17"
                        {...common}
                        strokeWidth={1}
                        opacity={0.6}
                    />
                </>
            );
            break;
        case 10:
            shape = (
                <>
                    <path
                        d="M12 2.5 21 10.5 12 21.5 3 10.5Z"
                        {...common}
                    />
                    <path
                        d="M3 10.5 12 13.5 21 10.5M12 13.5v8"
                        {...common}
                        strokeWidth={1}
                        opacity={0.6}
                    />
                </>
            );
            break;
        case 12:
            shape = (
                <>
                    <path
                        d="M12 2.5 21 9l-3.4 11H6.4L3 9Z"
                        {...common}
                    />
                    <path
                        d="M12 7 16.5 10.3 14.8 15.5H9.2L7.5 10.3Z"
                        {...common}
                        strokeWidth={1}
                        opacity={0.6}
                    />
                </>
            );
            break;
        case 20:
            shape = (
                <>
                    <path
                        d="M12 2.5 20.5 7.25v9.5L12 21.5l-8.5-4.75v-9.5Z"
                        {...common}
                    />
                    <path
                        d="M12 6.5 17 15H7Z"
                        {...common}
                        strokeWidth={1}
                        opacity={0.6}
                    />
                </>
            );
            break;
        default:
            shape = (
                <>
                    <path
                        d="M8 3 14 8.5 8 16 2 8.5Z"
                        {...common}
                    />
                    <path
                        d="M16 8 22 13.5 16 21l-6-7.5Z"
                        {...common}
                    />
                </>
            );
    }
    return (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={className}
        >
            {shape}
        </svg>
    );
}

/** Quantos dados de cada tipo a fórmula atual tem (para o contador do dock). */
function countsOf(formula: string): Map<number, number> {
    const counts = new Map<number, number>();
    for (const term of parseDiceFormula(formula)?.terms ?? []) {
        counts.set(term.sides, (counts.get(term.sides) ?? 0) + term.count);
    }
    return counts;
}

/** Contorno de cada dado no chip do cartão (o d100 usa o do d10). */
const CHIP_OUTLINE: Record<number, string> = {
    4: 'M12 2.5 21.5 19.5H2.5Z',
    6: 'M12 2.5 20.5 7.25v9.5L12 21.5l-8.5-4.75v-9.5Z',
    8: 'M12 2 21 12 12 22 3 12Z',
    10: 'M12 2 21.5 10.5 12 22 2.5 10.5Z',
    12: 'M12 2 21.5 9l-3.6 11.5H6.1L2.5 9Z',
    20: 'M12 2 21 7v10l-9 5-9-5V7Z',
};

const CHIP_TONE: Record<ChipTone, { stroke: string; fill: string; text: string }> = {
    normal: { stroke: 'text-[#C69C4D]', fill: 'fill-[#141821]', text: 'text-[#ECEAE4]' },
    crit: { stroke: 'text-[#22C55E]', fill: 'fill-[#0F2A1A]', text: 'text-[#86EFAC]' },
    fumble: { stroke: 'text-[#DC2626]', fill: 'fill-[#2A1012]', text: 'text-[#FCA5A5]' },
    dropped: {
        stroke: 'text-[#4A5263]',
        fill: 'fill-[#0B0E15]',
        text: 'text-[#8A93A6] line-through decoration-[#C9CED8] decoration-[1.5px]',
    },
};

function chipTitle(die: CardDie): string {
    const base =
        die.sides === 100
            ? `d100: ${splitD100(die.value).tens || '00'} + ${splitD100(die.value).units} = ${die.value}`
            : `d${die.sides}: ${die.value}`;
    if (die.tone === 'dropped') return `${base} (descartado)`;
    if (die.tone === 'crit') return `${base} (20 natural)`;
    if (die.tone === 'fumble') return `${base} (1 natural)`;
    return base;
}

/** Um dado do cartão: a silhueta do dado com o valor dentro, como no chat do Foundry. */
function DieChip({ die }: { die: CardDie }) {
    const tone = CHIP_TONE[die.tone];
    const text = String(die.value);
    return (
        <li
            title={chipTitle(die)}
            className="relative grid h-9 w-9 place-items-center"
        >
            <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className={`absolute inset-0 h-9 w-9 ${tone.stroke}`}
            >
                <path
                    d={CHIP_OUTLINE[die.sides] ?? CHIP_OUTLINE[10]}
                    className={tone.fill}
                    stroke="currentColor"
                    strokeWidth={1.3}
                    strokeLinejoin="round"
                />
            </svg>
            <span
                className={`relative font-mono font-bold tabular-nums leading-none ${tone.text} ${
                    text.length > 2 ? 'text-[10px]' : 'text-[13px]'
                } ${die.sides === 4 ? 'translate-y-0.75' : ''}`}
            >
                <span className="sr-only">d{die.sides} </span>
                {text}
                {die.tone === 'dropped' && <span className="sr-only"> descartado</span>}
            </span>
        </li>
    );
}

/** Cartão de rolagem no estilo do chat do Foundry: rótulo, fórmula, dados e total. */
export function RollCard({ result }: { result: DiceRollResult }) {
    const tag = keepLabel(result);
    const totalTone = result.isCrit20
        ? 'border-[#22C55E]/60 bg-[#0F2A1A]/70 text-[#86EFAC]'
        : result.isFumble1
          ? 'border-[#DC2626]/60 bg-[#2A1012]/70 text-[#FCA5A5]'
          : 'border-[#1E2434] bg-chapter-black text-[#ECEAE4]';
    return (
        <article className="rounded-xs border border-[#2A3142] bg-[#0B0E15]/95 shadow-[0_8px_18px_-14px_rgba(0,0,0,0.9)]">
            <header className="flex items-center justify-between gap-2 border-b border-[#1E2434] px-2.5 py-1.5">
                <h3 className="min-w-0 truncate text-[13px] font-semibold text-[#ECEAE4]">
                    {result.label ?? 'Rolagem'}
                </h3>
                {tag && (
                    <span
                        className={`shrink-0 rounded-xs border px-1.5 py-px font-mono text-[9px] uppercase tracking-wider ${
                            tag === 'Vantagem'
                                ? 'border-[#22C55E]/45 text-[#86EFAC]'
                                : 'border-[#DC2626]/45 text-[#FCA5A5]'
                        }`}
                    >
                        {tag}
                    </span>
                )}
            </header>
            <div className="space-y-2 p-2.5">
                <p className="rounded-xs border border-[#1E2434] bg-chapter-black px-2 py-1 text-center font-mono text-xs text-[#C9CED8]">
                    {foundryNotation(result)}
                </p>
                <ul
                    className="flex flex-wrap items-center justify-center gap-1"
                    aria-label="Dados rolados"
                >
                    {cardDice(result).map((die, i) => (
                        <DieChip
                            key={i}
                            die={die}
                        />
                    ))}
                </ul>
                <p
                    className={`rounded-xs border py-1 text-center font-display text-[1.75rem] font-bold leading-tight tabular-nums ${totalTone}`}
                >
                    <span className="sr-only">Total </span>
                    {result.total}
                </p>
            </div>
        </article>
    );
}

const PANEL =
    'border border-[#C69C4D]/25 bg-[#06070B]/75 backdrop-blur-md shadow-[0_18px_40px_-22px_rgba(0,0,0,0.95)]';
const EYEBROW = 'font-mono text-[10px] uppercase tracking-[0.24em] text-[#C69C4D]';
const CHIP_BTN =
    'min-h-9 rounded-xs border border-[#1E2434] bg-[#0B0E15]/90 font-mono text-[#ECEAE4] transition-colors hover:border-[#C69C4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C69C4D]';

export function DiceTray3D({ quickRolls, externalRollTrigger }: DiceTray3DProps) {
    const [profile, setProfile] = useState<DiceSoNiceProfile>(() =>
        loadFromStorage<DiceSoNiceProfile>(DICE_SO_NICE_STORAGE_KEY, DEFAULT_DICE_SO_NICE_PROFILE)
    );
    // Modo do d20 só em memória: toda visita começa em Normal.
    const [rollMode, setRollMode] = useState<DiceRollMode>('normal');
    const [formulaInput, setFormulaInput] = useState(quickRolls[0]?.formula ?? '1d20 + 1');
    // Registro em ordem de chegada: o cartão mais novo fica embaixo, como no chat do Foundry.
    const [log, setLog] = useState<LogEntry[]>([]);
    const [announcement, setAnnouncement] = useState('');
    const [showStudio, setShowStudio] = useState(false);
    const [status, setStatus] = useState<string | null>(null);
    const [pasteText, setPasteText] = useState('');
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [sceneState, setSceneState] = useState<SceneState>('loading');

    const rootRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const freeAreaRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const controllerRef = useRef<DiceSceneController | null>(null);
    const pendingRollRef = useRef<DiceRollRequest | null>(null);
    const profileRef = useRef(profile);
    const revealTimerRef = useRef(0);
    const logRef = useRef<HTMLOListElement>(null);
    /** Rolagem com os dados ainda em movimento: o cartão só entra quando eles param. */
    const pendingEntryRef = useRef<LogEntry | null>(null);
    const nextEntryIdRef = useRef(1);

    /** Faixas do palco cobertas pela HUD: a área livre do meio é onde os dados param. */
    const measureInsets = (): ScreenInsets => {
        const stage = stageRef.current?.getBoundingClientRect();
        const free = freeAreaRef.current?.getBoundingClientRect();
        if (!stage || !free || free.width < 1 || free.height < 1) return NO_INSETS;
        return {
            top: Math.max(0, free.top - stage.top),
            right: Math.max(0, stage.right - free.right),
            bottom: Math.max(0, stage.bottom - free.bottom),
            left: Math.max(0, free.left - stage.left),
        };
    };
    const measureInsetsRef = useRef(measureInsets);
    useEffect(() => {
        measureInsetsRef.current = measureInsets;
    });

    const updateProfile = (next: DiceSoNiceProfile) => {
        setProfile(next);
        saveToStorage(DICE_SO_NICE_STORAGE_KEY, next);
    };

    const executeRoll = (formula: string, label?: string, modeOverride?: DiceRollMode) => {
        const parsed = parseDiceFormula(formula);
        if (!parsed) {
            setStatus(`Fórmula inválida: "${formula}". Use ex.: 1d20 + 5, 2d6, 1d12.`);
            return;
        }
        const result = rollParsedFormula(parsed, label, Math.random, modeOverride ?? rollMode);
        setStatus(null);
        // Uma rolagem nova antes de a anterior assentar: o cartão anterior entra já.
        revealPending();
        pendingEntryRef.current = { id: nextEntryIdRef.current++, result };

        // A rolagem já está decidida; a cena só a representa.
        const request: DiceRollRequest = {
            dice: result.dice,
            seed: Math.floor(Math.random() * 2 ** 32),
            reducedMotion: prefersReducedMotion(),
            insets: measureInsets(),
        };
        const controller = controllerRef.current;
        const duration = controller ? controller.roll(request) : 0;
        if (!controller) pendingRollRef.current = request;
        // O total não aparece antes de os dados pararem na mesa.
        if (duration > 0) revealTimerRef.current = window.setTimeout(revealPending, duration);
        else revealPending();
    };

    /** Põe no registro o cartão da rolagem em andamento (se houver) e o anuncia. */
    function revealPending() {
        window.clearTimeout(revealTimerRef.current);
        const entry = pendingEntryRef.current;
        if (!entry) return;
        pendingEntryRef.current = null;
        setLog((prev) => [...prev, entry].slice(-LOG_LIMIT));
        setAnnouncement(cardAnnouncement(entry.result));
    }

    const appendPolyhedron = (sides: number) => {
        const parsed = parseDiceFormula(formulaInput);
        if (!parsed) {
            setFormulaInput(`1d${sides}`);
            return;
        }
        const existing = parsed.terms.find((t) => t.sides === sides);
        const nextTerms = existing
            ? parsed.terms.map((t) =>
                  t.sides === sides ? { ...t, count: Math.min(12, t.count + 1) } : t
              )
            : [...parsed.terms, { count: 1, sides }];
        const diceStr = nextTerms.map((t) => `${t.count}d${t.sides}`).join(' + ');
        const modStr =
            parsed.modifier > 0
                ? ` + ${parsed.modifier}`
                : parsed.modifier < 0
                  ? ` - ${Math.abs(parsed.modifier)}`
                  : '';
        setFormulaInput(`${diceStr}${modStr}`);
    };

    /** Ao rolar pela ficha (abaixo da mesa), traz a mesa para a tela. */
    const bringTableIntoView = () => {
        const root = rootRef.current;
        if (!root || document.fullscreenElement) return;
        const offset = parseFloat(getComputedStyle(root).scrollMarginTop) || 0;
        const top = root.getBoundingClientRect().top;
        if (top < offset - 1 || top > window.innerHeight * 0.3) {
            root.scrollIntoView({
                block: 'start',
                behavior: prefersReducedMotion() ? 'instant' : 'smooth',
            });
        }
    };

    useEffect(() => {
        if (!externalRollTrigger) return;
        setFormulaInput(externalRollTrigger.formula);
        executeRoll(externalRollTrigger.formula, externalRollTrigger.label);
        bringTableIntoView();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [externalRollTrigger?.seq]);

    // Renderer persistente: criado uma vez ao montar, descartado ao desmontar.
    useEffect(() => {
        const host = stageRef.current;
        if (!host) return;
        let cancelled = false;
        let controller: DiceSceneController | null = null;
        const observer =
            typeof ResizeObserver === 'undefined'
                ? null
                : new ResizeObserver(() => {
                      controller?.resize(
                          host.clientWidth,
                          host.clientHeight,
                          measureInsetsRef.current()
                      );
                  });

        import('./dice/diceScene')
            .then((mod) => mod.createDiceScene(host, profileRef.current))
            .then((created) => {
                if (cancelled) {
                    created.dispose();
                    return;
                }
                controller = created;
                controllerRef.current = created;
                created.resize(host.clientWidth, host.clientHeight, measureInsetsRef.current());
                observer?.observe(host);
                const pending = pendingRollRef.current;
                pendingRollRef.current = null;
                // Sem rolagem ainda: um d20 parado mostrando o 20, à espera do jogador.
                created.roll(
                    pending ?? {
                        dice: [{ sides: 20, value: 20 }],
                        seed: 7,
                        reducedMotion: true,
                        insets: measureInsetsRef.current(),
                        idle: true,
                    }
                );
                setSceneState('ready');
            })
            .catch(() => {
                if (!cancelled) setSceneState('error');
            });

        return () => {
            cancelled = true;
            observer?.disconnect();
            controller?.dispose();
            controllerRef.current = null;
            window.clearTimeout(revealTimerRef.current);
        };
    }, []);

    useEffect(() => {
        profileRef.current = profile;
        controllerRef.current?.setProfile(profile);
    }, [profile]);

    useEffect(() => {
        const onChange = () => setIsFullscreen(document.fullscreenElement === rootRef.current);
        document.addEventListener('fullscreenchange', onChange);
        return () => document.removeEventListener('fullscreenchange', onChange);
    }, []);

    // Cartão novo: o registro desce até ele. Só a lista rola, a página fica parada.
    useEffect(() => {
        const list = logRef.current;
        if (list) list.scrollTop = list.scrollHeight;
    }, [log]);

    const toggleFullscreen = () => {
        const root = rootRef.current;
        if (!root) return;
        if (document.fullscreenElement) {
            void document.exitFullscreen().catch(() => {});
            return;
        }
        if (typeof root.requestFullscreen !== 'function') {
            setStatus('Tela cheia indisponível neste navegador.');
            return;
        }
        root.requestFullscreen().catch(() => setStatus('Tela cheia indisponível neste navegador.'));
    };

    const g = profile.appearance.global;

    const handleFileImport = async (ev: ChangeEvent<HTMLInputElement>) => {
        const file = ev.target.files?.[0];
        if (!file) return;
        try {
            const text = await file.text();
            const parsed = parseDiceSoNiceJson(JSON.parse(text), file.name.replace(/\.json$/i, ''));
            if (!parsed.ok) {
                setStatus(parsed.error);
                return;
            }
            updateProfile(parsed.profile);
            setStatus(`Preset "${parsed.profile.name}" importado e salvo localmente.`);
        } catch {
            setStatus('Arquivo JSON inválido ou corrompido.');
        }
    };

    const handlePasteImport = () => {
        try {
            const parsed = parseDiceSoNiceJson(JSON.parse(pasteText));
            if (!parsed.ok) {
                setStatus(parsed.error);
                return;
            }
            updateProfile(parsed.profile);
            setPasteText('');
            setStatus(`Preset "${parsed.profile.name}" aplicado.`);
        } catch {
            setStatus('Cole um JSON válido exportado do Dice So Nice!.');
        }
    };

    const handleDownloadJson = () => {
        const blob = new Blob([exportDiceSoNiceJson(profile)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sob-o-eclipse-dice-so-nice.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    const counts = countsOf(formulaInput);

    return (
        <div
            ref={rootRef}
            className={`relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,#11161c_0%,#07080c_60%,#040506_100%)] text-[#ECEAE4] scroll-mt-(--site-header-h) ${
                isFullscreen
                    ? 'h-screen w-screen'
                    : 'h-[calc(100svh-var(--site-header-h))] min-h-155 w-full'
            }`}
        >
            {/* Palco WebGL: a cena desenha a mesa inteira por trás da HUD */}
            <div
                ref={stageRef}
                className="absolute inset-0"
                aria-hidden="true"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 shadow-[inset_0_0_140px_40px_rgba(0,0,0,0.65)]"
            />
            {sceneState !== 'ready' && (
                <p className="absolute inset-0 grid place-items-center px-6 text-center font-mono text-xs text-[#9CA3B4]">
                    {sceneState === 'loading'
                        ? 'Preparando a mesa…'
                        : 'Este navegador não abriu o WebGL. As rolagens continuam valendo no registro ao lado.'}
                </p>
            )}

            {/* HUD sobre as bordas da mesa: à direita o registro de rolagens (como o chat do Foundry),
                embaixo o dock; o resto da grade fica livre para os dados */}
            <div className="pointer-events-none relative z-10 grid h-full grid-cols-[minmax(0,1fr)_19rem] grid-rows-[auto_minmax(0,1fr)_auto] gap-x-4 gap-y-3 p-4">
                <header className="pointer-events-auto col-span-full row-start-1 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                        <p className={EYEBROW}>Mesa de dados · Three.js</p>
                        <h2 className="font-display text-xl font-bold leading-tight text-[#ECEAE4]">
                            Mesa do Eclipse
                        </h2>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="hidden font-mono text-[10px] text-[#9CA3B4] lg:inline">
                            Preset: <span className="text-[#C69C4D]">{profile.name}</span> (
                            {g.material} · {g.texture})
                        </span>
                        <button
                            type="button"
                            onClick={() => setShowStudio((v) => !v)}
                            aria-expanded={showStudio}
                            aria-controls="dice-studio"
                            className={`${CHIP_BTN} inline-flex items-center gap-1.5 px-3 text-xs`}
                        >
                            <Palette className="h-3.5 w-3.5 text-[#C69C4D]" />
                            Dice So Nice
                        </button>
                        <button
                            type="button"
                            onClick={toggleFullscreen}
                            className={`${CHIP_BTN} inline-flex items-center gap-1.5 px-3 text-xs`}
                        >
                            {isFullscreen ? (
                                <Minimize2 className="h-3.5 w-3.5 text-[#C69C4D]" />
                            ) : (
                                <Maximize2 className="h-3.5 w-3.5 text-[#C69C4D]" />
                            )}
                            {isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                        </button>
                    </div>
                </header>

                {/* Área livre: só medida, os dados param aqui */}
                <div
                    ref={freeAreaRef}
                    className="col-start-1 row-start-2"
                    aria-hidden="true"
                />

                {/* Registro de rolagens (borda direita, altura toda), como o chat do Foundry */}
                <aside
                    aria-label="Registro de rolagens"
                    className={`pointer-events-auto col-start-2 row-span-2 row-start-2 flex min-h-0 flex-col rounded-xs ${PANEL}`}
                >
                    <p
                        className={`${EYEBROW} flex items-center gap-1.5 border-b border-[#1E2434] px-3 py-2.5`}
                    >
                        <ScrollText className="h-3 w-3" /> Registro de rolagens
                    </p>
                    <ol
                        ref={logRef}
                        className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain p-2.5"
                    >
                        {log.length === 0 ? (
                            <li className="px-1 py-1 text-xs leading-relaxed text-[#9CA3B4]">
                                Nenhuma rolagem ainda. Monte a fórmula no dock ou use uma rolagem
                                rápida da build.
                            </li>
                        ) : (
                            log.map((entry) => (
                                <li key={entry.id}>
                                    <RollCard result={entry.result} />
                                </li>
                            ))
                        )}
                    </ol>
                </aside>

                {/* Dock (borda de baixo): modo, dados, fórmula e rolagens rápidas */}
                <div
                    className={`pointer-events-auto col-start-1 row-start-3 space-y-2.5 rounded-xs p-3 ${PANEL}`}
                >
                    <div className="flex flex-wrap items-center gap-3">
                        <div
                            className="inline-flex rounded-xs border border-[#1E2434] bg-[#0B0E15] p-0.5"
                            role="group"
                            aria-label="Modo de rolagem d20"
                        >
                            {(
                                [
                                    ['normal', 'Normal', 'bg-[#2A3142] text-[#ECEAE4]'],
                                    ['adv', 'Vantagem', 'bg-[#14532D]/70 text-[#86EFAC]'],
                                    ['dis', 'Desvantagem', 'bg-[#7F1D1D]/70 text-[#FCA5A5]'],
                                ] as const
                            ).map(([modeId, label, activeCls]) => (
                                <button
                                    key={modeId}
                                    type="button"
                                    aria-pressed={rollMode === modeId}
                                    onClick={() => setRollMode(modeId)}
                                    className={`min-h-8.5 rounded-xs px-2.5 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                                        rollMode === modeId
                                            ? activeCls
                                            : 'text-[#9CA3B4] hover:text-[#ECEAE4]'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        <div
                            className="flex items-center gap-1"
                            role="group"
                            aria-label="Adicionar dados à fórmula"
                        >
                            {DOCK_SIDES.map((sides) => {
                                const count = counts.get(sides) ?? 0;
                                return (
                                    <button
                                        key={sides}
                                        type="button"
                                        onClick={() => appendPolyhedron(sides)}
                                        title={`Adicionar 1d${sides} à fórmula`}
                                        className={`${CHIP_BTN} relative inline-flex h-10.5 w-13 flex-col items-center justify-center gap-0.5 ${
                                            count > 0 ? 'border-[#C69C4D]/70' : ''
                                        }`}
                                    >
                                        <DieIcon
                                            sides={sides}
                                            className="h-4 w-4 text-[#C69C4D]"
                                        />
                                        <span className="text-[10px] leading-none">d{sides}</span>
                                        {count > 0 && (
                                            <span className="absolute -right-1.5 -top-1.5 min-w-4.5 rounded-full bg-[#B91C1C] px-1 text-[10px] leading-4.5 text-[#ECEAE4]">
                                                {count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                executeRoll(formulaInput, 'Rolagem livre');
                            }}
                            className="flex min-w-[18rem] flex-1 items-center gap-2"
                        >
                            <input
                                type="text"
                                value={formulaInput}
                                onChange={(e) => setFormulaInput(e.target.value)}
                                placeholder="Ex.: 1d20 + 5, 2d6 + 3, 1d100"
                                aria-label="Fórmula de dados"
                                autoComplete="off"
                                spellCheck={false}
                                className="min-h-10.5 min-w-0 flex-1 rounded-xs border border-[#1E2434] bg-[#0B0E15] px-3 font-mono text-sm text-[#ECEAE4] focus-visible:border-[#C69C4D] focus-visible:ring-1 focus-visible:ring-[#C69C4D] focus-visible:outline-none"
                            />
                            <button
                                type="button"
                                onClick={() => setFormulaInput('')}
                                className={`${CHIP_BTN} h-10.5 px-3 text-[10px] text-[#9CA3B4] hover:border-[#DC2626]`}
                            >
                                Limpar
                            </button>
                            <button
                                type="submit"
                                className="inline-flex h-10.5 items-center gap-2 rounded-xs bg-[#B91C1C] px-5 font-display text-sm font-bold uppercase tracking-wider text-[#ECEAE4] transition-colors hover:bg-[#DC2626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD27A]"
                            >
                                <DieIcon
                                    sides={20}
                                    className="h-4 w-4"
                                />
                                Rolar
                            </button>
                        </form>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9CA3B4]">
                            Rápidas
                        </span>
                        {quickRolls.map((qr) => (
                            <button
                                key={qr.label}
                                type="button"
                                onClick={() => {
                                    setFormulaInput(qr.formula);
                                    executeRoll(qr.formula, qr.label);
                                }}
                                className={`${CHIP_BTN} px-3 text-xs hover:border-[#DC2626]`}
                            >
                                {qr.label} <span className="text-[#C69C4D]">({qr.formula})</span>
                            </button>
                        ))}
                        {status && !showStudio && (
                            <p
                                role="status"
                                className="ml-auto font-mono text-[11px] text-[#FCA5A5]"
                            >
                                {status}
                            </p>
                        )}
                    </div>
                </div>

                {/* Studio Dice So Nice: gaveta sobre o registro, dentro da tela cheia */}
                {showStudio && (
                    <section
                        id="dice-studio"
                        aria-label="Dice So Nice Studio"
                        className={`pointer-events-auto relative z-20 col-span-full row-start-2 min-h-0 w-[min(28rem,100%)] justify-self-end overflow-y-auto rounded-xs p-4 ${PANEL} space-y-4`}
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className={EYEBROW}>Dice So Nice Studio</p>
                                <p className="mt-1 text-xs text-[#9CA3B4]">
                                    Compatível com Foundry VTT · Dice So Nice!
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowStudio(false)}
                                aria-label="Fechar o Dice So Nice Studio"
                                className={`${CHIP_BTN} inline-flex w-9 items-center justify-center`}
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".json,application/json"
                                onChange={handleFileImport}
                                className="hidden"
                            />
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className={`${CHIP_BTN} inline-flex items-center gap-1 px-2.5 text-[11px]`}
                            >
                                <Upload className="h-3 w-3" /> Importar JSON
                            </button>
                            <button
                                type="button"
                                onClick={handleDownloadJson}
                                className={`${CHIP_BTN} inline-flex items-center gap-1 px-2.5 text-[11px]`}
                            >
                                <Download className="h-3 w-3" /> Exportar JSON
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    updateProfile(DEFAULT_DICE_SO_NICE_PROFILE);
                                    setStatus('Restaurado para Sob o Eclipse · Rubro & Ouro.');
                                }}
                                className={`${CHIP_BTN} inline-flex items-center gap-1 px-2.5 text-[11px] text-[#9CA3B4] hover:border-[#DC2626]`}
                            >
                                <RotateCcw className="h-3 w-3" /> Padrão
                            </button>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5 text-xs">
                            {(
                                [
                                    ['diceColor', 'Cor do dado'],
                                    ['labelColor', 'Números'],
                                    ['outlineColor', 'Contorno'],
                                    ['edgeColor', 'Bordas'],
                                ] as const
                            ).map(([key, label]) => (
                                <label
                                    key={key}
                                    className="space-y-1"
                                >
                                    <span className="block font-mono text-[10px] text-[#9CA3B4]">
                                        {label}
                                    </span>
                                    <input
                                        type="color"
                                        value={g[key]}
                                        onChange={(e) =>
                                            updateProfile({
                                                ...profile,
                                                appearance: {
                                                    ...profile.appearance,
                                                    global: { ...g, [key]: e.target.value },
                                                },
                                            })
                                        }
                                        className="h-8 w-full cursor-pointer rounded-xs border border-[#1E2434] bg-chapter-black"
                                    />
                                </label>
                            ))}

                            <label className="space-y-1">
                                <span className="block font-mono text-[10px] text-[#9CA3B4]">
                                    Material
                                </span>
                                <select
                                    value={g.material}
                                    onChange={(e) =>
                                        updateProfile({
                                            ...profile,
                                            appearance: {
                                                ...profile.appearance,
                                                global: { ...g, material: e.target.value },
                                            },
                                        })
                                    }
                                    className="h-8 w-full rounded-xs border border-[#1E2434] bg-chapter-black px-2 text-xs text-[#ECEAE4]"
                                >
                                    <option value="metal">metal</option>
                                    <option value="chrome">chrome</option>
                                    <option value="glass">glass</option>
                                    <option value="plastic">plastic</option>
                                    <option value="wood">wood</option>
                                    <option value="stone">stone</option>
                                </select>
                            </label>

                            <label className="space-y-1">
                                <span className="block font-mono text-[10px] text-[#9CA3B4]">
                                    Textura
                                </span>
                                <select
                                    value={g.texture}
                                    onChange={(e) =>
                                        updateProfile({
                                            ...profile,
                                            appearance: {
                                                ...profile.appearance,
                                                global: { ...g, texture: e.target.value },
                                            },
                                        })
                                    }
                                    className="h-8 w-full rounded-xs border border-[#1E2434] bg-chapter-black px-2 text-xs text-[#ECEAE4]"
                                >
                                    <option value="marble">marble</option>
                                    <option value="fire">fire</option>
                                    <option value="swirl">swirl</option>
                                    <option value="eclipse">eclipse</option>
                                    <option value="stars">stars</option>
                                    <option value="ice">ice</option>
                                    <option value="bronze">bronze</option>
                                    <option value="none">none</option>
                                </select>
                            </label>
                        </div>

                        {/* Presets rápidos das 12 Cores de Aetherion */}
                        <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#9CA3B4]">
                                <Sparkles className="h-3 w-3 text-[#C69C4D]" /> Aplicar Cor de
                                Aetherion ao dado
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {AETHERION_COLORS.map((c) => (
                                    <button
                                        key={c.id}
                                        type="button"
                                        onClick={() =>
                                            updateProfile({
                                                ...profile,
                                                name: `Aetherion · ${c.nome}`,
                                                appearance: {
                                                    ...profile.appearance,
                                                    global: {
                                                        ...g,
                                                        diceColor: c.hexReal ?? c.hex,
                                                        edgeColor: '#FFF2C2',
                                                        labelColor:
                                                            c.id === 'branca'
                                                                ? '#07080C'
                                                                : '#ECEAE4',
                                                    },
                                                },
                                            })
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-xs border border-[#1E2434] bg-chapter-black px-2 py-1 font-mono text-[10px] text-[#ECEAE4] hover:border-white"
                                    >
                                        <span
                                            className="h-2.5 w-2.5 rounded-full"
                                            style={{ backgroundColor: c.hex }}
                                        />
                                        {c.nome}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Colar JSON direto */}
                        <div className="space-y-1.5">
                            <textarea
                                value={pasteText}
                                onChange={(e) => setPasteText(e.target.value)}
                                rows={3}
                                placeholder="Ou cole aqui o JSON exportado do Dice So Nice! (Profiles & Data → Export JSON)…"
                                aria-label="JSON do Dice So Nice"
                                className="w-full rounded-xs border border-[#1E2434] bg-chapter-black p-2 font-mono text-[11px] text-[#ECEAE4]"
                            />
                            <button
                                type="button"
                                onClick={handlePasteImport}
                                disabled={!pasteText.trim()}
                                className="rounded-xs border border-[#C69C4D] px-3 py-1 font-mono text-[11px] text-[#C69C4D] disabled:opacity-40"
                            >
                                Aplicar JSON colado
                            </button>
                        </div>

                        {status && <p className="font-mono text-xs text-[#C69C4D]">{status}</p>}
                    </section>
                )}
            </div>

            <p
                className="sr-only"
                aria-live="polite"
            >
                {announcement}
            </p>
        </div>
    );
}
