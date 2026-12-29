#!/usr/bin/env python3
"""The faults of the row, one at a time: each is put into a copy of the checkout, one test file is run for the cases named,
and it must turn red with its own sentence. What does not turn red is a test that measures nothing.

    python3 -I _acceptance/hop-hoi-mot-cach-tra-loi/rang/pha.py [--fit] [part of a criterion or a name]

Every fault asked for is first checked against the code: one that no longer fits, or names a file that is not there, stops
the run before any test (exit 2). --fit stops after that check. Exit 0 every fault red as said, 1 not.
"""
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from copy_of_repo import ROOT, copy_of_repo, edited, swap  # noqa: E402

OWN = "src/components/candidate/own-press.ts"
CHANGE = "src/components/candidate/use-change.tsx"
LOCK = "src/app/(app)/settings/members/member-dialogs.tsx"
UNDO = "src/app/(app)/settings/handover/handover-dialog.tsx"
UNLINK = "src/modules/company-config/ui/link-project.tsx"
TWICE = "tests/hop-hoi/cu-hai.test.tsx"
WAY = "src/components/candidate/way-back.ts"
END = "src/app/(app)/ways-back-end.tsx"
NOTIFY = "src/components/templates/notify.ts"
BACK = "tests/hop-hoi/way-back.test.tsx"
ENDS = "tests/hop-hoi/ways-back-end.test.tsx"
FORM = "src/components/candidate/form-dialog.tsx"
HAND = "src/app/(app)/settings/handover/handover-screen.tsx"
MEMBERS = "src/app/(app)/settings/members/members-screen.tsx"
LAYER = "src/modules/company-config/ui/layer-screen.tsx"
BOX = "src/modules/company-config/ui/layer-dialogs.tsx"
ASSIGN = "src/modules/company-config/ui/assign-project.tsx"
CONTACTS = "src/modules/contacts/ui/contacts-grid.tsx"
AGAIN = "tests/hop-hoi/mo-lai.test.tsx"
NEVER = "tests/hop-hoi/khong-mo-lai.test.tsx"
SAVED = "tests/hop-hoi/luu-xong.test.tsx"
LISTINGS = "src/modules/listings/ui/"
VIEW, VIEWS, SAVE, RENAME = (LISTINGS + f for f in ("view-name-dialog.tsx", "saved-view-api.ts", "save-view-buttons.tsx", "saved-view-menu.tsx"))
WAYS, WAYS_OF, TARGET = (LISTINGS + f for f in ("ways-back.tsx", "ways-back-context.ts", "record-parts/box-target.ts"))
KEEPER, MOVE = (LISTINGS + "record-parts/" + f for f in ("keeper-change.tsx", "draft-move.tsx"))
PAGE = "tests/hop-hoi/bang-hang.test.tsx"
BANNER = "src/components/templates/screen-banner.tsx"
ROLES = "tests/hop-hoi/doi-vai.test.tsx"
SOONER = "tests/hop-hoi/mo-truoc.test.tsx"
ELSEWHERE = "tests/hop-hoi/khac-cho.test.tsx"
EVERY = "tests/hop-hoi/canh.test.ts"
REPORT = "src/modules/listings/ui/report-unit-error.tsx"
CODE = "src/components/candidate/code-dialog.tsx"
GUARD = "            {...answering.guard}\n"
ANSWERED = "answered by the press that opened it: "



def both(*edits):
    def edit(text: str) -> str:
        for one in edits:
            text = one(text)
        return text

    return edit


def every(old: str, new: str, times: int):
    """Swaps every place `old` is written: there must be exactly `times` of them."""
    def edit(text: str) -> str:
        found = text.count(old)
        if found != times:
            raise ValueError(f"{found} places, not {times}, hold {old!r}")
        return text.replace(old, new)
    return edit


def inside(start: str, old: str, new: str):
    """Swaps the first `old` after `start`, both of which must be there."""
    def edit(text: str) -> str:
        at = text.find(start)
        there = text.find(old, at) if at >= 0 else -1
        if there < 0:
            raise ValueError(f"no {old!r} after {start!r}")
        return text[:there] + new + text[there + len(old):]
    return edit


#: the way in, the file and the edit that lets go of its words once it was left
LOST = [
    ("Mời thành viên", MEMBERS, swap(" onLeft={invite.offer} />", " />")),
    ("Bàn giao", HAND, inside("<HandoverDialog", "                  onLeft={way.offer}\n", "")),
    ("Nhãn riêng: thêm", LAYER, inside("function headButton", " onLeft={ways.labels.offer}", "")),
    ("Nhãn riêng: sửa", LAYER, inside("function editDialog", "          onLeft={ways.labels.offer}\n", "")),
    ("Trường riêng: thêm", LAYER, inside("function headButton", " onLeft={ways.fields.offer}", "")),
    ("Trường riêng: sửa", LAYER, inside("function editDialog", "          onLeft={ways.fields.offer}\n", "")),
    ("Cách viết khác: thêm", LAYER, inside("function headButton", "            onLeft={ways.aliases.offer}\n", "")),
    ("Cách viết khác: sửa", LAYER, inside("function editDialog", "          onLeft={ways.aliases.offer}\n", "")),
    ("Đổi tên mẫu nhập", LAYER, swap("          onLeft={ways.templates.offer}\n", "")),
    ("Gán dự án cho nhiều căn", ASSIGN, swap("    onLeft: way?.offer,\n", "")),
    ("Nối dự án", UNLINK, inside("key={opened.id}", "            onLeft={way.offer}\n", "")),
    ("Gộp liên hệ", CONTACTS, inside("<MergeDialog", "          onLeft={merge.offer}\n", "")),
    ("Đổi vai", MEMBERS, swap("    onLeft: roles.offer,\n", "")),
    ("Góc nhìn: lưu", SAVE, swap("        onLeft={ways?.view}\n", "")),
    ("Góc nhìn: lưu thành góc nhìn mới", SAVE, swap("        onLeft={ways?.view}\n", "")),
    ("Góc nhìn: đổi tên", RENAME, swap("          onLeft={ways?.view}\n", "")),
    ("Đổi người giữ căn", KEEPER, swap("if (!ways || OVER.has(outcome.kind))", "if (true)")),
    ("Gắn sang căn khác", MOVE, swap("if (!ways || over)", "if (true)")),
]
FORMS = [name for name, _, _ in LOST if name not in ("Gộp liên hệ", "Đổi người giữ căn")]


def of(name: str, cases: str) -> str:
    return f"{name}.*{cases}"


# criterion, name, {file: edit}, test file, cases (-t), a piece of the red sentence
FAULTS = [
    ("AC-1", "the notice leaves by itself", {NOTIFY: swap("      duration: Number.POSITIVE_INFINITY,\n", "")}, BACK, "", "the way back left by itself"),
    ("AC-1", "the notice outlives its screen", {WAY: swap("      for (const id of ids) drop(id);\n", "      void ids;\n")}, BACK, "",
     "the way back leads nowhere"),
    ("AC-1", "a button for a screen that is gone", {WAY: both(swap("if (!mine.current || since !== turn) {", "if (since !== turn) {"), swap("mine.current.add(id)", "mine.current?.add(id)")),
     }, BACK, "after its screen is gone", "the way back leads nowhere"),
    ("AC-4", "opened without asking", {WAY: swap("        leaveOpenRecord(() => {", "        ((go: () => void) => (void leaveOpenRecord, go()))(() => {")},
     BACK, "dang-go", "typed words dropped by the way back"),
    ("AC-5", "opened though the record is gone", {WAY: swap("if (still === false) {", "if (still === false && !name) {")}, BACK, "ban-ghi-doi",
     "an empty box for a record that is gone"),
    ("AC-6", "kept in the browser's store", {WAY: swap("      held.set(id, ", "      sessionStorage.setItem(id, JSON.stringify(draft));\n      held.set(id, ")},
     BACK, "bo-nho", "unsaved words kept on the device"),
    ("AC-6", "kept through another screen", {END: swap("[pathname, owner]", "[owner]")}, ENDS, "", "words of another screen are still kept"),
    ("AC-6", "kept through another company", {END: swap("[pathname, owner]", "[pathname]")}, ENDS, "", "words of another company are still kept"),
    ("AC-6", "kept through a sign-out elsewhere", {END: swap("  useEffect(() => onSessionChanged(dropWaysBack), []);\n", "  void onSessionChanged;\n")}, ENDS, "",
     "words of another session are still kept"),
    ("AC-7", "the shared box takes any press", {CHANGE: swap(GUARD, "")}, TWICE, "cu-hai", ANSWERED + "taking a row out of a list"),
    ("AC-7", "the shared box counts from the screen's own coming", {CHANGE: swap("useOwnPress(pending !== null)", "useOwnPress(true)")}, TWICE, "cu-hai",
     ANSWERED + "the second time"),
    ("AC-7", "locking a member takes any press", {LOCK: swap("      submitLabel={lock.confirmLock}\n      irreversible={member.userId}\n",
     "      submitLabel={lock.confirmLock}\n")}, TWICE, "cu-hai", ANSWERED + "locking a member"),
    ("AC-7", "taking a handover back takes any press", {UNDO: swap("      irreversible={last.id}\n", "")}, TWICE, "cu-hai",
     ANSWERED + "taking a handover back"),
    ("AC-7", "taking a link back takes any press", {UNLINK: swap("      irreversible={project.id}\n", "")}, TWICE, "cu-hai",
     ANSWERED + "taking a project's link back"),
    ("AC-7", "only the keys go through", {OWN: swap("          if (key(e)) e.preventDefault();\n", "")}, TWICE, "cu-hai", "'Enter at 0 px'"),
    ("AC-7", "half a second", {OWN: swap("OWN_PRESS_MS = 600", "OWN_PRESS_MS = 500")}, TWICE, "590 ms", ANSWERED),
    ("AC-8", "the way out is held too", {CHANGE: swap('<DialogClose render={<Button variant="outline" />}>',
     '<DialogClose render={<Button variant="outline" {...answering.guard} />}>')}, TWICE, "cu-that", "the way out was held"),
    ("AC-8", "seven tenths of a second", {OWN: swap("OWN_PRESS_MS = 600", "OWN_PRESS_MS = 700")}, TWICE, "610 ms after",
     "a press of its own is lost"),
] + [
    ("AC-1", f"{name}: the words go with the box", {file: edit}, AGAIN, of(f"{name}", "left by Thôi, down"),
     f"words lost after a refused save: {name}")
    for name, file, edit in LOST
] + [
    ("AC-1", f"{name}: words given back count as saved", {FORM: swap("    resumed ||\n", "")}, AGAIN, of(name, "left by Thôi, down"),
     f"left without asking: {name}")
    for name in FORMS
] + [
    ("AC-1", "the options are weighed against what the box began from", {BOX: swap("start?.draft.options ?? null", "null")}, AGAIN,
     of("Trường riêng: sửa", "left by Thôi, down"), "words lost after a refused save: Trường riêng: sửa"),
    ("AC-2", "a way back whatever the refusal", {WAY: swap("![401, 403, 404].includes(status)", "status > 0")}, NEVER,
     "khong-mo-lai: (Mời|Nhãn riêng: sửa|Gán)", "a way back that cannot work: "),
    ("AC-2", "a way back to a handover that is over", {UNDO: swap("canSendAgain(res.status) && !OVER.has(code)", "canSendAgain(res.status)")}, NEVER,
     "khong-mo-lai: Bàn giao", "a way back that cannot work: Bàn giao, đã mở khoá"),
    ("AC-2", "a way back to a link that is made", {UNLINK: swap("!answer.refused && !answer.over", "!answer.over")}, NEVER,
     "khong-mo-lai: Nối", "a way back that cannot work: Nối dự án, "),
    ("AC-2", "a way back to a merge that is not allowed", {CONTACTS: swap("!onLeft || MERGE_OVER.has(result.why)", "!onLeft")}, NEVER,
     "khong-mo-lai: Gộp", "a way back that cannot work: Gộp liên hệ, "),
    ("AC-3", "the invite keeps its words once sent", {LOCK: inside("export function InviteDialog", "    setEmail(\"\");\n", "")}, SAVED,
     "luu-xong: Mời.*left while", "old words in a new box: Mời thành viên"),
    ("AC-3", "the rest is cut from the ticks of now", {ASSIGN: swap("ids={stillThere(back.draft.ids, rowIds)}", "ids={ticked}")}, SAVED,
     "450", "a unit was never sent"),
    ("AC-3", "the rest forgets what was done", {ASSIGN: swap("const rest = ids.slice(at.sent);", "const rest = ids.slice(at.sent + 1);")}, SAVED,
     "450", "to contain '250 căn'"),
    ("AC-5", "a box for a row that is gone", {BOX: every("has((await res.json()) as CompanyLayer)", "has((await res.json()) as CompanyLayer) || true", 1)},
     NEVER, "ban-ghi-doi: Nhãn", "an empty box for a record that is gone: Nhãn riêng: sửa"),
    ("AC-5", "the list of now goes as the list it was made over", {BOX: swap("    start?.draft.options ?? null,\n",
     "    start?.draft.options ? { text: start.draft.options.text, shown: editing!.options, kept: editing!.options } : null,\n")},
     NEVER, "someone else", "overwrote another person"),
    ("AC-1", "the way back forgets which record the box stood in", {WAYS: every("    openRecordAsked(left.draft.record);\n", "", 2)}, PAGE,
     "the record was closed", "the box opened again"),
    ("AC-1", "the way back stays in the record that is open", {WAYS: every("    openRecordAsked(left.draft.record);\n", "", 2)}, PAGE,
     "another record is open", "the box opened again"),
    ("AC-1", "a keeper chosen goes without asking", {KEEPER: swap("askBeforeDiscard={ready", "askBeforeDiscard={false && ready")}, AGAIN,
     "mo-lai: Đổi người.*Thôi, down", "left without asking: Đổi người giữ căn"),
    ("AC-1", "a view opened again is saved as an empty one", {SAVE: swap("\"save\", view, name", "\"save\", view: null, name")}, PAGE,
     "a view", "another arrangement was saved"),
    ("AC-1", "the banner without its button", {BANNER: swap("{banner.press ? (", "{false && banner.press ? (")}, ROLES,
     "nobody presses", "no way back in the banner"),
    ("AC-1", "the way back in the network notice", {LOCK: swap("      notifyResult({ message, stay });\n",
     "      notifyScreenStaying({ message: unknown.message }, stay);\n      window.addEventListener(\"online\", () => clearScreenBanner());\n")}, ROLES,
     "the network went", "the way back left with the network notice"),
    ("AC-1", "a save of something else takes the banner down", {BANNER: swap("if (current?.kind === \"save-failed\") clearScreenBanner", "clearScreenBanner")}, ROLES,
     "another save on the screen", "a save of something else took the banner down"),
    ("AC-1", "the banner gives way and nothing goes on", {NOTIFY: swap("    notifyResult({ message: sentences(notice), stay });\n", "")}, ROLES,
     "the banner is needed", "the way back is gone with the banner"),
    ("AC-1", "the roles chosen are lost from the list", {MEMBERS: swap("(onAgain() ? undefined : setOpen(\"roles\"))", "setOpen(\"roles\")")}, ROLES,
     "opened from the list", "the roles chosen are lost"),
    ("AC-2", "a way back to roles another person changed", {LOCK: inside("COPY.rolesNotSaved(member.name, labels.changeRoles)", "over: true", "over: false")}, NEVER,
     "khong-mo-lai: Đổi vai", "a way back that cannot work: Đổi vai, vai vừa bị người khác đổi"),
    ("AC-5", "the roles are compared with those of now", {LOCK: swap("useState<Role[]>(again?.draft.seen ?? member.roles)", "useState<Role[]>(again ? [\"TeamLead\"] : member.roles)")}, AGAIN,
     "mo-lai: Đổi vai.*Thôi, down", "another send than the first"),
    ("AC-6", "the banner outlives the session", {WAY: swap("notice?.away()", "void 0")}, ROLES,
     "the session or the company", "the words are still on the page"),
    ("AC-9", "a box that says nothing", {VIEW: swap('      box="typed"\n', "")}, EVERY, "the product as it is", "does not say how it keeps words or takes an answer (box): " + VIEW),
    ("AC-9", "a question that does not wait", {UNLINK: swap("      irreversible={project.id}\n", "")}, EVERY, "the product as it is",
     "does not wait for it to be read (irreversible): " + UNLINK),
    ("AC-9", "exempt with no reason", {REPORT: swap("nothing is sent to the server: the words are copied or handed on at once", "")}, EVERY,
     "the product as it is", "exempt without a reason: " + REPORT),
    ("AC-9", "a second box by hand", {CODE: swap('data-slot="code-dialog">', 'data-slot="code-dialog"><DialogContent />')}, EVERY,
     "the product as it is", "a box built straight from the library: " + CODE),
    ("AC-2", "a way back to a view after signing out", {VIEWS: swap(", over: true }", " }")}, NEVER,
     "khong-mo-lai: Góc.*hết phiên", "a way back that cannot work: Góc nhìn: lưu, hết phiên"),
    ("AC-2", "a way back to a view that may not be saved", {VIEW: swap("!onLeft || error === \"refused\"", "!onLeft")}, NEVER,
     "khong-mo-lai: Góc.*thiếu quyền", "a way back that cannot work: Góc nhìn: đổi tên, thiếu quyền"),
    ("AC-2", "a way back to a keeper who may not be changed", {KEEPER: swap("OVER.has(outcome.kind)", "false")}, NEVER,
     "khong-mo-lai: Đổi người", "a way back that cannot work: Đổi người giữ căn, thiếu quyền"),
    ("AC-2", "a way back to a move that is not allowed", {MOVE: swap("!ways || over", "!ways")}, NEVER,
     "khong-mo-lai: Gắn", "a way back that cannot work: Gắn sang căn khác, thiếu quyền"),
    ("AC-4", "the way back drops what is typed in another record", {WAY: every("leaveOpenRecord(", "((go: () => void) => go())(", 1)}, PAGE,
     "typing in another", "typed words dropped without asking"),
    ("AC-4", "a box left open comes back with the next record", {TARGET: swap("target === at) open(null)", "target === at) void 0")}, PAGE,
     "the page was left|Back closed", "a box came back by itself"),
    ("AC-5", "the keeper is read again when the box comes back", {KEEPER: swap("return { keeper: from, agents", "return { keeper: read?.keeper ?? from, agents")}, PAGE,
     "someone else", "the other's change was written over"),
    ("AC-5", "a box for a listing that is gone", {WAYS_OF: swap("=== 404 ? false : null", "=== 404 ? null : null")}, NEVER,
     "ban-ghi-doi: (Đổi người|Gắn)", "an empty box for a record that is gone: Đổi người giữ căn"),
    ("AC-5", "a box for a view that is gone", {VIEWS: swap(".some((v) => v.id === id)", ".every(() => true)")}, NEVER,
     "ban-ghi-doi: Góc", "an empty box for a record that is gone: Góc nhìn: đổi tên"),
    ("AC-5", "a way back to a unit that left the grid", {WAYS: swap("row.id === record)\n        ? false", "row.id === record)\n        ? true")}, PAGE,
     "no longer on the grid", "nobody says the unit is gone"),
    ("AC-1", "one box's late answer closes another", {UNDO: swap("        if (still()) {\n          setOpen(false);", "        {\n          setOpen(false);")}, SAVED,
     "two people", "words lost to the answer of another box"),
    ("AC-1", "a notice that names nothing", {ASSIGN: swap("`${units}: ${r.error === C.assignFailed ? C.failedLater : r.error}`", "r.error")}, AGAIN,
     "mo-lai: Gán dự án.*Thôi, down", "to contain '1 căn'"),
    ("AC-1", "a chosen keeper dropped while the list is read", {KEEPER: swap("again ? asLeft(null, again.draft) : \"loading\"", "\"loading\"")}, PAGE,
     "left again before the list is read", "expected [] to deeply equal"),
    ("AC-1", "the notice takes the focus from the box", {WAY: swap("          leaveNotice();\n", "")}, BACK,
     "keeps the focus", "the focus went behind the box"),
    ("AC-1", "a server that never answers", {WAY: swap("await Promise.race([there().catch(() => null), unknown()])", "await there().catch(() => null)")}, BACK,
     "never answers", "the way back is dead"),
    ("AC-4", "a box over the one opened meanwhile", {WAY: swap("if (there && document.querySelector(OPEN_BOX)) return;", "")}, BACK,
     "another box opened while", "a box over the one being filled in"),
    ("AC-5", "a move sent over what someone else changed", {MOVE: swap("        seen: seen.current,\n", "")}, PAGE,
     "changed by someone else meanwhile: said, and nothing sent", "the other's change was written over"),
    ("AC-5", "a keeper told of is still refused", {KEEPER: swap("told ? now!.keeper : ready.keeper", "ready.keeper")}, PAGE,
     "the way back saves from there", "a way back that can never save"),
    ("AC-5", "a unit nobody keeps now is still refused", {KEEPER: swap('(now.keeper?.name ?? "") === outcome.name', "now.keeper?.name === outcome.name")}, PAGE,
     "nobody keeps it now", "a unit nobody keeps can never be given"),
    ("AC-1", "roles sent go into the box opened since", {LOCK: swap("if (shown && (mine || over || !onLeft))", "if (shown)")}, ROLES,
     "opened before the answer, and the (server|last)", "the box opened since speaks of a save it did not send"),
    ("AC-1", "roles lost with the line go into the box opened since", {LOCK: swap("onScreen.current && (still() || !onLeft)", "onScreen.current")}, ROLES,
     "opened before the answer, and the line", "the box opened since speaks of a save it did not send"),
    ("AC-1", "«no network» outlives the way back", {LOCK: swap("        if (put && put !== before && getScreenBanner() === put) clearScreenBanner();\n", "")}, ROLES,
     "never went offline", "«no network» stands though the box is open again"),
    ("AC-1", "a box opened since takes another's answer", {BOX: swap("if (!still()) {\n        const message", "if (false) {\n        const message")}, SOONER,
     "mo-truoc: Nhãn riêng: thêm", "the box opened since speaks of a save it did not send: Nhãn riêng: thêm"),
    ("AC-7", "a press too early closes the box", {CHANGE: swap(GUARD, GUARD + "            onPointerDown={() => close(false)}\n")}, TWICE,
     "cu-hai", "the box went away: "),
    ("AC-1", "the words of the Inventory go with its grid", {"src/app/(app)/inventory/page.tsx": swap("      <InventoryWaysBack\n", "      <InventoryWaysBack\n        key={String(status)}\n")}, ELSEWHERE,
     "another view or place", "the words are lost with the view"),
    ("AC-1", "the words of the Contacts go with their grid", {CONTACTS: swap("useContext(MergeWay) ?? alone", "useContext(MergeWay) ? alone : alone")}, ELSEWHERE,
     "another type", "the words are lost with the type"),
    ("AC-5", "a unit taken meanwhile is told as a server that failed", {MOVE: swap('outcome === "fault" && refusal ? "refused" : outcome', "outcome")}, PAGE,
     "was taken by someone else", "the box does not say the unit was taken"),
    ("AC-12", "the record beside the grid hides the notice", {NOTIFY: swap("[aria-modal=false],", "")}, "tests/hop-hoi/notice-regions.test.tsx",
     "beside the grid", "expected true to be false"),
]


def run(root: str, file: str, cases: str) -> str:
    done = subprocess.run(
        ["nice", "npx", "vitest", "run", file, "-t", cases, "--reporter=default", "--coverage.enabled=false", "--maxWorkers=1"],
        cwd=root, capture_output=True, text=True, env=dict(os.environ, NO_COLOR="1", DATABASE_URL=""),
    )
    return re.sub(r"\x1b\[[0-9;]*m", "", done.stdout + done.stderr)


def said(out: str) -> str:
    """What the red cases say themselves: neither their names nor the source printed around the line that failed. A list
    that should be empty says it below, one line for each thing found."""
    return "\n".join(re.findall(r"^\s*(?:→ )?\w*Error: .*|^\+   \".*", out, re.M))


def main() -> int:
    args = [a for a in sys.argv[1:] if a != "--fit"]
    asked = [f for f in FAULTS if not args or args[0] in f[0] or args[0] in f[1]]
    if not asked:
        print(f"no fault named {args[0]}")
        return 2
    for _, name, edits, file, _, _ in asked:
        edited(edits)
        if not os.path.isfile(os.path.join(ROOT, file)):
            print(f"NOFIT | {name} | no test file {file}")
            return 2
    print(f"{len(asked)} faults fit the code")
    if "--fit" in sys.argv:
        return 0

    def one(fault) -> bool:
        ac, name, edits, file, cases, sentence = fault
        with copy_of_repo(edits) as root:
            out = run(root, file, cases)
        count = re.search(r"^\s*Tests\s+(\d+) failed", out, re.M)
        ok = bool(count) and sentence in said(out)
        print(f"{'RED ' if ok else 'BAD '} | {ac} | {name} | {count[1] if count else 0} red | {sentence}", flush=True)
        if not ok:
            print(out[-1200:])
        return ok

    with ThreadPoolExecutor(int(os.environ.get("AT_ONCE", "3"))) as pool:
        done = list(pool.map(one, asked))
    print(f"{sum(done)} of {len(done)} faults red with their own sentence")
    return 0 if all(done) else 1


if __name__ == "__main__":
    sys.exit(main())
