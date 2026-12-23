#!/usr/bin/env node
/**
 * anti-spoiler-check.mjs · SOB O ECLIPSE
 *
 * Substitui o antigo auditor em Rust para validar zero vazamento de termos selados
 * em src/, public/ e dist/assets/ sem armazenar nenhum termo secreto no GitHub público.
 *
 * Fonte dos termos:
 *   1. Variável de ambiente SOE_SEALED_TERMS (separada por vírgula), ou
 *   2. Arquivo local ignorado pelo Git: docs/.sealed-terms.local.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEXT_EXT = /\.(ts|tsx|js|mjs|cjs|json|css|html|svg|md|txt)$/i;

function loadTerms() {
    if (process.env.SOE_SEALED_TERMS?.trim()) {
        return process.env.SOE_SEALED_TERMS.split(',')
            .map((s) => s.trim())
            .filter(Boolean);
    }
    const localPath = path.join(ROOT, 'docs', '.sealed-terms.local.json');
    if (!fs.existsSync(localPath)) return [];
    const data = JSON.parse(fs.readFileSync(localPath, 'utf8'));
    return Array.isArray(data.terms)
        ? data.terms.filter((t) => typeof t === 'string' && t.trim())
        : [];
}

function walkFiles(dir) {
    if (!fs.existsSync(dir)) return [];
    const results = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            results.push(...walkFiles(full));
        } else if (entry.isFile() && entry.name !== 'codemap.md' && TEXT_EXT.test(entry.name)) {
            results.push(full);
        }
    }
    return results;
}

const errors = [];

// 1. Structural check: src/ must never import from docs/
const srcFiles = walkFiles(path.join(ROOT, 'src'));
for (const file of srcFiles) {
    const content = fs.readFileSync(file, 'utf8');
    if (/(?:from|import)\s+['"][^'"]*(?:\/docs\/|^docs\/)/i.test(content)) {
        errors.push(`Import proibido de docs/ em ${path.relative(ROOT, file)}`);
    }
}

// 2. Sealed-terms check across src/, public/, and dist/assets/
const terms = loadTerms();
if (terms.length === 0) {
    console.log(
        '[audit:spoiler] Aviso: docs/.sealed-terms.local.json ausente (modo CI público). Somente checks estruturais executados.'
    );
} else {
    const scanRoots = [
        path.join(ROOT, 'src'),
        path.join(ROOT, 'public'),
        path.join(ROOT, 'dist', 'assets'),
    ];
    const files = [path.join(ROOT, 'index.html'), ...scanRoots.flatMap(walkFiles)].filter((f) =>
        fs.existsSync(f)
    );

    for (const file of files) {
        const content = fs.readFileSync(file, 'utf8');
        const lower = content.toLowerCase();
        for (const term of terms) {
            if (lower.includes(term.toLowerCase())) {
                errors.push(`Termo selado detectado em ${path.relative(ROOT, file)}`);
            }
        }
    }
}

if (errors.length > 0) {
    console.error('[audit:spoiler] FAIL:');
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
}

console.log(`[audit:spoiler] PASS (${terms.length} termos locais verificados, zero vazamentos).`);
