import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const project = dirname(fileURLToPath(import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
};

try {
  for (const directory of ['game', 'screenshots']) {
    const source = join(project, directory);
    const withinSource = relative(source, destination);
    if (withinSource === '' || (!withinSource.startsWith(`..${sep}`) && withinSource !== '..' && !withinSource.startsWith(sep))) {
      throw new Error('The output directory must be outside the game and screenshot source directories.');
    }
    if (!existsSync(source)) throw new Error(`Missing ${directory}/. Capture the four browser scenes before packaging.`);
  }
  if (destination === project) throw new Error('Choose an output directory separate from the project root.');
  mkdirSync(destination, { recursive: true });
  cpSync(join(project, 'game'), join(destination, 'game'), { recursive: true });
  cpSync(join(project, 'screenshots'), join(destination, 'screenshots'), { recursive: true });
  const dossier = buildDossier(destination, caps);
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log(`EMBERGLADE packaged in ${destination}; dossier.json is ${dossier.byteLength} bytes.`);
} catch (error) {
  console.error(`EMBERGLADE packaging failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
