// Moonshift Harvest — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into the output directory
// and writes /output/dossier.json with the vendored make.fun library, so the
// gate can check the entry and the judge can read it.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program runs twice and both runs must write the same bytes: everything
// it does is a plain copy plus the library's own deterministic dossier build,
// so the two runs agree byte for byte.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: at most 4 screenshots of 256 KiB each,
// game/ at most 993 entries and 48 MiB, every game path at most 1000 bytes,
// and the dossier text at most 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Count the files under a directory, for the run summary printed below. */
function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) total += countFiles(path);
    else if (entry.isFile()) total += 1;
  }
  return total;
}

mkdirSync(out, { recursive: true });

// Pre-flight: fail fast with a plain message when the game page or the
// screenshots are missing, instead of letting the dossier builder report it.
const indexHtml = join(here, 'game', 'index.html');
if (!existsSync(indexHtml)) {
  console.error('main.ts: game/index.html is missing — the game has no page to open.');
  process.exitCode = 1;
}
const shotDir = join(here, 'screenshots');
if (!existsSync(shotDir) || readdirSync(shotDir).filter((name) => !name.startsWith('.')).length === 0) {
  console.error('main.ts: screenshots/ holds no image — take the screenshots first.');
  process.exitCode = 1;
}
if (process.exitCode === 1) process.exit(1);

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
} catch (err) {
  if (err instanceof DossierError) {
    // The library stops at the first refusal; print its words and fail the run.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

if (process.exitCode !== 1) {
  const gameFiles = countFiles(join(out, 'game'));
  const shotFiles = readdirSync(join(out, 'screenshots')).filter((name) => !name.startsWith('.'));
  const dossierBytes = statSync(join(out, 'dossier.json')).size;
  console.log(`main.ts: wrote ${gameFiles} game files and ${shotFiles.length} screenshots (${shotFiles.join(', ')})`);
  console.log(`main.ts: dossier.json is ${dossierBytes} bytes`);
}
