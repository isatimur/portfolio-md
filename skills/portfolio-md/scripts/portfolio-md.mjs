#!/usr/bin/env node
// portfolio-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderDeck, renderSite, renderSheet, renderPreview, defaultPreviewThemes } from './lib/render.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';
import { buildModel } from './lib/model.mjs';
import { planProject } from './lib/layout.mjs';

export const VERSION = '0.1.0';

const HELP = `portfolio-md ${VERSION}: your projects and pictures to a portfolio PDF and a one-page site

Usage:
  portfolio-md validate <portfolio.json>
  portfolio-md build    <portfolio.json> [--theme <id>] [--paper a4|letter|16x9] [--out-dir <dir>]
                        writes portfolio.html, site.html (the one-page site), contact-sheet.html,
                        and the two PDFs when Playwright is installed
  portfolio-md render   <portfolio.json> [--theme <id>] [--paper <id>] [--out portfolio.html]   print deck
  portfolio-md site     <portfolio.json> [--theme <id>] [--out site.html]                        one-page site
  portfolio-md sheet    <portfolio.json> [--theme <id>] [--paper <id>] [--out contact-sheet.html]
  portfolio-md preview  <portfolio.json> [--themes a,b,c] [--paper <id>] [--out previews.html]
  portfolio-md layouts  <portfolio.json>                                                           which layout each project gets
  portfolio-md pdf      <file.html> [--out file.pdf]                                               (needs Playwright)
  portfolio-md themes   [--json]
  portfolio-md help | --version

Themes: ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Paper:  ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER}; all landscape)
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Image paths in the JSON are relative to the JSON file. Local images are embedded; nothing is fetched.
Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readDoc(file) {
  if (!file) throw new UsageError('Missing the portfolio JSON file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate, print warnings, throw with every error listed. Returns the document and its folder. */
function checked(file) {
  const doc = readDoc(file);
  const baseDir = path.dirname(path.resolve(file));
  const { errors, warnings } = validate(doc, { baseDir });
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return { doc, baseDir };
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: work.json -> work-site.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

const kb = (s) => `${Math.round(Buffer.byteLength(s) / 1024)} KB`;

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  const theme = () => option(args.theme, THEME_IDS, 'theme');
  const paper = () => option(args.paper, PAPER_IDS, 'paper');
  const outFile = (def) => (typeof args.out === 'string' ? args.out : def);
  switch (cmd) {
    case 'validate': {
      checked(file);
      process.stdout.write(`ok: ${file} is valid\n`);
      return;
    }
    case 'render': {
      const { doc, baseDir } = checked(file);
      const t = theme();
      const p = paper();
      const out = outFile(nextTo(file, '.html'));
      const html = renderDeck(doc, { theme: t, paper: p, baseDir, webfonts });
      write(out, html);
      process.stdout.write(`wrote ${out}: print deck, theme ${t || doc.theme || DEFAULT_THEME}, ${PAPERS[p || doc.paper || DEFAULT_PAPER].label}, ${kb(html)}\n`);
      return;
    }
    case 'site': {
      const { doc, baseDir } = checked(file);
      const t = theme();
      const out = outFile(nextTo(file, '-site.html'));
      const html = renderSite(doc, { theme: t, baseDir, webfonts });
      write(out, html);
      process.stdout.write(`wrote ${out}: one-page site, theme ${t || doc.theme || DEFAULT_THEME}, ${kb(html)}\n`);
      return;
    }
    case 'sheet': {
      const { doc, baseDir } = checked(file);
      const t = theme();
      const p = paper();
      const out = outFile(nextTo(file, '-contact-sheet.html'));
      const html = renderSheet(doc, { theme: t, paper: p, baseDir, webfonts });
      write(out, html);
      process.stdout.write(`wrote ${out}: contact sheet, theme ${t || doc.theme || DEFAULT_THEME}, ${PAPERS[p || doc.paper || DEFAULT_PAPER].label}, ${kb(html)}\n`);
      return;
    }
    case 'build': {
      const { doc, baseDir } = checked(file);
      const t = theme();
      const p = paper();
      const dir = typeof args['out-dir'] === 'string' ? args['out-dir'] : path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + '-out');
      const files = {
        'portfolio.html': renderDeck(doc, { theme: t, paper: p, baseDir, webfonts }),
        'site.html': renderSite(doc, { theme: t, baseDir, webfonts }),
        'contact-sheet.html': renderSheet(doc, { theme: t, paper: p, baseDir, webfonts }),
      };
      for (const [name, html] of Object.entries(files)) {
        write(path.join(dir, name), html);
        process.stdout.write(`wrote ${path.join(dir, name)} (${kb(html)})\n`);
      }
      const { findPlaywright } = await import('./lib/pdf.mjs');
      if (!findPlaywright()) {
        process.stdout.write('note: Playwright is not installed, so no PDF was written. Open portfolio.html in a browser and print to PDF (margins: none, background graphics: on).\n');
        return;
      }
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      for (const name of ['portfolio', 'contact-sheet']) {
        const { pages } = await htmlToPdf(path.join(dir, `${name}.html`), path.join(dir, `${name}.pdf`));
        process.stdout.write(`wrote ${path.join(dir, `${name}.pdf`)}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      }
      return;
    }
    case 'preview': {
      const { doc, baseDir } = checked(file);
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : defaultPreviewThemes(doc);
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const out = outFile(nextTo(file, '-previews.html'));
      write(out, renderPreview(doc, { themes, paper: paper(), baseDir, webfonts }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'layouts': {
      const { doc, baseDir } = checked(file);
      const m = buildModel(doc, { baseDir });
      for (const p of m.projects) {
        const pages = planProject(p, p.images);
        process.stdout.write(`${String(p.index + 1).padStart(2, '0')} ${p.title}: ${pages.map((pg) => `${pg.layout}(${pg.images.length})`).join(' + ')}\n`);
      }
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = outFile(file.replace(/\.html?$/i, '') + '.pdf');
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(13)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
