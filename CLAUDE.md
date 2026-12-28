# Repository guide for agents

Car drawings served by jsDelivr to ha-vehicle-card and ha-vehicle-panel. No build.

## Rules
- One SVG per car in `cars/`, listed once in `cars.json`. Never one file per colour: jsDelivr refuses a repository over 50 MB.
- At most 30 kB a drawing; no script, style, link or embedded image in it. `python3 -I scripts/check.py` checks all of it, in CI too.
- The paint is recomputed from `data-paint` (README, "Changing the colour"): the cards rely on these tones, so changing them is a breaking change.
- An `id` that has been published is never renamed nor removed: users' cards point to it.
- Paint names are in English.
- A model request (issue) is drawn only once the maintainer has removed its `to validate` label.

## Gallery
- `site/` is the page on GitHub Pages: plain HTML, CSS and JavaScript, deployed by `pages.yml` when it changes on `main`.
- It reads `cars.json` and the drawings of the latest release from jsDelivr, or the files of the clone on `localhost` (`python3 -m http.server`, then `/site/`).
- `repaint()` in `app.js` and `tone()` in `scripts/check.py` compute the same tones. `brands.webp` holds the logos in the order of `LOGOS`.
- A change in `site/` alone has no version bump and no CHANGELOG entry.

## Commits and releases
- English, Conventional Commits, author `juju35 <julienstephan29@gmail.com>`, never an assistant identity.
- Squash merge; the PR title carries the version when it bumps, e.g. `feat: add the Renault Twingo (1.1.0)`.
- The version is the first `## X.Y.Z - YYYY-MM-DD` of `CHANGELOG.md`: car or colour added → minor, drawing fixed → patch.
- Releases are started by hand (`gh workflow run release.yml`), when the maintainer asks. Never create a tag by hand: jsDelivr keeps a published version for good.
