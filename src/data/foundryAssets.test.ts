import { describe, expect, it } from 'vitest';
import { loadLocalSealedTerms } from '../test-utils/sealedTerms';
import {
    assetsByGroup,
    FOUNDRY_ASSET_GROUPS,
    FOUNDRY_ASSETS,
    getAsset,
    type FoundryAssetGroup,
} from './foundryAssets';

const ID_PATTERN: Record<FoundryAssetGroup, RegExp> = {
    mapa: /^mapa-\d{2}$/,
    capa: /^capa-\d{2}$/,
    sessoes: /^ses-\d{2}$/,
    locais: /^loc-\d{3}$/,
};

const MAX_SIDE: Record<FoundryAssetGroup, number> = {
    mapa: 2400,
    capa: 1920,
    sessoes: 1920,
    locais: 1600,
};

const CJK_IDEOGRAPH = /[一-鿿]/;

function sealedTerms(): readonly string[] {
    return loadLocalSealedTerms();
}

describe('manifesto de imagens do Foundry', () => {
    it('tem imagens publicadas e ids únicos', () => {
        const ids = FOUNDRY_ASSETS.map((asset) => asset.id);
        expect(ids.length).toBeGreaterThan(0);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it('cada id segue o padrão neutro do seu grupo', () => {
        for (const asset of FOUNDRY_ASSETS) {
            expect(FOUNDRY_ASSET_GROUPS, asset.id).toContain(asset.group);
            expect(asset.id).toMatch(ID_PATTERN[asset.group]);
        }
    });

    it('src e thumb começam com /foundry/ e usam só o id, nunca o nome do arquivo original', () => {
        for (const asset of FOUNDRY_ASSETS) {
            expect(asset.src.startsWith('/foundry/'), asset.id).toBe(true);
            expect(asset.thumb.startsWith('/foundry/'), asset.id).toBe(true);
            expect(asset.src).toBe(`/foundry/${asset.group}/${asset.id}.webp`);
            expect(asset.thumb).toBe(`/foundry/${asset.group}/thumb/${asset.id}.webp`);
            // Só minúsculas ASCII, dígitos, hífen e barra: espaço, acento ou maiúscula indicaria nome original.
            expect(asset.src).toMatch(/^\/foundry\/[a-z]+\/[a-z]+-\d{2,3}\.webp$/);
            expect(asset.thumb).toMatch(/^\/foundry\/[a-z]+\/thumb\/[a-z]+-\d{2,3}\.webp$/);
        }
    });

    it('nenhum label tem ideograma CJK (U+4E00 a U+9FFF)', () => {
        for (const asset of FOUNDRY_ASSETS) {
            expect(asset.label, asset.id).not.toMatch(CJK_IDEOGRAPH);
        }
    });

    it('labels são curtos e sem código de produção nem extensão de arquivo', () => {
        for (const asset of FOUNDRY_ASSETS) {
            expect(asset.label.trim().length, asset.id).toBeGreaterThan(0);
            expect(asset.label.length, asset.id).toBeLessThanOrEqual(80);
            expect(asset.label, asset.id).not.toMatch(
                /[A-Z]{2,}-\d|HIVE|Prompt|\.(png|webp|jpe?g)\b/i
            );
        }
    });

    it('nenhum label contém termo selado do auditor anti-spoiler', () => {
        const terms = sealedTerms();
        for (const asset of FOUNDRY_ASSETS) {
            for (const term of terms) {
                expect(asset.label.toLowerCase(), asset.id).not.toContain(term.toLowerCase());
            }
        }
    });

    it('dimensões são positivas e respeitam o teto do grupo', () => {
        for (const asset of FOUNDRY_ASSETS) {
            expect(asset.width, asset.id).toBeGreaterThan(0);
            expect(asset.height, asset.id).toBeGreaterThan(0);
            expect(Math.max(asset.width, asset.height), asset.id).toBeLessThanOrEqual(
                MAX_SIDE[asset.group]
            );
        }
    });
});

describe('helpers do manifesto', () => {
    it('assetsByGroup devolve só o grupo pedido e, somados, cobrem o manifesto inteiro', () => {
        let total = 0;
        for (const group of FOUNDRY_ASSET_GROUPS) {
            const assets = assetsByGroup(group);
            expect(
                assets.every((asset) => asset.group === group),
                group
            ).toBe(true);
            total += assets.length;
        }
        expect(total).toBe(FOUNDRY_ASSETS.length);
    });

    it('getAsset acha pelo id e devolve undefined para id desconhecido', () => {
        const first = FOUNDRY_ASSETS[0];
        expect(getAsset(first.id)).toBe(first);
        expect(getAsset('loc-999')).toBeUndefined();
        expect(getAsset('')).toBeUndefined();
    });
});
