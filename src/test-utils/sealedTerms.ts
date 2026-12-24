interface NodeProcessLike {
    env?: Record<string, string | undefined>;
    cwd?: () => string;
    getBuiltinModule?: (id: string) => unknown;
}
interface NodeFsLike {
    existsSync: (p: string) => boolean;
    readFileSync: (p: string, enc: string) => string;
}
interface NodePathLike {
    resolve: (...parts: string[]) => string;
}

/**
 * Carrega a lista local de termos selados (fora do Git, em docs/.sealed-terms.local.json
 * ou via env SOE_SEALED_TERMS) para manter o gate anti-spoiler ativo nos testes locais
 * sem expor nenhum termo secreto no repositório público do GitHub.
 */
export function loadLocalSealedTerms(): readonly string[] {
    const proc = (
        globalThis as {
            process?: NodeProcessLike;
        }
    ).process;
    const fromEnv = proc?.env?.SOE_SEALED_TERMS;
    if (fromEnv && fromEnv.trim().length > 0) {
        return fromEnv
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
    }
    try {
        const fs = proc?.getBuiltinModule?.('node:fs') as NodeFsLike | undefined;
        const path = proc?.getBuiltinModule?.('node:path') as NodePathLike | undefined;
        if (!fs || !path || !proc?.cwd) return [];
        const localFile = path.resolve(proc.cwd(), 'docs', '.sealed-terms.local.json');
        if (!fs.existsSync(localFile)) return [];
        const parsed = JSON.parse(fs.readFileSync(localFile, 'utf8')) as {
            terms?: unknown;
        };
        if (!Array.isArray(parsed.terms)) return [];
        return parsed.terms.filter(
            (t): t is string => typeof t === 'string' && t.trim().length > 0
        );
    } catch {
        return [];
    }
}
