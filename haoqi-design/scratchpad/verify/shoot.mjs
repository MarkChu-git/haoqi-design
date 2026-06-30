// Verify harness — Playwright screenshot capture with REAL GPU (angle=metal).
// Usage: node shoot.mjs <baseUrl> <label> [waitMs] [theme]
//   node shoot.mjs https://haoqi.design live 9000
//   node shoot.mjs http://localhost:3000 local 9000
// Output: shots/<label>/<route>.png  (full-page + per-section)
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const baseUrl = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || 'local';
const waitMs = parseInt(process.argv[4] || '9000', 10);
const theme = process.argv[5] || 'system';

const ROUTES = [
  { name: 'home', path: '/' },
  { name: 'adrive', path: '/adrive' },
  { name: 'reunimos', path: '/reunimos' },
  { name: 'inspire_mono', path: '/inspire_mono' },
  { name: 'wasm_design_utils', path: '/wasm_design_utils' },
  { name: 'shore_icon', path: '/shore_icon' },
  { name: 'teambition', path: '/teambition' },
];

const outDir = path.resolve('shots', label);
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: [
    '--use-angle=metal',
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    '--enable-webgl',
    '--use-gl=angle',
  ],
});
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  colorScheme: theme === 'dark' ? 'dark' : theme === 'light' ? 'light' : 'no-preference',
});
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log(`  [pageerror] ${e.message}`));

for (const r of ROUTES) {
  try {
    await page.goto(baseUrl + r.path, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(waitMs);
    // dismiss any loader / trigger interactions could go here
    await page.screenshot({ path: path.join(outDir, `${r.name}.png`), fullPage: true });
    // also a viewport-only (above the fold) shot
    await page.screenshot({ path: path.join(outDir, `${r.name}-fold.png`), fullPage: false });
    console.log(`✓ ${label}/${r.name}`);
  } catch (e) {
    console.log(`✗ ${label}/${r.name}: ${e.message}`);
  }
}

await browser.close();
console.log(`done → ${outDir}`);
