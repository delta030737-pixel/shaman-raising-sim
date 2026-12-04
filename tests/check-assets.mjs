// Verifies every file the game references actually exists (scripts, styles, sprites, fonts, icons, offline cache list).
import { existsSync, readFileSync } from 'node:fs';
const missing = [];
const need = (p, from) => { if (!existsSync(p)) missing.push(`${p}  (referenced by ${from})`); };
const html = readFileSync('index.html', 'utf8');
for (const m of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) need(m[1], 'index.html');
const sprites = readFileSync('src/data/sprites.js', 'utf8');
for (const m of sprites.matchAll(/"src": "([^"]+)"/g)) need(m[1], 'src/data/sprites.js');
const fonts = readFileSync('styles/fonts.css', 'utf8');
for (const m of fonts.matchAll(/url\(\.\.\/([^)]+)\)/g)) need(m[1], 'styles/fonts.css');
const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));
manifest.icons.forEach((i) => need(i.src, 'manifest.json'));
if (existsSync('service-worker.js')) {
  const sw = readFileSync('service-worker.js', 'utf8');
  const list = JSON.parse(sw.match(/const ASSETS = (\[.*\]);/)[1]);
  list.filter((p) => p !== './').forEach((p) => need(p.replace(/^\.\//, ''), 'service-worker.js'));
} else missing.push('service-worker.js (run node tools/build-sw.mjs)');
if (missing.length) { console.error('Missing files:\n  ' + missing.join('\n  ')); process.exit(1); }
console.log('All referenced files exist.');
