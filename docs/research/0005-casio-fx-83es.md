# Casio fx-83ES research notes

**Confidence:** high for behaviour, which rests on Casio's own guide, shared by five models that
include this one. Medium for appearance, which was read from photographs, and for the formulas in
Casio's separate appendix, which is not among the sources. No real fx-83ES was checked.

Emulated model: Casio fx-83ES Scientific Calculator with Natural Display, sold from 2005 to 2010.
This file records the facts used by `js/engines/casio-fx-83es.js` and `js/views/casio-view.js`, with
provenance tags keyed to the source list.

## Identification and physical description

- The fx-83ES is a Casio scientific calculator introduced in 2005 and discontinued in 2010 [S4, S3].
  calculator.org lists 249 functions, 50 keys, 10-digit precision, formula input logic and Natural
  Display [S4].
- Wikimedia Commons gives the country of origin as China, mass 110 g, length 160 mm, width 80 mm and
  a single AAA battery [S3]. The manual gives the same power source (one AAA/R03 cell) and an
  approximate battery life of 6,000 hours of continuous operation or 17,000 hours at one hour of use
  per day, with a bundled hard case [S1 p. E-51].
- The reference photograph shows a dark charcoal rubberised body with rounded shoulders, a dark
  recessed display bezel, the white `CASIO` wordmark, small `SCIENTIFIC CALCULATOR` text, an italic
  `fx-83ES` model mark, and `NATURAL DISPLAY` in teal [S2].
- The keypad in the photograph has five blue-grey oval keys (Shift, Alpha, Replay, Mode and On), a
  circular five-way Replay control with a raised centre marked `REPLAY`, six columns of scientific
  keys, and four rows of five numeric/editing keys [S2].
- Key colours in the photograph: scientific and numeric keys are charcoal; `DEL` and `AC` are
  burgundy; the oval keys and Replay control are blue-grey. Shift legends are printed in gold and
  Alpha legends in red [S2]. The manual states the same colour convention: yellow text is accessed
  with Shift and red text with Alpha [S1 p. E-1].
- The unretouched front photograph shows the body as a slate blue-grey moulding with fine light
  speckle and a brighter shoulder highlight, lighter grey keycaps, and a pale mint LCD with
  blue-slate pixels [S2]. The three full front photographs give a height-to-width ratio of about
  1.87 to 1.92 on the front face, including the rounded shoulders [S2].
- A further photograph from calculator.org shows an fx-83ES in Math mode with an exact radical
  result, confirming the same shell, key colours, display bezel and Natural Display layout [S6].
- The eBay and Bing photographs show a pebble-shaped shell whose sides bulge outward and whose
  bottom edge bows downward, rather than a flat rounded rectangle. The scientific keys are a lighter
  slate grey than the charcoal numeric keys, the oval keys and Replay ring are periwinkle blue,
  `DEL` and `AC` are rose red, and the oval keys and Replay circle sit clear of the first row of
  scientific keys with no overlap [S2, S7]. The rear face of the slide cover repeats the same
  outline [S2].
- Legible labels in the photograph include `SHIFT`, `ALPHA`, `MODE`, `SETUP`, `ON`; keys `Abs`,
  `x^3`, `x^-1`, `log(base)`, fraction template, `sqrt`, `x^2`, `x^`, `log`, `ln`, `(-)`, `D-M-S`,
  `hyp`, `sin`, `cos`, `tan`, `RCL`, `ENG`, `(`, `)`, `S<=>D`, `M+`, digits, `DEL`, `AC`, `x`, `/`,
  `+`, `-`, `.`, `x10^x`, `Ans`, `=` [S2].
- The reference photograph's screen was captured in radians with the expression
  `pi/2 + 2e + (3sin(pi))` and the result `7.007359984` [S2]. This expression is used as one of the
  emulator's demonstration sequences.

## Display and indicators

- The display is a 31-dot by 96-dot LCD [S1 p. E-6].
- The indicator row shows Shift and Alpha annunciators, `M` when independent memory holds a non-zero
  value, `STO` and `RCL` prompts, `STAT` in statistics mode, angle unit indicators for degrees,
  radians and grads, `FIX` and `SCI` for fixed digit display settings, `Math` for Math input/output
  format, replay arrows, and `Disp` for an intermediate multi-statement result [S1 p. E-6].
- The screen has an input expression area and a calculation result area; the result area is used by
  the Natural Display of fractions and other exact forms [S1 p. E-6; S2].
- On this model Natural Display (Math format) displays fractions, irrational numbers and other
  expressions in textbook layout; Linear format displays expressions on one line [S1 pp. E-7 to
  E-8].
- The LCD background and ink colours are visual reproductions from the reference photograph [S2].

## Calculation modes and setup

- The calculator has three calculation modes selected by `MODE` then digit: `1` COMP, `2` STAT and
  `3` TABLE [S1 pp. E-7].
- Setup (`SHIFT` `MODE`) selects Math or Linear input/output format (`1` MthIO, `2` LineIO); angle
  unit degrees, radians or grads (`3`, `4`, `5`); number of decimal places with `6` Fix 0-9;
  significant digits with `7` Sci 0-9; normal exponential range with `8` Norm 1 or Norm 2 [S1 pp.
  E-7 to E-8].
- The second page of the setup menu selects improper or mixed fraction display (`1` d/c, `2` ab/c),
  turns the STAT frequency column on or off (`3` Stat 1 or 2), selects dot or comma as the result
  decimal separator (`4` Disp 1 or 2), and adjusts contrast (`5`) [S1 pp. E-8 to E-9; S2].
- Norm 1 switches to exponential display when the magnitude is below 10^-2 or at least 10^10; Norm 2
  uses 10^-9 and 10^10 as the thresholds [S1 p. E-8].
- Fix rounds results to the specified number of decimal places; Sci rounds to the specified number
  of significant digits [S1 p. E-8].
- The reset sequence `SHIFT` `9` `1` `=` initialises modes and settings: COMP, MthIO, Deg, Norm 1,
  d/c, statistical frequency OFF, dot decimal point [S1 p. E-8, p. E-9]. `SHIFT` `9` `2` `=` clears
  Ans, independent memory and variables; `SHIFT` `9` `3` `=` clears all memory [S1 p. E-9, p. E-26].

## Input and editing

- Expressions are entered as written and evaluated with `=` [S1 p. E-10].
- The following functions automatically insert an opening parenthesis: `sin(`, `cos(`, `tan(`,
  inverse trigonometric functions, hyperbolic functions, `log(`, `ln(`, `e^(`, `10^(`, `sqrt(`, cube
  root, `Abs(`, `Pol(`, `Rec(`, `Rnd(` [S1 p. E-10].
- The multiplication sign can be omitted before an open parenthesis, before a function with a
  parenthesis, and before a variable, constant or random number [S1 p. E-10].
- One or more closing parentheses immediately before `=` can be omitted [S1 p. E-10].
- The expression display shows up to 14 characters; entering further characters scrolls the
  expression left and shows an arrow indicator [S1 p. E-11]. Up to 99 bytes can be entered [S1 p.
  E-11].
- The initial input mode is insert; Linear format allows switching to overwrite with `SHIFT` `DEL`
  (`INS`); Math format remains in insert mode [S1 pp. E-11 to E-12].
- Errors such as `Math ERROR` or `Syntax ERROR` appear on pressing `=`; pressing left or right
  displays the expression with the cursor at the error location, and `AC` clears the expression [S1
  p. E-13].
- Natural input templates include improper and mixed fractions, `log(a,b)`, `10^x`, `e^x`, square
  root, cube root, squares, reciprocal, powers, power roots, absolute value and parentheses [S1 pp.
  E-14 to E-15].
- The cursor in Math format can incorporate a preceding value or expression into a new function
  using `SHIFT` `DEL` (`INS`) and the function key [S1 p. E-15].

## Exact forms and S-D transformation

- With Math format selected, `=` displays results using irrational number form where supported;
  `SHIFT` `=` displays decimal values [S1 p. E-16].
- Square-root form results can have up to two terms, with coefficient limits 1 < a < 100, 1 < b <
  1000, 1 < c < 100, 0 < d < 100, 0 < e < 1000 and 1 < f < 100; more than two terms or values
  outside the ranges produce a decimal result [S1 pp. E-17 to E-18].
- Examples from the manual include `sqrt(2) + sqrt(8) = 3 sqrt(2)` [S1 p. E-16],
  `sin(60) = sqrt(3) / 2` in degrees [S1 p. E-17] and `sin-1(0.5) = pi/6` in radians [S1 p. E-17].
- 90 degrees equals pi/2 radians and 100 grads [S1 p. E-8]. The manual lists the stored values pi =
  3.14159265358980 and e = 2.71828182845904 [S1 p. E-27].
- S-D transformation converts a decimal result to a standard form (fraction, pi) and back; the
  fraction display setting determines improper or mixed fraction output; pi forms are supported in
  Math format [S1 p. E-32].
- `SHIFT` `S<=>D` toggles between mixed and improper fraction display [S1 p. E-20, p. E-32].

## Basic calculations

- Arithmetic follows the documented priority sequence: parenthesised functions; functions preceded
  by values, powers and power roots, percentage; fractions; prefix negative sign; statistical
  estimates; permutations and combinations; multiplication and division including omitted
  multiplication; addition and subtraction [S1 p. E-44].
- The negative sign has lower priority than powers, so `(-2)^2 = 4` but `-2^2 = -4` [S1 p. E-44].
- Multiplication and division are performed left to right; omitted multiplication has the same
  priority as explicit multiplication, so `1 / 2 pi = 1.570796327` whereas
  `1 / (2 pi) = 0.1591549431` [S1 p. E-44].
- Number of digits for internal calculation is 15; the calculation range is plus or minus 1 x 10^-99
  to plus or minus 9.999999999 x 10^99, or zero [S1 p. E-45].
- Fractions are entered with the fraction template or the `a b/c` key; with Math format the improper
  and mixed templates are `7/3` and `2 1/3`; in Linear format `7 b/c 3` and `2 b/c 1 b/c 3` [S1 p.
  E-20]. Results are reduced; if the total digits in a mixed fraction exceed 10, or if the
  calculation mixes fraction and decimal values, the result is decimal [S1 p. E-20].
- Examples: `2/3 + 1/2 = 7/6`; `3 1/4 + 1 2/3 = 4 11/12`; `4 - 3 1/2 = 1/2` [S1 p. E-20].
- Percentage examples: `2% = 0.02`; `150 x 20% = 30`; 660 out of 880 is 75%; `2500 + 15% = 2875`;
  `3500 - 25% = 2625`; `(168+98+734) - 20% = 800`; `(300+500)/500 = 160%`; 40 to 46 is 15% and 40 to
  48 is 20% [S1 p. E-21].
- Sexagesimal entry uses degrees, minutes and seconds separators, for example 2 degrees 0 minutes 30
  seconds [S1 p. E-21]. `2 deg 20 min 30 sec + 39 min 30 sec = 3 deg 00 min 00 sec`; pressing the
  DMS key while a result is displayed toggles decimal and sexagesimal display [S1 p. E-22].
- The colon for multi-statements is entered with `SHIFT` `)` (:) and executes expressions from left
  to right when `=` is pressed; intermediate results show `Disp` [S1 p. E-22].
- History memory holds expressions and results; Up and Down recall history entries in COMP mode, and
  Left/Right or `AC` then Left/Right edits the previous expression [S1 pp. E-23].
- Ans stores the last calculation result, up to 15 digits, and is updated by `=`, `SHIFT` `=`, `M+`,
  `SHIFT` `M+`, `RCL` and `STO` [S1 p. E-24]. Pressing an operator after a result automatically
  inserts `Ans` [S1 p. E-24].
- Independent memory M is updated by `M+`, `SHIFT` `M+` (M-) and recalled with `RCL` `M`; a non-zero
  M shows the `M` indicator [S1 p. E-25]. Six variables A, B, C, D, X and Y are stored with `SHIFT`
  `RCL` (STO) and recalled with `RCL` or inserted with `ALPHA` [S1 p. E-26].

## Function calculations

- Trigonometric and inverse trigonometric functions use the selected default angle unit [S1 p.
  E-27]. Hyperbolic functions are selected through a menu displayed by pressing `hyp` [S1 p. E-27].
- The `DRG>` conversion menu (printed above the Ans key) converts an entered value from degrees,
  radians or grads to the calculator's default angle unit: for example `(pi/2)` converted with `r`
  becomes 90 in degree mode, and `50` grads converted with `g` becomes 45 degrees [S1 p. E-28].
- `log(` is common logarithm unless a base is given using the `log(a,b)` syntax or the log-base
  template; `ln(` is natural logarithm [S1 p. E-28].
- Power functions include `x^2`, `x^3`, `x^-1`, `x^`, square root, cube root and x-th root [S1 p.
  E-29].
- `Pol(X,Y)` converts rectangular to polar coordinates, storing results in X and Y, and returns r;
  `Rec(r,theta)` converts polar to rectangular and stores x and y in X and Y while returning x [S1
  p. E-29].
- Other functions include `x!` (0 to 69), `Abs(`, `Ran#` (three-digit random number below 1), `nPr`,
  `nCr` (0 < r < n < 1 x 10^10) and `Rnd(` [S1 p. E-30, p. E-46]. `Rnd` rounds to 10 significant
  digits in Norm modes, or to the Fix/Sci digits setting [S1 pp. E-30 to E-31].
- `ENG` transforms a displayed value to engineering notation with an exponent that is a multiple of
  3 [S1 p. E-32]. The manual notes that the exponent shifts the decimal point right or left
  depending on the value [S1 p. E-32].
- Input ranges in the manual include: sin and cos in DEG up to 9 x 10^9; tan excluding 90 + 180n
  degrees; inverse sine and cosine from -1 to 1; log and ln arguments above 0; 10^x up to
  99.99999999; e^x up to 230.2585092; x! up to 69; square root inputs below 1 x 10^50 for x^2;
  values below 1 x 10^100 for reciprocal, cube root and roots [S1 pp. E-45 to E-46].

## Statistical calculations and number tables

- In STAT mode (`MODE 2`), the type selection screen offers `1-VAR` (single variable), `A+BX`
  (linear regression), `_+CX2` (quadratic regression), `ln X`, `e^X`, `A*B^X`, `A*X^B` and `1/X` [S1
  p. E-33].
- The STAT editor shows one column for single-variable data, X and Y for paired data, and an
  optional FREQ column; input is made with Linear-format expressions [S1 pp. E-34 to E-35]. Up to 80
  single-variable lines (40 with FREQ) or 40 paired-variable lines (26 with FREQ) are available [S1
  p. E-35].
- `=` registers a value and moves the cursor down one cell; `AC` clears the current input, and
  pressing `AC` from the editor opens the STAT calculation screen [S1 pp. E-34 to E-35]. `DEL` on a
  row deletes the line [S1 p. E-35].
- The STAT menu (`SHIFT` `1`) contains Type, Data, Edit, Sum, Var, MinMax and, for paired data, Reg
  [S1 pp. E-36 to E-37].
- Sum commands include Sigma x^2, Sigma x, Sigma y^2, Sigma y, Sigma xy, Sigma x^3, Sigma x^2 y and
  Sigma x^4; Var commands include n, mean x, population sigma x, sample sx, mean y, sigma y, sy;
  MinMax gives minimum and maximum; Reg gives A, B, r, estimated x and estimated y for linear
  regression [S1 pp. E-38 to E-39].
- The separate Appendix examples referenced by the manual define the calculation formulas for each
  regression model; the manual lists the model equations y = A + B ln X, y = A e^(BX), y = A B^X, y
  = A X^B and y = A + B/X [S1 p. E-40].
- TABLE mode (`MODE 3`) accepts f(x), start, end and step values; it produces a table of x and f(x)
  up to 30 rows [S1 pp. E-41 to E-43]. Pressing `AC` returns to the function editor [S1 p. E-43].

## Key layout reference

The emulator's key identifiers match the photographed keypad [S2]. The printed legends used in the
view are listed below with their primary and alternative functions as confirmed by the manual [S1
pp. E-1, E-6 to E-9, E-44].

| Key       | Primary                 | Shift                  | Alpha |
| --------- | ----------------------- | ---------------------- | ----- |
| Abs       | Abs                     | -                      | -     |
| x^3       | x^3                     | -                      | `:`   |
| x^-1      | x^-1                    | x!                     | -     |
| log(base) | log base template       | -                      | -     |
| fraction  | fraction template       | mixed fraction         | -     |
| sqrt      | square root             | cube root              | -     |
| x^2       | square                  | -                      | -     |
| x^        | power                   | x-th root              | -     |
| log       | log10                   | 10^x                   | -     |
| ln        | ln                      | e^x                    | -     |
| (-)       | negative sign           | -                      | A     |
| D-M-S     | degrees/minutes/seconds | backspace/left         | B     |
| hyp       | hyperbolic menu         | -                      | C     |
| sin       | sin                     | sin^-1                 | D     |
| cos       | cos                     | cos^-1                 | -     |
| tan       | tan                     | tan^-1                 | -     |
| RCL       | recall                  | STO                    | -     |
| ENG       | engineering notation    | engineering left shift | -     |
| (         | open parenthesis        | %                      | -     |
| )         | close parenthesis       | comma                  | X     |
| S<=>D     | standard/decimal        | fraction format toggle | Y     |
| M+        | memory plus             | M-                     | M     |
| 7         | 7                       | -                      | -     |
| 8         | 8                       | -                      | -     |
| 9         | 9                       | CLR                    | -     |
| DEL       | delete                  | INS                    | -     |
| AC        | all clear               | OFF                    | -     |
| 4, 5, 6   | digits                  | -                      | -     |
| x         | multiply                | nPr                    | -     |
| /         | divide                  | nCr                    | -     |
| 1         | 1                       | STAT mode              | -     |
| 2, 3      | digits                  | -                      | -     |
| +         | add                     | Pol                    | -     |
| -         | subtract                | Rec                    | -     |
| 0         | 0                       | Rnd                    | -     |
| .         | decimal point           | Ran#                   | -     |
| x10^x     | times ten to the x      | pi                     | e     |
| Ans       | answer memory           | DRG conversion         | -     |
| =         | equals                  | -                      | -     |

## Emulator notes

- The engine models 15-digit floating-point arithmetic and displays ten significant digits in Norm
  modes [S1 p. E-45]. It keeps exact rational, pi, and single square-root algebra alongside the
  numeric value; exact forms are used when the expression contains no decimal literal and the result
  is a reducible fraction, a multiple of pi or a one- or two-term root expression within the
  manual's digit limits [S1 pp. E-16 to E-18].
- Math mode uses a token tree with fraction, mixed fraction, square-root, x-th root, power,
  logarithm-base, power-of-ten, power-of-e, scientific-entry and absolute-value templates. The
  cursor is navigated with Replay; `D`/`Enter` evaluation auto-closes omitted parentheses at the end
  of an expression [S1 p. E-10]. Linear format uses the same evaluator with Linear rendering and
  overwrite-mode digit replacement.
- The Replay pad has four hollow arrow glyphs on the outer ring around the raised `REPLAY` centre.
  In Math format `AC` then left/right recalls and edits the previous result, while Linear format
  left/right edits a displayed result directly; Up/Down recall COMP calculation history, which is
  cleared by `ON`, a mode change, an I/O format change or a reset [S1 p. E-23].
- Special exact values are returned for common trigonometric angles in degrees, radians and grads
  (multiples of 30 and 45 degrees, pi/6, pi/4, pi/3, pi/2 and their symmetries) and for common
  inverse trigonometric inputs (`0.5`, `sqrt(2)/2`, `sqrt(3)/2`, `1`, `0`, `-1` and related values)
  [S1 pp. E-16 to E-17, E-27]. Other trigonometric outputs are decimal.
- `Pol` and `Rec` update variables X and Y; `S<=>D` toggles between exact/decimal result views where
  an exact form exists, or converts a simple terminating decimal result to a fraction; `SHIFT`
  `S<=>D` toggles mixed/improper fraction display [S1 pp. E-29, E-32].
- Setup menus, Mode, CLR, Hyp, DRG conversion and fraction/Stat/Disp submenus are rendered as
  dot-matrix menu screens within the 96 x 31 LCD. The pixel font is derived from the public-domain
  u8g2 5x7 and 4x6 fonts, with calculator-style numerals replacing the originals.
- COMP, STAT 1-VAR and paired-variable modes, all eight regression types, the Sum/Var/MinMax/Reg
  menus, frequency column, Stat editor and TABLE mode are implemented. The complete set of 249
  marketed functions is not exposed through dedicated keys on the physical fx-83ES keypad; every
  printed key on the reference photograph works, including shifted and alpha functions.
- The shell follows the photographs: a pebble-shaped outline traced from the front photograph (broad
  rounded shoulders, widest about a fifth of the way down, gently tapering sides and a bowed lower
  edge), a dark charcoal-slate speckled body, a wide near-full-width dark display bezel with a
  recessed black frame and mint-green LCD, lighter slate scientific keys, darker charcoal numeric
  keys, periwinkle oval keys and a 164 px Replay pad, rose `DEL`/`AC` keys, and a gold/red legend
  row sized 12.5 px [S2, S7]. The key rows are calibrated to the no-retouch photograph: 40 px
  scientific keys on a 65 px row pitch, 56 px numeric keys on an 80 px pitch, and a large Replay pad
  centred between the scientific columns without overlapping them [S2].
- The 96 x 31 LCD grid is rendered on a 192 x 62-supersampled canvas so the annunciator row can be
  drawn at half-dot pitch (matching the small indicator glyphs in the photograph), while the
  expression and results use the normal 1-dot = 2-canvas-pixel grid. The LCD keeps the 5x7/4x6 pixel
  font, cursor, menus and Natural Display layouts described below [S2]. Active annunciators are
  placed in their photographed/manual slots (`S`, `A`, `M`, `STO`, `RCL`, `STAT`, boxed `D`/`R`/`G`,
  `FIX`, `SCI`, `Math`, history arrows and `Disp`) instead of being packed from the left; the manual
  indicator meanings are covered by the engine checks.
- The CASIO wordmark, italic fx-83ES model mark and teal NATURAL DISPLAY wordmark are inline SVGs.
  The CASIO wordmark uses independently constructed filled geometry checked against the Commons
  CASIO logo reference at widths from 48 to 360 px [S8]. The fx-83ES mark uses outlines generated
  from Cinzel for `-83ES`, with independently drawn italic lowercase `f` and `x` strokes, slanted to
  match the serif italic model lettering. The custom rounded italic NATURAL DISPLAY wordmark is
  drawn as independent SVG strokes with a rounded arch `N` and thick rounded joins. The close-up
  photograph [S9] was used to balance the header proportions: `SCIENTIFIC CALCULATOR` uses bold sans
  lettering with modest tracking and the marks are sized to the photographed header row.
- Approximations and omissions:
  - The 31 x 96 LCD is rendered at logical pixel resolution with custom 5x7 and 4x6 glyphs rather
    than a pixel-exact dump of Casio's mask ROM. The annunciator line places active indicators in
    reading order; it does not reproduce every mask-ROM glyph shape.
  - Natural two-dimensional layout is supported for fractions, mixed numbers, roots, powers, log
    bases, power templates and superscripts, including nested containers. Very long expressions
    scroll horizontally rather than wrapping across two LCD rows.
  - The exact algebra covers rational arithmetic, multiples of pi and one or two square-root terms.
    Products or sums that Casio's engine simplifies further (for example nested radical sums beyond
    two terms or combinations of pi and roots) fall back to decimal.
  - In Radian mode, special exact values are recognised by numeric proximity to simple fractions of
    pi; symbolically equivalent expressions that evaluate outside the tolerance are displayed in
    decimal.
  - The S-D toggle on arbitrary decimal results uses a bounded continued-fraction approximation; it
    does not reproduce Casio's full internal standard-form search.
  - Variables A, B, C, D, X and Y are stored and recalled with the printed alpha labels and the STO
    / RCL variable prompt; the `X` label is on `)`, `Y` is on `S<=>D` and `M` is on `M+`. Functions
    listed only in the separate Appendix, without a printed keypad label, are outside the emulated
    keypad.
  - Quadratic regression estimates solve the quadratic and return the larger root for x1 and the
    smaller root for x2; tie-breaking at repeated roots may differ from hardware.
  - Contrast adjustment changes an on-screen menu value but does not alter the rendered LCD
    contrast. Insert/overwrite mode is only applied in Linear format, as stated in the manual [S1 p.
    E-12].
  - The hard case, battery replacement and automatic power-off are not simulated.

## Sources

- S1. Casio Computer Co., Ltd., _fx-82ES fx-83ES fx-85ES fx-300ES fx-350ES User's Guide_
  (RCA502136-001V01), English, 54 pages (manual pages E-1 to E-52 plus cover). URL:
  `https://support.casio.com/pdf/004/fx-82ES_83ES.etc_Eng.pdf`. Local copy:
  `docs/sources/casio-fx-83es/fx-82ES_83ES_manual_en.pdf`.
- S2. Multicherry, Casio fx-83ES photographs, Wikimedia Commons, 9 February 2020, CC BY-SA 4.0. Main
  reference: "Casio fx-83ES calculator (front) (minor retouch)", page URL
  `https://commons.wikimedia.org/wiki/File:Casio_fx-83ES_calculator_(front)_(minor_retouch).jpg`,
  direct file URL
  `https://commons.wikimedia.org/wiki/Special:FilePath/Casio_fx-83ES_calculator_%28front%29_%28minor_retouch%29.jpg`,
  local copy `docs/sources/casio-fx-83es/Casio_fx_83ES_calculator_front_minor_retouch_jpg.jpg`.
  Companion views, all by Multicherry under CC BY-SA 4.0 and stored beside it:
  - `Casio fx-83ES calculator (front angle).jpg`, page URL
    `https://commons.wikimedia.org/wiki/File:Casio_fx-83ES_calculator_(front_angle).jpg`, direct
    file URL
    `https://commons.wikimedia.org/wiki/Special:FilePath/Casio_fx-83ES_calculator_%28front_angle%29.jpg`,
    local copy `Casio_fx_83ES_calculator_front_angle_jpg.jpg`.
  - `Casio fx-83ES calculator (front) (no retouch).jpg`, page URL
    `https://commons.wikimedia.org/wiki/File:Casio_fx-83ES_calculator_(front)_(no_retouch).jpg`,
    direct file URL
    `https://commons.wikimedia.org/wiki/Special:FilePath/Casio_fx-83ES_calculator_%28front%29_%28no_retouch%29.jpg`,
    local copy `Casio_fx_83ES_calculator_front_no_retouch_jpg.jpg`.
  - `Casio fx-83ES calculator.jpg`, page URL
    `https://commons.wikimedia.org/wiki/File:Casio_fx-83ES_calculator.jpg`, direct file URL
    `https://commons.wikimedia.org/wiki/Special:FilePath/Casio_fx-83ES_calculator.jpg`, local copy
    `Casio_fx_83ES_calculator_commons.jpg`.
  - `Casio fx-83ES calculator (slide cover front).jpg`, page URL
    `https://commons.wikimedia.org/wiki/File:Casio_fx-83ES_calculator_(slide_cover_front).jpg`,
    direct file URL
    `https://commons.wikimedia.org/wiki/Special:FilePath/Casio_fx-83ES_calculator_%28slide_cover_front%29.jpg`,
    local copy `Casio_fx_83ES_calculator_slide_cover_front_jpg.jpg`.
  - `Casio fx-83ES calculator (inside case).jpg`, page URL
    `https://commons.wikimedia.org/wiki/File:Casio_fx-83ES_calculator_(inside_case).jpg`, direct
    file URL
    `https://commons.wikimedia.org/wiki/Special:FilePath/Casio_fx-83ES_calculator_%28inside_case%29.jpg`,
    local copy `Casio_fx_83ES_calculator_inside_case_jpg.jpg`. The slide-cover rear moulding repeats
    the same pebble outline, confirming the convex sides and bowed bottom edge.
- S3. Wikimedia Commons, "Category:Casio fx-83ES". URL:
  `https://commons.wikimedia.org/wiki/Category:Casio_fx-83ES`.
- S4. calculator.org, "Casio fx-83ES (Natural Display)". URL:
  `https://calculator.org/calculators/Casio_fx-83ES.html`.
- S5. Open University OpenLearn, "Using a scientific calculator", section 1. URL:
  `https://www.open.edu/openlearn/science-maths-technology/mathematics-statistics/using-scientific-calculator/content-section-1`.
  Used to confirm Shift/Alpha colour usage on the fx-83ES teaching model.
- S6. calculator.org, "Casio fx-83ES". Page URL:
  `https://calculator.org/calculators/Casio_fx-83ES.html`; photograph URL:
  `https://calculator.org/images/calculators/Casio_fx-83ES.jpg`. Local research copy:
  `docs/sources/casio-fx-83es/casio_fx83es_calculator_org.jpg`.
- S7. Two product photographs supplied by the user: an eBay listing photograph, URL
  `https://i.ebayimg.com/images/g/2BcAAeSw~gZqcNCv/s-l1600.webp`, local copy
  `docs/sources/casio-fx-83es/casio_fx83es_ebay_ref.webp`; and a 480 x 480 Bing product thumbnail,
  local copy `docs/sources/casio-fx-83es/casio_fx83es_bing_ref.jpg` (the thumbnail URL was not
  recorded when it was saved, so this one file cannot be re-downloaded from a recorded URL).
- S8. Wikimedia Commons, "Casio logo.svg". Page URL:
  `https://commons.wikimedia.org/wiki/File:Casio_logo.svg`; direct file URL:
  `https://upload.wikimedia.org/wikipedia/commons/4/4d/Casio_logo.svg`. Local research copy:
  `docs/sources/casio-fx-83es/casio_logo_ref.svg`. Used only as a visual reference for the
  independently constructed inline CASIO wordmark; no contours were copied.
- S9. eBay listing photograph showing a close-up of the header, display and top key row (1600 x 1600
  px). URL: `https://i.ebayimg.com/images/g/avgAAeSwS0Rqnsy2/s-l1600.webp`. Local research copy:
  `docs/sources/casio-fx-83es/casio_fx83es_ebay_header_ref.webp`. Used to check the CASIO header
  lettering, `fx-83ES` model mark, teal `NATURAL DISPLAY` proportions and the display bezel. Local
  research copy only.
