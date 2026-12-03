// Project layouts, chosen from the image count and the aspect ratios.
// Pure functions: the same images always give the same layout.
//
//   0 images                 quote   text-led page, with the quote if there is one
//   1 landscape image        hero    the picture across the page, text below
//   1 square or tall image   split   text beside the picture
//   2 images                 two-up  two pictures side by side, widths follow the ratios
//   3 or more                grid    up to six per page; the rest continue on later pages

export const LAYOUTS = ['hero', 'two-up', 'grid', 'split', 'quote'];
export const LANDSCAPE_FROM = 1.2; // width / height at or above this is landscape
export const PORTRAIT_TO = 0.9; // at or below this is portrait
export const PAGE_CAP = { hero: 1, split: 1, quote: 1, 'two-up': 2, grid: 6 };
export const GRID_MAX = PAGE_CAP.grid;

export function orientation(aspect) {
  return aspect >= LANDSCAPE_FROM ? 'landscape' : aspect <= PORTRAIT_TO ? 'portrait' : 'square';
}

/** The layout for a list of aspect ratios. */
export function chooseLayout(aspects) {
  if (aspects.length === 0) return 'quote';
  if (aspects.length === 1) return aspects[0] >= LANDSCAPE_FROM ? 'hero' : 'split';
  if (aspects.length === 2) return 'two-up';
  return 'grid';
}

const mostlyPortrait = (aspects) => aspects.filter((a) => a <= PORTRAIT_TO).length * 2 > aspects.length;

/** The grid shape for 1 to 6 images: s1 s2 f3 r3 s4 r4 g5 g6. */
export function gridShape(aspects) {
  const n = aspects.length;
  if (n <= 2) return `s${Math.max(n, 1)}`;
  if (n === 3) return mostlyPortrait(aspects) ? 'r3' : 'f3';
  if (n === 4) return mostlyPortrait(aspects) ? 'r4' : 's4';
  return n === 5 ? 'g5' : 'g6';
}

/**
 * Plan the pages of one project. `images` are resolved images (with .aspect).
 * Returns [{ layout, images: [index...], cont }]: the first page carries the text;
 * later pages ("cont") carry only pictures.
 */
export function planProject(project, images = project.images || []) {
  const aspects = images.map((i) => i.aspect);
  const first = project.layout || chooseLayout(aspects);
  const cap = PAGE_CAP[first];
  const pages = [{ layout: first, images: images.slice(0, cap).map((_, i) => i), cont: false }];
  for (let at = cap; at < images.length; at += GRID_MAX) {
    const idx = images.slice(at, at + GRID_MAX).map((_, i) => at + i);
    pages.push({ layout: chooseLayout(idx.map((i) => aspects[i])), images: idx, cont: true });
  }
  return pages;
}
