#!/usr/bin/env python3
"""Row NQ-B, AC-11: puts back, one at a time, each fault the owner chose to repair, and shows that a named case turns red
with its own sentence. Run at the root of a clean copy that nobody else works in: it edits a file, runs one test file for
the cases named, and puts the file back.

    python3 -I _acceptance/canh-mot-khoi-mot-kieu/rang/faults.py [part of a name]
"""
import os
import re
import subprocess
import sys

M = "src/modules/"
T = "tests/mot-khoi-mot-kieu/"
MEMBERS = "src/app/(app)/settings/members/member-dialogs.tsx"
HANDOVER = "src/app/(app)/settings/handover/handover-dialog.tsx"
LATE = "src/components/candidate/late-answer.ts"
DIALOG = "src/components/candidate/form-dialog.tsx"
CONTACTS = M + "contacts/ui/contacts-grid.tsx"
OWNER = M + "contacts/ui/owner-part.tsx"
CELLS = M + "listings/ui/use-listing-cell-edit.tsx"
RECORD = M + "listings/ui/listing-record-edit.tsx"
QUICK = M + "listings/ui/record-parts/quick-edit.tsx"
CALL = M + "listings/ui/record-parts/call-result.tsx"
MODE = M + "listings/ui/record-parts/call-mode.tsx"
UNIT = M + "listings/ui/unit-attributes-edit.tsx"
CELL = M + "listings/ui/listing-cell-edit.tsx"
LAYER = M + "company-config/ui/layer-dialogs.tsx"
VIEWS = M + "listings/ui/save-view-buttons.tsx"
VIEW_MENU = M + "listings/ui/saved-view-menu.tsx"
TODAY = M + "workspace/ui/today-screen.tsx"
ASSIGN = M + "company-config/ui/assign-project.tsx"
KEEPER = M + "listings/ui/record-parts/keeper-change.tsx"

# name (the row of the owner's table first), file, old text, new text, test file, cases (-t), a piece of the red sentence
FAULTS = [
    ("1 a box takes words while it saves", MEMBERS, "readOnly={busy}", "readOnly={false}", T + "saving.test.tsx", "", ""),
    ("3 a late answer closes the box typed in", MEMBERS, "        if (still()) {\n          setOpen(false);\n          reset();\n        }",
     "        setOpen(false);\n        reset();", T + "saving.test.tsx", "", ""),
    ("3 a late refusal is drawn in the next box", HANDOVER, "if (still()) setError(why);", "if (still() || true) setError(why);",
     T + "saving.test.tsx", "", ""),
    ("4 a box opened again forgets what was sent", LATE, "const sent = standing(key).map((one) => one.value.value);",
     "const sent = standing(key).map((one) => one.value.value).slice(0, 0);", T + "saving.test.tsx", "", ""),
    ("5 the edit goes with the right to see the owner", OWNER, "const own = typedEdit && ownWords(typedEdit);",
     "const own = null as Edit | null;\n        void ownWords;", T + "owner.test.tsx", "stays", ""),
    ("5 what the server showed stays on the screen", OWNER, "if (own) setEdit(own);", "if (own) setEdit(typedEdit);", T + "owner.test.tsx", "stays", ""),
    ("6 the grid's cell starts from its row", CELLS, "const session = onWay ? { ...opened, row: drawn(opened.row, onWay) } : opened;",
     "const session = opened;\n        void onWay;", T + "undo.test.tsx", "cell", ""),
    ("6 the contact's name starts from its row", CONTACTS, "const previous = edits.of(row.id)?.fullName ?? row.fullName;",
     "const previous = row.fullName;", T + "contacts.test.tsx", "the name of a contact", ""),
    ("6 a save that went through is forgotten", LATE, "return !(rules.caughtUp ? rules.caughtUp(key, saved.answer) : saved.over !== shown);",
     "return false;", "src/components/candidate/late-answer.test.tsx", "", "forgotten"),
    ("7 the project seen is not sent", CELLS, "sent.projectRead = seen;", "void seen;", T + "page.test.tsx",
     "a unit of two listings", "the server cannot tell"),
    ("7 the project read since stands for the one seen", CELLS, ": began\n              ? began.project\n              : projectReadOf?.(id);",
     ": projectReadOf?.(id);", T + "page.test.tsx", "a unit of two listings", "written over a project the person never saw"),
    ("8 only what was typed since is sent", CELLS, "if (remade && held) {", "if (remade && held && (false as boolean)) {", T + "page.test.tsx",
     "another box saved|left alone", "never saved"),
    ("8 the boxes counted on go when both fail", RECORD, "      setStart((now) => ({\n        ...now,\n        ...Object.fromEntries(",
     "      setStart((now) => ({\n        ...now,\n        ...Object.fromEntries([] as [string, string][]),\n      }));\n      void ((now: EditDraft) => ({\n        ...now,\n        ...Object.fromEntries(",
     T + "page.test.tsx", "both failed", "said to be still there, and gone"),
    ("9 «Hoàn tác» is not among the edits on their way", CELLS, "if (!pressed) waits(id, edit);", "void pressed;", T + "undo.test.tsx", "from the", ""),
    ("9 the record does not hear of it", CELLS, "setSendsTick((n) => n + 1);", "void setSendsTick;", T + "undo.test.tsx", "record", ""),
    ("10 the catalog's value: undo past the edit ahead", UNIT, "if (over) back = attributeUndo(over, [field]);", "void over;", T + "undo.test.tsx",
     "the catalog's value", ""),
    ("11 the status on a phone: undo past the move ahead", QUICK, 'if (outcome === "saved") back = backTo(api.before?.(listing.id) ?? listing);',
     "void outcome;", T + "undo.test.tsx", "two moves of the status", ""),
    ("6 a contact's second save refused: its form keeps the version before the first", CONTACTS,
     "setBase((now) => (over.version > now.version ? over : now));", "void setBase;",
     T + "contacts.test.tsx", "«Lưu» again is no one else's", ""),
    ("6 an owner's second save refused: its box keeps the version before the first", OWNER, "now.version < version", "now.version > version",
     T + "owner.test.tsx", "«Lưu» again is no one else's", ""),
    ("8 the unit's first price, its save failed, is taken for kept", RECORD, "{ ...withListing(target, held), listPrice: held.listPrice }",
     "withListing(target, held)", T + "page.test.tsx", "the first price of the unit failed", ""),
    ("- the price read against itself while it saves", CALL, "previous={busy ? sentOver : standing}", "previous={standing}", T + "page.test.tsx",
     "a lower price is read", ""),
    ("- the call mode's price read against itself while it saves", MODE, "(busy ? sentOver : listPrice)", "listPrice",
     T + "page.test.tsx", "a call's lower price is read", "compared with itself"),
    ("- the room of the error goes with it", DIALOG, ") : errorRoom > 0 ? (", ") : errorRoom < 0 ? (", "tests/form-dialog.test.tsx", "keeps the room",
     "the dialog shrinks"),
    ("6 a contact's record takes the version of a save in the cell, and its own old name with it", CONTACTS,
     "setDraft(met.draft);", "met.draft = draft;", T + "contacts.test.tsx", "both changes are kept", ""),
    ("6 the name changed in both goes through unasked", CONTACTS, "if (met.clash)", "if (met.clash && (false as boolean))",
     T + "contacts.test.tsx", "neither is written over the other unasked", ""),
    ("6 someone else's change between is taken for one's own", CONTACTS, "edits.allOwn(row.id, base.version, ahead.row.version)", "true",
     T + "contacts.test.tsx", "saved from the record begun", ""),
    ("6 a price nobody typed is sent", CELL,
     "    if (!typed && read.ok) return session.close(move);\n    setTried(true);\n    if (!read.ok) return;\n",
     "    setTried(true);\n    if (!read.ok) return;\n", T + "undo.test.tsx", "nothing is sent", ""),
    ("- the box of a status that ends the listing opens empty", CELL, "if (ending && why !== undefined)", "if (ending && why === null)",
     T + "undo.test.tsx", "a box opened while", ""),
    ("- the status list of a phone changes under the finger", QUICK, "const status = pressedAt ?? now;", "const status = now;\n  void pressedAt;",
     T + "undo.test.tsx", "stays as pressed", ""),
    ("- an undo of a name that fails does not say why", CONTACTS, "message: `${saved.fullName}: ${toldLater(back)}`",
     "message: saved.fullName", T + "contacts.test.tsx", "Hoàn tác", ""),
    ("4 the options made from a save on its way are met as someone else's", LAYER, "wentOptions && sameLines(wentOptions, optionsFrom.shown)",
     "wentOptions && sameLines(wentOptions, [])", T + "saving.test.tsx", "the options of a field", ""),
    ("4 the options made from a save that failed say they were kept", LAYER, ": optionsFrom.kept,", ": optionsFrom.shown,",
     T + "saving.test.tsx", "the options of a field", ""),
    ("1 the options take words while they are saved", LAYER, "readOnly={f.busy}", "readOnly={false}", T + "saving.test.tsx", "", ""),
    ("- a late refusal puts the refused words over theirs", LAYER,
     "setTypedOptions((was) => was ?? { shown: shown.options, kept: kept.options, text: options });", "setOptions(options);",
     T + "saving.test.tsx", "answered while", "the late answer put the old words back"),
    ("- the turn of a save left behind writes in the edit open now", CONTACTS, "if (still()) {\n          setDraft",
     "if (still() || (true as boolean)) {\n          setDraft", T + "contacts.test.tsx", "left while it waits", "typing lost"),
    ("- a paste is weighed against what is being replaced", CELLS, "return onWay ? { ...c, row: drawn(c.row, onWay) } : c;",
     "return onWay ? c : c;", T + "undo.test.tsx", "words pasted", "the pasted value is counted as no change"),
    # What a box was handed and calls after its wait: the parent acts on the screen as it is by then.
    ("- a view saved from a box left meanwhile takes the page along", VIEWS, "if (still) leaveOpenRecord", "if (still || (true as boolean)) leaveOpenRecord",
     T + "page.test.tsx", "a new view", "asked to leave a unit"),
    ("- a view saved beside a unit that is typed in leaves it unasked", VIEWS, "leaveOpenRecord(() => router.push(savedViewHref(saved.id)))",
     "router.push(savedViewHref(saved.id))", T + "page.test.tsx", "saved beside a unit", "the words with it"),
    ("- the open view removed beside a unit that is typed in leaves it unasked", VIEW_MENU, "leaveOpenRecord(() => router.push(\"/inventory\"))",
     "router.push(\"/inventory\")", T + "page.test.tsx", "the open view removed", "the words with it"),
    ("- Today puts back the list of the press", TODAY, "setQueue((q) => q && after(q));", "setQueue(queue && after(queue));",
     T + "today.test.tsx", "left", ""),
    ("- Today moves the cursor for a sheet left meanwhile", TODAY, "if (!still || queueNow.current === null) return;",
     "if (queueNow.current === null) return;", T + "today.test.tsx", "left", ""),
    ("- a merge that failed says nothing once its box was left", CONTACTS, 'if (result.why !== "erased")', 'if (result.why === "erased")',
     T + "contacts.test.tsx", "two contacts merged", ""),
    ("- a merge answered late closes the box opened since", CONTACTS, "if (still) setMerging(null);", "void still;\n            setMerging(null);",
     T + "contacts.test.tsx", "two contacts merged", ""),
    ("- a name saved once is taken for kept for ever", LAYER, "return last && last.answer !== past ?", "void past;\n      return last ?",
     T + "saving.test.tsx", "a name saved once", ""),
    ("- giving a project clears the ticks put on meanwhile", ASSIGN, "setOrder((o) => o.filter((id) => !sent.includes(id)));",
     "void sent;\n              setOrder([]);", T + "saving.test.tsx", "ticked units left", ""),
    ("- «Hoàn tác bàn giao» that failed says nothing once its box was left", HANDOVER,
     "        notifyResult({ message: `${row.name}: ${why === COPY.failed ? COPY.failedLater : why}` });", "        void COPY.failedLater;",
     T + "saving.test.tsx", "a handover taken back", ""),
    ("- a member's box left meanwhile says nothing of what failed", MEMBERS,
     "  notifyResult({ message: `${name}: ${why === COPY.failed ? COPY.failedLater : why}` });", "  void [name, why];",
     T + "saving.test.tsx", "a member's dialog left", ""),
    ("- roles answered late close the box opened since", MEMBERS, "        if (still()) {\n          setOpen(false);\n          setErrors({});\n        }",
     "        setOpen(false);\n        setErrors({});", T + "saving.test.tsx", "a member's dialog left", "closed the box opened since"),
    ("- a keeper changed late closes the box of another unit", KEEPER, "if (still()) onClose();", "onClose();", T + "saving.test.tsx",
     "the keeper of a unit", ""),
    ("- a keeper not changed says nothing once its box was left", KEEPER, "if (!still()) {", "if (!still() && (false as boolean)) {",
     T + "saving.test.tsx", "the keeper of a unit", ""),
]


def run(test: str, cases: str) -> str:
    assert os.path.isfile(test), test
    args = ["npx", "vitest", "run", "--maxWorkers=1", "--coverage.enabled=false", test] + (["-t", cases] if cases else [])
    done = subprocess.run(args, capture_output=True, text=True, env=dict(os.environ, DATABASE_URL="", NO_COLOR="1"))
    return done.stdout + done.stderr


def main() -> int:
    wanted = sys.argv[1] if len(sys.argv) > 1 else ""
    missed = 0
    for name, file, old, new, test, cases, said in FAULTS:
        if wanted not in name:
            continue
        with open(file, encoding="utf-8") as f:
            text = f.read()
        if old not in text:
            print(f"NOFIT | {name}", flush=True)
            missed += 1
            continue
        try:
            with open(file, "w", encoding="utf-8") as f:
                f.write(text.replace(old, new))
            out = run(test, cases)
        finally:
            with open(file, "w", encoding="utf-8") as f:
                f.write(text)
        red = re.findall(r"^\s*(?:Assertion|Type|Reference|Syntax)?Error: .*$", out, re.M)
        pinned = [r.strip() for r in red if "AssertionError" in r and said in r]
        count = re.search(r"Tests .*", out)
        missed += not pinned
        print(f"{'RED ' if pinned else 'MISS'} | {name} | {count.group(0) if count else '-'} | {(pinned or red or ['-'])[0][:170]}", flush=True)
    return 1 if missed else 0


if __name__ == "__main__":
    sys.exit(main())
