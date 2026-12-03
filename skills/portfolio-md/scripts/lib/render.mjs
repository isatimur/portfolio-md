// Render a portfolio document to self-contained HTML files:
//   renderDeck     the print deck (landscape pages; open it and print to PDF)
//   renderSite     the one-page responsive site with a lightbox
//   renderSheet    the contact sheet (every picture as a thumbnail)
//   renderPreview  the first pages in several themes side by side, for choosing

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { buildModel } from './model.mjs';
import { RESET, DECK_CSS, DECK_SCRIPT } from './css.mjs';
import { deckPages, sheetPages } from './deck.mjs';
import { SITE_CSS, LIGHTBOX_SCRIPT, siteBody } from './site.mjs';

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

function shell({ lang, title, description, themes, paper, css, body, script, bodyClass = '', webfonts, deck = false }) {
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}"${deck ? ' data-fit="pending"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${description ? `<meta name="description" content="${esc(description)}">` : ''}
${webfonts ? fontLink(themes) : ''}
<style>
${paper ? `@page{size:${paper.w}mm ${paper.h}mm;margin:0}\n:root{--w:${paper.w}mm;--h:${paper.h}mm}` : ''}
${RESET}
${css}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${body}
<script>${script}</script>
</body>
</html>
`;
}

const titleOf = (m) => `${m.person.name}${m.person.role ? `, ${m.person.role}` : ''}`;

function setup(doc, opts) {
  const m = buildModel(doc, { baseDir: opts.baseDir });
  if (opts.theme) m.theme = opts.theme;
  const theme = pickTheme(m.theme);
  return { m, theme };
}

/** The print deck: one landscape page per <section class="pg">. */
export function renderDeck(doc, { theme, paper, baseDir, webfonts = true } = {}) {
  const { m, theme: t } = setup(doc, { theme, baseDir });
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  return shell({ lang: m.lang, title: `${titleOf(m)} · ${m.t.portfolio}`, themes: [t], paper: p, css: DECK_CSS, body: `<div class="deck" data-zoom>\n${deckPages(m).join('\n')}\n</div>`, script: DECK_SCRIPT, webfonts, deck: true });
}

/** The one-page site. */
export function renderSite(doc, { theme, baseDir, webfonts = true } = {}) {
  const { m, theme: t } = setup(doc, { theme, baseDir });
  const description = [m.person.role, m.person.tagline].filter(Boolean).join('. ');
  return shell({ lang: m.lang, title: titleOf(m), description, themes: [t], css: SITE_CSS, body: siteBody(m), script: LIGHTBOX_SCRIPT, bodyClass: `site theme-${t.id}`, webfonts });
}

/** The contact sheet, printed like the deck. */
export function renderSheet(doc, { theme, paper, baseDir, webfonts = true } = {}) {
  const { m, theme: t } = setup(doc, { theme, baseDir });
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  return shell({ lang: m.lang, title: `${m.person.name} · ${m.t.sheet}`, themes: [t], paper: p, css: DECK_CSS, body: `<div class="deck" data-zoom>\n${sheetPages(m).join('\n')}\n</div>`, script: DECK_SCRIPT, webfonts, deck: true });
}

/** The default trio for the pick step: the document's theme first, then the next ones in order. */
export function defaultPreviewThemes(doc) {
  const first = doc.theme && THEME_IDS.includes(doc.theme) ? [doc.theme] : [];
  return [...first, ...THEME_IDS.filter((id) => !first.includes(id))].slice(0, 3);
}

/** Cover and first project page in each theme, side by side. */
export function renderPreview(doc, { themes, paper, baseDir, webfonts = true } = {}) {
  const ids = themes && themes.length ? themes : defaultPreviewThemes(doc);
  const list = ids.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const base = buildModel(doc, { baseDir });
  const cols = list.map((t) => {
    const m = { ...base, theme: t.id };
    const pages = deckPages(m);
    const firstProject = pages.find((h) => /^<section class="pg theme-[a-z]+ proj /.test(h));
    return `<figure class="pv-col"><div>${pages[0]}</div>${firstProject ? `<div>${firstProject}</div>` : ''}<figcaption class="pv-cap">${esc(t.id)} · ${esc(t.label)}<span>${esc(t.mood)}</span></figcaption></figure>`;
  });
  return shell({ lang: base.lang, title: `${base.person.name} · themes`, themes: list, paper: p, css: DECK_CSS, body: `<div class="pv-row">\n${cols.join('\n')}\n</div>`, script: DECK_SCRIPT, webfonts, deck: true });
}
