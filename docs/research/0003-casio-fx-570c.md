# Casio fx-570C research notes

**Confidence:** high for behaviour, which rests on Casio's own manual for this model. Medium for
appearance, because only front photographs were found. No real fx-570C was checked.

Emulated model: Casio fx-570C scientific calculator, sold from 1985 to 1989. This file records the
facts used by `js/engines/casio-fx-570c.js` and `js/views/casio-fx-570c-view.js`, with provenance
tags keyed to the source list at the end.

## Identification and physical description

- The fx-570C is a 60-function scientific calculator with 44 keys, algebraic logic, a 10-digit LCD
  and a 10+2 digit display [S2]. The manual also covers the related fx-570A and fx-991N [S1 cover;
  S1 PDF p. 4].
- Collector records give 1985 for introduction and 1989 for discontinuation, manufacture in Japan,
  and dimensions of 138 x 74 x 10 mm [S2]. The manual specifies 10 mm high x 73 mm wide x 140 mm
  deep and 66 g including the battery for the fx-570C; the fx-570A is 62 g and the solar/lithium
  fx-991N is 8.5 mm thick and 59 g [S1 PDF p. 12].
- The front is a pale silver-grey rectangular slab with rounded corners. A dark charcoal upper panel
  carries the display and the printed model line `CASIO  SCIENTIFIC CALCULATOR  fx-570C`, with
  `10+2 DIGITS` and `AUTO POWER-OFF` printed below the screen [S3, S4].
- The display is a grey-green reflective LCD in a recessed rectangular window with a light grey
  surround. The all-segments photograph shows ten seven-segment mantissa digits, a decimal point and
  two exponent digits [S3]. A small annunciator sits above the digit row.
- Below the display is a printed mode-reference panel and a light grey keypad deck. The keys are
  dark charcoal rectangular caps with rounded corners and white primary legends; the `C` and `AC`
  keys are muted red with white legends [S3, S4]. Function legends are printed on the deck above and
  below the keys in dark grey, with bracket marks grouping the statistical and memory legends.
- The keypad has eight rows: four rows of six function/control keys, followed by four rows of five
  numeric/operator keys [S3; S1 PDF pp. 2-3].

## Display and indicators

- The display has a 10-digit mantissa section and a 2-digit exponent section for exponents up to
  plus or minus 99 [S1 PDF p. 8]. Numbers are shown in full floating point with underflow and
  unnecessary trailing zeros are suppressed [S1 PDF p. 12].
- When a result exceeds the normal display capacity it is shown in scientific notation with a
  10-digit mantissa and a two-digit exponent of ten up to plus or minus 99. A displayed negative
  value such as `-1.234567891 -99` is read as -1.234567891 x 10^-99: mantissa minus sign, mantissa,
  exponent minus sign and exponent [S1 PDF p. 9].
- Annunciators listed by the manual are: `S` (SHIFT pressed), `M` (independent memory in use), `K`
  (constant memory in use), `hyp`, `BASE-N`, `SD`, `LR`, an angle-unit indicator for degrees,
  radians or grads, `FIX`, `SCI`, minus signs for mantissa and exponent, and an error indicator [S1
  PDF pp. 8, 12-13].
- The angle-related mode name is shown only while `MODE` is being set; in ordinary use the display
  carries the angle-unit annunciator [S1 PDF pp. 4, 12-13]. Sexagesimal results use degree, minute
  and second marks in the mantissa [S1 PDF pp. 8, 12-13, 40].

## Modes and angle units

`MODE` followed by a digit selects the operating mode or angle unit [S1 PDF pp. 4, 12]:

| Key            | Mode                                                                        |
| -------------- | --------------------------------------------------------------------------- |
| `MODE` `0`     | COMP: ordinary arithmetic and functions                                     |
| `MODE` `1`     | BASE-N: binary, octal, decimal and hexadecimal calculations and conversions |
| `MODE` `2`     | LR: regression analysis                                                     |
| `MODE` `3`     | SD: standard deviation                                                      |
| `MODE` `4`     | Degrees                                                                     |
| `MODE` `5`     | Radians                                                                     |
| `MODE` `6`     | Grads                                                                       |
| `MODE` `7` `n` | FIX: n decimal places (0-9)                                                 |
| `MODE` `8` `n` | SCI: n significant digits (1-0, where 0 means 10)                           |
| `MODE` `9`     | NORM: normal display format                                                 |

- Angle-unit and display-format settings cannot be changed while in BASE-N mode; the calculator must
  first return to another mode [S1 PDF pp. 3, 40].
- `AC` (all clear) clears everything except the independent memory and constant memories; `C` clears
  wrong entries and functional results during mixed calculations without erasing the pending
  calculation [S1 PDF p. 4]. `SHIFT` invokes the alternative brown legends [S1 PDF p. 4].

## Keyboard layout

Primary keys and printed legends, read from the high-resolution front photograph [S3] and checked
against the manual key guide [S1 PDF pp. 2-9]:

| Row | Keys, left to right                                                                                                                                                                                         |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `SHIFT`, `Kout` (`Kin` above), `ENG` (`nPr` above, `DEC/BIN` below), `ENG` with left arrow (`nCr` above, `HEX/OCT` below), `MODE`, `OFF`                                                                    |
| 2   | `1/x` (`x!` above, `NOT` below), `sqrt` (`X<->Y` above, `AND` below), `x^2` (`X<->K` above, `OR` below), `log` (`10^x` above, `XOR` below), `ln` (`e^x` above, `XNOR` below), `x^y` (`x^(1/y)` above)       |
| 3   | `a b/c` (`d/c` above, `A` below), `deg-min-sec` (`B` below), `hyp` (`C` below), `sin` (`sin^-1` above, `D` below), `cos` (`cos^-1` above, `E` below), `tan` (`tan^-1` above, `F` below)                     |
| 4   | `+/-` (`cube root` above, `NEG` below), right-pointing triangle (backspace/constant key), `((...` (open parenthesis), `...))` (close parenthesis), `Min`, `MR`                                              |
| 5   | `7` (`NA(mol^-1)` above, `A` below), `8` (`k(JK^-1)` above, `B` below), `9` (`Vm(m^3mol^-1)` above, `r` below), `C` (red), `AC` (red; `KAC` above, `ON` to the right)                                       |
| 6   | `4` (`e(C)` above, `mean y` and `sum y^2` below), `5` (`me(kg)` above, `sigma_n y` and `sum y` below), `6` (`u(kg)` above, `sigma_(n-1) y` and `sum xy` below), `x`, `div`                                  |
| 7   | `1` (`C(ms^-1)` above, `mean x` and `sum x^2` below), `2` (`h(Js)` above, `sigma_n x` and `sum x` below), `3` (`G(Nm^2kg^-2)` above, `sigma_(n-1) x` and `n` below), `+` (`R->P` above), `-` (`P->R` above) |
| 8   | `0` (`RND` above), `.` (`RAN#` above), `EXP` (`pi` above), `=` (`%` above), `M+` (`M-` above, `DATA`/`DEL` below)                                                                                           |

- The second row's `NOT`, `AND`, `OR`, `XOR` and `XNOR` legends and the `A`-`F` legends below row
  three are hexadecimal input and logic operations used in BASE-N mode [S1 PDF pp. 6, 32-33].
- The `Min` key stores into the independent memory; `MR` recalls it; `M+` and `M-` add to and
  subtract from it [S1 PDF pp. 4-5]. `Kout` recalls constant memories 1 to 6; on the fx-570C,
  `SHIFT` `Kout` (`Kin`) stores a value in constant memories 1 to 6 [S1 PDF pp. 5, 17-18]. In LR
  mode the `A`, `B` and `r` legends below `7`, `8` and `9` recall the constant term, regression
  coefficient and correlation coefficient [S1 PDF p. 8].
- `ENG` and the left-arrow `ENG` shift the displayed value between engineering exponents that are
  multiples of three [S1 PDF pp. 6, 44-45].
- The physical keys `C` and `AC` are the only red keys [S3, S4].

## Entry, order of operations and editing

- Calculations are written in the same sequence as the formula (true algebraic logic) [S1 PDF p.
  13]. Functions include the scientific keys, `x^2`, `x^y`, `x^(1/y)` roots, `R->P`, `P->R`, `nPr`,
  `nCr` and the parenthesis keys [S1 PDF pp. 8-9].
- Order of precedence: functions first; then `x^y`, `x^(1/y)`, `R->P`, `P->R`, `nPr`, `nCr`; then
  multiplication and division; then addition and subtraction. Equal-precedence operations run left
  to right, and parenthesised operations run first from the innermost outward [S1 PDF pp. 5, 12].
- Six level registers `L1` to `L6` are provided for pending lower-precedence operations. Up to three
  open parentheses can be held per level, allowing up to 18 nested parentheses [S1 PDF pp. 5, 12]. A
  seventh level or more than 18 parentheses gives an error [S1 PDF p. 14].
- `EXP` enters the exponent after the mantissa; for example `1 EXP 234567891 +/-` is read as
  `-1.234567891 00`, and `EXP 3 +/-` changes the exponent to `-03` [S1 PDF p. 9].
- `+/-` changes the sign of the displayed mantissa, or of the exponent when pressed after `EXP` [S1
  PDF pp. 4, 9]. `C` clears a wrong entry; the right-pointing triangle key backspaces the last digit
  [S1 PDF pp. 4, 9].
- `MODE` settings are selected before entry begins; the calculator retains its mode when switched
  off [S1 PDF p. 10].

## Normal calculations and constants

- The manual's COMP-mode arithmetic examples include basic calculations with parentheses, constants
  (the `K` annunciator appears), and powers and square roots [S1 PDF pp. 13-16].
- Basic calculation results are displayed to 10 digits; internal calculations retain guard digits
  and the manual states output accuracy of plus or minus 1 in the 10th digit, with cumulative error
  possible in chained operations [S1 PDF p. 12]. The display suppresses unnecessary trailing zeros
  [S1 PDF p. 12].
- The constant facility repeats a calculation with a chosen constant for `+`, `-`, `x`, `/`, `x^y`
  and roots; the `K` annunciator appears when a constant is set [S1 PDF pp. 14-15]. The constant
  memory keys `Kin`/`Kout` provide six numbered constant-memory stores [S1 PDF pp. 5, 17-18].
- The six constant memories and independent memory are retained when the calculator is switched off.
  Clearing the independent memory is done with `0 Min` [S1 PDF pp. 16-17].
- Examples in the manual include `23 + 4.5 - 53`, `56 x (-12) / (-2.5)`, and chain calculations with
  parentheses [S1 PDF pp. 13-14].

## Fractions, percentages and sexagesimal values

- Fractions are entered with the `a b/c` key: integer part (if any), `a b/c`, numerator, `a b/c`,
  denominator. Pressing `a b/c` converts a fraction result to a decimal; `SHIFT` `a b/c` (`d/c`)
  converts between mixed and improper fractions [S1 PDF pp. 6, 20].
- Fraction display capacity is a maximum of 3 digits for each integer, numerator or denominator part
  and at most 8 digits in the sum of the parts; results outside that capacity convert automatically
  to decimals. A fraction calculated with a decimal or extracted from memory is shown as a decimal
  [S1 PDF pp. 11, 20]. Fractions are reduced to lowest terms when an operation key or `a b/c` is
  pressed [S1 PDF p. 21].
- Percentages use the `%` key. Manual examples: `12%` of `1500` = `180`; `15%` added to `2500` =
  `2875`; `25%` discount on `3500` = `2625`; `660` against `880` = `75%`; `156` against `192` =
  `81.25%`; `30` against `192` = `15.625%`; `600` added to `1200` = `150%`; `100` from `80` = `25%`
  increase; `138` against `150` = `8%`; `129` against `150` = `14%` reduction [S1 PDF pp. 22-24].
- Sexagesimal values are entered with the degree-minute-second key, and the same key converts a
  decimal sexagesimal value back to decimal degrees; the notation also appears in the display as
  degree, minute and second marks [S1 PDF pp. 5, 8, 40].

## Binary, octal, decimal and hexadecimal (BASE-N)

- BASE-N mode is selected with `MODE` `1`. `DEC`, `HEX`, `BIN` and `OCT` (shifted/base keys) select
  the base and convert the displayed value; values may be entered in the selected base [S1 PDF pp.
  6-8, 25-32].
- Capacity and ranges [S1 PDF p. 25]:

| Base        | Digits | Range                                              |
| ----------- | ------ | -------------------------------------------------- |
| Binary      | 10     | 0 to 1111111111; negative 1000000000 to 1111111111 |
| Octal       | 10     | 0 to 3777777777; negative 4000000000 to 7777777777 |
| Decimal     | 10     | -2147483648 to 2147483647                          |
| Hexadecimal | 8      | 0 to 7FFFFFFF; negative 80000000 to FFFFFFFF       |

- Valid digits are 0-1 in binary, 0-7 in octal, 0-9 in decimal and 0-9 and A-F in hexadecimal; A-F
  are entered with the keys carrying A-F legends [S1 PDF pp. 6, 25].
- Negative values use two's complement; pressing `+/-` negates the displayed binary, octal, decimal
  or hexadecimal value [S1 PDF pp. 30-31].
- Binary, octal, decimal and hexadecimal arithmetic respects normal multiplication/division
  precedence over addition/subtraction; memory and parentheses can be used, and fractional parts of
  results are truncated [S1 PDF pp. 31-32].
- Logic operations AND, OR, XOR, XNOR and NOT use the keys with those legends in BASE-N mode [S1 PDF
  pp. 32-33].
- Manual examples: `2210` (decimal 22) converts to binary `10110`, octal `26` and hexadecimal `16`;
  `1100110` binary converts to decimal `102`; `1235 x ABC` hexadecimal gives `37AF4`;
  `1010 AND 1100 = 1000`; `NOT 10110` gives `1111111001` (10-bit complement) [S1 PDF pp. 28-33].

## Physical constants

Nine physical constants are stored in the calculator and recalled in COMP mode with the keys whose
legends name them (constant selection is shown on the numeric keys) [S1 PDF pp. 7-8, 34]. The manual
values, based on Japanese standard JIS Z-8202-1978, are [S1 PDF p. 34]:

| Key legend      | Constant                            | Value                     |
| --------------- | ----------------------------------- | ------------------------- |
| `C(ms^-1)`      | Speed of light in vacuum            | 299792458 m/s             |
| `h(Js)`         | Planck constant                     | 6.626176 x 10^-34 J s     |
| `G(Nm^2kg^-2)`  | Gravitational constant              | 6.672 x 10^-11 N m^2/kg^2 |
| `e(C)`          | Elementary charge                   | 1.6021892 x 10^-19 C      |
| `me(kg)`        | Electron rest mass                  | 9.109534 x 10^-31 kg      |
| `u(kg)`         | Atomic mass unit                    | 1.6605655 x 10^-27 kg     |
| `NA(mol^-1)`    | Avogadro constant                   | 6.022045 x 10^23 mol^-1   |
| `k(JK^-1)`      | Boltzmann constant                  | 1.380662 x 10^-23 J/K     |
| `Vm(m^3mol^-1)` | Molar volume of ideal gas at s.t.p. | 0.02241383 m^3/mol        |

- The constants are worked examples in the manual: mass-energy conversion, photon energy, force
  between two masses, electron force between parallel plates, proton mass from atomic mass units,
  and ideal-gas molecular volume [S1 PDF pp. 34-39].

## Function calculations

- **Trigonometry and inverse trigonometry:** `sin`, `cos`, `tan`; `SHIFT` with those keys gives
  `sin^-1`, `cos^-1`, `tan^-1`. The current angle unit (degrees, radians or grads) applies, and
  sexagesimal angles can be used directly [S1 PDF p. 41].
- **Hyperbolic functions:** `hyp` followed by `sin`, `cos` or `tan`; `SHIFT` `hyp` followed by the
  trig key gives the inverse hyperbolic function [S1 PDF pp. 6, 41].
- **Logarithms and exponentials:** `log` (common), `ln` (natural), `SHIFT` `log` for `10^x`, `SHIFT`
  `ln` for `e^x`; `pi` = 3.141592654 and `e` = 2.718281828 are stated constants [S1 PDF pp. 5, 7,
  42-43].
- **Roots, powers and factorials:** `sqrt`, `SHIFT` with the cube-root legend, `x^2`, `1/x`, `x^y`,
  `x^(1/y)` (x-th root), factorial via the `x!` legend on `1/x` [S1 PDF pp. 6, 8-9, 43]. Factorial
  accepts integers 0 to 69 [S1 PDF p. 11].
- **Coordinate conversion:** `R->P` (above `+`) and `P->R` (above `-`) convert between rectangular
  and polar coordinates, with results placed in the X and Y registers [S1 PDF pp. 6, 45-46].
- **Permutations and combinations:** `nPr` and `nCr` are shifted legends above `ENG`; input range is
  0 <= r <= n, n < 10^10, positive integers [S1 PDF pp. 9, 47-48].
- **Random numbers:** `RAN#` (above `.`) generates a pseudo-random number from 0.000 to 0.999; `RND`
  (above `0`) rounds the internal value to the displayed value [S1 PDF pp. 6, 44-45].
- **Engineering display:** `ENG` and the reverse-engineering key cycle the display through exponents
  that are multiples of three; the manual example shows `12.3456` cycling through `12.3456 00`,
  `12345.6 -03` and `12345600. -06` [S1 PDF pp. 6, 44-45].
- **FIX, SCI and NORM:** `MODE` `7` n fixes decimal places, `MODE` `8` n sets significant digits,
  and `MODE` `9` restores normal display [S1 PDF pp. 4, 44-45].
- **Input ranges** in the manual include `sin x`, `cos x`, `tan x` for |x| < 9 x 10^9 degrees,
  `sin^-1 x` and `cos^-1 x` for |x| <= 1, `tan^-1 x` for |x| < 10^100, `sinh x`/`cosh x` for |x| <=
  230.2585092, `tanh x` for |x| < 10^100, `log x`/`ln x` for 10^-99 <= x < 10^100, `e^x` for -10^100
  < x <= 230.2585092, `10^x` for -10^100 < x < 100, `sqrt x` for 0 <= x < 10^100, `x^2` for |x| <
  10^50, and `1/x` for |x| < 10^100 (x != 0) [S1 PDF pp. 11-12].

## Statistical calculations

- **SD mode** (`MODE` `3`) computes statistics for a single variable. Data are entered with the
  `DATA` key (the `M+` key in SD/LR mode); `DEL` removes an entry. Keys marked below the numeric
  keys recall `sigma_(n-1) x`, `sigma_n x`, mean `x`, `n`, `sum x` and `sum x^2` [S1 PDF pp. 2-3, 8,
  48-52].
- Manual SD example: data `55, 54, 51, 55, 53, 53, 54, 52` give mean `53.375`, `n = 8`, sum `427`,
  sum of squares `22805`, population standard deviation `1.316956719` and sample standard deviation
  `1.407885953` [S1 PDF pp. 48-49].
- The standard deviations are defined with `sigma_n = sqrt(sum (x - mean)^2 / n)` and
  `sigma_(n-1) = sqrt(sum (x - mean)^2 / (n - 1))`; the mean is `sum x / n` [S1 PDF pp. 50-51].
- **LR mode** (`MODE` `2`) performs linear regression and, through transformed data, logarithmic
  (`y = A + B ln x`), exponential (`y = A e^(Bx)`) and power (`y = A x^B`) regression [S1 PDF pp.
  11, 52-55].
- LR mode stores and recalls `sum x^2`, `sum x`, `n`, `sum y^2`, `sum y`, `sum xy`, mean x,
  `sigma_n x`, `sigma_(n-1) x`, mean y, `sigma_n y`, `sigma_(n-1) y`, constant term A, regression
  coefficient B, correlation coefficient r, and estimates `y'` and `x'`; in transformed regressions
  the corresponding sums of logarithms replace the raw sums [S1 PDF pp. 52-60].
- Data entry corrections and deletion are supported in both SD and LR modes [S1 PDF pp. 51-55].
- The manual's linear-regression example uses steel-bar length and temperature measurements and
  computes A, B, r and estimated values [S1 PDF pp. 53-54]. The logarithmic, exponential and power
  regression sections give further worked examples with estimates for given x or y values [S1 PDF
  pp. 55-60].

## Error conditions, power and storage

- Overflow or error is indicated by an `E` sign in the display and stops further calculation [S1 PDF
  pp. 9, 14]. Conditions include a result or accumulated total outside the range, a function input
  outside its allowed range, a BASE-N range error, unreasonable statistical operations, and
  exceeding 6 parentheses levels or 18 parenthesis pairs [S1 PDF p. 14].
- Releasing an error depends on the cause: `AC` releases range and function errors; for a
  parenthesis-level error `C` clears the entry, or `AC` displays the intermediate result reached
  just before the overflow and allows calculation to continue. Memory contents are protected against
  overflow and error [S1 PDF pp. 14-15].
- Power source: one alkaline-manganese LR44 or silver-oxide SR44 (G-13) battery; typical life
  approximately 4,100 hours (LR44) or 17,500 hours (SR44); power consumption 0.00003 W [S1 PDF pp.
  10-12; S2].
- Auto power-off switches the calculator off after approximately 6 minutes without operation; memory
  contents and mode setting are retained, and pressing `ON`/`AC` restores power [S1 PDF p. 10].
- Ambient temperature range 0-40 degrees C [S1 PDF p. 12].
- `KAC` (above `AC`) clears the constant memories; individual constant memories can be cleared with
  `0 Kin` and the corresponding number [S1 PDF pp. 17-18].

## Emulator notes and approximations

- The engine in `js/engines/casio-fx-570c.js` models the algebraic calculator described above:
  10-digit mantissa and 2-digit exponent, six pending-operation levels, up to 18 nested parentheses,
  independent memory, six constant memories, nine physical constants, fractions, percentages,
  sexagesimal conversion, BASE-N logic/arithmetic, and SD/LR statistics [S1 PDF pp. 4-60].
- Arithmetic uses JavaScript double precision with the manual's 10+2 digit formatting. The normal
  display uses at most ten digit positions and follows the manual's readouts, including truncated
  digits below one in examples such as `0.666666666` and `0.919018277`; SCI and FIX round and the
  engineering display drops trailing digits to fit the ten positions. As on the hardware, internal
  guard digits are retained between operations. Borderline results can differ by one unit in the
  last displayed place from a physical unit, particularly in statistical coefficients and
  transcendental values.
- The BASE-N implementation uses the manual's ranges and widths: 10-bit binary, 10-digit (30-bit)
  octal, 32-bit decimal and eight-digit (32-bit) hexadecimal. Negative values are two's-complement
  patterns, shown without a minus sign in binary/octal/hexadecimal and with a minus sign when
  converted to decimal. Logic operations operate on the bit width of the current base and return the
  matching signed value.
- The LR mode stores and recalls the paired sums, means, standard deviations, constant term,
  regression coefficient, correlation coefficient and estimates described in the manual. As in the
  manual's logarithmic, exponential and power examples, the user transforms the data and applies
  `ln` or `e^x` to the resulting coefficient or estimate; there is no separate sub-mode selection.
- The 18-parenthesis nesting limit raises the display's `L` error. The hardware's six-level register
  overflow rules are approximated by the nested-parenthesis check and the expression evaluator;
  extremely complex expressions beyond the 18-parenthesis limit are not reproduced level by level.
- The view follows the front photographs [S3, S5, S6] as the primary reference: a pale silver-grey
  slab with a dark charcoal upper panel, recessed grey-green LCD, dark mode reference panel, lighter
  grey-green function keys, darker charcoal numeric keys, and muted red `C` and `AC` keys. The
  lower-resolution calculator.org and CALCUSEUM photographs [S2, S4] corroborate the layout. No side
  or rear photograph has been found; the body is modelled from the front views. The CASIO wordmark
  and the blue-grey stroked `fx-570C` model mark are independently constructed inline SVGs; no
  runtime photographs are used.
- The high-resolution eBay photographs [S5, S6] clarify the moulded keycap lettering: heavy, wide
  sans-serif legends that nearly fill the keycaps, a lighter grey-green wash on the function keys, a
  deeper charcoal on the numeric keys, square bullets before `10+2 DIGITS` and `AUTO POWER-OFF`, and
  the `M` and boxed angular-unit indicators at the left and centre of the LCD. The view matches the
  lettering with a bold Arial/Helvetica stack, slight horizontal expansion and an embossed
  light-shadow treatment; the radical sign, degree-minute-second marks, stacked fraction, function
  arrow and parenthesis dashes are inline SVG glyphs rather than system-font characters. Because
  keycap lettering is live text, exact glyph shapes can vary slightly between operating systems
  while the weight, width, spacing and layout remain fixed.
- The discrete segment LCD is drawn from the shared seven-segment polygon primitives, including
  ghost segments, decimal points, fraction separators, degree/minute/second marks and the base
  suffix (`d`, `b`, `o`, `H`). The annunciator row shows the available printed indicators (`S`,
  boxed `M`, `M`, `K`, `hyp`, `BASE-N`, `SD`, `LR`, boxed `D`/`R`/`G`, `FIX`, `SCI` and the `E`/`L`
  error signs).
- Automatic power-off, battery replacement, the slide case, contrast changes and the exact
  random-number sequence are not simulated. `RAN#` uses the browser's pseudo-random generator and
  returns a three-decimal value from 0.000 to 0.999. The printed physical constants use the exact
  JIS Z-8202-1978 values in the table above.
- The manual uses multilingual parallel columns in the scan; page citations above refer to the
  scanned PDF page sequence in [S1], where many PDF pages contain two facing booklet pages.
- `node tests/engines.test.js` covers the manual's basic arithmetic, trig/log/hyperbolic examples,
  fractions, percentages, DMS, memory and constant recalls, engineering and FIX/SCI/NORM displays,
  BASE-N conversion/arithmetic/logic, SD statistics and steel-bar linear regression, plus error and
  power/reset behaviour.

## Sources

- S1. Casio Computer Co., Ltd., _Scientific calculator fx-570A / fx-570C / fx-991N Operating
  Instructions_, 60-page two-up scan. Local copy:
  `docs/sources/casio-fx-570c/Casio_fx-570C_manual.pdf`, linked from the calculator.org fx-570C page
  [S2] and downloaded from `http://www.manuals.rf.gd/Casio_fx-570C.pdf` (the host uses a short
  JavaScript cookie challenge before serving the PDF). A locally generated Tesseract OCR text file
  is stored beside it as `docs/sources/casio-fx-570c/Casio_fx-570C_manual_ocr.txt` and is a search
  aid only; the scanned pages are authoritative.
- S2. calculator.org, "Casio fx-570C". URL: `https://calculator.org/calculators/Casio_fx-570C.html`;
  photograph URL: `https://calculator.org/images/calculators/Casio_fx-570C.jpg`. Local research
  copy: `docs/sources/casio-fx-570c/casio_fx570c_calculator_org.jpg` (234 x 448 px). Lists 1985
  introduction, 1989 discontinuation, 60 functions, 44 keys, algebraic logic, LCD, 10-digit
  precision, 138 x 74 x 10 mm and Japan manufacture. Local research copy only; copyright Flow
  Simulation Ltd. The IT History Society page `https://ithistory.org/hardware/casio-fx-570c`
  republishes the same photograph (byte-identical local copy checked).
- S3. Casio.ledudu.com, "Casio - fx-570C - Scientific calculator". Page URL:
  `https://casio.ledudu.com/pockets.asp?type=661` (English: `&lg=eng`); full-size photograph URL:
  `https://casio.ledudu.com/images/calculs/casio/machines/zoom/FX570C.jpg`. Local research copy:
  `docs/sources/casio-fx-570c/casio_fx570c_ledudu.jpg` (447 x 800 px). Primary visual reference for
  the body, LCD, key colours, printed legends and key rows. Local research copy only; copyright
  remains with the site owner.
- S4. CALCUSEUM, "CASIO: FX570C". Page URL: `https://www.calcuseum.com/SCRAPBOOK/BONUS/09638/1.htm`;
  thumbnail URL: `https://www.calcuseum.com/SCRAPBOOK/BITMAP/EP/CASIO/_SMD09638.JPG`. Local research
  copy: `docs/sources/casio-fx-570c/casio_fx570c_calcuseum.jpg` (81 x 150 px). Used as a secondary
  visual check. Local research copy only.
- S5. eBay listing photograph showing a close-up of the upper keypad and display (1200 x 1600 px).
  URL: `https://i.ebayimg.com/images/g/3eYAAeSwi8lqrPUZ/s-l1600.webp`. Local research copy:
  `docs/sources/casio-fx-570c/casio_fx570c_ebay_ref_1.webp`. Used to check the keycap lettering
  weight and width, function/numeric key colour separation, lit `0.` display, `M` and boxed `D`
  indicator positions, model-mark colour, header lettering and square footer bullets. Local research
  copy only.
- S6. eBay listing photograph showing the full front of the calculator (1600 x 1200 px). URL:
  `https://i.ebayimg.com/images/g/t~gAAeSw98NrBH-f/s-l1600.webp`. Local research copy:
  `docs/sources/casio-fx-570c/casio_fx570c_ebay_ref_2.webp`. Used to check the full keypad layout,
  row proportions, display size and the body outline. Local research copy only.
