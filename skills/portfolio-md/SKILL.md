---
name: portfolio-md
description: Turn a person's or studio's projects and pictures into a landscape portfolio PDF, a one-page responsive site with a lightbox, and a contact sheet, all from one JSON file. Use when the user wants a portfolio, a client deck, a case-study PDF, a one-page portfolio site, or a contact sheet for an architect, illustrator, photographer, designer or maker.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/portfolio-md/
  repository: https://github.com/isatimur/portfolio-md
---

# portfolio-md

Turn the user's projects and pictures into three files: a landscape print deck (for PDF), a one-page site to send to clients, and a contact sheet. The engine picks a layout for each project from its image count and shapes.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/portfolio-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/portfolio-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/portfolio-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/portfolio-md.mjs`.

## Rules

- **Never invent facts.** Use only the names, clients, years, roles and results the user gives. Ask for what is missing.
- **Never invent pictures.** Use only image files, URLs or data URIs the user gives. Never fetch, search for or generate images to fill a gap. A project without pictures is fine: it gets a text page.
- **Testimonials and awards only as given.** Leave `testimonials`, `awards` and a project `quote` out unless the user supplied the exact words.
- **Keep the user's words.** Fix spelling and tidy lists. Do not add claims, numbers or slogans.
- **Write alt text for every image.** Describe what the picture shows. Ask the user if you cannot see it.
- **Keep the user's files.** Do not overwrite or delete their images or notes.
- Write in the user's language. Set `lang` (`en`, `pt`, `es`, `fr` and `de` have printed labels; `ar`, `he`, `fa`, `ur` read right to left).

## Workflow

### 1. Collect the details

Ask in one message for what you lack: the name (person or studio), role, a one-line tagline, contact details, a short bio, and for each project the title, client, year, role, a summary and (optional) problem, approach and outcome, plus its pictures with a caption each. Ask which pictures go with which project. Ask for the paper (A4 by default, US Letter, or 16:9).

If the user says "no questions", take the defaults: theme `architect`, paper `a4`, only the facts you have. Say which defaults you took.

### 2. Write the JSON

Write `portfolio.json` next to the user's images. Image paths are relative to the JSON file. Every field is in [references/schema.md](references/schema.md).

```json
{
  "lang": "en",
  "theme": "architect",
  "paper": "a4",
  "person": { "name": "Studio Name", "role": "Architecture studio", "email": "hello@example.com" },
  "projects": [
    {
      "title": "Tidewater House",
      "client": "A private family",
      "year": 2024,
      "summary": "A family house on a tidal estuary.",
      "images": [{ "src": "photos/tidewater-1.jpg", "alt": "The house seen from the estuary at low tide", "caption": "South side" }]
    }
  ]
}
```

### 3. Validate

```bash
node "ENGINE" validate portfolio.json
node "ENGINE" layouts portfolio.json
```

Fix every error. Read the warnings: they flag long text, missing sizes for URL images and unused layouts. `layouts` shows which layout each project gets. The rules are in [references/layouts.md](references/layouts.md).

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render three themes side by side and ask the user to pick. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview portfolio.json --out previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows. Use `--themes a,b,c` to choose which three.

### 5. Build and open

```bash
node "ENGINE" build portfolio.json --theme architect --paper a4 --out-dir portfolio-out
```

This writes `portfolio.html` (print deck), `site.html` (the one-page site), `contact-sheet.html`, and the two PDFs when Playwright is installed. To print without Playwright: open `portfolio.html`, print, margins "None", "Background graphics" on, scale 100%. Single outputs: `render`, `site`, `sheet`; `pdf file.html` prints one file.

Open `site.html` and test the lightbox: click a picture, use the arrow keys, press Escape.

## Report back

Tell the user the output folder, the theme, the paper, the page count, and any warnings. Mention the site file is one self-contained HTML page they can upload or email. Keep it short.

## Troubleshooting

- **A local image is "not found".** Paths are relative to the JSON file, not to where you run the command.
- **The file is large.** Local images are embedded as data URIs. Resize photos to about 2000 px on the long side first. Each image is limited to 8 MB.
- **A URL image looks cropped wrongly.** Add `width` and `height` to it. The engine never downloads images, so it cannot read the shape.
- **Text looks small.** The project text is long, so the page shrank it to fit. Cut the text.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.

## Related skills

When the job grows past portfolio-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/portfolio-md.

- `resume-md`, when the portfolio goes with a CV: `/plugin install resume-md@artifacts`
- `bizcard-md`, when the designer needs business cards: `/plugin install bizcard-md@artifacts`
- `exhibit-md`, when the work goes into an exhibition: `/plugin install exhibit-md@artifacts`

From other collections:

- `impeccable` from pbakaus/impeccable, when the portfolio's one-page site needs a design polish: `npx skills add pbakaus/impeccable --skill impeccable`
