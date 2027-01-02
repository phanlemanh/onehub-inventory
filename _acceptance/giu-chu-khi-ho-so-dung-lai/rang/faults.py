#!/usr/bin/env python3
"""Row NQ-E: puts one fault at a time in a copy of the tree and shows that a named case turns red with its own sentence.
The machine is row BL-1's (`_acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py`), with this row's faults; same flags.

    python3 -I _acceptance/giu-chu-khi-ho-so-dung-lai/rang/faults.py [--fit] [part of a name]
"""
import importlib.util
import sys

spec = importlib.util.spec_from_file_location("bl1_faults", "_acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py")
machine = importlib.util.module_from_spec(spec)
spec.loader.exec_module(machine)

L, C = "src/modules/listings/ui/", "src/components/candidate/"
GRID, REGION, FOOT = L + "inventory-grid.tsx", C + "data-region.tsx", L + "record-parts/call-footer.tsx"
PAGE = "tests/giu-chu-dang-go/page.test.tsx"
FRAME = "tests/giu-chu-dang-go/in-frame.test.tsx"
LOST, GONE, THEIRS = "typed words lost", "words gone with the unit", "words of another person"

machine.FAULTS = [
    ("a status picked draws the list anew", [(GRID, "${geo.picked}:${judged}", "${geo.picked}:${String(lit)}:${judged}")],
     PAGE, "status > sửa căn", LOST),
    ("a status picked ends the grouping", [(REGION, "            editCell(null);\n          }\n          setColumnFilters((state) => [",
                                             "            editCell(null);\n          }\n          setGrouped(false);\n          setColumnFilters((state) => [")],
     "tests/cot-thu-hai-chi-noi-chon.test.tsx", "keeps the view's arrangement", "dropped the open view"),
    ("the status button still pulls the keyboard after a place",
     [(GRID, "  // BH-1 AC-5: a saved view's address", "  useEffect(() => focusStatusMenu(), [geo.picked]);\n  // BH-1 AC-5: a saved view's address")],
     "tests/status-menu-focus.test.tsx", "a place picked in the second column", "took the keyboard from the column"),
    ("a cell that still asks holds a status picked", [(GRID, "          overEditor: true,\n", "")],
     "tests/bam-quay-lai/page.test.tsx", "a status picked before the person is back", "control: the list has it"),
    ("the record changes frame under an open sheet",
     [(C + "record-panel.tsx", "if ((sheets === 0 || !layout.read) &&", "if (")],
     PAGE, "phone > the call's sheet stays open", "call sheet closed on rotation"),
    ("the first reading of the width does not count under a sheet",
     [(C + "record-panel.tsx", "(sheets === 0 || !layout.read)", "sheets === 0")],
     "tests/giu-chu-dang-go/first-drawing.test.tsx", "before any frame is drawn", "the phone has the wide frame"),
    ("the sheet stays open past its record",
     [(FOOT, "export function RecordCallFooter({", "let kept = false;\nexport function RecordCallFooter({"),
      (FOOT, "  const [open, setOpen] = useState(false);", "  const [open, setOpen] = useState(() => kept);"),
      (FOOT, "            setOpen(true);", "            setOpen((kept = true));")],
     PAGE, "phone > a record closed under its sheet", "the sheet opened by itself"),
    ("the keyboard is not sent back to the button by its name",
     [(FOOT, "          returnFocus={() => document.querySelector('[data-slot=\"record-call-open\"]')}\n", "")],
     PAGE, "phone > turned, then closed", "the keyboard is not on the button"),
    ("the call's keys act under the record's question",
     [(L + "record-parts/call-result.tsx", "const { ask, noteField, dialog } =", "const { ask, noteField, dialog, asking } ="),
      (L + "record-parts/call-result.tsx", "      if (!isTopBox(sheetBody.current)) return;\n", "      void isTopBox;\n      if (asking) return;\n")],
     PAGE, "phone > keys under the record's question", "changed the call under the box"),
    ("the call's keys act under a box of the page",
     [(L + "record-parts/call-result.tsx", "      if (!isTopBox(sheetBody.current)) return;\n", "      if (document.querySelector('[role=\"alertdialog\"]')) return;\n")],
     PAGE, "phone > keys under a box of the page", "changed the call under the box"),
    ("the foot's button is remembered past its record",
     [(C + "record-panel.tsx", "  useEffect(() => () => void (inFoot.current = null), [shownKey]);\n", "")],
     PAGE, "phone > 390 · closed by Back from its foot, the same unit", "the keyboard is not on the name"),
    ("the table of a turned phone is not measured", [(REGION, "  }, [asCards]);\n  return { boxRef", "  }, []);\n  return { boxRef")],
     PAGE, "phone > the list behind reads its width", "never read its width"),
    ("a table drawn on a phone is not measured", [(REGION, "useWidthInCh(phoneList !== undefined && isPhone)", "useWidthInCh(isPhone)")],
     "tests/giu-chu-dang-go/table-on-phone.test.tsx", "a screen without cards", "the phone's table never read its width"),
    ("an entry of the column does not say that it opens afresh",
     [("src/components/templates/app-shell/second-column.tsx", '      data-opens-afresh=""\n', "")],
     PAGE, "link > another project: asks once", "left without asking"),
    ("the question does not read what the entry says",
     [(C + "leave-page.ts", "if (isHere && !link.hasAttribute(OPENS_AFRESH)) return;", "void OPENS_AFRESH;\n    if (isHere) return;")],
     PAGE, "link > the lit entry: asks once", "left without asking"),
    ("the region closes the record of a unit that left",
     [(REGION, "row === undefined && last !== null ? record.gone : undefined", "(undefined as typeof record.gone)")],
     PAGE, "gone > sửa căn", GONE),
    ("every screen keeps the record of a row that left",
     [(REGION, "row === undefined && last !== null ? record.gone : undefined", "row === undefined && last !== null ? (record.gone ?? record.render) : undefined")],
     "tests/giu-chu-dang-go/other-screens.test.tsx", "gone on Sent > the open record's row left", "to be null"),
    ("the record of the next person stays closed", [(GRID, "  // BH-1 AC-5: a saved view's address", "  const first = useRef(owner);\n  if (typeof window !== \"undefined\" && first.current !== owner) window.history.replaceState(null, \"\", \"/inventory\");\n  // BH-1 AC-5: a saved view's address")],
     PAGE, "gone > another person of the same brokerage", "the record did not open again for them"),
    ("the unit leaves one drawing after its record",
     [(GRID, "    return edit.rows.every((row) => read.has(row.id))\n", "    return edit.rows.every((row) => read.has(row.id) || row.id)\n")],
     PAGE, "gone > ghi chủ nhà", GONE),
    ("the words of the phone's call sheet are not declared",
     [(L + "record-parts/call-result.tsx", "  useRecordLeave(typedLeave);\n", "  void useRecordLeave;\n")],
     PAGE, "gone > a phone's call sheet", GONE),
    ("the words of the phone's quick price are not declared",
     [(L + "record-parts/quick-edit.tsx", "  useRecordLeave(leaveWords);\n", "  void useRecordLeave;\n")],
     PAGE, "gone > a phone's quick price", GONE),
    ("the grid is not drawn anew for another person", [(GRID, ":${judged}:${drawn.times}`", ":${judged}`")],
     PAGE, "gone > another brokerage", THEIRS),
    ("a session that could not be read counts as another person", [(GRID, 'owner !== "" && owner !== drawn.owner', "owner !== drawn.owner")],
     PAGE, "gone > the session alone could not be read, then well: the words", LOST),
    ("in the real frame, a page that could not tell who is there counts as another person",
     [(GRID, 'owner !== "" && owner !== drawn.owner', "owner !== drawn.owner")],
     FRAME, "in the frame > this row", LOST),
    ("the grid is keyed on the mark itself again", [(GRID, ":${judged}:${drawn.times}`", ":${judged}:${owner}`")],
     PAGE, "gone > nothing could be read, then well: the list", "drawn anew by that reading"),
    ("the first person named after none counts as another", [(GRID, 'drawn.owner === "" ? drawn.times : ', "")],
     PAGE, "gone > the session could not be read as the page opened", "drawn anew"),
    ("a page nobody is named on keeps words", [(GRID, '(owner === "" ? {} : { gone: goneView })', "{ gone: goneView }")],
     PAGE, "gone > a page nobody is named on", THEIRS),
    ("the corner says it once more", [(GRID, "    if (document.querySelector(GONE)) return;\n", "    void GONE;\n")],
     PAGE, "gone > sửa căn", "said twice"),
    ("the keyboard is left at the top of the page",
     [(REGION, "    if (!rowIds.current.has(id)) return focusRegion(regionRef.current);\n", "    void focusRegion;\n")],
     PAGE, "gone > sửa căn", "the keyboard was left at the top of the page"),
]

if __name__ == "__main__":
    sys.exit(machine.main())
