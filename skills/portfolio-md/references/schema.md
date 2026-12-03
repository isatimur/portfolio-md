# Portfolio JSON

One portfolio is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any field not listed here is an error.

## Top level

| Field | Required | What it holds |
| --- | --- | --- |
| `person` | yes | The person or studio. See below. |
| `projects` | yes | 1 to 24 projects. |
| `cover` | no | One image for the cover page and the top of the site. |
| `testimonials` | no | Up to 6 `{ quote, name, role? }`. Only words the user gave. |
| `awards` | no | Up to 12 `{ title, issuer?, year? }`. Only as given. |
| `theme` | no | `architect`, `illustrator`, `photographer`, `designer` or `craftsperson`. Default `architect`. See [themes.md](themes.md). |
| `paper` | no | `a4`, `letter` or `16x9`. All landscape. Default `a4`. |
| `lang` | no | Language tag. Default `en`. Printed labels exist for `en`, `pt`, `es`, `fr`, `de`. `ar`, `he`, `fa`, `ur` read right to left. |

## person

`name` (required, 80 characters), `role` (80), `tagline` (160), `location` (80), `about` (1200; a blank line starts a paragraph), `email`, `website`, `phone`.

## projects[]

| Field | Limit | Notes |
| --- | --- | --- |
| `title` | 100, required | |
| `client`, `role` | 80 | Shown as a small table. |
| `year` | text of 12 or a four-digit number | |
| `summary` | 400 | |
| `problem`, `approach`, `outcome` | 500 each | Shown as three labelled blocks. |
| `quote` | `{ text 400, name 80, role? }` | Only a quote the user gave. |
| `layout` | one of `hero`, `two-up`, `grid`, `split`, `quote` | Leave out and the engine chooses. See [layouts.md](layouts.md). |
| `images` | up to 24 | See below. |

## images

```json
{ "src": "photos/one.jpg", "alt": "What the picture shows", "caption": "Optional caption", "width": 1600, "height": 1067 }
```

- `src` is a local path relative to the JSON file (embedded into the output), an `https://` URL the user gave, or a base64 `data:image/...` URI. Allowed files: png, jpg, gif, webp, svg, avif. Each local file may be up to 8 MB.
- `alt` is required, 200 characters.
- `caption` is optional, 160 characters.
- `width` and `height` are optional for local files (the engine reads the file header) and needed for URL images, so the layout knows the shape. Without them a URL image counts as 3:2.
- The engine never downloads anything.

## Example

```json
{
  "lang": "en",
  "theme": "photographer",
  "paper": "16x9",
  "person": { "name": "Ilya Brandt", "role": "Photographer", "email": "ilya@example.com" },
  "projects": [
    {
      "title": "Salt Flats, Dawn",
      "year": 2024,
      "summary": "Three mornings on a salt flat.",
      "images": [
        { "src": "flats-1.jpg", "alt": "Dunes under a pale sun", "caption": "First morning" },
        { "src": "flats-2.jpg", "alt": "Dunes in orange light", "caption": "Second morning" },
        { "src": "flats-3.jpg", "alt": "Dunes in teal light", "caption": "Third morning" }
      ]
    }
  ]
}
```
