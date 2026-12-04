// Optional: bundle the whole game (scripts, styles, sprites, fonts) into one self-contained HTML file
// at dist/raise-kapingkapor.html — handy for sharing as a single file. node tools/build-single.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const b64 = (p) => readFileSync(p).toString('base64');
let html = readFileSync('index.html', 'utf8');
const inlineCss = (p) => readFileSync(p, 'utf8').replace(/url\(\.\.\/(assets\/fonts\/[^)]+\.woff2)\)/g, (m, f) => `url(data:font/woff2;base64,${b64(f)})`);
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, p) => `<style>\n${inlineCss(p)}\n</style>`);
html = html.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?/g, '');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, p) => {
  let js = readFileSync(p, 'utf8');
  if (p.endsWith('sprites.js')) js = js.replace(/"src": "(assets\/sprites\/[^"]+\.webp)"/g, (mm, f) => `"src": "data:image/webp;base64,${b64(f)}"`);
  return `<script>/* ${p} */\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`;
});
html = html.replace('<script>/* src/core/util.js */', '<script>window.SRS_SINGLE_FILE = true;</script>\n<script>/* src/core/util.js */');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/raise-kapingkapor.html', html);
console.log('dist/raise-kapingkapor.html', Math.round(html.length / 1024) + ' KB');
