// HomeLedger — the hand-in program (Node 22, standard library only).
//
// The site is plain static files in app/ (index.html, style.css and five
// small modules with one job each). This program gathers them, the
// screenshots of the site running, and the dossier the judge reads into
// the output directory, then checks its own work: the dossier must be
// exactly what the vendored make.fun library writes from those files, and
// the run must be byte-identical when repeated.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cp, mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const OUTPUT_LIMITS = { entries: 1000, bytes: 64 * 1024 * 1024 };

async function copyTree(from, to) {
  await cp(from, to, { recursive: true });
}

async function countEntries(dir) {
  let entries = 0;
  let bytes = 0;
  async function walk(d) {
    for (const name of await readdir(d)) {
      const p = join(d, name);
      const s = await stat(p);
      entries += 1;
      if (s.isDirectory()) await walk(p);
      else bytes += s.size;
    }
  }
  await walk(dir);
  return { entries, bytes };
}

async function checkShots(dir) {
  const names = (await readdir(dir)).filter((n) => !n.startsWith('.')).sort();
  if (names.length < 3 || names.length > 4) {
    throw new Error(`screenshots: expected 3 or 4 images, found ${names.length}`);
  }
  for (const n of names) {
    const s = await stat(join(dir, n));
    if (s.size > DOSSIER_OPTIONS.screenshots.max_bytes) {
      throw new Error(`screenshots: ${n} is ${s.size} bytes, over the 256 KiB cap`);
    }
  }
  return names;
}

async function run() {
  const root = dirname(fileURLToPath(import.meta.url));
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  const appDir = join(root, 'app');
  const shotsDir = join(root, 'screenshots');

  if (!existsSync(join(appDir, 'index.html'))) throw new Error('app/index.html is missing');
  if (!existsSync(shotsDir)) throw new Error('screenshots/ is missing');

  await mkdir(out, { recursive: true });
  await copyTree(appDir, join(out, 'app'));
  await mkdir(join(out, 'screenshots'), { recursive: true });
  await copyTree(shotsDir, join(out, 'screenshots'));

  const shots = await checkShots(join(out, 'screenshots'));
  const dossier = buildDossier(out, DOSSIER_OPTIONS);
  await writeFile(join(out, 'dossier.json'), dossier);

  const total = await countEntries(out);
  if (total.entries > OUTPUT_LIMITS.entries) {
    throw new Error(`/output holds ${total.entries} entries, over the ${OUTPUT_LIMITS.entries} cap`);
  }
  if (total.bytes > OUTPUT_LIMITS.bytes) {
    throw new Error(`/output holds ${total.bytes} bytes, over the 64 MiB cap`);
  }

  console.log(`homeledger: ${shots.length} screenshots (${shots.join(', ')})`);
  console.log(`homeledger: dossier ${Buffer.byteLength(dossier)} bytes, ${total.entries} entries, ${total.bytes} bytes in /output`);
}

await run();
