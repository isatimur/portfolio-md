// The print deck: landscape pages as HTML. One <section class="pg"> is one printed page.
// Every user string goes through esc() or el() before it reaches the markup.

import { esc, el, paras, emailLink, siteLink, phoneText } from './text.mjs';
import { gridShape } from './layout.mjs';
import { allImages, pad2 } from './model.mjs';

/** One figure. `aspect` lets two-up pages size the widths from the picture ratios. */
export function figure(im, { caption = true } = {}) {
  return `<figure class="fig" style="--a:${im.aspect}"><div class="im"><img src="${esc(im.src)}" alt="${esc(im.alt)}" width="${Math.round(im.w)}" height="${Math.round(im.h)}"></div>${caption && im.caption ? `<figcaption dir="auto">${esc(im.caption)}</figcaption>` : ''}</figure>`;
}

const metaRows = (p, t) =>
  [['client', p.client], ['year', p.year], ['role', p.role]]
    .filter(([, v]) => v !== undefined && String(v).trim() !== '')
    .map(([k, v]) => `<li><span>${esc(t[k])}</span><b dir="auto" style="font-weight:inherit">${esc(v)}</b></li>`)
    .join('');

const quoteBlock = (q) =>
  q ? `<blockquote class="pj-quote"><p dir="auto">${esc(q.text)}</p><cite dir="auto">${esc(q.name)}${q.role ? `, ${esc(q.role)}` : ''}</cite></blockquote>` : '';

const paoBlock = (p, t) => {
  const rows = ['problem', 'approach', 'outcome'].filter((k) => p[k] && String(p[k]).trim()).map((k) => `<div><dt>${esc(t[k])}</dt><dd dir="auto">${esc(p[k])}</dd></div>`);
  return rows.length ? `<dl class="pj-pao">${rows.join('')}</dl>` : '';
};

/** The text of a project, as the pieces a layout arranges. */
function projectParts(m, p) {
  const meta = metaRows(p, m.t);
  const head = `<div class="pj-head"><p class="pj-num">${pad2(p.index + 1)}</p><h2 class="pj-title" dir="auto">${esc(p.title)}</h2>${meta ? `<ul class="pj-meta">${meta}</ul>` : ''}</div>`;
  const sum = p.summary ? `<p class="pj-sum" dir="auto">${esc(p.summary)}</p>` : '';
  const quote = quoteBlock(p.quote);
  const body = sum || quote ? `<div class="pj-body">${sum}${quote}</div>` : '';
  const pao = paoBlock(p, m.t);
  return { head, body, pao };
}

function projectPage(m, p, page, folio) {
  const imgs = page.images.map((i) => p.images[i]);
  const cls = `pg theme-${m.theme} proj lay-${page.layout}`;
  if (page.cont) {
    const shape = gridShape(imgs.map((i) => i.aspect));
    return `<section class="${cls.replace('proj', 'cont')} lay-grid" data-layout="${page.layout}"><div class="cont-lbl lbl"><span dir="auto">${pad2(p.index + 1)} · ${esc(p.title)}</span><span>${esc(m.t.continued)}</span></div><div class="pj-media sh-${shape}">${imgs.map((i) => figure(i)).join('')}</div>${folio}</section>`;
  }
  const { head, body, pao } = projectParts(m, p);
  if (page.layout === 'quote') {
    const q = p.quote;
    const main = q
      ? `<p class="q-big" dir="auto">${esc(q.text)}</p><p class="q-by" dir="auto">${esc(q.name)}${q.role ? `, ${esc(q.role)}` : ''}</p>`
      : `<p class="q-big" dir="auto">${esc(p.summary || p.title)}</p>`;
    return `<section class="${cls}" data-layout="quote"><div class="q-side">${head}${q && p.summary ? `<p class="pj-sum" dir="auto">${esc(p.summary)}</p>` : ''}</div><div class="q-main">${main}${pao ? pao.replace('pj-pao', 'pj-pao q-pao') : ''}</div>${imgs[0] ? `<div class="q-fig pj-media">${figure(imgs[0])}</div>` : ''}${folio}</section>`;
  }
  const cols = [head, body, pao].filter(Boolean);
  const media =
    page.layout === 'grid'
      ? `<div class="pj-media sh-${gridShape(imgs.map((i) => i.aspect))}">${imgs.map((i) => figure(i)).join('')}</div>`
      : `<div class="pj-media">${imgs.map((i) => figure(i)).join('')}</div>`;
  if (page.layout === 'split') return `<section class="${cls}" data-layout="split"><div class="pj-text">${cols.join('')}</div>${media}${folio}</section>`;
  return `<section class="${cls}" data-layout="${page.layout}"><div class="pj-text">${cols.join('')}</div>${media}${folio}</section>`;
}

const coverPage = (m) => {
  const { person } = m;
  const loc = person.location ? `<p class="cv-loc" dir="auto">${esc(person.location)}</p>` : '';
  return `<section class="pg theme-${m.theme} cover" data-page="cover"><div class="cv-text">${el('p', 'cv-role', person.role)}<h1 class="cv-name" dir="auto">${esc(person.name)}</h1>${el('p', 'cv-tag', person.tagline)}${loc}<p class="lbl cv-kind">${esc(m.t.portfolio)}</p></div>${m.cover ? `<div class="cv-fig pj-media">${figure(m.cover, { caption: false })}</div>` : ''}</section>`;
};

const contactItems = (m) =>
  [['email', emailLink(m.person.email)], ['web', siteLink(m.person.website)], ['phone', phoneText(m.person.phone)]].filter(([, v]) => v);

function aboutPage(m, folio) {
  const { person: p, t } = m;
  const facts = [['', p.location ? esc(p.location) : ''], ...contactItems(m).map(([k, v]) => [t[k], v])].filter(([, v]) => v);
  return `<section class="pg theme-${m.theme} about" data-page="about"><div class="ab-main"><p class="lbl">${esc(t.about)}</p><div class="ab-bio">${paras(p.about)}</div></div>${facts.length ? `<ul class="ab-facts">${facts.map(([k, v]) => `<li>${k ? `<span>${esc(k)}</span>` : ''}${v}</li>`).join('')}</ul>` : ''}${folio}</section>`;
}

function kindPages(m, folio) {
  const out = [];
  const list = m.testimonials;
  for (let i = 0; i < list.length; i += 3) {
    const chunk = list.slice(i, i + 3);
    const solo = chunk.length === 1 ? ' tq-solo' : '';
    out.push(
      `<section class="pg theme-${m.theme} kind" data-page="kind"><div class="pg-head"><p class="lbl">${esc(m.t.kind)}</p></div><div class="tq-row">${chunk
        .map((q) => `<div class="tq${solo}"><blockquote dir="auto">${esc(q.quote)}</blockquote><cite dir="auto">${esc(q.name)}${q.role ? `, ${esc(q.role)}` : ''}</cite></div>`)
        .join('')}</div>${folio}</section>`,
    );
  }
  return out;
}

function awardsPage(m, folio) {
  return `<section class="pg theme-${m.theme} kind awards" data-page="awards"><div class="pg-head"><p class="lbl">${esc(m.t.awards)}</p></div><ul class="aw">${m.awards
    .map((a) => `<li><b dir="auto">${esc(a.year ?? '')}</b><div dir="auto">${esc(a.title)}${a.issuer ? `<span>${esc(a.issuer)}</span>` : ''}</div></li>`)
    .join('')}</ul>${folio}</section>`;
}

function endPage(m, folio) {
  const items = contactItems(m);
  return `<section class="pg theme-${m.theme} end" data-page="end"><p class="lbl">${esc(m.t.contact)}</p><p class="end-name" dir="auto">${esc(m.person.name)}</p>${items.length ? `<ul class="end-list">${items.map(([k, v]) => `<li><span>${esc(m.t[k])}</span>${v}</li>`).join('')}</ul>` : ''}${folio}</section>`;
}

const FOLIO = '@@FOLIO@@';

/** Every page of the print deck, in order. */
export function deckPages(m) {
  const pages = [coverPage(m)];
  if (m.person.about) pages.push(aboutPage(m, FOLIO));
  for (const p of m.projects) for (const page of p.plan) pages.push(projectPage(m, p, page, FOLIO));
  pages.push(...kindPages(m, FOLIO));
  if (m.awards.length) pages.push(awardsPage(m, FOLIO));
  pages.push(endPage(m, FOLIO));
  const foot = (n) => `<footer class="folio"><span dir="auto">${esc(m.person.name)}</span><span>${n}</span></footer>`;
  return pages.map((html, i) => html.replace(FOLIO, () => foot(i + 1)));
}

export const SHEET_COLS = 5;
export const SHEET_ROWS = 3;

/** Contact sheet pages: every image as a thumbnail with its number and caption. */
export function sheetPages(m) {
  const all = allImages(m);
  const per = SHEET_COLS * SHEET_ROWS;
  const total = Math.max(1, Math.ceil(all.length / per));
  const pages = [];
  for (let n = 0; n < total; n++) {
    const cells = all.slice(n * per, (n + 1) * per);
    pages.push(
      `<section class="pg theme-${m.theme} sheet-pg" data-page="sheet"><div class="sh-top"><span class="sh-title" dir="auto">${esc(m.person.name)}</span><span class="lbl">${esc(m.t.sheet)} · ${n + 1} ${esc(m.t.of)} ${total}</span></div><div class="sh-grid">${cells
        .map((im) => `<div class="sh-cell"><div class="im"><img src="${esc(im.src)}" alt="${esc(im.alt)}" width="${Math.round(im.w)}" height="${Math.round(im.h)}"></div><p dir="auto"><b>${pad2(im.pn)}.${pad2(im.n)}</b>${esc(im.caption || im.project.title)}</p></div>`)
        .join('')}</div></section>`,
    );
  }
  return pages;
}
