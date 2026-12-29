// Draws the app icons from HTML and saves them as PNG in assets/. Original artwork: the letter N in
// Shrikhand (SIL OFL, Google Fonts) on the app's gold with its sunburst.
// It needs a Chromium and Playwright that are already on this Mac (nothing is installed here):
//   node scripts/gen-icon.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire('/Users/tejas/Desktop/projects/switchboard/');
const { chromium } = require('playwright');
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');

const page = (bg, rays, scale, fg, shadow) => `<!doctype html><link href="https://fonts.googleapis.com/css2?family=Shrikhand&display=swap" rel="stylesheet">
<body style="margin:0;width:1024px;height:1024px;overflow:hidden;background:${bg};display:grid;place-items:center">
<div style="position:absolute;inset:-300px;background:repeating-conic-gradient(from 4deg,#0000 0 9deg,${rays} 9deg 18deg)"></div>
<div style="position:relative;font:400 ${Math.round(820 * scale)}px/1 Shrikhand;color:${fg};text-shadow:${shadow};rotate:-7deg;margin-top:${Math.round(-40 * scale)}px">N</div>`;

const b = await chromium.launch({ executablePath: '/Applications/Chromium.app/Contents/MacOS/Chromium', headless: true });
const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
const shot = async (name, html, omitBackground = false) => {
  await p.setContent(html, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(out, name), omitBackground });
};
const hard = (c, d) => `${d}px ${d}px 0 ${c}`;
await shot('icon.png', page('#ffb81c', '#0000001c', 1, '#120d18', hard('#ff2d78', 26)));
// Android adaptive icon: the letter alone, inside the middle two thirds; the gold comes from app.json.
await shot('android-icon-foreground.png', page('transparent', 'transparent', 0.6, '#120d18', hard('#ff2d78', 16)), true);
await shot('android-icon-monochrome.png', page('transparent', 'transparent', 0.6, '#000000', 'none'), true);
await b.close();
