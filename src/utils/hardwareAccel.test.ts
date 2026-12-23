import { describe, expect, it } from 'vitest';
import { isSoftwareRendererName } from './hardwareAccel';

describe('hardwareAccel', () => {
    it('detects common CPU software rasterizers', () => {
        expect(isSoftwareRendererName('Google SwiftShader')).toBe(true);
        expect(isSoftwareRendererName('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))')).toBe(
            true
        );
        expect(isSoftwareRendererName('llvmpipe (LLVM 15.0.7, 256 bits)')).toBe(true);
        expect(isSoftwareRendererName('Microsoft Basic Render Driver')).toBe(true);
    });

    it('allows real hardware GPUs and empty values', () => {
        expect(isSoftwareRendererName('ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11)')).toBe(
            false
        );
        expect(isSoftwareRendererName('Apple M2 Pro')).toBe(false);
        expect(isSoftwareRendererName(null)).toBe(false);
        expect(isSoftwareRendererName('')).toBe(false);
    });
});
