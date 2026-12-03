// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, every output and theme;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDeck, renderSite, renderSheet, renderPreview } from '../skills/portfolio-md/scripts/lib/render.mjs';
import { resolveImage, srcKind } from '../skills/portfolio-md/scripts/lib/images.mjs';
import { validate } from '../skills/portfolio-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/portfolio-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/portfolio-md/scripts/lib/papers.mjs';

const DOT = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"/>').toString('base64');
const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** One script per page; no tag carries an on* handler; no injected tag; images are only the ones we passed. */
function assertSafe(html, label, expectedImages) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(iframe|object|embed|svg)\b|<b onmouseover/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<script>alert|<img src=x/i, `${label}: raw attack text`);
  assert.doesNotMatch(html, /<[^>]*"javascript:/i, `${label}: javascript: URL in a tag`);
  if (expectedImages !== undefined) assert.equal((html.match(/<img\b/g) || []).length, expectedImages, `${label}: image count`);
}

const docWith = (attack) => ({
  lang: 'en',
  person: { name: attack, role: attack, tagline: attack, location: attack, about: attack, email: attack, website: attack, phone: attack },
  cover: { src: DOT, alt: attack, caption: attack },
  projects: [
    { title: attack, client: attack, year: attack.slice(0, 12), role: attack, summary: attack, problem: attack, approach: attack, outcome: attack, quote: { text: attack, name: attack, role: attack },
      images: [{ src: DOT, alt: attack, caption: attack }, { src: DOT, alt: attack }, { src: DOT, alt: attack }] },
    { title: attack, quote: { text: attack, name: attack } },
  ],
  testimonials: [{ quote: attack, name: attack, role: attack }],
  awards: [{ title: attack, issuer: attack, year: attack.slice(0, 12) }],
});

test('attack strings in every field, output, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    const doc = docWith(attack);
    for (const theme of THEME_IDS) {
      assertSafe(renderSite(doc, { theme }), `site/${theme}: ${attack}`);
      for (const paper of PAPER_IDS) {
        assertSafe(renderDeck(doc, { theme, paper }), `deck/${theme}/${paper}: ${attack}`);
        assertSafe(renderSheet(doc, { theme, paper }), `sheet/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const doc = { ...docWith('x'), lang: 'en" onload="alert(1)' };
  assert.ok(validate(doc).errors.some((e) => /"lang"/.test(e)), 'validate rejects it');
  const html = renderDeck(doc);
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview(docWith(ATTACKS[0])), 'preview');
});

test('image sources: only local images, https URLs and image data URIs are accepted', () => {
  for (const bad of ['javascript:alert(1)', 'data:text/html;base64,PHNjcmlwdD4=', 'file:///etc/passwd', '//evil.example.com/a.png', 'ftp://x.example.com/a.png', 'notes.txt', '../../etc/passwd', 'https://x.example.com/a"onerror="alert(1)', '']) {
    assert.equal(srcKind(bad), 'bad', `srcKind(${bad}); a path without an image extension is refused, so no other file can be read`);
  }
  assert.equal(srcKind('art/one.svg'), 'file');
  assert.equal(srcKind('https://x.example.com/a.png'), 'url');
  assert.equal(srcKind(DOT), 'data');
  assert.throws(() => resolveImage({ src: 'javascript:alert(1)', alt: 'x' }, '.'), /must be a local file/);
  const v = validate({ person: { name: 'N' }, projects: [{ title: 'T', images: [{ src: 'javascript:alert(1)', alt: 'x' }] }] });
  assert.match(v.errors.join(), /"src" must be a local file/);
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0), '$&', '$1'];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 150;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const t = () => text(14);
    const doc = {
      person: { name: t(), role: t(), tagline: t(), about: t(), email: t(), website: t() },
      projects: [{ title: t(), client: t(), summary: t(), quote: { text: t(), name: t() }, images: [{ src: DOT, alt: t(), caption: t() }] }],
      testimonials: [{ quote: t(), name: t() }],
      awards: [{ title: t() }],
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderDeck(doc, { theme }), `deck ${i}`, 1);
      assertSafe(renderSite(doc, { theme }), `site ${i}`);
      assertSafe(renderSheet(doc, { theme }), `sheet ${i}`, 1);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
