# Build spec: ham exam trainers

Read this whole file before doing any work in a new session. It is the source of truth for how the
trainers look, behave, and are checked. If a decision changes, update this file in the same session.

## What this is

Radio-themed study games for the three US amateur radio license exams, built for Brooke (General
licensee, studying for Extra). One page per exam, used mostly on a phone. Each page is published two ways from the
same template: as a Claude artifact (Brooke's own copy, progress synced to her Claude account) and on the public
website (anyone with the link, installable to the home screen, works offline, progress saved on each device).

| Exam | Element | Pool in force | Exam size | Pass | Status |
|---|---|---|---|---|---|
| Technician | 2 | 2026-2030, Feb 19 2026 revision (July 1 2026 - June 30 2030), 409 questions | 35 | 26 | Live, notes done |
| General | 3 | 2023-2027, 6th errata Feb 4 2026 (through June 30 2027), 423 questions | 35 | 26 | Built, notes done, families in progress |
| Extra | 4 | 2024-2028, 4th errata Feb 4 2026 (through June 30 2028), 599 questions | 50 | 37 | Live, notes done, family pages in progress |

Each exam draws exactly one question from every group (35 or 50 groups). Before building or republishing an
exam, search the web for newer NCVEC errata or withdrawn questions and update `sources/` if any exist.

## The study loop (Brooke's method; don't change it without asking)

1. Pick a band (subelement). First run = straight practice test of every question in it, no notes shown.
2. Signal report (debrief) after each run: every miss with the wrong pick, the right answer, and its Elmer's note.
3. Repeat runs: on a miss, a "Why? Show the note" button opens the Elmer's note.
4. Readiness = share of the band's questions answered right the last time they were seen. Cleared at 80%.
5. Mock exam (VE session): one random question per group, no feedback until the end, pass line as above.
6. S-meter on the home screen: needle = projected exam score (sum of per-group readiness); S9 = pass line;
   pass odds = Poisson-binomial over groups.
7. Answer order is shuffled on every showing.

## Elmer's notes

One per question, in `exams/<exam>/notes/*.json` as `{"QID": "note"}`. Rules:
- Say why the correct answer is right in 1-2 short sentences. Add a memory hook only if it truly helps.
- Math questions show the arithmetic with the real numbers from the question.
- Figure questions say how to find the answer on the figure (what the symbol or point looks like).
- Plain text only (no HTML, no double quotes). Pitch: Technician = newcomer; General and Extra = more technical.
- Never state anything the pool's answer key contradicts. Run `tools/pool.py check` after writing.

## Family pages ("Still confused?") — the current project

Some questions form families: several questions test one idea from different angles, and the wrong answers
pull from the neighboring idea (series vs. parallel, capacitor vs. inductor, which propagation when, formulas).
Each family gets an interactive learning page.

**Wiring in the app**
- A question in a family shows a "Still confused?" button under its Elmer's note (in runs and in the debrief).
- The button opens the family page (hash route `#family-<id>`, back returns to where you were).
- The page ends with "Drill these N questions": a run of exactly the family's questions, using the normal loop
  ("Why? Show the note" on misses). Its runs are logged in `P.runs` under the key `family-<id>`.
- The page opens over the current view and back returns to the exact spot (same answered question, same debrief).
- The Topics tab lists every published family page under "Still confused? pages" (deep links don't reach the page
  inside the Claude artifact frame, so this is the way in outside a run).
- Only finished family pages are published: `tools/site.py build` copies each `families/<exam>/<id>.json` into
  `exams/<exam>/site/families/` and writes a site `_index.json` listing just those. The button appears only for them.
- Each exam has `families/<exam>/_index.json` listing families and their question IDs. A question may belong to
  at most two families. Questions not in any family get no button.

**Scope rule (Brooke's, strict)**: a family page for an exam contains only what that exam's pool tests. No
extra theory, no content from another exam's pool. If a fact isn't needed to answer one of that exam's
questions, it doesn't go on the page.

**Reuse across exams**: a family is one concept with a layer per exam, stored separately:
`families/technician/<id>.json`, `families/general/<id>.json`, `families/extra/<id>.json`. A later exam may
reuse an earlier layer's wording or interactive widget, but its layer is written and checked against its own pool.
Build order: all Technician families first, then the General site and its families, then Extra families.

**What every family page has, in this order**
1. Title and a one-line "the idea" statement.
2. The core rule, formula, or map, shown big.
3. One interactive piece that makes the idea physical (see widget list). This is the heart of the page.
4. Side-by-side comparison of the look-alike terms (when the family has look-alikes).
5. "Traps the exam sets": the specific wrong answers the pool uses, each with one line on why it's wrong.
6. Every question in the family: question, correct answer, and its Elmer's note (collapsed by default).
7. "Drill these N questions" button.

**Family file format** (`families/<exam>/<id>.json`)
```json
{
  "id": "series-vs-parallel",
  "exam": "technician",
  "title": "Series vs. parallel",
  "idea": "Series = one path, same current. Parallel = side by side, same voltage.",
  "core": {"type": "rule-table", "rows": [["", "Series", "Parallel"], ["Same everywhere", "Current", "Voltage"]]},
  "widget": {"type": "circuit-toggle", "config": {}},
  "compare": [{"term": "Voltmeter", "how": "In parallel, across the part"}, {"term": "Ammeter", "how": "In series, in the path"}],
  "traps": [{"q": "T7D03", "wrong": "In parallel", "why": "Current must flow through the meter, so it goes in series."}],
  "questions": ["T5D13", "T5D14", "T7D02", "T7D03", "T0A08", "T6D11"]
}
```
`questions` must match `_index.json`. Every `traps[].wrong` must be an actual wrong answer of that question.
`compare` is optional. `tools/site.py check <exam>` checks ids, `_index.json` agreement, the two-family limit and traps.

**Core types** (`core.type`): `rule-table` (`rows`, first row is the header), `formula` (`text` shown big, optional
`lines` under it), `list` (`items` as `[term, meaning]` pairs). Add new types to `coreHtml` in `app/template.html`.

**Widget types** (build each once as a reusable component; add new types here when needed)
- `formula-triangle`: E/I/R or P/I/E triangle; tap the unknown, enter two values, see the working.
- `calculator`: sliders or inputs with live result and the working shown (wavelength, battery hours, dB).
- `ladder`: an ordered scale to tap through (prefixes, bandwidths, frequency ranges, dB steps).
- `sort-bins`: drag or tap cards into two or three bins (series/parallel, capacitor/inductor, RACES/ARES).
- `match`: connect terms to definitions or symbols to names.
- `scenario`: pick conditions (time of day, season, sunspots, band) and see which propagation or answer applies.
- `band-chart`: interactive band/segment map with privileges, power, and modes.
- `figure-explorer`: tap the numbered parts of a pool figure to reveal each name and its job.
- `circuit-toggle`: small animated circuit that switches between two arrangements.
- `power-wheel`: P, E, I, R wheel; type any two, the formula for each of the others lights up (presets: `vals` with two of P/E/I/R).
- `sine-wave`: a sine wave sized by slider or by typing peak, peak-to-peak, RMS or watts; shows all three voltages and PEP into a load (presets: `kind` pk/pp/rms/w, `v`, optional `ohms`, `carrier`).
- `s-meter`: an S meter with two needles; first reading plus a dB change gives the power ratio (presets: `from` in dB relative to S9, `d`).
- `combiner`: resistors, inductors or capacitors drawn in series or parallel with the total worked out (presets: `kind` R/L/C, `mode`, `parts` as [value, prefix]).
- `transformer`: two windings with turns sliders; voltage, current (wire thickness) and impedance ratios, feed from either side, impedance matching (presets: `np`, `ns`, `vp`, optional `flip`, `zp`/`zs`).
- `reactance-graph`: log-log graph of XL and XC against frequency with sliders for f, L, C; series or parallel net impedance; resonance marker; "real coil" mode shows self-resonance (presets: `f` in MHz or `at: true` to snap to resonance, `L` µH, `C` pF, `mode`, optional `srf`, `show` L/C).
- `antenna-ruler`: dipole, quarter-wave vertical or 3-element Yagi drawn to scale beside a 6 ft person, band buttons and a frequency slider (presets: `f` MHz, `kind` dipole/quarter/yagi).
- `fm-spectrum`: FM sidebands (Bessel) with Carson's bandwidth box, deviation and audio sliders, and an oscillator → multiplier → transmitter chain (presets: `dev`, `af` kHz, optional `osc`, `out` MHz, `hi`).
- `link-budget`: dBm staircase from transmitter to receiver with the sensitivity line and margin; receiver sensitivity from front-end gain, noise figure and bandwidth (presets: any of `w`, `tl`, `ta`, `path`, `ra`, `rl`, `bw`, `nf`, `g`, `focus: "rx"`).
- `mixer`: three modes on a spectrum: receiver mixer (RF, LO, IF filter, image), balanced modulator (sideband filter), product detector (BFO error) (presets: `mode` rx/mod/det, `rf`, `lo`, `img`, `af`, `filt`, `bfo`).
- `two-tone`: two audio tones into an SSB transmitter on a spectrum, with drive; odd-order products appear beside the tones when overdriven (presets: `a1`, `a2` Hz, `drive` 0-100, optional `hi`).
- `sun-timeline`: flare, CME, coronal hole or the Sun's rotation, with a log time slider and band-condition tiles at Earth (presets: `ev` flare/cme/hole/rot, `t` minutes).
- `sun-indices`: sunspot slider (solar flux and which bands 160-10 m are open by day) and a tappable 3-hour K chart with the day's A index (presets: `ssn`, `k` quiet/storm, `focus` sfi/20/k/a).
- `ionosphere`: layer cross-section with frequency, takeoff angle and day/night/flare; ray absorbed, refracted (with hop distance) or through; LUF, MUF, critical frequency and angle (presets: `f` MHz or `snap` muf/fc/ca, `el` degrees, `tod`; config `mode` muf/regions sets the lead text).
- `skip-zone`: cross-section with ground wave, skip zone and sky wave; slide the other station's distance, turn scatter on (weak, fluttering meter), and Listen to it (presets: `band` 40/20/10, `d` miles, `scatter`, `focus` which/flutter/distort/weak).
- `great-circle`: azimuthal map centred on the station with cities, a turnable beam, short or long path (long = +180°, drawn round the rim), and the echo delay when both paths are open; Listen plays it (presets: `to` city, `path` short/long, `both`, `focus: "map"`).
- `band-tuner`: tune a displayed carrier across a band (`USPLAN` in the template: General/Extra segments in kHz); the signal sits on its mode's sideband (voice LSB below 10 MHz, USB above; RTTY LSB; FT8 USB), with a 16 kHz close-up of the edges and a General/Extra privilege check (config `bands`, `modes`; presets: `b`, `f` kHz, `m`, `lic`, `focus` ssb/conv/hf/extra/upper).
- `power-limit`: band buttons and a power knob against the limit, measured as PEP at the transmitter output; 30 m 200 W, 60 m 100 W ERP with an antenna-gain slider, spread spectrum 10 W (presets: `b`, `w`, `g` dBd, `ss`, `focus` pep/bw/gain).
- `beacon`: the NCDXF/IARU beacon network (18 beacons rotating over 14.100, 18.110, 21.150, 24.930, 28.200 MHz) with a time slider and Listen (call sign, then dashes at 100, 10, 1 and 0.1 W, as many heard as conditions allow), and a "your own beacon" rule check (presets: `tab` net/own, `t`, `b`, `cond`, `ob`, `f` kHz, `w`, `two`, `mode` cw/wspr, `focus`).
- `bw-scope`: signal widths side by side (tap to pick), spectrum with a neighbour at a set gap, receiver filter, overmodulation (splatter, waterfall lines), symbol-rate slider for data (presets: `m` cw/ft8/rtty/ssb/am/fm, `sp`, `fw` Hz, `over`, `rate`, `focus`).
- `voice-scope`: SSB voice envelope on a scope with mic gain, speech processor, ALC (6 dB range) and flat-topping; data (AFSK) mode (presets: `mic` 0-100, `proc` dB, `mode` voice/data, `focus`).
- `mod-scope`: audio or data in, RF out on a scope for AM (with envelope), FM, PM and FSK (presets: `m` am/fm/pm/fsk, `lvl`, `focus` scope/env/react).
- `rx-panel`: a receiver with one problem (whistle, pops, overload, hiss, neighbour, pileup) and notch, blanker, NR, attenuator, reverse sideband and dual-VFO controls; Listen plays it (presets: `p`, `on` list, `nr`).
- `waterfall`: a live FT8 waterfall on 20 m (dial 14.074 MHz; frequency across, time down, strength as brightness) with 15-second even/odd slots; tap a trace to decode it (report, 8-tone close-up, SNR slider), pick your transmit slot and tap a clear spot (your own slot mutes the receiver); clock error past 1 s stops decoding; overdrive shows the side lines (presets: `sel` station 0-5, `snr`, `tx` off/even/odd, `txf` Hz, `clock` s, `over`, `focus`).
- `rtty`: K1ABC's RTTY (170 Hz, 45.45 baud, LSB) on an audio spectrum with your decoder's mark/space slots; sideband, shift, baud and REV; the decoder prints clean copy, bit-flipped Baudot (reversed) or garbage; tap a letter for its Baudot frame; AFSK vs. direct FSK; Listen plays it (presets: `sb`, `shift`, `baud`, `rev`, `gen` afsk/fsk, `ch`, `focus`).
- `psk`: phase wheel for BPSK31/QPSK31 with a carrier strip, a wrong-sideband switch (only QPSK breaks), and a Varicode typer comparing lowercase and capitals in bits and seconds (presets: `m` bpsk/qpsk, `wrong`, `text`, `focus`).
- `arq`: a five-packet file on a ladder diagram through adjustable interference; ARQ (connect, ACK/NAK, resends, timeouts, dropped link after 4 tries) or FEC (redundant data repairs or fails); a third station refused; tappable header/data/check (presets: `mode` arq/fec, `noise`, `seed`, `join`, `part` hdr/data/crc, `focus`).
- `net-map`: Winlink (packet, PACTOR or VARA; tune to the gateway's published frequency and connect, or wait in vain), an AREDN mesh in town (tap relay nodes A, B, C, E, F to knock them out; the route heals), and which mode groups carry voice (presets: `tab` winlink/mesh/modes, `proto`, `tuned`, `act` connect/wait, `down`, `grp` dv/ft/ws/wl, `focus`).
- `cw-qso`: a CW contact (W7QQ and K1ABC) with every Q signal and prosign the pool asks about as a tappable code (meaning, Morse, Listen; each line plays on its own), plus tabs for zero beat (two tones that merge), answering speed (CQ speed against your copy speed) and break-in (full QSK, semi, manual switch on a timeline, with the other station's dits heard or missed) (presets: `tab` qso/zero/speed/bk, `tok`, `off` Hz, `cq`/`me` wpm, `bk` full/semi/manual).
- `rectifier`: half-wave, full-wave (center tap), bridge or switchmode as a parts strip and a scope (AC in grey, DC out blue on the same scale); filter none, capacitor, or choke and capacitor; bleeder; pull the plug to watch the filter capacitor drain in seconds or stay charged; switchmode shows 60 Hz and 100 kHz transformers to scale (presets: `k` half/full/bridge/smps, `f` none/c/lc, `bl`, `plug`, `focus`).
- `amp-class`: Class A, AB, B or C with an FM, AM or SSB signal: input with the bias line, device current (conduction angle), output and its envelope (Class C distorts AM/SSB), typical efficiency bars; an efficiency calculator (RF out / DC in from plate volts and current); a tube tune-up (TUNE dips the plate current, LOAD sets output within the plate current limit, neutralization off makes it self-oscillate) (presets: `tab` cls/eff/tune, `cls`, `sig`, `v`, `ma`, `out`, `tune`, `load`, `neut`, `focus`).
- `logic`: AND gate with two input switches, a lamp and its truth table; an n-bit counter (2-4 bits) with a clock button and all 2^n states; a 4-stage shift register with data in and clock; CMOS vs. TTL power and an op amp's analog output (presets: `tab` and/cnt/sr/ic, `a`, `b`, `bits`, `n`, `reg`, `din`, `chip` cmos/ttl/opamp, `focus`).
- `filter-curve`: a filter's response in dB, band-pass (audio) or low-pass (MHz); analog = fixed 2.4 kHz/500 Hz crystal filters, DSP = drag the edges and steepness; name buttons mark passband, insertion loss, cutoff (half power), rolloff, ultimate rejection and bandwidth; a notch to tune onto a carrier (presets: `kind` bp/lp, `dsp`, `lo`, `hi`, `ord`, `fc`, `notch`, `nf`, `focus`).
- `iq-sdr`: I/Q phasor with an adjustable phase difference (90 = circle), I and Q numbers for AM/FM/SSB/PSK, the SDR's hardware and software blocks, and a DDS with a stepped DAC output and optional filter (presets: `tab` iq/mod/sdr/dds, `ph`, `m`, `blk` adc/filt/det/mod/dac, `f` MHz, `lpf`, `focus`).
- `bias-lab`: diode I-V curves with a voltage slider (germanium 0.3 V, silicon 0.7 V, LED lights forward biased), a transistor switch on its load line (cutoff, active, saturation), a MOSFET cross-section (insulated gate opens a channel), a tube with control grid voltage and a screen grid (presets: `tab` diode/bjt/mos/tube, `part` ge/si/led, `v`, `drive`, `g`, `grid`, `scr`, `focus`).
- `parts-bench`: capacitor types, wire-wound vs. film resistor impedance against frequency, air coil vs. ferrite toroid field, ferrite mixes against frequency, a ferrite bead on coax (presets: `part` elec/cer/ww/tor/mix/bead, `f` MHz, `bead`, `focus`).
- `connector-chart`: RCA phono, BNC, SMA and type N as bars on a log frequency chart (DC to 20 GHz) with a frequency slider (presets: `pick` rca/bnc/sma/n, `f` MHz).
- `shack-rf`: ground wire length against the band (RF voltage on the case peaks near a quarter wave), what SSB, CW and arcing sound like in audio gear with bypass capacitor and ferrite choke, bonding vs. separate grounds (hum, hot spots), and a grounded chassis with an internal short (presets: `tab` wire/hear/bond/safe, `band` 40/20/10, `len` ft, `src` ssb/cw/arc, `cap`, `choke`, `bond`, `gnd`, `fault`, `focus`).
- `breaker-panel`: AWG 16/14/12 wire against 15/20/30 A breakers (wire temperature bar), the four wires of a 240 V circuit, a GFCI with load, leak or overvoltage, and lightning protection (arrestor place, solder or clamp, bonded rods) (presets: `tab` amps/v240/gfci/bolt, `awg`, `brk`, `w` hot/neut/gnd, `flow` load/leak/over, `arr` entry/ant/pole, `joint` clamp/solder, `bnd`, `focus`).
- `rf-exposure`: a time-averaging meter (power, mode duty cycle FM 100/CW 40/SSB 20%, share of the period on the air, distance; % of an example limit, 1 mW rule), the evaluation steps, and two cases (beam on a neighbour, indoor antenna) (presets: `tab` avg/eval/case, `w`, `m`, `on`, `d`, `step` ex/eval/over, `cs` beam/indoor, `away`, `focus`).
- `feedline-sim`: 50-ohm line to a resistive load with standing waves drawn on the line, line loss (SWR at the radio drops, total loss rises), tuner at the radio, directional wattmeter readings, antenna analyzer (presets: `r` ohms, `loss` dB, `tuner`, `an`, `focus`).
- `line-builder`: parallel-conductor line drawn to scale (spacing and wire diameter set Z0 = 120 acosh(D/d); length and frequency don't) and a typical coax's loss in dB per 100 ft against frequency (presets: `tab` par/coax, `D`, `d` inches, `len` ft, `f` MHz, `focus`).
- `dipole-lab`: feed point impedance against dipole height, feed position (center to end-fed), ground-plane radial slope and ground-mounted radials, and horizontal vs. vertical ground loss (presets: `tab` h/feed/gp/pol, `h` λ, `p` λ, `ang`, `mount` elev/ground, `focus`).
- `pattern-viewer`: azimuth pattern from above for a dipole (low or high elevation angles, height), ground plane, halo, small loop, Yagi (main lobe, front-to-back) and Beverage (presets: `ant`, `el` low/high, `h`, `focus`).
- `yagi-builder`: elements, spacing and element diameter with gain, beamwidth, bandwidth and front-to-back; two stacked; gamma or hairpin match; dBi vs. dBd scale (presets: `tab` build/stack/match/dbi, `n`, `sp`, `fat`, `stk` one/two, `m` gamma/hair, `focus`).
- `mobile-whip`: short whip with no loading, base coil or capacitance hat, efficiency and bandwidth bars, tip discharge and corona ball; trap dipole on 40 or 20 m with the harmonic it also radiates (presets: `tab` whip/trap, `len`, `load`, `corona`, `band`, `focus`).
- `power-bench`: solar panel of 0.5 V cells in series and parallel strings with sun, series diode, charge controller and lead-acid or LiFePO4 battery; lead-acid discharge voltage against the 10.5 V floor and internal resistance against available current; a car with battery, alternator or aux socket feed, heavy or thin wire, and noise sources (presets: `tab` sol/bat/car, `ns`, `np`, `sun`, `diode`, `ctrl`, `chem` pb/lfp, `v`, `ri`, `src` bat/alt/aux, `wire` heavy/thin, `chg`, `fuel`, `ecu`, `focus`).
- `ve-timeline`: days since passing with the 365-day CSCE mark and the /AG suffix until the upgrade is posted; expired license class and years against the 2-year grace (element credit); age, class and citizenship for VE accreditation (presets: `tab` csce/exp/ve, `d`, `posted`, `y`, `old` nov/tech/gen/adv/extra, `age`, `cls` tech/gen/extra, `cit` us/non, `focus`).
- `whose-rules`: operator and station location for remote control; third-party agreement, who the third party is and what the message is; 10 m repeater relaying a 2 m Technician and automatic digital stations by band and who starts; ITU regions (presets: `tab` rem/tp/auto/itu, `you`, `stn`, `dest`, `who`, `msg`, `part`, `rc`, `band`, `init`, `reg` r1/r2/r3, `focus`).
- Technician hands-on widgets (Dec 2026 upgrade; replace the match, sort and text-scenario pages): each one's result text quotes the pool's correct answer for every preset, so a preset's `focus` lights the sentence that answers it.
- `meter-bench`: battery and lamp with a meter knob (voltmeter across, ammeter in the path, watts, ohms unplugged), an AC generator whose cycles you count over one second, and capacitor, inductor and AC load with their units (presets: `tab` dc/ac/parts, `knob` V/A/W/R, `v`, `hz`, `part` C/L/Z, `focus`).
- `store-lab`: capacitor plates with an insulator and electric field (voltage slider), a coil with its magnetic field (current slider), and inductor + capacitor swinging energy back and forth (a resistor just burns it off) (presets: `tab` cap/coil/lc, `v`, `i`, `mate` cap/res, `focus`).
- `opposition`: DC, AC or RF through a resistor with an ammeter and current trace; same opposition to all, impedance for AC (presets: `src` dc/ac/rf, `r`, `focus`).
- `part-jobs`: power supply chain (wall, transformer, rectifier, regulator) with a scope after each block and a wall-voltage slider; a diode with a flippable battery; transistor switch with power gain; relay; integrated circuit to zoom into (presets: `tab` sup/dio/sw/ic, `blk`, `mains`, `flip`, `dev` tr/relay, `drive`, `coil`, `zoom`, `focus`).
- `lead-bench`: diode (anode, cathode, stripe; turn it around), bipolar transistor (emitter, base, collector) and FET (gate, drain, source) with tappable leads and a control slider (presets: `tab` dio/bjt/fet, `lead`, `flip`, `drive`, `focus`).
- `radio-chain`: transceiver block diagram; sensitivity (weak signal out of the noise), selectivity (filter width), oscillator, VFO tuning on a spectrum, mixer, transverter, modulation on a scope (presets: `blk`, `sens`, `bw`, `vfo` kHz, `mic`, `xvt`, `focus`).
- `fm-mic`: FM handheld (loudness and mic distance against the 5 kHz deviation limit; peaks drop out), SSB mic gain (flat-topped envelope), an FM signal tuned off frequency, a repeater report with three switchable causes, RF feedback into the mic cable with a ferrite choke (presets: `tab` fm/ssb/off/rpt/rf, `loud`, `dist`, `gain`, `off`, `f1`-`f3`, `choke`, `focus`).
- `swr-meter`: solid-state radio, 50-ohm coax and an antenna impedance slider; analog SWR meter, directional wattmeter readings, power foldback above 2:1, a loose connector (needle jumps) and an antenna tuner (presets: `z`, `loose`, `tuner`, `focus`).
- `coax-lab`: 100 W down 100 ft of RG-58, RG-213 or hardline, solid or foam, against frequency (loss to heat, loss curves); UV and water on the jacket over the years; PL-259 vs Type N against frequency (presets: `tab` loss/wet/plug, `cab`, `foam`, `f` MHz, `yrs`, `uv`, `plug` pl/n, `focus`).
- `antenna-tune`: dipole length against resonant frequency, a loading coil on a mobile whip, a handheld antenna's length against efficiency (19 in = 1/4 wave on 2 m), 1/4 vs 5/8 wave whip patterns (presets: `tab` dip/coil/hand/whip, `len` ft, `coil`, `inch`, `kind` q/f, `focus`).
- `sig-width`: CW, SSB, FM and fast-scan TV widths on a log scale with a close-up, and an SSB receive filter against noise (best at 2400 Hz) (presets: `tab` lad/filt, `m` cw/ssb/fm/tv, `fw` Hz, `focus`).
- `prop-path`: cross-section of curved Earth, the lower atmosphere and the E and F regions with a ray to a station past the horizon: sporadic E cloud, tropospheric duct (inversion slider), aurora, knife-edge ridge, meteor trails by band, F region by band, sunspots and time; Listen plays it (presets: `m` es/duct/aur/knife/met/f2, `cloud`, `inv`, `band` 10/6/2/70, `sun` hi/lo, `tod` day/night, `focus`).
- `wave-pol`: a radio wave drawn in 3D with its electric (blue) and magnetic (red) fields at right angles, tilted by the transmitting antenna; two antennas over line of sight (cross-polarization loss), the ionosphere rolling the tilt, horizontal for VHF/UHF CW and SSB (presets: `tab` wave/los/iono/dx, `tx`, `rx` degrees from vertical, `use` fm/ssb, `focus`).
- `weather-path`: a path between two stations with clear, fog or heavy rain and trees, against a band slider from 10 m to 3 cm (presets: `f` MHz, `wx` clear/fog/rain, `trees`, `focus`).
- `license-clock`: the numbers on a slider each: a license's 10-year life with the 90-day renewal window and 2-year grace, what lets a first license transmit, a contact clock with IDs every 10 minutes and at the end, a space-station altitude against 50 km, and club members against four (presets: `tab` life/first/id/space/club, `t` years, `proof` csce/arrl/fcc/mail, `min`, `km`, `n`, `focus`).
- `station-roles`: who is in charge in each situation, drawn as people, stations and links: control operator and licensee, a repeater relaying a bad signal, a satellite uplink, frequency coordination, RF exposure, local/remote/automatic control and auxiliary stations. `tabs` picks which situations a family shows (presets: `tab`, `op` self/guest/none, `cls`, `seg`, `mode` local/remote/auto, `kind`, `up`, `step` 1-3, `focus`).
- `rule-switch`: pick an activity the rules mostly ban, then try each condition; the on-air lamp lights only for the real exception (presets: `act`, `cond`, `focus`).
- `emcomm`: sign up for RACES and ARES and see which door opens with civil defense certification or ARES registration, plus a banner showing FCC rules over RACES, ARES and FEMA work (presets: `tab` join/rules, `cd`, `ares`, `op`, `focus`).
- `repeater-key`: getting into a repeater: offset plus CTCSS tone or DCS code, the reverse button, a DTMF keypad that shows and plays its two tones, a DMR code plug with color code and talkgroup, and a linked network (presets: `tab` in/rev/dtmf/dmr/link, `off`, `acc`, `need`, `rev`, `key`, `cc`, `tg`, `src`, `focus`).
- `net-link`: your voice from radio to internet to far station: IRLP dialled with DTMF, EchoLink from a computer once registered, VoIP packets, a gateway and a hotspot (presets: `tab` irlp/echo/voip/gate/hot, `dial`, `reg`, `focus`).
- `rfi-fix`: interference and where the fix goes: a neighbor's FM radio overloaded by your signal, a harmonic or a spur (filter at the receiver vs. the transmitter), a broadcaster swamping your 2 m rig, a neighbor's device, cable TV connectors (presets: `tab` nb/mine/dev/catv, `src`, `fix`, `chk`, `mf`, `step`, `cf`, `focus`).
- `lightning-path`: a strike and the path it takes: arrester location and bonded rods, the tower's ground rods, wire route and conductor, and where a fuse goes in a 120 V circuit (presets: `tab` house/tower/fuse, `arr`, `bond`, `tg`, `rt`, `cond`, `fz`, `focus`).
- `wave-ruler`: a wave on a ruler with 300 / MHz and the band's name, a race showing every frequency moves at the speed of light, and an antenna whose length sets its resonant frequency (presets: `tab` len/race/ant, `f` MHz, `inch`, `focus`).
- `rf-dose`: RF exposure: non-ionizing vs. ionizing, the exposure limit against frequency, duty cycle over the averaging time, and a station near people with power, distance, pattern, relocating and touching the antenna (presets: `tab` kind/band/duty/near, `src`, `f`, `dc`, `w`, `d`, `pat`, `move`, `touch`, `focus`).
- Shared since batch 8: `kit(el, c, D, draw)` wires buttons (`data-k`/`data-v`, `!` toggles), sliders (`data-k`, optional `data-log="a,b"`), `data-show="k=v1|v2"` panels and presets to one state object; `tabRow`, `wsay`, `hlf`, `pth` helpers.
- `scenario` dims can set `blank: true` to start with nothing picked (a "what would you do" choice: the result appears once one is tapped). `figure-explorer` part `q` may name Technician, General or Extra questions.
- Shared Morse: `MORSE` also has `?`, and the prosigns AR (`+`) and KN (`(`) sent as one character; `playCWParts([{text, wpm, hz}])` plays lines in turn.
- Shared audio: `playCW(o)` plays Morse (`text`, default CQ) through Web Audio with level, flutter (several paths), echo, noise and beacon `tail` dashes; `rxPlay(p, fx)` plays a receiver problem with the chosen controls; `keyMorse`, `noiseTo`, `audioCtx` helpers.
Brooke prefers hands-on widgets (sliders, live graphs, meters, simulators) to match, sort or text quizzes: use those only when nothing in
the idea can be varied, and say why. Widgets must work by tap on a 360px-wide screen, with 44px targets and no hover-only behavior.
Every widget ties in the pool: `config.presets` lists the family's questions the widget can work, shown as "Try a
question from the pool" chips. A chip shows the question and sets the widget up for it: formula and calculator
values, a scenario situation (and its settings), a band and item, a circuit arrangement, a figure part (presets
come from each part's `q`), a sort card dealt next, or one side of a match pair selected (`from: "r"` selects the
answer side, for questions that give the description and ask for the term). Use a question only when the widget
actually works it; `tools/site.py check` checks that every preset is a family question and points at something.
**Widget modules (all Extra widgets; Dec 2026 on).** A new widget goes in its own file, `app/widgets/<type>.js`, not in the
template. `site.py build` puts only the modules an exam's finished pages use into that exam's page, so a new module never
changes the other exams' sites, and two people can build different pages without touching the same file. Rules:
- The file sets `WIDGETS['<type>']` and starts with a comment saying what it shows and its preset keys. That comment is its
  documentation: don't list it here. For Extra, `<type>` is `x-` plus the family id.
- Build it with `lab()` and draw with `XG` (both in `app/widgets/_lab.js`, documented at its top). `lab()` makes the tabs,
  sliders, buttons, chips and result card, and rejects a preset that names a setting that doesn't exist.
- Each line of the result is keyed by the question ID it answers; a chip lights that line up and moves it first. The line must
  say what the pool's correct answer says. Show only the lines that fit the current settings.
- `tools/test_presets.py <exam> [family]` checks all of that, plus labels that overlap or run off the drawing.

Older widgets: each is a function in the `WIDGETS` registry in `app/template.html`: `WIDGETS[type](el, config, family)` fills
the card `el`. A page whose widget type isn't built yet shows no widget card.

## The course (Technician 2026-12-24, General and Extra 2026-12-25)

A guided path through a whole license, Technician from zero (11 units, 69 lessons), General from a rusty Technician (13 units, 91 lessons) and Extra from a rusty General (20 units, 160 lessons): units, short lessons that mix teaching with questions, unit checkpoints, then the
existing mock exams. An exam has a course when `courses/<exam>/_course.json` exists; only then does `site.py build` add `app/course/`.

- `_course.json` is the map: `units` of `lessons` (`id`, `title`, `questions`, optional `page` = the family page offered at the end).
  Every pool question is in exactly one lesson; `site.py check` enforces it. An optional `preview` is a "Being built" note on the course home.
  Each unit's `check` lists one or more of its own questions for the starting check. `text` holds every sentence on the welcome and
  course home that differs between exams; its optional `none` is the choice for people without the earlier license: General
  sends them to the Technician course, Extra to the General course.
- **Where to start** (`#start`): shown instead of home until the person chooses (`P.course.hi`), and afterward from "Help me choose" on both sides.
  It explains the two parts, then suggests one: new = lesson 1; knows some = a check of one question per unit that ends at the third miss and
  starts them at the first unit missed (`P.course.from`), or at a practice exam with two or fewer misses; studied = a practice exam.
  A failed exam links to the first lesson that teaches a missed question. `tools/test_start.py` plays all of this.
- `courses/<exam>/<lesson>.json` is a written lesson: `minutes`, `recap`, and `steps`, one idea per screen:
  `say` (`h`, `p`, optional `formula` or `table`), `play` (a hands-on `scene` with a `goal` and an `after`), `ask` (`kind` guess or
  check: our own question, labelled as not on the exam) and `pool` (a real exam question, `why` shown after answering).
  For the math there are two more: `work` (a worked example, one line at a time) and `solve` (practice with a calculator built in,
  new numbers on every try; next bullet). An `ask` can name a practice problem to offer with `more`.
  Any step can carry a `brush`, a refresher from the earlier license that stays folded until opened.
  A lesson must ask exactly its own map questions. `**bold**` is the only markup.
- **Practice with new numbers** (Brooke, 2026-12-31: math is the hardest part, so let people try it many ways). A `solve` step lists the values
  each number can take (`vary`; `"A,B"` for pairs that belong together), how to work out the others (`make`), and the answer (`calc`).
  `site.py build` turns that into up to 14 sets of numbers; the page shuffles them. `first` fixes the first set, `need` is a condition,
  `sig` the digits kept in the answer, `tol` how close is close enough (default 2%; frequencies need far less).
  `steps` are halfway values ("Good so far. That's the peak. Now..."), `slips` the usual mistakes ("Not yet. ..."). Never file a correct
  first step under `slips`. The build drops every set where the answer, a halfway value and a slip can't be told apart (100 volts
  peak-to-peak across 50 ohms: the peak and the usual wrong answer are both 50), and `check` wants at least 6 sets left.
- `courses/<exam>/_practice.json` holds the problems offered under the real exam questions ("Try this with different numbers"), wherever the
  course shows one: `for` lists the questions. An entry can reuse a lesson's own problem (`lesson`, `n`). Every new math question in a pool
  should get one, unless the answer is just a number to remember or needs a key the calculator doesn't have (it has + − × ÷ √ x² and parentheses).
- Scenes: `SCENES.name(el, done, step)` in `app/course/`, calling `done()` when the goal is met. `scenes-kit.js` has the shared
  ones, set up from the step's `cfg` (the comment above each says what goes in it): `sort`, `talk`, `lock`, `path`, `gap`, `order`,
  `wires`, `find` (parts of an exam figure), `cards`, `units`, `tri`. Try these first. `scenes-units.js` has the one-offs in unit
  order, mostly a drawing function handed to `lab()`; `scenes-<exam>.js`
  holds the ones for one exam and is only shipped with it. In an exam whose family pages use widget modules (Extra), `site.py`
  gives the course code its own scope, because both sides have a helper called `lab()`. A new one-off needs its winning moves in `tools/course_moves.json`.
- Unlike family pages, lessons may use examples that aren't on the exam, as long as they are labelled.
- A missed exam question comes back at the end of the lesson. Each lesson opens with up to two questions from earlier ones.
- Progress is `P.course` inside the exam's normal saved progress; exam questions answered here also count toward readiness.
- `tools/test_course.py <exam>` plays every written lesson at phone size (or another, such as `320x568`), and reports overlapping or
  cut-off text in the pictures. Name units to run a few at a time; two runs side by side is about right for four cores.
- The General pool is valid until June 30, 2027. When the next pool comes out, the General lessons need the same review as the trainer.

## Reference pages

Look-up pages that are not part of the family system: no question links to them, no "Still confused?" button, no drill,
no readiness. The Topics tab lists them under "Reference" (above the family pages); they open over the current view
like a family page (hash route `#ref-<id>`, back returns). Each exam has two: `abbreviations` and `formulas`.

- Files: `references/<exam>/<id>.json` with `id`, `exam`, `title`, optional `idea`, and `kind`. `tools/site.py build`
  copies them to `exams/<exam>/site/references/` and writes its `_index.json`; `check` validates them.
- Every kind shares one shell (`showRef` in `app/template.html`): a search box, then the groups closed with a peek at what is
  inside, so nobody has to scroll past entries to find one. Kinds are listed in `REFS` there (what search reads, how an entry
  looks) and in `REF_KINDS` in `tools/site.py`. Add a new kind in both places.
- `glossary`: also has an A to Z view. Each opened group shows band buttons (most questions first): how many questions in that band use any of the group's terms, counted in the page from the pool; tapping one opens the band. `groups` of `{title, items}`, each item `[term, meaning]` or `[term, meaning, note]` (shown as
  "HF = High Frequency"). Groups follow related ideas (RACES beside ARES), not the alphabet. A term may list variants
  as "a.m., p.m.". `skip` maps pool tokens that look like abbreviations but aren't listed (call signs, figure labels,
  misspellings in wrong answers) to the reason. `check` fails if a term isn't in the exam's pool (scope rule) or if
  an abbreviation in the pool is neither listed nor skipped (completeness). Plurals count as the term (SDRs is SDR).
  A group may have `only`, `{term: [question id prefixes]}`, so a short term counts only the questions where it has this
  meaning (B = susceptance in `E5B`, not amplifier Class B); `check` fails if a prefix has no question using the term.
- A glossary lists what is new at its level. `known` holds the pool terms someone already learned for an earlier license
  (General: Technician; Extra: both). They count as covered, aren't shown, and the page's search still finds them; `build`
  copies in their meanings and `check` fails if no earlier glossary explains one. Keep a term listed when its meaning
  changes at the new level or it belongs to a set being learned (LEO beside HEO).
- `formulas`: items of `{name, f, say, vars, note, ex, fam}`. `f` uses `{top|bottom}`, `√{...}`, `_{...}` and `^{...}`; `say` is
  the spoken version. `ex` is one real pool question `q`, its `work`, and `calc`, an expression `check` runs and compares with
  the pool's correct answer (rounded as printed there; `tol` percent for "closest" questions, `ans` when the answer isn't the
  number). No `calc` needs a `nocalc` reason. `fam` links to the "Still confused?" page to practice on.

## Extra family map

`families/extra/_index.json`: 88 families covering all 599 questions, each with its planned interaction.
`tools/site.py status extra` lists which are built; there is no status to edit by hand. Several threads may build Extra pages
at once, so a page's PR adds only `families/extra/<id>.json` and `app/widgets/x-<id>.js` plus the rebuilt
`exams/extra/site/`. If the built site conflicts with main, take either side and run `site.py build extra` again.

## Look and feel

Redesigned 2026-12-24 (Brooke: wow new users, keep it mobile-friendly, leave the lessons as they are). The idea: each
license is a place your signal reaches, and each trainer opens on a picture of it.
- Technician: a town and its repeater at sunrise, orange. General: the daylight Earth and a signal bouncing off the sky,
  cobalt. Extra: the night sky and a moon bounce, midnight blue. The pictures are `app/art/<exam>.svg`; the colors are the
  `[data-exam=...]` variables at the top of the template (`--acc`, `--sky`, `--card`, `--bg`...). Use the variables, never raw colors.
- Color has a job everywhere: the accent is for actions and the current tab, blue marks what is selected or adjustable in
  a widget, green is only right or cleared, red is wrong, the needle and the pass line.
- Type: Anybody (wide, self-hosted) for headings and big numbers; Barlow for reading; Barlow Condensed for question ids,
  call signs and all text inside widget drawings (their layouts were checked with it, so don't change that font).
- Main screens share a tab bar (`tabbar()`): Course (Technician only), Practice, Topics, More. It sits at the bottom on
  phones and at the top from 900px. Family and reference pages are listed under Topics, backup and reset under More.
- During a question the verdict and Next button stay fixed at the bottom. Keys A to D or 1 to 4 answer on a computer.
- Finishing a lesson shows a QSL card (`qsl()` in `course.js`) with the person's call sign.
- The front page (`app/web/hub.html`) has a dial to drag through real ham frequencies.
- One column, max 720px. Must read well in light and dark mode, at 320px wide, and with motion turned off. No emoji.

## Code layout

- `app/template.html` = the one page shared by every exam. Edit this, never a site's `index.html`.
- `exams/<exam>/exam.json` = that exam's settings: `title`, `heading`, `element` line, `source` line, band `letter`,
  `name` and `tagline` (the picture's heading), exam size `ex`, `pass` line, storage key `ls`, and call sign box `callSize`/`callWidth`.
- `exams/<exam>/site/` = the published files: `index.html` (generated), `pool.json`, `hooks.json` (notes), `fig/*.png`,
  and `families/*.json` (generated). The page fetches its JSON by relative path.
- `tools/site.py build <exam>` writes the site's `index.html` and `families/` from the template, `exam.json` and
  `families/<exam>/`. Run it after any change to those, before testing and publishing.
- `exams/<exam>/raw/` = upstream question JSON (github.com/russolsen/ham_radio_question_pool).
- `exams/<exam>/notes/` = Elmer's note sources, merged into `site/hooks.json` by `tools/pool.py merge`.
- `sources/` = official NCVEC pool PDFs (public domain). The PDF is the authority; the JSON is checked against it.
- `tools/pool.py` = build/verify pool, list questions, merge and check notes.
- `tools/test_app.py` = headless walk-through of an exam site (first run, debrief, repeat run with note, mock exam,
  and the family page flow using a test family). Set `CHROME=` to a Chromium binary if not at /usr/bin/google-chrome.
- Never change a live exam's `ls` key or the db path, or saved progress is lost.
- `app/web/hub.html` = the front page template; `app/art/` = the pictures; `app/web/fonts/` = the self-hosted fonts.
- `tools/web.py build` writes `web/` (the public website) from each exam's built `site/`: a hub page, shared fonts
  (`app/web/fonts/`, self-hosted so nothing loads from Google), and `web/<exam>/` with a manifest, service worker
  (offline copy of every file; its version changes when any file does) and icons. Exams on the website are listed in
  `WEB_EXAMS` in `tools/web.py`; each needs `short` in `exam.json` (the name under the home screen icon). Commit `web/`:
  the host serves it as is, with no build step. Never hand-edit it.
- The template's `<!--fonts-->`, `<!--web-head-->` and `<!--web-body-->` markers are filled only by the web build, which
  also sets `CFG.web` (shows the "Put it on your home screen" card). The artifact build leaves them as comments.
- `app/web/update.html` = the "New version ready" message, added to every trainer by the web build only. It needs no step per
  release: `web.py` stamps each page and service worker with a version made from the files, a new copy downloads in the
  background and waits, and the message shows while that version differs from the page's own. It shows on the tab bar
  screens only, never over a question, lesson or topic page. Tapping Update, or closing and reopening, brings the new version in.
- `tools/test_update.py` = headless check of that message: deploys pretend new versions into a scratch copy of `web/`.
- `tools/test_web.py` = headless check of `web/`: hub, manifest and icons, service worker, fonts, then offline: opens,
  answers, family page with figures, progress kept across a reload. `SITE=web/<exam> tools/test_app.py <exam>` walks the
  web build with the normal test.
- `tools/test_sliders.py <exam>` = opens every family page and checks every slider: no code sets a value the slider
  can't hold (min/max clamp), reading a slider's own value back doesn't move the number shown, and dragging works.
  A log slider (`data-log`) runs 0-1000; `kit()` sets that range, so a hand-built log slider needs `min=0 max=1000`.

## Saved progress

Each artifact declares `db` and `user`. Progress is one document per person at
`data/users/<id>/progress` (private to them), mirrored to localStorage, plus a copy/paste backup code.
Declared rules: root read/write `owner`; `data/users/{self}` read/write `interact`.
On the website there is no account: progress lives only in that browser's localStorage under the exam's `ls` key
(the page asks the browser to keep it, `navigator.storage.persist()`), and the backup code moves it between devices.
On iPhone the home screen app and Safari keep separate storage, so the install card says to install first.

## Checks before publishing (all required)

1. `python3 tools/pool.py build <exam>`: zero mismatches against the PDF.
2. `python3 tools/pool.py merge <exam>` and `check <exam>`: every question has a note; review each flag by hand.
3. For family pages: `python3 tools/site.py check <exam>` passes (every question ID exists; every trap's `wrong` is a real wrong answer for that question);
   every formula result recomputed in code; scope rule re-read against the family's questions.
4. `python3 tools/site.py build <exam>`, then `python3 tools/test_app.py <exam>` (and `tools/test_presets.py <exam>` for widget modules): no page errors; look at the screenshots at 390px wide.
5. Publish with `publish_files` (mode `patch`) to the slug in `ARTIFACTS.md`, then update `TRACKER.md`.
6. Website: `python3 tools/web.py build`, then `python3 tools/test_web.py` and `python3 tools/test_update.py` (all checks pass), and commit `web/`.
   Merging to `main` updates the public site; every PR branch gets its own preview link from Cloudflare Pages.

## Session workflow

1. Read `SPEC.md`, `TRACKER.md`, `ARTIFACTS.md`.
2. Take the next batch (about 5 families, or one setup task) from `TRACKER.md`.
3. Build, run the checks, publish, mark done in `TRACKER.md`, commit and push.
4. End with a short note in `TRACKER.md` under "Log": what was done and anything the next session must know.
