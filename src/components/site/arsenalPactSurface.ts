import { Color, Mesh, MeshStandardMaterial, type Object3D } from 'three';
import { pactSegmentOf, type PactMarks, type PactSegment } from './arsenalPact';

/** Recolore o metal e as ondas da malha original, acompanhando cada junta. */
export function createPactSurface(root: Object3D) {
    const meshes: Mesh[] = [];
    const segments = new Map<Object3D, PactSegment>();
    const copies = new Map<
        MeshStandardMaterial,
        Map<PactSegment | undefined, MeshStandardMaterial>
    >();
    const originals = new Map<Mesh, Mesh['material']>();
    const blood = new Color('#c82648');
    const darkSteel = new Color('#421a24');

    function materialFor(original: MeshStandardMaterial, segment: PactSegment | undefined) {
        let group = copies.get(original);
        if (!group) copies.set(original, (group = new Map()));
        let copy = group.get(segment);
        if (!copy) {
            copy = original.clone();
            group.set(segment, copy);
        }
        return copy;
    }

    root.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        meshes.push(object);
        const segment = pactSegmentOf(object.name);
        if (segment) segments.set(object, segment);
        const original = object.material;
        if (!(original instanceof MeshStandardMaterial)) return;
        originals.set(object, original);
        object.material = materialFor(original, segment);
    });

    return {
        meshes,
        segments,
        paint(marks: PactMarks, pulse: number, binding: number, freshAmount = 1) {
            const latest = marks?.at(-1);
            for (const [original, materials] of copies) {
                const inlay = original.name.includes('ondas negras');
                for (const [segment, material] of materials) {
                    const marked = segment !== undefined && marks?.includes(segment);
                    material.color.copy(original.color);
                    material.emissive.copy(original.emissive);
                    material.emissiveIntensity = original.emissiveIntensity;
                    material.color.multiplyScalar(1 - 0.57 * binding);
                    if (!marked) continue;
                    const amount = segment === latest ? freshAmount : 1;
                    material.color.lerp(inlay ? blood : darkSteel, amount * (inlay ? 0.87 : 0.3));
                    material.emissive.copy(blood);
                    material.emissiveIntensity =
                        amount * (inlay ? 0.48 + pulse * 0.75 : pulse * 0.06);
                }
            }
        },
        dispose() {
            for (const [mesh, material] of originals) mesh.material = material;
            for (const group of copies.values())
                for (const material of group.values()) material.dispose();
        },
    };
}
