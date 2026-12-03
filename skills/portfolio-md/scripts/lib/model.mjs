// Turn a validated document into the model the renderers share:
// images resolved (embedded, sized), layouts planned, and every text field left raw.
// The renderers escape; this file never builds HTML.

import { resolveImage } from './images.mjs';
import { planProject } from './layout.mjs';
import { labels } from './i18n.mjs';
import { DEFAULT_THEME } from '../themes/index.mjs';
import { DEFAULT_PAPER } from './papers.mjs';

/** Build the render model. `baseDir` is the folder of the JSON file (local image paths start there). */
export function buildModel(doc, { baseDir } = {}) {
  const projects = doc.projects.map((p, i) => {
    const images = (p.images || []).map((img, j) => resolveImage(img, baseDir, `projects[${i}].images[${j}]`));
    return { ...p, index: i, images, plan: planProject(p, images) };
  });
  return {
    lang: doc.lang || 'en',
    theme: doc.theme || DEFAULT_THEME,
    paper: doc.paper || DEFAULT_PAPER,
    person: doc.person,
    cover: doc.cover ? resolveImage(doc.cover, baseDir, 'cover') : null,
    projects,
    testimonials: doc.testimonials || [],
    awards: doc.awards || [],
    t: labels(doc.lang),
  };
}

/** Every image in reading order with its project number and image number, for the contact sheet. */
export function allImages(model) {
  return model.projects.flatMap((p) => p.images.map((im, j) => ({ ...im, project: p, pn: p.index + 1, n: j + 1 })));
}

export const pad2 = (n) => String(n).padStart(2, '0');
