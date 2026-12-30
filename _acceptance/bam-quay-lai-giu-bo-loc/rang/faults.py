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
ROW, KEEPS = L + "add-row.tsx", L + "add-row-memory.ts"
LOST_CALL = L + "record-parts/call-lost.ts"
PAGE, UNIT = "tests/bam-quay-lai/page.test.tsx", "tests/bam-quay-lai/visit.test.tsx"
TYPING, PACE, LINK, ORDERS, HISTORY, WALKS = (f"tests/bam-quay-lai/{name}.test.tsx" for name in ("typing", "pace", "draft-link", "orders", "history", "long-walks"))
RECORD = "src/components/candidate/record-panel.tsx"
PROXY, HELD = "src/proxy.ts", "src/modules/listings/inventory-address.ts"
HELD_CASES, DRAW = "tests/bam-quay-lai/held.test.ts", "tests/bam-quay-lai/first-draw.test.tsx"
ADDRESS, MEMORY = "tests/don-mot-kieu/pending-address.test.ts", "tests/don-mot-kieu/call-memory.test.tsx"
WALKED = "_acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh"
BACK, CALLS, SAVE = "tests/e2e-db/bam-quay-lai.spec.ts", "tests/e2e-db/don-mot-kieu.spec.ts", "tests/e2e/nut-luu-dung-cho.spec.ts"
LOST = "Back: not what was left"
TYPED_FAST = "words typed fast in the filter"

WRITER = L + "use-filter-address.ts"
BESIDE_ALL, BESIDE_READ = "beside an open unit, «Tất cả hàng»", "beside an open unit, the page read again"
OWN_LINE = "  const own = filters ? opened.opening : undefined;\n"

# The write counted at once, the address on show only when the router has it.
APART = [(VISIT, "startTransition(() => setWritten({ nth, at: next, visit }));", "void startTransition;\n      setWritten({ nth, at: next, visit });")]

OWN = [(VISIT, "if (!stretch.current || stretchHere()", "if ((true as boolean) || !stretch.current || stretchHere()")]
KEPT = [(VISIT, "    replaceSearch(kept, state());\n    come();\n    if (!isAway) wrote(kept);\n", "    void kept;\n    void isAway;\n")]
MADE = [(VISIT, "(known ? stretchIn(seen!.state) : null) ??", "(void known, was?.name) ??")]

# How the grid hears of a step: after the router, or before the question of the frame.
HEARS = 'hearMovesFirst("address", () => {\n      told = true;'
LATE = [(VISIT, HEARS, '((_: string, hears: () => boolean) => {\n      window.addEventListener("popstate", hears);\n      return () => window.removeEventListener("popstate", hears);\n    })("address", () => {\n      told = true;')]
FIRST = [(VISIT, HEARS, HEARS.replace("address", "step"))]

ASKS = [(VISIT, "if (document.querySelector(STILL_ASKS)) {", "if ((false as boolean) && document.querySelector(STILL_ASKS)) {")]
FORGOT = [(VISIT, "(read === now.read && !now.unread ? 1 : 0)", "0")]

# name, edits (file, old, new), test file, cases, a piece of the red sentence; a number at the end: so many cases are asked
# for, and every one of them turns red with that piece and nothing else
FAULTS = [
    ("a header from outside is let through", [(PROXY, "  headers.delete(HELD_HEADER);\n", "")],
     HELD_CASES, "is dropped at", "the header from outside was read"),
    ("a filter picked in place is another page to Next", [(HELD, "  QUERY_WORD.status,\n", "")],
     HELD_CASES, "is one page to Next", "to deeply equal Set{ '' }"),
    ("the first draw takes the address of the router", [(GRID, 'typeof window === "undefined"', "(false as boolean)")],
     DRAW, "status=Hold", "the first draw shows every unit"),
    ("the units waiting for a match do not read the address", [(PENDING, 'useSearchParams().get("match")', 'new URLSearchParams().get("match")')],
     ADDRESS, "the address on show", "expected null to be 'waiting'"),
    ("the same, in the browser", [(PENDING, 'useSearchParams().get("match")', 'new URLSearchParams().get("match")')],
     BACK, "pending · 1440: the filter picked, another screen", LOST),
    ("the inventory opens with the page's own copy", [(GRID, "filters={own?.filters ?? filters}", "filters={filters}"),
     (GRID, "addressFilters={own?.addressFilters ?? addressFilters}", "addressFilters={addressFilters}")], PAGE, "a status, picked since", LOST),
    ("the same, in the browser", [(GRID, "filters={own?.filters ?? filters}", "filters={filters}"),
     (GRID, "addressFilters={own?.addressFilters ?? addressFilters}", "addressFilters={addressFilters}")],
     BACK, "inventory · 1440: the filter picked", LOST),
    ("the same, in the walks by chance on the built product", [(GRID, "filters={own?.filters ?? filters}", "filters={filters}"),
     (GRID, "addressFilters={own?.addressFilters ?? addressFilters}", "addressFilters={addressFilters}")],
     WALKED, "walks · 1440: ", "walks wrong, such as"),
    ("the opening leaves out the status", [(WORDS, "      ...inventoryFiltersFrom(word(QUERY_WORD.status)),\n", "")], PAGE, "a status, picked since", LOST),
    ("the opening leaves out the search", [(WORDS, "      ...search.filters,\n", "")], PAGE, "a building, picked since", LOST),
    ("the opening leaves out the place", [(WORDS, "      ...geoFiltersFor(tree, params.getAll(GEO_PARAM)),\n", "")], PAGE, "a project, picked since", LOST),
    ("the opening leaves out the columns", [(WORDS, "params.getAll(QUERY_WORD.filter)", "[]")], PAGE, "a column of words, picked since", LOST),
    ("only the page's filters open the grid anew, as before this row", [(VISIT, "  const moved = !late && at !== (isNew(now) ? written.at : now.at);",
      "  const moved = !late && at !== (isNew(now) ? written.at : now.at) && read !== now.read;")],
     UNIT, "the page's filters the same", "list does not match the address"),
    ("the address is read again at every draw", [(GRID, "const own = filters ? opened.opening : undefined;", "const own = filters && opened ? inventoryOpening(asked, grid.rows, grid.geoTree ?? []) : undefined;")],
     PAGE, "a building searched for", "the step the person was on lost its filter"),
    ("the lit entry opens what the page gave", [(GRID, "opening: kept ?? openingAt(lit)", "opening: openingAt(new URLSearchParams(address))")],
     PAGE, "pressed where nothing was picked", "the step the person was on lost its filter"),
    ("the lit entry writes before its link has come", [(GRID, "opening: kept ?? openingAt(lit)", "opening: openingAt(lit)")],
     PAGE, "pressed where nothing was picked", "the step the person was on lost its filter"),
    ("only the page tells that nothing was picked", [(GRID, ": [opened.opening, read]", ": [read]")],
     PAGE, "pressed where nothing was picked", "the step the person was on lost its filter"),
    ("only what the grid opened with tells that nothing was picked", [(GRID, ": [opened.opening, read]", ": [opened.opening]")],
     PAGE, "the page read again in between", "the step the person was on lost its filter"),
    ("the lit entry keeps a status beside a word typed", [(GRID, "[opened.opening, read].filter(whole)", "[opened.opening, read]")],
     PAGE, "a word typed in a column beside a status", "the lit entry left the status on"),
    ("the same, in the browser", [(GRID, "[opened.opening, read].filter(whole)", "[opened.opening, read]")],
     BACK, "a word typed beside a status, Back, «Tất cả hàng» leaves both", "left a filter on"),
    ("a lit place waits for a link that brings nothing", [(GRID, "placeLinkStays(asked) ? [read]", "placeLinkStays(asked) && (false as boolean) ? [read]")],
     PAGE, "a status picked in it before", "the lit entry did not open afresh"),
    ("the same, in the browser", [(GRID, "placeLinkStays(asked) ? [read]", "placeLinkStays(asked) && (false as boolean) ? [read]")],
     BACK, "the lit entry of the second column pressed again after Back", "the lit entry did not open afresh"),
    ("a lit place forgets what the page was read for", [(GRID, "placeLinkStays(asked) ? [read]", "placeLinkStays(asked) ? []")],
     PAGE, "the page read for it: the status stays", "the step lost its filter"),
    ("the lit entry opened at once leaves no step", [(GRID, "step: steps ? entryAddress(lit) : null", "step: steps ? null : null")],
     PAGE, "then Back once more", "Back once more: not what was left"),
    ("the same, in the browser", [(GRID, "step: steps ? entryAddress(lit) : null", "step: steps ? null : null")],
     BACK, "the lit entry of the second column pressed again after Back", "Back once more: not what was left"),
    ("the same, a type tab", [(GRID, "step: steps ? entryAddress(lit) : null", "step: steps ? null : null")],
     BACK, "a type tab on, Back, the lit entry", "Back once more: not what was left"),
    ("a step where the link brought none", [(GRID, "![read, openingAt(lit)].some(onShow)", "!onShow(openingAt(lit))")],
     PAGE, "then Back once more", "a step the link did not bring"),
    ("a step to the very list on show", [(GRID, "![read, openingAt(lit)].some(onShow)", "!onShow(read)")],
     PAGE, "a project picked in place, then pressed again", "a step to the same list"),
    ("a status picked in place and left by the lit entry makes a step", [(GRID, "const steps = !kept && onShow(opened.opening) && ![read, openingAt(lit)].some(onShow);", "const steps = !kept;")],
     BACK, "keeps the sort", "a step of Back more"),
    ("the place the grid added is taken for a pick", [(GRID, "searched.delete(GEO_PARAM)", "void searched")],
     PAGE, "a building searched for", "the step the person was on lost its filter"),
    ("the first reading is kept for good", [(GRID, "if (opened.reopened !== reopened) {", "if ((false as boolean) && opened.reopened !== reopened) {")], PAGE,
     "a status left", "the lit entry opened a filter left before"),
    ("the lit entry leaves its place", [(GRID, "asked.getAll(GEO_PARAM)", "asked.getAll(GEO_PARAM).slice(0, 0)")], PAGE,
     "a place or a status changed in place", "not the list of the entry"),
    ("a unit asked for is one page to Next too", [(HELD, "  if (search.has(QUERY_WORD.unit)) return null;\n", "")],
     HELD_CASES, "goes to Next as it is", "to match object"),
    ("a unit that is gone is told of at every address", [(GRID, "gone ? staleLinkNote : undefined", "staleLinkNote")],
     PAGE, "at an address with no unit", "told of a unit the address does not name"),
    ("a unit that goes while its record is open is not told of", [(GRID, "const gone = !going && unit !== null && !grid.rows.some((row) => row.id === unit);", "const [gone] = useState(!going && unit !== null && !grid.rows.some((row) => row.id === unit));")],
     PAGE, "while its record is open", "the unit went and nobody says so"),
    ("the grid that goes says it too", [(GRID, "const gone = !going && unit", "void going;\n  const gone = unit")],
     PAGE, "the same where the page is not read again", "come to again and told more than once"),
    ("a project picked is taken for one the grid added", [(GRID, "if (SEARCHED.some((word) => asked.has(word))) searched.delete", "void SEARCHED;\n    searched.delete")],
     PAGE, "a project picked from", "the project went"),
    ("the window is read, not the router", [(GRID, "  const shown = useSearchParams();", "  void useSearchParams;\n  const shown = new URLSearchParams(globalThis.window?.location.search);")],
     PAGE, "the window still at the address left", LOST),
    ("«Tất cả hàng» does not tell its address", [(PLACE, "page?.wrote(url.search)", "void url.search")], BACK, "keeps the sort", "the sort went"),
    ("only the entry's own address ends the waiting for it", [
        (PLACE, "if (here() !== url.pathname + url.search) leaving.current = here();", "leaving.current = url.pathname + url.search;"),
        (PLACE, "if (leaving.current !== here()) leaving.current = null;", "if (leaving.current === here()) leaving.current = null;")],
     PAGE, "a project left by", "the address does not tell the status"),
    ("nobody is asked before the grid goes", [(VISIT, "leaveOpenRecord(go);", "(void leaveOpenRecord, go());")],
     PAGE, "«Ở lại» keeps the record", "the words went without a question"),
    ("the router alone tells the address left", [(VISIT, "if (name === null || name === stretch.current?.name) come();", "void name;")],
     PAGE, "«Ở lại» keeps the record", "&record="),
    ("no step is known for this visit's own", OWN, UNIT, "Back that only closes a record", "the filter picked beside the record went"),
    ("the same, in the browser", OWN, BACK, "closes a unit", "the filter picked beside the unit went"),
    ("the step come back to keeps its old filter", KEPT, HISTORY, "Back that closes a unit", "the address and the list apart"),
    ("the same, in the browser", KEPT, BACK, "closes a unit", "the filter picked beside the unit went"),
    ("the entry of the screen is not followed after a unit closed with Back", [(VISIT, "  const moved = !late && at !== (isNew(now) ? written.at : now.at);", "  const moved = at !== PLAIN && (!late && at !== (isNew(now) ? written.at : now.at));")],
     BACK, "the unit closed with Back, then the entry", "list does not match the address"),
    ("a step the entry made is taken for the record's", MADE, HISTORY, "first: opens a unit", "walks wrong"),
    ("the same, in the browser", MADE, BACK, "a unit open, the entry, a filter, Back", "list does not match the address"),
    ("a list that goes takes the step come to", [(VISIT, "if (name === null || name === stretch.current?.name) come();", "void name;\n      come();")],
     HISTORY, "moves while the list goes", "the address left is lost"),
    ("the name a step has is not taken", [(VISIT, "if (here !== null) return { visit, name: here };", "void here;")],
     HISTORY, "the steps of the tab", "after «goes Back»"),
    ("the router hears of Back before the page", LATE,
     HISTORY, "heard before the router draws", "after «goes Back»: «filter=Unit"),
    ("Back to another screen writes on its step", [(VISIT, "if (window.location.pathname !== path.current) return;", "void path;")],
     UNIT, "Back to another screen", "the step of another screen was named"),
    ("the grid hears of a step the frame takes the person back from", FIRST, WALKS, "a newer browser", "walks wrong"),
    ("the grid notes a step the person is not at", [(VISIT, "if (isTakenBack()) return;", "void isTakenBack;")], HISTORY, "drawn while the frame", "the step the person is not at was named"),
    ("a filter picked on the way back is written over the step come to", [(L + "use-filter-address.ts", "owed.current = isTakenBack() || page?.own() === false;", "void isTakenBack;")],
     PAGE, "while the frame takes the person back", "written over the step come to"),
    ("the grid forgets it is not at the person's step as the record panel goes", [(VISIT, "away || isAwayFromPage();", "isAwayFromPage();")],
     PAGE, "drawn once more on the way", "the step the person is not at was named"),
    ("a step the frame keeps is told to nobody", [(VISIT, "if (!wasAway || told ||", "if (wasAway || told ||")],
     HISTORY, "with the same unit open and another list", "after «"),
    ("the grid asks again about a step the frame let go", [(VISIT, "freed.current === spotHere()", "(freed.current, false as boolean)")],
     HISTORY, "on the way back: the person goes", "expected '«is asked at Back, and goes Back"),
    ("the grid takes the send panel for no place of its own", [(VISIT, '"them", "gui"]', '"them"]')],
     "tests/bam-quay-lai/open-in.test.ts", "exactly where it is", "the grid and the record frame differ"),
    ("a filter owed is dropped at the first step that is not theirs", [(L + "use-filter-address.ts", "if (owed.current) write();", "if (owed.current && page?.own() !== false) write();\n          owed.current = false;")],
     PAGE, "told of another step before the one back", "the status picked is not in the address"),
    ("the list drawn once more names a step of another screen", [(VISIT, "    if (window.location.pathname !== path.current) return;\n    stand(visit);", "    stand(visit);")],
     UNIT, "drawn once more before it goes", "the step of another screen was named"),
    ("a step left from a record once stays free for ever", [(VISIT, '=== openIn(was) ? "" : spotHere()', "=== openIn(was) ? freed.current : spotHere()")],
     HISTORY, "a step once come to from another unit", "nobody was asked"),
    ("the record panel's word is taken at a step the person is not at", [(VISIT, "      if (isTakenBack()) return;\n      const name", "      const name")],
     HISTORY, "the record panel says it moved", "the step the person is not at was named"),
    ("the grid asks at a step the frame takes the person back from", [(VISIT, "if (!asks || away) return;", "if (!asks) return;")],
     HISTORY, "a step drawn only while the frame", "expected '«is asked at two Backs"),
    ("the question that waited never comes", [(VISIT, "setBack((n) => n + 1);", "void setBack;")],
     HISTORY, "a step drawn only while the frame", "after «is asked at two Backs"),
    ("a late answer is written at the step the person has gone on to", [(VISIT, "if (asking && step !== stepHere()) return;", "void step;")],
     HISTORY, "answered once the person is at another step", "after «is asked by the list"),
    ("a late answer agrees to a step nobody was asked about", [(VISIT, "      if (asking && step !== stepHere()) return;\n", ""), (VISIT, "      if (!asking) return;\n", "      if (!asking || step !== stepHere()) return;\n")],
     HISTORY, "a late answer at the step they were asked to leave", "nobody was asked"),
    ("the address of an entry still on its way is taken for the list's", [(VISIT, "before.current = ahead ? (before.current ?? last.current) : null;", "before.current = ahead && (false as boolean) ? last.current : null;")],
     HISTORY, "then Back before its page has come", "after «presses «Tất cả hàng»"),
    ("the same, gone Forward", [(VISIT, "before.current = ahead ? (before.current ?? last.current) : null;", "before.current = ahead && (false as boolean) ? last.current : null;")],
     HISTORY, "then Forward before its page has come", "after «presses «Tất cả hàng»"),
    ("the step a lit entry made is taken for the one on show", [(VISIT, "window.location.search !== search || stretchHere() !== (stretch.current?.name ?? null);", "window.location.search !== search;")],
     UNIT, "Back from the step a lit entry made", "the step come to lost its filter"),
    ("the step come to is compared with the entry still on its way", [(VISIT, "[window.location.search, before.current ?? last.current].map(", "[window.location.search, last.current].map(")],
     HISTORY, "then Back to a step of before that filter", "after «presses «Tất cả hàng»"),
    ("the list stays whole at the step come back to", [(VISIT, "if (!isAway) wrote(kept);", "void isAway;\n    wrote(kept);")],
     HISTORY, "then Back to a step of before that filter", "after «presses «Tất cả hàng»"),
    ("an address once on its way is remembered for good", [(VISIT, "    before.current = null;\n    index", "    index")],
     WALKS, "a newer browser", "walks wrong"),
    ("a filter picked on the list's own way back is dropped", [(L + "use-filter-address.ts", "held?.() === true) return;", "held?.() === true || page?.own() === false) return;")],
     PAGE, "a status picked before the person is back", "the status picked is not in the address"),
    ("whoever once went from a record is never asked again", [(VISIT, "freed.current === spotHere()", "freed.current")],
     HISTORY, "a step the person once went to", "nobody was asked"),
    ("a filter picked on the way back is never written", [(L + "use-filter-address.ts", "if (owed.current) write();", "void write;")],
     PAGE, "while the frame takes the person back", "the status picked is not in the address"),
    ("a filter owed is written where the person went on to", [(L + "use-filter-address.ts", "isTakenBack() || page?.own() === false;", "isTakenBack();")],
     PAGE, "gone back once more on the way", "written at a step the person went on to"),
    ("a list that is gone still writes what it owed", [(L + "use-filter-address.ts", "      hearMovesFirst(\"step\", () => {", "      void hearMovesFirst(\"step\", () => {")],
     PAGE, "the list left on the way", "written with no list"),
    ("the steps are counted after the grid hears of them", [(VISIT, 'hearMovesFirst("address", () => {\n    moves++;', 'window.addEventListener("popstate", () => {\n    moves++;')],
     WALKS, "an older browser", "walks wrong"),
    ("a step with its page read again is a new one", [(VISIT, "(known ? stretchIn(seen!.state) : null) ??", "(void known, stretchIn(null)) ??")],
     HISTORY, "first: opens a unit", "walks wrong"),
    ("nobody notes the step a unit opens", [(VISIT, "if (stretch.current) stand(stretch.current.visit);", "if ((false as boolean) && stretch.current) stand(stretch.current.visit);")],
     HISTORY, "first: opens a unit", "walks wrong"),
    ("the step gone to after the question lost its name", [(VISIT, "came === null ? null : { [STRETCH]: came }", "null")],
     HISTORY, "a question on the way", "after «goes Back»"),
    ("an older browser does not count its steps", [(VISIT, "    moves++;\n    away = false;\n    put.apply", "    away = false;\n    put.apply")],
     WALKS, "an older browser", "walks wrong"),
    ("the step of the question is not looked at", [(VISIT, "from now on.\n    look();", "from now on.")],
     HISTORY, "own question at Back", "after «"),
    ("the steps are not followed from another screen", [(VISIT, "} else if (seen?.step !== stepHere())", "} else if ((false as boolean) && seen?.step !== stepHere())")],
     HISTORY, "from another screen", "after «goes Back»: «», left with"),
    ("a step come back to from another screen is of no list", [(VISIT, "(!was || was.visit === visit) &&", "was?.visit === visit &&")],
     HISTORY, "from another screen", "left with"),
    ("a step with no state is given one", [(VISIT, "  if (window.history.state !== null)\n    window", "  window")],
     HISTORY, "a step with no state", "the router loads the page again"),
    ("a link inside the page leaves a step of nobody", [(VISIT, "if (state === null && seen?.state && seen.at === addressHere()) {", "if ((false as boolean) && seen?.state && seen.at === addressHere()) {")],
     HISTORY, "a link inside the page", "after «goes Back»"),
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
    ("the code typed in the add row goes with its grid", [(ROW, "useContext(TypedCodeContext) ?? ownTyped", "(void useContext(TypedCodeContext), ownTyped)")],
     PAGE, "the code typed in the add row", "the code typed in the add row went"),
    ("a cell that still asks does not hold the list", ASKS, PAGE, "the cell still asks about", "what was typed in the cell went"),
    ("the step come to while a cell asks is written over", [(VISIT, "if (back) return window.history.go(back);", "void back;")],
     PAGE, "Back while a cell still asks", "the step come to lost its filter"),
    ("the grid stays where the page is a new one", [(VISIT, "(read === now.read && !now.unread ? 1 : 0)", "1")],
     UNIT, "a saved view opened", "the grid of another page stayed"),
    ("«Tất cả hàng» is still being left after Back", [(L + "use-geo-place.ts", "    leaving.current = null;\n  }, [inPlace]);", "    void leaving;\n  }, [inPlace]);")],
     PAGE, "the same after Back to the project", "the address does not tell the status"),
    ("a unit that is gone is told of once in a grid", [(L + "inventory-grid.tsx", "staleSaid.current === inPlace) return;", "staleSaid.current >= 0) return;")],
     PAGE, "the same where the page is not read again", "come to again and nobody says so"),
    ("a unit on its way is sent again from the new row", [(ROW, "busy: memory.read().sending,", "busy: false,")],
     PAGE, "a unit being added", "the unit was sent twice"),
    ("the new row does not hear of a unit on its way", [(KEEPS, "      heard.forEach((hears) => hears());\n", "")],
     PAGE, "a unit being added", "nobody says it was not added"),
    ("a unit on its way is forgotten with its grid", [(ROW, "useContext(AddRowMemoryContext) ?? given ?? own", "(void useContext(AddRowMemoryContext), given ?? own)")],
     PAGE, "when a building is gone to", "the unit was sent twice", 3),
    ("a unit just added takes the cursor in the next list", [(VISIT, "if (addRow.read().refocus) addRow.write(", "if ((false as boolean) && addRow.read().refocus) addRow.write(")],
     PAGE, "the cursor stays out", "the add row took the cursor"),
    ("the page as it was brings a new grid, a price just saved", FORGOT, PAGE, "saved in its cell is the one", "the price saved went back"),
    ("the page as it was brings a new grid, each way there", FORGOT, UNIT,
     "a list opened anew.*(the entry of the screen pressed while|the same with a filter of a column|a filter changed and put back|the same, the page left with Back|Back to an address of the visit before|Back over)"
     "|Back that closes a record, then Back to the address before a step|let go: the grid of the address", "went with it", 9),
    ("the page as it was brings a new grid, in every order", FORGOT, ORDERS, "opened at", "2 grids, one expected", 6),
    ("the page as it was brings a new grid, at a pace", FORGOT, PACE, "keeps the grid through its own writes", "what the grid holds went with it", 1),
    ("the page as it was brings a new grid, while typing", FORGOT, TYPING, "a key pressed while", "what the grid holds went with it", 1),
    ("a price saved goes with its grid, in the browser", FORGOT, BACK, "a price saved by Enter", "the price saved went back"),
    ("the grid that stays keeps the column filters it opened with", [(L + "inventory-grid.tsx", "    setFromAddressFilters(openingFilters(filters, again, { tree: geoTree, rows, columns }));\n", "")],
     PAGE, "a word of a column the grid never opened with", "the word of the column is not read"),
    ("the grid that stays writes what it wrote at the address before", [(L + "use-filter-address.ts", "if (openedIn.current === inPlace) return;", "if (openedIn) return;")],
     PAGE, "two projects at once", "the address lost a project"),
    ("the filters of a failed read are kept", [(VISIT, " && !(now.unread && !readFailed)", "")], PAGE, "the first that works", "place filter lost after the failed read"),
    ("Ngoài-4: the screen is not drawn anew", [(VISIT, "<Fragment key={visit - inPlace}>", "<Fragment key={(visit - inPlace) * 0}>")], MEMORY, "looks a unit up", "the screen was not drawn again"),
    ("the page as it was brings a new grid, between two calls", FORGOT, MEMORY, "goes to a building of the tree|presses a status shortcut", "the grid went, and the product keeps it", 8),
    # Row mot-lan-luu-mot-dong: with the call forgotten the save is refused as moved, and nobody is asked about one more.
    ("a lost answer is forgotten where the grid stays", [(LOST_CALL, "            if (over !== null) {\n", "            if ((false as boolean) && over !== null) {\n")],
     MEMORY, "goes to a building of the tree: asked|presses a status shortcut: asked", "to contain 'Bạn vừa ghi"),
    ("Ngoài-4: one thing a person does is left out", [(MEMORY, '  "goes to Today": { places: GRID, steps: () => [{ place: "Today" }] },\n', "")], MEMORY,
     "every place and everything", "to have a length of 22"),
    ("«Tất cả hàng» beside an open unit leaves the filter", [(GRID, "kept ?? openingAt(lit)", "kept ?? openingAt(asked)")],
     BACK, BESIDE_ALL, "the address keeps something"),
    ("«Tất cả hàng» beside an open unit tells of another unit", [(WRITER, "    url.search = next;\n", "    url.search = next;\n    if (url.searchParams.has(\"record\")) url.searchParams.set(\"record\", \"0\");\n")],
     BACK, BESIDE_ALL, "the address keeps something"),
    ("the page read again closes the open unit", [(GRID, OWN_LINE, "  const [reads, setReads] = useState({ rows: grid.rows, times: 0 });\n  if (reads.rows !== grid.rows) setReads({ rows: grid.rows, times: reads.times + 1 });\n" + OWN_LINE),
     (GRID, "      {...grid}\n", "      {...grid}\n      key={reads.times}\n")], BACK, BESIDE_READ, "the open unit closed"),
    ("the page read again makes a step", [(GRID, "import { useLayoutEffect, useState,", "import { useEffect, useLayoutEffect, useState,"),
     (GRID, OWN_LINE, "  useEffect(() => window.history.pushState(window.history.state, \"\"), [grid.rows]);\n" + OWN_LINE)], BACK, BESIDE_READ, "step 2 for 1"),
    # The far-off price is asked about and its press is counted: with both out of the way the second press saves for good.
    ("Ngoài-3: a double press saves the call", [(SECOND, "    const uncovered = isSecond && last!.layer !== null && isGone(last!.layer);", "    const uncovered = (false as boolean) && isSecond;"),
     (SAVE, "          expect(await pressed(), `«Lưu» pressed: on ${on}, ${gap} ms apart`).toBe(0);\n", ""),
     (CALL, "      priceAsksAgain(listPrice, built.price)\n", "      ((false as boolean) && priceAsksAgain(listPrice, built.price))\n")],
     SAVE, "chế độ gọi, 1440.*không bấm «Lưu»", "saved: on"),
    ("Ngoài-5: the watch looks at another door", [(CALLS, 'path.startsWith("/api/v1/")', 'path.startsWith("/api/v2/")')], CALLS, "call · control: ", "toEqual"),
]
BROWSER = (BACK, CALLS, SAVE, WALKED)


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
    if test == WALKED:
        # The product is built with the fault in it; a fifth of the walks is enough to meet one this plain.
        args = ["bash", WALKED, "walks", cases]
        env.setdefault("BL1_WALKS", "0.2")
        env.pop("BL1_BUILT", None)
    elif test in BROWSER:
        config = [] if test == SAVE else ["-c", "playwright.db.config.ts"]
        args = ["npx", "playwright", "test", *config, "--project=1440", "--reporter=list", test, "--grep", cases]
        args += ["--repeat-each=2"] if cases == TYPED_FAST else []
    else:
        args = ["npx", "vitest", "run", "--maxWorkers=1", "--coverage.enabled=false", test] + (["-t", cases] if cases else [])
    if test not in (BACK, CALLS, WALKED):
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
    # A link to the packages is not one git ignores: copied, it would put the copy of the packages inside the packages.
    names = b"\0".join(n for n in names.split(b"\0") if n != b"node_modules")
    subprocess.run(["rsync", "-a", "--from0", "--files-from=-", "--ignore-missing-args" if sys.platform != "darwin" else "-q", ".", folder],
                   input=names, check=True)
    subprocess.run(["cp", "-cR" if sys.platform == "darwin" else "-R", os.path.realpath("node_modules"), f"{folder}/node_modules"], check=True)
    shutil.rmtree(f"{folder}/node_modules/.cache", ignore_errors=True)
    # A link to the packages left inside them would give the copy a second React, the original's.
    if os.path.islink(inside := f"{folder}/node_modules/node_modules"):
        os.unlink(inside)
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
        for name, edits, test, cases, said, *every in faults:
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
            if every:
                tally = re.search(r"^\s*Tests\s+(\d+) failed(.*)$", out, re.M)
                good = good and pinned == errors and tally is not None and int(tally[1]) == every[0] and "passed" not in tally[2]
            missed += not good
            why = "" if green[before] else " | not green before the fault"
            why += " | no case has that name" if code == 99 else ""
            print(f"{'RED ' if good else 'MISS'} | {name} | {(pinned or errors or ['no red case'])[0][:160]}{why}", flush=True)
    finally:
        shutil.rmtree(folder, ignore_errors=True)
    return missed


def main() -> int:
    flags = {a for a in sys.argv[1:] if a.startswith("--")}
    if unknown := flags - {"--unit", "--fit"}:
        print(f"NOFIT | no such flag: {' '.join(sorted(unknown))}; there are --unit and --fit", flush=True)
        return 2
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
