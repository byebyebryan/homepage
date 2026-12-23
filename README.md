# 爱折腾的老程 · ByeByeBryan

[byebyebryan.com](https://byebyebryan.com/) is my homepage. Read [《榆浦》](https://yupu.byebyebryan.com/), play the next move in [Gomoku2D](https://gomoku2d.byebyebryan.com/), or [try the Raster 90 watch face](https://byebyebryan.com/watch/).

The full [engineering portfolio](https://dev.byebyebryan.com/) lives in [its own repository](https://github.com/byebyebryan/byebyebryan.github.io).

## Local preview

Serve the static files from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the homepage](http://127.0.0.1:8000/) and [the watch](http://127.0.0.1:8000/watch/). The watch loads Raster 90’s artwork over HTTP. Without JavaScript, the page shows the reference dial and a link to the animation guide. The clock option uses the browser’s local time. Weather, steps and battery are examples.

## Homepage motion

Hover over a card or tab to one of its links to play the preview. Leaving
the card or pressing Escape restores the still. The board reveals moves
25–27 in order, the watch loops its weather icon, and the ocean plays to
moonlight and holds there.

On touch screens without hover, scrolling must settle for 350 ms. Only
the nearest eligible card plays, once per page visit. At the end of the
page, the ocean can play even if it cannot reach the centre. A tap still
opens the link directly. Reduced motion and disabled JavaScript keep the
stills. The preview GIF and video load only on demand.

With the preview server running, Playwright available to Node and its
Chromium browser installed, run `node scripts/check-previews.cjs`. No
browser dependencies are shipped with the site.

Keep the board SVG usable as a standalone image for the social card.
The homepage references its first 24 moves as a group and the final
three stones individually. When updating the SVG, CSS or preview script,
refresh its `?v=` value in `docs/index.html` with the first ten hex digits
of the file's SHA-256 digest.

The watch GIF is the same file as the portfolio's Raster 90 preview.
To rebuild the silent ocean clip, run the following against the Cubey
film credited in [NOTICE.txt](docs/assets/NOTICE.txt).

```sh
ffmpeg -ss 5 -i ocean-surface-film-capture-20261119.mp4 -t 3 -an \
  -vf scale=640:360:flags=lanczos,fps=24 -c:v libx264 -preset slow \
  -crf 26 -pix_fmt yuv420p -movflags +faststart docs/assets/ocean-sunset.mp4
```

## Updating the site

GitHub Pages serves `docs/` on `main`. The site has no build step. Keep the game diagram and both replay links on the same move. The fonts include subsets of the Chinese characters used here, so check new text in a browser without system CJK fonts. The watch artwork is published in the [Raster 90 visual guide](https://dev.byebyebryan.com/raster90/).

See the [asset credits and licenses](docs/assets/NOTICE.txt). 《榆浦》 and its artwork are © 2026 程宇. All rights reserved.

## Homepage link preview

`docs/assets/share.jpg` is the novel jacket shown on the page. Social previews
use the separate 1200 × 630 `home-card.png`. Its [source](scripts/home-card.html)
uses the homepage fonts and artwork and stays outside the published directory.
To refresh the PNG from the repository root with Playwright and Chromium installed:

```sh
playwright screenshot --browser=chromium --viewport-size=1200,630 \
  "file://$PWD/scripts/home-card.html" docs/assets/home-card.png
```

Check the lettering, board and dial before committing the generated image.
