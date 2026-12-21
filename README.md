# Creative Christmas

Layered parallax landing page for **creativechristmas.azzy.au**. Plain HTML, CSS and JavaScript. No build step.
Everything the site needs is inside this folder, so the repo root is the site root.

```
index.html     desktop version (phones are sent to mobile.html automatically)
mobile.html    mobile version: scene pans left/right, logo + ENTER stay on screen
scene.js       the settings at the top, then every layer and its depth and motion
buttons.csv    extra menu buttons (see below)
assets/        sprite images (assets/sites = the little logos bottom-left)
shared/        engine.js, DS-style menu, css
CNAME          custom domain for GitHub Pages
```

## Publish on GitHub Pages with the custom domain

1. Put these files at the **root** of the repo (so `index.html` sits at the top level) and push to `main`.
2. Repo Settings > Pages: Source = "Deploy from a branch", branch `main`, folder `/ (root)`. Custom domain = `creativechristmas.azzy.au`. Tick "Enforce HTTPS" once it's available.
3. At your DNS provider add a `CNAME` record: name `creativechristmas.azzy.au` (just the part before `.azzy.au` if your provider asks for that) pointing to `<your-github-username>.github.io`.

The `CNAME` file in this repo keeps the domain set when you push.

If you ever see a white screen, open the browser's developer tools (Console / Network tab). A red 404 on `shared/...`, `scene.js` or `assets/...` means a file is missing from the repo or the site is not being served from the repo root.

## Things you will want to edit

**ENTER button link** is the `"enter"` value at the top of `scene.js` (currently `https://azzurrobatic.itch.io/creativechristmas`).

**Little logos bottom-left** are the `"sites"` list in `scene.js` (name, link, image).

**"Created by the artist AZZURRO" bottom-right** is the `"brand"` entry in `scene.js`.

**Extra menu buttons** go in `buttons.csv`, one per line:

```
label,url
Gallery,https://example.com/gallery
"Videos, Streams & More",https://example.com/videos
```

- Keep the first line (`label,url`). Put labels with commas in "double quotes".
- While the file has no buttons, no menu is shown. As soon as you add one, a white DS-style **MENU** button appears at the bottom centre.
- Optional extra columns: `icon` (picture path) and `newtab` (`yes`). Example: `Gallery,https://example.com,icons/g.png,yes`.
- The menu look is placeholder CSS in `shared/ds-menu.css`.

## Test locally

```
python3 -m http.server 8000     # then open http://localhost:8000
```

## Credits

Artwork by AZZURRO (azzy.au). Cove fish art comes from the Azzurro game files.
