// HomeLedger v2 — hand-in program. Node 22, standard library only.
//
// The site is static files under app/ (one HTML shell, one stylesheet, and
// five small modules). This program stages app/ plus the screenshots into
// the output directory, asks the vendored make.fun library to write the
// dossier the judge reads, and refuses to finish unless its own checks
// pass: screenshots present and under the size cap, dossier built from
// exactly those staged files, output inside the entry/byte caps.
//
// It must run twice with byte-identical output. Run it outside the grader
// with MAKEFUN_OUTPUT_DIR standing in for /output. The screenshots in
// screenshots/ are real renders of the site (dashboard, transactions,
// budget, phone dashboard), taken at 1280x800 and 390x844.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdir, cp, readdir, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const DOSSIER = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const CAPS = { entries: 1000, bytes: 64 * 1024 * 1024 };

async function tally(dir) {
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

async function checkScreenshots(dir) {
  const names = (await readdir(dir)).filter((n) => !n.startsWith('.')).sort();
  if (names.length < 3 || names.length > 4) {
    throw new Error(`screenshots: want 3 or 4 images, saw ${names.length}`);
  }
  for (const n of names) {
    const s = await stat(join(dir, n));
    if (s.size > DOSSIER.screenshots.max_bytes) {
      throw new Error(`screenshots: ${n} is ${s.size} bytes, over the 256 KiB cap`);
    }
  }
  return names;
}

async function main() {
  const root = dirname(fileURLToPath(import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const appDir = join(root, 'app');
  const shotsDir = join(root, 'screenshots');

  if (!existsSync(join(appDir, 'index.html'))) throw new Error('app/index.html is missing');
  if (!existsSync(shotsDir)) throw new Error('screenshots/ is missing');

  await mkdir(outDir, { recursive: true });
  await cp(appDir, join(outDir, 'app'), { recursive: true });
  await mkdir(join(outDir, 'screenshots'), { recursive: true });
  await cp(shotsDir, join(outDir, 'screenshots'), { recursive: true });

  const shots = await checkScreenshots(join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, DOSSIER);
  await writeFile(join(outDir, 'dossier.json'), dossier);

  const total = await tally(outDir);
  if (total.entries > CAPS.entries) throw new Error(`/output holds ${total.entries} entries, over the ${CAPS.entries} cap`);
  if (total.bytes > CAPS.bytes) throw new Error(`/output holds ${total.bytes} bytes, over the 64 MiB cap`);

  console.log(`homeledger-v2: ${shots.length} screenshots — ${shots.join(', ')}`);
  console.log(`homeledger-v2: dossier ${Buffer.byteLength(dossier)} B · ${total.entries} entries · ${total.bytes} B total`);
}

await main();
