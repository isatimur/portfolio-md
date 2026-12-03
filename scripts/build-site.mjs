// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<id>.html, <id>-site.html, <id>-sheet.html, <id>.pdf   every example, in its own theme
//   site/shots/<id>-cover.jpg, <id>-page.jpg                              the deck cover and first project page
//   site/shots/<id>-site.jpg                                              the top of the one-page site
//   site/shots/sheet.jpg, site/shots/mobile.jpg, site/shots/lightbox.jpg  contact sheet, phone view, open lightbox
//   site/sitemap.xml                                                      the home page plus every example page
// Run: npm run site            (shots and PDFs need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderDeck, renderSite, renderSheet } from '../skills/portfolio-md/scripts/lib/render.mjs';
import { validate } from '../skills/portfolio-md/scripts/lib/validate.mjs';

const SITE_URL = 'https://isatimur.github.io/portfolio-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(root, 'examples');
const outDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(outDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [outDir, shotDir]) mkdirSync(d, { recursive: true });

const files = readdirSync(exDir).filter((f) => f.endsWith('.json')).sort();
const docs = files.map((file) => {
  const doc = JSON.parse(readFileSync(path.join(exDir, file), 'utf8'));
  const { errors } = validate(doc, { baseDir: exDir });
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  return { id: path.basename(file, '.json'), doc };
});

const urls = [];
for (const { id, doc } of docs) {
  writeFileSync(path.join(outDir, `${id}.html`), renderDeck(doc, { baseDir: exDir }));
  writeFileSync(path.join(outDir, `${id}-site.html`), renderSite(doc, { baseDir: exDir }));
  writeFileSync(path.join(outDir, `${id}-sheet.html`), renderSheet(doc, { baseDir: exDir }));
  urls.push(`${id}.html`, `${id}-site.html`, `${id}-sheet.html`);
}
console.log(`rendered ${urls.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const locs = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(urls.map((u) => `  <url><loc>${SITE_URL}examples/${u}</loc></url>`));
writeFileSync(path.join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locs.join('\n')}\n</urlset>\n`);
console.log(`wrote site/sitemap.xml: ${locs.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const url = (f) => pathToFileURL(path.join(outDir, f)).href;

  // Deck pages: cover and first project page, at screen size.
  const deckPage = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
  for (const { id } of docs) {
    await openCard(deckPage, path.join(outDir, `${id}.html`));
    const fit = await deckPage.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${id}: the text does not fit the page`);
    const pages = await deckPage.$$('.pg');
    const first = await deckPage.evaluateHandle(() => document.querySelector('.pg.proj'));
    await pages[0].screenshot({ path: path.join(shotDir, `${id}-cover.jpg`), type: 'jpeg', quality: 86 });
    await first.asElement().screenshot({ path: path.join(shotDir, `${id}-page.jpg`), type: 'jpeg', quality: 86 });
    console.log(`shot ${id} deck`);
    // PDF of the deck, the real thing a client would receive.
    await deckPage.emulateMedia({ media: 'print' });
    await deckPage.pdf({ path: path.join(outDir, `${id}.pdf`), preferCSSPageSize: true, printBackground: true });
    await deckPage.emulateMedia({ media: 'screen' });
  }

  // The one-page site, top of the page.
  const sitePage = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  for (const { id } of docs) {
    await sitePage.goto(url(`${id}-site.html`), { waitUntil: 'networkidle' });
    await sitePage.evaluate(() => document.fonts.ready);
    await sitePage.screenshot({ path: path.join(shotDir, `${id}-site.jpg`), type: 'jpeg', quality: 84 });
  }
  // Lightbox open on the photographer's site, and a phone-sized view.
  await sitePage.goto(url('ilya-brandt-site.html'), { waitUntil: 'networkidle' });
  await sitePage.evaluate(() => document.fonts.ready);
  await sitePage.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
  await sitePage.locator('#p1 .shot').first().click();
  await sitePage.waitForTimeout(300);
  await sitePage.screenshot({ path: path.join(shotDir, 'lightbox.jpg'), type: 'jpeg', quality: 84 });
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await phone.goto(url('edda-marsh-site.html'), { waitUntil: 'networkidle' });
  await phone.evaluate(() => document.fonts.ready);
  await phone.evaluate(() => window.scrollTo(0, 0));
  await phone.screenshot({ path: path.join(shotDir, 'mobile.jpg'), type: 'jpeg', quality: 82 });

  // Contact sheet.
  await deckPage.goto(url('alder-rowe-sheet.html'), { waitUntil: 'networkidle' });
  await deckPage.evaluate(() => document.fonts.ready);
  await (await deckPage.$('.pg')).screenshot({ path: path.join(shotDir, 'sheet.jpg'), type: 'jpeg', quality: 86 });
  await browser.close();
  console.log('shots and PDFs written');
}
