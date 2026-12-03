# Layouts

The engine picks a layout for each project from the number of images and their width-to-height ratios. The same images always give the same layout. Run `node "ENGINE" layouts portfolio.json` to see the result.

| Images | Layout | What it looks like |
| --- | --- | --- |
| 0 | `quote` | A text page. The project `quote` is set large; without one, the summary is. |
| 1, landscape (ratio 1.2 or more) | `hero` | The picture runs across the page, the text sits below. |
| 1, square or tall | `split` | Text on the left, the picture on the right. |
| 2 | `two-up` | Two pictures side by side. Each width follows its ratio, so nothing is cropped much. |
| 3 to 6 | `grid` | A grid shaped by the count and the ratios: a big picture with two small ones (3, mostly landscape), a row of tall ones (3 or 4, mostly portrait), 2 by 2 (4), 3 plus 2 (5), 3 by 2 (6). |
| 7 or more | `grid` + more pages | The first six go on the project page. The rest continue on picture-only pages, each laid out by the same rules. |

"Portrait" means a ratio of 0.9 or less. "Mostly portrait" means more than half the pictures are portrait.

## Override

Set `"layout"` on a project to force one. The engine checks the combination: `quote` needs a `quote` and at most one image; `hero`, `split` and `two-up` need images. A forced layout that holds fewer pictures than you gave continues on extra pages.

## Other pages

The deck also has a cover, an About page (when `person.about` is set), a Kind words page (when `testimonials` are given, three per page), an Awards page (when `awards` are given) and a closing contact page. The contact sheet shows every image, 15 to a page, numbered by project and picture (`03.02`).
