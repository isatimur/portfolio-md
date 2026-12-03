// Validate a portfolio document. Zero dependencies: this mirrors
// schema/portfolio-md.schema.json, and test/engine.test.mjs keeps the two in step.

import fs from 'node:fs';
import path from 'node:path';
import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { LAYOUTS, PAGE_CAP } from './layout.mjs';
import { srcKind, MIME } from './images.mjs';
import { charCount } from './text.mjs';

export const LIMITS = {
  person: { name: 80, role: 80, tagline: 160, location: 80, about: 1200, email: 120, website: 120, phone: 40 },
  project: { title: 100, client: 80, year: 12, role: 80, summary: 400, problem: 500, approach: 500, outcome: 500 },
  image: { alt: 200, caption: 160, src: 3000000 },
  quote: { text: 400, name: 80, role: 80 },
  testimonial: { quote: 400, name: 80, role: 80 },
  award: { title: 100, issuer: 80, year: 12 },
};
export const COUNTS = { projects: 24, images: 24, testimonials: 6, awards: 12 };
export const REQUIRED = ['person', 'projects'];

const TOP = ['$schema', 'lang', 'theme', 'paper', 'person', 'cover', 'projects', 'testimonials', 'awards'];
const PERSON = Object.keys(LIMITS.person);
const PROJECT = [...Object.keys(LIMITS.project), 'quote', 'layout', 'images'];
const IMAGE = ['src', 'alt', 'caption', 'width', 'height'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const LONG_PROJECT_TEXT = 1100; // characters of text one project page can hold at a readable size

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/**
 * Check a document. Returns { errors, warnings }; errors block rendering.
 * With { baseDir }, local image files must exist there.
 */
export function validate(doc, { baseDir } = {}) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };

  const unknown = (obj, allowed, where) => {
    for (const key of Object.keys(obj)) if (!allowed.includes(key)) err(`${where}: unknown field "${key}" (allowed: ${allowed.filter((k) => k !== '$schema').join(', ')})`);
  };
  const text = (obj, key, where, { required = false, limits } = {}) => {
    const v = obj[key];
    if (v === undefined) {
      if (required) err(`${where}: "${key}" is required`);
      return;
    }
    const isYear = key === 'year' && typeof v === 'number' && Number.isInteger(v) && v >= 1000 && v <= 9999;
    if (typeof v !== 'string' && !isYear) return void err(`${where}: "${key}" must be text`);
    const s = String(v);
    if (required && s.trim() === '') err(`${where}: "${key}" is required and must be non-empty text`);
    const max = limits?.[key];
    if (max && charCount(s) > max) err(`${where}: "${key}" has ${charCount(s)} characters; the limit is ${max}`);
  };
  const list = (value, key, max) => {
    if (value === undefined) return [];
    if (!Array.isArray(value)) return void err(`"${key}" must be a list`) || [];
    if (value.length > max) err(`"${key}" has ${value.length} items; the limit is ${max}`);
    return value;
  };

  unknown(doc, TOP, 'document');
  for (const key of REQUIRED) if (doc[key] === undefined) err(`"${key}" is required`);
  for (const key of ['$schema', 'lang', 'theme', 'paper']) if (doc[key] !== undefined && typeof doc[key] !== 'string') err(`"${key}" must be text`);
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) err(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) err(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) err(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-PT" or "ar"`);

  const image = (img, where) => {
    if (!isObj(img)) return void err(`${where}: must be an object with "src" and "alt"`);
    unknown(img, IMAGE, where);
    text(img, 'src', where, { required: true, limits: LIMITS.image });
    text(img, 'alt', where, { required: true, limits: LIMITS.image });
    text(img, 'caption', where, { limits: LIMITS.image });
    for (const k of ['width', 'height']) if (img[k] !== undefined && !(typeof img[k] === 'number' && img[k] > 0)) err(`${where}: "${k}" must be a positive number`);
    if (typeof img.src === 'string' && img.src.trim()) {
      const kind = srcKind(img.src);
      if (kind === 'bad') err(`${where}: "src" must be a local file (${Object.keys(MIME).join(' ')}), an https URL, or a base64 image data URI`);
      else if (kind === 'file' && baseDir !== undefined && !fs.existsSync(path.resolve(baseDir, img.src.trim()))) err(`${where}: cannot find ${img.src}; paths are relative to the JSON file`);
      else if (kind === 'url' && (img.width === undefined || img.height === undefined)) warnings.push(`${where}: a URL image has no "width" and "height", so its shape is assumed to be 3:2`);
    }
  };

  // Person
  if (doc.person !== undefined) {
    if (!isObj(doc.person)) err('"person" must be an object with at least a "name"');
    else {
      unknown(doc.person, PERSON, 'person');
      text(doc.person, 'name', 'person', { required: true, limits: LIMITS.person });
      for (const k of PERSON.filter((k) => k !== 'name')) text(doc.person, k, 'person', { limits: LIMITS.person });
    }
  }
  if (doc.cover !== undefined) image(doc.cover, 'cover');

  // Projects
  const projects = list(doc.projects, 'projects', COUNTS.projects);
  if (Array.isArray(doc.projects) && doc.projects.length === 0) err('"projects" needs at least one project');
  projects.forEach((p, i) => {
    const where = `projects[${i}]`;
    if (!isObj(p)) return void err(`${where}: must be an object with at least a "title"`);
    unknown(p, PROJECT, where);
    text(p, 'title', where, { required: true, limits: LIMITS.project });
    for (const k of Object.keys(LIMITS.project).filter((k) => k !== 'title')) text(p, k, where, { limits: LIMITS.project });
    if (p.quote !== undefined) {
      if (!isObj(p.quote)) err(`${where}.quote: must be an object with "text" and "name"`);
      else {
        unknown(p.quote, Object.keys(LIMITS.quote), `${where}.quote`);
        text(p.quote, 'text', `${where}.quote`, { required: true, limits: LIMITS.quote });
        text(p.quote, 'name', `${where}.quote`, { required: true, limits: LIMITS.quote });
        text(p.quote, 'role', `${where}.quote`, { limits: LIMITS.quote });
      }
    }
    const images = list(p.images, `${where}.images`, COUNTS.images);
    images.forEach((img, j) => image(img, `${where}.images[${j}]`));
    if (p.layout !== undefined) {
      if (typeof p.layout !== 'string' || !LAYOUTS.includes(p.layout)) err(`${where}: "layout" is "${p.layout}"; use one of: ${LAYOUTS.join(', ')}, or leave it out to let the engine choose`);
      else if (p.layout !== 'quote' && p.layout !== 'grid' && images.length === 0) err(`${where}: layout "${p.layout}" needs at least one image`);
      else if (p.layout === 'quote' && images.length > 1) err(`${where}: layout "quote" shows at most one image; this project has ${images.length}`);
      else if (p.layout === 'quote' && !isObj(p.quote)) err(`${where}: layout "quote" needs a "quote"`);
      else if (p.layout === 'grid' && images.length === 0) err(`${where}: layout "grid" needs at least one image`);
      else if (p.layout === 'two-up' && images.length < 2) warnings.push(`${where}: layout "two-up" with ${images.length} image shows one picture`);
    }
    const words = ['summary', 'problem', 'approach', 'outcome'].reduce((n, k) => n + (typeof p[k] === 'string' ? charCount(p[k]) : 0), 0) + (isObj(p.quote) ? charCount(p.quote.text) : 0);
    if (words > LONG_PROJECT_TEXT) warnings.push(`${where}: ${words} characters of text; the text shrinks to fit the page. Aim for ${LONG_PROJECT_TEXT} or fewer.`);
    if (images.length && !p.summary && !p.problem && !p.approach && !p.outcome) warnings.push(`${where}: no summary, problem, approach or outcome, so the page shows only the pictures`);
    if (p.layout && PAGE_CAP[p.layout] && images.length > PAGE_CAP[p.layout]) warnings.push(`${where}: layout "${p.layout}" shows ${PAGE_CAP[p.layout]} image${PAGE_CAP[p.layout] === 1 ? '' : 's'} on the first page; the other ${images.length - PAGE_CAP[p.layout]} continue on later pages`);
  });

  // Testimonials and awards: only as given.
  list(doc.testimonials, 'testimonials', COUNTS.testimonials).forEach((t, i) => {
    const where = `testimonials[${i}]`;
    if (!isObj(t)) return void err(`${where}: must be an object with "quote" and "name"`);
    unknown(t, Object.keys(LIMITS.testimonial), where);
    text(t, 'quote', where, { required: true, limits: LIMITS.testimonial });
    text(t, 'name', where, { required: true, limits: LIMITS.testimonial });
    text(t, 'role', where, { limits: LIMITS.testimonial });
  });
  list(doc.awards, 'awards', COUNTS.awards).forEach((a, i) => {
    const where = `awards[${i}]`;
    if (!isObj(a)) return void err(`${where}: must be an object with a "title"`);
    unknown(a, Object.keys(LIMITS.award), where);
    text(a, 'title', where, { required: true, limits: LIMITS.award });
    text(a, 'issuer', where, { limits: LIMITS.award });
    text(a, 'year', where, { limits: LIMITS.award });
  });

  return { errors, warnings };
}
