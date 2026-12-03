// Generate the abstract SVG artwork the examples use. It is plainly artwork, not photographs:
// flat shapes, drawn from a seeded random number generator, so the same run gives the same files.
// Run: npm run art      (writes examples/art/<set>/*.svg)
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outRoot = path.join(root, 'examples', 'art');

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
const f = (n) => Math.round(n * 10) / 10;
const pick = (r, list) => list[Math.floor(r() * list.length)];
const between = (r, a, b) => a + (b - a) * r();
const svg = (w, h, body, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''}${body}</svg>\n`;

/** A smooth closed blob around (cx, cy). */
function blob(r, cx, cy, rad, wobble = 0.25, n = 9) {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = rad * (1 - wobble / 2 + wobble * r());
    return [cx + Math.cos(a) * k, cy + Math.sin(a) * k];
  });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${f(mid(pts[n - 1], pts[0])[0])} ${f(mid(pts[n - 1], pts[0])[1])}`;
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(m[0])} ${f(m[1])}`;
  }
  return d + 'Z';
}

// ---- architect: line drawings, black on drawing-sheet grey ---------------------------------
const INK = '#141414';
const SHEET = '#efeee9';
function archPlan(r, w, h) {
  const m = 70;
  let b = '';
  const x0 = m, y0 = m, x1 = w - m, y1 = h - m;
  b += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="none" stroke="${INK}" stroke-width="10"/>`;
  b += `<rect x="${x0 + 14}" y="${y0 + 14}" width="${x1 - x0 - 28}" height="${y1 - y0 - 28}" fill="none" stroke="${INK}" stroke-width="2"/>`;
  const vx = f(between(r, x0 + (x1 - x0) * 0.3, x0 + (x1 - x0) * 0.55));
  const hy = f(between(r, y0 + (y1 - y0) * 0.35, y0 + (y1 - y0) * 0.65));
  b += `<path d="M${vx} ${y0}V${y1}M${vx} ${hy}H${x1}" stroke="${INK}" stroke-width="6" fill="none"/>`;
  b += `<path d="M${vx} ${hy + 90}A90 90 0 0 1 ${vx + 90} ${hy}" fill="none" stroke="${INK}" stroke-width="2"/>`;
  b += `<path d="M${x0 + 90} ${y1}A90 90 0 0 0 ${x0} ${y1 - 90}" fill="none" stroke="${INK}" stroke-width="2"/>`;
  for (let i = 0; i < 6; i++) b += `<rect x="${f(x0 + 60 + i * ((x1 - x0 - 120) / 5.4))}" y="${y0 - 5}" width="46" height="10" fill="${SHEET}" stroke="${INK}" stroke-width="2"/>`;
  for (let i = 0; i < 5; i++) b += `<path d="M${vx + 40 + i * 40} ${hy + 34}h24" stroke="${INK}" stroke-width="2"/>`;
  b += `<path d="M${x0} ${y1 + 30}H${x1}M${x0} ${y1 + 20}v20M${x1} ${y1 + 20}v20" stroke="${INK}" stroke-width="2" fill="none"/>`;
  return svg(w, h, b, SHEET);
}
function archElevation(r, w, h) {
  const gy = h * 0.82;
  let b = `<path d="M0 ${f(gy)}H${w}" stroke="${INK}" stroke-width="6"/>`;
  const floors = 2 + Math.floor(r() * 3);
  const bw = w * between(r, 0.55, 0.75);
  const x0 = (w - bw) / 2;
  const fh = (gy - h * 0.14) / floors;
  for (let i = 0; i < floors; i++) {
    const y = gy - (i + 1) * fh;
    b += `<rect x="${f(x0 + (i % 2) * 24)}" y="${f(y)}" width="${f(bw - (i % 2) * 48)}" height="${f(fh)}" fill="${i % 2 ? '#e1e0da' : SHEET}" stroke="${INK}" stroke-width="5"/>`;
    const n = 3 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) b += `<rect x="${f(x0 + 50 + k * ((bw - 100) / n))}" y="${f(y + fh * 0.25)}" width="${f((bw - 100) / n - 26)}" height="${f(fh * 0.5)}" fill="${INK}" opacity="${f(between(r, 0.12, 0.85))}"/>`;
  }
  b += `<path d="M${f(x0 - 30)} ${f(gy - floors * fh)}H${f(x0 + bw + 30)}" stroke="${INK}" stroke-width="9"/>`;
  for (let i = 0; i < 12; i++) b += `<path d="M${f(i * (w / 11))} ${f(gy + 6)}l-18 22" stroke="${INK}" stroke-width="2"/>`;
  return svg(w, h, b, SHEET);
}
function archSection(r, w, h) {
  let b = '';
  const levels = 3;
  const lh = (h * 0.72) / levels;
  const x0 = w * 0.12, x1 = w * 0.88, gy = h * 0.88;
  for (let i = 0; i <= levels; i++) b += `<rect x="${f(x0)}" y="${f(gy - i * lh - 14)}" width="${f(x1 - x0)}" height="14" fill="${INK}"/>`;
  b += `<path d="M${f(x0)} ${f(gy - levels * lh)}V${f(gy)}M${f(x1)} ${f(gy - levels * lh)}V${f(gy)}" stroke="${INK}" stroke-width="14"/>`;
  let d = '';
  for (let i = 0; i < levels; i++) for (let s = 0; s < 8; s++) d += `${s ? 'L' : 'M'}${f(x0 + 40 + s * 22 + (i % 2) * (x1 - x0 - 280))} ${f(gy - i * lh - 14 - s * (lh / 8.5))}h22`;
  b += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4"/>`;
  for (let i = 0; i < 40; i++) b += `<path d="M${f(x0 + 4)} ${f(gy + 4 + i * 2)}h0" stroke="${INK}"/>`;
  b += `<path d="M${f(x0 + (x1 - x0) * 0.5)} ${f(gy - levels * lh - 30)}l${f((x1 - x0) * 0.5 + 60)} ${f(lh * 0.5)}" stroke="${INK}" stroke-width="3" fill="none"/>`;
  b += `<circle cx="${f(x1 - 120)}" cy="${f(h * 0.14)}" r="${f(between(r, 30, 52))}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  return svg(w, h, b, SHEET);
}
function archAxon(r, w, h) {
  let b = '';
  const s = Math.min(w, h) / 9;
  const cube = (cx, cy, k, shade) => {
    const dx = k * 0.866, dy = k * 0.5;
    return `<path d="M${f(cx)} ${f(cy - k)}l${f(dx)} ${f(dy)}v${f(k)}l${f(-dx)} ${f(dy)}l${f(-dx)} ${f(-dy)}v${f(-k)}z" fill="${shade ? '#d7d6cf' : SHEET}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${f(cx)} ${f(cy)}v${f(k)}M${f(cx)} ${f(cy)}l${f(dx)} ${f(-dy)}M${f(cx)} ${f(cy)}l${f(-dx)} ${f(-dy)}" stroke="${INK}" stroke-width="3" fill="none"/>`;
  };
  const cx = w / 2, cy = h * 0.62;
  for (let i = 0; i < 9; i++) {
    const a = Math.floor(r() * 4) - 2, c = Math.floor(r() * 3) - 1, z = Math.floor(r() * 2);
    b += cube(cx + (a - c) * s * 0.866, cy + (a + c) * s * 0.5 - z * s, s * between(r, 0.9, 1.3), r() > 0.5);
  }
  b += `<path d="M${f(w * 0.08)} ${f(h * 0.9)}H${f(w * 0.92)}" stroke="${INK}" stroke-width="3"/>`;
  return svg(w, h, b, SHEET);
}
function archNight(r, w, h) {
  let b = '';
  const gy = h * 0.8;
  for (let i = 0; i < 7; i++) {
    const bw = between(r, w * 0.08, w * 0.16), bh = between(r, h * 0.25, h * 0.6), x = (i / 7) * w + between(r, 0, w * 0.05);
    b += `<rect x="${f(x)}" y="${f(gy - bh)}" width="${f(bw)}" height="${f(bh)}" fill="none" stroke="#f0efe9" stroke-width="3"/>`;
    for (let k = 0; k < 14; k++) if (r() > 0.45) b += `<rect x="${f(x + 10 + (k % 3) * (bw / 3.4))}" y="${f(gy - bh + 14 + Math.floor(k / 3) * (bh / 5.2))}" width="${f(bw / 5)}" height="${f(bh / 10)}" fill="#f0efe9"/>`;
  }
  b += `<path d="M0 ${f(gy)}H${w}" stroke="#f0efe9" stroke-width="4"/>`;
  return svg(w, h, b, '#141414');
}
const ARCH = { plan: archPlan, elevation: archElevation, section: archSection, axon: archAxon, night: archNight };

// ---- illustrator: friendly flat creatures ---------------------------------------------------
const POP = ['#ff4f7b', '#ffd23a', '#19b3a6', '#3a63ff', '#ff8a3d', '#8f5cff'];
const BGS = ['#fff1c9', '#d7f2ec', '#ffd9e2', '#d9e3ff', '#ffe5cf', '#e8dcff'];
const NAVY = '#1b1f5c';
function creature(r, w, h) {
  const bg = pick(r, BGS), body = pick(r, POP);
  let b = '';
  for (let i = 0; i < 14; i++) b += `<circle cx="${f(r() * w)}" cy="${f(r() * h)}" r="${f(between(r, 4, 14))}" fill="${pick(r, POP)}" opacity=".55"/>`;
  const cx = w / 2 + between(r, -w * 0.06, w * 0.06), cy = h * 0.55, rad = Math.min(w, h) * between(r, 0.28, 0.34);
  b += `<ellipse cx="${f(cx)}" cy="${f(cy + rad * 1.05)}" rx="${f(rad * 0.9)}" ry="${f(rad * 0.12)}" fill="${NAVY}" opacity=".18"/>`;
  for (const side of [-1, 1]) b += `<path d="M${f(cx + side * rad * 0.45)} ${f(cy + rad * 0.8)}l${f(side * rad * 0.1)} ${f(rad * 0.3)}h${f(side * rad * 0.28)}" stroke="${NAVY}" stroke-width="${f(rad * 0.07)}" stroke-linecap="round" fill="none"/>`;
  b += `<path d="${blob(r, cx, cy, rad, 0.16)}" fill="${body}" stroke="${NAVY}" stroke-width="${f(rad * 0.05)}" stroke-linejoin="round"/>`;
  for (let i = 0; i < 4; i++) b += `<circle cx="${f(cx + between(r, -rad * 0.6, rad * 0.6))}" cy="${f(cy + between(r, rad * 0.1, rad * 0.7))}" r="${f(between(r, rad * 0.06, rad * 0.12))}" fill="#fff" opacity=".45"/>`;
  const eye = (x) => `<circle cx="${f(x)}" cy="${f(cy - rad * 0.18)}" r="${f(rad * 0.16)}" fill="#fff" stroke="${NAVY}" stroke-width="${f(rad * 0.03)}"/><circle cx="${f(x + rad * 0.04)}" cy="${f(cy - rad * 0.16)}" r="${f(rad * 0.07)}" fill="${NAVY}"/>`;
  b += eye(cx - rad * 0.28) + eye(cx + rad * 0.28);
  b += `<path d="M${f(cx - rad * 0.14)} ${f(cy + rad * 0.12)}q${f(rad * 0.14)} ${f(rad * 0.18)} ${f(rad * 0.28)} 0" stroke="${NAVY}" stroke-width="${f(rad * 0.04)}" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M${f(cx - rad * 0.12)} ${f(cy - rad * 1.02)}q${f(rad * 0.12)} ${f(-rad * 0.35)} ${f(rad * 0.3)} ${f(-rad * 0.2)}" stroke="${NAVY}" stroke-width="${f(rad * 0.05)}" stroke-linecap="round" fill="none"/>`;
  return svg(w, h, b, bg);
}
function pattern(r, w, h) {
  const bg = pick(r, BGS);
  let b = '';
  for (let i = 0; i < 18; i++) b += `<path d="${blob(r, r() * w, r() * h, between(r, 30, 110), 0.5, 7)}" fill="${pick(r, POP)}" opacity=".9" stroke="${NAVY}" stroke-width="4"/>`;
  for (let i = 0; i < 26; i++) b += `<path d="M${f(r() * w)} ${f(r() * h)}l18 0M${f(r() * w)} ${f(r() * h)}l0 18" stroke="${NAVY}" stroke-width="4" stroke-linecap="round"/>`;
  return svg(w, h, b, bg);
}
function moon(r, w, h) {
  let b = '';
  for (let i = 0; i < 40; i++) b += `<circle cx="${f(r() * w)}" cy="${f(r() * h)}" r="${f(between(r, 2, 5))}" fill="#ffe27a"/>`;
  b += `<circle cx="${f(w * 0.5)}" cy="${f(h * 0.45)}" r="${f(w * 0.28)}" fill="#ffe27a" stroke="#fff" stroke-width="6"/><circle cx="${f(w * 0.6)}" cy="${f(h * 0.4)}" r="${f(w * 0.24)}" fill="#26307a"/>`;
  b += `<path d="M0 ${f(h * 0.85)}q${f(w * 0.25)} ${f(-h * 0.14)} ${f(w * 0.5)} 0t${f(w * 0.5)} 0V${h}H0z" fill="#ff4f7b"/>`;
  return svg(w, h, b, '#26307a');
}
const ILLU = { creature, pattern, moon };

// ---- photographer: soft abstract fields (vector gradients, not photographs) ----------------
function dunes(r, w, h, hue = 0) {
  const skies = [['#1d2b4f', '#f4a261'], ['#2a1f3d', '#e76f51'], ['#0f2a35', '#9bd1c4'], ['#30323d', '#e9c46a']];
  const [a, c] = skies[(hue + Math.floor(r() * 4)) % 4];
  let b = `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#s)"/>`;
  b += `<circle cx="${f(w * between(r, 0.3, 0.7))}" cy="${f(h * 0.5)}" r="${f(Math.min(w, h) * 0.09)}" fill="#fff" opacity=".85"/>`;
  const layers = 5;
  for (let i = 0; i < layers; i++) {
    const y = h * (0.52 + i * 0.1), amp = h * between(r, 0.03, 0.08), ph = r() * 6;
    let d = `M0 ${h}V${f(y)}`;
    for (let x = 0; x <= w; x += w / 12) d += `L${f(x)} ${f(y + Math.sin(x / (w / 4) + ph) * amp)}`;
    const t = i / (layers - 1);
    b += `<path d="${d}V${h}z" fill="${a}" opacity="${f(0.2 + t * 0.75)}"/>`;
  }
  return svg(w, h, b);
}
function bokeh(r, w, h) {
  let b = `<defs><radialGradient id="g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
  const cols = ['#ffb86b', '#ff7a90', '#8fd3ff', '#fff2b0'];
  for (let i = 0; i < 26; i++) b += `<circle cx="${f(r() * w)}" cy="${f(r() * h)}" r="${f(between(r, 14, 90))}" fill="${pick(r, cols)}" opacity="${f(between(r, 0.15, 0.7))}"/>`;
  b += `<rect width="${w}" height="${h}" fill="url(#g)" opacity=".08"/>`;
  return svg(w, h, b, '#0b0e17');
}
function streaks(r, w, h) {
  let b = '';
  for (let i = 0; i < 32; i++) {
    const y = r() * h, x0 = r() * w * 0.6;
    b += `<path d="M${f(x0)} ${f(y)}C${f(x0 + w * 0.3)} ${f(y + between(r, -80, 80))} ${f(x0 + w * 0.5)} ${f(y + between(r, -120, 120))} ${f(w)} ${f(y + between(r, -200, 200))}" fill="none" stroke="${pick(r, ['#f9c74f', '#f94144', '#90be6d', '#f8f9fa'])}" stroke-width="${f(between(r, 1, 6))}" opacity="${f(between(r, 0.2, 0.85))}"/>`;
  }
  return svg(w, h, b, '#06080d');
}
function room(r, w, h) {
  const wall = pick(r, ['#2b2f3a', '#3a3128', '#27363a']);
  let b = `<rect y="${f(h * 0.78)}" width="${w}" height="${f(h * 0.22)}" fill="#14161c"/>`;
  b += `<path d="M${f(w * 0.2)} 0L${f(w * 0.46)} ${f(h * 0.78)}H${f(w * 0.9)}L${f(w * 0.7)} 0z" fill="#f6e7b8" opacity=".5"/>`;
  b += `<rect x="${f(w * 0.12)}" y="${f(h * 0.2)}" width="${f(w * 0.26)}" height="${f(h * 0.4)}" fill="#0e1016" stroke="#f1efe6" stroke-width="3" opacity=".9"/>`;
  b += `<path d="M${f(w * 0.12)} ${f(h * 0.4)}h${f(w * 0.26)}M${f(w * 0.25)} ${f(h * 0.2)}v${f(h * 0.4)}" stroke="#f1efe6" stroke-width="2"/>`;
  b += `<rect x="${f(w * 0.6)}" y="${f(h * 0.62)}" width="${f(w * 0.2)}" height="${f(h * 0.16)}" rx="6" fill="#0a0b0f"/>`;
  return svg(w, h, b, wall);
}
const PHOTO = { dunes, bokeh, streaks, room };

// ---- designer: Swiss geometry --------------------------------------------------------------
const RED = '#e1251b';
function swiss(r, w, h, k = 0) {
  const bgs = ['#ffffff', '#101010', '#e1251b', '#f1efe8', '#1a3fa6', '#ffd400'];
  const bg = bgs[k % bgs.length];
  const fg = ['#101010', '#ffffff', '#ffffff', '#101010', '#ffffff', '#101010'][k % 6];
  const hot = [RED, RED, '#101010', RED, '#ffd400', RED][k % 6];
  let b = '';
  const u = Math.min(w, h) / 12;
  for (let i = 0; i < 4; i++) b += `<rect x="${f(u * (1 + i * 2.6))}" y="${f(h - u * 5 - i * u * 1.1)}" width="${f(u * 2)}" height="${f(u * 4 + i * u * 1.1)}" fill="${fg}"/>`;
  b += `<circle cx="${f(w * between(r, 0.55, 0.75))}" cy="${f(h * between(r, 0.3, 0.45))}" r="${f(u * between(r, 2.4, 3.4))}" fill="${hot}"/>`;
  b += `<rect x="${f(u)}" y="${f(u)}" width="${f(u * 5)}" height="${f(u * 0.5)}" fill="${fg}"/>`;
  for (let i = 0; i < 5; i++) b += `<rect x="${f(u)}" y="${f(u * 2 + i * u * 0.5)}" width="${f(u * (4 - i * 0.6))}" height="${f(u * 0.14)}" fill="${fg}" opacity=".9"/>`;
  if (r() > 0.4) b += `<path d="M${f(w - u * 5)} ${f(h - u)}h${f(u * 4)}v${f(-u * 4)}z" fill="${fg}"/>`;
  return svg(w, h, b, bg);
}
function swissGrid(r, w, h, k = 0) {
  const bg = ['#f1efe8', '#ffffff', '#101010'][k % 3];
  const fg = k % 3 === 2 ? '#ffffff' : '#101010';
  let b = '';
  const n = 8, cw = w / n, ch = h / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const t = r();
    const x = i * cw, y = j * ch;
    if (t < 0.18) b += `<circle cx="${f(x + cw / 2)}" cy="${f(y + ch / 2)}" r="${f(Math.min(cw, ch) * 0.4)}" fill="${RED}"/>`;
    else if (t < 0.4) b += `<rect x="${f(x + 4)}" y="${f(y + 4)}" width="${f(cw - 8)}" height="${f(ch - 8)}" fill="${fg}"/>`;
    else if (t < 0.55) b += `<path d="M${f(x)} ${f(y + ch)}L${f(x + cw)} ${f(y)}V${f(y + ch)}z" fill="${fg}"/>`;
    else if (t < 0.7) b += `<circle cx="${f(x + cw / 2)}" cy="${f(y + ch / 2)}" r="${f(Math.min(cw, ch) * 0.4)}" fill="none" stroke="${fg}" stroke-width="5"/>`;
  }
  return svg(w, h, b, bg);
}
const SWISS = { swiss, grid: swissGrid };

// ---- craftsperson: vessels and joinery -----------------------------------------------------
function vessel(r, w, h, k = 0) {
  const bgs = ['#d8cdb4', '#2f4a3c', '#b9a98a', '#e9e0cc', '#3b3a36'];
  const glaze = [['#2e5b44', '#7fa38a'], ['#c9a45a', '#f0dca0'], ['#f4efe2', '#d0c6ad'], ['#2d3a5c', '#6a7fb0'], ['#8a3b2a', '#c97b5b']];
  const bg = bgs[k % bgs.length];
  const [g1, g2] = glaze[(k + 1) % glaze.length];
  let b = `<defs><linearGradient id="v" x1="0" x2="1"><stop offset="0" stop-color="${g1}"/><stop offset=".45" stop-color="${g2}"/><stop offset="1" stop-color="${g1}"/></linearGradient></defs>`;
  const cx = w / 2, base = h * 0.8, top = h * 0.2;
  const pts = [[0.18, 0], [0.34, 0.12], [0.44, 0.35], [0.4, 0.6], [0.3, 0.8], [0.22, 1]].map(([x, y]) => [x * between(r, 0.85, 1.15), y]);
  const half = w * 0.5;
  let d = `M${f(cx - w * 0.14)} ${f(top)}`;
  const right = pts.map(([x, y]) => `${f(cx + x * half * 0.9)} ${f(top + y * (base - top))}`);
  const left = pts.map(([x, y]) => `${f(cx - x * half * 0.9)} ${f(top + y * (base - top))}`).reverse();
  d = `M${left[left.length - 1]}` + right.map((p) => `L${p}`).join('') + left.map((p) => `L${p}`).join('') + 'z';
  b += `<ellipse cx="${f(cx)}" cy="${f(base + 8)}" rx="${f(w * 0.26)}" ry="${f(h * 0.025)}" fill="#000" opacity=".22"/>`;
  b += `<path d="${d}" fill="url(#v)" stroke-linejoin="round"/>`;
  for (let i = 0; i < 3; i++) b += `<path d="M${f(cx - w * 0.4)} ${f(h * (0.36 + i * 0.1))}Q${f(cx)} ${f(h * (0.4 + i * 0.1))} ${f(cx + w * 0.4)} ${f(h * (0.36 + i * 0.1))}" stroke="${bg}" stroke-width="3" fill="none" opacity=".35"/>`;
  b += `<path d="M${f(cx - w * 0.14)} ${f(top)}h${f(w * 0.28)}" stroke="${g2}" stroke-width="8" stroke-linecap="round"/>`;
  return svg(w, h, b, bg);
}
function joinery(r, w, h) {
  let b = '';
  const board = ['#c89b62', '#b78650', '#d6ad78', '#a9773f'];
  const bw = w / 6;
  for (let i = 0; i < 6; i++) {
    b += `<rect x="${f(i * bw)}" y="0" width="${f(bw)}" height="${h}" fill="${pick(r, board)}"/>`;
    for (let k = 0; k < 14; k++) b += `<path d="M${f(i * bw + r() * bw)} 0Q${f(i * bw + r() * bw)} ${f(h / 2)} ${f(i * bw + r() * bw)} ${h}" stroke="#6b4423" stroke-width="1.6" fill="none" opacity="${f(between(r, 0.15, 0.4))}"/>`;
  }
  b += `<path d="M${f(w * 0.2)} ${f(h * 0.22)}h${f(w * 0.2)}v${f(h * 0.12)}h${f(w * 0.1)}v${f(-h * 0.12)}h${f(w * 0.2)}v${f(h * 0.56)}h${f(-w * 0.2)}v${f(-h * 0.12)}h${f(-w * 0.1)}v${f(h * 0.12)}h${f(-w * 0.2)}z" fill="#efe3c7" stroke="#2a2219" stroke-width="4" stroke-linejoin="round" opacity=".92"/>`;
  return svg(w, h, b);
}
const CRAFT = { vessel, joinery };

// ---- azulejo: blue and white tile motifs ---------------------------------------------------
const BLUE = '#1f4aa8';
function tile(r, w, h, k = 0) {
  const n = [1, 3, 4, 6][k % 4];
  const cw = w / n, ch = h / n;
  const motif = (x, y, s, v) => {
    const c = s / 2;
    let m = `<rect x="${f(x + 3)}" y="${f(y + 3)}" width="${f(s - 6)}" height="${f(s - 6)}" fill="#fbfbf6" stroke="${BLUE}" stroke-width="${f(s * 0.02)}"/>`;
    if (v === 0) for (let a = 0; a < 4; a++) m += `<ellipse cx="${f(x + c)}" cy="${f(y + c - s * 0.22)}" rx="${f(s * 0.09)}" ry="${f(s * 0.2)}" fill="${BLUE}" transform="rotate(${a * 90} ${f(x + c)} ${f(y + c)})"/>`;
    if (v === 1) { m += `<circle cx="${f(x + c)}" cy="${f(y + c)}" r="${f(s * 0.3)}" fill="none" stroke="${BLUE}" stroke-width="${f(s * 0.05)}"/><circle cx="${f(x + c)}" cy="${f(y + c)}" r="${f(s * 0.1)}" fill="${BLUE}"/>`; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) m += `<circle cx="${f(x + dx * s)}" cy="${f(y + dy * s)}" r="${f(s * 0.2)}" fill="${BLUE}"/>`; }
    if (v === 2) m += `<path d="M${f(x + c)} ${f(y + s * 0.12)}L${f(x + s * 0.88)} ${f(y + c)}L${f(x + c)} ${f(y + s * 0.88)}L${f(x + s * 0.12)} ${f(y + c)}z" fill="none" stroke="${BLUE}" stroke-width="${f(s * 0.04)}"/><circle cx="${f(x + c)}" cy="${f(y + c)}" r="${f(s * 0.14)}" fill="${BLUE}"/>`;
    if (v === 3) for (let a = 0; a < 8; a++) m += `<path d="M${f(x + c)} ${f(y + c)}q${f(s * 0.12)} ${f(-s * 0.25)} 0 ${f(-s * 0.38)}q${f(-s * 0.12)} ${f(s * 0.13)} 0 ${f(s * 0.38)}z" fill="${BLUE}" transform="rotate(${a * 45} ${f(x + c)} ${f(y + c)})"/>`;
    return m;
  };
  let b = '';
  const v0 = Math.floor(r() * 4);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) b += motif(i * cw, j * ch, Math.min(cw, ch), (v0 + ((i + j) % 2) + (k % 2)) % 4);
  return svg(w, h, b, '#f2efe3');
}
function band(r, w, h) {
  const s = h;
  let b = '';
  const n = Math.ceil(w / s);
  for (let i = 0; i < n; i++) {
    const x = i * s, c = s / 2;
    b += `<rect x="${f(x)}" y="0" width="${s}" height="${s}" fill="#fbfbf6" stroke="${BLUE}" stroke-width="3"/>`;
    b += `<path d="M${f(x + c)} ${f(s * 0.15)}Q${f(x + s * 0.85)} ${f(c)} ${f(x + c)} ${f(s * 0.85)}Q${f(x + s * 0.15)} ${f(c)} ${f(x + c)} ${f(s * 0.15)}z" fill="${BLUE}"/><circle cx="${f(x + c)}" cy="${f(c)}" r="${f(s * 0.08)}" fill="#fbfbf6"/>`;
  }
  return svg(w, h, b);
}
const AZUL = { tile, band };

// ---- the sets ------------------------------------------------------------------------------
const SETS = {
  'alder-rowe': [
    ['tidewater-plan', 1200, 800, (r, w, h) => ARCH.plan(r, w, h)],
    ['tidewater-elevation', 1200, 800, (r, w, h) => ARCH.elevation(r, w, h)],
    ['tidewater-section', 1200, 800, (r, w, h) => ARCH.section(r, w, h)],
    ['kiln-street', 1920, 1080, (r, w, h) => ARCH.night(r, w, h)],
    ['orchard-axon', 800, 1000, (r, w, h) => ARCH.axon(r, w, h)],
    ['orchard-elevation', 1200, 800, (r, w, h) => ARCH.elevation(r, w, h)],
    ...Array.from({ length: 8 }, (_, i) => [`lantern-${i + 1}`, [1200, 800, 800, 1200, 1000, 1200, 1000, 1200][i], [800, 1000, 1000, 800, 1000, 800, 800, 800][i], (r, w, h) => [ARCH.plan, ARCH.elevation, ARCH.axon, ARCH.section, ARCH.axon, ARCH.elevation, ARCH.plan, ARCH.section][i](r, w, h)]),
    ['pier-studio', 900, 1200, (r, w, h) => ARCH.axon(r, w, h)],
  ],
  'odalys-finch': [
    ...Array.from({ length: 4 }, (_, i) => [`hens-${i + 1}`, 1200, 800, (r, w, h) => ILLU.creature(r, w, h)]),
    ['zoo-1', 800, 1100, (r, w, h) => ILLU.creature(r, w, h)],
    ['zoo-2', 800, 1100, (r, w, h) => ILLU.pattern(r, w, h)],
    ['pocket-moon', 1000, 1000, (r, w, h) => ILLU.moon(r, w, h)],
    ...Array.from({ length: 5 }, (_, i) => [`soup-${i + 1}`, [1000, 1000, 1000, 1000, 1000][i], 1000, (r, w, h) => (i % 2 ? ILLU.pattern : ILLU.creature)(r, w, h)]),
  ],
  'ilya-brandt': [
    ...Array.from({ length: 3 }, (_, i) => [`flats-${i + 1}`, 800, 1200, (r, w, h) => PHOTO.dunes(r, w, h, i)]),
    ['night-shift', 2400, 1000, (r, w, h) => PHOTO.streaks(r, w, h)],
    ...Array.from({ length: 4 }, (_, i) => [`rooms-${i + 1}`, 800, 1000, (r, w, h) => PHOTO.room(r, w, h)]),
    ['harbour-1', 1500, 1000, (r, w, h) => PHOTO.bokeh(r, w, h)],
    ['harbour-2', 1500, 1000, (r, w, h) => PHOTO.dunes(r, w, h, 2)],
    ['orchard', 900, 1200, (r, w, h) => PHOTO.bokeh(r, w, h)],
  ],
  'nils-lund': [
    ...Array.from({ length: 6 }, (_, i) => [`fjord-${i + 1}`, 1000, 1000, (r, w, h) => SWISS.swiss(r, w, h, i)]),
    ['mill-1', 1200, 800, (r, w, h) => SWISS.grid(r, w, h, 0)],
    ['mill-2', 800, 1100, (r, w, h) => SWISS.swiss(r, w, h, 3)],
    ['mill-3', 1200, 800, (r, w, h) => SWISS.swiss(r, w, h, 2)],
    ['common-ground', 1920, 1080, (r, w, h) => SWISS.grid(r, w, h, 1)],
    ...Array.from({ length: 7 }, (_, i) => [`tidal-${i + 1}`, [1000, 1000, 800, 1000, 1000, 1000, 1600][i], [1000, 1000, 1000, 1000, 1000, 1000, 900][i], (r, w, h) => (i % 3 === 2 ? SWISS.grid : SWISS.swiss)(r, w, h, i + 1)]),
  ],
  'edda-marsh': [
    ...Array.from({ length: 4 }, (_, i) => [`saltglaze-${i + 1}`, 1000, 1000, (r, w, h) => CRAFT.vessel(r, w, h, i)]),
    ['bowls-1', 1200, 900, (r, w, h) => CRAFT.vessel(r, w, h, 3)],
    ['bowls-2', 1200, 900, (r, w, h) => CRAFT.vessel(r, w, h, 1)],
    ['kitchen-wall', 1800, 900, (r, w, h) => CRAFT.joinery(r, w, h)],
    ...Array.from({ length: 3 }, (_, i) => [`jugs-${i + 1}`, 800, 1100, (r, w, h) => CRAFT.vessel(r, w, h, i + 2)]),
    ['kiln-day', 900, 1200, (r, w, h) => CRAFT.joinery(r, w, h)],
  ],
  'ines-calado': [
    ['rua-flores-1', 1200, 900, (r, w, h) => AZUL.tile(r, w, h, 2)],
    ['rua-flores-2', 1200, 900, (r, w, h) => AZUL.tile(r, w, h, 3)],
    ['rua-flores-3', 1200, 900, (r, w, h) => AZUL.tile(r, w, h, 1)],
    ['rua-flores-4', 1200, 900, (r, w, h) => AZUL.tile(r, w, h, 0)],
    ['cafe-friso', 2000, 500, (r, w, h) => AZUL.band(r, w, h)],
    ['cafe-painel', 1000, 1000, (r, w, h) => AZUL.tile(r, w, h, 2)],
    ['escola-1', 800, 1000, (r, w, h) => AZUL.tile(r, w, h, 0)],
    ['escola-2', 800, 1000, (r, w, h) => AZUL.tile(r, w, h, 1)],
    ['escola-3', 800, 1000, (r, w, h) => AZUL.tile(r, w, h, 3)],
    ['fonte', 1800, 1000, (r, w, h) => AZUL.tile(r, w, h, 3)],
  ],
};

rmSync(outRoot, { recursive: true, force: true });
let count = 0;
let bytes = 0;
for (const [set, list] of Object.entries(SETS)) {
  mkdirSync(path.join(outRoot, set), { recursive: true });
  list.forEach(([name, w, h, make], i) => {
    const r = rng(1000 + [...set].reduce((a, c) => a + c.charCodeAt(0), 0) * 31 + i * 7919);
    const text = make(r, w, h);
    writeFileSync(path.join(outRoot, set, `${name}.svg`), text);
    count++;
    bytes += text.length;
  });
}
console.log(`wrote ${count} SVG files (${Math.round(bytes / 1024)} KB) into examples/art/`);
