import { existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, extname, isAbsolute, join, resolve } from 'node:path';

/** Resolves a user-given path (absolute, relative to cwd, or starting with ~). */
export function resolvePath(input: string): string {
  const expanded = input.startsWith('~') ? join(homedir(), input.slice(1)) : input;
  return isAbsolute(expanded) ? expanded : resolve(process.cwd(), expanded);
}

export async function assertFile(path: string): Promise<void> {
  const info = await stat(path).catch(() => null);
  if (!info?.isFile()) throw new Error(`File not found: ${path}`);
}

/**
 * Output path next to the input, e.g. photo.jpg -> photo-ssc-cgl-signature.jpg.
 * Never returns the input path and never overwrites an existing file.
 */
export function outputPath(input: string, suffix: string, ext: string, requested?: string): string {
  if (requested) {
    const out = resolvePath(requested);
    if (out === input) throw new Error('Output path must be different from the input file.');
    return out;
  }
  const base = join(dirname(input), `${basename(input, extname(input))}-${suffix}`);
  let candidate = `${base}${ext}`;
  for (let n = 2; existsSync(candidate); n++) candidate = `${base}-${n}${ext}`;
  return candidate;
}

export const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;
