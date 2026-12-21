#!/usr/bin/env python3
"""E9 of BH-7 (luoi-mot-kieu-dong-cong-cu): the old tests and the written rules after the toolbar changed.

  quet.py <root> <record folder> <main sha>       judge the tree; exit 1 and name every miss
  quet.py <root> <record folder> <main sha> --do  break copies held in memory; exit 1 when one is not caught
Nothing is written to the tree.
"""
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

ROOT, RECORD, MAIN = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]

# A test that reads the old column button: its mark, or the word as a string of its own (a name, a text).
OLD = re.compile(r"""columns-toggle|sheet-tools|["'`]Cột["'`]|>\s*Cột\s*<""")
GROUP = re.compile(r"group-toggle|Nhóm theo Toà")
COMMENT = re.compile(r"^\s*(//|/?\*)")

# Lines that may stay, word for word, with how often each stands: a test that says the button is not there, one that
# plants it to turn red, a reading kept from before, or the same word used for another thing. One that matches nothing
# any more is red too.
KEEP_OLD = {
    "tests/e2e-db/luoi-mot-kieu.spec.ts": [  # says it is gone, and plants it
        """.locator('[data-slot="columns-toggle"], [data-slot="group-toggle"]')""",
        """const named = await bar.getByRole("button", { name: "Cột", exact: true }).count();""",
        """old.textContent = "Cột";""",
    ],
    "tests/display-menu.test.tsx": [  # BH-4: says they are gone
        """return ["group-toggle", "columns-toggle"]""",
        """for (const slot of ["group-toggle", "columns-toggle"]) {""",
        """"columns-toggle still on the line",""",
    ],
    "tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts": [  # BH-4: says they are gone, and plants it
        """'[data-slot="region-toolbar"] :is([data-slot="group-toggle"], [data-slot="columns-toggle"])',""",
        """old.setAttribute("data-slot", "columns-toggle");""",
        """old.textContent = "Cột";""",
    ],
    "tests/e2e/may-giu-nut.mau.json": [  # a reading of 2026-12 kept as a sample for a unit test
        '"ten": "Cột",', '"ten": "Cột",', '"chu": "Cột",', '"chu": "Cột",',
    ],
    "tests/luoi-mot-kieu.test.tsx": [  # this row's sweep, and the copies it breaks
        """const OWN_WORD = />\\s*Cột\\s*<|(?:aria-label|title)=(?:"Cột"|\\{"Cột"\\})|\\bsheet\\.columns\\b/;""",
        """if (/\\bDataGridColumnVisibility\\b|columns-toggle/.test(text) || OWN_WORD.test(text))""",
        """["the old slot", '<Button data-slot="columns-toggle" />'],""",
        """["a button of its own through the action door", "<Button size='sm'>Cột</Button>"],""",
        """["the same button, named for assistive tech only", '<Button aria-label="Cột" />'],""",
        """"columns-toggle",""",
        """menu.dataset["slot"] = "columns-toggle";""",
        # The sweep of every «Cột» string (round 1 fix) and of the two word tables (round 2 fix), and their breaks.
        """'columnsMenu: "Cột",',""",
        """'`${names.length > 1 ? "Các cột" : "Cột"} ${names.map((n) => `«${n}»`).join(", ")} chưa giữ được làm ${word("CustomField")} — bạn về bước Ghép cột xem lý do và sửa trước khi áp.`,',""",
        """if (typeof table === "string") return table === "Cột" ? [path] : [];""",
        """sheet: { ...GRID_COPY.sheet, columnButton: "Cột" },""",
        """expect(broken(COPY, copy.replace("sheet: {", 'sheet: {\\n    columnButton: "Cột",'))).toThrow(""",
        """expect(broken(COPY, copy.replace('columnsMenu: "Cột",', 'columnsMenu: "Các cột",'))).toThrow(""",
        """'const COPY = { columnButton: "Cột" };\\nexport const B = () => <Button>{COPY.columnButton}</Button>;',""",
    ],
    # «Cột» as the title of a made-up column, not a button.
    "tests/lop-rieng-cot.test.ts": ["""const col = customColumn({ code: "x", header: "Cột", kind: columnKindOf(kind) });"""],
    "tests/nhap-tep-ghep-cot-dap-an.test.ts": ["""return { target: { newField: { name: header.trim() || "Cột", kind, options } } };"""],
    "tests/ten-du-an-cot.test.ts": ["""[...INVENTORY_FIELDS, "Listing.complexName"].map((f) => [f, "Cột"]),"""],
}
KEEP_GROUP = {
    "tests/e2e-db/luoi-mot-kieu.spec.ts": [KEEP_OLD["tests/e2e-db/luoi-mot-kieu.spec.ts"][0]],
    "tests/display-menu.test.tsx": KEEP_OLD["tests/display-menu.test.tsx"][:2] + ['"group-toggle still on the line",'],
    "tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts": [
        KEEP_OLD["tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts"][0],
        """for (const slot of ["phone-filter-button", "group-toggle", "save-view"])""",  # the phone's own row
    ],
    "tests/luoi-mot-kieu.test.tsx": ['"group-toggle",'],
    # The phone's row of tools keeps its grouping button.
    "tests/e2e-db/ap-0312.spec.ts": [
        'unchanged: ["Lọc", "Nhóm theo Toà", "Góc nhìn", "Thêm góc nhìn"],',
        'changed: ["Lọc", "Nhóm theo Toà", "Góc nhìn"],',
    ],
    "tests/e2e-db/goc-nhin.spec.ts": ["""await page.locator('[data-slot="group-toggle"]').filter({ visible: true }).click();"""],
    "tests/e2e/sheet.spec.ts": [
        '["Lọc (1)", "Nhóm theo Toà", "Bỏ lọc Giá chào", "Xoá tất cả"]',
        ': ["Lọc", "Nhóm theo Toà"],',
    ],
    "tests/e2e/the-dien-thoai.spec.ts": ["""const TOOLBAR_SLOTS = ["phone-filter-button", "group-toggle", "save-view"] as const;"""],
    "tests/e2e/may-giu-nut.mau.json": ['"ten": "Nhóm theo Toà",'] * 4 + ['"chu": "Nhóm theo Toà",'] * 2,
    # The tick inside «Hiển thị».
    "tests/e2e/bang-hang-keo-gian-cot.spec.ts": ["""expect(quiet).toEqual(["Nhóm theo Toà", ...TITLES.slice(1), "Điều kiện phí"]);"""],
    "tests/grid-saved-view.test.tsx": ["""fireEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Nhóm theo Toà" }));"""],
    "tests/grid-sheet.test.tsx": [
        """fireEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Nhóm theo Toà" }));""",
        """.filter((text) => text !== "Nhóm theo Toà");""",
    ],
}


def git(*args: str) -> str:
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def read_tests() -> dict[str, str]:
    names = git("ls-files", "-co", "--exclude-standard", "tests", ":(glob)src/**/*.test.*").split("\n")
    out = {}
    for name in filter(None, names):
        path = ROOT / name
        if path.is_file() and path.suffix in {".ts", ".tsx", ".json", ".mjs"}:
            out[name] = path.read_text()
    return out


def sweep(files: dict[str, str], rx: re.Pattern[str], keep: dict[str, list[str]], word: str) -> tuple[int, list[str]]:
    if not files:
        return 0, ["no test was read"]
    allowed, out = 0, []
    for name in sorted(set(files) | set(keep)):
        lines = Counter(
            line.strip() for line in files.get(name, "").split("\n") if rx.search(line) and not COMMENT.match(line)
        )
        kept = Counter(keep.get(name, []))
        allowed += sum((lines & kept).values())
        out += [f"old test still presses {word}: {name} → {line}" for line in (lines - kept).elements()]
        out += [f"exemption matches nothing: {name} → {line}" for line in (kept - lines).elements()]
    return allowed, out


def expects(files: dict[str, str], main: dict[str, str]) -> tuple[list[str], list[str]]:
    said, out = [], []
    for name, was in main.items():
        before, now = was.count("expect("), files.get(name, "").count("expect(")
        said.append(f"{name}: expect( {before} → {now}")
        if now < before:
            out.append(f"expects dropped in {name}: {before} → {now}")
    return said, out or ([] if main else ["no old test was compared"])


def old_at_main(files: dict[str, str]) -> dict[str, str]:
    changed = git("diff", "--name-only", MAIN, "--", "tests", ":(glob)src/**/*.test.*").split()
    there = set(git("ls-tree", "-r", "--name-only", MAIN, "--", "tests", "src").split())
    return {n: git("show", f"{MAIN}:{n}") for n in changed if n in there and re.search(r"\.(test|spec)\.tsx?$", n)}


FLOORS = ("const MAIN_SCROLL_HEIGHT = ", "const GROWTH_PX = ")


def floors(now: str, main: str) -> list[str]:
    def line(text: str, start: str) -> str | None:
        return next((x.strip() for x in text.split("\n") if x.startswith(start)), None)

    return [
        f"the height floor of khung-luoi-3 changed: {line(main, s)} → {line(now, s)}"
        for s in FLOORS
        if line(main, s) is None or line(main, s) != line(now, s)
    ]


def flat(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def wanted() -> dict[str, str]:
    """The sentence the owner approved and the three lines, from the record's own pages."""
    design = (RECORD / "design.md").read_text()
    out = {"the principle": re.search(r"«Mọi bảng có một kiểu.*?«Hiển thị»\.»", design, re.S).group(0)}
    for name in ("- **Nhóm dòng:**", "- **Ẩn hiện cột:**", "- **Lọc nhanh trên dòng công cụ**"):
        start = design.index(name)
        out[name.strip("- *:")] = re.split(r"\n- \*\*|\n\n", design[start:], maxsplit=1)[0]
    return {k: flat(v) for k, v in out.items()}


def rules(behaviors: str, screens: str, want: dict[str, str]) -> tuple[int, list[str]]:
    have = flat(behaviors)
    out = [f"behaviors.md lost the toolbar rule: {k}" for k, v in want.items() if v not in have]
    held = len(want) - len(out)
    if "Nút «Cột»" in have:
        out.append("behaviors.md still describes the column button")
    old = "thanh công cụ trái «Nhóm theo Toà», «Cột»"
    if have.count(old) != have.count(f"{old} (đã thay"):
        out.append("behaviors.md still puts the tools on the left")
    for line in screens.split("\n"):
        if re.search(r"nut_chung:.*[\[ ]Cột[,\]]", line):
            out.append(f"screens.yaml still lists «Cột»: {line.strip()}")
    return held, out


def main() -> int:
    files = read_tests()
    was = old_at_main(files)
    behaviors = (ROOT / "design/behaviors.md").read_text()
    # The screen register is drawn from one file per screen; the files are what a person edits.
    screens = "\n".join(p.read_text() for p in sorted((ROOT / "design/screens").glob("*.yaml")))
    frame = "tests/e2e/khung-luoi-3.spec.ts"
    frame_main = git("show", f"{MAIN}:{frame}")
    want = wanted()

    if "--do" in sys.argv:
        bad = 0
        # What the tree says as it stands: a break proves something only when the tree did not say it before.
        clean = sweep(files, OLD, KEEP_OLD, "Cột")[1] + sweep(files, GROUP, KEEP_GROUP, "Nhóm theo")[1]
        clean += expects(files, was)[1] + floors(files[frame], frame_main) + rules(behaviors, screens, want)[1]

        def red(what: str, message: str, found: list[str]) -> None:
            nonlocal bad
            ok = any(message in line for line in found) and not any(message in line for line in clean)
            bad += not ok
            print(f"{'đạt' if ok else 'KHÔNG đạt'}: {what} đỏ với «{message}»")

        lien_he = "tests/e2e/lien-he.spec.ts"
        press = files[lien_he] + """\n  await page.getByRole("button", { name: "Cột" }).click();\n"""
        red("bài cũ bấm «Cột»", f"old test still presses Cột: {lien_he}", sweep({**files, lien_he: press}, OLD, KEEP_OLD, "Cột")[1])
        group = files[lien_he] + """\n  await page.locator('[data-slot="group-toggle"]').click();\n"""
        red("bài cũ bấm nút nhóm", f"old test still presses Nhóm theo: {lien_he}", sweep({**files, lien_he: group}, GROUP, KEEP_GROUP, "Nhóm theo")[1])
        red("mục miễn thừa", "exemption matches nothing: tests/display-menu.test.tsx", sweep({**files, "tests/display-menu.test.tsx": ""}, OLD, KEEP_OLD, "Cột")[1])
        red("không đọc được bài nào", "no test was read", sweep({}, OLD, KEEP_OLD, "Cột")[1])
        some = next(iter(was), None)
        if some is None:
            bad += 1
            print("KHÔNG đạt: không có bài cũ nào để bớt phép so")
        else:
            fewer = files[some]
            while fewer.count("expect(") >= was[some].count("expect("):
                fewer = fewer.replace("expect(", "void (", 1)
            red("bớt một phép so", f"expects dropped in {some}", expects({**files, some: fewer}, was)[1])
        red("nới ngưỡng chiều cao", "the height floor of khung-luoi-3 changed", floors(files[frame].replace("const GROWTH_PX = 32", "const GROWTH_PX = 0"), frame_main))
        for name, text in want.items():
            # Break the rule itself on a copy whose spaces are already even.
            red(f"sửa «{name}»", f"behaviors.md lost the toolbar rule: {name}", rules(flat(behaviors).replace(text, text[:-9]), screens, want)[1])
        red("câu cũ quay lại", "behaviors.md still describes the column button", rules(behaviors + "\nNút «Cột» tắt bật từng cột", screens, want)[1])
        red("nut_chung còn «Cột»", "screens.yaml still lists «Cột»", rules(behaviors, screens + "\n    nut_chung: [Lọc, Cột]", want)[1])
        return 1 if bad else 0

    out: list[str] = []
    kept, found = sweep(files, OLD, KEEP_OLD, "Cột")
    print(f"«Cột»: {len(files)} tệp, {kept} dòng được phép, {len(found)} dòng thừa")
    out += found
    kept, found = sweep(files, GROUP, KEEP_GROUP, "Nhóm theo")
    print(f"«Nhóm theo …»: {kept} dòng được phép, {len(found)} dòng thừa")
    out += found
    said, found = expects(files, was)
    print("\n".join(said))
    out += found + floors(files[frame], frame_main)
    held, found = rules(behaviors, screens, want)
    print(f"design/behaviors.md: {held} trên {len(want)} câu đã duyệt")
    out += found
    print("\n".join(out))
    print("đạt: E9 quét" if not out else f"KHÔNG đạt: E9 quét, {len(out)} chỗ")
    return 1 if out else 0


if __name__ == "__main__":
    sys.exit(main())
