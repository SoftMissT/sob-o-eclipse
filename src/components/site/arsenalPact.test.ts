import { MeshStandardMaterial } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { markPactSegment, pactSegmentOf, withinPactTap, type PactSegment } from './arsenalPact';
import { createPactSurface } from './arsenalPactSurface';

// Mesmo acesso ao fs que SiteCursor.test.tsx: o app não tem @types/node.
const nodeProcess = (
    globalThis as {
        process?: {
            getBuiltinModule?: (id: string) => unknown;
        };
    }
).process;
const fs = nodeProcess?.getBuiltinModule?.('node:fs') as
    | {
          readFileSync: (path: URL) => Uint8Array;
      }
    | undefined;
if (!fs) throw new Error('O teste do bastão exige Node com process.getBuiltinModule.');
describe('vínculo do bastão no Arsenal', () => {
    it('marca cada segmento uma vez e permite reiniciar a demonstração', () => {
        expect(markPactSegment(null, 'left')).toBeNull();
        const first = markPactSegment([], 'right');
        expect(markPactSegment(first, 'right')).toBe(first);
        const second = markPactSegment(first, 'left');
        expect(markPactSegment(second, 'center')).toEqual(['right', 'left', 'center']);
        expect(markPactSegment([], 'center')).toEqual(['center']);
    });
    it('distingue um toque de um arrasto a partir de seis pixels', () => {
        const start = {
            x: 30,
            y: 60,
        };
        expect(withinPactTap(start, 36, 60)).toBe(true);
        expect(withinPactTap(start, 34, 63)).toBe(true);
        expect(withinPactTap(start, 35, 65)).toBe(false);
    });
    it('marca só a malha do segmento escolhido, mantém as juntas neutras e restaura o metal', async () => {
        const bytes = Uint8Array.from(
            fs.readFileSync(new URL('../../../assets/armas/3d/bastao-triplo.glb', import.meta.url))
        );
        const model = await new GLTFLoader().parseAsync(bytes.buffer, '');
        const surface = createPactSurface(model.scene);
        const shaft = (segment: PactSegment) =>
            surface.meshes.find(
                (mesh) =>
                    surface.segments.get(mesh) === segment &&
                    mesh.material instanceof MeshStandardMaterial &&
                    mesh.material.name.includes('aço polido')
            );
        try {
            const left = shaft('left')?.material as MeshStandardMaterial;
            const center = shaft('center')?.material as MeshStandardMaterial;
            const right = shaft('right')?.material as MeshStandardMaterial;
            expect(left).toBeInstanceOf(MeshStandardMaterial);
            expect(center).toBeInstanceOf(MeshStandardMaterial);
            expect(right).toBeInstanceOf(MeshStandardMaterial);
            expect(left).not.toBe(center);
            expect(left).not.toBe(right);
            const steel = left.color.clone();
            const leftInlay = surface.meshes.find(
                (mesh) =>
                    surface.segments.get(mesh) === 'left' &&
                    mesh.material instanceof MeshStandardMaterial &&
                    mesh.material.name.includes('ondas negras')
            )?.material as MeshStandardMaterial;
            const joint = surface.meshes.find((mesh) => mesh.name.startsWith('Colar'));
            expect(joint).toBeDefined();
            expect(pactSegmentOf(joint!.name)).toBeUndefined();
            surface.paint(['left'], 0, 0);
            expect(left.color.equals(steel)).toBe(false);
            expect(center.color.equals(steel)).toBe(true);
            expect(right.color.equals(steel)).toBe(true);
            expect(leftInlay.emissiveIntensity).toBeGreaterThan(0);
            surface.paint(['left', 'center', 'right'], 0, 1);
            expect(center.color.equals(steel)).toBe(false);
            expect(right.color.equals(steel)).toBe(false);
            surface.paint(null, 0, 0);
            expect([left, center, right].every((material) => material.color.equals(steel))).toBe(
                true
            );
        } finally {
            surface.dispose();
            for (const mesh of surface.meshes) {
                mesh.geometry.dispose();
                if (mesh.material instanceof MeshStandardMaterial) mesh.material.dispose();
            }
        }
    });
});
