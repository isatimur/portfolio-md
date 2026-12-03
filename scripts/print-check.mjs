// Prove the print layout: render every example in every theme on every paper,
// print each to PDF in Chromium, and require one PDF page per deck page, with text that fits
// at a readable size. The contact sheet is checked on every paper in each example's own theme.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderDeck, renderSheet } from '../skills/portfolio-md/scripts/lib/render.mjs';
import { validate } from '../skills/portfolio-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/portfolio-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/portfolio-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exDir = path.join(root, 'examples');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk the text too far to read.
const MIN_SCALE = 0.7;

const examples = readdirSync(exDir).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;

async function check(name, html) {
  const file = path.join(outDir, `${name}.html`);
  writeFileSync(file, html);
  await openCard(page, file);
  await page.emulateMedia({ media: 'print' });
  const info = await page.evaluate(() => ({
    fit: document.documentElement.dataset.fit,
    min: Number(document.documentElement.dataset.minScale || 0),
    pages: document.querySelectorAll('.pg').length,
  }));
  const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
  await page.emulateMedia({ media: 'screen' });
  const pages = countPdfPages(pdf);
  const ok = pages === info.pages && info.fit === 'ok' && info.min >= MIN_SCALE;
  total++;
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} PDF pages for ${info.pages} deck pages, fit=${info.fit}, smallest scale=${info.min}`);
}

for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(exDir, file), 'utf8'));
  const { errors } = validate(doc, { baseDir: exDir });
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const id = path.basename(file, '.json');
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) await check(`${id}-${theme}-${paper}`, renderDeck(doc, { theme, paper, baseDir: exDir }));
  }
  for (const paper of PAPER_IDS) await check(`${id}-sheet-${paper}`, renderSheet(doc, { paper, baseDir: exDir }));
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} documents print one page per deck page at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
