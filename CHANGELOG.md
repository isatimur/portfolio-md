# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `portfolio-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and builds the outputs.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `build`, `render`, `site`, `sheet`, `preview`, `layouts`, `pdf` and `themes`.
- Landscape print deck for A4, US Letter and 16:9, with a cover, an about page, project pages, kind words, awards and a contact page. The text shrinks to fit.
- One-page responsive site in a single HTML file, with a keyboard-accessible lightbox in plain JavaScript.
- Contact sheet with every picture numbered, fifteen to a page.
- Project layouts chosen from the image count and shapes: hero, split, two-up, grid and quote. Long galleries continue on extra pages.
- Local pictures are embedded as data URIs. The engine never fetches images.
- Five themes: architect, illustrator, photographer, designer and craftsperson.
- Six fictional examples with generated abstract artwork, one in Portuguese.
- Labels in English, Portuguese, Spanish, French and German. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/portfolio-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/portfolio-md/releases/tag/v0.1.0
