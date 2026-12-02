| página | Perf (mediana; min–max) | SEO | FCP (s) | LCP (s) | TBT (ms) | CLS | SI (s) | JS transfer (KB) | peso total (KB) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 66 (58–71) | 92 | 0.9 | 14.8 | 369 | 0.030 | 0.9 | 189 | 7122 |
| `/en/games/spelling-bee/` | 73 (71–74) | 92 | 0.9 | 8.0 | 185 | 0.000 | 0.9 | 162 | 1677 |
| `/juegos/` | 56 (50–71) | 92 | 0.9 | 14.2 | 832 | 0.029 | 0.9 | 190 | 6184 |
| `/juegos/abeja-deletreadora/` | 65 (52–66) | 92 | 0.9 | 9.8 | 403 | 0.000 | 0.9 | 162 | 1682 |
| `/juegos/crucigramas/` | 72 (64–73) | 92 | 0.9 | 9.0 | 210 | 0.000 | 0.9 | 164 | 1806 |
| `/juegos/lluvia-de-palabras/` | 74 (74–75) | 92 | 0.9 | 7.1 | 160 | 0.000 | 0.9 | 163 | 1394 |

Detalle de la primera pasada de cada página:

- `/` (3 pasadas)
  - SEO fallidas: link-text
  - LCP (`lcp-breakdown-insight`): `div > a > div.card > img` — `<img alt="La torre de la ortografía" src="/images/games/spellTower.png">`
  - imágenes (`network-requests`, Image): 15 peticiones, 6886 KB transferidos
  - `image-delivery-insight`: Est savings of 6,680 KiB
- `/en/games/spelling-bee/` (3 pasadas)
  - SEO fallidas: link-text
  - LCP (`lcp-breakdown-insight`): `body > main > div.spelling-bee-wrapper` — `<div class="spelling-bee-wrapper">`
  - imágenes (`network-requests`, Image): 4 peticiones, 1469 KB transferidos
  - `image-delivery-insight`: Est savings of 1,214 KiB
- `/juegos/` (3 pasadas)
  - SEO fallidas: link-text
  - LCP (`lcp-breakdown-insight`): `div > a > div.card > img` — `<img alt="La torre de la ortografía" src="/images/games/spellTower.png">`
  - imágenes (`network-requests`, Image): 13 peticiones, 5925 KB transferidos
  - `image-delivery-insight`: Est savings of 5,729 KiB
- `/juegos/abeja-deletreadora/` (3 pasadas)
  - SEO fallidas: link-text
  - LCP (`lcp-breakdown-insight`): `body > main > div.spelling-bee-wrapper` — `<div class="spelling-bee-wrapper">`
  - imágenes (`network-requests`, Image): 4 peticiones, 1469 KB transferidos
  - `image-delivery-insight`: Est savings of 1,214 KiB
- `/juegos/crucigramas/` (3 pasadas)
  - SEO fallidas: link-text
  - LCP (`lcp-breakdown-insight`): `body > main > div.crossword-wrapper` — `<div class="crossword-wrapper">`
  - imágenes (`network-requests`, Image): 4 peticiones, 1590 KB transferidos
  - `image-delivery-insight`: Est savings of 1,279 KiB
- `/juegos/lluvia-de-palabras/` (3 pasadas)
  - SEO fallidas: link-text
  - LCP (`lcp-breakdown-insight`): `body > main > div.words-rain-wrapper` — `<div class="words-rain-wrapper">`
  - imágenes (`network-requests`, Image): 4 peticiones, 1181 KB transferidos
  - `image-delivery-insight`: Est savings of 869 KiB
