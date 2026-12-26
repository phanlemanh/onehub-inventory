#!/usr/bin/env python3
"""Row NQ-B, AC-11: puts back, one at a time, each fault the owner chose to repair, and shows that a named case turns red
with its own sentence. Run at the root of a clean copy that nobody else works in: it edits a file, runs one test file for
the cases named, and puts the file back. A fault two guards hold is put back in several places at once.

    python3 -I _acceptance/canh-mot-khoi-mot-kieu/rang/faults.py [--fit] [part of a name]

Every fault asked for is first checked against the code: one that no longer fits, or names a test file that is not there,
stops the run before any test (exit 2). --fit stops after that check.

The faults named «mouse · …» run a browser test and need this lane's Postgres, started first; DB_LANE and DB_PORT as in
chay.sh. Without DB_PORT they are said to be skipped, and the run ends red when one of them was asked for by name.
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
LAYER_CELL = M + "company-config/ui/layer-cell-edit.tsx"
VIEWS = M + "listings/ui/save-view-buttons.tsx"
VISIT = M + "listings/ui/grid-visit.tsx"
VIEW_MENU = M + "listings/ui/saved-view-menu.tsx"
TODAY = M + "workspace/ui/today-screen.tsx"
ASSIGN = M + "company-config/ui/assign-project.tsx"
KEEPER = M + "listings/ui/record-parts/keeper-change.tsx"
PANEL = "src/components/candidate/record-panel.tsx"
ERASE = M + "contacts/ui/erase-dialog.tsx"
PRESS = "src/components/candidate/own-press.ts"
SECOND = "src/components/candidate/second-press.ts"
CHANGE = "src/components/candidate/use-change.tsx"
MOUSE = "tests/e2e-db/xoa-bam-dup.spec.ts"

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
    ("version · the contact's numbers outlive the version they were read at", CONTACTS,
     "const shown = revealed?.version === row.version ? revealed.phones : null;", "const shown = revealed ? revealed.phones : null;",
     T + "renumbered.test.tsx", "saved here without an answer|their version taken", "unsaid"),
    ("version · the owner's number outlives the version it was read at", OWNER,
     "shown={shown[o.id]?.of === versionOf(o) ? shown[o.id]!.phones : undefined}", "shown={shown[o.id]?.phones}",
     T + "renumbered.test.tsx", "the owner of a unit", "the number that was replaced"),
    ("version · the name typed in the cell goes over whatever was read since", CONTACTS, "let kept = seen;", "let kept = row;",
     T + "renumbered.test.tsx", "by a colleague", "a colleague's name was written over"),
    ("version · any newer save counts as the person's own", CONTACTS,
     "if (now.version > kept.version && edits.allOwn(row.id, kept.version, now.version)) kept = now;", "if (now.version > kept.version) kept = now;",
     T + "renumbered.test.tsx", "and then by a colleague", "a colleague's name was written over"),
    ("version · the person's own save counts as someone else's", CONTACTS, "    over(row);\n", "    void over;\n",
     T + "renumbered.test.tsx", "by the same person, from the record", "to match object"),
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
     "    if (priceUnchanged(previous, read.value)) return session.close(move);\n", "", T + "undo.test.tsx", "", ""),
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
     "setTypedOptions(\n        (was) => was ?? { shown: shown.options, kept: kept.options, past, text: options },\n      );", "setOptions(options);",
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
    ("- the page read again without the open view draws the grid anew, the question and the words with it", M + "listings/ui/inventory-grid.tsx",
     "key={`${viewHere ?? \"\"}:", "key={`${openView?.id ?? \"\"}:", T + "page.test.tsx", "the open view removed", "the question went by itself"),
    ("- the note of a removed view says every unit is shown while the grid keeps the view's filters", M + "listings/ui/missing-view.tsx",
     "{here === null ? ", "{here === null || (true as boolean) ? ", T + "page.test.tsx", "the open view removed", "not every unit"),
    ("- the page read again for a filter the grid wrote draws the grid anew, the words with it", VISIT, "      at === now.at && !(now.unread && !readFailed)\n",
     "      (false as boolean)\n", T + "page.test.tsx", "the grid's own filters", "read again, the words went"),
    ("- a person who goes to another address keeps the grid of before", VISIT, "      at === now.at && !(now.unread && !readFailed)\n",
     "      (true as boolean)\n", T + "page.test.tsx", "the grid's own filters", "still the list of before"),
    ("- an answer for a filter since written over draws the grid anew", VISIT, "    setState((s) => ((s.own.at(-1) ?? s.at) === next ? s : { ...s, own: [...s.own, next] }));",
     "    void next;", T + "page.test.tsx", "come late", "read again, the words went"),
    ("- a page opened on a failed read never shows its place", VISIT, " && !(now.unread && !readFailed)", "", T + "page.test.tsx",
     "a read that failed", ""),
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
    ("- Enter in a cell nobody typed in sends nothing", CELL, "    if (priceUnchanged(previous, read.value)) return session.close(move);",
     "    if (!typed || priceUnchanged(previous, read.value)) return session.close(move);", T + "undo.test.tsx", "", ""),
    ("- leaving a cell nobody typed in writes over", CELL, "useSaveOnAway(() => (typed ? submit() : session.close()));",
     "useSaveOnAway(() => submit());", T + "undo.test.tsx", "", ""),
    ("- a spelling not saved is told to nobody", LAYER_CELL, "        notifyResult({\n          message: refusedLater(savedName(part, session.row, kept, layer), r.errors),\n        });",
     "        void [notifyResult, refusedLater];", T + "cells.test.tsx", "a spelling's value", "nobody hears"),
    ("press · «Bỏ thay đổi» of a record takes the second press", PANEL, "{...held}", "", T + "press.test.tsx", "of a record", "double click"),
    ("press · «Bỏ thay đổi» of a form takes the second press", DIALOG, "onClick={discard} {...leaving.guard}", "onClick={discard}",
     T + "press.test.tsx", "of a form", "double click"),
    ("press · an erase takes the second press", ERASE, "      irreversible={`${seen.id}:${seen.version}`}\n", "", T + "press.test.tsx",
     "erasing a person", "double click"),
    ("press · a person edited meanwhile has no pause of their own", ERASE, "irreversible={`${seen.id}:${seen.version}`}", 'irreversible="erase"',
     T + "press.test.tsx", "edited meanwhile", "nobody has read"),
    ("press · a member goes with the second press", MEMBERS, "      irreversible={member.userId}\n", "", T + "press.test.tsx",
     "taking a member out", "double click"),
    ("press · «Dùng bản mới» of a contact takes the second press", CONTACTS, "{...own.guard}", "", T + "contacts.test.tsx", "double click",
     "double click"),
    ("press · «Dùng bản mới» of an owner takes the second press", OWNER, "{...own.guard}", "", T + "owner.test.tsx", "double click",
     "double click"),
    ("press · a submit button is sent by the browser all the same", PRESS, "          e.preventDefault();\n        },\n      },", "        },\n      },",
     T + "press.test.tsx", "taking a member out", "double click"),
    ("press · the question of a form leaves the form open to a press", DIALOG,
     '          <DialogPortal>\n            <DialogOverlay forceRender data-slot="form-leave-backdrop" />\n          </DialogPortal>\n', "",
     T + "press.test.tsx", "covers it", "takes the press"),
    ("layer · the press after a pick in a list is lost", SECOND, "if (target.closest(OPTION) || !portal", "void OPTION;\n  if (!portal",
     T + "layer-press.test.tsx", "an option of a list", "a press after picking is lost"),
    ("layer · the press after what hangs beside its button is lost", SECOND, "if (target.closest(OPTION) || !portal?.querySelector(BACKDROP)) return null;",
     "if (target.closest(OPTION) || !portal) return null;", T + "layer-press.test.tsx", "what hangs beside a cell", "a press after picking is lost"),
    ("layer · an option picked is no press for what sends out", SECOND, "input, textarea, [role=option], [role=tab]", "input, textarea, [role=tab]",
     T + "layer-press.test.tsx", "a option still in the page", "sent it out"),
    ("layer · words forget the first press for what sends out", SECOND, "last = { ...last, layer: null };", "last = null;",
     T + "layer-press.test.tsx", "words that come", "the second press sent it out"),
    ("layer · a press after typing is taken for the second one", SECOND, "if (event instanceof InputEvent && last) last = { ...last, layer: null };", "void event;",
     T + "layer-press.test.tsx", "words typed since", "a press after typing is lost"),
    ("layer · the second press still goes down on what was uncovered", SECOND, 'if (down !== "uncovered") return;', 'if (down !== "uncovered" || event) return;',
     T + "page.test.tsx", "put away by a double press", "asked about a row nobody chose"),
    ("layer · a press beside a menu takes the next one from a button in sight", SECOND,
     "  if (target.matches(SEE_THROUGH) && !portal.querySelector(BOX)) return null;\n", "", T + "layer-press.test.tsx", "by a press beside it",
     "a press on a button in sight is lost"),
    ("layer · a box with no backdrop drawn is taken for a menu", SECOND, " && !portal.querySelector(BOX)", "", T + "layer-press.test.tsx",
     "no backdrop drawn", "the second press saved"),
    ("layer · an item picked in a menu and still fading out is no press", SECOND, ", [role=menuitemradio], [role=menuitemcheckbox]", "",
     T + "layer-press.test.tsx", "still in the page", "sent it out"),
    ("nested · the short confirmation leaves the record open to a press", CHANGE, "{nested ? (", "{nested && false ? (", T + "nested.test.tsx",
     "the short confirmation", "takes the press"),
    ("nested · a box from the head of the record leaves it open to a press", PANEL, "actions={<InDialog value>{view?.actions}</InDialog>}",
     "actions={view?.actions}", T + "nested.test.tsx", "from the head", "takes the press"),
    # The second press on what the first one uncovered (second-press.ts), one line for each thing the rule asks.
    ("layer · what a closed box uncovers takes the second press", SECOND, "      uncovered ||\n", "", T + "layer-press.test.tsx",
     "saves nothing", "the second press saved"),
    ("layer · a box on its way out still counts as open", SECOND, ' || layer.hasAttribute("data-closed")', "", T + "layer-press.test.tsx",
     "fading out", "the second press saved"),
    ("layer · a quick press in a box that stays open is lost", SECOND, "last!.layer !== null && isGone(last!.layer)", "last!.layer !== null",
     T + "layer-press.test.tsx", "stays open", "a press in an open box is lost"),
    ("layer · a quick press on the page itself is lost", SECOND, "last!.layer !== null && isGone(last!.layer)",
     "(last!.layer === null || isGone(last!.layer))", T + "layer-press.test.tsx", "nothing over the page", "a press on the page is lost"),
    ("layer · a press at another place is lost", SECOND, "SAME_SPOT_PX = 24", "SAME_SPOT_PX = 2400", T + "layer-press.test.tsx",
     "at another place", "a press of its own is lost"),
    ("mouse · an erase takes the second press", ERASE, "      irreversible={`${seen.id}:${seen.version}`}\n", "", MOUSE, "", "nobody had read about"),
    # Two things hold this one: each person has a box of their own (key), and the pause names the person. So the fault keeps
    # one box that goes on to the next person, and drops the name. Taking the key alone leaves the old person in the box.
    ("mouse · the next person has no pause of their own", [
        (CONTACTS, "          key={erasing.row.id}\n          words={eraseWords}\n", "          words={eraseWords}\n"),
        (ERASE, "  const [seen, setSeen] = useState(row);\n",
         "  const [held, setSeen] = useState(row);\n  const seen = held.id === row.id ? held : row;\n"),
        (ERASE, "irreversible={`${seen.id}:${seen.version}`}", 'irreversible="erase"'),
    ], None, None, MOUSE, "", "erased the next person too"),
]


def run(test: str, cases: str) -> str:
    assert os.path.isfile(test), test
    if test == MOUSE:
        args = ["npx", "playwright", "test", "-c", "playwright.db.config.ts", "--project=360", "--project=1440", "--reporter=list", test]
        done = subprocess.run(args, capture_output=True, text=True, env=dict(os.environ, NO_COLOR="1"))
        return done.stdout + done.stderr
    args = ["npx", "vitest", "run", "--maxWorkers=1", "--coverage.enabled=false", test] + (["-t", cases] if cases else [])
    done = subprocess.run(args, capture_output=True, text=True, env=dict(os.environ, DATABASE_URL="", NO_COLOR="1"))
    return done.stdout + done.stderr


def edits(fault: tuple) -> list:
    """The (file, old, new) of a fault: one, or a list of them in place of its file when it takes several to put it back."""
    return fault[1] if isinstance(fault[1], list) else [fault[1:4]]


def broken(fault: tuple) -> dict[str, tuple[str, str]]:
    """Each file of a fault, as it is and with the fault put back. Raises ValueError where the code no longer fits."""
    texts: dict[str, tuple[str, str]] = {}
    for file, old, new in edits(fault):
        if file not in texts:
            with open(file, encoding="utf-8") as f:
                texts[file] = (text := f.read(), text)
        was, now = texts[file]
        if old not in now or old == new:
            raise ValueError(file)
        texts[file] = (was, now.replace(old, new))
    return texts


def unfit(faults: list) -> list[str]:
    """What keeps a fault from being put back: the words it replaces are not in the code, or its test file is not there."""
    found = []
    for fault in faults:
        try:
            broken(fault)
        except ValueError as e:
            found.append(f"NOFIT | {fault[0]} | {e}")
        if not os.path.isfile(fault[4]):
            found.append(f"NOFIT | {fault[0]} | {fault[4]}")
    return found


def write(texts: dict[str, str]) -> None:
    for file, text in texts.items():
        with open(file, "w", encoding="utf-8") as f:
            f.write(text)


def main() -> int:
    args = [a for a in sys.argv[1:] if a != "--fit"]
    wanted = args[0] if args else ""
    faults = [f for f in FAULTS if wanted in f[0]]
    wrong = unfit(faults) or ([] if faults else [f"NOFIT | no fault is named «{wanted}»"])
    print("\n".join(wrong) if wrong else f"FIT  | {len(faults)} faults fit the code", flush=True)
    if wrong or "--fit" in sys.argv:
        return 2 if wrong else 0
    missed = 0
    for fault in faults:
        name, test, cases, said = fault[0], *fault[4:]
        if test == MOUSE and not os.environ.get("DB_PORT"):
            print(f"SKIP | {name} | needs this lane's Postgres: set DB_LANE and DB_PORT", flush=True)
            missed += bool(wanted)
            continue
        texts = broken(fault)
        try:
            write({file: now for file, (_, now) in texts.items()})
            out = run(test, cases)
        finally:
            write({file: was for file, (was, _) in texts.items()})
        red = re.findall(r"^\s*(?:Assertion|Type|Reference|Syntax)?Error: .*$", out, re.M)
        pinned = [r.strip() for r in red if (test == MOUSE or "AssertionError" in r) and said in r]
        count = re.search(r"^\s*(?:Tests .*|\d+ failed)", out, re.M)
        missed += not pinned
        print(f"{'RED ' if pinned else 'MISS'} | {name} | {count.group(0).strip() if count else '-'} | {(pinned or red or ['-'])[0][:170]}", flush=True)
    return 1 if missed else 0


if __name__ == "__main__":
    sys.exit(main())
