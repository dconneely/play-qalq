# Texas Instruments TI-51-III research notes

Emulated model: Texas Instruments TI-51-III programmable scientific calculator (1977), the
European-market version of the TI-55. This file records the facts used by the TI-51-III emulation in
this collection, with provenance tags keyed to the source list at the end.

## Identification and physical description

- The TI-51-III is the European version of the TI-55; the two calculators are functionally identical
  and differ only in model marking and market [S3, S4, S5, S6]. DATAMATH describes the European
  TI-51-III as "100% identically to the TI-55" [S3]. The English TI-55 owner's manual is retained
  beside the TI-51-III manual as the companion reference for the same machine [S2].
- DATAMATH, the Virtual Museum of Calculators, Anton Thimet and Viktor Toth give 1977 as the year of
  introduction [S3, S4, S5, S6]. The Virtual Museum of Calculators gives a production run of 1977 to
  1981 [S4]. CALCUSEUM lists 1976 [S8] and facele lists 1979 for its example [S7].
- The calculator was manufactured in Italy [S3, S4, S6, S8, S9]. The main integrated circuit is the
  TMC1503 (TMC1503NL) [S3, S4, S8]; the processor die is visible in the Arithmomuseum teardown
  photograph [S10], while facele lists a TMC1502 [S7].
- Published dimensions cluster around 147 to 148 mm long, 78 to 81 mm wide and 34 to 36 mm thick:
  148 x 78 x 36 mm and 180 g at DATAMATH [S3], 8 x 14.7 x 3.4 cm and 187 g at the Virtual Museum of
  Calculators [S4], 147 x 79 x 35 mm at Thimet [S6] and 147 x 81 x 35 mm and 145 g at CALCUSEUM
  [S8]. It uses the same bulky wedge-shaped "Majestic" housing family as the TI-30: dark blue-black
  plastic, thick at the display end and tapering towards the bottom. In front view the outline is a
  barrel or lens shape rather than a rectangle: the narrower rounded top widens along convex sides
  to its full width about three-fifths of the way down, then curves back in again towards the base
  (relative width about 92 per cent at the top, 100 per cent at three-fifths height and 97-98 per
  cent near the bottom in the straight-on Arithmomuseum view) [S4, S10, S13].
- The top of the face is a separate raised near-black module with rounded corners, set below a dark
  shoulder of shell. Inside it a thin champagne-metal frame surrounds two elements: a tall dark red
  LED window (the ghost digits sit in its upper half, with a dark band of glass below them) and a
  pebbled grey-mauve strip. The strip carries the cream TI logo (the outline of Texas with `ti`
  inside) and `TEXAS INSTRUMENTS` on the left, a black ribbed slide switch with a paler smooth end
  cap in a recessed slot on the right, a small red index mark immediately to the right of the
  switch, and a tiny pale rivet near the lower right corner [S10, S11, S12].
- The keypad below the display module is framed by a hairline gold border, with `TI-51-III` printed
  in gold at the upper right [S10, S11]. Forty keys are arranged in eight rows of five [S6, S9,
  S10]: the scientific and control keys are narrower warm-brown caps with cream legends; the digit,
  decimal-point and change-sign keys are wider ivory caps with black legends; the five arithmetic
  keys (`÷`, `×`, `−`, `+`, `=`) are golden yellow with black legends [S11, S12]. The high-
  resolution front views allow the key sizes and spacing to be read directly: function and operator
  keys about 56 x 38 design units, digit keys about 67 x 33, on a 90-unit column pitch and 72.5-unit
  row pitch inside a 560 x 1045 design box [S11].
- Second-function legends are printed on the panel above the keys in cream, except for the cyan
  conversion and coordinate legends (`P→R`, `in·mm`, `gal·l`, `lb·kg`, `°F·°C`, `D·R`, `G·R`,
  `DMS·DD`) and the green `CA` above `CLR` [S10]. A vertical bracket marked `Compute` runs down the
  right margin beside rows three to seven, and a horizontal bracket marked `Program` sits below the
  bottom row between the `0` and `+/-` keys [S10].
- Power is supplied by a rechargeable BP7 battery pack with an external AC9900/R adapter/charger
  [S3, S6]. Thimet describes the pack as a built-in rechargeable pack with a special external power
  connector [S6]. facele lists an AC9132 adapter for its example [S7].

## Display and formats

- The display is a red LED stick; DATAMATH and Viktor Toth describe it as an 8 + 2 digit display
  [S3, S5], Thimet as a 12-digit seven-segment red LED [S6], and CALCUSEUM as 8 + 2 + 2 digits [S8].
  The emulation models eight mantissa digits, a sign, a decimal point and a two-digit exponent with
  its own sign [S1 pp. 7, 10-11; S10].
- The standard display shows up to eight entered digits plus sign and decimal point; digits entered
  after the eighth are ignored [S1 pp. 7-8]. Trailing zeros in the decimal portion are not normally
  displayed, and a zero precedes the decimal point for numbers below one [S1 p. 8].
- A negative number carries its minus sign immediately to the left of the number [S1 p. 7]. The
  change-sign key negates the displayed mantissa, or the exponent when pressed after `EE` [S1 p. 8].
- `EE` enters an exponent of ten and switches the display to scientific notation until `CLR`,
  `INV EE`, `INV 2nd EE` or power-off removes it, when the value lies in the standard range [S1 pp.
  8-12]. Scientific notation normalises the mantissa to one digit left of the decimal point [S1 p.
  10].
- `2nd EE` (Eng) displays results in engineering notation with exponents that are multiples of three
  and one to three digits left of the decimal point [S1 p. 12].
- `2nd STO` (Fix) followed by a digit 0 to 7 rounds the display to that many decimal places [S1 p.
  13]. `INV STO`, `INV 2nd STO`, `CLR`, `2nd CLR` and power-off return to the standard display [S1
  pp. 8-13].
- All results are calculated to eleven digits and rounded to eight digits for display, using 5/4
  rounding [S1 p. 6, p. 164; S4]. The Virtual Museum of Calculators gives 8/8 + 2 digits for input
  and display and 11 + 2 digits internally [S4].
- The range of the calculator is about ±1 x 10^-99 to ±9.9999999 x 10^99 [S1 pp. 10, 162]. Numbers
  outside the standard range of about ±1 x 10^-7 to ±9.9999999 x 10^7 are shown in scientific
  notation [S1 p. 10, p. 12].
- A flashing display indicates an error, overflow or underflow; `CE` or `CLR` stops the flashing [S1
  pp. 13, 162]. After about 90 to 150 seconds without a key press the display blanks to a single
  travelling decimal point while retaining the calculation [S1 p. 6].

## Keyboard layout

The forty keys below are transcribed from the front photographs [S10] and the manual's key
descriptions [S1 pp. 7-9, 14, 20-39]. The first line of each cell is the key label, the text in
parentheses is the second-function legend printed above it.

| Row | Column 1          | Column 2          | Column 3          | Column 4          | Column 5           |
| --- | ----------------- | ----------------- | ----------------- | ----------------- | ------------------ |
| 1   | `2nd`             | `sin` (sinh)      | `cos` (cosh)      | `tan` (tanh)      | `CLR` (CA, green)  |
| 2   | `INV`             | `%` (Δ%)          | `lnx` (log)       | `e^x` (10^x)      | `x√y` (x!)         |
| 3   | `x⇄y` (P→R, cyan) | `x²` (Mean)       | `√x` (S. Dev)     | `1/x` (Var)       | `y^x` (Corr)       |
| 4   | `Σ+` (Σ−)         | `EE` (Eng)        | `(` (Const)       | `)` (π)           | `÷` (Slope)        |
| 5   | `STO` (Fix)       | `7` (Deg)         | `8` (Rad)         | `9` (Grad)        | `×` (Intcp)        |
| 6   | `RCL` (Exc)       | `4` (in·mm, cyan) | `5` (gal·l, cyan) | `6` (lb·kg, cyan) | `−` (x')           |
| 7   | `SUM` (Prod)      | `1` (°F·°C, cyan) | `2` (D·R, cyan)   | `3` (G·R, cyan)   | `+` (y')           |
| 8   | `CE` (R/S)        | `0` (Rst)         | `.` (Lrn)         | `+/-` (Sst)       | `=` (DMS·DD, cyan) |

- `2nd` selects the function printed above the next key; pressing `2nd` twice, or pressing a key
  with no second function, cancels it [S1 p. 9].
- `INV` reverses the next function: for example `INV sin` gives arcsine, `INV EE` removes `EE`,
  `INV SUM` subtracts from memory, and `INV` reverses the conversions and the statistical keys [S1
  p. 9].
- `CLR` clears calculations in progress, the constant and the display, and stops a flashing display;
  it does not clear the memories [S1 p. 8].
- `CE` clears entries made with the digit, decimal point and change-sign keys before a function key,
  and stops the flashing display [S1 p. 8].

## Arithmetic and algebraic logic

- The calculator uses the Algebraic Operating System (AOS): expressions are entered as written, with
  nine parenthesis levels and four pending operations [S1 pp. 4, 17-18; S4].
- Order of evaluation: special functions first, then percentage change, then powers and roots, then
  multiplication and division, then addition and subtraction, then `=`; operations of equal priority
  run left to right [S1 pp. 15-16].
- Worked manual example: `4 ÷ 5² × 7 + 3 × 0.5^60 cos =` gives `3.2413203` [S1 p. 16].
- Arithmetic keys `+`, `−`, `×`, `÷` complete previous operations of equal or higher priority and
  store the new operation; `=` completes all pending operations and prepares a new problem [S1 p.
  14].
- `x⇄y` exchanges the operands for multiplication, division, powers and roots, and enters or
  retrieves data in polar/rectangular and statistical calculations [S1 p. 14, p. 33].
- Starting a new number entry after `=` begins a new calculation; pressing an arithmetic key at the
  start of a new calculation clears any unfinished pending operations [S1 p. 14].

## Mathematical functions

- Single-variable functions act immediately on the displayed value without disturbing pending
  operations: reciprocal `1/x`, factorial `x!`, natural logarithm `lnx`, common logarithm `log`,
  powers of e and ten, trigonometric and hyperbolic functions, their inverses, square, square root,
  and conversions [S1 pp. 20-24].
- `1/x` gives the reciprocal (x not zero) [S1 p. 20]. `2nd 1/x` gives the factorial of integers from
  0 to 69; 0! = 1 [S1 p. 20].
- `lnx` gives the natural logarithm; `2nd lnx` gives the common logarithm [S1 p. 20]. `e^x` gives
  the natural antilogarithm; `2nd e^x` gives 10 to the x [S1 p. 21].
- `x²` squares and `√x` takes the square root of the displayed value [S1 p. 24]. The `y^x` key
  raises the displayed value y to the x power; the separate `x√y` key takes the xth root of y
  (`y [x√y] x`); `2nd y^x` (Corr) gives the correlation coefficient, and `2nd x√y` (x!) gives the
  factorial [S1 p. 20, p. 24, p. 37]. `x⇄y` swaps the two operands after entry [S1 p. 24].
- `2nd )` enters pi to eleven significant digits for calculations, displayed rounded to eight places
  [S1 p. 8].
- Angles are in degrees, radians or grads; the calculator powers up in degrees. `2nd 7`, `2nd 8` and
  `2nd 9` select Deg, Rad and Grad [S1 p. 21].
- `sin`, `cos` and `tan` give the trigonometric functions; `INV sin`, `INV cos` and `INV tan` give
  the inverse functions, with the usual principal ranges [S1 pp. 22-23].
- `2nd sin`, `2nd cos` and `2nd tan` give sinh, cosh and tanh; `INV 2nd sin` and the other `INV 2nd`
  trig keys give the inverse hyperbolic functions [S1 pp. 22-23]. The manual lists domain limits for
  each function, for example `sinh` and `cosh` below 227.95592 in magnitude and `|x| < 1` for
  arctanh [S1 p. 23, p. 163].

## Percentages, constants, conversions and coordinate conversion

- `%` converts the displayed number from a percentage to a decimal fraction [S1 p. 25].
- `2nd %` (Δ%) computes the percentage change between two values: enter the new value, `2nd %`, the
  old value, `=`, giving `(new − old) ÷ old × 100` [S1 p. 25].
- With `+`, `−`, `×` and `÷`, `%` computes add-on, discount, multiplication by a percentage and
  division by a percentage: for example `45 + 5 % =` adds 5 per cent to 45 [S1 pp. 25-26].
- `2nd (` (Const) stores a number and operation for repeated calculations with `+`, `−`, `×`, `÷`,
  `y^x`, `x√y` and `Δ%`: enter the operation, the constant m, then `2nd (`; each subsequent entry is
  completed with `=` [S1 p. 31].
- Unit conversions: enter the number, press `2nd`, then the key printed with the conversion; `INV`
  reverses the direction [S1 p. 32]. The pairs are: `in·mm` (inches and millimetres), `gal·l` (US
  gallons and litres), `lb·kg` (pounds av and kilograms), `°F·°C` (Fahrenheit and Celsius), `D·R`
  (degrees and radians), `G·R` (grads and radians) and `DMS·DD` (degrees, minutes, seconds and
  decimal degrees) [S1 p. 32]. Minutes and seconds in DMS values must each be below 99 [S1 p. 32].
- Polar and rectangular conversions use `2nd x⇄y` (P→R) and `INV 2nd x⇄y`: the radius or X value is
  shown first, and `x⇄y` retrieves the angle or Y value; the angle unit follows the selected mode
  and the polar angle lies between −90° and 270° (or equivalent radians/grads) [S1 p. 33].

## Memory

- Ten user memories numbered 0 to 9 are addressed by entering the register number after a memory
  key; omitting the number causes a flashing display [S1 p. 27; S3, S4, S6].
- `STO n` stores the display in memory n and `RCL n` recalls memory n into the display without
  clearing it [S1 p. 27].
- `SUM n` adds the display to memory n; `INV SUM n` subtracts it; `2nd SUM n` (Prod) multiplies
  memory n by the display; `2nd INV SUM n` divides memory n by the display [S1 pp. 28-29].
- `2nd RCL n` (Exc) exchanges memory n with the display [S1 p. 30].
- Statistical registers and program steps share the memory array: the statistical routines use
  memories 2, 3, 4 and 5, and program steps 17 to 31 are held in memories 9 and 8 [S1 p. 28]. Viktor
  Toth notes that 8 of the 10 memories remain free when the full program space is used [S5].

## Statistics and linear regression

- `Σ+` enters each data point for mean, variance, standard deviation and linear regression; the
  entry number N is displayed after each entry [S1 pp. 34-35, 38].
- `2nd Σ+` (Σ−) removes an unwanted data point that was just entered [S1 p. 34, p. 36].
- `2nd x²` (Mean) computes the mean, `2nd √x` (S. Dev) the sample standard deviation with N−1
  weighting, `2nd 1/x` (Var) the variance with N weighting, and `2nd y^x` (Corr) the correlation
  coefficient [S1 pp. 34-37]. `INV` before these keys gives the mean, variance and standard
  deviation of the x array [S1 p. 9, p. 35].
- Linear regression data pairs are entered with the `x⇄y` and `Σ+` keys and removed with `2nd Σ+`
  [S1 pp. 36-38]. The slope is `2nd ÷` (Slope), the y-intercept `2nd ×` (Intcp), and the correlation
  coefficient `2nd y^x` (Corr) [S1 p. 36].
- Given an x value, `2nd +` (y') estimates the corresponding y; given a y value, `2nd −` (x')
  estimates x [S1 p. 36].
- Trend-line analysis uses `Σ+` with y values only: x starts at 0 for the first point and increments
  by one for each subsequent entry [S1 p. 39].
- All statistical routines begin and end with `2nd CLR` to clear the statistical registers [S1 pp.
  34, 36].

## Programming

- Four programming keys are marked above the bottom row and right margin: `R/S` (`2nd CE`), `Rst`
  (`2nd 0`), `Lrn` (`2nd .`) and `Sst` (`2nd +/-`) [S1 pp. 46-47; S10].
- `2nd .` (Lrn) enters learn mode; the same sequence leaves it [S1 pp. 46-47]. In learn mode the
  display shows a two-digit step number (00 to 31) and a two-digit key code; the code is the row and
  column of the key, second-function codes use columns 6 to 0, INV is stored as its own step, and
  the number keys are stored as their numeric value [S1 pp. 47-48; S4].
- `2nd +/-` (Sst) single-steps through the stored steps in learn mode; `2nd 0` (Rst) resets the
  program counter to step 00; `2nd CE` (R/S) starts or stops a program outside learn mode, and
  placed in a program it stops execution to display an answer [S1 pp. 47-51].
- The calculator stores at most 32 merged-keystroke steps; second-function instructions occupy one
  step and INV occupies a separate step [S1 pp. 46-49; S3, S4, S5, S8]. There is no branching or
  conditional testing [S4, S5]. Steps 17 to 31 are stored in memory registers 9 and 8 [S1 p. 28].
- Programs execute from step 00 to the first `R/S` stop; `2nd 0` placed inside a program resets the
  program counter and allows simple loops [S1 pp. 50-51]. An undefined operation (for example the
  tangent of 90 degrees) stops a running program and flashes the display [S1 p. 60].

## Error conditions

- The display flashes when limits are violated or an invalid operation is requested; `CE` or `CLR`
  stops the flashing [S1 p. 162].
- Appendix B lists the error conditions: entry or result outside about ±1 x 10^-99 to ±9.9999999 x
  10^99, division by zero, square root or logarithm of an invalid value, inverse sine or cosine
  outside −1 to 1, tangent of 90 degrees and odd multiples, hyperbolic and inverse hyperbolic
  arguments outside their limits, factorial of a non-integer or out-of-range value, more than nine
  open parentheses or four pending operations, missing or invalid register numbers after memory
  keys, and invalid program operations [S1 pp. 162-163].
- Appendix C states that results are computed to eleven digits with guard digits and 5/4 rounding
  for the eight-digit display [S1 p. 164].

## Emulator notes

- The TI-51-III is one of the five calculators in the QALQ collection. Its emulation models it as an
  AOS calculator with an eight-digit display plus two-digit exponent, eleven-digit internal working
  precision rounded to the display, standard/scientific/engineering/Fix formats, and
  degree/radian/gradian modes.
- Arithmetic precedence, parentheses (nine levels), four pending operations, the function set,
  percentage and Δ%, universal powers and roots, hyperbolic and inverse functions, the ten memories
  with STO/RCL/SUM/Prod/EXC, the unit and coordinate conversions, DMS conversion, the statistical
  and linear-regression routines, and the constant facility follow the manual rules summarised
  above.
- The slide switch on the display module is the power control, shown at its right-hand position with
  the red index mark visible when on. The travelling-decimal power-saving display is not timed, and
  the rechargeable battery and charger are not simulated.
- Programming is modelled as up to 32 merged keystroke steps with the four programming keys (`R/S`,
  `Rst`, `Lrn`, `Sst`), a two-digit step/key-code display in learn mode, single stepping, running
  and stopping, reset-to-step-00 inside a program, and the manual's stop-on-error behaviour.
  Branching and conditionals are absent, as on the calculator.
- `2nd %` (Δ%), percentage add-on/discount, `Const`, `Fix`, `EE`/`INV EE`/`Eng`, the ten memory
  registers with `SUM`/`Prod`/`Exc` variants, all seven unit conversions, polar/rectangular
  conversion, DMS conversion, statistics and linear regression, and the four programming keys
  (`R/S`, `Rst`, `Lrn`, `Sst`) follow the manual's rules and examples [S1 pp. 8-51].
- Corrections after checking the manual and photographs: the `x√y` root is a primary key on row 2
  with `x!` as its second function, while `y^x` is on row 3 with `Corr` as its second function;
  `2nd EE` is engineering notation and `INV EE` returns to standard notation. Two arithmetic
  operators in succession pass the operation error. `CLR` keeps the angle mode, Fix setting and
  engineering format, while `2nd CLR` (CA) clears all memories and restores degrees and standard
  display.
- The view was recalibrated after the high-resolution Mulder Museum, Arithmomuseum and LastDodo
  front photographs became available [S11, S12, S14], with the shell outline checked against the
  calculator.org / Mark Bollman and Thimet photographs [S13]: the sides bend out from the narrower
  rounded top, reach full width about three-fifths of the way down, and bend back in towards the
  base. The left curved edge catches a blue-grey rim light while the right edge falls into shadow,
  as in the photographs. The dark display module sits below a shoulder of shell and carries a
  brighter champagne-metal frame around a 162-unit-tall LED window and a short 81-unit pebbled
  strip. The digit and ghost-segment row is only about 35 units tall and sits near the top of the
  window, leaving the red-tinted upper glass and the dark glass band below as in the photographs.
  Function and operator keys are 56 x 38 units and digit keys 67 x 33 units, with warm dark-brown
  function keys, ivory digits, golden-yellow operators, larger rounded legends, a gold serifed model
  mark with bars framing the Roman `III`, the Texas-outline TI logo with a vector `ti` monogram, a
  ribbed switch with a pale end cap and red index mark, and the Compute and Program brackets aligned
  to the photographs. Glossy top sheens, pebble grain on the strip, brushed-metal frame reflections
  and rim light on the barrel-shaped shell supply the photographic finish.
- The TEXAS INSTRUMENTS wordmark, the gold TI-51-III model mark, the Texas-outline emblem and its
  `ti` monogram are clean vector SVGs rather than contour traces. The wordmark and model lettering
  use path outlines generated from the Cinzel typeface at weights 800 and 900 [S15], laid out as
  small caps with wide spacing and checked at widths from 96 to 636 px; the emblem and monogram are
  constructed from simple polygons and strokes.
- Known approximations: eleven-digit BCD arithmetic is represented with floating-point arithmetic
  rounded to eleven significant digits before display rounding; guard-digit differences at the
  eighth displayed digit can therefore differ by one unit in the last place from the hardware. Sine,
  cosine and tangent of arguments lying within 1e-9 of an exact multiple of pi (or half pi) are
  returned as zero so that degree and radian identities display as 0. rather than a residual near
  1e-11. The statistical registers are modelled separately from the user registers rather than
  sharing the physical array with program steps 17 to 31. A program that loops without an R/S stop
  is capped after 3,200 steps with a flashing display so the browser cannot hang; hardware would
  loop until stopped or errored. Flashing errors blink through a CSS animation. The battery pack,
  charger, automatic power-off and travelling decimal point are not timed.

## Sources

- S1. Texas Instruments, _TI-51-III Owner's Manual_ (1978), 180-page scan, Internet Archive
  identifier `TI-51-IIIOwnersManualTesaxInstruments1978`. Item page:
  `https://archive.org/details/TI-51-IIIOwnersManualTesaxInstruments1978`. Local copies:
  `docs/sources/ti-51-iii/TI-51-III_Owners_Manual_1978.pdf` from
  `https://archive.org/download/TI-51-IIIOwnersManualTesaxInstruments1978/Low%20Quality_text.pdf`;
  and `docs/sources/ti-51-iii/TI-51-III_manual_ocr.txt`, a page-marked text extraction made locally
  from that PDF (the Internet Archive's raw OCR text is
  `https://archive.org/download/TI-51-IIIOwnersManualTesaxInstruments1978/Low%20Quality_djvu.txt`).
  The same item page was rechecked when the collection of references below was expanded; it is the
  source of the key tables, worked examples and error conditions used by the engine.
- S2. Texas Instruments, _TI-55 Owner's Manual_ (US edition of the same calculator), scan hosted by
  DATAMATH. URL: `http://www.datamath.net/Manuals/TI-55_US.pdf` (linked from the DATAMATH TI-51-III
  page as its manual download). Local copy: `docs/sources/ti-51-iii/TI-55_US_manual.pdf`.
- S3. Joerg Woerner, DATAMATH CALCULATOR MUSEUM, "Texas Instruments TI-51-III". URL:
  `http://datamath.org/Sci/MAJESTIC/TI-51-iii.htm`.
- S4. Virtual Museum of Calculators (arithmomuseum.com), "Texas Instruments TI-51-III". URL:
  `http://arithmomuseum.com/album.php?cat=c&id=33&lang=en`.
- S5. Viktor T. Toth, "Texas Instruments TI-51-III", Programmable Calculators exhibit. Page URL:
  `https://rskey.org/CMS/exhibit-hall?id=7&manufacturer=Texas+Instruments&model=TI-51-III&view=article`;
  photograph URL: `http://www.rskey.org/images/large/ti51-iii.jpg`. Local research copy:
  `docs/sources/ti-51-iii/ti-51-iii_rskey.jpg`.
- S6. Anton Thimet, calculator collection, "Texas Instruments TI-51-III". Page URL:
  `https://thimet.de/CalcCollection/Calculators/TI-51-III/Contents.htm`; front photograph URL:
  `https://thimet.de/CalcCollection/Calculators/TI-51-III/TI-51-III-M.JPG`. Local research copy:
  `docs/sources/ti-51-iii/ti-51-iii_thimet.jpg`.
- S7. facele.eu TI museum, "TI-51 III". Page URL:
  `https://facele.eu/index.php/ti-museum/calculators/texas-instruments/493-calculators-95`;
  photograph URL: `https://facele.eu/images/calculators/led/TI_0051_III.jpg`. Local research copy:
  `docs/sources/ti-51-iii/ti-51-iii_facele.jpg`.
- S8. CALCUSEUM, "TEXAS INSTRUMENTS: 51III". Page URL:
  `https://calcuseum.com/SCRAPBOOK/BONUS/08787/1.htm`; thumbnail URL:
  `https://calcuseum.com/SCRAPBOOK/BITMAP/EP/TEXAS-INSTRUMENTS/_SMD08787.JPG`. Local research copy:
  `docs/sources/ti-51-iii/ti-51-iii_calcuseum.jpg`.
- S9. calculator.org, "Texas Instruments TI-51-III". URL:
  `https://calculator.org/calculators/Texas_Instruments_TI-51-III.html`.
- S10. Photographs of the TI-51-III and TI-55 held locally: `ti-51-iii_thimet.jpg` (front view,
  Anton Thimet collection, S6); `ti-51-iii_arithmomuseum_lit.jpg` (A079-2n, lit angled view),
  `ti-51-iii_arithmomuseum_front.png` (A079-1, straight-on lit view with scale reference) and
  `ti-51-iii_arithmomuseum_inside.jpg` (A079-3n, teardown of the TMC1503NL board) from the Virtual
  Museum of Calculators album, S4, URLs `http://arithmomuseum.com/a/A079-1.png`,
  `http://arithmomuseum.com/a/A079-2n.jpg` and `http://arithmomuseum.com/a/A079-3n.jpg`;
  `ti-51-iii_facele.jpg` (facele.eu, S7); `ti-51-iii_rskey.jpg` (Viktor T. Toth, S5);
  `ti-51-iii_datamath.jpg` (DATAMATH, S3,
  `https://www.datamath.org/Sci/MAJESTIC/IMAGES/ti-51-iii.jpg`); `ti-51-iii_calcuseum.jpg`
  (CALCUSEUM thumbnail, S8); and the US-sibling views `ti-55_datamath.jpg` and
  `ti-55_back_datamath.jpg` (DATAMATH TI-55 page, `http://datamath.org/Sci/MAJESTIC/TI-55.htm`;
  image URLs `http://datamath.org/Sci/MAJESTIC/IMAGES/ti-55.jpg` and
  `http://datamath.org/Sci/MAJESTIC/IMAGES/TI-55_BACK.jpg`).
- S11. Ernst Mulder's Calculator Museum, "TI-51-III", page
  `https://calculator-museum.nl/calculators/ti-51iii-index.html` (framed content
  `https://calculator-museum.nl/calculators/ti-51iii-body.html`). Two high-resolution front
  photographs: `https://calculator-museum.nl/calculators/pictures/ti-51iii.jpg` and
  `https://calculator-museum.nl/calculators/pictures/ti-51iii-2.jpg`. Local research copies:
  `docs/sources/ti-51-iii/ti-51-iii_mulder_museum_1.jpg` and `ti-51-iii_mulder_museum_2.jpg`. Used
  for the recalibrated shell, module, key sizes, legend colours and the dark glass band below the
  digit row. Local research copies only; copyright Ernst Mulder.
- S12. Virtual Museum of Calculators (arithmomuseum.com), "Texas Instruments TI-51-III" album page
  with the A079 studio photographs, URL `http://arithmomuseum.com/album.php?cat=c&id=33&lang=en`;
  straight-on lit photograph `http://arithmomuseum.com/a/A079-1.png`. Local copy:
  `docs/sources/ti-51-iii/ti-51-iii_arithmomuseum_front.png`. Used to confirm the display window
  proportions, lit digit placement, the front-facing key outlines and the 92/100/97 per cent barrel
  width profile of the shell.
- S13. calculator.org, "Texas Instruments TI-51-III", page
  `https://calculator.org/calculators/Texas_Instruments_TI-51-III.html`; photograph by Mark Bollman,
  `https://calculator.org/images/calculators/Texas_Instruments_TI-51-III__MarkBollman.jpg`, local
  copy `docs/sources/ti-51-iii/ti-51-iii_calculator_org_markbollman.jpg`. Anton Thimet's calculator
  collection TI-51-III page, `https://thimet.de/CalcCollection/Calculators/TI-51-III/Contents.htm`,
  companion view `https://thimet.de/CalcCollection/Calculators/TI-51-III/TI-51-III-S.JPG`, local
  copy `docs/sources/ti-51-iii/ti-51-iii_thimet_side.jpg` (the page's `TI-51-III-M.JPG` duplicates
  the main `ti-51-iii_thimet.jpg` already held). Used to check the barrel-shaped shell outline and
  the visible curved side edges. Local research copies only; copyright Mark Bollman and Anton Thimet
  respectively.
- S14. LastDodo listing photograph of a TI-51-III on a wooden surface, supplied by the user. URL:
  `https://assets.lastdodo.com/image/ld_large/plain/assets/catalog/assets/1/d/b/3/pdf_db3b2dd0-8e56-012b-c68c-f79bc01c245f.jpg`.
  Local research copy: `docs/sources/ti-51-iii/ti-51-iii_lastdodo_ref.jpg`. Used to cross-check the
  barrel width profile (about 94 per cent at top, full width around mid-height and 94-95 per cent
  near the bottom), the small digit row at the top of the tall LED window, the short pebbled strip,
  the warm-brown function keys and the barred Roman numeral in the `TI-51-III` mark.
- S15. Cinzel variable font, copyright 2020 The Cinzel Project Authors, SIL Open Font License 1.1.
  Font URLs: `https://raw.githubusercontent.com/google/fonts/main/ofl/cinzel/Cinzel%5Bwght%5D.ttf`
  and `https://raw.githubusercontent.com/google/fonts/main/ofl/cinzel/OFL.txt` (Google Fonts page
  `https://fonts.google.com/specimen/Cinzel`). Local research copies:
  `docs/sources/fonts/Cinzel.ttf` and `docs/sources/fonts/OFL-Cinzel.txt`; licence text tracked at
  `docs/licences/Cinzel-OFL.txt`. Outlines at weights 800 and 900 were generated for the TEXAS
  INSTRUMENTS small-caps wordmark and the TI-51-III model mark.
