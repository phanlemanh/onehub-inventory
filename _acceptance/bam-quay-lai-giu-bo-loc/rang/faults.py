#!/usr/bin/env python3
"""Row BL-1, AC-9: puts one fault at a time in a copy of the tree and shows that a named case turns red with its own sentence.
The cases asked for are green on the copy first. The tree it is started in is never written to.

    python3 -I _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py [--fit] [--unit] [part of a name]

Every fault is first held against the code: one that no longer fits stops the run (exit 2). --fit stops after that check;
--unit leaves out the faults that need a browser, and says so. The browser ones need this lane's Postgres (DB_PORT).
"""
import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

L = "src/modules/listings/ui/"
VISIT, GRID, WORDS, PLACE = L + "grid-visit.tsx", L + "addressed-grid.tsx", L + "opening-filters.ts", L + "use-geo-place.ts"
PENDING = "src/modules/company-config/ui/addressed-layer-screen.tsx"
SECOND = "src/components/candidate/second-press.ts"
CALL = L + "record-parts/call-mode.tsx"
PAGE, UNIT = "tests/bam-quay-lai/page.test.tsx", "tests/bam-quay-lai/visit.test.tsx"
TYPING, LINK, ORDERS = (f"tests/bam-quay-lai/{name}.test.tsx" for name in ("typing", "draft-link", "orders"))
RECORD = "src/components/candidate/record-panel.tsx"
ADDRESS, MEMORY = "tests/don-mot-kieu/pending-address.test.ts", "tests/don-mot-kieu/call-memory.test.tsx"
BACK, CALLS, SAVE = "tests/e2e-db/bam-quay-lai.spec.ts", "tests/e2e-db/don-mot-kieu.spec.ts", "tests/e2e/nut-luu-dung-cho.spec.ts"
LOST = "Back: not what was left"
TYPED_FAST = "words typed fast in the filter"

# The write counted at once, the address on show only when the router has it.
APART = [(VISIT, "startTransition(() => setWritten({ nth, at: next, visit }));", "void startTransition;\n      setWritten({ nth, at: next, visit });")]

# name, edits (file, old, new), test file, cases, a piece of the red sentence
FAULTS = [
    ("the units waiting for a match do not read the address", [(PENDING, 'useSearchParams().get("match")', 'new URLSearchParams().get("match")')],
     ADDRESS, "the address on show", "expected null to be 'waiting'"),
    ("the same, in the browser", [(PENDING, 'useSearchParams().get("match")', 'new URLSearchParams().get("match")')],
     BACK, "pending · 1440: the filter picked, another screen", LOST),
    ("the inventory opens with the page's own copy", [(GRID, "filters={own?.filters ?? filters}", "filters={filters}"),
     (GRID, "addressFilters={own?.addressFilters ?? addressFilters}", "addressFilters={addressFilters}")], PAGE, "a status, picked since", LOST),
    ("the same, in the browser", [(GRID, "filters={own?.filters ?? filters}", "filters={filters}"),
     (GRID, "addressFilters={own?.addressFilters ?? addressFilters}", "addressFilters={addressFilters}")],
     BACK, "inventory · 1440: the filter picked", LOST),
    ("the opening leaves out the status", [(WORDS, "      ...inventoryFiltersFrom(word(QUERY_WORD.status)),\n", "")], PAGE, "a status, picked since", LOST),
    ("the opening leaves out the search", [(WORDS, "      ...search.filters,\n", "")], PAGE, "a building, picked since", LOST),
    ("the opening leaves out the place", [(WORDS, "      ...geoFiltersFor(tree, params.getAll(GEO_PARAM)),\n", "")], PAGE, "a project, picked since", LOST),
    ("the opening leaves out the columns", [(WORDS, "params.getAll(QUERY_WORD.filter)", "[]")], PAGE, "a column of words, picked since", LOST),
    ("only the page's filters open the grid anew, as before this row", [(VISIT, "  const moved = !late && at !== (isNew(now) ? written.at : now.at);",
      "  const moved = !late && at !== (isNew(now) ? written.at : now.at) && read !== now.read;")],
     UNIT, "the page's filters the same", "list does not match the address"),
    ("the address is read again at every draw", [(GRID, "opened.reopened === reopened && filters ? opened.opening : undefined",
     "opened && filters ? inventoryOpening(params, grid.rows, grid.geoTree ?? []) : undefined")], PAGE, "the lit entry pressed again", "the lit entry did not open afresh"),
    ("the first reading is kept for good", [(GRID, "opened.reopened === reopened && filters", "filters")], PAGE, "the lit entry pressed again",
     "the lit entry did not open afresh"),
    ("the window is read, not the router", [(GRID, "  const params = useSearchParams();", "  void useSearchParams;\n  const params = new URLSearchParams(window.location.search);")],
     PAGE, "the window still at the address left", LOST),
    ("«Tất cả hàng» does not tell its address", [(PLACE, "page?.wrote(url.search, true)", "void url.search")], BACK, "keeps the sort", "the sort went"),
    ("nobody is asked before the grid goes", [(VISIT, "    leaveOpenRecord(() => {", "    (void leaveOpenRecord, (go: () => void) => go())(() => {")],
     PAGE, "«Ở lại» keeps the record", "the words went without a question"),
    ("the router alone tells the address left", [(VISIT, "    const stop = onRecordAddress(moved);", "    void moved;\n    const stop = onRecordAddress(() => {});")],
     PAGE, "«Ở lại» keeps the record", "&record="),
    ("Back that closes a record draws the grid anew", [(VISIT, "...(beside && now.seen.includes(at) ? { at, nth } : {})", "...((false as boolean) && beside ? { at, nth } : {})")],
     UNIT, "Back that only closes a record", "the filter picked beside the record went"),
    ("the router draws before Back is heard, and nobody waits", [(VISIT, "    if (!beside) return ask();", "    if (!beside || at) return ask();")],
     UNIT, "the router drawing before", "the filter picked beside the record went"),
    ("the same, in the browser", [(VISIT, "    if (!beside) return ask();", "    if (!beside || at) return ask();")],
     BACK, "closes a unit", "the filter picked beside the unit went"),
    ("the filters of the page being left decide", [(VISIT, "  const late = params.has(QUERY_WORD.view) !== (read === NO_FILTERS);", "  const late = params.has(QUERY_WORD.view) !== (read === NO_FILTERS) && !read;")],
     UNIT, "Back from a saved view", LOST),
    ("the same, in the browser", [(VISIT, "  const late = params.has(QUERY_WORD.view) !== (read === NO_FILTERS);", "  const late = params.has(QUERY_WORD.view) !== (read === NO_FILTERS) && !read;")],
     BACK, "same-screen · 1440: the filter picked, a saved view", LOST),
    ("what the grid wrote is not taken in step with the router", APART, TYPING, "a key pressed while", "the box typed in was drawn anew at z"),
    ("the same, in the browser", APART, BACK, TYPED_FAST, "the box typed in was drawn anew"),
    ("the person back at the address before the write is not seen", [(VISIT, "at !== (isNew(now) ? written.at : now.at)", "at !== now.at && at !== written.at")],
     ORDERS, "first the grid writes", "filtered by A at the address of no filter"),
    ("the add button's link keeps the address as it stands", [(RECORD, "new URLSearchParams(groupedSearch(new URLSearchParams(search)))", "(void groupedSearch, new URLSearchParams(search))")],
     LINK, "the same on the server", "the server and the page link apart"),
    ("the filters of a failed read are kept", [(VISIT, " && !(now.unread && !readFailed)", "")], PAGE, "the first that works", "place filter lost after the failed read"),
    ("Ngoài-4: the screen is not drawn anew", [(VISIT, "<Fragment key={visit}>", "<Fragment key={visit * 0}>")], MEMORY, "looks a unit up", "the screen was not drawn again"),
    ("Ngoài-4: one thing a person does is left out", [(MEMORY, '  "goes to Today": { places: GRID, steps: () => [{ place: "Today" }] },\n', "")], MEMORY,
     "every place and everything", "to have a length of 16"),
    # The far-off price is asked about and its press is counted: with both out of the way the second press saves for good.
    ("Ngoài-3: a double press saves the call", [(SECOND, "    const uncovered = isSecond && last!.layer !== null && isGone(last!.layer);", "    const uncovered = (false as boolean) && isSecond;"),
     (SAVE, "          expect(await pressed(), `«Lưu» pressed: on ${on}, ${gap} ms apart`).toBe(0);\n", ""),
     (CALL, "      priceAsksAgain(listPrice, built.price)\n", "      ((false as boolean) && priceAsksAgain(listPrice, built.price))\n")],
     SAVE, "chế độ gọi, 1440.*không bấm «Lưu»", "saved: on"),
    ("Ngoài-5: the watch looks at another door", [(CALLS, 'path.startsWith("/api/v1/")', 'path.startsWith("/api/v2/")')], CALLS, "call · control: ", "toEqual"),
]
BROWSER = (BACK, CALLS, SAVE)


def broken(edits: list) -> dict[str, tuple[str, str]]:
    """Each file of a fault, as it is and with the fault in it. ValueError where the code no longer fits."""
    texts: dict[str, tuple[str, str]] = {}
    for file, old, new in edits:
        if file not in texts:
            with open(file, encoding="utf-8") as f:
                texts[file] = (text := f.read(), text)
        was, now = texts[file]
        if old not in now or old == new:
            raise ValueError(f"{file}: {old.strip()[:80]}")
        texts[file] = (was, now.replace(old, new))
    return texts


def write(folder: str, texts: dict[str, str]) -> None:
    for file, text in texts.items():
        with open(os.path.join(folder, file), "w", encoding="utf-8") as f:
            f.write(text)


def run(folder: str, test: str, cases: str) -> tuple[int, str]:
    env = dict(os.environ, NO_COLOR="1")
    if test in BROWSER:
        config = [] if test == SAVE else ["-c", "playwright.db.config.ts"]
        args = ["npx", "playwright", "test", *config, "--project=1440", "--reporter=list", test, "--grep", cases]
        args += ["--repeat-each=2"] if cases == TYPED_FAST else []
    else:
        args = ["npx", "vitest", "run", "--maxWorkers=1", "--coverage.enabled=false", test] + (["-t", cases] if cases else [])
    if test not in (BACK, CALLS):
        env["DATABASE_URL"] = ""
    done = subprocess.run(args, capture_output=True, text=True, env=env, cwd=folder)
    out = done.stdout + done.stderr
    # A name nobody has runs nothing, and vitest still ends well.
    ran = re.search(r"(\d+) passed|(\d+) failed", out)
    return (done.returncode if ran else 99), out


def copy_of_tree() -> str:
    """A copy with what git knows and the files not added yet; the packages are cloned, so a server finds them inside."""
    folder = tempfile.mkdtemp(prefix="bl1-faults-")
    names = subprocess.run(["git", "ls-files", "-co", "--exclude-standard", "-z"], capture_output=True, check=True).stdout
    subprocess.run(["rsync", "-a", "--from0", "--files-from=-", "--ignore-missing-args" if sys.platform != "darwin" else "-q", ".", folder],
                   input=names, check=True)
    subprocess.run(["cp", "-cR" if sys.platform == "darwin" else "-R", os.path.realpath("node_modules"), f"{folder}/node_modules"], check=True)
    shutil.rmtree(f"{folder}/node_modules/.cache", ignore_errors=True)
    # The browser suites ask git what changed under _acceptance.
    subprocess.run(["git", "init", "-q", folder], check=True)
    subprocess.run(["git", "-C", folder, "add", "_acceptance"], check=True)
    return folder


def in_a_copy(faults: list) -> int:
    """Puts each fault in one copy of the tree, one after another; how many of them no case caught."""
    if not faults:
        return 0
    missed, green = 0, {}
    folder = copy_of_tree()
    try:
        for name, edits, test, cases, said in faults:
            # A unit test file is quick: all of it is green first, once.
            before = (test, cases if test in BROWSER else "")
            if before not in green:
                green[before] = run(folder, *before)[0] == 0
            texts = broken(edits)
            try:
                write(folder, {file: now for file, (_, now) in texts.items()})
                code, out = run(folder, test, cases)
            finally:
                write(folder, {file: was for file, (was, _) in texts.items()})
            errors = [e.strip() for e in re.findall(r"^\s*(?:\w*Error): .*$", out, re.M)]
            pinned = [e for e in errors if said in e]
            good = green[before] and code not in (0, 99) and bool(pinned)
            missed += not good
            why = "" if green[before] else " | not green before the fault"
            print(f"{'RED ' if good else 'MISS'} | {name} | {(pinned or errors or ['no red case'])[0][:160]}{why}", flush=True)
    finally:
        shutil.rmtree(folder, ignore_errors=True)
    return missed


def main() -> int:
    flags = {a for a in sys.argv[1:] if a.startswith("--")}
    wanted = next((a for a in sys.argv[1:] if not a.startswith("--")), "")
    faults = [f for f in FAULTS if wanted in f[0] and not ("--unit" in flags and f[2] in BROWSER)]
    wrong = [] if faults else [f"NOFIT | no fault is named «{wanted}»"]
    for name, edits, test, *_ in faults:
        try:
            broken(edits)
        except (OSError, ValueError) as e:
            wrong.append(f"NOFIT | {name} | {e}")
        if not os.path.isfile(test):
            wrong.append(f"NOFIT | {name} | {test}")
    print("\n".join(wrong) if wrong else f"FIT  | {len(faults)} of {len(FAULTS)} faults fit the code", flush=True)
    if wrong or "--fit" in flags:
        return 2 if wrong else 0
    # The unit faults go three at a time, each lane in a copy of its own; the browser ones one after another.
    unit = [f for f in faults if f[2] not in BROWSER]
    lanes = [lane for lane in (unit[0::3], unit[1::3], unit[2::3]) if lane]
    with ThreadPoolExecutor(3) as pool:
        missed = sum(pool.map(in_a_copy, lanes))
    missed += in_a_copy([f for f in faults if f[2] in BROWSER])
    print(f"{len(faults) - missed} of {len(faults)} faults turn their case red", flush=True)
    return 1 if missed else 0


if __name__ == "__main__":
    sys.exit(main())
