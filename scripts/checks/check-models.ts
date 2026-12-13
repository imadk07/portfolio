/**
 * Model budget gate (R5, DESIGN 8): every .glb in public/models/ is at most
 * 200 KB, all of them together at most 1 MB, each uses EXT_meshopt_compression,
 * and none carries cameras or lights. KB and MB are decimal, the stricter reading.
 *
 * Run: `npm run check:models` (optionally pass another directory).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export interface GltfJson {
  extensionsUsed?: string[];
  cameras?: unknown[];
  nodes?: { camera?: number; extensions?: Record<string, unknown> }[];
  extensions?: Record<string, { lights?: unknown[] } | undefined>;
}

export const LIMITS = { perFile: 200_000, total: 1_000_000 } as const;

const GLB_MAGIC = 0x46546c67; // "glTF"
const CHUNK_JSON = 0x4e4f534a; // "JSON"

export function parseGlbJson(bytes: Uint8Array): GltfJson {
  if (bytes.byteLength < 12) throw new Error('not a GLB: shorter than the 12-byte header');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, true) !== GLB_MAGIC) throw new Error('not a GLB: bad magic');
  const version = view.getUint32(4, true);
  if (version !== 2) throw new Error(`not a GLB 2.0 file: version ${version}`);
  const length = view.getUint32(8, true);
  if (length > bytes.byteLength)
    throw new Error(`truncated: header says ${length} bytes, file has ${bytes.byteLength}`);
  if (bytes.byteLength < 20) throw new Error('truncated: no JSON chunk header');
  const jsonLength = view.getUint32(12, true);
  if (view.getUint32(16, true) !== CHUNK_JSON) throw new Error('not a GLB: first chunk is not JSON');
  if (20 + jsonLength > bytes.byteLength) throw new Error('truncated: JSON chunk runs past the end of the file');
  const text = new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength));
  return JSON.parse(text) as GltfJson;
}

const fmt = (n: number): string => n.toLocaleString('en-GB');

export function checkModels(
  files: readonly { name: string; bytes: Uint8Array }[],
  limits: { perFile: number; total: number } = LIMITS,
): string[] {
  if (files.length === 0) return ['No .glb files found.'];
  const errors: string[] = [];
  let total = 0;
  for (const { name, bytes } of files) {
    total += bytes.byteLength;
    if (bytes.byteLength > limits.perFile) {
      errors.push(`${name} is ${fmt(bytes.byteLength)} bytes, over the ${fmt(limits.perFile)} byte limit.`);
    }
    let json: GltfJson;
    try {
      json = parseGlbJson(bytes);
    } catch (error) {
      errors.push(`${name}: ${(error as Error).message}`);
      continue;
    }
    if (!json.extensionsUsed?.includes('EXT_meshopt_compression')) {
      errors.push(`${name} does not use EXT_meshopt_compression.`);
    }
    if ((json.cameras?.length ?? 0) > 0 || json.nodes?.some((n) => n.camera !== undefined)) {
      errors.push(`${name} contains a camera.`);
    }
    const lights = json.extensions?.KHR_lights_punctual?.lights?.length ?? 0;
    if (lights > 0 || json.extensionsUsed?.includes('KHR_lights_punctual')) {
      errors.push(`${name} contains lights.`);
    }
  }
  if (total > limits.total) {
    errors.push(`All models total ${fmt(total)} bytes, over the ${fmt(limits.total)} byte limit.`);
  }
  return errors;
}

function main(dir: string): void {
  let names: string[];
  try {
    names = readdirSync(dir)
      .filter((f) => f.endsWith('.glb'))
      .sort();
  } catch {
    names = [];
  }
  const files = names.map((name) => ({ name, bytes: new Uint8Array(readFileSync(join(dir, name))) }));
  for (const f of files) console.log(`${f.name}: ${fmt(f.bytes.byteLength)} bytes`);
  console.log(`total: ${fmt(files.reduce((a, f) => a + f.bytes.byteLength, 0))} bytes`);
  const errors = checkModels(files);
  if (errors.length) {
    for (const e of errors) console.error(`check-models: ${e}`);
    process.exit(1);
  }
  console.log('check-models: OK');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2] ?? 'public/models');
}
