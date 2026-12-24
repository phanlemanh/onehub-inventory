#!/usr/bin/env python3
"""The red side of the record them-can-theo-vi-tri: breaks the product on purpose, runs the case that must see it, and
looks for the sentence evals.yaml pins. A case is red only when the run fails AND its output carries the sentence.

  pha-do.py <folder> [<case>...]   run the breaks and write <folder>/<case>.txt and .log. Only in a clean spare
                                   worktree: it edits files and puts them back. DB_LANE and DB_PORT as chay.sh.
  pha-do.py --xet                  every pinned sentence has a break, its text is still in the tree once, and its proof
                                   in evidence/pha/ is red for it and was made on the code measured now. Changes nothing.

Exit 0 green, 1 red, 2 cannot run.
"""
import hashlib
import os
import pathlib
import re
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
PROOFS = HERE.parent / "evidence" / "pha"
RANG = "_acceptance/them-can-theo-vi-tri/rang"
UI = "src/modules/listings/ui"
PARTS = f"{UI}/record-parts"
READ = "src/modules/listings/unit-place-read.ts"
ADD = "src/modules/listings/add-listing.ts"
SEARCH = f"{PARTS}/draft-search.ts"
RULES = f"{PARTS}/draft-rules.ts"
ASKED = f"{PARTS}/draft-asked.ts"
OLD_UNIT = "tests/them-can-mo-hinh.test.ts"


def e2e(title: str) -> list[str]:
    return ["npx", "playwright", "test", "-c", "playwright.db.config.ts", "tests/e2e-db/them-can-theo-vi-tri.spec.ts",
            "-g", title, "--project=1440", "--reporter=list"]


def db(title: str) -> list[str]:
    return ["npx", "vitest", "run", "--config", "vitest.db.config.ts", "--coverage.enabled=false",
            "tests/db/them-can-theo-vi-tri.db.test.ts", "-t", title]


def unit(file: str, title: str) -> list[str]:
    return ["npx", "vitest", "run", "--coverage.enabled=false", f"tests/{file}", "-t", title]


# case: (what is broken, [(file, text, text instead)], command, the pinned sentence)
CASES = {
    "E1-bo-moi-tu": (
        "a unit is found by its tower alone, whatever else was typed",
        [(READ, "({ buildingKey, words: missing(t.all) })", "({ buildingKey, words: [] as string[] })")],
        db("AC-1 · search by words"), "units found differ"),
    "E2-chon-san": (
        "the list marks its first row by itself",
        [(f"{PARTS}/draft-unit-code.tsx", '        mode="none"\n', '        mode="none"\n        autoHighlight="always"\n')],
        e2e("AC-1 · find a unit by its project and tower"), "a row is chosen before the person chose"),
    "E3-bo-liet-du-an": (
        "a code that needs its project does not list its units",
        [("src/modules/listings/unit-search.ts", "return lowRise?.length ? {", "return lowRise?.length && !c ? {")],
        db("AC-2 · a full code answers as before"), "low-rise code says nothing"),
    "E4-dao-nhan": (
        "the two labels of a place change sides",
        [("src/modules/listings/unit-place.ts", '"InCatalog" : "PendingUnit"', '"PendingUnit" : "InCatalog"')],
        unit("them-can-theo-vi-tri.test.tsx", "AC-2 · AC-3 · the place line"), "wrong place badge"),
    "E5-giu-can-cu": (
        "another project keeps the tower and the number of the one before",
        [(RULES, '  return atPlace(next, { code: "", buildingText: "", unitText: "" });', "  return next;")],
        e2e("AC-4 · point at the place step by step"), "the old unit is still chosen"),
    "E6-bo-tra-vi-tri": (
        "the add door makes the unit without looking its place up, before it is written or as it takes its project",
        [(ADD, "  const there = await unitsAtPlace(c, project, placeOf(unit));\n", "  const there = (await unitsAtPlace(c, project, placeOf(unit))).slice(0, 0);\n"),
         (ADD, "await unitsAtPlace(c, project, placeOfPending(own));", "(await unitsAtPlace(c, project, placeOfPending(own))).slice(0, 0);")],
        db("AC-5 · a unit made from its place"), "a waiting twin of a catalog unit"),
    "E6-ma-du-an-khac": (
        "a new unit of a project asks the whole catalog for its code, as one typed without a project does",
        [(ADD, "  const made = await newPending(c, unit);\n", "  const made = await pendingOf(c, unit);\n")],
        db("AC-5 · a unit made from its place"), "a code of another project refuses the place"),
    "E7-bo-ten": (
        "the draft does not say who keeps an open unit",
        [(f"{PARTS}/draft-unit.tsx", '  return [said, keeperSentence(draft.heldBy)].filter(Boolean).join(" ");', "  return said;")],
        e2e("AC-6 · AC-7 · locked place and who keeps it"), "nobody is named"),
    "E8-nhan-cu": (
        "the search input's hint says the old word",
        [(f"{UI}/place-copy.ts", "`Mã, ${project()} hoặc ${building()}`", "`Mã căn, ${project()} hoặc ${building()}`")],
        unit("them-can-theo-vi-tri-man.test.tsx", "AC-8 · the word is Căn"), "the old word is back"),
    "E9-bo-loc-san": (
        "the waiting units of every company are read",
        [("db/migrations/062_can_cho_hoi_quyen_mot_lan.sql", "  using ((select app.allowed('readCompanyLayer')) = 'company');",
          "  using ((select app.allowed('readCompanyLayer')) = 'company');\n"
          "alter policy company_pending_units_read on company_pending_units using (true);")],
        db("AC-9 · who may search, and what never comes"), "another company is seen"),
    "E10-sua-bai-cu": (
        "a line of an older test outside the table is changed",
        [("tests/db/them-can.db.test.ts", "  expect(picked.length).toBe(5);\n", "  expect(picked.length).toBe(6);\n")],
        ["bash", "-c", f"python3 {RANG}/bai-cu.py doi \"$(sed -n 's/^BASE=//p' {RANG}/chay.sh)\""], "an old case changed"),
    "E10-bot-bai": (
        "an older case is left out of the run",
        [(OLD_UNIT, '  it("a pending unit is added through', '  it.skip("a pending unit is added through')],
        ["bash", f"{RANG}/chay.sh", "bai-cu-don-vi"], "fewer old cases ran"),
    "E10-hop-gan-thoi-cho": (
        "the move stops at a waiting unit with the code, which it may not show, and never hears the words",
        [(SEARCH, "exactUnits(result, byPlace).length", "exactUnits(result, true).length")],
        ["npx", "vitest", "run", "--coverage.enabled=false", f"{PARTS}/draft-search.test.tsx"],
        "the move asks to try again for ever"),
    "E10-bai-doi-khong-dem": (
        "an older test this row changed is not among those that run",
        [(f"{RANG}/bai-cu.txt", "unit\t77\ttests/vong-doi-thao-tac.test.ts\n", "")],
        ["bash", "-c", f"python3 {RANG}/bai-cu.py doi \"$(sed -n 's/^BASE=//p' {RANG}/chay.sh)\""],
        "a changed older test is not counted"),
    "E11-nhan-tra-loi-muon": (
        "an answer to the text before is taken",
        [(ASKED, "{ signal });", "{});"), (ASKED, "        if (controller.signal.aborted) return;\n", ""),
         (ASKED, "same(answered, now)\n", "answered\n")],
        e2e("AC-10 · keyboard, axe and widths"), "an old answer won"),
    "E15-toa-du-an-khac": (
        "the towers of every project are given",
        [(READ, "await readPlaceBuildings(c, ref.subdivisionKey)", "await readPlaceBuildings(c)")],
        db("AC-4 · the steps of a place"), "a tower of another project"),
    "E16-bo-chan-tin-mo": (
        "the add door does not ask whether the unit has an open listing, nor does the table",
        [(ADD, "  if (open) {\n    const keepers", "  if (open && !ref) {\n    const keepers"),
         ("db/migrations/013_bang_can_chao.sql", "create unique index listing_units_one_open", "create index listing_units_one_open")],
        db("AC-7 · an open unit is refused"), "a second open listing"),
    "E16-can-cho-dang-chao": (
        "a waiting unit of the project is taken before the one with the typed code, on offer at the same place, is asked",
        [(ADD, "  if (!one) return null;\n  const waiting", "  if (!one) return null;\n  if (\"pendingUnitId\" in one) return onPending(c, one.pendingUnitId, project);\n  const waiting")],
        db("AC-7 · an open unit is refused"), "a second open listing"),
    "E16-can-cho-chua-noi-cho": (
        "a waiting unit with the typed code that is on offer is asked only when it says this very place",
        [(ADD, "(await meantByCode(c, waiting, unit, project)) &&", "samePlace(placeOfPending({ rawCode: waiting.raw_code, buildingText: waiting.building_text, unitText: waiting.unit_text }), placeOf(unit)) &&")],
        db("AC-7 · an open unit is refused"), "a second open listing"),
    "E17-chon-san-thap-tang": (
        "the first unit of a low-rise code without its project is chosen",
        [(f"{PARTS}/draft-suggest.ts", "  if (result.code !== typed.trim() || result.lowRise?.length) return null;\n",
          "  if (result.code !== typed.trim()) return null;\n  if (result.lowRise?.length) return result.lowRise[0]!;\n")],
        e2e("AC-2 · codes on the real door"), "chosen without being asked"),
    "E18-bo-kiem-du-an": (
        "the draft saves a new unit without its project",
        [(RULES, "  if (projectOf(s) === null)\n    return [", "  if (projectOf(s) === null && !s)\n    return [")],
        e2e("AC-5 · make a unit from its place"), "saved without a project"),
    "E19-bo-cong-quyen": (
        "the add row is there for every role",
        [(f"{UI}/inventory-grid.tsx", 'addRow && permitted("createListing")', "addRow")],
        e2e("AC-9 · who has the way in"), "a way in for a role without the right"),
    "E19-mo-thang-ban-nhap": (
        "the draft's own address opens for every role",
        [("src/app/(app)/inventory/page.tsx", "...(adds ? { draft: DRAFT_WORDS } : {}),", "draft: DRAFT_WORDS,")],
        e2e("AC-9 · who has the way in"), "a way in for a role without the right"),
}


def pinned() -> list[tuple[str, str]]:
    """(eval, sentence) for every red sentence of evals.yaml: the quoted text after «Chiều đỏ», and E10's own."""
    out, at = [], None
    for line in (HERE.parent / "evals.yaml").read_text(encoding="utf-8").splitlines():
        if m := re.match(r"\s*- id: (E\d+)\s*$", line):
            at = m.group(1)
        if (m := re.match(r"\s*expected: \"(.*)\"\s*$", line)) and at and "Chiều đỏ" in m.group(1):
            out += [(at, s) for s in re.findall(r"'([^']+)'", m.group(1))]
    return out


def measured(name: str) -> str:
    """One digest of what the break was tried on: the code of the row (the module `listings`, its tests left out), every
    file the case breaks or runs, with the helpers beside a browser test, and the case itself. A proof made on anything
    else says nothing of the code measured now."""
    _, edits, cmd, sentence = CASES[name]
    files = {file for file, _, _ in edits} | {word for word in cmd if (ROOT / word).is_file()}
    if name.startswith("E10-") and not any(f.startswith(PARTS) for f in files):
        files |= {f"{RANG}/bai-cu.py", f"{RANG}/bai-cu.txt"}
    else:
        files |= {str(p.relative_to(ROOT)) for p in (ROOT / "src/modules/listings").rglob("*.ts*")
                  if ".test." not in p.name}
    if any(f.startswith("tests/e2e-db/") for f in files):
        files |= {str(p.relative_to(ROOT)) for p in (ROOT / "tests/e2e-db").glob("them-can*.ts")
                  if not p.name.endswith(".spec.ts")}
        files |= {str(p.relative_to(ROOT)) for p in (ROOT / "src/app/(app)/inventory").glob("*.ts*")}
    digest = hashlib.sha256(repr((edits, cmd, sentence)).encode())
    for file in sorted(files):
        digest.update(f"\0{file}\0".encode() + (ROOT / file).read_bytes())
    return digest.hexdigest()


def fields_of(proof: pathlib.Path) -> dict[str, str]:
    if not proof.exists():
        return {}
    return dict(line.split(": ", 1) for line in proof.read_text(encoding="utf-8").splitlines() if ": " in line)


def check() -> int:
    red, said = [], set()
    for name, (_, edits, _, sentence) in CASES.items():
        for file, old, _ in edits:
            if (n := (ROOT / file).read_text(encoding="utf-8").count(old)) != 1:
                red.append(f"break {name} no longer applies: its text is in {file} {n} times")
        proof = fields_of(PROOFS / f"{name}.txt")
        if proof.get("result") != "red as pinned" or proof.get("pinned") != sentence:
            red.append(f"break {name} has no red proof in evidence/pha/")
        elif proof.get("measured") != measured(name):
            red.append(f"break {name} was proven on other code than the one measured now: run it again")
        else:
            said.add((name.split("-", 1)[0], sentence))
    sentences = pinned()
    if not sentences:
        print("pha-do: evals.yaml pins no sentence", file=sys.stderr)
        return 2
    red += [f"no break of {ev} says «{s}»" for ev, s in sentences if (ev, s) not in said]
    print("\n".join(red) if red else f"pha-do: {len(sentences)} pinned sentences, each said by a break of its eval")
    return 1 if red else 0


def run(name: str, out: pathlib.Path) -> bool:
    what, edits, cmd, sentence = CASES[name]
    on = measured(name)
    before = {f: (ROOT / f).read_text(encoding="utf-8") for f, _, _ in edits}
    try:
        for f, old, new in edits:
            text = (ROOT / f).read_text(encoding="utf-8")
            if text.count(old) != 1:
                print(f"{name}: the text to break is there {text.count(old)} times in {f}", file=sys.stderr)
                return False
            (ROOT / f).write_text(text.replace(old, new), encoding="utf-8")
        done = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT,
                              env={"DB_LANE": "i", "DB_PORT": "5591", **os.environ, "DATABASE_URL": ""})
    finally:
        for f, text in before.items():
            (ROOT / f).write_text(text, encoding="utf-8")
    said = re.sub(r"\x1b\[[0-9;]*m", "", done.stdout + done.stderr)
    # A sentence quoted in the code excerpt of a failure is not the failure: drop those lines.
    said = re.sub(r"(?m)^\s*>?\s*\d+ ?\|.*\n?", "", said)
    line = next((row.strip() for row in said.splitlines() if sentence in row), None)
    red = done.returncode != 0 and line is not None
    lines = [f"case: {name}", f"broken: {what}", f"files: {', '.join(before)}", f"measured: {on}", f"command: {' '.join(cmd)}",
             f"exit: {done.returncode}", f"pinned: {sentence}", f"said: {line or 'the sentence is not in the output'}",
             f"result: {'red as pinned' if red else 'NOT PROVEN'}"]
    (out / f"{name}.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    (out / f"{name}.log").write_text(said, encoding="utf-8")
    print("\n".join([lines[0], *lines[-2:], ""]), flush=True)
    return red


def main(args: list[str]) -> int:
    if args == ["--xet"]:
        return check()
    if not args or args[0].startswith("-"):
        print(__doc__, file=sys.stderr)
        return 2
    dirty = subprocess.run(["git", "status", "--porcelain", "--untracked-files=no"], capture_output=True, text=True,
                           cwd=ROOT).stdout
    if dirty:
        print("pha-do: the worktree has changes; use a clean spare one", file=sys.stderr)
        return 2
    out = pathlib.Path(args[0]).resolve()
    out.mkdir(parents=True, exist_ok=True)
    return 0 if all([run(name, out) for name in args[1:] or CASES]) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
