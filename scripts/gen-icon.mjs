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
// Store graphics, kept out of the app: Play icon 512 and Play feature graphic 1024 x 500.
const store = join(out, '..', 'docs', 'store');
await p.setViewportSize({ width: 512, height: 512 });
await p.setContent(`<body style="margin:0"><img src="data:image/png;base64,${(await import('node:fs')).readFileSync(join(out, 'icon.png')).toString('base64')}" width="512" height="512">`);
await p.screenshot({ path: join(store, 'play-icon-512.png') });
await p.setViewportSize({ width: 1024, height: 500 });
await p.setContent(`<!doctype html><link href="https://fonts.googleapis.com/css2?family=Shrikhand&family=Anton&display=swap" rel="stylesheet">
<body style="margin:0;width:1024px;height:500px;overflow:hidden;background:#ffb81c;display:grid;place-items:center">
<div style="position:absolute;inset:-400px;background:repeating-conic-gradient(from 4deg,#0000 0 9deg,#0000001c 9deg 18deg)"></div>
<div style="position:relative;text-align:center;rotate:-4deg">
<div style="font:400 190px/1 Shrikhand;color:#120d18;text-shadow:9px 9px 0 #ff2d78">Nautanki</div>
<div style="font:400 44px/1 Anton;letter-spacing:.06em;text-transform:uppercase;color:#120d18;margin-top:26px">One phone. Full drama.</div></div>`, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: join(store, 'play-feature-1024x500.png') });
await b.close();
