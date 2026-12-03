import { chmodSync, copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

process.umask(0o022);

const root = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function ensureDir(path) {
  mkdirSync(path, { recursive: true, mode: 0o755 });
}

function copyTree(source, target) {
  ensureDir(target);
  const entries = readdirSync(source, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const from = join(source, entry.name);
    const to = join(target, entry.name);
    if (entry.isDirectory()) {
      copyTree(from, to);
    } else if (entry.isFile()) {
      ensureDir(dirname(to));
      copyFileSync(from, to);
      chmodSync(to, 0o644);
    }
  }
}

const screenshotNames = readdirSync(join(root, 'screenshots')).filter((name) => /\.(png|jpe?g)$/i.test(name)).sort();
if (screenshotNames.length < 3 || screenshotNames.length > 4) throw new Error('screenshots must hold 3 or 4 PNG or JPEG files');

ensureDir(outputDir);
copyTree(join(root, 'game'), join(outputDir, 'game'));
copyTree(join(root, 'screenshots'), join(outputDir, 'screenshots'));

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
});
const dossierPath = join(outputDir, 'dossier.json');
writeFileSync(dossierPath, dossier);
chmodSync(dossierPath, 0o644);

if (!statSync(dossierPath).isFile()) throw new Error('dossier.json was not written');
