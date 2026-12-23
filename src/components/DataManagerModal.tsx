import {
    AlertTriangle,
    Check,
    Copy,
    Download,
    FileJson,
    Lock,
    PackageOpen,
    RotateCcw,
    Unlock,
    Upload,
    X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { ContentPackV1, ModuleId, ModuleReleaseConfig } from '../types/system';
import {
    createSampleContentPackTemplate,
    downloadJsonFile,
    exportGmConfigJson,
    generateGmConfigTsSource,
    validateContentPackV1,
    validateGmConfigJson,
} from '../utils/foundryExport';

interface DataManagerModalProps {
    isOpen: boolean;
    onClose: () => void;
    activePack: ContentPackV1 | null;
    onApplyContentPack: (pack: ContentPackV1) => void;
    onClearContentPack: () => void;
    modules: ModuleReleaseConfig[];
    onToggleModulePreview: (id: ModuleId, released: boolean) => void;
    onApplyGmConfigPreview: (modules: ModuleReleaseConfig[]) => void;
    onResetGmPreview: () => void;
}

export function DataManagerModal({
    isOpen,
    onClose,
    activePack,
    onApplyContentPack,
    onClearContentPack,
    modules,
    onToggleModulePreview,
    onApplyGmConfigPreview,
    onResetGmPreview,
}: DataManagerModalProps) {
    const [activeTab, setActiveTab] = useState<'pack' | 'gm-config'>('pack');
    const [packText, setPackText] = useState('');
    const [statusMsg, setStatusMsg] = useState<{
        type: 'success' | 'error';
        text: string;
    } | null>(null);

    const packFileInputRef = useRef<HTMLInputElement>(null);
    const gmFileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleLoadPackString = (rawText: string) => {
        try {
            const json = JSON.parse(rawText) as unknown;
            const result = validateContentPackV1(json);
            if (!result.ok) {
                setStatusMsg({ type: 'error', text: result.error });
                return;
            }
            onApplyContentPack(result.pack);
            setStatusMsg({
                type: 'success',
                text: `Pacote "${result.pack.packName}" (v${result.pack.version}) carregado com sucesso.`,
            });
        } catch {
            setStatusMsg({
                type: 'error',
                text: 'JSON inválido ao importar content-pack.v1.json.',
            });
        }
    };

    const handleLoadGmFile = async (file: File) => {
        try {
            const text = await file.text();
            const json = JSON.parse(text) as unknown;
            const result = validateGmConfigJson(json, modules);
            if (!result.ok) {
                setStatusMsg({ type: 'error', text: result.error });
                return;
            }
            onApplyGmConfigPreview(result.modules);
            setStatusMsg({
                type: 'success',
                text: 'Configuração do Mestre aplicada na prévia local deste navegador.',
            });
        } catch {
            setStatusMsg({
                type: 'error',
                text: 'Falha ao ler arquivo gm-config.json.',
            });
        }
    };

    const handleCopyTsConfig = async () => {
        try {
            await navigator.clipboard.writeText(generateGmConfigTsSource(modules));
            setStatusMsg({
                type: 'success',
                text: 'Código TypeScript de src/config/gmReleaseConfig.ts copiado para a área de transferência.',
            });
        } catch {
            setStatusMsg({
                type: 'error',
                text: 'Não foi possível copiar automaticamente. Use o botão Exportar gm-config.json.',
            });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 bg-[#07050a]/80 backdrop-blur-xs"
                onClick={onClose}
            />
            <div className="relative z-10 w-full max-w-3xl max-h-[88vh] flex flex-col rounded-xs bg-[#0E1118] border border-[#7F1D1D] shadow-[0_24px_80px_rgba(5,3,6,0.9)] overflow-hidden">
                {/* Header */}
                <div className="px-5 py-4 bg-[#141824] border-b border-[#232838] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div>
                            <h2 className="font-display text-lg font-bold text-[#ECEAE4]">
                                Painel do Mestre &amp; Configurações
                            </h2>
                            <p className="text-xs text-[#9CA3B4]">
                                Importador de Pacote JSON (content-pack.v1.json) e editor de prévia
                                para gmReleaseConfig.ts
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded text-[#9CA3B4] hover:text-[#ECEAE4]"
                        aria-label="Fechar configurações"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="px-5 pt-3 bg-[#0E1118] border-b border-[#232838] flex gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab('pack');
                            setStatusMsg(null);
                        }}
                        className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors ${
                            activeTab === 'pack'
                                ? 'border-[#DC2626] text-[#ECEAE4]'
                                : 'border-transparent text-[#9CA3B4] hover:text-[#ECEAE4]'
                        }`}
                    >
                        Pacote de Conteúdo (content-pack.v1.json)
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab('gm-config');
                            setStatusMsg(null);
                        }}
                        className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors ${
                            activeTab === 'gm-config'
                                ? 'border-[#DC2626] text-[#ECEAE4]'
                                : 'border-transparent text-[#9CA3B4] hover:text-[#ECEAE4]'
                        }`}
                    >
                        Liberação de Módulos (gmReleaseConfig)
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    {statusMsg && (
                        <div
                            className={`rounded-md px-3.5 py-2.5 text-xs flex items-center gap-2 border ${
                                statusMsg.type === 'success'
                                    ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-200'
                                    : 'bg-[#7F1D1D]/35 border-[#DC2626] text-[#FCA5A5]'
                            }`}
                        >
                            {statusMsg.type === 'success' ? (
                                <Check className="w-4 h-4 shrink-0" />
                            ) : (
                                <AlertTriangle className="w-4 h-4 shrink-0" />
                            )}
                            <span>{statusMsg.text}</span>
                        </div>
                    )}

                    {activeTab === 'pack' && (
                        <div className="space-y-4">
                            <div className="rounded-lg bg-[#141824] border border-[#232838] p-4 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-start gap-2.5">
                                    <PackageOpen className="w-5 h-5 text-[#C69C4D] shrink-0 mt-0.5" />
                                    <div className="text-xs">
                                        <div className="font-semibold text-[#ECEAE4]">
                                            {activePack
                                                ? `Pacote ativo: ${activePack.packName} (v${activePack.version})`
                                                : 'Nenhum pacote complementar carregado'}
                                        </div>
                                        <div className="text-[#9CA3B4] mt-0.5">
                                            Permite carregar as 43 Respirações, origens 3–12,
                                            especializações e arsenal completo sem alterar o código.
                                        </div>
                                    </div>
                                </div>
                                {activePack && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onClearContentPack();
                                            setStatusMsg({
                                                type: 'success',
                                                text: 'Pacote complementar removido. Retornado ao catálogo base.',
                                            });
                                        }}
                                        className="px-3 py-1.5 rounded text-xs bg-[#7F1D1D]/35 border border-[#B91C1C] text-[#FCA5A5]"
                                    >
                                        Limpar Pacote
                                    </button>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <input
                                    ref={packFileInputRef}
                                    type="file"
                                    accept=".json,application/json"
                                    className="hidden"
                                    onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            const text = await file.text();
                                            setPackText(text);
                                            handleLoadPackString(text);
                                        }
                                        e.target.value = '';
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => packFileInputRef.current?.click()}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-[#C81E1E] hover:bg-[#DC2626] text-[#ECEAE4]"
                                >
                                    <Upload className="w-3.5 h-3.5" />
                                    Carregar arquivo content-pack.v1.json
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        downloadJsonFile(
                                            'content-pack.v1.template.json',
                                            createSampleContentPackTemplate()
                                        )
                                    }
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-[#141824] hover:bg-[#1B2030] border border-[#232838] text-[#CBD5E1]"
                                >
                                    <Download className="w-3.5 h-3.5 text-[#C69C4D]" />
                                    Baixar Modelo content-pack.v1.json
                                </button>
                            </div>

                            <div>
                                <label className="text-xs text-[#9CA3B4] block mb-1.5">
                                    Ou cole o JSON do pacote diretamente abaixo:
                                </label>
                                <textarea
                                    rows={7}
                                    value={packText}
                                    onChange={(e) => setPackText(e.target.value)}
                                    placeholder='{ "schema": "content-pack.v1", "packName": "...", "version": "1.0.0", "breathings": [...] }'
                                    className="w-full p-3 rounded bg-chapter-black border border-[#232838] focus:border-[#B91C1C] focus:outline-none font-mono text-[11px] text-[#ECEAE4]"
                                />
                                <button
                                    type="button"
                                    disabled={!packText.trim()}
                                    onClick={() => handleLoadPackString(packText)}
                                    className="mt-2 px-4 py-2 rounded text-xs font-semibold bg-[#141824] hover:bg-[#1B2030] border border-[#7F1D1D] text-[#ECEAE4] disabled:opacity-40"
                                >
                                    Validar e Aplicar JSON Colado
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'gm-config' && (
                        <div className="space-y-4">
                            <div className="rounded-lg bg-[#7F1D1D]/20 border border-[#B91C1C]/70 p-3.5 flex items-start gap-2.5 text-xs text-[#ECEAE4]">
                                <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                                <div>
                                    <strong>Aviso de Prévia Local:</strong> Alterar os interruptores
                                    abaixo modifica apenas a visualização local neste navegador.
                                    Para publicar liberações definitivas aos jogadores, atualize o
                                    arquivo estático{' '}
                                    <code className="bg-chapter-black px-1 py-0.5 rounded">
                                        src/config/gmReleaseConfig.ts
                                    </code>{' '}
                                    no deploy.
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        downloadJsonFile(
                                            'gm-config.json',
                                            exportGmConfigJson(modules)
                                        )
                                    }
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-[#141824] hover:bg-[#1B2030] border border-[#232838] text-[#ECEAE4]"
                                >
                                    <FileJson className="w-3.5 h-3.5 text-[#C69C4D]" />
                                    Exportar gm-config.json
                                </button>

                                <input
                                    ref={gmFileInputRef}
                                    type="file"
                                    accept=".json,application/json"
                                    className="hidden"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) void handleLoadGmFile(file);
                                        e.target.value = '';
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => gmFileInputRef.current?.click()}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-[#141824] hover:bg-[#1B2030] border border-[#232838] text-[#CBD5E1]"
                                >
                                    <Upload className="w-3.5 h-3.5" />
                                    Importar gm-config.json
                                </button>

                                <button
                                    type="button"
                                    onClick={handleCopyTsConfig}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-[#141824] hover:bg-[#1B2030] border border-[#232838] text-[#C69C4D]"
                                >
                                    <Copy className="w-3.5 h-3.5" />
                                    Copiar gmReleaseConfig.ts
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        onResetGmPreview();
                                        setStatusMsg({
                                            type: 'success',
                                            text: 'Prévia restaurada para o padrão de src/config/gmReleaseConfig.ts.',
                                        });
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-chapter-black border border-[#232838] text-[#9CA3B4] hover:text-[#ECEAE4]"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    Restaurar Padrão
                                </button>
                            </div>

                            <div className="divide-y divide-[#232838] rounded-lg border border-[#232838] bg-chapter-black/70">
                                {modules.map((mod) => (
                                    <div
                                        key={mod.id}
                                        className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="min-w-0">
                                                <div className="text-xs font-medium text-[#ECEAE4] truncate">
                                                    {mod.title}
                                                </div>
                                                <div className="text-[10px] font-mono text-[#9CA3B4]">
                                                    {mod.id} · {mod.phase}
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                onToggleModulePreview(mod.id, !mod.released)
                                            }
                                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono border shrink-0 transition-colors ${
                                                mod.released
                                                    ? 'bg-emerald-950/50 border-emerald-700/70 text-emerald-300'
                                                    : 'bg-[#7F1D1D]/35 border-[#B91C1C] text-[#FCA5A5]'
                                            }`}
                                        >
                                            {mod.released ? (
                                                <>
                                                    <Unlock className="w-3 h-3" />
                                                    LIBERADO
                                                </>
                                            ) : (
                                                <>
                                                    <Lock className="w-3 h-3" />
                                                    SELADO
                                                </>
                                            )}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
