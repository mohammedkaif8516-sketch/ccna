import fs from 'node:fs';
import path from 'node:path';
import chokidar from 'chokidar';

const SIM_DIR = 'components/simulator';
const APP_FILE = 'components/ccna-study-app.tsx';
const IMPORT_MARKER = '// @auto-lazy-imports';
const VIEWS_MARKER = '// @auto-lab-views';

const LAZY_RE = /^const\s+(\w+)\s*=\s*lazy\(.*\);?$/;
const ENTRY_RE = /^["']?([^"':]+)["']?\s*:\s*(\w+),?$/;

function register(file) {
  if (!/Visual.*\.tsx$/.test(path.basename(file))) return;

  const src = fs.readFileSync(file, 'utf8');
  const lines = src.split('\n');
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  if (lines.length < 2) return;

  const lazyLine = lines[lines.length - 2].trim();
  const entryLine = lines[lines.length - 1].trim();
  const lazyMatch = lazyLine.match(LAZY_RE);
  const entryMatch = entryLine.match(ENTRY_RE);
  if (!lazyMatch || !entryMatch) return; // not pasted yet, wait for next change

  const [, name] = lazyMatch;
  const [, slug] = entryMatch;

  let app = fs.readFileSync(APP_FILE, 'utf8');
  if (!app.includes(IMPORT_MARKER) || !app.includes(VIEWS_MARKER)) {
    console.error(`❌ Markers missing in ${APP_FILE}`);
    return;
  }

  if (!new RegExp(`const\\s+${name}\\s*=\\s*lazy`).test(app)) {
    app = app.replace(IMPORT_MARKER, `${lazyLine.replace(/;?$/, ';')}\n${IMPORT_MARKER}`);
  }
  if (!app.includes(`: ${name},`)) {
    app = app.replace(VIEWS_MARKER, `"${slug}": ${name},\n  ${VIEWS_MARKER}`);
  }
  fs.writeFileSync(APP_FILE, app);

  // strip the two registration lines from the component file
  fs.writeFileSync(file, lines.slice(0, -2).join('\n') + '\n');
  console.log(`✅ Registered ${name} → "${slug}"`);
}

chokidar
  .watch(SIM_DIR, { ignoreInitial: true, awaitWriteFinish: { stabilityThreshold: 400 } })
  .on('add', register)
  .on('change', register);

console.log(`👀 Watching ${SIM_DIR} for *Visual*.tsx files...`);