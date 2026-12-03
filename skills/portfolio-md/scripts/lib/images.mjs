// Images: check the source, read local files into data URIs, and find the size.
// The engine never fetches anything. A local path is read from disk and embedded;
// an https URL or a data URI the user gave is used as it is.

import fs from 'node:fs';
import path from 'node:path';

export const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
};
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const DEFAULT_ASPECT = 1.5;

const DATA_URI = /^data:image\/(png|jpe?g|gif|webp|svg\+xml|avif);base64,[A-Za-z0-9+/=]+$/;
const HTTP_URL = /^https?:\/\/[^\s"'<>]+$/i;
const SCHEME = /^[a-z][a-z0-9+.-]+:/i; // two letters or more, so "C:\" is a path

/** 'data', 'url' or 'file'; 'bad' for any other scheme, such as javascript: or file:. */
export function srcKind(src) {
  if (typeof src !== 'string' || !src.trim()) return 'bad';
  const s = src.trim();
  if (/^data:/i.test(s)) return DATA_URI.test(s) ? 'data' : 'bad';
  if (/^https?:/i.test(s)) return HTTP_URL.test(s) ? 'url' : 'bad';
  if (SCHEME.test(s) || s.startsWith('//')) return 'bad';
  return MIME[path.extname(s).toLowerCase()] ? 'file' : 'bad';
}

/** Width and height from the file header, or null when the format is not read. */
export function imageSize(buf, mime) {
  try {
    if (mime === 'image/png' && buf.length > 24) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    if (mime === 'image/gif' && buf.length > 10) return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
    if (mime === 'image/jpeg') {
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) { i++; continue; }
        const m = buf[i + 1];
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
        i += 2 + buf.readUInt16BE(i + 2);
      }
      return null;
    }
    if (mime === 'image/webp' && buf.length > 30 && buf.toString('latin1', 8, 12) === 'WEBP') {
      const kind = buf.toString('latin1', 12, 16);
      if (kind === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
      if (kind === 'VP8L') {
        const b = buf.readUInt32LE(21);
        return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
      }
      if (kind === 'VP8X') return { w: buf.readUIntLE(24, 3) + 1, h: buf.readUIntLE(27, 3) + 1 };
    }
    if (mime === 'image/svg+xml') {
      const head = buf.toString('utf8', 0, 4096);
      const tag = head.match(/<svg\b[^>]*>/i)?.[0] || '';
      const vb = tag.match(/viewBox\s*=\s*["']\s*[-\d.eE]+[ ,]+[-\d.eE]+[ ,]+([\d.eE]+)[ ,]+([\d.eE]+)/i);
      if (vb) return { w: Number(vb[1]), h: Number(vb[2]) };
      const w = tag.match(/\swidth\s*=\s*["']([\d.]+)(px)?["']/i);
      const h = tag.match(/\sheight\s*=\s*["']([\d.]+)(px)?["']/i);
      if (w && h) return { w: Number(w[1]), h: Number(h[1]) };
    }
  } catch {
    /* fall through to null */
  }
  return null;
}

const positive = (n) => typeof n === 'number' && Number.isFinite(n) && n > 0;

/**
 * Resolve one image object to what the renderers need:
 * { src, alt, caption, w, h, aspect, embedded }.
 * Throws a plain error that names the image and says how to fix it.
 */
export function resolveImage(img, baseDir, where = 'image') {
  const kind = srcKind(img.src);
  let src = String(img.src).trim();
  let size = null;
  if (kind === 'bad') {
    throw new Error(`${where}: "src" must be a local file (.png .jpg .gif .webp .svg .avif), an https URL, or a base64 image data URI`);
  }
  if (kind === 'file') {
    const file = path.resolve(baseDir || process.cwd(), src);
    let buf;
    try {
      const stat = fs.statSync(file);
      if (!stat.isFile()) throw new Error('not a file');
      if (stat.size > MAX_IMAGE_BYTES) throw new Error(`${(stat.size / 1048576).toFixed(1)} MB; the limit is ${MAX_IMAGE_BYTES / 1048576} MB, so resize it first`);
      buf = fs.readFileSync(file);
    } catch (e) {
      const why = e.code === 'ENOENT' ? 'no such file' : e.message;
      throw new Error(`${where}: cannot read ${src}: ${why}`);
    }
    const mime = MIME[path.extname(file).toLowerCase()];
    size = imageSize(buf, mime);
    src = `data:${mime};base64,${buf.toString('base64')}`;
  } else if (kind === 'data') {
    const mime = src.slice(5, src.indexOf(';'));
    size = imageSize(Buffer.from(src.slice(src.indexOf(',') + 1), 'base64'), mime);
  }
  let w = positive(img.width) ? img.width : size?.w;
  let h = positive(img.height) ? img.height : size?.h;
  const aspect = positive(w) && positive(h) ? w / h : DEFAULT_ASPECT;
  if (!(positive(w) && positive(h))) { w = DEFAULT_ASPECT * 1000; h = 1000; }
  return {
    src,
    alt: String(img.alt ?? ''),
    caption: img.caption ? String(img.caption) : '',
    w,
    h,
    aspect: Math.round(aspect * 1000) / 1000,
    embedded: kind !== 'url',
  };
}
