// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import architect from './architect.mjs';
import illustrator from './illustrator.mjs';
import photographer from './photographer.mjs';
import designer from './designer.mjs';
import craftsperson from './craftsperson.mjs';

export const THEMES = Object.fromEntries([architect, illustrator, photographer, designer, craftsperson].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'architect';
