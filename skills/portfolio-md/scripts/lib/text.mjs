// Text helpers: HTML escaping, text direction, paragraphs and safe links.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

/** An escaped element that picks its own direction from its text. */
export function el(tag, cls, text) {
  if (text === undefined || text === null || String(text).trim() === '') return '';
  return `<${tag}${cls ? ` class="${cls}"` : ''} dir="auto">${esc(text)}</${tag}>`;
}

/** Plain text to paragraphs. A blank line starts a new paragraph; a single newline becomes <br>. */
export function paras(text, cls = '') {
  const blocks = String(text ?? '').replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n/);
  return blocks
    .map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean))
    .filter((lines) => lines.length)
    .map((lines) => `<p${cls ? ` class="${cls}"` : ''} dir="auto">${lines.map(esc).join('<br>')}</p>`)
    .join('\n');
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

const EMAIL = /^[^\s@<>"'()]+@[^\s@<>"'()]+\.[^\s@<>"'()]+$/;
const SITE = /^(https?:\/\/)?[\p{L}\p{N}-]+(\.[\p{L}\p{N}-]+)+(:\d+)?(\/[^\s"'<>]*)?$/u;

/** An email as a mailto link when it looks like one; plain escaped text otherwise. */
export function emailLink(value) {
  const v = String(value ?? '').trim();
  if (!v) return '';
  return EMAIL.test(v) ? `<a href="mailto:${esc(v)}">${esc(v)}</a>` : `<span dir="auto">${esc(v)}</span>`;
}

/** A website as an https link when it looks like one; plain escaped text otherwise. */
export function siteLink(value) {
  const v = String(value ?? '').trim();
  if (!v) return '';
  if (!SITE.test(v)) return `<span dir="auto">${esc(v)}</span>`;
  const href = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  return `<a href="${esc(href)}">${esc(v.replace(/^https?:\/\//i, '').replace(/\/$/, ''))}</a>`;
}

/** A phone number as plain escaped text. */
export function phoneText(value) {
  const v = String(value ?? '').trim();
  return v ? `<span dir="auto">${esc(v)}</span>` : '';
}
