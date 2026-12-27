# MusicGeek · landing

Static landing page for **MusicGeek**, the macOS menu bar app that checks whether your music is really lossless. Designed and developed by Croscat Studio.

No build step: plain HTML, CSS and JS.

## Structure

```
index.html            the page
css/styles.css        styles (landing palette + the app window)
js/i18n.js            page texts in English and Spanish (Spain, tú)
js/app-window.js      draws the MusicGeek window, matching the real app (v0.10): Analyze, Artwork and Convert tabs
tools/                screen.html + render-screens.py: build the laptop-screen images of the hero
js/main.js            language, tabs and demo actions of the window, scaling of the fixed-size pieces
assets/fonts/         Croscat Ash (OFL) and Satoshi (ITF FFL), each with its license
assets/img/           hero render (WebP 1360/2040), desktop wallpaper, ghost-word mask, USB render, spectrograms, logo, favicon
```

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish with GitHub Pages

Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`.

## Languages

English and Spanish in the same page. Order of choice: `?lang=es` / `?lang=en` in the URL, then the visitor's last choice, then the browser language (Spanish, Catalan, Galician or Basque → Spanish), otherwise English. Use `?lang=es` in links and ads aimed at Spain.

## Notes

- CSS and JS are linked with `?v=…`. Change that value in `index.html` on every update, or browsers (and GitHub Pages' 10-minute cache) can mix a new page with old styles.

- The big MUSICGEEK behind the laptop is masked with `hero-ghost-mask.png` (the laptop cut out of the render), so it never sits on top of the Mac. If the render changes, the mask has to be redone.
- The laptop screen in the hero is a set of pre-rendered images (`screen-{en,es}-{fake,real}.webp`), one per language and file. A live 3D-transformed window looked blurry. After any change to the app window, the wallpaper or the menu bar, run `python3 tools/render-screens.py` (instructions inside). The screen corners are in that script.
- The window texts come from the app's own strings (EN and ES are both in `app-window.js`). Keep them in sync when the app changes.
- Placeholders still to fill: Pro price (`[PRECIO]`), download and checkout links (`href="#"`), Privacy and Support pages.
- The font licenses must stay next to the font files.
