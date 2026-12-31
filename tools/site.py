#!/usr/bin/env python3
"""Build and check an exam site from the shared template.

Usage (run from the repo root):
  python3 tools/site.py build <exam>   write exams/<exam>/site/index.html from app/template.html + exams/<exam>/exam.json,
                                       and copy finished family pages into exams/<exam>/site/families/
  python3 tools/site.py check <exam>   check the exam's family files against its pool (SPEC.md check 3, the parts code can do)
                                       and its reference pages (references/<exam>/<id>.json)
  python3 tools/site.py status <exam>  list the exam's family map with which pages are built

Never hand-edit exams/<exam>/site/index.html: edit app/template.html (shared) or exam.json (per exam), then build.
Never change an exam's "ls" key once it is live, or saved progress is lost.
"""
import glob, itertools, json, math, os, random, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REQUIRED = ["title", "name", "tagline", "heading", "element", "source", "letter", "ex", "pass", "ls", "callSize", "callWidth"]


def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def family_files(exam):
    """Finished family pages: every families/<exam>/<id>.json except the index."""
    d = os.path.join(ROOT, "families", exam)
    return sorted(p for p in glob.glob(os.path.join(d, "*.json")) if not os.path.basename(p).startswith("_"))


def reference_files(exam):
    """Reference pages (glossaries and other look-up pages that are not tied to questions): references/<exam>/<id>.json."""
    d = os.path.join(ROOT, "references", exam)
    return sorted(p for p in glob.glob(os.path.join(d, "*.json")) if not os.path.basename(p).startswith("_"))


REF_KINDS = ("glossary", "formulas")  # page kinds the template can show (REFS in app/template.html)
# lowercase or one-capital abbreviations the token scan below can't spot by their capitals
LOWER_ABBR = {"Hz", "dc", "km", "a.m", "p.m", "khz"}


def abbreviations(texts):
    """Every token in the texts that looks like an abbreviation: two or more capitals (FCC, kHz, VoIP), a lone capital
    (E, I, R), or a known lowercase one (km). Leading digits are dropped (120V -> V); trailing periods too (U.S. -> U.S)."""
    found = set()
    for t in texts:
        for tok in re.findall(r"[A-Za-z0-9][A-Za-z0-9.\-/]*", t):
            tok = re.sub(r"^[\d.]+(?=[A-Za-z])", "", tok.rstrip(".,"))
            if re.search(r"[A-Z]", tok[1:]) or re.fullmatch(r"[A-Z]", tok) or tok in LOWER_ABBR:
                found.add(tok)
    return found


def question_words(q):
    """One question's words, split the way qWords() in app/template.html does it."""
    out = set()
    for t in re.findall(r"[A-Za-z0-9][A-Za-z0-9.\-/]*", " ".join([q["q"]] + q["a"])):
        t = re.sub(r"^[\d.]+(?=[A-Za-z])", "", t.rstrip(".,"))
        out |= {t, *re.split(r"[-/]", t)}
    return out


EARLIER = {"general": ["technician"], "extra": ["technician", "general"]}  # exams passed before this one


def earlier_terms(exam):
    """{term: [term, meaning, exam]} from the glossaries of the exams passed before this one (where it was first learned)."""
    out = {}
    for e in EARLIER.get(exam, []):
        for p in reference_files(e):
            ref = load(p)
            if ref.get("kind") == "glossary":
                for g in ref["groups"]:
                    for it in g["items"]:
                        out.setdefault(it[0], [it[0], it[1], e])
    return out


CALC = {"max": max, "min": min} | {k: getattr(math, k) for k in ("sqrt", "pi", "log10", "log2", "exp", "atan", "degrees", "ceil")}


def check_formulas(ref, rid, exam, BY):
    """Every formula names a pool question; its worked result is recomputed and must round to the pool's correct answer."""
    bad = []
    fams = {os.path.basename(p)[:-5] for p in family_files(exam)}
    for g in ref.get("groups", []):
        for it in g.get("items", []):
            at = f"reference {rid}: {it.get('name')}"
            bad += [f"{at}: missing '{k}'" for k in ("name", "f", "say", "ex") if not it.get(k)]
            ex = it.get("ex", {})
            if it.get("fam") and it["fam"] not in fams:
                bad.append(f"{at}: no family page {it['fam']}")
            for s in [it.get("f", ""), ex.get("work", ""), it.get("note", "")]:
                if s.count("{") != s.count("}"):
                    bad.append(f"{at}: unbalanced braces in {s!r}")
            if ex.get("q") not in BY:
                bad.append(f"{at}: question {ex.get('q')} is not in the pool")
                continue
            if "calc" not in ex:
                if not ex.get("nocalc"):
                    bad.append(f"{at}: needs 'calc', or 'nocalc' with why")
                continue
            got = eval(ex["calc"], {"__builtins__": {}}, CALC)  # our own committed files, numbers and CALC only
            q = BY[ex["q"]]
            nums = re.findall(r"-?\d[\d,]*(?:\.\d+)?", ex.get("ans") or q["a"][q["c"]])
            # right when it rounds to a number in the answer as printed there; 'tol' (percent) for "closest" questions
            ok = any(abs(got - float(n.replace(",", ""))) <= (abs(got) * ex["tol"] / 100 if "tol" in ex else
                     0.501 * 10 ** -len(n.partition(".")[2])) for n in nums)
            if not ok:
                bad.append(f"{at}: {ex['calc']} = {got:g}, but {ex['q']} says {ex.get('ans') or q['a'][q['c']]}")
    return bad


def check_refs(exam, BY):
    bad = []
    texts = [t for q in BY.values() for t in [q["q"]] + q["a"]]
    words = set(re.findall(r"[A-Za-z0-9][A-Za-z0-9.\-/]*", " ".join(texts)))
    words |= {w.rstrip(".,") for w in words}
    for p in reference_files(exam):
        ref = load(p)
        rid = os.path.basename(p)[:-5]
        for k in ["id", "exam", "kind", "title"]:
            if k not in ref:
                bad.append(f"reference {rid}: missing '{k}'")
        if ref.get("id") != rid:
            bad.append(f"reference {rid}: id '{ref.get('id')}' does not match the file name")
        if ref.get("exam") != exam:
            bad.append(f"reference {rid}: exam '{ref.get('exam')}' should be '{exam}'")
        if ref.get("kind") not in REF_KINDS:
            bad.append(f"reference {rid}: kind '{ref.get('kind')}' is not one of {', '.join(REF_KINDS)}")
        if ref.get("kind") == "formulas":
            bad += check_formulas(ref, rid, exam, BY)
        if ref.get("kind") == "glossary":
            # scope rule: every listed abbreviation is in this exam's pool; completeness: every one in the pool is listed
            # (or in "skip", with the reason it isn't an abbreviation)
            terms = set()
            for g in ref.get("groups", []):
                for it in g.get("items", []):
                    if not (isinstance(it, list) and 2 <= len(it) <= 3):
                        bad.append(f"reference {rid}: item {it!r} should be [term, meaning] or [term, meaning, note]")
                        continue
                    for v in it[0].split(", "):
                        v = v.rstrip(".")
                        if v in terms:
                            bad.append(f"reference {rid}: {v} is listed twice")
                        terms.add(v)
                        if v not in words and v + "s" not in words and not any(v in w.replace("-", " ").replace("/", " ").split() for w in words):
                            bad.append(f"reference {rid}: {v} does not appear in the {exam} pool")
            skip = {k.rstrip(".") for k in ref.get("skip", {})}
            # terms learned for an earlier license aren't listed, but the earlier glossary really has to explain them
            before, old = earlier_terms(exam), set(ref.get("known", []))
            bad += [f"reference {rid}: 'known' has {t}, which no earlier glossary explains" for t in sorted(old - set(before))]
            bad += [f"reference {rid}: {t} is both listed and in 'known'" for t in sorted(old & terms)]
            known = terms | skip | old | {t + "s" for t in old if len(t) > 1}
            known |= {t + "s" for t in terms if len(t) > 1}  # plurals: SDRs, QSOs
            for g in ref.get("groups", []):  # "only" limits which questions count toward a term's band buttons
                gt = {v.rstrip(".") for it in g.get("items", []) for v in it[0].split(", ")}
                for t, ids in g.get("only", {}).items():
                    if t not in gt:
                        bad.append(f"reference {rid}: 'only' names {t}, which is not in {g['title']}")
                    for i in ids:
                        if not any(q.startswith(i) and t in question_words(BY[q]) for q in BY):
                            bad.append(f"reference {rid}: 'only' for {t}: no question in {i} uses it")
            for tok in sorted(abbreviations(texts)):
                if tok in known:
                    continue
                parts = [x for x in re.split(r"[-/]", tok) if x and (re.search(r"[A-Z]", x[1:]) or re.fullmatch(r"[A-Z]", x) or x in LOWER_ABBR)]
                if any(x not in known for x in parts):
                    bad.append(f"reference {rid}: {tok} is in the pool but not listed (add it, or put it in 'skip' with why)")
    return bad


MODS = os.path.join(ROOT, "app", "widgets")
BUILTIN = set(re.findall(r"^WIDGETS(?:\.|\[')([a-z0-9-]+)", open(os.path.join(ROOT, "app", "template.html"), encoding="utf-8").read(), re.M))


def check(exam):
    """Return a list of problems with the exam's family files (empty = all good)."""
    site = os.path.join(ROOT, "exams", exam, "site")
    BY = {q["id"]: q for q in load(os.path.join(site, "pool.json"))["qs"]}
    idx_p = os.path.join(ROOT, "families", exam, "_index.json")
    index = {f["id"]: f for f in load(idx_p)["families"]} if os.path.exists(idx_p) else {}
    bad = []
    # index: known question ids, at most two families per question
    seen = {}
    for fid, f in index.items():
        for q in f["questions"]:
            if q not in BY:
                bad.append(f"_index {fid}: {q} is not in the pool")
            seen.setdefault(q, []).append(fid)
    bad += [f"_index: {q} is in {len(v)} families ({', '.join(v)}); the limit is 2" for q, v in seen.items() if len(v) > 2]
    for p in family_files(exam):
        fam = load(p)
        fid = os.path.basename(p)[:-5]
        for k in ["id", "exam", "title", "idea", "core", "widget", "traps", "questions"]:
            if k not in fam:
                bad.append(f"{fid}: missing '{k}'")
        if fam.get("id") != fid:
            bad.append(f"{fid}: id '{fam.get('id')}' does not match the file name")
        if fam.get("exam") != exam:
            bad.append(f"{fid}: exam '{fam.get('exam')}' should be '{exam}'")
        if fid not in index:
            bad.append(f"{fid}: not listed in _index.json")
        elif fam.get("questions") != index[fid]["questions"]:
            bad.append(f"{fid}: questions differ from _index.json")
        for q in fam.get("questions", []):
            if q not in BY:
                bad.append(f"{fid}: {q} is not in the pool")
        for t in fam.get("traps", []):
            q = BY.get(t.get("q"))
            if not q:
                bad.append(f"{fid}: trap question {t.get('q')} is not in the pool")
            elif t.get("q") not in fam.get("questions", []):
                bad.append(f"{fid}: trap question {t['q']} is not one of the family's questions")
            elif t.get("wrong") not in [a for i, a in enumerate(q["a"]) if i != q["c"]]:
                bad.append(f"{fid}: trap for {t['q']}: '{t.get('wrong')}' is not a wrong answer of that question")
        # widget presets ("Try a question from the pool"): a family question, pointing at something that exists
        w = fam.get("widget", {}); c = w.get("config", {})
        if w and not os.path.exists(os.path.join(MODS, w.get("type", "") + ".js")) and w.get("type", "") not in BUILTIN:
            bad.append(f"{fid}: widget type '{w.get('type')}' is neither in app/widgets/ nor in the template")
        size = {"match": len(c.get("pairs", [])), "sort-bins": len(c.get("cards", [])), "scenario": len(c.get("situations", []))}
        for pr in c.get("presets", []):
            if pr.get("q") not in fam.get("questions", []):
                bad.append(f"{fid}: preset {pr.get('q')} is not one of the family's questions")
            k = {"match": "i", "sort-bins": "t", "scenario": "s"}.get(w.get("type"))
            if k and not (isinstance(pr.get(k), int) and 0 <= pr[k] < size[w["type"]]):
                bad.append(f"{fid}: preset {pr.get('q')}: '{k}' is out of range")
            t = w.get("type")
            if t == "power-wheel" and not (len(pr.get("vals", {})) == 2 and set(pr["vals"]) <= set("PEIR")):
                bad.append(f"{fid}: preset {pr.get('q')}: vals must give exactly two of P, E, I, R")
            if t == "sine-wave" and pr.get("kind") not in ("pk", "pp", "rms", "w"):
                bad.append(f"{fid}: preset {pr.get('q')}: kind must be pk, pp, rms or w")
            if t == "s-meter" and not all(isinstance(pr.get(k), (int, float)) for k in ("from", "d")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs numbers 'from' and 'd'")
            if t == "combiner" and not (pr.get("kind") in ("R", "L", "C") and pr.get("mode") in ("series", "parallel") and 2 <= len(pr.get("parts", [])) <= 4):
                bad.append(f"{fid}: preset {pr.get('q')}: needs kind R/L/C, mode series/parallel and 2 to 4 parts")
            if t == "transformer" and not (pr.get("np", 0) > 0 and pr.get("ns", 0) > 0):
                bad.append(f"{fid}: preset {pr.get('q')}: needs np and ns above zero")
            if t == "reactance-graph" and not ((pr.get("at") or isinstance(pr.get("f"), (int, float))) and pr.get("mode", "series") in ("series", "parallel")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs f (MHz) or at: true, and mode series/parallel")
            if t == "antenna-ruler" and not (pr.get("f", 0) > 0 and pr.get("kind") in ("dipole", "quarter", "yagi")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs f (MHz) and kind dipole/quarter/yagi")
            if t == "fm-spectrum" and not (pr.get("dev", 0) > 0 and pr.get("af", 0) > 0):
                bad.append(f"{fid}: preset {pr.get('q')}: needs dev and af (kHz) above zero")
            if t == "link-budget" and not set(pr) <= {"q", "w", "tl", "ta", "path", "ra", "rl", "bw", "nf", "g", "focus"}:
                bad.append(f"{fid}: preset {pr.get('q')}: unknown key")
            if t == "mixer" and pr.get("mode") not in ("rx", "mod", "det"):
                bad.append(f"{fid}: preset {pr.get('q')}: mode must be rx, mod or det")
            if t == "two-tone" and not (pr.get("a1", 0) > 0 and pr.get("a2", 0) > 0):
                bad.append(f"{fid}: preset {pr.get('q')}: needs a1 and a2 (Hz)")
            if t == "sun-timeline" and not (pr.get("ev") in ("flare", "cme", "hole", "rot") and pr.get("t", 0) > 0):
                bad.append(f"{fid}: preset {pr.get('q')}: needs ev flare/cme/hole/rot and t (minutes)")
            if t == "sun-indices" and not ("ssn" in pr or pr.get("k") in ("quiet", "storm")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs ssn or k quiet/storm")
            if t == "ionosphere" and not (pr.get("tod", "day") in ("day", "night", "flare") and (pr.get("f") or pr.get("snap") in ("muf", "fc", "ca"))):
                bad.append(f"{fid}: preset {pr.get('q')}: needs f or snap, and tod day/night/flare")
            if t == "skip-zone" and not (pr.get("band", "20") in ("40", "20", "10") and pr.get("d", 0) > 0):
                bad.append(f"{fid}: preset {pr.get('q')}: needs band 40/20/10 and d (miles)")
            if t == "great-circle" and not (pr.get("to") in ("London", "Tokyo", "Sydney", "Cape Town", "Rio", "Mumbai") and pr.get("path", "short") in ("short", "long")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs a known city 'to' and path short/long")
            if t == "band-tuner":
                bands = c.get("bands") or list(USPLAN)
                lo, hi = USPLAN.get(pr.get("b"), (0, 0))
                if pr.get("b") not in bands or not lo <= pr.get("f", 0) <= hi or pr.get("m") not in c.get("modes", ["cw", "voice", "image", "rtty", "ft8"]):
                    bad.append(f"{fid}: preset {pr.get('q')}: needs a listed band b, f (kHz) inside it and a listed mode m")
            if t == "power-limit" and not (pr.get("b") in ("160", "80", "60", "40", "30", "20", "17", "15", "12", "10", "6") and pr.get("w", 0) > 0):
                bad.append(f"{fid}: preset {pr.get('q')}: needs band b and w (watts)")
            if t == "beacon" and pr.get("tab", "net") not in ("net", "own"):
                bad.append(f"{fid}: preset {pr.get('q')}: tab must be net or own")
            if t == "bw-scope" and pr.get("m") not in ("cw", "ft8", "rtty", "ssb", "am", "fm"):
                bad.append(f"{fid}: preset {pr.get('q')}: m must be cw, ft8, rtty, ssb, am or fm")
            if t == "voice-scope" and not (0 <= pr.get("mic", 40) <= 100 and pr.get("mode", "voice") in ("voice", "data")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs mic 0-100 and mode voice/data")
            if t == "mod-scope" and pr.get("m") not in ("am", "fm", "pm", "fsk"):
                bad.append(f"{fid}: preset {pr.get('q')}: m must be am, fm, pm or fsk")
            if t == "rx-panel" and pr.get("p") not in ("whistle", "pops", "overload", "hiss", "qrm", "split"):
                bad.append(f"{fid}: preset {pr.get('q')}: p must be a known problem")
            if t == "waterfall" and not (-1 <= pr.get("sel", -1) < 6 and pr.get("tx", "off") in ("off", "even", "odd") and 0 <= pr.get("clock", 0) <= 3):
                bad.append(f"{fid}: preset {pr.get('q')}: needs sel -1 to 5, tx off/even/odd and clock 0-3 s")
            if t == "rtty" and not (pr.get("sb", "lsb") in ("lsb", "usb") and pr.get("shift", 170) in (85, 170, 425, 850) and pr.get("baud", 45.45) in (45.45, 50, 75) and pr.get("gen", "afsk") in ("afsk", "fsk")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs sb lsb/usb, shift 85/170/425/850, baud 45.45/50/75, gen afsk/fsk")
            if t == "psk" and pr.get("m", "qpsk") not in ("bpsk", "qpsk"):
                bad.append(f"{fid}: preset {pr.get('q')}: m must be bpsk or qpsk")
            # Technician hands-on widgets: the key that picks the view must name one that exists
            for k, ok in TW_VIEWS.get(t, {}).items():
                if k in pr and pr[k] not in ok:
                    bad.append(f"{fid}: preset {pr.get('q')}: {k} must be one of {', '.join(ok)}")
            if t == "arq" and not (pr.get("mode") in ("arq", "fec") and 0 <= pr.get("noise", 30) <= 100 and pr.get("part", "hdr") in ("hdr", "data", "crc")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs mode arq/fec, noise 0-100, part hdr/data/crc")
            if t == "net-map" and not (pr.get("tab") in ("winlink", "mesh", "modes") and pr.get("proto", "packet") in ("packet", "pactor", "vara") and set(pr.get("down", [])) <= set("ABCEF") and pr.get("grp", "dv") in ("dv", "ft", "ws", "wl")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab winlink/mesh/modes, proto, relay nodes A-F in down, grp dv/ft/ws/wl")
            if t == "cw-qso" and not (pr.get("tab") in ("qso", "zero", "speed", "bk") and (pr["tab"] != "qso" or pr.get("tok") in ("QRL?", "QRS?", "579C", "QRN", "KN", "QSL", "QRP", "QRV", "AR")) and pr.get("bk", "full") in ("full", "semi", "manual")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab qso/zero/speed/bk, a known tok on qso, bk full/semi/manual")
            if t == "rectifier" and not (pr.get("k") in ("half", "full", "bridge", "smps") and pr.get("f", "none") in ("none", "c", "lc")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs k half/full/bridge/smps and f none/c/lc")
            if t == "amp-class" and not (pr.get("tab") in ("cls", "eff", "tune") and pr.get("cls", "A") in ("A", "AB", "B", "C") and pr.get("sig", "ssb") in ("fm", "am", "ssb")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab cls/eff/tune, cls A/AB/B/C, sig fm/am/ssb")
            if t == "logic" and not (pr.get("tab") in ("and", "cnt", "sr", "ic") and pr.get("bits", 3) in (2, 3, 4) and pr.get("chip", "cmos") in ("cmos", "ttl", "opamp")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab and/cnt/sr/ic, bits 2-4, chip cmos/ttl/opamp")
            if t == "filter-curve" and pr.get("kind", "bp") not in ("bp", "lp"):
                bad.append(f"{fid}: preset {pr.get('q')}: kind must be bp or lp")
            if t == "iq-sdr" and not (pr.get("tab") in ("iq", "mod", "sdr", "dds") and pr.get("m", "ssb") in ("am", "fm", "ssb", "psk") and pr.get("blk", "filt") in ("adc", "filt", "det", "mod", "dac")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab iq/mod/sdr/dds, m am/fm/ssb/psk, blk adc/filt/det/mod/dac")
            if t == "bias-lab" and not (pr.get("tab") in ("diode", "bjt", "mos", "tube") and pr.get("part", "si") in ("ge", "si", "led")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab diode/bjt/mos/tube and part ge/si/led")
            if t == "parts-bench" and pr.get("part") not in ("elec", "cer", "ww", "tor", "mix", "bead"):
                bad.append(f"{fid}: preset {pr.get('q')}: part must be elec, cer, ww, tor, mix or bead")
            if t == "connector-chart" and not (pr.get("pick") in ("rca", "bnc", "sma", "n") and pr.get("f", 0) > 0):
                bad.append(f"{fid}: preset {pr.get('q')}: needs pick rca/bnc/sma/n and f (MHz)")
            if t == "shack-rf" and not (pr.get("tab") in ("wire", "hear", "bond", "safe") and pr.get("band", "20") in ("40", "20", "10") and pr.get("src", "ssb") in ("ssb", "cw", "arc")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab wire/hear/bond/safe, band 40/20/10, src ssb/cw/arc")
            if t == "breaker-panel" and not (pr.get("tab") in ("amps", "v240", "gfci", "bolt") and pr.get("awg", 14) in (16, 14, 12) and pr.get("brk", 20) in (15, 20, 30) and pr.get("flow", "load") in ("load", "leak", "over")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab amps/v240/gfci/bolt, awg 16/14/12, brk 15/20/30, flow load/leak/over")
            if t == "rf-exposure" and not (pr.get("tab") in ("avg", "eval", "case") and pr.get("m", "fm") in ("fm", "cw", "ssb") and pr.get("step", "ex") in ("ex", "eval", "over") and pr.get("cs", "beam") in ("beam", "indoor")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab avg/eval/case, m fm/cw/ssb, step ex/eval/over, cs beam/indoor")
            if t == "feedline-sim" and not (5 <= pr.get("r", 50) <= 500 and 0 <= pr.get("loss", 0) <= 10):
                bad.append(f"{fid}: preset {pr.get('q')}: needs r 5-500 ohms and loss 0-10 dB")
            if t == "line-builder" and pr.get("tab") not in ("par", "coax"):
                bad.append(f"{fid}: preset {pr.get('q')}: tab must be par or coax")
            if t == "dipole-lab" and not (pr.get("tab") in ("h", "feed", "gp", "pol") and pr.get("mount", "elev") in ("elev", "ground") and 0 <= pr.get("p", 0) <= 0.25):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab h/feed/gp/pol, mount elev/ground, p 0-0.25")
            if t == "pattern-viewer" and not (pr.get("ant") in ("dipole", "gp", "halo", "loop", "yagi", "bev") and pr.get("el", "low") in ("low", "high")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs ant dipole/gp/halo/loop/yagi/bev, el low/high")
            if t == "yagi-builder" and not (pr.get("tab") in ("build", "stack", "match", "dbi") and 2 <= pr.get("n", 3) <= 8 and pr.get("stk", "one") in ("one", "two") and pr.get("m", "gamma") in ("gamma", "hair")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab build/stack/match/dbi, n 2-8, stk one/two, m gamma/hair")
            if t == "mobile-whip" and not (pr.get("tab") in ("whip", "trap") and pr.get("load", "coil") in ("none", "coil", "hat") and pr.get("band", "40") in ("40", "20")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab whip/trap, load none/coil/hat, band 40/20")
            if t == "power-bench" and not (pr.get("tab") in ("sol", "bat", "car") and 1 <= pr.get("ns", 36) <= 40 and 1 <= pr.get("np", 1) <= 4 and pr.get("chem", "pb") in ("pb", "lfp") and 9 <= pr.get("v", 12.6) <= 12.8 and 0.005 <= pr.get("ri", 0.05) <= 1 and pr.get("src", "bat") in ("bat", "alt", "aux") and pr.get("wire", "heavy") in ("heavy", "thin")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab sol/bat/car, ns 1-40, np 1-4, chem pb/lfp, v 9-12.8, ri 0.005-1, src bat/alt/aux, wire heavy/thin")
            if t == "ve-timeline" and not (pr.get("tab") in ("csce", "exp", "ve") and 0 <= pr.get("d", 0) <= 420 and 0 <= pr.get("y", 0) <= 30 and pr.get("old", "gen") in ("nov", "tech", "gen", "adv", "extra") and 12 <= pr.get("age", 25) <= 40 and pr.get("cls", "gen") in ("tech", "gen", "extra") and pr.get("cit", "us") in ("us", "non")):
                bad.append(f"{fid}: preset {pr.get('q')}: needs tab csce/exp/ve, d 0-420, y 0-30, old nov/tech/gen/adv/extra, age 12-40, cls tech/gen/extra, cit us/non")
            if t == "whose-rules" and not (pr.get("tab") in ("rem", "tp", "auto", "itu") and pr.get("you", "us") in ("us", "abroad") and pr.get("stn", "us") in ("us", "sa") and pr.get("dest", "agree") in ("agree", "none") and pr.get("who", "ok") in ("ok", "revoked", "foreign", "lang") and pr.get("msg", "personal") in ("personal", "ham", "emerg", "business") and pr.get("part", "rpt") in ("rpt", "dig") and pr.get("rc", "tech") in ("tech", "gen") and pr.get("band", "vhf") in ("vhf", "hfseg", "hfother") and pr.get("init", "auto") in ("auto", "local") and pr.get("reg", "r2") in ("r1", "r2", "r3")):
                bad.append(f"{fid}: preset {pr.get('q')}: bad whose-rules preset values")
            if w.get("type") == "band-chart":
                B = c["bands"][pr.get("b", 0)] if pr.get("b", 0) < len(c["bands"]) else None
                if B is None or ("i" in pr and not 0 <= pr["i"] < len(B.get("segs", [])) + len(B.get("marks", []))):
                    bad.append(f"{fid}: preset {pr.get('q')}: band or item out of range")
    return bad + check_refs(exam, BY) + check_course(exam, BY)


# views of the Technician hands-on widgets (see SPEC.md), checked in presets
TW_VIEWS = {
    "meter-bench": {"tab": ("dc", "ac", "parts"), "knob": ("V", "A", "W", "R"), "part": ("C", "L", "Z")},
    "store-lab": {"tab": ("cap", "coil", "lc"), "mate": ("cap", "res")},
    "opposition": {"src": ("dc", "ac", "rf")},
    "part-jobs": {"tab": ("sup", "dio", "sw", "ic"), "blk": ("wall", "xf", "rect", "reg"), "dev": ("tr", "relay")},
    "lead-bench": {"tab": ("dio", "bjt", "fet"), "lead": ("a", "k", "e", "b", "c", "g", "d", "s")},
    "radio-chain": {"blk": ("sens", "sel", "osc", "vfo", "mix", "xvt", "mod")},
    "fm-mic": {"tab": ("fm", "ssb", "off", "rpt", "rf")},
    "swr-meter": {},
    "coax-lab": {"tab": ("loss", "wet", "plug"), "cab": ("rg58", "rg213", "hard"), "plug": ("pl", "n")},
    "antenna-tune": {"tab": ("dip", "coil", "hand", "whip"), "kind": ("q", "f")},
    "sig-width": {"tab": ("lad", "filt"), "m": ("cw", "ssb", "fm", "tv")},
    "prop-path": {"m": ("es", "duct", "aur", "knife", "met", "f2"), "band": ("10", "6", "2", "70"), "sun": ("hi", "lo"), "tod": ("day", "night")},
    "wave-pol": {"tab": ("wave", "los", "iono", "dx"), "use": ("fm", "ssb")},
    "weather-path": {"wx": ("clear", "fog", "rain")},
    "license-clock": {"tab": ("life", "first", "id", "space", "club"), "proof": ("csce", "arrl", "fcc", "mail")},
    "station-roles": {"tab": ("who", "rpt", "sat", "coord", "rf", "ctl", "aux"), "op": ("self", "guest", "none"), "cls": ("T", "G", "E"),
                      "seg": ("tech", "gen", "extra"), "mode": ("local", "remote", "auto"), "kind": ("hf", "rpt", "dig"), "up": ("70cm", "20m")},
    "rule-switch": {"act": ("oneway", "code", "music", "sale", "pay", "news", "noid", "out")},
    "emcomm": {"tab": ("join", "rules"), "op": ("races", "ares", "fema")},
    "repeater-key": {"tab": ("in", "rev", "dtmf", "dmr", "link"), "off": ("plus", "minus", "simplex"), "acc": ("none", "t88", "t100", "dcs"),
                     "need": ("ctcss", "dcs"), "tg": ("local", "state", "world"), "src": ("A", "B", "C")},
    "net-link": {"tab": ("irlp", "echo", "voip", "gate", "hot"), "dial": ("dtmf", "ctcss", "pass")},
    "rfi-fix": {"tab": ("nb", "mine", "dev", "catv"), "src": ("fund", "harm", "spur"), "fix": ("none", "rx", "tx", "mode"),
                "mf": ("none", "pre", "coax", "byp", "notch"), "cf": ("none", "conn", "lpf", "hpf", "pre")},
    "lightning-path": {"tab": ("house", "tower", "fuse"), "arr": ("rig", "feed", "panel", "entry"), "tg": ("one", "choke", "pipe", "legs"),
                       "rt": ("direct", "bends", "loop"), "cond": ("strap", "braid", "steel", "twist"), "fz": ("hot", "both", "par")},
    "wave-ruler": {"tab": ("len", "race", "ant")},
    "rf-dose": {"tab": ("kind", "band", "duty", "near"), "src": ("rf", "light", "uv", "x", "gamma"), "pat": ("omni", "beam")},
}

# band edges in kHz for band-tuner presets (the full plan is USPLAN in app/template.html)
USPLAN = {"160": (1800, 2000), "80": (3500, 4000), "40": (7000, 7300), "30": (10100, 10150), "20": (14000, 14350), "17": (18068, 18168),
          "15": (21000, 21450), "12": (24890, 24990), "10": (28000, 29700), "6": (50000, 54000), "2": (144000, 148000)}


def modules(exam):
    """Widget modules (app/widgets/<type>.js, optional <type>.css) used by the exam's finished family pages, helpers first.
    Only the ones the exam uses go into its page, so adding a module never changes the other exams' sites."""
    types = sorted({load(p).get("widget", {}).get("type", "") for p in family_files(exam)})
    types = [t for t in types if os.path.exists(os.path.join(MODS, t + ".js"))]
    names = (["_lab"] if types else []) + types
    read = lambda n: open(os.path.join(MODS, n), encoding="utf-8").read().strip() if os.path.exists(os.path.join(MODS, n)) else ""
    return "\n".join(read(n + ".js") for n in names), "\n".join(x for x in (read(n + ".css") for n in names) if x)


def render(exam, extra=None):
    """The page for one exam: app/template.html filled in from exam.json (plus `extra` settings, e.g. {"web": true})."""
    cfg = load(os.path.join(ROOT, "exams", exam, "exam.json"))
    missing = [k for k in REQUIRED if k not in cfg]
    if missing:
        sys.exit(f"exam.json is missing: {', '.join(missing)}")
    cfg.update(extra or {})
    course = os.path.exists(os.path.join(ROOT, "courses", exam, "_course.json"))
    if course:
        cfg["course"] = True
    html = open(os.path.join(ROOT, "app", "template.html"), encoding="utf-8").read()
    cfg["exam"] = exam
    art = open(os.path.join(ROOT, "app", "art", exam + ".svg"), encoding="utf-8").read().strip()
    html = html.replace("<!--art-->", art)  # the picture at the top; the page's script reuses it
    for k in ["title", "callSize", "callWidth", "exam", "name"]:
        html = html.replace("{{" + k + "}}", str(cfg[k]))
    html = html.replace("{{config}}", json.dumps(cfg, ensure_ascii=False).replace("</", "<\\/"))
    if "{{" in html:
        sys.exit("template has an unfilled {{placeholder}}")
    js, css = modules(exam)
    html = html.replace("/*WIDGET-CSS*/\n", css + "\n" if css else "").replace("/*WIDGET-MODULES*/\n", js + "\n" if js else "")
    # the course (app/course/) goes only into exams that have one
    part = lambda n: open(os.path.join(ROOT, "app", "course", n), encoding="utf-8").read().strip() + "\n"
    html = html.replace("/*COURSE-CSS*/\n", part("course.css") if course else "")
    code = "".join(part(n) for n in course_scenes(exam)) + part("course.js") if course else ""
    if code and js:  # widget modules and the course each have a helper called lab(), so here the course gets a scope of its own
        code = "const COURSE=(()=>{\n" + code + "return COURSE})();\n"
    html = html.replace("/*COURSE-MODULE*/\n", code)
    return html


def course_scenes(exam):
    """scenes.js first (the registry), then the shared kit, then the Technician units' scenes (later exams reuse some), then the exam's own."""
    own = f"scenes-{exam}.js"
    return ["scenes.js", "scenes-kit.js", "scenes-units.js"] + ([own] if os.path.exists(os.path.join(ROOT, "app", "course", own)) else [])


SETS = 14  # how many sets of numbers a practice problem gets; the page shuffles them


def value(expr, v):
    return eval(expr, {"__builtins__": {}}, {**CALC, **v})  # our own committed files, numbers and CALC only


def neat(x, sig=10):
    """No float dust: 0.30000000000000004 -> 0.3. Whole numbers stay whole, whatever their length."""
    if not isinstance(x, (int, float)):
        return x
    if abs(x - round(x)) < 1e-9 * max(1, abs(x)):
        return round(x)
    return float(f"{x:.{sig}g}")


def clash(s, v):
    """The first two numbers the page could mix up: the right answer, a halfway value and a usual slip must all be told apart,
    or somebody who did the first step right is told they made a mistake (or the other way around)."""
    tol = s.get("tol", 0.02)
    marks = [("ans", tol)] + [(k, min(tol, 0.02)) for k, _ in s.get("steps", []) + s.get("slips", [])]
    for i, (a, ta) in enumerate(marks):
        for b, tb in marks[i + 1:]:
            if abs(v[a] - v[b]) <= abs(v[a]) * ta + abs(v[b]) * tb:
                return a, b
    return None


def expand(s, asked=()):
    """A practice problem with its sets of numbers worked out. `vary` lists the values each number can take ("A,B" for pairs that
    belong together), `make` works out the others (givens, halfway values, slips), `calc` the answer. Sets where two of those
    can't be told apart, or the answer is one of the numbers in the question, are left out, and so are the numbers of the exam
    questions in `asked` (the page says "different numbers"). `first` is always the first set."""
    if "vary" not in s:
        return s
    keys = list(s["vary"])
    shown = [k for k in re.findall(r"\{(\w+)\}", s["q"])]

    def one(picked):
        v = {}
        for k, x in zip(keys, picked):
            v.update(zip(k.split(","), x) if "," in k else [(k, x)])
        for k, e in s.get("make", {}).items():
            v[k] = neat(value(e, v))
        v["ans"] = neat(value(s["calc"], v), s.get("sig", 4))
        return v

    exam = [{float(n.replace(",", "")) for n in re.findall(r"\d[\d,]*\.?\d*", q)} for q in asked]
    nums = lambda v: {float(v[k]) for k in shown if isinstance(v[k], (int, float))}
    combos = list(itertools.product(*s["vary"].values()))
    random.Random(s["q"]).shuffle(combos)
    good = []
    for c in combos:
        v = one(c)
        if any(nums(v) <= e for e in exam):
            continue
        if ("need" not in s or value(s["need"], v)) and not clash(s, v) and not any(
                isinstance(v[k], (int, float)) and abs(v[k] - v["ans"]) <= abs(v["ans"]) * s.get("tol", 0.02) for k in shown):
            good.append(v)
    out, seen = [], set()
    if "first" in s and not any(nums(one(s["first"])) <= e for e in exam):
        out.append(one(s["first"]))
        seen.add(out[0]["ans"])
    for v in good:  # different answers first, then whatever is left
        if v["ans"] not in seen:
            seen.add(v["ans"])
            out.append(v)
    out += [v for v in good if v not in out]
    return {k: x for k, x in s.items() if k not in ("vary", "make", "need", "first", "sig", "for", "calc")} | {"sets": out[:SETS]}


def practice(exam):
    """courses/<exam>/_practice.json with its sets worked out: {problem id: problem}. One entry can point at a lesson's own problem."""
    path = os.path.join(ROOT, "courses", exam, "_practice.json")
    out = {}
    for pid, s in (load(path) if os.path.exists(path) else {}).items():
        if "lesson" in s:
            own = [x for x in load(os.path.join(ROOT, "courses", exam, s["lesson"] + ".json"))["steps"] if x["t"] == "solve"][s.get("n", 0)]
            s = {**own, "for": s["for"]}
        out[pid] = s
    return out


def check_solve(at, s, asked=()):
    """A practice problem's sets: every answer, no two numbers that could be mixed up, and every {name} it prints."""
    bad = []
    full = expand(s, asked)
    if len(full["sets"]) < 6:
        bad.append(f"{at}: only {len(full['sets'])} sets of numbers; give 'vary' more to pick from")
    for v in full["sets"]:
        got = value(s["calc"], v)
        if abs(got - v["ans"]) > abs(got) * min(0.006, s.get("tol", 1)):
            bad.append(f"{at}: {s['calc']} = {got:g}, but the answer says {v['ans']}")
        for t in [s["q"], s["after"], *s["hints"], *[x[1] for x in s.get("slips", []) + s.get("steps", [])]]:
            bad += [f"{at}: no number for {{{k}}}" for k in re.findall(r"(?<![\^_√])\{(\w+)\}", t) if k not in v]
        if clash(s, v):
            bad.append(f"{at}: '{clash(s, v)[0]}' and '{clash(s, v)[1]}' are too close to tell apart in {v}")
    return bad


def check_course(exam, BY):
    """The course map covers every pool question exactly once, and each written lesson asks exactly its own questions."""
    d = os.path.join(ROOT, "courses", exam)
    if not os.path.exists(os.path.join(d, "_course.json")):
        return []
    bad, seen, lessons = [], {}, {}
    fams = {os.path.basename(p)[:-5] for p in family_files(exam)}
    for u in load(os.path.join(d, "_course.json"))["units"]:
        own = {q for l in u["lessons"] for q in l["questions"]}
        if not u.get("check") or set(u["check"]) - own:
            bad.append(f"course unit {u['id']}: check needs at least one of the unit's own questions")
        for l in u["lessons"]:
            if l["id"] in lessons:
                bad.append(f"course: lesson id {l['id']} is used twice")
            lessons[l["id"]] = l
            if l.get("page") and l["page"] not in fams:
                bad.append(f"course {l['id']}: learning page {l['page']} does not exist")
            for q in l["questions"]:
                if q in seen:
                    bad.append(f"course: {q} is in {seen[q]} and {l['id']}")
                seen[q] = l["id"]
    bad += [f"course: {q} is not in any lesson" for q in sorted(set(BY) - set(seen))]
    bad += [f"course: {q} is not in the pool" for q in sorted(set(seen) - set(BY))]
    code = "".join(open(os.path.join(ROOT, "app", "course", n), encoding="utf-8").read() for n in course_scenes(exam))
    names = re.findall(r"^SCENES\.([a-z0-9]+)=", code, re.M)
    scenes = set(names)
    bad += [f"course: scene '{n}' is defined twice" for n in sorted(scenes) if names.count(n) > 1]
    drills, taken = practice(exam), {}
    for pid, s in drills.items():
        bad += check_solve(f"practice {pid}", s, [BY[q]["q"] for q in s["for"] if q in BY])
        for q in s["for"]:
            if q not in BY or q in taken:
                bad.append(f"practice {pid}: {q} is not in the pool, or {taken.get(q)} has it too")
            taken[q] = pid
    for p in sorted(glob.glob(os.path.join(d, "*.json"))):
        lid = os.path.basename(p)[:-5]
        if lid.startswith("_"):
            continue
        doc = load(p)
        if lid not in lessons or doc.get("id") != lid:
            bad.append(f"course {lid}: not in the map, or its id does not match the file name")
            continue
        asked = [s["q"] for s in doc["steps"] if s["t"] == "pool"]
        if sorted(asked) != sorted(lessons[lid]["questions"]):
            bad.append(f"course {lid}: asks {sorted(set(asked) ^ set(lessons[lid]['questions']))} differently from the map")
        for s in doc["steps"]:
            if s["t"] == "play" and s["scene"] not in scenes:
                bad.append(f"course {lid}: no scene '{s['scene']}'")
            if s["t"] == "ask" and not 0 <= s["c"] < len(s["a"]):
                bad.append(f"course {lid}: '{s['q'][:40]}' has no right answer")
            if s["t"] == "solve":
                bad += check_solve(f"course {lid}, {s['h']}", s)
            if s.get("more") and s["more"] not in drills:
                bad.append(f"course {lid}: no practice problem '{s['more']}'")
            if s["t"] not in ("say", "play", "ask", "pool", "work", "solve"):
                bad.append(f"course {lid}: no step type '{s['t']}'")
    return bad


def build(exam):
    html = render(exam)
    site = os.path.join(ROOT, "exams", exam, "site")
    with open(os.path.join(site, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)
    # family pages: only finished ones are published; the site index lists only those
    problems = check(exam)
    if problems:
        print("Family problems (fix before publishing):", *problems, sep="\n  ")
    out = os.path.join(site, "families")
    if os.path.isdir(out):
        shutil.rmtree(out)
    files = family_files(exam)
    os.makedirs(out)
    fams = []
    for p in files:
        fam = load(p)
        shutil.copy(p, os.path.join(out, os.path.basename(p)))
        fams.append({"id": fam["id"], "title": fam["title"], "questions": fam["questions"]})
    with open(os.path.join(out, "_index.json"), "w", encoding="utf-8") as f:
        json.dump({"exam": exam, "families": fams}, f, ensure_ascii=False, indent=1)
    # reference pages: same idea, in site/references/, not linked to any question
    rout = os.path.join(site, "references")
    if os.path.isdir(rout):
        shutil.rmtree(rout)
    refs = []
    for p in reference_files(exam):
        ref = load(p)
        os.makedirs(rout, exist_ok=True)
        if ref.get("known"):  # spell out the terms left off the page, so its search can still find them
            before = earlier_terms(exam)
            ref["known"] = [before[t] for t in ref["known"] if t in before]
        with open(os.path.join(rout, os.path.basename(p)), "w", encoding="utf-8") as f:
            json.dump(ref, f, ensure_ascii=False, indent=1)
        refs.append({"id": ref["id"], "title": ref["title"], "kind": ref["kind"], "idea": ref.get("idea", "")})
    if refs:
        with open(os.path.join(rout, "_index.json"), "w", encoding="utf-8") as f:
            json.dump({"exam": exam, "references": refs}, f, ensure_ascii=False, indent=1)
    # course: the map (with which lessons are written) and the lessons
    cout, csrc = os.path.join(site, "courses"), os.path.join(ROOT, "courses", exam)
    if os.path.isdir(cout):
        shutil.rmtree(cout)
    if os.path.exists(os.path.join(csrc, "_course.json")):
        os.makedirs(cout)
        cmap = load(os.path.join(csrc, "_course.json"))
        for l in (l for u in cmap["units"] for l in u["lessons"]):
            p = os.path.join(csrc, l["id"] + ".json")
            if os.path.exists(p):
                doc = load(p)
                doc["steps"] = [expand(x) if x["t"] == "solve" else x for x in doc["steps"]]
                with open(os.path.join(cout, l["id"] + ".json"), "w", encoding="utf-8") as f:
                    json.dump(doc, f, ensure_ascii=False, separators=(",", ":"))
                l.update(built=True, minutes=load(p)["minutes"])
        with open(os.path.join(cout, "_course.json"), "w", encoding="utf-8") as f:
            json.dump(cmap, f, ensure_ascii=False, indent=1)
        text = {q["id"]: q["q"] for q in load(os.path.join(site, "pool.json"))["qs"]}
        drills = practice(exam)  # practice with new numbers, offered after the exam questions it belongs to
        with open(os.path.join(cout, "_practice.json"), "w", encoding="utf-8") as f:
            json.dump({"by": {q: pid for pid, x in drills.items() for q in x["for"]}, "sets": {pid: expand(x, [text[q] for q in x["for"]]) for pid, x in drills.items()}},
                      f, ensure_ascii=False, separators=(",", ":"))
    print(f"Built exams/{exam}/site/index.html; {len(fams)} family page(s), {len(refs)} reference page(s) published.")
    return not problems


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in ("build", "check", "status"):
        sys.exit(__doc__)
    cmd, exam = sys.argv[1], sys.argv[2]
    if cmd == "status":
        done = {os.path.basename(p)[:-5] for p in family_files(exam)}
        fams = load(os.path.join(ROOT, "families", exam, "_index.json"))["families"]
        print(*(f"{'done' if f['id'] in done else 'todo'}  {f['category']:<12} {f['id']} ({len(f['questions'])})" for f in fams), sep="\n")
        sys.exit(f"{len(done)} of {len(fams)} built" if len(done) < len(fams) else 0)
    if cmd == "build":
        sys.exit(0 if build(exam) else 1)
    problems = check(exam)
    print("Family problems:", *problems, sep="\n  ") if problems else print("Families: no problems")
    sys.exit(1 if problems else 0)
