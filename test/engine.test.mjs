// Engine tests: validation, layouts, images, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, COUNTS } from '../skills/portfolio-md/scripts/lib/validate.mjs';
import { renderDeck, renderSite, renderSheet, renderPreview, defaultPreviewThemes } from '../skills/portfolio-md/scripts/lib/render.mjs';
import { textDir, langDir, esc, paras, emailLink, siteLink } from '../skills/portfolio-md/scripts/lib/text.mjs';
import { chooseLayout, planProject, gridShape, orientation } from '../skills/portfolio-md/scripts/lib/layout.mjs';
import { imageSize, resolveImage, srcKind, DEFAULT_ASPECT } from '../skills/portfolio-md/scripts/lib/images.mjs';
import { labels } from '../skills/portfolio-md/scripts/lib/i18n.mjs';
import { PAPERS, PAPER_IDS } from '../skills/portfolio-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/portfolio-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exDir = path.join(root, 'examples');
const examples = fs.readdirSync(exDir).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(exDir, f), 'utf8'));
const DOT = (w, h) => 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"/>`).toString('base64');
const img = (w, h, extra = {}) => ({ src: DOT(w, h), alt: `a ${w} by ${h} picture`, ...extra });
const base = { person: { name: 'Studio' }, projects: [{ title: 'One' }] };

test('there are at least six examples, five themes and one Portuguese example; all are valid', () => {
  assert.ok(examples.length >= 6);
  assert.equal(THEME_IDS.length, 5);
  for (const f of examples) assert.deepEqual(validate(load(f), { baseDir: exDir }).errors, [], f);
  assert.ok(examples.some((f) => load(f).lang.startsWith('pt')));
  assert.deepEqual([...new Set(examples.map((f) => load(f).theme))].sort(), [...THEME_IDS].sort(), 'every theme appears in an example');
  for (const f of examples) {
    const d = load(f);
    assert.equal(d.testimonials, undefined, `${f}: examples carry no testimonials`);
    assert.equal(d.awards, undefined, `${f}: examples carry no awards`);
    assert.match(d.person.email, /@[a-z.-]*example\.com$/, `${f}: example.com email`);
  }
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({ projects: [] }).errors.join(), /"person" is required/);
  assert.match(validate({ person: { name: 'x' } }).errors.join(), /"projects" is required/);
  assert.match(validate({ ...base, projects: [] }).errors.join(), /at least one project/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, person: { name: ' ' } }).errors.join(), /"name" is required/);
  assert.match(validate({ ...base, person: { name: 'x'.repeat(81) } }).errors.join(), /81 characters; the limit is 80/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a6' }).errors.join(), /"paper" is "a6"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, projects: [{ title: 'T', year: 20.5 }] }).errors.join(), /"year" must be text/);
  assert.deepEqual(validate({ ...base, projects: [{ title: 'T', year: 2024 }] }).errors, []);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
  assert.match(validate({ ...base, projects: Array.from({ length: 25 }, () => ({ title: 'T' })) }).errors.join(), /25 items; the limit is 24/);
});

test('validate: images need alt text and a safe source; layouts are checked', () => {
  const p = (images, extra = {}) => ({ ...base, projects: [{ title: 'T', images, ...extra }] });
  assert.match(validate(p([{ src: DOT(3, 2) }])).errors.join(), /"alt" is required/);
  assert.match(validate(p([{ alt: 'x' }])).errors.join(), /"src" is required/);
  assert.match(validate(p([{ src: 'notes.txt', alt: 'x' }])).errors.join(), /"src" must be a local file/);
  assert.match(validate(p([{ src: DOT(3, 2), alt: 'x', extra: 1 }])).errors.join(), /unknown field "extra"/);
  assert.match(validate(p([{ src: 'missing.png', alt: 'x' }]), { baseDir: os.tmpdir() }).errors.join(), /cannot find missing\.png/);
  assert.match(validate(p([{ src: 'https://example.com/a.jpg', alt: 'x' }])).warnings.join(), /shape is assumed to be 3:2/);
  assert.deepEqual(validate(p([{ src: 'https://example.com/a.jpg', alt: 'x', width: 3, height: 2 }])).warnings.filter((w) => /assumed/.test(w)), []);
  assert.match(validate(p([], { layout: 'hero' })).errors.join(), /layout "hero" needs at least one image/);
  assert.match(validate(p([], { layout: 'quote' })).errors.join(), /needs a "quote"/);
  assert.match(validate(p([], { layout: 'wide' })).errors.join(), /"layout" is "wide"/);
  assert.deepEqual(validate(p([], { layout: 'quote', quote: { text: 'T', name: 'N' } })).errors, []);
  assert.match(validate(p(Array.from({ length: 25 }, () => img(3, 2)))).errors.join(), /25 items/);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/portfolio-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/portfolio-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/portfolio-md.schema.json to skills/portfolio-md/schema.json');
  const s = JSON.parse(a);
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS.person)) assert.equal(s.properties.person.properties[k].maxLength, max, `person.${k}`);
  const pj = s.properties.projects.items.properties;
  for (const [k, max] of Object.entries(LIMITS.project)) assert.equal(k === 'year' ? pj.year.oneOf[0].maxLength : pj[k].maxLength, max, `project.${k}`);
  for (const [k, max] of Object.entries(LIMITS.quote)) assert.equal(pj.quote.properties[k].maxLength, max, `quote.${k}`);
  for (const [k, max] of Object.entries(LIMITS.testimonial)) assert.equal(s.properties.testimonials.items.properties[k].maxLength, max, `testimonial.${k}`);
  for (const [k, max] of Object.entries(LIMITS.award)) assert.equal(s.properties.awards.items.properties[k].maxLength, max, `award.${k}`);
  assert.equal(LIMITS.image.alt, s.$defs.image.properties.alt.maxLength);
  assert.equal(LIMITS.image.caption, s.$defs.image.properties.caption.maxLength);
  assert.equal(COUNTS.projects, s.properties.projects.maxItems);
  assert.equal(COUNTS.images, pj.images.maxItems);
  assert.equal(COUNTS.testimonials, s.properties.testimonials.maxItems);
  assert.equal(COUNTS.awards, s.properties.awards.maxItems);
});

test('layouts: chosen from image count and aspect ratios, deterministically', () => {
  assert.equal(chooseLayout([]), 'quote');
  assert.equal(chooseLayout([1.5]), 'hero');
  assert.equal(chooseLayout([1.2]), 'hero');
  assert.equal(chooseLayout([1.19]), 'split');
  assert.equal(chooseLayout([0.8]), 'split');
  assert.equal(chooseLayout([1]), 'split');
  assert.equal(chooseLayout([1.5, 0.7]), 'two-up');
  assert.equal(chooseLayout([1.5, 1.5, 1.5]), 'grid');
  assert.equal(chooseLayout(new Array(9).fill(1)), 'grid');
  assert.equal(orientation(1.5), 'landscape');
  assert.equal(orientation(0.9), 'portrait');
  assert.equal(orientation(1), 'square');
  const a = chooseLayout([1.3, 0.8]);
  for (let i = 0; i < 5; i++) assert.equal(chooseLayout([1.3, 0.8]), a);
});

test('layouts: grid shapes by count and orientation', () => {
  assert.equal(gridShape([1.5, 1.5, 1.5]), 'f3');
  assert.equal(gridShape([0.7, 0.7, 1.5]), 'r3');
  assert.equal(gridShape([1.5, 1.5, 1.5, 1.5]), 's4');
  assert.equal(gridShape([0.7, 0.7, 0.7, 1.5]), 'r4');
  assert.equal(gridShape(new Array(5).fill(1)), 'g5');
  assert.equal(gridShape(new Array(6).fill(1)), 'g6');
  assert.equal(gridShape([1]), 's1');
  assert.equal(gridShape([1, 1]), 's2');
});

test('layouts: project plans split long galleries over continuation pages', () => {
  const imgs = (n, a = 1.5) => Array.from({ length: n }, () => ({ aspect: a }));
  assert.deepEqual(planProject({}, imgs(0)), [{ layout: 'quote', images: [], cont: false }]);
  assert.deepEqual(planProject({}, imgs(1)).map((p) => p.layout), ['hero']);
  assert.deepEqual(planProject({}, imgs(6)).map((p) => [p.layout, p.images.length]), [['grid', 6]]);
  assert.deepEqual(planProject({}, imgs(7)).map((p) => [p.layout, p.images.length, p.cont]), [['grid', 6, false], ['hero', 1, true]]);
  assert.deepEqual(planProject({}, imgs(8)).map((p) => [p.layout, p.images.length]), [['grid', 6], ['two-up', 2]]);
  assert.deepEqual(planProject({}, imgs(14)).map((p) => p.images.length), [6, 6, 2]);
  assert.deepEqual(planProject({ layout: 'hero' }, imgs(3)).map((p) => [p.layout, p.images.length]), [['hero', 1], ['two-up', 2]]);
  assert.deepEqual(planProject({}, imgs(8)).flatMap((p) => p.images), [0, 1, 2, 3, 4, 5, 6, 7], 'every image appears once, in order');
});

test('images: sizes from PNG, JPEG, GIF, WebP and SVG headers', () => {
  const png = Buffer.alloc(33);
  png.write('\x89PNG\r\n\x1a\n', 0, 'latin1');
  png.writeUInt32BE(1600, 16);
  png.writeUInt32BE(900, 20);
  assert.deepEqual(imageSize(png, 'image/png'), { w: 1600, h: 900 });
  const gif = Buffer.alloc(16);
  gif.write('GIF89a', 0, 'latin1');
  gif.writeUInt16LE(320, 6);
  gif.writeUInt16LE(200, 8);
  assert.deepEqual(imageSize(gif, 'image/gif'), { w: 320, h: 200 });
  const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00]), Buffer.from([0xff, 0xc0, 0x00, 0x11, 0x08, 0x02, 0x58, 0x03, 0x20, 0x03, 0x01, 0x22, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01])]);
  assert.deepEqual(imageSize(jpg, 'image/jpeg'), { w: 800, h: 600 });
  const webp = Buffer.alloc(40);
  webp.write('RIFF', 0, 'latin1');
  webp.write('WEBP', 8, 'latin1');
  webp.write('VP8X', 12, 'latin1');
  webp.writeUIntLE(1199, 24, 3);
  webp.writeUIntLE(799, 27, 3);
  assert.deepEqual(imageSize(webp, 'image/webp'), { w: 1200, h: 800 });
  assert.deepEqual(imageSize(Buffer.from('<svg xmlns="x" viewBox="0 0 1920 1080"/>'), 'image/svg+xml'), { w: 1920, h: 1080 });
  assert.deepEqual(imageSize(Buffer.from('<svg width="400" height="300"/>'), 'image/svg+xml'), { w: 400, h: 300 });
  assert.equal(imageSize(Buffer.from('nope'), 'image/png'), null);
});

test('images: local files are embedded relative to the JSON; URLs are kept and never fetched', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-md-img-'));
  fs.writeFileSync(path.join(dir, 'wide.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100"/>');
  const r = resolveImage({ src: 'wide.svg', alt: 'wide' }, dir);
  assert.match(r.src, /^data:image\/svg\+xml;base64,/);
  assert.equal(r.aspect, 3);
  assert.equal(r.embedded, true);
  assert.throws(() => resolveImage({ src: 'gone.png', alt: 'x' }, dir), /cannot read gone\.png: no such file/);
  const u = resolveImage({ src: 'https://example.com/a.jpg', alt: 'x', width: 400, height: 200 }, dir);
  assert.equal(u.src, 'https://example.com/a.jpg');
  assert.equal(u.aspect, 2);
  assert.equal(u.embedded, false);
  assert.equal(resolveImage({ src: 'https://example.com/a.jpg', alt: 'x' }, dir).aspect, DEFAULT_ASPECT);
  assert.equal(srcKind('C:\\pictures\\a.png'), 'file', 'a Windows path is a path');
});

test('text helpers: paragraphs, links and escaping', () => {
  assert.equal(paras('a\nb\n\nc'), '<p dir="auto">a<br>b</p>\n<p dir="auto">c</p>');
  assert.equal(paras(''), '');
  assert.equal(esc(`<>"'&`), '&lt;&gt;&quot;&#39;&amp;');
  assert.match(emailLink('a@example.com'), /^<a href="mailto:a@example\.com">/);
  assert.doesNotMatch(emailLink('"><x'), /<a /);
  assert.match(siteLink('example.com/work'), /href="https:\/\/example\.com\/work"/);
  assert.doesNotMatch(siteLink('javascript:alert(1)'), /<a /);
});

test('render: deck pages, paper sizes, theme CSS and the fit script', () => {
  const doc = { ...base, person: { name: 'Studio', about: 'About us.', email: 'a@example.com' }, projects: [{ title: 'One', summary: 'S', images: [img(3, 2)] }, { title: 'Two' }] };
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderDeck(doc, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.match(html, new RegExp(`--w:${p.w}mm`));
      assert.equal((html.match(/<section class="pg /g) || []).length, 5, 'cover, about, two projects, contact');
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Studio · Portfolio<\/title>/);
    }
  }
});

test('render: the deck page order and counts', () => {
  const doc = {
    person: { name: 'Studio', about: 'About.' },
    projects: [{ title: 'A', images: [img(3, 2)] }, { title: 'B', images: Array.from({ length: 8 }, () => img(3, 2)) }],
    testimonials: [1, 2, 3, 4].map((n) => ({ quote: `Q${n}`, name: `N${n}` })),
    awards: [{ title: 'Prize', year: '2024' }],
  };
  const html = renderDeck(doc);
  const pages = [...html.matchAll(/<section class="pg [^"]*"(?: data-layout="([a-z-]+)")?(?: data-page="([a-z]+)")?/g)].map((m) => m[2] || m[1]);
  assert.deepEqual(pages, ['cover', 'about', 'hero', 'grid', 'two-up', 'kind', 'kind', 'awards', 'end']);
  assert.equal((html.match(/<section class="pg [^"]*cont /g) || []).length, 1);
  assert.match(html, /<span>9<\/span><\/footer>/);
});

test('render: options override the document; unknown theme throws; no webfonts', () => {
  assert.match(renderDeck({ ...base, theme: 'designer' }), /theme-designer/);
  assert.match(renderDeck({ ...base, theme: 'designer' }, { theme: 'photographer' }), /class="pg theme-photographer cover"/);
  assert.throws(() => renderDeck(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderDeck(base, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderDeck(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderDeck(base), /fonts\.googleapis/);
});

test('site: one page, sections, accessible lightbox, no external requests but fonts', () => {
  const doc = { person: { name: 'Studio', about: 'Hi.' }, projects: [{ title: 'A', images: [img(3, 2, { caption: 'First' }), img(2, 3)] }], awards: [{ title: 'P' }] };
  const html = renderSite(doc, { webfonts: false });
  assert.match(html, /<a class="skip" href="#main">/);
  assert.match(html, /<main id="main">/);
  assert.match(html, /<dialog class="lb" aria-label="Image viewer">/);
  assert.match(html, /<button type="button" class="lb-x" aria-label="Close">/);
  assert.match(html, /aria-label="Previous image"/);
  assert.match(html, /<button type="button" class="shot"[^>]*aria-label="Open image: a 3 by 2 picture"/);
  assert.match(html, /\.site :focus-visible/);
  assert.match(html, /'Escape'|showModal/);
  assert.match(html, /ArrowRight/);
  for (const id of ['top', 'about', 'work', 'awards', 'contact', 'p1']) assert.match(html, new RegExp(`id="${id}"`));
  assert.doesNotMatch(html, /(href|src)="https?:/, 'no external links or images when none were given');
  assert.match(html, /<html lang="en" dir="ltr">/);
});

test('contact sheet: 15 thumbnails per page, numbered', () => {
  const doc = { person: { name: 'S' }, projects: [{ title: 'A', images: Array.from({ length: 16 }, () => img(3, 2)) }] };
  const html = renderSheet(doc);
  assert.equal((html.match(/<section class="pg /g) || []).length, 2);
  assert.equal((html.match(/class="sh-cell"/g) || []).length, 16);
  assert.match(html, /<b>01\.01<\/b>/);
  assert.match(html, /<b>01\.16<\/b>/);
  assert.match(html, /Contact sheet · 2 of 2/);
});

test('preview: three themes by default, the document theme first', () => {
  assert.deepEqual(defaultPreviewThemes({}), THEME_IDS.slice(0, 3));
  assert.deepEqual(defaultPreviewThemes({ theme: 'craftsperson' }), ['craftsperson', ...THEME_IDS.filter((t) => t !== 'craftsperson').slice(0, 2)]);
  const html = renderPreview({ ...base, projects: [{ title: 'One', images: [img(3, 2)] }] });
  assert.equal((html.match(/<figure class="pv-col">/g) || []).length, 3);
  assert.equal((html.match(/data-page="cover"/g) || []).length, 3);
  assert.equal((html.match(/ proj lay-hero/g) || []).length, 3);
  assert.equal((renderPreview(base, { themes: ['designer'] }).match(/<figure class="pv-col">/g) || []).length, 1);
});

test('right-to-left, non-Latin text and printed labels', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-PT'), 'ltr');
  const doc = { lang: 'ar', person: { name: 'استوديو الورد', role: 'مصمم' }, projects: [{ title: 'مشروع البحر', summary: 'وصف قصير.' }] };
  assert.deepEqual(validate(doc).errors, []);
  for (const html of [renderDeck(doc), renderSite(doc), renderSheet(doc)]) {
    assert.match(html, /<html lang="ar" dir="rtl"/);
    assert.match(html, /dir="auto">استوديو الورد</);
  }
  const mixed = { person: { name: '種の交換' }, projects: [{ title: 'Проект «Берег»', client: 'Café Zoë' }] };
  const html = renderSite(mixed);
  assert.match(html, /種の交換/);
  assert.match(html, /Проект «Берег»/);
  assert.match(html, /Café Zoë/);
  assert.equal(labels('pt-PT').problem, 'Desafio');
  assert.equal(labels('xx').problem, 'Problem');
  const pt = renderDeck(load('ines-calado.json'), { webfonts: false, baseDir: exDir }).replace(/data:[^"]+/g, '');
  assert.match(pt, /Desafio[\s\S]*Abordagem[\s\S]*Resultado/);
  assert.match(pt, /<html lang="pt-PT" dir="ltr"/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      for (const sel of rule.slice(0, rule.indexOf('{')).split(',')) assert.match(sel.trim(), new RegExp(`^\\.theme-${id}`), `${id}: scope every selector to .theme-${id}: ${sel.trim()}`);
    }
  }
});

test('themes are distinct: own fonts and own display face', () => {
  const faces = THEME_IDS.map((id) => THEMES[id].fonts.join('|'));
  assert.equal(new Set(faces).size, THEME_IDS.length);
  for (const id of THEME_IDS) assert.doesNotMatch(THEMES[id].css, /Inter\b/, `${id}: no Inter`);
});

test('every example renders in every output', () => {
  for (const f of examples) {
    const doc = load(f);
    for (const html of [renderDeck(doc, { baseDir: exDir }), renderSite(doc, { baseDir: exDir }), renderSheet(doc, { baseDir: exDir })]) {
      assert.match(html, /^<!doctype html>/);
      assert.doesNotMatch(html, /undefined|\[object Object\]|NaN/);
    }
  }
});
