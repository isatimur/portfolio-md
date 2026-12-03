# portfolio-md

[![CI](https://github.com/isatimur/portfolio-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/portfolio-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/portfolio-md)](https://github.com/isatimur/portfolio-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/portfolio-md/)

Give your agent your projects and pictures, get a portfolio PDF and a one-page site to send to clients.

![A fan of portfolio covers in five themes: architect, illustrator, photographer, designer and craftsperson](site/shots/ilya-brandt-cover.jpg)

portfolio-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/portfolio-md/

## What it does

- Turns a list of projects and pictures into one JSON file, and the JSON into three files: a landscape PDF deck (A4, US Letter or 16:9), a one-page responsive site, and a contact sheet.
- Picks a layout for each project from its image count and shapes: hero, split, two-up, grid or quote. The rule is tested.
- Embeds local pictures into the files. It never fetches, searches for or invents a picture, a testimonial or an award.
- Has a lightbox you can use from the keyboard, plain JavaScript, no libraries.
- Ships five themes, each with its own type and layout: architect, illustrator, photographer, designer, craftsperson.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu. Labels exist in English, Portuguese, Spanish, French and German.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/portfolio-md
/plugin install portfolio-md@portfolio-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/portfolio-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/portfolio-md build portfolio.json --out-dir out
```

## Ask your agent

> Make me a portfolio from the folder `work/`. Four projects. Use the dark gallery look, and make a PDF for A4.

The skill will:

1. Ask for the details it does not have yet, and what each picture shows.
2. Write a JSON file next to your pictures.
3. Validate it and show which layout each project gets.
4. Show three themes side by side, so you can pick one.
5. Build the PDF, the site and the contact sheet.

## Themes

| | |
| --- | --- |
| ![Architect theme](site/shots/alder-rowe-page.jpg) **architect**: monochrome drawing sheet | ![Illustrator theme](site/shots/odalys-finch-page.jpg) **illustrator**: playful, sticker labels |
| ![Photographer theme](site/shots/ilya-brandt-page.jpg) **photographer**: dark gallery | ![Designer theme](site/shots/nils-lund-page.jpg) **designer**: Swiss grid |
| ![Craftsperson theme](site/shots/edda-marsh-page.jpg) **craftsperson**: warm paper | ![A Portuguese example](site/shots/ines-calado-page.jpg) **em português**: labels follow the language |

The pictures in the examples are generated abstract artwork, not photographs. More in [skills/portfolio-md/references/themes.md](skills/portfolio-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/portfolio-md.mjs <command>`.

```text
portfolio-md validate <portfolio.json>
portfolio-md build    <portfolio.json> [--theme <id>] [--paper a4|letter|16x9] [--out-dir <dir>]
portfolio-md render   <portfolio.json> [--out portfolio.html]       # print deck
portfolio-md site     <portfolio.json> [--out site.html]            # one-page site
portfolio-md sheet    <portfolio.json> [--out contact-sheet.html]
portfolio-md preview  <portfolio.json> [--themes a,b,c]
portfolio-md layouts  <portfolio.json>
portfolio-md pdf      <file.html> [--out file.pdf]                  # only when Playwright is installed
portfolio-md themes
```

Image paths in the JSON are relative to the JSON file. The input format is in [skills/portfolio-md/references/schema.md](skills/portfolio-md/references/schema.md) and [schema/portfolio-md.schema.json](schema/portfolio-md.schema.json). The layout rules are in [skills/portfolio-md/references/layouts.md](skills/portfolio-md/references/layouts.md). The examples in [examples/](examples/) are fictional.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints one page per deck page (needs Playwright)
npm run art          # regenerate the example artwork in examples/art/
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
