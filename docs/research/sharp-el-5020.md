# Sharp EL-5020 research notes

Emulated model: Sharp EL-5020 Scientific Calculator, 1993. This file records the facts used by
`js/engines/sharp-el-5020.js` and `js/views/sharp-view.js`, with provenance tags keyed to the source
list.

## Identification and physical description

- The Sharp EL-5020 is a scientific calculator from 1993 [S2]. Viktor Toth describes it as a 10+2
  digit LCD scientific with a mixed segment and dot-matrix display [S2, S4].
- The display format is 10 mantissa digits plus 2 exponent digits with a dot-matrix "Formula
  Display" block on the left [S1 pp. 2-3; S2]. The display diagrams show annunciators for `BUSY`,
  `M`, `2ndF`, `HYP`, `ALPHA`, `INS`, `DEG`, `RAD`, `GRAD`, `FIX`, `SCI`, `ENG`, AER mode arrows and
  left/right arrows for hidden formula content [S1 pp. 2-3].
- The display is normally numeric; values outside the range 0.000000001 to 9999999999 are shown in
  scientific notation [S1 p. 2].
- The reference photographs show a dark charcoal rectangular case, a crimson mode strip across the
  top of the display window, a grey plastic display bezel with an olive-green LCD and thin black
  inset frame, `SHARP` in white with `Scientific calculator EL-5020` in white below it, and
  `PROGRAMMABLE` in gold on the right; `Formula Window` is printed in blue-violet below the screen
  [S2, S6, S9]. All five mode names are printed in white on the same crimson strip, with the
  selected mode only slightly brighter [S9].
- Key colours on the photographs: the keys are mostly charcoal with white legends, apart from `2ndF`
  (black on yellow), `ON/C` (white on red), `ALPHA` (white on blue) and `RCL`, `STO` and `M+` (light
  blue on charcoal); the numeric and arithmetic keys also use white legends on charcoal [S9, S10].
- The high-resolution Sharp-branded photographs show a pale blue frame around `INS`, `1:`, `2:` and
  the `DEL`/arrow keys, one thin pale outline enclosing the first two scientific function rows
  together (including their gold and cyan legends), and a second pale outline around the third row
  (ALPHA to D°M'S) [S9]. The rskey thumbnail is too small to resolve the grouping and appears to
  show one outline per row [S4]; the high-resolution photograph is followed. The Radio Shack EC-4027
  twin in the Edward Shore photographs prints `Formula Display` in green and omits those row
  outlines, so the emulator follows the Sharp-branded layout [S6].
- The low-resolution calculator.org photograph shows the `DEG` annunciator centred above the digits,
  the `M` annunciator at the upper right of the LCD, and a blue-grey display bezel [S7]. Its
  apparent pale mode segment is not confirmed by the high-resolution eBay photograph, which shows
  white text on crimson for every mode with only a subtle highlight on the active one [S9]. The two
  angled Museu Boselli photographs show the same pale row outlines, blue `ALPHA` key and cyan
  legends under warm light [S8].
- The high-resolution eBay photographs show charcoal, low-profile keycaps with bold sans-serif
  legends (not a condensed face), tall white digits and thin arithmetic symbols; the change-sign key
  is marked `±`; `NEG(-)` and `ENT` are printed in light blue below the `±` and `=` keys between
  small corner marks; and the `→HEX`, `→BIN`, `→DEC` and `→OCT` legends are the only four
  black-on-yellow chips [S9, S10]. The `7` and `8` keys and the keypad rows are read from the same
  front-view photographs [S9, S10].
- Printed legend colours on the panel above the keys use three inks, with several subtle
  distinctions resolved from the high-resolution front views [S9, S10]:
  - Yellow: `INS`, `1:`, `2:`, `CA`, `MDF`, `arc hyp`, `sin-1`, `cos-1`, `tan-1`, `→REC`, `TAB`,
    `10^x`, `e^x`, `x-1`, `3√x`, `x√y`, `n!`, `nCr`, `nPr`, `M−`, `d/c`, `→DEG`, `x=M`, `x>M`,
    `x≥M`, `x≠M`, `x<M`, `x≤M`, `M.CK`, the small cup-shaped register mark above `2`, the `;`
    separator above `3`, `DRG`, `DRG▶`, `RANDOM`, `π`, `%`, `CD`, and the yellow chip backgrounds of
    the four base conversions.
  - White: the inline letter keys `A`, `B`, `C`, `D`, `E`, `F` after the row-B legends; the logic
    legends `NOT`, `AND`, `OR`, `XOR`, `XNOR`; the markers `(x,y)` and `DATA`; and `x'` and `y'`
    beneath the `STO` and `frac` keys.
  - Light blue: the row letters `A` to `F` below the row-B keys; `M` below row D; `ȳ`, `sy`, `σy`,
    `r`, `x̄`, `sx`, `σx`, the `a`/`b` conversion letters; and the statistics labels `Σxy`, `Σy`,
    `Σy²`, `Σx`, `Σx²`, plus `n` after `RANDOM`.
  - Black on yellow: the `→HEX`, `→BIN`, `→DEC` and `→OCT` chips [S9, S10].
- The calculator is powered by two LR44 batteries; the Radio Shack-branded equivalent EC-4027
  specifies two LR44 cells, 3 V, 0.0006 W and about 1,300 hours of continuous display of "55555." at
  20 degrees C [S3]. Toth gives the same 2 x LR44 power source [S4].
- RSKey gives the display size as 10+2 digits, 6 x 3 x 1/2 inches and 4 ounces, with 6 numeric
  memories and 40 program steps [S4]. The Radio Shack service data gives 5/16 x 3 x 5 5/8 inches and
  3.3 ounces including batteries and case [S3]. The emulator uses those proportions for the body.
- The EL-5020 is the model documented in the shared Sharp EL-5020 / Radio Shack EC-4027 owner's
  manual [S1]; the EC-4027 manual is used because it is the accessible scan of that manual. An
  archived collector article describes the EL-5020 directly [S2].

## Modes

Pressing `MODE` followed by a digit selects one of five modes [S1 p. 4]:

| Digit | Mode     | Use                                           |
| ----- | -------- | --------------------------------------------- |
| 0     | Normal   | Manual arithmetic, functions, bases           |
| 1     | AER      | Store algebraic expressions                   |
| 2     | Integral | Numerical integration                         |
| 3     | STAT 1   | Single-variable statistics                    |
| 4     | STAT 2   | Two-variable statistics and linear regression |

Sources: [S1 p. 4; S6].

- Base-conversion modes (binary, octal, hexadecimal) can only be entered from Normal mode; the
  calculator must be returned to decimal before changing operation mode [S1 p. 4].
- Entering STAT or integral mode clears the temporary memories A-F; memories A-F are available in
  Normal and AER modes, while independent memory M is retained across mode changes except in
  integration mode [S1 p. 14].

## Keyboard layout

The EL-5020 has 44 keys in five rows above the mode strip area as photographed: six keys in the top
row (`2ndF`, `DEL`, left arrow, right arrow, `OFF`, `ON/C`), three rows of six scientific keys, and
four rows of five numeric/operator keys [S2, S4, S6].

| Section      | Keys, left to right and top to bottom                                                                                               |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Top          | `2ndF`, `DEL` (`INS`), left arrow (`1:`), right arrow (`2:`), `OFF`, `ON/C` (`CA`)                                                  |
| Scientific 1 | `MODE` (`MDF`, A), `hyp` (`arc hyp`, B), `sin` (`sin-1`, C), `cos` (`cos-1`, D), `tan` (`tan-1`, E), `->POL` (`->REC`, F)           |
| Scientific 2 | `FSE` (`TAB`/`NOT`), `log` (`10^x`/`AND`), `ln` (`e^x`/`OR`), `x^2` (`x-1`/`XOR`), `sqrt` (`cube root`/`XNOR`), `y^x` (`x-th root`) |
| Scientific 3 | `ALPHA` (`n!`), `RCL` (`nCr`), `STO` (`nPr`), `M+` (`M-`), `a b/c` (`d/c`), `D-M-S` (`->DEG`)                                       |
| Numeric 1    | `7` (`x=M`), `8` (`y-bar`, `x>M`, `sy`), `9` (`x>=M`, `sigma y`), `(` (`(x,y)`, `r`), `)` (`DATA`, `CD`)                            |
| Numeric 2    | `4` (`x!=M`, `x-bar`), `5` (`x<M`, `sx`), `6` (`x<=M`, `sigma x`), `x` (`->HEX`, `a`), `/` (`->BIN`)                                |
| Numeric 3    | `1` (`M.CK`, `Sigma xy`), `2` (`space`, `Sigma y`), `3` (comma, `Sigma y^2`), `+` (`->DEC`, `b`), `-` (`->OCT`)                     |
| Numeric 4    | `0` (`RANDOM`, `n`), `.` (`DRG`, `Sigma x`), `+/-` (`DRG->`, `Sigma x^2`), `Exp` (`pi`), `=` (`%`)                                  |

Sources for the printed labels: the EL-5020 and EC-4027 photographs [S2, S6]; gold second functions,
cyan variable/statistics labels and the mode strip are visible there. Key meanings are confirmed in
the manual [S1 pp. 4-21].

## Entry and display modes

- Normal arithmetic follows algebraic priority: parentheses, functions, postfix functions such as
  `x^2`, `%`, `x-1`, `x!`, `y^x`, roots, `nPr`/`nCr`, `->POL`/`->REC`, omitted multiplication,
  functions before values, multiplication/division, addition/subtraction, then `=`, `M+`, `M-`,
  stores, data entry and conversions [S1 p. 6].
- A closing parenthesis immediately before `=` or `M+` may be omitted [S1 p. 9].
- Pending operations can hold 8 to 16 calculation instructions and up to 5 numeric values [S1 p. 6].
  Eight instruction buffers are provided; opening parentheses entered immediately after an
  instruction share a buffer with it, allowing up to 16 instructions when parentheses are used [S1
  p. 6].
- `FSE` cycles FIX, SCI, ENG and floating notation [S1 p. 7]. `2ndF` `TAB` followed by a digit 0-9
  sets the decimal places; rounding is half-up [S1 p. 8].
- Floating point uses scientific notation outside 0.000000001 to 9999999999 [S1 p. 2]. Internal
  values have 12-digit mantissas [S1 p. 18].
- `ON/C` clears all numeric values and calculation instructions but not memories or stored algebraic
  expressions, integrands and statistics [S1 p. 5]. `2ndF` `ON/C` (`CA`) clears all memory contents
  in the current mode [S1 p. 5]. The Del key clears the numeric entry or the character at the cursor
  [S1 p. 5].
- Chain calculations use the last result as the first operand when a function is pressed after `=`
  [S1 p. 10]; the manual example computes 25 + 5 = 30, then `sin` and `=` give 0.5 [S1 p. 10].
- The manual's worked examples on page 11 give `sin 60 = 0.866025403`, `cos (pi / 4) = 0.707106781`
  in radians, `tan-1 1 = 50` in gradians, `(cosh 1.5 + sinh 1.5)^2 = 20.08553692`,
  `ln 20 = 2.995732274`, `log 50 = 1.698970004`, `e^3 = 20.08553692`, `10^1.7 = 50.11872336`,
  `1/6 + 1/7 = 0.309523809`, `8^-2 - 3^4 x 5^2 = -2024.984375`, `(12^3)^(1/4) = 6.447419591`,
  `sqrt(49) - fourth root(81) = 4`, `4! = 24`, `10 P 3 = 720`, and `5 C 2 = 10` [S1 p. 11].
- The manual quick reference lists `12 x^2` giving `144` and `2 y^x 16 =` giving `65536` [S1 pp.
  40-41].

## Constants, percentages, random numbers and angle units

- Constant calculations use the right arrow key after the constant and operator; examples `68 x`
  then right-arrow, `25 =` gives 1700 and `40 =` gives 2720. Pressing the right arrow a second time
  reverses the constant position, so `23 -` then right-arrow twice, `48 =` gives 25 and `14 =` gives
  -9 [S1 pp. 9-10].
- Percentage examples: `500 x 25 % = 125`, `120 / 400 % = 30`, `500 + 25 % = 625`, and
  `400 - 30 % = 280`; surcharge and discount cannot be used inside parentheses [S1 p. 12].
- `2ndF` `RANDOM` generates a three-significant-digit pseudo-random number using memory F; storing
  zero in F restarts the series [S1 p. 12].
- `2ndF` `DRG` cycles DEG, RAD and GRAD [S1 p. 12]. `2ndF` `DRG->` changes the unit and converts the
  displayed value: 90 DEG becomes 1.570796327 RAD, then 100 GRAD, then 90 DEG [S1 p. 13].
- Inverse trig result ranges are: in DEG, arcsine and arctangent from -90 to 90 and arccosine 0 to
  180; in RAD, -pi/2 to pi/2 and 0 to pi; in GRAD, -100 to 100 and 0 to 200 [S1 p. 11].

## Memory, fractions, DMS and coordinate conversion

- Memory operations: `STO` followed by `M` clears and stores in independent memory; `M+` adds the
  displayed value and `2ndF` `M+` subtracts it; `RCL` recalls M or A-F [S1 pp. 13-14]. Memories hold
  a 10-digit mantissa [S3].
- Manual memory example: `8 x 2 =` then `STO` `M` stores 16; `24 / RCL M =` gives 1.5; `RCL M x 5 =`
  gives 80 [S1 p. 14].
- Fractions: `a b/c` enters a fraction or converts a fraction to decimal; `2ndF` `d/c` converts
  mixed numbers to improper fractions and back [S1 p. 15]. Up to six digits for a numerator and
  three for a denominator; mixed numbers allow three digits per part; a total of 10 digits including
  the separator is allowed [S1 p. 15]. If the value is outside 1/999 to 998999/999 or needs more
  than 10 digits, it is shown as a decimal [S1 p. 15].
- Fraction example: `3 a b/c 1 a b/c 2 + 4 a b/c 3 =` displays `4 r 5 r 6` for 4 5/6; pressing
  `a b/c` shows `4.833333333`; `2ndF d/c` shows `29 r 6` [S1 p. 16].
- `D-M-S` enters sexagesimal numbers and converts decimal results to sexagesimal; `2ndF ->DEG`
  converts sexagesimal to decimal [S1 p. 16]. The manual example enters 12 degrees 39 minutes 18.05
  seconds and converts it to 12.65501389 [S1 p. 17]. `123.678 D-M-S` shows 123 degrees 40 minutes
  40.80 seconds [S1 p. 17].
- `->POL` converts rectangular coordinates to polar and `2ndF ->REC` converts polar to rectangular;
  the results are stored in memories E and F [S1 p. 17]. Example `6 ->POL 4 =` gives r = 7.211102551
  and `RCL F` gives theta = 33.69006753 in DEG [S1 p. 18].
- `2ndF` `MODE` (`MDF`) rounds the internal value to the displayed value [S1 p. 18].

## Base conversions and logic

- In Normal mode `2ndF` with `->BIN`, `->OCT`, `->HEX`, or `->DEC` selects and converts to binary,
  octal, hexadecimal or decimal [S1 pp. 19-20].
- Fractional values are truncated to integers on conversion to binary, octal or hexadecimal [S1 p.
  20].
- Negative values in binary, octal and hexadecimal are shown as a complement; the manual example
  subtracts 7 from 0 in binary and displays 1111111001 [S1 p. 20].
- Logic operations `AND`, `OR`, `NOT`, `XOR` and `XNOR` are available in non-decimal bases [S1 p.
  20]; their labels share the second-function legends on the scientific keys [S2, S6].

## AER (Algebraic Expression Reserve) mode

- AER mode stores algebraic expressions in two areas sharing 40 steps; entry starts with `MODE 1`
  and selecting area `1:` or `2:` with `2ndF` and an arrow [S1 pp. 22-23].
- Formulas are terminated and executed with `ENT` (the `=` key) or by returning to Normal mode and
  pressing `2ndF` with the area arrow [S1 pp. 22-23].
- Variables A-F and M can hold values; a formula example is `40^2 + A (ln B + ln 0.5)` [S1 p. 22],
  which prompts for A then B; with A = 3 and B = 4 it gives 1602.079442 [S1 p. 23].
- Multiple expressions in one area are separated by `2ndF` `,` (show result) or `2ndF` space (solve
  without showing) [S1 p. 23]. The manual example `A+1=>A, 3A^2+7A+9` prompts for A [S1 p. 23].
  Entering 0 for A displays `ANS 1` for the first formula; pressing `ENT` again displays `ANS 19`
  for the second formula with A = 1 [S1 p. 23]. Continuing with A = 2 produces `ANS 2` and then
  `ANS 35` [S1 p. 23].
- Conditional instructions compare a result x with independent memory M: `x=M`, `x!=M`, `x<M`,
  `x>M`, `x<=M`, `x>=M`; when the condition is true the program restarts from its beginning [S1 p.
  24].
- The AER display uses the small Formula Display for program text and prompts such as `1:`, `A?`,
  `B?` and `ANS`; arrows indicate hidden characters [S1 pp. 5, 22-23].
- A break function (`ON/C`) interrupts a running program and displays 0 [S1 p. 27].

## Numerical integration mode

- Integration shares the 40-step AER area; the integrand is written with variable in memory M [S1
  pp. 28-29; S6].
- After `MODE 2`, selecting area 1 or 2, the calculator prompts for the lower limit a, upper limit
  b, and number of subintervals n [S1 pp. 28-29].
- The manual gives the composite Simpson formula with `N = 2n` subintervals and step
  `h = (b - a) / N` [S1 p. 30].
- Limits on the manual's worked example: integrand `x^3 - 0.5x^2 + 6` from 0 to 4 with n = 10 [S1 p.
  30]. The separate Quick Reference example integrates `x^2 + 0.5x` from 2 to 8 with n = 10 and
  displays 183 [S1 p. 43].
- Error occurs if intermediate or final results reach 10^100, if a divisor is zero, or if a square
  root of a negative number is taken [S1 p. 35].

## Statistics

- STAT 1 handles single-variable statistics; STAT 2 handles paired x,y data and linear regression y
  = a + bx [S1 pp. 32-35].
- Data entry uses the numeric keypad labels `(x,y)` on `(` and `DATA`/`CD` on `)` [S2, S6]. For
  single-variable data with frequency, enter x, `x`, frequency, `DATA` [S1 p. 32; S6]. For paired
  data, enter x, `(x,y)`, y, `DATA`; with frequency, enter x, `(x,y)`, y, `x`, frequency, `DATA` [S1
  p. 33].
- `2ndF` `CD` deletes data; `2ndF` `ON/C` (`CA`) clears all data [S1 p. 33].
- Statistics recalled with `RCL` and a label key include mean, sample and population standard
  deviation, n, sums, sums of squares, sums of products, correlation coefficient r, regression
  coefficients a and b, and estimates x' and y' [S1 pp. 34-35].
- The manual's single-variable example uses values 30, 40, 50, 60, 70, 80, 90, 100 with frequencies
  2, 5, 4, 6, 11, 13, 7, 2 and gives mean 69.2, population sigma x = 17.7583783, sum x = 3460,
  sample sx = 17.93867103 [S1 p. 34].
- The manual's two-variable example pairs (12,24), (18,36), (8,10), (20,46), (19,35), (15,25) and
  gives a = -10.28571428, b = 2.583850932, r = 0.961369932, sx = 4.633213428, sy = 12.45257671 [S1
  p. 34]. Estimates: for x = 3, y' = -2.534161489; for y = 46, x' = 21.78365385 [S1 p. 35].

## Emulator notes

- The engine uses a 12-digit internal rounding model, displaying ten digit positions with nine
  decimal places for magnitudes below one (truncated in floating mode) and ten significant digits
  above one [S1 p. 2; S2]. `FIX` rounds half-up as specified by the manual [S1 p. 8].
- The LCD is drawn as ten seven-segment digit cells plus a two-digit exponent section and a 128 x 40
  logical-pixel dot-matrix Formula Window, scaled to 100 x 31 CSS pixels; digits are right-aligned
  beside the window and unlit segments remain faintly visible as on a passive LCD. Prompts and
  program text appear in the Formula Window as on the real display [S1 p. 2; S2].
- The shell follows the high-resolution front photograph: a dark charcoal case with small corner
  radii and a soft gloss sheen, a crimson five-mode strip, a grey plastic display bezel around an
  olive-green LCD, low-profile charcoal keycaps with a raised top sheen, yellow `2ndF`, sky-blue
  `ALPHA`, coral-red `ON/C`, gold second-function legends, cyan variable legends and yellow chips
  for the base conversions. The upper display/keypad sections use the same horizontal metrics as
  earlier passes (560 x 990 design box) [S9].
- The SHARP wordmark is an independently constructed, level inline SVG built from filled curves and
  polygons on a 1024 x 146 grid. It was checked against the reference photographs and the
  public-domain Commons wordmark at widths from 48 to 240 px, replacing the earlier contour-traced
  logo [S12].
- Normal mode, `2ndF`, `ALPHA`, `HYP` and its inverse routes, memory, constants, percentages,
  fractions, DMS entry/conversion, base conversion, logic operations, AER with prompts and
  conditionals, Simpson integration, both STAT modes and the main STAT menu commands are
  implemented.
- Approximations: the AER editor treats instructions as tokens rather than individual keystrokes, so
  the shared 40-step limit across both areas is enforced on token count. In a program containing
  several formulas, execution evaluates all statements after prompting and displays the final `ANS`;
  unlike the manual's worked example, it does not stop at each comma-separated formula and step
  through intermediate `ANS` values on repeated `ENT` presses. The integration mode prompts directly
  for the lower limit, upper limit and n, then computes on the third `ENT`; it does not reproduce
  the manual's extra initial `ENT` shown in one quick-reference sequence. STAT 2 non-linear
  regressions are implemented for their standard transformed linear models; quadratic estimates
  solve the quadratic equation and choose the larger root for x1 and the smaller for x2. In STAT
  modes, `RCL` then a labelled key recalls stats (for example `RCL` `4` for x-bar, `RCL` `5` for sx,
  `RCL` `mul` for a, `RCL` `lparen` for r, `RCL` `add` for b, `RCL` `1` for Sigma xy). Because the
  tiny cyan `x'`, `M` and `y'` legends below the top-row keys are not clearly routed in the manual
  photographs, the emulator retrieves the estimates with `RCL` then `dms` for x' and `RCL` then `7`
  or `exp` for y'. Data entry in STAT 2 uses `(` as the `(x,y)` separator, `)` (or `2ndF` `)`) as
  DATA / CD and `mul` as the frequency separator.
- Display rounding in floating mode varies by one unit in the last displayed digit compared with
  some manual examples; for example `1/6 + 1/7` shows `0.309523809` as in the manual, while
  `123.678 D-M-S` shows `123 degrees 40 minutes 40.80 seconds` in the digital DMS format.

## Sources

- S1. Sharp / Radio Shack, _Radio Shack EC-4027 Scientific Calculator and Sharp EL-5020 Manual_,
  60-page PDF scanned by Paul "E" Coon. Internet Archive identifier
  `radio-shack-ec-4027-scientific-calculator-and-sharp-el-5020-manual_202508`, item page
  `https://archive.org/details/radio-shack-ec-4027-scientific-calculator-and-sharp-el-5020-manual_202508`.
  Local copies: `docs/sources/sharp-el-5020/EL-5020_EC-4027_manual.pdf` from
  `https://archive.org/download/radio-shack-ec-4027-scientific-calculator-and-sharp-el-5020-manual_202508/Radio%20Shack%20EC-4027%20Scientific%20Calculator%20and%20Sharp%20EL-5020%20Manual.pdf`
  and `docs/sources/sharp-el-5020/EL-5020_EC-4027_manual_ocr.txt` from
  `https://archive.org/download/radio-shack-ec-4027-scientific-calculator-and-sharp-el-5020-manual_202508/Radio%20Shack%20EC-4027%20Scientific%20Calculator%20and%20Sharp%20EL-5020%20Manual_djvu.txt`.
- S2. Voidware, "sharp el-5020", archived 2021-05-06. Page URL:
  `https://web.archive.org/web/20210506182417/http://www.voidware.com/calcs/el5020.htm`. Local page
  copy `docs/sources/sharp-el-5020/voidware_el5020_article.html`. Photographs from the archived
  page: `docs/sources/sharp-el-5020/el5020_voidware_1.jpg` from
  `https://web.archive.org/web/20210506182417im_/http://www.voidware.com/calcs/images/el5020-1.jpg`
  and `docs/sources/sharp-el-5020/el5020_voidware_2.jpg` from
  `https://web.archive.org/web/20210506182417im_/http://www.voidware.com/calcs/images/el5020-2.jpg`.
- S3. Radio Shack, EC-4027 (650-0999) Specifications, Faxback Doc. 8551, and Operation, Faxback
  Doc. 3487. URLs: `http://ftp.oldskool.org/pub/tvdog/tandy1000/faxback/08551.txt` and
  `http://ftp.oldskool.org/pub/tvdog/tandy1000/faxback/03487.txt`.
- S4. Viktor T. Toth, "Sharp EL-5020", Programmable Calculators exhibit. URL:
  `https://rskey.org/CMS/exhibit-hall?id=7&manufacturer=Sharp&model=EL-5020`. Local photograph copy
  `docs/sources/sharp-el-5020/el5020_rskey.jpg`; original image URL
  `http://www.rskey.org/images/large/el5020.jpg`.
- S5. calculator.org, "Sharp EL-5020". URL: `https://calculator.org/calculators/Sharp_EL-5020.html`.
- S6. Edward Shore, "Retro Review: Radio Shack EC-4027", Eddie's Math and Calculator Blog, 6
  June 2021. Page URL:
  `https://edspi31415.blogspot.com/2021/06/retro-review-radio-shack-ec-4027.html`. Reference
  photographs downloaded to `docs/sources/sharp-el-5020/ec4027_edspi_front.jpg` from
  `https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgqnY2-RlZ7cJzhA8ngHEy5xGzCyOxmBlumhf-kLy6VCbIhMjyTBA9XE_vY-3tyvvISlTn0fKLERe7f19uEQJnqGLog4BqYdoJdVXUGfL3BChUCx9rV2UfUkFuhmyH1aoOVU4VBcRiEJ-c/s2048/0413211932.jpg`
  and `docs/sources/sharp-el-5020/ec4027_edspi_angle.jpg` from
  `https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg52ngyJfpiLf4s9eBYHN7tQhmmMLkl_m2UAuQbU-wSZMiQqJaxhdegN4usn4WB6j6wsPFkFj38Erfk3TlLRnJYOozefPdWztinjUkheJjR7Jse2i9Si3Rw7CQxZIWqQj0rLcw2nnJc5OQ/s2048/0413211932_Burst01.jpg`.
- S7. calculator.org, "Sharp EL-5020". Page URL:
  `https://calculator.org/calculators/Sharp_EL-5020.html`; photograph URL:
  `https://calculator.org/images/calculators/Sharp_EL-5020.jpg`. Local research copy:
  `docs/sources/sharp-el-5020/el5020_calculator_org.jpg`.
- S8. Museu Boselli, "Sharp EL 5020". Page URL:
  `https://museu.boselli.com.br/Sharp%20EL%205020.htm`; photographs
  `https://museu.boselli.com.br/Sharp%20EL%205020.jpg` and
  `https://museu.boselli.com.br/Sharp%20EL%205020%202.jpg`. Local research copies:
  `docs/sources/sharp-el-5020/el5020_boselli_1.jpg` and `el5020_boselli_2.jpg`.
- S9. High-resolution eBay listing photographs supplied by the user. URLs:
  `https://i.ebayimg.com/images/g/jWgAAOSwlwdm09IU/s-l1600.webp`,
  `https://i.ebayimg.com/images/g/PgUAAeSwMWVrLMIV/s-l1600.webp` (also served as
  `https://www.picclickimg.com/images/g/PgUAAeSwMWVrLMIV/s-l1600.jpg`) and
  `https://i.ebayimg.com/images/g/PUoAAeSwToNrLMIW/s-l1600.webp`. Local research copies:
  `docs/sources/sharp-el-5020/el5020_ebay_ref_1.webp`, `el5020_ebay_ref_2.webp` and
  `el5020_ebay_ref_3.webp`.
- S10. ToutVendre listing photograph of a Sharp EL-5020 with manual and case, supplied by the user.
  URL:
  `https://img.toutvendre.uk/vintage-1990s-sharp-el-5020-programmable-scientific-calculat_1201021102L.webp`.
  Local research copy: `docs/sources/sharp-el-5020/el5020_toutvendre_ref.webp`. Used for the printed
  legend ink colours, the white `Scientific calculator EL-5020` line and the crisp front-on view of
  the keypad.
- S11. CALCUSEUM, "SHARP: EL5020". Page URL: `https://calcuseum.com/scrapbook/BONUS/12578/1.htm`;
  thumbnail URL: `https://calcuseum.com/SCRAPBOOK/BITMAP/EP/SHARP/_SMD12578.JPG`. Local research
  copy: `docs/sources/sharp-el-5020/el5020_calcuseum.jpg`.
- S12. Wikimedia Commons, "Sharp logo.svg", public domain. Page URL:
  `https://commons.wikimedia.org/wiki/File:Sharp_logo.svg`; direct file URL:
  `https://upload.wikimedia.org/wikipedia/commons/c/c8/Logo_of_the_Sharp_Corporation.svg`. Local
  research copy: `docs/sources/sharp-el-5020/sharp_logo_ref.svg`. Used only as a visual reference
  for the independently constructed inline SHARP wordmark; no contours were copied.
