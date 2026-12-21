# KORENART PRESS — four-language storefront

A single static page that shows the whole KorenArt / KORENART PRESS catalogue in
**Korean · English · Japanese · Chinese**. Switching the language switches the
titles, descriptions, category names, price and currency line, cover artwork and
preview images. Every "buy" button goes to the storefront that actually sells the
item — Littly (KR), Payhip (EN/CN), BOOTH (JP).

- `index.html` — shell
- `assets/css/site.css` — styles (mobile first, no framework)
- `assets/js/app.js` — language state, filtering, search, product modal
- `assets/data/catalog.js` — the catalogue: 57 products, 4 languages, prices, links
- `assets/covers`, `assets/previews` — optimised WebP from the product build folders

Built by `work/store-build/extract.py` + `work/store-build/build.py` from the
product sources in `ebooks/` and `digital-products/`: titles and tables of
contents are read out of the same files that produced the books, kit copy out of
the kits' own tool pages, prices from the live storefronts.

## Honest language labels

A product carries only the languages it really ships in:

| Group | Editions |
|---|---|
| Business & investing e-books (10) | KR · EN · JP · CN |
| New titles (5) | KR · EN · JP · CN |
| Fairy tales (11) + daily conversation audiobook | KR · EN · JP · CN |
| Health & cooking e-books (8), stock chart book | KR · EN |
| Business kits (21) | KR · EN |

When a visitor reads in a language the product does not ship in, the page says so
and still shows the translated title, summary and the buyer's actual options.

## Deploy

GitHub Pages, branch `main`, root. No build step on the server.
