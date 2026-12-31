# Tracker

Status: `todo`, `doing`, `done`. Update this file at the end of every session, then commit and push.

## Setup tasks

| # | Task | Status |
|---|---|---|
| S1 | Merge the Technician and Extra `index.html` into one template plus per-exam config; keep each live `LS` key and db path; retest both and republish | done |
| S2 | Add family support to the app: `#family-<id>` route, "Still confused?" button, family page renderer, "Drill these N" | done |
| S3 | Build the reusable widgets listed in SPEC.md as they're first needed | doing (built: `formula-triangle`, `ladder`, `calculator` with `db` and `wavelength`, `circuit-toggle`, `sort-bins`, `match`, `figure-explorer`, `scenario`, calc `multipath`, `band-chart`, `power-wheel`, `sine-wave`, `s-meter`, `combiner`, `transformer`, `reactance-graph`, `antenna-ruler`, `fm-spectrum`, `link-budget`, `mixer`, `two-tone`, `sun-timeline`, `sun-indices`, `ionosphere`, `skip-zone`, `great-circle`, `band-tuner`, `power-limit`, `beacon`, `bw-scope`, `voice-scope`, `mod-scope`, `rx-panel`, `waterfall`, `rtty`, `psk`, `arq`, `net-map`, `cw-qso`, `rectifier`, `amp-class`) |
| S4 | Public website: all three trainers as installable offline web apps (PWA) on Cloudflare Pages, progress saved on each device; exams listed in `WEB_EXAMS` | done |

## Technician families (34)

257 of 409 questions are in a family. Question lists are in `families/technician/_index.json`.

| # | Family | Category | Questions | Status |
|---|---|---|---|---|
| 1 | Ohm's law (E = I x R) (`ohms-law`) | Math and formulas | 12 | done |
| 2 | Power and batteries (P = I x E) (`power-and-batteries`) | Math and formulas | 6 | done |
| 3 | Metric prefixes and unit abbreviations (`metric-prefixes`) | Math and formulas | 12 | done |
| 4 | Decibels (`decibels`) | Math and formulas | 3 | done |
| 5 | Wavelength and frequency (`wavelength-frequency`) | Math and formulas | 8 | done |
| 6 | Series vs. parallel (`series-vs-parallel`) | Commonly confused terms | 6 | done |
| 7 | Units and what they measure (`units`) | Commonly confused terms | 12 | done |
| 8 | Capacitor vs. inductor (`capacitor-vs-inductor`) | Commonly confused terms | 7 | done |
| 9 | Resistance vs. impedance (`resistance-vs-impedance`) | Commonly confused terms | 3 | done |
| 10 | What each component does (`component-jobs`) | Commonly confused terms | 8 | done |
| 11 | Transistor and diode lead names (`lead-names`) | Commonly confused terms | 5 | done |
| 12 | Schematic symbols (Figures T-1, T-2, T-3) (`schematic-symbols`) | Commonly confused terms | 12 | done |
| 13 | Radio building blocks (`radio-building-blocks`) | Commonly confused terms | 7 | done |
| 14 | Which propagation, when (`which-propagation`) | Propagation | 8 | done |
| 15 | Multipath and fading (`multipath-fading`) | Propagation | 4 | done |
| 16 | Polarization (`polarization`) | Propagation | 7 | done |
| 17 | What weather and terrain do (`weather-terrain`) | Propagation | 3 | done |
| 18 | HF vs. VHF vs. UHF (`hf-vhf-uhf`) | Propagation | 7 | done |
| 19 | Technician privileges map (`privileges-map`) | Rules and numbers to memorize | 12 | done |
| 20 | The numbers to memorize (`the-numbers`) | Rules and numbers to memorize | 9 | done |
| 21 | Who's responsible (`whos-responsible`) | Rules and numbers to memorize | 12 | done |
| 22 | Local vs. remote vs. automatic control (`control-types`) | Rules and numbers to memorize | 5 | done |
| 23 | "Only when..." exceptions (`only-when-exceptions`) | Rules and numbers to memorize | 8 | done |
| 24 | RACES vs. ARES (`races-vs-ares`) | Rules and numbers to memorize | 5 | done |
| 25 | Bandwidth ladder (`bandwidth-ladder`) | Operating and equipment | 7 | done |
| 26 | Repeater alphabet soup (`repeater-alphabet-soup`) | Operating and equipment | 10 | done |
| 27 | Internet linking (`internet-linking`) | Operating and equipment | 7 | done |
| 28 | "You sound bad" fixes (`you-sound-bad`) | Operating and equipment | 6 | done |
| 29 | SWR family (`swr`) | Operating and equipment | 8 | done |
| 30 | Interference: whose fix is it? (`interference-whose-fix`) | Operating and equipment | 7 | done |
| 31 | Coax and connectors (`coax-connectors`) | Operating and equipment | 10 | done |
| 32 | Antenna length rules (`antenna-length`) | Operating and equipment | 5 | done |
| 33 | Grounding and lightning (`grounding-lightning`) | Safety | 8 | done |
| 34 | RF exposure (`rf-exposure`) | Safety | 13 | done |

## Technician upgrade: hands-on pages (Dec 2026)

Brooke asked (2026-12-04) for the Technician family pages to match the General pages: a hands-on widget (sliders, live
graphs, simulators) in place of each match, sort or text-scenario page, every widget still working the family's pool questions.
Families already built on a calculator, ladder, triangle, circuit or band chart keep theirs.

| Batch | Families | Widgets | Status |
|---|---|---|---|
| T-up 1 | units, capacitor-vs-inductor, resistance-vs-impedance, component-jobs, lead-names, radio-building-blocks | `meter-bench`, `store-lab`, `opposition`, `part-jobs`, `lead-bench`, `radio-chain` | done |
| T-up 2 | you-sound-bad, swr, coax-connectors, antenna-length, bandwidth-ladder | `fm-mic`, `swr-meter`, `coax-lab`, `antenna-tune`, `sig-width` | done |
| T-up 3 | which-propagation, polarization, weather-terrain | `prop-path`, `wave-pol`, `weather-path` | done |
| T-up 4 | the-numbers, whos-responsible, control-types, only-when-exceptions, races-vs-ares | `license-clock`, `station-roles`, `rule-switch`, `emcomm` | done |
| T-up 5 | repeater-alphabet-soup, internet-linking, interference-whose-fix, grounding-lightning, rf-exposure | `repeater-key`, `net-link`, `rfi-fix`, `lightning-path`, `rf-dose`; also wavelength-frequency → `wave-ruler` | done |

## Reference pages

| # | Exam | Page | Status |
|---|---|---|---|
| R1 | Technician | Abbreviations glossary (`references/technician/abbreviations.json`), plus the reusable reference-page type | done |
| R2 | General | Abbreviations glossary (`references/general/abbreviations.json`) | done |
| R3 | Extra | Abbreviations glossary (`references/extra/abbreviations.json`) | done |
| R4 | General, Extra | Glossaries list only what is new since the earlier exams (`known`) | done |
| R5 | All | Search, closed groups and A to Z on the glossaries | done |
| R6 | All | Formulas pages (`references/<exam>/formulas.json`), worked results checked against the pool | done |

## General

| # | Task | Status |
|---|---|---|
| G1 | Check for newer General pool errata; `tools/pool.py build general` (fix the subelement name capitalization, e.g. "rf" to "RF") | done |
| G2 | Write Elmer's notes for all 423 questions; `merge` and `check` | done |
| G3 | Build and publish the General site (35 questions, pass 26); add to ARTIFACTS.md | doing (built and tested; publish the real artifact after the first PR merges) |
| G4 | Map General families into `families/general/_index.json` (reuse Technician family ids where the concept matches) | done |
| G5 | Build General family pages | doing |

### General families (53)

378 of 423 questions are in a family. Question lists, and a one-line plan for each family's interaction, are in `families/general/_index.json`.
Brooke's rule for General: every family gets a hands-on interaction (slider, live graph, meter, simulator). A match, sort or
plain scenario only where nothing can be varied, and the reason is recorded (CW codes, part types, on-air etiquette).

| # | Family | Category | Questions | Interaction | Status |
|---|---|---|---|---|---|
| 1 | Power from any two values (P, E, I, R) (`power-formulas`) | Math and formulas | 4 | Power wheel | done |
| 2 | RMS, peak, peak-to-peak and PEP (`rms-peak-pep`) | Math and formulas | 9 | Live sine wave | done |
| 3 | Decibels and the S meter (`decibels`) | Math and formulas | 6 | Working S meter | done |
| 4 | Resistors, capacitors and inductors in series and parallel (`combining-parts`) | Math and formulas | 10 | Parts bench | done |
| 5 | Transformers and turns ratio (`transformers`) | Math and formulas | 7 | Transformer | done |
| 6 | Reactance, impedance and resonance (`reactance-resonance`) | Math and formulas | 13 | Reactance graph | done |
| 7 | Antenna length (468 / f) (`antenna-length`) | Math and formulas | 5 | Antenna ruler | done |
| 8 | FM deviation and bandwidth (`fm-deviation`) | Math and formulas | 3 | FM spectrum and multiplier chain | done |
| 9 | Link budget and link margin (`link-budget`) | Math and formulas | 3 | Signal path in dB | done |
| 10 | Mixers, IF and image response (`mixers-images`) | Circuits | 7 | Mixer spectrum | done |
| 11 | Intermodulation and the two-tone test (`intermod`) | Circuits | 5 | Two tones on a spectrum | done |
| 12 | Sun to Earth: flares, CMEs and storms (`solar-weather`) | Propagation | 8 | Sun-to-Earth timeline | done |
| 13 | Sunspots, solar flux, K and A (`solar-indices`) | Propagation | 6 | Sunspot slider that opens and closes the high bands, and a K vs. A chart (3-hour bars vs. the daily average) | done |
| 14 | MUF, LUF and the usable window (`muf-luf`) | Propagation | 9 | Ionosphere cross-section | done |
| 15 | D, E and F regions (`ionosphere-regions`) | Propagation | 8 | Same cross-section with a day/night switch | done |
| 16 | Skip zone and scatter (`scatter`) | Propagation | 4 | Cross-section showing the skip zone, then the weak, fluttery scatter that leaks into it | done |
| 17 | Short path vs. long path (`long-path`) | Propagation | 3 | Beam heading dial on an azimuthal map | done |
| 18 | Which sideband, and where it sits (`sidebands`) | Operating | 13 | Band-edge tuner | done |
| 19 | General privileges map (`privileges-map`) | Rules | 12 | Band chart (built for Technician) | done |
| 20 | Power limits and 60 meters (`power-limits`) | Rules | 8 | Band chart of the HF bands with each band's power limit, the 30-meter 200 W exception and the 60-meter channel rules | done |
| 21 | Beacons (`beacons`) | Rules | 6 | Band chart with the beacon frequencies and the 28.2 to 28.3 MHz automatic beacon window marked | done |
| 22 | How wide is each signal (`signal-width`) | Operating | 8 | Spectrum view | done |
| 23 | Mic gain, ALC and the speech processor (`speech-alc`) | Operating | 7 | Voice envelope on a scope | done |
| 24 | AM, FM and PM: what changes (`modulation`) | Circuits | 7 | Modulation scope | done |
| 25 | Receiver tools: notch, blanker, NR, attenuator (`receiver-tools`) | Operating | 6 | Receiver panel with a problem on the band (whistle, ignition pops, a blasting signal); switch on the right control and it clears | done |
| 26 | The waterfall and FT8 (`waterfall-ft8`) | Digital modes | 8 | Live waterfall | done |
| 27 | RTTY and FSK (`rtty-fsk`) | Digital modes | 6 | Two-tone FSK display | done |
| 28 | PSK31, QPSK and Varicode (`psk`) | Digital modes | 4 | Phase wheel | done |
| 29 | ARQ, NAK and error correction (`arq-fec`) | Digital modes | 6 | Packet exchange | done |
| 30 | Winlink, gateways and mesh networks (`winlink-mesh`) | Digital modes | 7 | Network map | done |
| 31 | CW: Q signals and prosigns (`cw-procedures`) | Operating | 12 | Match (pure vocabulary; nothing to calculate or move) | done |
| 32 | On-air etiquette (`on-air`) | Operating | 9 | Scenario | done |
| 33 | Rectifiers and power supplies (`rectifiers`) | Circuits | 8 | Rectifier scope | done |
| 34 | Schematic symbols (Figure G7-1) (`schematic-symbols`) | Circuits | 5 | Figure explorer (built for Technician) on Figure G7-1 | done |
| 35 | Amplifier classes and efficiency (`amp-classes`) | Circuits | 8 | Conduction viewer | done |
| 36 | Digital logic: gates, counters, shift registers (`logic`) | Circuits | 5 | Logic bench | done |
| 37 | Filter words: passband, cutoff, rejection (`filters`) | Circuits | 6 | Filter response curve | done |
| 38 | SDR, I/Q and DDS (`sdr-iq`) | Circuits | 4 | Rotating I/Q phasor | done |
| 39 | Diodes, transistors and tubes (`semiconductors`) | Components | 7 | Bias slider | done |
| 40 | Capacitor, resistor and ferrite types (`parts-types`) | Components | 6 | Parts bench (frequency slider for resistors and ferrite mixes; a sort was planned, but frequency can be varied) | done |
| 41 | RF connectors (`connectors`) | Components | 4 | Frequency chart | done |
| 42 | RF in the shack: grounds, bonding and chokes (`rfi-grounds`) | Station | 11 | Ground wire slider | done |
| 43 | AC wiring, breakers and lightning (`ac-lightning`) | Safety | 9 | Breaker panel | done |
| 44 | RF exposure (`rf-exposure`) | Safety | 12 | Time-averaging meter | done |
| 45 | SWR, mismatch and line loss (`swr`) | Antennas and feed lines | 10 | Feed line simulator | done |
| 46 | Feed line types and loss (`feed-lines`) | Antennas and feed lines | 4 | Line builder | done |
| 47 | Feed point impedance: height, feed point, radials (`dipole-feed`) | Antennas and feed lines | 6 | Dipole lab | done |
| 48 | Radiation patterns (`patterns`) | Antennas and feed lines | 8 | Pattern viewer | done |
| 49 | Yagi design and stacking (`yagi`) | Antennas and feed lines | 8 | Yagi builder | done |
| 50 | Short and loaded antennas (`short-antennas`) | Antennas and feed lines | 7 | Mobile whip | done |
| 51 | Mobile, battery and solar power (`station-power`) | Station | 9 | Power bench | done |
| 52 | Exams, VEs and upgrades (`ve-licensing`) | Rules | 10 | Upgrade timeline | done |
| 53 | Remote operation, third party and ITU regions (`remote-third-party`) | Rules | 10 | Whose rules? | done |

## Extra

| # | Task | Status |
|---|---|---|
| X1 | Map Extra families into `families/extra/_index.json` | done |
| X2 | Build Extra family pages | done |

### Extra families (88)

All 599 questions are in a family (none in more than two). Question lists and each family's planned interaction are in
`families/extra/_index.json`; `python3 tools/site.py status extra` shows which pages are built, so there is no status column here.

| Category | Families |
|---|---|
| Math (10) | resonance, q-bandwidth, time-constants, phase-angle, admittance, impedance-plane, reactive-power, db-chains, mod-index, waveforms |
| Circuits (14) | rf-parts, op-amps, gates, flip-flops, extra-amp-classes, amp-circuits, matching-networks, filter-types, regulators, power-conversion, fm-circuits, mixers-detectors, oscillators, pll-dds |
| Rules (10) | band-edges, lf-bands, ships-abroad, control-links, emission-limits, special-places, allowed-or-not, space-telecommand, satellite-bands, ve-exams |
| Safety (2) | rf-safety, tower-ground |
| Operating (2) | transponders, contest-dx |
| Digital (14) | fast-scan-tv, sstv, mesh, weak-signal-modes, aprs, hf-digital, sampling, adc-bits, dsp-filters, multiplexing, constellations, keying-bandwidth, codes-errors, afsk-imd |
| Propagation (6) | em-waves, eme-meteor, ducts-aurora, tep-es-chordal, hf-paths, space-weather |
| Instruments (3) | oscilloscope, spectrum-counters, vna |
| Receivers (5) | noise-floor, strong-signals, dynamic-range, noise-tools, noise-hunt |
| Components (9) | doping, transistors, diodes, extra-symbols, comparators-logic, crystals, cores, mmic-packages, opto |
| Antennas (13) | antenna-basics, reading-patterns, antenna-modeling, phased-verticals, wire-antennas, takeoff-angle, dish-yagi, loaded-whips, antenna-matching, velocity-factor, line-stubs, smith-chart, receiving-antennas |

## Log

- 2026-12-31 (practice with new numbers): Brooke asked for many more "try this with different numbers" buttons, above all on calculator questions. Every calculation question in the three pools (130 questions) now offers one under its answer wherever the course shows it, from `courses/<exam>/_practice.json`; Technician had none before. The 49 calculator problems inside lessons went from 3 fixed sets of numbers to about 14, shuffled, with a "Different numbers" link that works before solving too. A correct first step now gets "Good so far" instead of "Not yet", and the build drops sets where a halfway value, a usual slip and the answer share a number (Brooke's screenshot: 100 V peak-to-peak across 50 ohms). Format: SPEC.md, "The course". The Red Loom app gets this when `acp-app` takes in main.
- 2026-12-25 (update message): Brooke asked how a home screen app gets refreshed, then for a "New version ready" message with every update. The website now shows one on the main screens when a newer version has downloaded; Update brings it in and progress is kept. Automatic for every future merge. Website only; the artifacts don't use it. New check `tools/test_update.py`. Not tried on a real iPhone.
- 2026-12-25 (Extra course): the Extra trainer now has a full course, so all three do: 20 units, 160 lessons, all 599 questions, each taught once. Order: privileges and rules, propagation and space, AC theory, components, circuits, power and amplifiers, oscillators and filters, software radio, receivers, test gear, modulation, digital modes and contests, antennas, feed lines, safety. 215 hands-on activities, 177 of them new and only for Extra (`app/course/scenes-extra.js`), plus worked examples and practice problems. Its welcome has an "I don't have my General yet" choice that leads to the General course. On phones the moon in the Extra header now sits below the title.
- 2026-12-25 (General course): the General trainer now has a full course: 13 units, 91 lessons, all 423 questions, each taught once and in an order that builds (privileges first, then propagation, operating, power and decibels, components, inside the radio, digital modes, antennas, feed lines, station and safety). New for the harder math: worked examples, practice problems with a built-in calculator that explains the usual slips, and folded refreshers of Technician material. It has its own welcome, with an "I don't have a license yet" choice that leads to Technician.
- 2026-12-24 (reference pages, round two): Brooke asked for General and Extra abbreviations without the basics already learned for earlier exams, a formulas reference, and browsing without scrolling past everything. General now lists 73 terms (47 left to Technician) and Extra 105 (81 left to the earlier exams); search still finds those. Both pages open with search and closed groups, abbreviations also have A to Z, and all three trainers have a Formulas page with a real question worked for each formula.
- 2026-12-24 (new look): Brooke asked for a site-wide visual and UX upgrade, style only, lessons unchanged. New front page with a tuning dial, a picture and color per license, a tab bar (Course, Practice, Topics, More), topic search, new question, result and lesson-finish screens, new icons. Saved progress, questions, lessons and widgets are the same. See "Look and feel" in SPEC.md. Not tried on a real iPhone.
- 2026-12-24 (where to start): Brooke asked that a fresh install or refresh explain the course versus the practice exams and suggest a start based on what the person knows. Added the welcome, the starting check, clearer tabs, and next-step hints.
- 2026-12-24 (Technician course): Brooke tried the preview, called it excellent and asked for the rest. Lessons go live a few units at a time: units 1 to 4 first (PR technician-course), then 5 to 7, then 8 to 11. Units 1 to 4 went live in PR 45, 5 to 7 in PR 46, 8 to 11 in the PR after it, so all 69 lessons (409 questions, each once) are built. `tools/test_course.py` plays the whole course. Plan: https://claude.ai/artifact/Wxeu3mMpM6L4pvPZKrFoGg. `courses/technician/_course.json` is the map; a lesson is built once its own file exists.
- 2026-12-24 (Extra on the website): Brooke approved adding Extra to the public website. `WEB_EXAMS` now lists all three exams, and `web/extra/` holds all 88 family pages plus the abbreviations page.
- 2026-12-28 (ACP.us party app): the website packaged for the party's app platform, `ham-trainers.acp.us` (see `acp/README.md`). `tools/acp.py` exports it and `tools/test_acp.py` checks it as the platform runs it. The website and the artifacts are unchanged. Members sign in with their party account (2026-12-28). Not on the party's Forgejo yet: it waits for Brooke's go.
- 2026-12-24 (Extra finished): all 88 Extra family pages built, merged (PRs #32 to #42) and live, each with a hands-on widget in `app/widgets/x-<id>.js` and pool questions as presets. Whole-set check on main: family check, app test, `test_presets.py` (88 pages) and `test_sliders.py` all clean, and the live artifact matches main, abbreviations page included. `test_sliders.py` takes an optional part (`extra 1/4` to `4/4`) so the parts can run side by side. Extra is not on the public website: Brooke's call.
- 2026-12-04 (slider fix): Brooke found log sliders jumping to a tiny range on the first touch (SWR meter 60 Ω to 14 Ω, Ohm's bench 50 Ω to 2 Ω). Cause: `data-log` sliders had no min/max, so the browser kept its 0-100 default while `kit()` works in 0-1000. `kit()` now sets min 0, max 1000, step 1 on every `data-log` slider (19 sliders on Technician and General pages). New `tools/test_sliders.py` checks all 134 sliders (44 Technician, 90 General); it fails on the old template and passes now. Republish all three artifacts and the website after merge.
- 2026-12-24 (R2, R3): abbreviations glossaries for General and Extra (Brooke's ask; replaces the 2026-11-24 "Technician only"). Band buttons now count plurals, and a glossary group can take `only` (see SPEC.md). The template change does nothing on Technician. After merge: republish General and Extra with their new `references/` files.
- 2026-12-24 (Extra family map): 88 families covering all 599 questions. Pool still current: 4th errata, Feb 4 2026. New widgets now live in their own files (`app/widgets/`, see SPEC.md) and go only into the exams that use them, so Extra batches leave the Technician and General sites unchanged. New check: `tools/test_presets.py`.
- 2026-12-04 (General finished): PRs #19, #20, #21 and #22 merged in order. Republished from main: General v7 (all 53 family pages), Technician v17, Extra v11 (template changed). General is still not on the public website (Brooke's call, 2026-11-18).
- 2026-12-04 (General batch 11, PR general-batch11, built on general-batch10): Mobile, battery and solar power; exams, VEs and upgrades; remote operation, third party and ITU regions. All 53 General families are now built. New widgets: `power-bench` (solar cells in series and parallel at 0.5 V each, sun, series diode, charge controller for LiFePO4; lead-acid 10.5 V floor and internal resistance vs. current; a car with battery/alternator/aux socket, heavy or thin wire, and noise sources), `ve-timeline` (CSCE and /AG along a day slider with the 365-day mark; expired license credit and the 2-year grace period; who can be a VE and what they may give), `whose-rules` (remote control across borders, third-party traffic, 10 m repeater relay and automatic digital stations, ITU regions). Remote and third party got a hands-on situation builder instead of the planned plain scenario. Every preset clicked headless in light and dark at 390 px.
- 2026-12-04 (General batch 10, PR general-batch10, built on general-batch9): Feed line types and loss, feed point impedance, radiation patterns, Yagi design and stacking, short and loaded antennas. New widgets: `line-builder` (parallel line Z0 from spacing and wire size; coax loss per 100 ft against frequency), `dipole-lab` (impedance vs. height, feed position to the end-fed limit, ground-plane radial slope, ground-mounted radials, H vs. V ground loss; simplified models), `pattern-viewer` (azimuth patterns for dipole at low or high angles, ground plane, halo, small loop, Yagi with front-to-back, Beverage), `yagi-builder` (elements, spacing, element diameter; stacking +3 dB and narrower elevation; gamma and hairpin; dBi vs. dBd), `mobile-whip` (short whip efficiency and bandwidth, coil, capacitance hat, screwdriver, corona ball; trap dipole and harmonics). Gains, beamwidths and impedances are illustrative models, matched to the pool's answers. Every preset clicked headless in light and dark at 390 px. Next batch: families 51-53.
- 2026-12-04 (General batch 9, PR general-batch9, built on general-batch8): RF connectors, RF in the shack, AC wiring and lightning, RF exposure, SWR. New widgets: `connector-chart` (log frequency bars with a slider), `shack-rf` (ground wire RF voltage peaks near a quarter wave; SSB/CW/arcing interference with bypass capacitor and ferrite choke; bonding against hum and hot spots; grounded chassis), `breaker-panel` (wire gauge vs. breaker, 240 V wires, GFCI, lightning protection), `rf-exposure` (time-averaging meter with duty cycle and a 1 mW rule, evaluation steps, beam and indoor cases; the limit shown is an example, not a real MPE figure), `feedline-sim` (standing waves, line loss hiding SWR, tuner, wattmeter, analyzer). Every preset clicked headless in light and dark at 390 px. Next batch: families 46-50.
- 2026-12-04 (General batch 8, PR general-batch8): Digital logic, filter words, SDR/I-Q/DDS, diodes/transistors/tubes, part types. Brooke asked for the rest of General to be built straight through, no preview copy: each batch PR is merged by Claude and the live General artifact republished. New widgets: `logic` (AND gate and truth table, 2-4 bit counter with clock, shift register, CMOS/TTL power and op amp), `filter-curve` (band-pass or low-pass response; analog fixed widths vs. DSP any shape; name buttons mark insertion loss, half-power cutoff, rolloff, ultimate rejection, bandwidth; tunable notch), `iq-sdr` (I/Q phasor with phase slider, any mode from I and Q, software blocks, DDS staircase), `bias-lab` (diode I-V at 0.3/0.7 V and LED, transistor switch load line, MOSFET insulated gate, tube control and screen grid), `parts-bench` (part types; got a hands-on bench instead of the planned sort, since frequency can be varied). New shared `kit` helper wires state, buttons, sliders and presets for these widgets. Every preset clicked headless in light and dark at 390 px. Next batch: families 41-45.
- 2026-11-26 (General batch 7, PR general-batch7, built on general-batch6): CW Q signals and prosigns, on-air etiquette, rectifiers and power supplies, schematic symbols (Figure G7-1), amplifier classes. New widgets: `cw-qso` (a CW contact with tappable codes and Listen; zero beat, answering speed, break-in timeline), `rectifier` (parts strip and scope; filter, bleeder and pull the plug; switchmode transformer to scale), `amp-class` (conduction angle on a scope with FM/AM/SSB, efficiency calculator, tube tune-up with plate current dip, LOAD limit and neutralization). CW procedures got a real interaction instead of the planned match, since speed, tuning and break-in can be varied. On-air etiquette uses `scenario` as a "what would you do" choice (new `blank` dim); schematic symbols use `figure-explorer` (now accepts General question ids). Every preset clicked headless in light and dark at 390 px; each shows the pool's correct answer. PR #16 (batch 6) had a conflict with #17 (TRACKER log, web sw.js); main was merged into general-batch6 and the sites rebuilt. After #16 and this PR merge: republish General (35 pages), Technician and Extra. Next batch: families 36-40 (logic, filters, SDR/I-Q, semiconductors, part types).
- 2026-11-19 (General batch 6, PR general-batch6): The waterfall and FT8, RTTY and FSK, PSK31/QPSK/Varicode, ARQ and FEC, Winlink and mesh. New widgets: `waterfall` (canvas waterfall with an SVG overlay, sped up 2x, starts paused when the device asks for reduced motion; even/odd slots, your own slot mutes the receiver, clock error, SNR, 8-tone close-up, overdrive), `rtty` (real ITA2 Baudot: reversed mark/space flips every bit, so C prints as Z; Listen plays the tones), `psk` (phase wheel, wrong-sideband mirror, Varicode table from G3PLX's list), `arq` (seeded packet ladder, ARQ or FEC), `net-map` (Winlink gateway connect, AREDN mesh rerouting, digital voice groups). Shared helpers `seeded` and `reduceMotion`; `.wg [hidden]` now always hides. Every preset clicked headless in light and dark; each shows the pool's correct answer. After PR #15 merged: General v5, Technician v14, Extra v9 republished. Next batch: families 31-35 (CW procedures, on-air etiquette, rectifiers, schematic symbols, amplifier classes).
- 2026-11-24: R1 Technician abbreviations glossary (Brooke's ask): new reference-page type (`references/<exam>/`,
  `REFS` in the template, `#ref-<id>`), 104 entries in 14 concept groups; `site.py check` proves every pool
  abbreviation is listed or skipped. Not added to General (Brooke said not to) or Extra.
- 2026-11-18 (General batch 5, PR general-batch5): Beacons, signal width, mic gain/ALC/processor, AM/FM/PM, receiver tools. New widgets: `beacon` (NCDXF network schedule and Listen; your-own-beacon rule check), `bw-scope` (widths side by side, neighbour gap, filter, overmodulation with waterfall lines, symbol rate), `voice-scope` (SSB envelope with mic gain, processor, ALC, flat-topping; AFSK data mode), `mod-scope` (AM/FM/PM/FSK on a scope), `rx-panel` (receiver problems and the control that clears each, with sound). Audio helpers generalised (`playCW` text and beacon tail, `rxPlay`). After PR #14 merged: General v4, Technician v13, Extra v8 republished from main. Next batch: families 26-30.
- 2026-11-18 (General batch 4, PR general-batch4): Skip zone and scatter, short vs. long path, sidebands, General privileges, power limits. New widgets: `skip-zone` (ground wave, skip zone, sky wave; scatter toggle with a fluttering meter and a Listen button), `great-circle` (azimuthal map centred on Kansas with six cities; beam heading, short/long path, echo delay when both are open; Listen plays the echo), `band-tuner` (US band plan for General/Extra; dial, sideband by mode and band, 16 kHz close-up of the edges, privilege check; used by both sidebands and privileges-map), `power-limit` (PEP output meter against each band's limit; 60 m ERP with antenna gain; spread spectrum 10 W). Shared `playCW` Web Audio helper. After PR #13 merged: General v3, Technician v12, Extra v7 republished from main. Next batch: families 21-25.
- 2026-11-18 (General batch 3, PR general-batch3): Intermodulation and the two-tone test, Sun to Earth, sunspots/flux/K/A, MUF/LUF, D/E/F regions. New widgets: `two-tone` (two audio tones into SSB with a drive slider; odd-order products grow beside them), `sun-timeline` (flare, CME, coronal hole or rotation on a log time slider, with band-condition tiles at Earth), `sun-indices` (sunspot slider sets solar flux and opens/closes bands 160-10 m; tappable 3-hour K bars give the A index), `ionosphere` (cross-section with frequency, takeoff angle and day/night/flare; simplified model: foF2 8 MHz day / 4 night, foE 3.5, secant law capped at 3.5, D absorption by day, hop distances from spherical geometry; used by both muf-luf and ionosphere-regions). After PR #12 merged: General v2, Technician v11, Extra v6 republished from main. Next batch: families 16-20 (scatter, long path, sidebands, privileges map, power limits).
- 2026-11-18 (PR #11 merged): General Class Trainer published from main as a new artifact (https://claude.ai/artifact/6ybQ4odexMzPKbgtAhoHux, v1, batch 1 families, `db` + `user`). Technician and Extra are republished once #12 merges (the template changes in #11 and #12 add only General widgets).
- 2026-11-18 (General batch 2, PR general-batch2, based on general-start): Reactance and resonance, antenna length, FM deviation, link budget, mixers and images. New widgets: `reactance-graph` (log-log XL/XC lines with frequency, L and C sliders, series or parallel net impedance, real-coil self-resonance), `antenna-ruler` (dipole, quarter-wave vertical or Yagi drawn to scale with a 6 ft person; 468/f, 234/f, reflector +5%, director -5%), `fm-spectrum` (Bessel sidebands with Carson's box, plus an oscillator → multiplier → transmitter chain), `link-budget` (dBm staircase with sensitivity line and margin; receiver sensitivity from front-end gain, noise figure and bandwidth via Friis), `mixer` (receiver mixer with IF filter and image, balanced modulator with sideband filter, product detector with BFO error). Shared helpers in the template: `LOGS`/`LOGI` (log sliders), `segOn`, `spectrum`, `besselJ`. Every preset clicked headless; each result matches the pool answer. Next batch: families 11-15 (intermod, solar weather, solar indices, MUF/LUF, ionosphere regions).
- 2026-11-18 (General start, PR general-start): G1, G2, G4 done and G3 built. Pool verified 423/423 against the Feb 4, 2026 errata PDF (no newer errata); `pool.py` now upper-cases RF in subelement names. Notes for all 423 questions (`check` flags none). `exams/general/exam.json` added (`ls` = `general-trainer-v1`, 35 questions, pass 26); figure G7-1 copied to `site/fig/`. Family map: 53 families covering 378 questions, each with an interaction plan (readable copy for Brooke: Claude Doc "General trainer: family map"). Batch 1: power formulas, RMS/peak/PEP, decibels and the S meter, series/parallel parts, transformers. New widgets: `power-wheel`, `sine-wave`, `s-meter`, `combiner`, `transformer`, plus `fmtSI` (metric-prefix formatting) in the template; `site.py check` validates their presets. Every preset was clicked headless and its result matched the pool answer. The preview artifact now shows General (Technician files removed from it). The template changed, so after merge: republish Technician and Extra, and publish the real General artifact (new, with `db` + `user`, then add it to ARTIFACTS.md). Next batch: families 6-10 (reactance and resonance, antenna length, FM deviation, link budget, mixers).
- 2026-11-18 (S4, public website): `tools/web.py build` writes `web/` (hub + `web/technician/` with manifest, service worker, icons, self-hosted fonts). Progress on the website is localStorage only, under the same `ls` key; the backup code moves it. Template gained the `<!--fonts-->`, `<!--web-head-->`, `<!--web-body-->` markers and an install card shown only when `CFG.web`; the artifact pages are unchanged apart from that inert code, so republish both artifacts after this merges. Hosting: Cloudflare Pages, no build step, output dir `web`. Also on record: Technician v10 and Extra v5 were published after PR #9. To put General or Extra on the website: add to `WEB_EXAMS`, add `short` to its exam.json (Extra has it), build, test, commit `web/`.
- 2026-11-18 (Technician families 31-34, pool questions in every widget): Coax and connectors, antenna length, grounding and lightning, RF exposure. All 34 Technician families are now written. Brooke noticed only the first pages had "Try a question from the pool" chips, so every widget type now takes `presets` (see SPEC.md), every family has them, and `match` can be started from either side. Questions left out of a widget are ones it doesn't work (for example a definition question whose answer is the term itself, or instrument questions on the units page). Families 26-30 were republished to Technician on 2026-11-18 (v9). The template changed, so republish Extra too after this merges. Next: X1, map the Extra families.
- 2026-11-18 (Technician families 26-30): Repeater alphabet soup, internet linking, "you sound bad" fixes, SWR, interference: whose fix is it? No new widgets: `match` (repeater terms, bad-audio reports), `scenario` (internet linking, SWR) and `sort-bins` (where the interference fix goes). Families 21-25 were republished to Technician on 2026-11-18 (v8). Next batch: families 31-34 (coax and connectors, antenna length, grounding and lightning, RF exposure).
- 2026-11-18 (Technician families 21-25): Who's responsible, control types, only-when exceptions, RACES vs. ARES, bandwidth ladder. `match` now accepts repeated answers (matches by text); `band-chart` items take `show` (list text) and bands take `title`. Control types: the pool never asks about local control, so the page covers remote, automatic, control point and auxiliary only (scope rule). Families 16-20 were republished to Technician on 2026-11-18 (v7). Next batch: families 26-30 (repeater alphabet soup, internet linking, you sound bad, SWR, interference).
- 2026-11-18 (Technician families 16-20): Polarization, weather and terrain, HF vs. VHF vs. UHF, privileges map, the numbers. New widget: `band-chart` (bands drawn to scale, linear or log, with segments and marked frequencies; details on tap). Only edges and spots the pool tests are drawn. Families 11-15 were republished to Technician on 2026-11-18 (v6). Next batch: families 21-25 (who's responsible, control types, only-when exceptions, RACES vs. ARES, bandwidth ladder).
- 2026-11-18 (Technician families 11-15): Lead names, schematic symbols, radio building blocks, which propagation when, multipath and fading. New widgets: `figure-explorer` (numbered buttons under a pool figure, a ring marks the part; ring positions are percent of the 1800x1200 figure), `scenario` (situations, optional dims with first-match rules), calc `multipath` (illustration only, no real distances). Families 6-10 were republished to Technician on 2026-11-18 (v5). Next batch: families 16-20 (polarization, weather and terrain, HF vs. VHF vs. UHF, privileges map needs `band-chart`, the numbers).
- 2026-11-18 (Technician families 6-10): Series vs. parallel, units, capacitor vs. inductor, resistance vs. impedance, what each component does. New widgets: `circuit-toggle` (series/parallel with ammeter or voltmeter; text from config), `sort-bins` (one card at a time, tap the bin), `match` (tap a term, then its partner). Families 1-5 were republished to Technician on 2026-11-18 (v4), and PR #2 was closed. Flow now: build, publish a preview copy (Technician Trainer Preview, https://claude.ai/artifact/JVa74CyW5j9ktfCoZp2u1o, no db), Brooke tries it, merges, then republish the real one. Next batch: families 11-15 (lead names, schematic symbols need `figure-explorer`, radio building blocks, which propagation needs `scenario`, multipath).
- 2026-11-17 (Technician families 1-5): Ohm's law, power and batteries, metric prefixes, decibels, wavelength and frequency pages written. New widgets in `app/template.html`: `formula-triangle` (tap the unknown, fill two values, see the working), `ladder` (prefix converter; every rung shows the same amount), `calculator` (named calcs in `CALCS`: `db`, `wavelength`). Widgets take `presets` of pool questions as chips. Every preset result was checked against the pool's correct answer headless. `tools/test_app.py` now also opens every published family page and clicks each preset chip. Republish Technician after the PR merges. Next batch: families 6-10 (series vs. parallel needs `circuit-toggle`, units needs `match` or `sort-bins`).
- 2026-11-17 (S1, S2): Both exam pages now come from `app/template.html` plus `exams/<exam>/exam.json`; run `tools/site.py build <exam>` after any change and never hand-edit a site's `index.html`. Storage keys and db path unchanged. Family support is in: "Still confused?" button under notes (runs and debriefs), family page over the current view with back returning to the same spot, deep links `#family-<id>`, "Drill these N". Pages are published only once `families/<exam>/<id>.json` exists; `tools/site.py check <exam>` validates them. No widgets exist yet (S3): the first family session builds its widget into the `WIDGETS` registry. Both sites tested headless with no page errors. Both artifacts republished after the merge (Technician v3, Extra v4); capabilities and saved progress carried over.
- 2026-11-17: Repo created from the first session. Technician and Extra sites live with notes for every question. All three pools verified word for word against the NCVEC PDFs. Technician family list drafted and approved by Brooke (34 families).
