# QALQ

QALQ is a single-page web application that recreates five classic calculators as photorealistic,
clickable objects. Every calculator keeps its own logic, display technology, key layout and
operating quirks. Switching between them changes the body, display, field notes, keyboard map and
demonstration examples.

Open it at <https://qalq.davidconneely.com/>.

The initial collection:

| Calculator                  | Year | Display                                              | Logic                                          |
| --------------------------- | ---- | ---------------------------------------------------- | ---------------------------------------------- |
| Hewlett-Packard HP-35       | 1972 | Red LED, 10-digit mantissa + 2-digit exponent        | RPN, four-register stack, one storage register |
| Texas Instruments TI-51-III | 1977 | Red LED, 8-digit mantissa + 2-digit exponent         | AOS, statistics, 32-step programming           |
| Casio fx-570C               | 1985 | Grey-green LCD, 10-digit mantissa + 2-digit exponent | Algebraic, BASE-N, fractions, SD/LR            |
| Sharp EL-5020               | 1993 | Mixed segment and dot-matrix LCD                     | Formula entry, AER, integration, statistics    |
| Casio fx-83ES               | 2005 | 96 x 31 dot-matrix LCD                               | Natural Display, exact forms, COMP/STAT/TABLE  |

## Running the application

Open `index.html` directly in a current browser. The app has no build step, no package install and
no runtime dependencies; scripts are loaded as ordinary files and work from `file://`.

If you prefer a local web server, run one of these from the repository root and open
`http://localhost:8000`:

```sh
python -m http.server 8000
```

The selected calculator is stored in the URL fragment, for example `index.html#casio-fx-83es`,
`index.html#casio-fx-570c`, `index.html#sharp-el-5020`, `index.html#ti-51-iii` or
`index.html#hp-35`. When the URL has no valid fragment, the application restores the last selection
from browser local storage (`qalq.selectedCalculator`) and falls back to the HP-35; an explicit
fragment takes precedence.

The stage icon column also toggles the page theme (dark or light), the field notes panel and the key
sounds. All three states are saved in local storage (`qalq.theme`, `qalq.notesOpen` and
`qalq.soundOn`) and restored on the next visit. The theme changes only the surrounding page chrome;
the calculator bodies and displays are unchanged. On a first visit the theme is dark, sounds are on,
and the notes panel is open on wide screens and closed on narrow ones.

## What is included

- Photorealistic CSS/SVG recreations of the five bodies, keycaps, bezels, glass, textures and LED or
  LCD displays. No photographs are used at runtime. Brand wordmarks and model marks (hp,
  HEWLETT-PACKARD, SHARP, CASIO, fx-83ES, fx-570C, NATURAL DISPLAY, TEXAS INSTRUMENTS and TI-51-III)
  are inline SVG rather than system-font text. All are independently constructed vector designs: the
  hp logo, HEWLETT-PACKARD wordmark, SHARP, CASIO, fx-83ES, fx-570C and NATURAL DISPLAY marks use
  geometric paths and strokes checked against reference photographs and public logo images, and the
  TEXAS INSTRUMENTS and TI-51-III lettering uses outlines generated from the Cinzel typeface (SIL
  Open Font License 1.1; see `docs/licences/Cinzel-OFL.txt`). No logo contours were traced from the
  reference photographs.
- Working keys driven by per-model JavaScript engines under `js/engines/`. The DOM views under
  `js/views/` only handle presentation, pointer/keyboard input and animation.
- A 96 x 31 canvas LCD renderer for the Casio fx-83ES, a 10+2 digit seven-segment LCD renderer for
  the Casio fx-570C, a mixed seven-segment and dot-matrix LCD renderer for the Sharp, and
  seven-segment LED renderers with glow, ghost segments and decimal points for the HP-35 and TI.
- Bold moulded-style key lettering and inline SVG symbols for the Casio fx-570C keycaps.
- Mechanical key-click synthesis using the Web Audio API, with a toolbar toggle.
- Keyboard support for digits, operators and the main functions of the selected calculator.
- Field notes for each model with a short history, verified facts, runnable demonstration sequences
  and a keyboard summary.
- Per-model research notes with inline provenance and re-download URLs for manuals, photographs and
  related sources. Those artefacts are kept in an ignored local cache under `docs/sources/` rather
  than committed to the repository.

## Calculator behaviour summary

### Hewlett-Packard HP-35

- RPN arithmetic with the four-register X/Y/Z/T operational stack, `ENTER↑` stack lift, automatic
  lift rules, `R↓` rotation, `x⇄y` exchange and one independent `STO`/`RCL` storage register.
- Red 15-position LED display with a ten-digit mantissa, separate decimal point, two-digit exponent
  and sign positions; free-field entry, trailing-zero blanking, scientific notation outside the
  fixed-point window, overflow/underflow limits and a blinking-zero error state.
- Single-operand `√x`, `1/x`, `log`, `ln` and `e^x`; degree-only `sin`, `cos`, `tan` and `arc`
  prefixed inverses; `x^y` power; `EEX` exponent entry and `CHS` sign change; the standalone `π`
  constant.
- The first-production "Red Dot" body drawn as a top-down 3D wedge: a sloping display and keypad
  deck inset into a pebbled shell with gently bowed sides, visible side bevels, a rounded lower
  front wall and recessed key wells. The curved metal frame follows the bowed sides and continues
  around the angled front fascia carrying the `hp` logo and `HEWLETT • PACKARD` wordmark; blue
  control and arithmetic keys, ivory digit keys, blank black function keys with printed legends, a
  working slide switch and `CLR`/`CLX` clear keys complete the body. The engine uses corrected
  behaviour rather than HP's published early-unit errata and records the remaining last-digit
  approximations in its research note.

### Texas Instruments TI-51-III

- Full AOS expression entry with nine parenthesis levels and four pending operations; immediate
  functions, power and root precedence, `=` completion and percentage add-on/discount.
- Red LED 8+2 display with standard, scientific (`EE`), engineering (`2nd EE`) and fixed-point
  formats, plus degree/radian/grad modes and hyperbolic, inverse and logarithmic functions.
- Ten addressable memories (`STO`, `RCL`, `SUM`, `Prod`, `Exc`), constant calculations, percentage
  change, the seven unit and DMS conversions, and polar/rectangular coordinates.
- Statistics and linear regression: mean, sample standard deviation, variance, slope, intercept,
  correlation and x'/y' estimates.
- 32-step merged-keystroke programming with `Lrn`, `Sst`, `Rst` and `R/S`, including loops and
  stop-on-error behaviour.

### Casio fx-570C

- Algebraic entry with operator precedence, six pending-operation levels and up to 18 nested
  parentheses; COMP, BASE-N, LR and SD modes, degrees/radians/grads, and FIX/SCI/NORM display.
- 10-digit mantissa and 2-digit exponent display with a 10+2 digit segment LCD, engineering
  notation, RND and RAN#, nine physical constants recalled in COMP mode, six constant memories and
  an independent memory.
- Fractions and mixed numbers with reduction and decimal/improper toggling, contextual percentages,
  sexagesimal entry and conversion, powers, roots, factorials, permutations and combinations,
  polar/rectangular coordinate conversion and register exchange.
- BASE-N binary, octal, decimal and hexadecimal arithmetic, conversions, two's-complement negation,
  AND/OR/XOR/XNOR/NOT logic and range checking.
- Single-variable statistics and linear regression with data entry/correction, sums, means, standard
  deviations, coefficients, correlation and estimates.

### Sharp EL-5020

- Formula-entry scientific calculator with five modes: Normal, AER, integral, STAT 1 and STAT 2.
- Normal mode: arithmetic with operator priority, functions, hyperbolics, roots, powers, factorial,
  permutations and combinations, percentages, constants, memories A-F and M, fractions, sexagesimal
  entry and conversion, coordinate conversion, binary/octal/hexadecimal bases and logic operations,
  engineering/fixed/scientific display, and MDF.
- AER: two program areas, up to 40 tokens, variables A-F and M, assignment with `=>`, separators,
  six conditional tests against M and looping.
- Integral: composite Simpson rule using an integrand stored in AER with variable M.
- STAT 1 and STAT 2: editor, frequency support, sums, means, standard deviations, min/max and all
  eight regression types including estimates.
- The 10+2 digit LCD is shown with a dot-matrix Formula Window for function names and prompts.

### Casio fx-83ES

- Natural Display token tree with fraction, mixed fraction, root, power, logarithm-base,
  power-of-ten/e, scientific-entry and absolute-value templates; cursor movement with Replay,
  calculation history editing and auto-closing of omitted parentheses.
- Exact rational, pi and square-root forms within the manual's limits, S-D toggling and mixed /
  improper fraction toggle.
- COMP, STAT and TABLE modes; Setup pages; mode, CLR, Hyp and DRG menus; variables A-D, X, Y and M;
  Ans; Rnd, Ran#, Abs, nPr, nCr, Pol and Rec.
- Trigonometry with exact values at common angles, hyperbolic functions, logarithms, powers, roots,
  factorials and percentages.
- 96 x 31 dot-matrix LCD output with 5x7 and 4x6 pixel fonts and natural fraction/power/root layout.

The research notes listed below record known approximations and omissions for each engine.

## Checks

The pure logic engines have a dependency-free Node check suite covering manual examples for all five
models, including HP-35 stack and corrected-errata cases, AER programs, Simpson integration,
statistics, exact forms, bases, fractions, physical constants, BASE-N logic and memory:

```sh
node tests/engines.test.js
```

The browser checks live in `tests/browser/` and use the dev-only `playwright-core` package to drive
the real page from `file://` in headless Microsoft Edge or Google Chrome. They cover calculator
switching, keypad and keyboard entry, every demonstration, theme, notes and sound persistence, and
mobile layout. Install the test dependency and run both suites:

```sh
npm ci
npm test
```

Set `BROWSER_CHANNEL=chrome` to force Chrome when both browsers are installed. The application still
has no build step or runtime dependencies.

With `prek` and the tools it runs (Gitleaks, actionlint, lychee and Node.js) on `PATH`, install the
Git hooks once:

```sh
prek install
```

Run the hooks on every file with `prek run --all-files`. They check line endings, trailing
whitespace, Markdown, UK spelling, commit messages, personal details, secrets and GitHub Actions
workflows, and run the engine checks. `.github/workflows/ci.yml` runs them on pushes and pull
requests, skipping the person-specific and local-tool checks and scanning the full history with
Gitleaks instead. It also runs the browser suite. `.github/workflows/pages.yml` publishes the site
only if all of these checks pass. Before publishing, run the manual hooks `check-pii-files`,
`check-pii-history`, `gitleaks-history` and `check-links`; `AGENTS.md` lists the commands.

## Research and provenance

| Model                       | Research notes                        | Key sources                                                 |
| --------------------------- | ------------------------------------- | ----------------------------------------------------------- |
| Hewlett-Packard HP-35       | `docs/research/0001-hp-35.md`         | Operating manual, errata, HP Journal, design study, photos  |
| Texas Instruments TI-51-III | `docs/research/0002-ti-51-iii.md`     | TI-51-III and TI-55 manual PDFs, museum photographs         |
| Casio fx-570C               | `docs/research/0003-casio-fx-570c.md` | Operating instructions PDF and collector photographs        |
| Sharp EL-5020               | `docs/research/0004-sharp-el-5020.md` | EL-5020 / EC-4027 manual PDF and OCR, photographs, articles |
| Casio fx-83ES               | `docs/research/0005-casio-fx-83es.md` | Casio user guide PDF, Commons photographs                   |

Every research note cites its facts inline with source tags and records URLs plus local file paths.
Downloaded artefacts are kept in `docs/sources/<calculator>/` as a local research cache and are
excluded by `.gitignore`; only `docs/sources/README.md` is tracked. The URLs in the research notes
and that README allow the cache, including the two public-domain BDF fonts used for the LCD glyphs
under `docs/sources/fonts/`, to be re-downloaded when needed. One Casio Bing thumbnail has no
recorded source URL.

## Project layout

```text
index.html                 Application shell
css/app.css                Layout, navigation, field notes, responsive rules
css/calculators.css        Recreations of the five calculator bodies and displays
js/engines/                Pure logic engines (also loadable in Node for checks)
  hp-35.js
  ti-51-iii.js
  sharp-el-5020.js
  casio-fx-83es.js
  casio-fx-570c.js
js/views/                  DOM builders, display renderers, keyboard maps
  common.js
  hp-35-view.js
  ti-view.js
  sharp-view.js
  casio-view.js
  casio-fx-570c-view.js
js/lib/pixelfont.js        LCD pixel fonts generated from the u8g2 BDF files
js/app.js                  Collection, stage, notes, sound, demo player
tests/engines.test.js      Dependency-free engine checks
tests/browser/             Playwright browser checks, helpers and runner
package.json               Test scripts and dev-only Playwright dependency
docs/research/             Per-model research notes with provenance and re-download URLs
docs/sources/README.md     Source provenance and re-download URLs (rest of docs/sources/ is ignored)
```

## Attributions and licences

QALQ is released under the MIT Licence. See `LICENCE` for the full licence text.

- The Hewlett-Packard HP-35 engine (`js/engines/hp-35.js`) is an independent high-level
  implementation written from the published HP-35 operating manual, HP errata, Hewlett-Packard
  Journal articles, David Cochran's HP-35 design case study and black-box observations. It contains
  no HP ROM contents, microcode tables or copied emulator code. Its corrected behaviour
  intentionally omits the early-firmware errata recorded in `docs/research/0001-hp-35.md`.
- LCD pixel glyphs are derived from u8g2's public-domain 5x7 and 4x6 BDF fonts
  (`https://github.com/olikraus/u8g2`, `tools/font/bdf/`). Calculator-style digits and a two-legged
  pi were substituted in `js/lib/pixelfont.js`.
- The TEXAS INSTRUMENTS, TI-51-III and fx-83ES model lettering uses outlines generated from Cinzel,
  copyright 2020 The Cinzel Project Authors, under the SIL Open Font License 1.1
  (`docs/licences/Cinzel-OFL.txt`). The lowercase `f` and `x` of the fx-83ES mark and the teal
  NATURAL DISPLAY wordmark are independently constructed vector strokes.
- The CASIO wordmark and the fx-83ES and fx-570C model marks are independently constructed inline
  SVGs; the fx-570C model mark is a stroked vector design checked against the reference photographs.
  The HP-35 `hp` logo and `HEWLETT • PACKARD` wordmark are likewise independently constructed inline
  SVG geometry checked against the reference photographs.
- QALQ is an independent project and is not affiliated with Hewlett-Packard, Texas Instruments,
  Sharp Corporation or Casio Computer Co., Ltd. Brand names and model numbers are used only to
  identify the recreated machines.
