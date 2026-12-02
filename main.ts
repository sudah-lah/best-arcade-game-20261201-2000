// VOIDBLOOM — make.fun entry program (program/v1).
//
// Copies the playable game (game/) and its screenshots (screenshots/) from
// this repository into the grader's output directory and writes the dossier
// (dossier.json) with the kit's library, vendor/makefun-game.ts.
//
// Run locally as:  MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader /output is used instead and the run must be byte-identical
// when repeated, so this program is fully deterministic: it copies files in
// sorted order and writes no timestamps anywhere.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)));
const OUTPUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message) {
  console.error(`VOIDBLOOM main.ts: ${message}`);
  process.exit(1);
}

function listFilesSorted(dir) {
  const found = [];
  const walk = (current) => {
    for (const name of readdirSync(current).sort()) {
      const path = join(current, name);
      const info = statSync(path);
      if (info.isDirectory()) walk(path);
      else if (info.isFile()) found.push(path);
      else fail(`refusing non-regular entry in repository: ${path}`);
    }
  };
  walk(dir);
  return found;
}

function main() {
  const gameDir = join(REPO_ROOT, 'game');
  const shotsDir = join(REPO_ROOT, 'screenshots');
  if (!existsSync(gameDir) || !statSync(gameDir).isDirectory()) {
    fail('game/ is missing from the repository');
  }
  if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) {
    fail('screenshots/ is missing from the repository');
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });

  // Copy the whole game directory, then the screenshots, preserving names.
  cpSync(gameDir, join(OUTPUT_DIR, 'game'), { recursive: true });
  cpSync(shotsDir, join(OUTPUT_DIR, 'screenshots'), { recursive: true });

  // The dossier is built from what was just copied, so it always describes
  // exactly the files handed in.
  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);

  const gameFiles = listFilesSorted(join(OUTPUT_DIR, 'game'));
  const shotFiles = listFilesSorted(join(OUTPUT_DIR, 'screenshots'));
  console.log(`VOIDBLOOM: handed in ${gameFiles.length} game files, ${shotFiles.length} screenshots, dossier.json (${dossier.length} bytes) -> ${OUTPUT_DIR}`);
}

main();
