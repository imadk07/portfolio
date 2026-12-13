// Tests for the model gate.
import { describe, expect, it } from 'vitest';
import { checkModels, parseGlbJson } from './check-models.ts';

const MESHOPT = { asset: { version: '2.0' }, extensionsUsed: ['EXT_meshopt_compression'] };

function glb(json: object, binBytes = 0): Uint8Array {
  const enc = new TextEncoder().encode(JSON.stringify(json));
  const jsonLen = Math.ceil(enc.length / 4) * 4;
  const binLen = Math.ceil(binBytes / 4) * 4;
  const total = 12 + 8 + jsonLen + (binLen ? 8 + binLen : 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  view.setUint32(12, jsonLen, true);
  view.setUint32(16, 0x4e4f534a, true);
  out.fill(0x20, 20, 20 + jsonLen);
  out.set(enc, 20);
  if (binLen) {
    view.setUint32(20 + jsonLen, binLen, true);
    view.setUint32(24 + jsonLen, 0x004e4942, true);
  }
  return out;
}

describe('parseGlbJson', () => {
  it('reads the JSON chunk of a GLB', () => {
    expect(parseGlbJson(glb(MESHOPT))).toMatchObject({ extensionsUsed: ['EXT_meshopt_compression'] });
  });

  it('rejects a file that is not a GLB', () => {
    expect(() => parseGlbJson(new TextEncoder().encode('{"asset":{}}'))).toThrow(/not a GLB/);
  });

  it('rejects a truncated GLB', () => {
    expect(() => parseGlbJson(glb(MESHOPT).slice(0, 30))).toThrow(/truncated/);
  });
});

describe('checkModels (R5)', () => {
  it('passes small meshopt files with no cameras or lights', () => {
    expect(checkModels([{ name: 'a.glb', bytes: glb(MESHOPT, 1000) }])).toEqual([]);
  });

  it('fails a file over 200 KB', () => {
    const errors = checkModels([{ name: 'big.glb', bytes: glb(MESHOPT, 200_100) }]);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/big\.glb.*200/);
  });

  it('fails when all models together are over 1 MB', () => {
    const files = Array.from({ length: 6 }, (_, i) => ({ name: `m${i}.glb`, bytes: glb(MESHOPT, 180_000) }));
    expect(checkModels(files).join('\n')).toMatch(/total.*1,?000/i);
  });

  it('fails a file without EXT_meshopt_compression', () => {
    const errors = checkModels([{ name: 'raw.glb', bytes: glb({ asset: { version: '2.0' } }) }]);
    expect(errors.join('\n')).toMatch(/raw\.glb.*EXT_meshopt_compression/);
  });

  it('fails a file with a camera', () => {
    const json = { ...MESHOPT, cameras: [{ type: 'perspective', perspective: { yfov: 1, znear: 0.1 } }] };
    expect(checkModels([{ name: 'cam.glb', bytes: glb(json) }]).join('\n')).toMatch(/cam\.glb.*camera/);
  });

  it('fails a file with punctual lights', () => {
    const json = {
      ...MESHOPT,
      extensionsUsed: ['EXT_meshopt_compression', 'KHR_lights_punctual'],
      extensions: { KHR_lights_punctual: { lights: [{ type: 'point' }] } },
    };
    expect(checkModels([{ name: 'lit.glb', bytes: glb(json) }]).join('\n')).toMatch(/lit\.glb.*light/);
  });

  it('reports a broken file instead of crashing', () => {
    expect(checkModels([{ name: 'bad.glb', bytes: new Uint8Array([1, 2, 3]) }]).join('\n')).toMatch(/bad\.glb/);
  });

  it('fails when there are no models at all', () => {
    expect(checkModels([])).toEqual(['No .glb files found.']);
  });
});
