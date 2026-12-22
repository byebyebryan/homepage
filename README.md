# 爱折腾的老程 · ByeByeBryan

[byebyebryan.com](https://byebyebryan.com/) is my homepage. Read [《榆浦》](https://yupu.byebyebryan.com/), play the next move in [Gomoku2D](https://gomoku2d.byebyebryan.com/), or [try the Raster 90 watch face](https://byebyebryan.com/watch/).

The full [engineering portfolio](https://dev.byebyebryan.com/) lives in [its own repository](https://github.com/byebyebryan/byebyebryan.github.io).

## Local preview

Serve the static files from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the homepage](http://127.0.0.1:8000/) and [the watch](http://127.0.0.1:8000/watch/). The watch loads Raster 90’s artwork over HTTP. Without JavaScript, the page shows the reference dial and a link to the animation guide. The clock option uses the browser’s local time. Weather, steps and battery are examples.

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
