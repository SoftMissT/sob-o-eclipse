import type { ModuleId, ModuleReleaseConfig } from '../../types/system';
import { isListedModule } from '../Sidebar';
import { ChapterFrame } from './ChapterFrame';
import { ChapterAction, MediaSlot, RedactedFile, SealedRecordList } from './DossierParts';
import { pickModules, SECTION_RECORDS } from './sections';

// Texto público já existente no portal (guia da campanha). Lore nova não entra aqui.
const DOSSIER_FILES = [
    {
        title: 'Prepare seu Exterminador',
        body: 'Combine com o mestre a origem e o conceito do personagem. Origens, respirações e equipamento estão descritos no Sistema.',
        action: null,
    },
    {
        title: 'Consulte as regras',
        body: 'Resolução de ações, manobras de combate e progressão estão nos capítulos de referência.',
        action: { href: '#/sistema', label: 'Abrir o Sistema' },
    },
    {
        title: 'Combine a sessão',
        body: 'Confirme com o mestre o horário, a plataforma e os limites de conteúdo antes de cada encontro.',
        action: null,
    },
] as const;

const CENSORED_LINES = [[92], [38, 44], [71], [24, 30, 28], [56]] as const;

interface DossieSectionProps {
    modules: readonly ModuleReleaseConfig[];
    onOpenChapter: (id: ModuleId) => void;
}

export function DossieSection({ modules, onOpenChapter }: DossieSectionProps) {
    // Registro não anunciado some enquanto selado e volta quando o Mestre libera.
    const records = pickModules(modules, SECTION_RECORDS.dossie ?? []).filter(isListedModule);

    return (
        <ChapterFrame
            id="dossie"
            lede="Do personagem à preparação para a sessão."
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-7 space-y-10">
                    <p className="site-pull">
                        A caça aos onis atravessa as ruas da Coreia do Sul contemporânea.
                    </p>
                    <ol className="dossier-files">
                        {DOSSIER_FILES.map((file, index) => (
                            <li
                                key={file.title}
                                className="dossier-file"
                            >
                                <span className="dossier-file-tag">
                                    Ficha {String(index + 1).padStart(2, '0')}
                                </span>
                                <h3 className="dossier-file-title">{file.title}</h3>
                                <p className="dossier-file-body">{file.body}</p>
                                {file.action && (
                                    <ChapterAction href={file.action.href}>
                                        {file.action.label}
                                    </ChapterAction>
                                )}
                            </li>
                        ))}
                    </ol>
                </div>
                <div className="lg:col-span-5 space-y-8">
                    <MediaSlot
                        ratio="4 / 5"
                        caption="Capa · Retorno Sombrio"
                        src="foundry/capa/capa-01.webp"
                        alt="Capa oficial da campanha Retorno Sombrio"
                    />
                    <RedactedFile
                        title="Arquivo censurado"
                        lines={CENSORED_LINES}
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
