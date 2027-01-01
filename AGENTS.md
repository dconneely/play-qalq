# Agent instructions

`README.md` describes what QALQ does, where to open it, how to run it, its checks and its
provenance. Update it in the same commit as a change to any of those things.

## Constraints

- **Add no build step and no third-party runtime code.** The files in the repository are the files
  that run. Keep `index.html` working from `file://` with classic scripts and relative paths. The
  Playwright package is a dev-only test dependency and must not be loaded by the app or published.
- **Keep the calculators faithful.** Each model has its own logic engine under `js/engines/` and its
  own view under `js/views/`. Manual examples and deliberate calculator quirks are covered by
  `tests/engines.test.js`; do not simplify them away.
- **Keep page chrome separate from the calculators.** Light and dark themes change the page
  background and surrounding text only. The calculator bodies and displays stay unchanged.
- **Keep research sources local.** `docs/sources/` is ignored except `docs/sources/README.md`.
  Record source URLs in the research notes so the cache can be downloaded again.
- **Keep licensing and attribution accurate.** QALQ is distributed under the MIT licence; see
  `LICENCE` and the separate third-party notice `docs/licences/Cinzel-OFL.txt`. Keep the HP-35
  engine an independent high-level implementation: do not introduce HP ROM contents, microcode
  tables or copied emulator code.
- **Keep vector marks self-contained.** Brand wordmarks are inline SVG built independently, or from
  the licensed Cinzel outlines; do not replace them with traced contours or system-font text.
- **Persist settings carefully.** Selected calculator, theme, notes panel and sound state live in
  `localStorage`; handle unavailable or invalid storage without throwing.

## Checks

- `node tests/engines.test.js` runs the dependency-free engine checks. They cover manual examples
  and calculator-specific quirks for all five models.
- `npm test` runs the engine checks and the Playwright browser suite in `tests/browser/`. The
  browser suite uses the dev-only `playwright-core` package with Microsoft Edge or Google Chrome in
  headless mode and drives the real page from `file://`; set `BROWSER_CHANNEL` to select a browser.
  It covers calculator switching, every demonstration, keypad and keyboard entry, theme, notes and
  sound controls, persistence and mobile layout. Run `npm ci` first.
- `prek install` installs the pre-commit and commit-msg hooks. `prek run --all-files` runs the
  hooks. `.github/workflows/ci.yml` runs them on pushes and pull requests, skipping the
  machine-specific and local-tool checks, and scans the full history with Gitleaks instead. It also
  runs the browser tests.
- Before publishing, run the manual hooks: `prek run --stage manual check-pii-files --all-files`,
  `prek run --stage manual check-pii-history`, `prek run --stage manual gitleaks-history` and
  `prek run --stage manual check-links --all-files`.
- Do not merge a `typos` hook update to a tag with a package name in it, such as
  `varcon-core-v5.0.8`. It belongs to another package in that repository.

## Documentation

- Log each change that users can see in `CHANGELOG.md`, in the same commit, under the date it is
  published. Leave out internal refactors.
- Put per-model facts and source URLs in the matching note under `docs/research/`, and source
  download details in `docs/sources/README.md`. Name a new note `NNNN-title.md` with the next
  number, never reuse a number, and state its confidence below the title, as doc-kit does.
- Keep open work in `docs/plan/`. Delete a plan entry and its note when the work lands; plan notes
  are not published.
- Apart from those names, keep documentation in its existing shape rather than adopting doc-kit:
  this file, `README.md`, `CHANGELOG.md`, `docs/research/`, `docs/sources/README.md` and
  `docs/plan/` hold the working rules, model facts, provenance and open work. The owner considered
  doc-kit on 2027-01-01 and kept this structure; reconsider it if these documents outgrow what they
  can hold.
- Use UK English spelling and grammar in prose and comments, and keep files ASCII unless a literal
  value needs otherwise. Commit subjects follow Conventional Commits and start in lower case.

## Deployment

A push to `main` runs `.github/workflows/pages.yml`. It calls `ci.yml`, and publishes the static
site only if every check there passes. It copies only the app files and the licence notices that it
names. Add a new kind of published file there, and never publish Markdown files, `docs/sources/` or
the whole repository.
