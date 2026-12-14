// BAITLADDER: APEX CHAIN — hand-in program.
// Copies game/ and screenshots/ into the output directory and writes dossier.json
// with the kit library, byte for byte as the gate rebuilds it.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync, chmodSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = import.meta.dirname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outDir, { recursive: true });

for (const part of ['game', 'screenshots']) {
  const src = join(repoDir, part);
  const dst = join(outDir, part);
  if (existsSync(dst)) rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true });
  // Grader copies may carry read-only modes; make our copies writable before any rewrite.
  try { chmodSync(dst, 0o755); } catch { /* best effort */ }
}

const dossier = buildDossier(repoDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('BAITLADDER dossier written: ' + dossier.length + ' bytes to ' + outDir);
