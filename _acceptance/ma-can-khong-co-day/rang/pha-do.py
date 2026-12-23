#!/usr/bin/env python3
"""The red side of the record ma-can-khong-co-day: breaks the product on purpose, runs the case that must see it, and
looks for the sentence evals.yaml pins. A case counts as red only when the run fails AND its output carries the sentence.
Every case works in its own copy of the tree under a temporary folder, so the worktree people work in is never edited;
unit cases run three at a time, database and browser cases one at a time (they share one
Postgres).
Usage: python3 pha-do.py <folder for the outputs> [unit|db|web|<case>...]; DB_LANE and DB_PORT as chay.sh.
Exit 0 when all are red.
"""
import concurrent.futures
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

FILE = "src/modules/catalog/catalog-file.ts"
CODE = "src/modules/catalog/unit-code.ts"
RESOLVE = "src/modules/catalog/resolve.ts"
STORE = "src/modules/company-config/store.ts"
HOLD = "src/modules/company-config/match-hold.ts"
LOAD = "db/scripts/nap-danh-muc.ts"
M068 = "db/migrations/068_can_khong_co_day.sql"
TREE = "src/modules/listings/ui/geo-tree.ts"
ROWS = "src/modules/listings/ui/inventory-rows.ts"
VIEW = "src/app/(app)/inventory-view.ts"
CARD = "src/modules/listings/ui/listing-record.tsx"
COMPARE = "src/modules/listings/comparables-read.ts"
REGION = "src/components/candidate/data-region.tsx"
NAMES = "src/modules/listings/unit-codes.ts"
REPORT = "src/modules/listings/messages.ts"
GUESS = "src/modules/listings/field-set.ts"
WIZARD = "src/modules/imports/ui/import-wizard.tsx"
ADD_ROW = "src/modules/listings/ui/add-row.tsx"
LAYER = "src/modules/company-config/ui/layer-screen.tsx"
PUBLIC = "src/modules/sharing/public-unit.ts"
T = "tests/ma-can-khong-co-day"
DBT = "tests/db/ma-can-khong-co-day.db.test.ts"
GUARD = "tests/db/mot-can-mot-lan-chao.db.test.ts"
LOCK = "tests/db/khoa-khop-can.db.test.ts"
LOCK_UNIT = "tests/khoa-khop-can.test.ts"
WORDS = "tests/khoa-khop-can-doi.test.tsx"
ADD = "src/modules/listings/add-listing.ts"
SAVE = "src/modules/listings/listings-http.ts"
KINDS = ("unit", "db", "web")
WEB = "tests/e2e-db/ma-can-khong-co-day.spec.ts"
OLD = "tests/ma-can-thap-tang.test.ts"


ROOT = pathlib.Path(__file__).resolve().parents[3]


def unit(file: str, title: str) -> list[str]:
    return ["npx", "vitest", "run", "--coverage.enabled=false", file, "-t", title]


def db(title: str, file: str = DBT) -> list[str]:
    return ["npx", "vitest", "run", "--config", "vitest.db.config.ts", "--coverage.enabled=false", file, "-t", title]


def web(title: str) -> list[str]:
    return ["npx", "playwright", "test", "-c", "playwright.db.config.ts", WEB, "-g", title, "--project=1440", "--reporter=line"]


# case: (what is broken, [(file, text, text instead)], command, the pinned sentence as a pattern)
CASES = {
    "E1-so-khong-o-cuoi-ma": (
        "the number is not compared with the end of the code",
        [(FILE, '      this.fail(`${at}.number`, "number is not the end of the code");', "      void 0;")],
        unit(f"{T}.test.ts", "tep sai"), r"number is not the end of the code accepted"),
    "E1-trung-phan-biet-hoa": (
        "two codes are one only when their case is the same",
        [(FILE, "if (codeOk && this.codes.has(whole)) ", "if (codeOk && this.codes.has(code)) ")],
        unit(f"{T}.test.ts", "tep sai"), r"same code in two cases accepted"),
    "E2-them-khuon": (
        "the reader takes a row written with a dash in it",
        [(CODE, r"/^[A-Z]{1,3}\d{0,3}[A-Z]?-\d{1,3}[A-Z]?$/", r"/^[A-Z]{1,3}-?\d{0,3}[A-Z]?-\d{1,3}[A-Z]?$/")],
        unit(f"{T}.test.ts", "doc ma"), r"old code reads differently: LK-9M-101"),
    "E3-day-an": (
        "a unit without a row gets a row of its own",
        [(FILE, """    this.unit(u, number, code, {
      subdivisionKey: this.project,
      ...(u.complex !== undefined ? { complexKey: u.complex as string } : {}),
    });""", "    this.unit(u, number, code, this.building(`DAY ${whole}`, u.complex as string | undefined)!);")],
        db("nap"), r"load added a building"),
    "E3-ma-goc-chu-thuong": (
        "the original code is stored in small letters",
        [(FILE, "this.alias(unit.unitKey, `${place.subdivisionKey}/${code}`);",
          "this.alias(unit.unitKey, `${place.subdivisionKey}/${code}`.toLowerCase());")],
        db("nap"), r"original code changed"),
    "E3-khoa-giu-hoa-thuong": (
        "the unit's key keeps the case of its code",
        [(FILE, "const natural = `${place.subdivisionKey}-${code}`.toLowerCase();",
          "const natural = `${place.subdivisionKey}-${code}`;")],
        db("nap"), r"same code in two loads made two units"),
    "E3-khong-so-du-an": (
        "a unit already there is known by its key alone",
        [(LOAD, "    if (was.subdivision_key !== u.subdivisionKey)\n", "    if (was.subdivision_key === null)\n")],
        db("nap"), r"unit of another project taken as known"),
    "E4-bo-khoa-du-an": (
        "nothing points a unit to its project",
        [(M068, "  add constraint catalog_units_project_fk foreign key (subdivision_key) references catalog_nodes (project_slug),\n", "")],
        db("rang buoc"), r"unit without a building points to no project"),
    "E4-bo-khoa-phan-khu": (
        "nothing points a unit to a complex of its project",
        [(M068, """catalog_nodes (project_slug),
  add constraint catalog_units_complex_of_project foreign key (complex_key, subdivision_key)
    references catalog_nodes (slug, subdivision_slug);""", "catalog_nodes (project_slug);")],
        db("rang buoc"), r"complex of another project accepted"),
    "E5-bo-loc-du-an": (
        "a code is found in any project",
        [(RESOLVE, "(select f.subdivision_key from catalog_units f where f.unit_key = ${key}) = $2",
          "$2::text is not null")],
        db("tra ma"), r"code found a unit of another project"),
    "E5-gach-dai": (
        "inside a project a code is asked only with its dashes tidied",
        [(RESOLVE, "return resolveInProject(c, project, lowRise, fold(code));", "return resolveInProject(c, project, lowRise, tidyCode(code));")],
        db("tra ma"), r"a company code with a long dash is lost"),
    "E5-can-ho-thang": (
        "an apartment wins when a unit in no row has the same code",
        [(RESOLVE, '${project ? "" : ` or ${inNoRow}`}', "")],
        db("tra ma"), r"apartment-like code matched another project"),
    "E6-can-ho-thang-luc-nap": (
        "without a project the apartment answers for a unit waiting under the same code",
        [(RESOLVE, '${project ? "" : ` or ${inNoRow}`}', "")],
        db("tu khop"), r"matched without a project"),
    "E6-khop-khong-can-du-an": (
        "a unit in no row is found without a project",
        [(RESOLVE, "    if (!project && (original.rows as { in_no_row?: boolean }[]).some((r) => r.in_no_row))\n      return needsProject();\n", "")],
        db("tu khop"), r"matched without a project"),
    "E6-ma-da-co-cau-tra-loi": (
        "an import does not read the units waiting under a code that has an answer",
        [(STORE, "        [asked],\n", "        [asked.filter((code) => !out.has(code))],\n")],
        db("tu khop"), r"waiting unit with an apartment-like code never matched"),
    "E6-hai-lan-chao": (
        "a unit already on offer takes a waiting unit that is on offer too",
        [(HOLD, "    if (gone.has(f.unitKey)) held.add(f.id);\n    else gone.add(f.unitKey);", "    gone.add(f.unitKey);")],
        db("tu khop"), r"two open listings on one unit in no row"),
    "E6-hai-lan-cung-luc": (
        "two imports at once do not wait for each other",
        [(HOLD, "select pg_advisory_xact_lock(", "select ("),
         (STORE, "waiting.length === 0 || (await tryHoldMatches(c))", "true")],
        db("tu khop"), r"two open listings on one unit in no row, from two imports at once"),
    # The guard taken from row NT-D, with the sentences its own record pins (decision 0092).
    "E6-chao-khong-giu": (
        "no waiting unit is ever held back",
        [(HOLD, 'if (hold === "none" || !found.length) return new Set();', "if (found.length >= 0) return new Set();")],
        db("mot lan chao", GUARD), r"two open listings on one unit after a lookup"),
    "E6-chao-giu-qua-tay": (
        "a waiting unit without a listing is held back too",
        [(HOLD, "    if (!own.has(f.id)) continue;\n", "")],
        db("mot lan chao", GUARD), r"a unit without a listing was held back"),
    "E6-chao-hai-luot": (
        "two passes at once do not wait for each other",
        [(HOLD, "select pg_advisory_xact_lock(", "select (")],
        db("mot lan chao", GUARD), r"two open listings on one unit from two passes at once"),
    "E6-chao-gan-giua-luot": (
        "an assignment does not wait for a pass",
        [(HOLD, "select pg_advisory_xact_lock(", "select (")],
        db("mot lan chao", GUARD), r"an assignment did not wait for the pass"),
    "E6-chao-them-tay": (
        "an add by hand does not wait for a pass",
        [(ADD, '  await holdMatches(c, "press");\n', "")],
        db("mot lan chao", GUARD), r"two open listings on one unit after an add by hand"),
    "E6-chao-luu-ho-so": (
        "a record save does not wait for a pass",
        [(SAVE, 'if (project !== undefined || change.field === "unit")', 'if (change.field === "unit")')],
        db("mot lan chao", GUARD), r"two open listings on one unit after a record is saved"),
    "E6-chao-chuyen-can": (
        "a listing moved to another unit does not wait for a pass",
        [(SAVE, 'if (project !== undefined || change.field === "unit")', "if (project !== undefined)")],
        db("mot lan chao", GUARD), r"two open listings on one unit after a listing is moved"),
    "E11-khoa-cho-khong-han": (
        "every press waits inside the database, on a connection of its own",
        [(HOLD, 'if (waits === "press") return pressForMatches(c);', 'if (waits === "press") return waitForMatches(c);')],
        db("ten people waiting", LOCK), r"one company waiting stopped another from reading"),
    "E11-khoa-khong-tran": (
        "any number of companies may have a press waiting",
        [(HOLD, "const QUEUE_LIMIT = 3;", "const QUEUE_LIMIT = 99;")],
        db("many companies busy", LOCK), r"busy companies together stopped one at rest"),
    "E11-khoa-khong-hang-cho": (
        "no press ever waits its turn, it only looks in",
        [(HOLD, "if (!company || !hasPlace(company)) throw", "if (company || !company) throw")],
        db("two imports with steps as long", LOCK), r"a person was refused while two imports ran"),
    "E11-khoa-mot-cho-mot-san": (
        "one press of a company waits its turn, not two",
        [(HOLD, "const COMPANY_LIMIT = 2;", "const COMPANY_LIMIT = 1;")],
        unit(LOCK_UNIT, "two imports, five people"), r"a person was refused"),
    "E11-khoa-tra-ma-luc-giu": (
        "the match button looks the codes up while it holds the units",
        [(STORE, "await stillFound(c, found)", "await findInCatalog(c, lookedUp(await waitingUnits(c, only)))")],
        db("matching many waiting units", LOCK), r"the others wait while the codes are looked up"),
    "E11-khoa-ma-rieng-da-go": (
        "a company code taken back between the look-up and the write still matches",
        [(STORE, "await stillFound(c, found)", "found")],
        db("tu khop"), r"matched by a code that is no longer the company's"),
    "E11-khoa-ma-rieng-mot-loi-viet": (
        "a company code is looked for again in one way of writing only",
        [(STORE, "[p.raw_code.trim().toUpperCase(), tidyCode(p.raw_code)]", "[tidyCode(p.raw_code)]")],
        db("tu khop"), r"«riêng–a–1» lost"),
    "E11-khoa-loi-ban": (
        "a busy company reads as a fault of the server on the import screen",
        [(WIZARD, 'r.status === 503 && (r.body as { error?: string } | null)?.error === "matches-busy"', "r.status === 599")],
        unit("tests/nhap-excel-man.test.tsx", "another import of the company"), r"Unable to find an element with the text: Chưa ghi gì — .* đang có .* khác chạy"),
    "E11-khoa-dang-luu": (
        "an add that waits says nothing",
        [(ADD_ROW, "{RECORD_COPY.saving}", "")],
        unit(WORDS, "adding a unit"), r"nothing says the add is waiting|Unable to find an element with the text: Đang lưu"),
    "E11-khoa-dang-khop": (
        "a match that waits says nothing",
        [(LAYER, 'busy ? C.matching : label("MatchPendingUnits")', 'label("MatchPendingUnits")')],
        unit(WORDS, "matching the waiting units"), r"nothing says the match is waiting"),
    "E11-khoa-dang-hoan-tac": (
        "an undo that waits says nothing",
        [(WIZARD, "{undoing ? C.undoing : idle}", "{idle}")],
        unit("tests/nhap-excel-man.test.tsx", "an undo that waits"), r"nothing says the undo is waiting"),
    "E11-khoa-hoan-tac-hai-lan": (
        "an undo that waits takes more presses",
        [(WIZARD, "{ disabled: undoing, focusableWhenDisabled", "{ focusableWhenDisabled")],
        unit("tests/nhap-excel-man.test.tsx", "an undo that waits"), r"a second press was sent"),
    "E11-khoa-han-con-lai": (
        "the limit stays for every later lock of the import",
        [(HOLD, "; set local lock_timeout to default`", "`")],
        db("the limit is this lock", LOCK), r"every later lock of the import has the limit too"),
    "E11-khoa-xem-truoc-cho": (
        "a preview waits for the pass that runs",
        [(STORE, "waiting.length === 0 || (await tryHoldMatches(c))", "true")],
        db("every door answers", LOCK), r"a preview waited"),
    "E11-khoa-gan-mot-lan": (
        "an assignment is tried once",
        [(STORE, "return pressAgain(() => run(press));", "return run(press);")],
        db("every door a person presses", LOCK), r"a person was refused though the units came free"),
    "E11-khoa-nut-khop-mot-lan": (
        "the match button is tried once",
        [(STORE, 'return waits === "press" ? pressAgain(pass) : pass();', "return pass();")],
        db("every door a person presses", LOCK), r"a person was refused though the units came free"),
    "E11-khoa-them-can-mot-lan": (
        "an add by hand is tried once",
        [(ADD, "await pressAgain(() => deps.withCompany(door.pool, door.ctx, add))", "await deps.withCompany(door.pool, door.ctx, add)")],
        db("every door a person presses", LOCK), r"a person was refused though the units came free"),
    "E11-khoa-luu-ho-so-mot-lan": (
        "a record save is tried once",
        [(SAVE, "await pressAgain(() => deps.withCompany(door.pool, door.ctx, whole)).catch", "await deps.withCompany(door.pool, door.ctx, whole).catch")],
        db("every door a person presses", LOCK), r"a person was refused though the units came free"),
    "E7-loc-ca-du-an": (
        "a complex with units in no row filters by its project alone",
        [(TREE, "    if (!outsideComplex) filters[COMPLEX] = [...complexes];", "    void outsideComplex;")],
        unit(f"{T}-noi.test.ts", "noi"), r"opening a complex shows the whole project"),
    "E7-khoa-thieu-phan-khu": (
        "a complex's place key does not say the complex",
        [(TREE, "      key: keyOf(project.name, name),\n", "      key: keyOf(project.name),\n")],
        unit(f"{T}-noi.test.ts", "noi"), r"two complexes read as one place"),
    "E7-doi-khoa-noi-cu": (
        "a building's place key is written in another order",
        [(TREE, 'key: keyOf(place.project, place.complex ?? "", place.building),',
          'key: keyOf(place.project, place.building, place.complex ?? ""),')],
        unit(f"{T}-noi.test.ts", "noi"), r"old place address opens another place"),
    "E7-hai-khoang-trang": (
        "a complex keeps the stray spaces of the catalog on the tree",
        [(TREE, "complex: wholeName(x.complex)", "complex: x.complex")],
        unit(f"{T}-noi.test.ts", "noi"), r"one complex stands twice on the tree"),
    "E7-dia-chi-hai-khoang-trang": (
        "a saved address is read with its stray spaces",
        [(TREE, "findNode(tree, wholeKey(key))", "findNode(tree, key)")],
        unit(f"{T}-noi.test.ts", "noi"), r"an address with stray spaces opens nothing"),
    "E7-can-cho-doi-toa": (
        "a waiting unit's complex moves a building the catalog has in none",
        [(VIEW, "if (before && (!waiting || settled.has(key) || before.complex || !u.complexName)) continue;",
          "if (before && (before.complex || !u.complexName)) continue;")],
        unit(f"{T}-noi.test.ts", "noi"), r"old place address opens another place"),
    "E7-can-cho-ghi-khac": (
        "a waiting unit keeps its own writing of the complex in a building the catalog knows",
        [(VIEW, "if (complex && (!u.complexName || inCatalog.has(key))) given.set(u.upi, complex);",
          "if (complex && !u.complexName) given.set(u.upi, complex);")],
        unit(f"{T}-noi.test.ts", "noi"), r"opening a complex misses a waiting unit"),
    "E7-nhom-thieu-du-an": (
        "a group is known by its complex alone",
        [(ROWS, "      key: JSON.stringify([project, complex]),", "      key: complex || project,")],
        unit(f"{T}-nhom.test.ts", "nhom"), r"two projects share one group"),
    "E8-ten-ghep-toa": (
        "a unit is named by its building and number only",
        [(NAMES, """              (select split_part(a.value, '/', 2) from catalog_aliases a
                where a.object_key = cu.unit_key and a.kind = 'ma_goc' and a.retired_at is null
                order by a.first_seen, a.id limit 1),
              cu.unit_number, cpu.raw_code""", "              cpu.raw_code")],
        db("ten can"), r"unit has an empty name in the log"),
    "E8-dong-toa-trong": (
        "the report always has a building line",
        [(REPORT, '    ...(r.building.trim() === "" ? [] : [`${r.buildingLabel}: ${r.building}`]),',
          "    `${r.buildingLabel}: ${r.building}`,")],
        unit(f"{T}-man.test.ts", "cau"), r"empty building line in the report"),
    "E8-dong-toa-trong-that": (
        "the report of a loaded unit always has a building line",
        [(REPORT, '    ...(r.building.trim() === "" ? [] : [`${r.buildingLabel}: ${r.building}`]),',
          "    `${r.buildingLabel}: ${r.building}`,")],
        db("doc that"), r"empty building line in the report"),
    "E8-goi-y-thua-dau": (
        "a suggestion joins a building the unit does not have",
        [(ROWS, "    if (building && !suggestion", "    if (!suggestion")],
        unit(f"{T}-bang-ca.test.ts", "bang ca"), r"bang ca: search names every kind of unit"),
    "E8-doan-loai-hinh": (
        "the subtype guess reads a building every unit has",
        [(GUESS, "buildingName && foldBuilding(buildingName) ===", "foldBuilding(buildingName!) ===")],
        unit(f"{T}.test.ts", "doan loai hinh"), r"subtype guess fails on a unit without a building"),
    "E8-so-gia-khop-sau": (
        "«So giá» reads only the listing's own link to the catalog",
        [(COMPARE, "else mu.upi is not null and mu.building_key is null and p.building_text is null end as no_row", "else false end as no_row")],
        db("ten can"), r"of a matched unit in no row speaks of a building"),
    "E8-the-dien-thoai": (
        "the phone card says the project alone",
        [(CARD, 'if (building.trim() === "" && complex !== "")', "if (false)")],
        unit(f"{T}-man.test.ts", "cau"), r"phone card does not say the complex"),
    "E9-ten-nhom-bi-cat": (
        "a group's name keeps to its column",
        [(REGION, '<span data-slot="group-name" className="flex w-max items-center gap-2">',
          '<span data-slot="group-name" className="flex min-w-0 items-center gap-2 overflow-hidden">')],
        web("places and groups"), r"group name is cut in a loose column"),
    "E9-ten-nhom-ghim": (
        "a group's name stays on one line in a pinned column",
        [(REGION, "[&_td[data-pinned]_[data-slot=group-name]]:w-auto ", "")],
        web("places and groups"), r"group name is cut in a pinned column"),
    "E9-so-dong-ghim-hep": (
        "a group's number of rows stays beside its name in a narrow pinned column",
        [(REGION, "[&_td[data-pinned]_[data-slot=group-name]]:flex-wrap ", "")],
        web("places and groups"), r"group name is cut in a pinned column"),
    "E9-phan-khu-trong": (
        "a complex with units in no row opens on nothing",
        [(TREE, "    if (!outsideComplex) filters[COMPLEX] = [...complexes];", '    if (!outsideComplex) filters[COMPLEX] = ["[MAU] Trống"];')],
        web("places and groups"), r"complex \[MAU\] Phân khu A lists 0 units, expected 2"),
    "E12-sua-ky-vong-cu": (
        "an old test expects something else",
        [(OLD, 'expect(a.unitKeys, "low-rise code refused").toEqual(["unt_a_lk05_12"]);',
          'expect(a.unitKeys, "low-rise code refused").toEqual([]);')],
        ["python3", str(ROOT / "_acceptance/ma-can-khong-co-day/rang/bai-cu.py"), "."],
        r"old expectation changed: tests/ma-can-thap-tang\.test\.ts"),
    "E13-lo-ma-can": (
        "the customer text says the unit code",
        [(PUBLIC, "  building: ({ listing }) => text(listing.buildingName),",
          "  building: ({ listing }) => text(listing.buildingName) ?? text(listing.unitNumber),")],
        unit(f"{T}-man.test.ts", "phan khach"), r"unit code in the customer text"),
    "E13-toa-rong": (
        "an empty building goes into the customer text",
        [(PUBLIC, "  building: ({ listing }) => text(listing.buildingName),", '  building: ({ listing }) => listing.buildingName ?? "",'),
         (PUBLIC, "      unit.building ? `", "      unit.building !== null ? `")],
        unit(f"{T}-man.test.ts", "phan khach"), r"empty building in the customer text"),
    "E13-lo-ma-can-that": (
        "the customer text of a loaded unit says its code",
        [(PUBLIC, "  building: ({ listing }) => text(listing.buildingName),",
          "  building: ({ listing }) => text(listing.buildingName) ?? text(listing.unitNumber),")],
        db("phan khach"), r"unit code in the customer text"),
}


def copy_tree(to: pathlib.Path, own_packages: bool = False) -> None:
    """Every file git knows or would add, as it stands now. The packages are shared by a link; a browser case gets its
    own clone of them without the cache, since Next builds nothing through a link that leaves its folder."""
    names = subprocess.run(["git", "ls-files", "-coz", "--exclude-standard", "--", ":(exclude)_acceptance", ":(exclude)wiki", ":(exclude)docs"],
                           cwd=ROOT, capture_output=True, text=True, check=True).stdout.split("\0")
    for name in filter(None, names):
        if (ROOT / name).is_file():
            (to / name).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / name, to / name)
    packages = (ROOT / "node_modules").resolve()
    if not own_packages:
        (to / "node_modules").symlink_to(packages)
        return
    (to / "node_modules").mkdir()
    parts = [str(p) for p in packages.iterdir() if p.name != ".cache"]
    # -c clones the files on APFS, so the copy takes no space; elsewhere a plain copy does the same.
    flags = "-Rc" if sys.platform == "darwin" else "-R"
    subprocess.run(["cp", flags, *parts, str(to / "node_modules")], check=True)
    # The signed-in suite asks git whether it wrote into the records: an empty repository of the copy's own answers it.
    subprocess.run(["git", "init", "-q", str(to)], check=True)


def run(name: str, out: pathlib.Path) -> bool:
    what, edits, cmd, pinned = CASES[name]
    with tempfile.TemporaryDirectory(prefix=f"pha-{name}-") as tmp:
        tree = pathlib.Path(tmp).resolve()
        copy_tree(tree, own_packages=WEB in cmd)
        for f, old, new in edits:
            text = (tree / f).read_text(encoding="utf-8")
            if text.count(old) != 1:
                print(f"{name}: the text to break is there {text.count(old)} times in {f}", file=sys.stderr)
                return False
            (tree / f).write_text(text.replace(old, new), encoding="utf-8")
        env = {**os.environ, "DATABASE_URL": "", "DB_LANE": os.environ.get("DB_LANE", "b"),
               "DB_PORT": os.environ.get("DB_PORT", "5584")}
        done = subprocess.run(cmd, cwd=tree, capture_output=True, text=True, env=env)
    said = re.sub(r"\x1b\[[0-9;]*m", "", done.stdout + done.stderr)
    # A sentence quoted in the code excerpt of a failure is not the failure: drop those lines.
    said = re.sub(r"(?m)^\s*>?\s*\d+ ?\|.*\n?", "", said)
    found = re.search(pinned, said)
    red = done.returncode != 0 and found is not None
    at = said.rfind("\n", 0, found.start()) + 1 if found else 0
    line = said[at:].split("\n", 1)[0].strip() if found else "the sentence is not in the output"
    lines = [f"case: {name}", f"broken: {what}", f"files: {', '.join(dict.fromkeys(f for f, _, _ in edits))}",
             f"command: {' '.join(cmd)}", f"exit: {done.returncode}", f"pinned: {pinned}", f"said: {line}",
             f"result: {'red as pinned' if red else 'NOT PROVEN'}"]
    (out / f"{name}.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    if not red:
        print(said[-3000:], file=sys.stderr)
    print("\n".join([lines[0], *lines[-2:], ""]), flush=True)
    return red


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__, file=sys.stderr)
        return 2
    if flags := [a for a in sys.argv[1:] if a.startswith("-")]:
        print(f"pha-do: no option {', '.join(flags)}: give a folder, then case names", file=sys.stderr)
        return 2
    out = pathlib.Path(sys.argv[1]).resolve()
    out.mkdir(parents=True, exist_ok=True)
    kind = {n: "db" if "vitest.db.config.ts" in c[2] else "web" if WEB in c[2] else "unit" for n, c in CASES.items()}
    asked = sys.argv[2:] or list(KINDS)
    names = [n for n in CASES if n in asked or kind[n] in asked]
    if unknown := set(asked) - {*KINDS, *CASES}:
        print(f"pha-do: unknown case {', '.join(sorted(unknown))}", file=sys.stderr)
        return 2
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        results = list(pool.map(lambda n: run(n, out), [n for n in names if kind[n] == "unit"]))
    results += [run(n, out) for n in names if kind[n] != "unit"]
    print(f"pha-do: {sum(results)} of {len(results)} red as pinned")
    return 0 if results and all(results) else 1


if __name__ == "__main__":
    sys.exit(main())
