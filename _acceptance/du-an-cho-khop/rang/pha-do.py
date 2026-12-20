#!/usr/bin/env python3
"""The red side of the record du-an-cho-khop: breaks the product on purpose, runs the case that must see it, and looks for
the sentence evals.yaml pins. Run it in a spare worktree, never in the one people work in: it edits files and puts them
back. A case counts as red only when the run fails AND its output carries the sentence.
Usage: python3 pha-do.py <folder for the outputs> [<case>...]; DB_LANE and DB_PORT as chay.sh. Exit 0 when all are red.
"""
import os
import pathlib
import re
import subprocess
import sys

HTTP = "src/modules/company-config/company-layer-http.ts"
STORE = "src/modules/company-config/store.ts"
PROJECTS = "src/modules/company-config/projects.ts"
READ = "src/modules/listings/inventory-read.ts"
TREE = "src/modules/listings/ui/geo-tree.ts"
EDIT = "src/modules/listings/ui/listing-record-edit.tsx"
SUBMIT = "src/modules/listings/ui/record-parts/draft-submit.ts"
ASSIGN = "src/modules/company-config/ui/assign-project.tsx"
PUBLIC = "src/modules/sharing/public-unit.ts"
M061 = "db/migrations/061_du_an_cho_khop.sql"
M046 = "db/migrations/046_can_cho_khop_du_an.sql"
LOAD = "db/scripts/nap-danh-muc.ts"
ADD = "src/modules/listings/add-listing.ts"
DBT = "tests/db/du-an-cho-khop.db.test.ts"


def e2e(title: str) -> list[str]:
    return ["npx", "playwright", "test", "-c", "playwright.db.config.ts", "tests/e2e-db/du-an-cho-khop.spec.ts",
            "-g", title, "--project=1440", "--reporter=list"]


def db(title: str) -> list[str]:
    return ["npx", "vitest", "run", "--config", "vitest.db.config.ts", "--coverage.enabled=false", DBT, "-t", title]


# case: (what is broken, [(file, text, text instead)], command, the pinned sentence as a pattern)
CASES = {
    "E2-khong-gui": (
        "the add sends no project",
        [(SUBMIT, '"choice" in named && named.choice ? { project: named.choice } : {}', "{}")],
        e2e("AC-1 · pick or create a project"), r"project of \S+ reads .*—.*, expected "),
    "E6-duong-doc-cu": (
        "the inventory reads no project for a unit the catalog does not have",
        [(READ, """: (projectNames.get(r.pending_subdivision_key ?? "") ??
          companyNames.get(r.pending_subdivision_id ?? ""));""", ": undefined;")],
        e2e("AC-4 · one name everywhere"), r"grid project of \S+ reads —, expected "),
    "E6-cay-bo-can": (
        "the tree leaves out a unit without a building",
        [(TREE, "  for (const [name, n] of atProject) projectOf(name).count += n;\n", "")],
        e2e("AC-4 · one name everywhere"), r"tree has no project «"),
    "E6-lot-nhan": (
        "the copy says whose project it is",
        [(PUBLIC, "`${words.project} ${unit.project}`", "`${words.project} ${unit.project} · Sàn tự tạo`")],
        e2e("AC-4 · one name everywhere"), r"customer copy carries «Sàn tự tạo»"),
    "E7-mat-chu": (
        "a failed save empties the project field",
        [(EDIT, "    const why = api.refusal?.(target.id) ?? null;\n",
          "    setProject(projectStart);\n    const why = api.refusal?.(target.id) ?? null;\n")],
        e2e("AC-5 · change it in the record"), r"typed project lost after a failed save"),
    "E7-can-danh-muc": (
        "the project of a catalog unit is open to edits",
        [(EDIT, "    target.waiting !== undefined &&\n    !target.waiting.retired &&\n", "")],
        e2e("AC-5 · change it in the record"), r"project field open on catalog unit "),
    "E9-man-gui-thieu": (
        "the dialog sends only the first of the ticked units",
        [(ASSIGN, "body: JSON.stringify({ ids: turn, ...choice })",
          "body: JSON.stringify({ ids: turn.slice(0, 1), ...choice })")],
        e2e("AC-6 · one project for three units in Settings"), r"Expected: .*Khu Rạch[\s\S]*Received: .*—"),
    "E9-khop-nham": (
        "the match reads a unit of a company project as one without a project",
        [(STORE, "waiting.filter((p) => !p.of_company)", "waiting"),
         (STORE, "set unit_key = m.unit_key, matched_at = now()",
          "set unit_key = m.unit_key, matched_at = now(), pending_subdivision_id = null"),
         (STORE, "m.subdivision_key and p.pending_subdivision_id is null", "m.subdivision_key")],
        db("AC-6 · one project for many units"), r"unit of company project X matched into Y"),
    "E9-khop-nham-sau-nap": (
        "the match after a catalog load reads a unit of a company project as one without a project",
        [(LOAD, " and p.subdivision_key is not null", ""),
         (STORE, "waiting.filter((p) => !p.of_company)", "waiting"),
         (STORE, "set unit_key = m.unit_key, matched_at = now()",
          "set unit_key = m.unit_key, matched_at = now(), pending_subdivision_id = null"),
         (STORE, "m.subdivision_key and p.pending_subdivision_id is null", "m.subdivision_key")],
        db("the match after a catalog load"), r"unit of company project X matched into Y: match after a load"),
    "E9-sau-nap-khong-khop": (
        "the match after a catalog load matches nothing",
        [(LOAD, "  for (const company of due) {", "  for (const company of due.slice(due.length)) {")],
        db("the match after a catalog load"), r"AssertionError: expected null not to be null"),
    "E9-moi-luot-mot-du-an": (
        "each turn of one press makes its own project",
        [(PROJECTS, "\n     on conflict (company_id, name_key) where retired_at is null do nothing", ""),
         (M061, "create unique index if not exists company_pending_subdivisions_one_name",
          "create index if not exists company_pending_subdivisions_one_name")],
        db("AC-6 · one project for many units"), r"3 company projects for one press"),
    "E9-bo-kiem-quyen": (
        "a BuyerAgent may assign",
        [(HTTP, 'guarded(req, "assignPendingUnitProject"', 'guarded(req, "readCompanyLayer"'),
         (M046, "  ('assignPendingUnitProject', 'ListAgent', 'company'),",
          "  ('assignPendingUnitProject', 'BuyerAgent', 'company'),\n"
          "  ('assignPendingUnitProject', 'ListAgent', 'company'),")],
        db("AC-6 · one project for many units"), r"BuyerAgent assigned a project: 200"),
    "E3-them-khong-hoi-quyen": (
        "the add takes a project without asking for the right to assign one",
        [(ADD, 'if (!("upi" in body.unit) && body.unit.project) {', "if (!body) {")],
        db("the add asks for the right to assign"), r"assigned a project through the add: 201"),
    "E5-moi-can-mot-du-an": (
        "each save of a name makes its own project",
        [(PROJECTS, "\n     on conflict (company_id, name_key) where retired_at is null do nothing", ""),
         (M061, "create unique index if not exists company_pending_subdivisions_one_name",
          "create index if not exists company_pending_subdivisions_one_name")],
        db("four spellings by two people"), r"4 company projects for one name «"),
    "E10-khong-xet-danh-muc": (
        "a save by name does not ask the catalog first",
        [(PROJECTS, "const same = (await catalogProjects(c)).filter((p) => projectNameKey(p.name) === key);",
          "const same = (await catalogProjects(c)).filter((p) => projectNameKey(p.name) === key && !key);")],
        db("AC-7 · the catalog grows"), r"units assigned again still carry the company's project"),
    "E10-luat-thu-hai": (
        "the add compares project names by itself, in small letters",
        [(ADD, "return projectNameKey(name) === projectNameKey(p.project_name ?? \"\");",
          "return name.toLowerCase() === (p.project_name ?? \"\").toLowerCase();")],
        ["python3", "_acceptance/du-an-cho-khop/rang/mot-luat-ten.py"],
        r"second project name rule at src/modules/listings/add-listing\.ts:\d+"),
    "E12-bat-buoc": (
        "the add refuses a unit without a project",
        [(SUBMIT, "  const project = \"choice\" in named",
          '  if (takesProject(s) && !("choice" in named && named.choice))\n'
          '    return { ok: false, field: "project", message: DRAFT_COPY.notChosen() };\n'
          "  const project = \"choice\" in named")],
        e2e("AC-9 · old paths stay: a unit without a project"), r"add without a project refused"),
}


def run(name: str, out: pathlib.Path) -> bool:
    what, edits, cmd, pinned = CASES[name]
    before = {f: pathlib.Path(f).read_text() for f, _, _ in edits}
    try:
        for f, old, new in edits:
            text = pathlib.Path(f).read_text()
            if text.count(old) != 1:
                print(f"{name}: the text to break is there {text.count(old)} times in {f}", file=sys.stderr)
                return False
            pathlib.Path(f).write_text(text.replace(old, new))
        done = subprocess.run(cmd, capture_output=True, text=True, env={**os.environ, "DATABASE_URL": ""})
    finally:
        for f, text in before.items():
            pathlib.Path(f).write_text(text)
    said = re.sub(r"\x1b\[[0-9;]*m", "", done.stdout + done.stderr)
    found = re.search(pinned, said)
    red = done.returncode != 0 and found is not None
    at = said.rfind("\n", 0, found.start()) + 1 if found else 0
    line = said[at:].split("\n", 1)[0].strip() if found else "the sentence is not in the output"
    lines = [f"case: {name}", f"broken: {what}", f"files: {', '.join(dict.fromkeys(f for f, _, _ in edits))}",
             f"command: {' '.join(cmd)}", f"exit: {done.returncode}", f"pinned: {pinned}", f"said: {line}",
             f"result: {'red as pinned' if red else 'NOT PROVEN'}"]
    (out / f"{name}.txt").write_text("\n".join(lines) + "\n")
    (out / f"{name}.log").write_text(said)
    print("\n".join(lines[-3:] + [lines[0], ""]), flush=True)
    return red


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__, file=sys.stderr)
        return 2
    if subprocess.run(["git", "status", "--porcelain", "--untracked-files=no"], capture_output=True, text=True).stdout:
        print("pha-do: the worktree has changes; use a clean spare one", file=sys.stderr)
        return 2
    out = pathlib.Path(sys.argv[1]).resolve()
    out.mkdir(parents=True, exist_ok=True)
    return 0 if all([run(n, out) for n in sys.argv[2:] or CASES]) else 1


if __name__ == "__main__":
    sys.exit(main())
