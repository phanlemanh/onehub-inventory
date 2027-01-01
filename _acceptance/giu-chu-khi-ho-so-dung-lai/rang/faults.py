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
    ("the call's sheet is drawn at the foot again", [(FOOT, "if (show) show();", "if (show && (false as boolean)) show();")],
     PAGE, "phone > the call's sheet stays open", "call sheet closed on rotation"),
    ("the sheet stays open past its record",
     [(FOOT, "/** The sheet of a phone, drawn", "let kept = false;\n/** The sheet of a phone, drawn"),
      (FOOT, "const show = () => setOpen(true);", "const show = () => setOpen((kept = true));"),
      (FOOT, "export function RecordCallSheet(props: Omit<CallFooterProps, \"keeper\">) {\n  const [open, setOpen] = useState(false);",
       "export function RecordCallSheet(props: Omit<CallFooterProps, \"keeper\">) {\n  const [open, setOpen] = useState(() => kept);")],
     PAGE, "phone > a record closed under its sheet", "the sheet opened by itself"),
    ("the keyboard goes to the button that is gone", [(FOOT, "      returnFocus={opener}\n", "")],
     PAGE, "phone > turned, then closed", "the keyboard is not on the button"),
    ("an entry of the column does not say that it opens afresh",
     [("src/components/templates/app-shell/second-column.tsx", '      data-opens-afresh=""\n', "")],
     PAGE, "link > another project: asks once", "left without asking"),
    ("the question does not read what the entry says",
     [(C + "leave-page.ts", "if (isHere && !link.hasAttribute(OPENS_AFRESH)) return;", "void OPENS_AFRESH;\n    if (isHere) return;")],
     PAGE, "link > the lit entry: asks once", "left without asking"),
    ("the region closes the record of a unit that left",
     [(REGION, "row === undefined && last !== null ? record.gone : undefined", "(undefined as typeof record.gone)")],
     PAGE, "gone > sửa căn", GONE),
    ("the unit leaves one drawing after its record",
     [(GRID, "    return edit.rows.every((row) => read.has(row.id))\n", "    return edit.rows.every((row) => read.has(row.id) || row.id)\n")],
     PAGE, "gone > ghi chủ nhà", GONE),
    ("the words of the phone's call sheet are not declared",
     [(L + "record-parts/call-result.tsx", "  useRecordLeave(typedLeave);\n", "  void useRecordLeave;\n")],
     PAGE, "gone > a phone's call sheet", GONE),
    ("the words of the phone's quick price are not declared",
     [(L + "record-parts/quick-edit.tsx", "  useRecordLeave(leaveWords);\n", "  void useRecordLeave;\n")],
     PAGE, "gone > a phone's quick price", GONE),
    ("the grid is not drawn anew for another person", [(GRID, ":${judged}:${owner}`", ":${judged}`")],
     PAGE, "gone > another brokerage", THEIRS),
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
