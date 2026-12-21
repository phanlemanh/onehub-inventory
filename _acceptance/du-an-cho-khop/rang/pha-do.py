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
NAMES = "src/modules/company-config/project-names.ts"
SUGGEST = "src/modules/company-config/ui/project-suggest.ts"
FIELD = "src/modules/company-config/ui/project-field.tsx"
CHANGE = "src/modules/listings/listings-http.ts"
M013 = "db/migrations/013_bang_can_chao.sql"
EVALS = "_acceptance/du-an-cho-khop/evals.yaml"
RANG = "_acceptance/du-an-cho-khop/rang"
DBT = "tests/db/du-an-cho-khop.db.test.ts"
# A line of an older test that E12 must see changed (tests/db/them-can.db.test.ts, row 12).
OLD_LINE = "  expect(picked.length).toBe(5);\n"


def e2e(title: str) -> list[str]:
    return ["npx", "playwright", "test", "-c", "playwright.db.config.ts", "tests/e2e-db/du-an-cho-khop.spec.ts",
            "-g", title, "--project=1440", "--reporter=list"]


def db(title: str) -> list[str]:
    return ["npx", "vitest", "run", "--config", "vitest.db.config.ts", "--coverage.enabled=false", DBT, "-t", title]


def unit(file: str, title: str) -> list[str]:
    return ["npx", "vitest", "run", "--coverage.enabled=false", f"tests/{file}", "-t", title]


# case: (what is broken, [(file, text, text instead)], command, the pinned sentence as a pattern)
CASES = {
    "E1-so-co-dau": (
        "project names are compared with their marks",
        [(NAMES, "(name: string): string => fold(name);", "(name: string): string => name.trim().toLowerCase();")],
        unit("du-an-cho-khop.test.ts", "project search"), r"«[^»]+» found none, expected "),
    "E1-bo-gan-giong": (
        "no project is near another",
        [(NAMES, "want.length < NEAR_FROM\n", "want.length >= 0\n")],
        unit("du-an-cho-khop.test.ts", "project search"), r"near name «[^»]+» not asked"),
    "E1-dao-nguon": (
        "the company's projects come first",
        [(NAMES, 'Number(a.option.source === "company") - Number(b.option.source === "company")',
          'Number(b.option.source === "company") - Number(a.option.source === "company")')],
        unit("du-an-cho-khop.test.ts", "project search"), r"company project listed before the catalog"),
    "E1-gop-trung-ten": (
        "two catalog projects of one name are one",
        [(NAMES, "exact: same.map((p) => p.option)", "exact: same.slice(0, 1).map((p) => p.option)")],
        unit("du-an-cho-khop.test.ts", "project search"), r"1 row for 2 catalog projects named «"),
    "E2-khong-gui": (
        "the add sends no project",
        [(SUBMIT, '"choice" in named && named.choice ? { project: named.choice } : {}', "{}")],
        e2e("AC-1 · pick or create a project"), r"project of \S+ reads .*—.*, expected "),
    "E3-hai-tin-mo": (
        "the add does not ask whether the catalog unit it found has an open listing",
        [(ADD, "  if (open) return", "  if (open && !ref) return"),
         (M013, "create unique index listing_units_one_open", "create index listing_units_one_open")],
        db("AC-2 · the unit carries the project"), r"2 open listings on one catalog unit"),
    "E3-giu-du-an-cu": (
        "an add with another project is saved and the unit keeps its own",
        [(ADD, "  if (!(await inProject(c, unit, project)))\n", "  if (!(await inProject(c, unit, project)) && !id)\n")],
        db("AC-2 · the unit carries the project"), r"unit kept A while the save said ok"),
    "E3-mo-coi": (
        "the add writes the project in a transaction of its own",
        [(ADD, "        let outcome: Outcome;\n",
          "        const given = \"upi\" in body.unit ? undefined : body.unit.project;\n"
          "        if (given) await deps.withCompany(door.pool, door.ctx, (c) => resolveProject(c, given));\n"
          "        let outcome: Outcome;\n")],
        db("AC-2 · the unit carries the project"), r"orphan company project .+ after a failed add"),
    "E3-bo-gia-tri": (
        "the typed values do not follow the catalog unit the code turned out to be",
        [(ADD, "    if (\"upi\" in placed) {", "    if (!placed) {")],
        db("AC-2 · the unit carries the project"), r"typed values dropped by a saved add"),
    "E4-tao-khi-chon": (
        "a new project is made when its row is chosen",
        [(FIELD, "    if (row.kind === \"retry\") retry();\n",
          "    if (row.kind === \"pick\" && row.pick.kind === \"new\")\n"
          "      void fetch(\"/api/v1/catalog/projects\", { method: \"POST\" });\n"
          "    if (row.kind === \"retry\") retry();\n")],
        unit("du-an-cho-khop-o.test.tsx", "ask before creating"), r"1 write before save, expected 0"),
    "E4-bo-cau-hoi": (
        "near names are shown without their question",
        [(SUGGEST, "near.length ? PROJECT_COPY.isItThis : null", "null")],
        unit("du-an-cho-khop-o.test.tsx", "ask before creating"), r"near names shown without the question"),
    "E4-cau-khop-luon": (
        "the dialog promises a match for any project",
        [(ASSIGN, "now.choice !== undefined && \"subdivisionKey\" in now.choice", "now.choice !== undefined")],
        unit("du-an-cho-khop-gan.test.tsx", "AC-6 · the assign dialog uses the project field"),
        r"match sentence shown for a company project"),
    "E4-khac-khoi": (
        "the project field draws its rows its own way",
        [(FIELD, "                  <AutocompleteItem\n", "                  <AutocompleteItem\n                    className=\"py-4\"\n")],
        unit("du-an-cho-khop-o.test.tsx", "ask before creating"), r"the two fields are drawn differently"),
    "E5-khong-xet-danh-muc": (
        "a new name is made without asking the catalog",
        [(PROJECTS, "  if (known) return known;", "  if (known && !name) return known;")],
        db("AC-3 · one project per name"), r"company project made for catalog name "),
    "E5-lay-cai-dau": (
        "the first of two catalog projects of one name is taken",
        [(PROJECTS, "  if (same.length > 1) return", "  if (same.length > 2) return")],
        db("AC-3 · one project per name"), r"picked 1 of 2 catalog projects named «"),
    "E5-goi-y-trong": (
        "a project no unit carries any more is still found",
        [(PROJECTS, "where u.pending_subdivision_id = s.id and u.retired_at is null)", "where u.pending_subdivision_id = s.id)")],
        db("AC-3 · one project per name"), r"empty project «.+» still suggested"),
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
    "E6-nham-ban-chep": (
        "the copy of a unit without a project says another unit's",
        [(PUBLIC, "project: text(listing.subdivisionName),", "project: text(listing.subdivisionName) ?? \"[MAU] Đồng Lúa Xanh\",")],
        e2e("AC-4 · one name everywhere"), r"projects in the copy of \S+"),
    "E7-mat-chu": (
        "a failed save empties the project field",
        [(EDIT, "    const why = api.refusal?.(target.id) ?? null;\n",
          "    setProject(projectStart);\n    const why = api.refusal?.(target.id) ?? null;\n")],
        e2e("AC-5 · change it in the record"), r"typed project lost after a failed save"),
    "E7-can-danh-muc": (
        "the project of a catalog unit is open to edits",
        [(EDIT, "    target.waiting !== undefined &&\n    !target.waiting.retired &&\n", "")],
        e2e("AC-5 · change it in the record"), r"project field open on catalog unit "),
    "E7-nguoi-khong-duoc-gan": (
        "whoever edits the record may give the unit a project",
        [(EDIT, '    permitted("assignPendingUnitProject");', "    true;")],
        e2e("AC-5 · change it in the record"), r"project field open for BuyerAgent"),
    "E8-hai-lien-ket": (
        "the change keeps the old link and the database lets a unit carry two",
        [(STORE, "set subdivision_key = $2, pending_subdivision_id = $3::uuid",
          "set subdivision_key = coalesce($2, subdivision_key), pending_subdivision_id = $3::uuid"),
         (M061, "check (pending_subdivision_id is null or (subdivision_key is null and unit_key is null))", "check (true)")],
        db("AC-5 · the unit changes, once"), r"unit carries 2 projects after a change"),
    "E8-bo-kiem-quyen": (
        "whoever changes a listing may change its project",
        [(CHANGE, "        if (project !== undefined) {\n", "        if (project !== undefined && !req) {\n"),
         (M046, "  ('assignPendingUnitProject', 'ListAgent', 'company'),",
          "  ('assignPendingUnitProject', 'BuyerAgent', 'company'),\n  ('matchPendingUnits', 'BuyerAgent', 'company'),\n"
          "  ('assignPendingUnitProject', 'ListAgent', 'company'),")],
        db("AC-5 · the unit changes, once"), r"BuyerAgent changed the project: 200"),
    "E8-hai-giao-dich": (
        "the project is written in a transaction of its own, before the listing",
        [(CHANGE, 'import { recordOwnerCall } from "./owner-calls";',
          'import { recordOwnerCall } from "./owner-calls";\n'
          'import { resolveProject } from "@/modules/company-config/server";'),
         (CHANGE, "        const at = (deps.now?.() ?? new Date()).toISOString();\n        const custom",
          "        if (project) await deps.withCompany(door.pool, door.ctx, (c) => resolveProject(c, project));\n"
          "        const at = (deps.now?.() ?? new Date()).toISOString();\n        const custom")],
        db("AC-5 · the unit changes, once"), r"project written while the listing was refused"),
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
    "E10-danh-sach-dong-san": (
        "the search knows a closed list of catalog projects",
        [(PROJECTS, "    const catalog = await catalogProjects(c);", "    const catalog: ProjectOption[] = [];")],
        db("AC-7 · the catalog grows"), r"catalog project .+ not offered after the load"),
    "E11-noi-cheo-san": (
        "the link to a project does not say whose project it is",
        [(M061, "foreign key (pending_subdivision_id, company_id) references company_pending_subdivisions (id, company_id)",
          "foreign key (pending_subdivision_id) references company_pending_subdivisions (id)")],
        db("AC-8 · link stays in the company"), r"unit of B linked to a project of A"),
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
    "E12-sua-bai-cu": (
        "a line of an older test is changed",
        [("tests/db/them-can.db.test.ts", OLD_LINE, OLD_LINE.replace("toBe(5)", "toBe(6)"))],
        ["bash", "-c", f"python3 {RANG}/bai-cu.py \"$(sed -n 's/^BASE=//p' {RANG}/chay.sh)\""],
        r"old test line changed outside the table: tests/db/them-can\.db\.test\.ts:\d+"),
    "E12-cau-khong-ca": (
        "the record pins a sentence no break says",
        [(EVALS, "Chiều đỏ: so chữ không bỏ dấu cho", "Chiều đỏ: một câu mới cho 'a sentence nobody proved'; so chữ không bỏ dấu cho")],
        ["python3", f"{RANG}/cau-do.py"], r"no break of E1 says «a sentence nobody proved»"),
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
    # A sentence quoted in the code excerpt of a failure is not the failure: drop those lines.
    said = re.sub(r"(?m)^\s*>?\s*\d+ \|.*\n?", "", said)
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
