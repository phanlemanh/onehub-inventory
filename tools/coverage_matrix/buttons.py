#!/usr/bin/env python3
"""Role × screen × button table, generated from the permission table (roadmap rows 9e, 9b). Standard library only.

  python3 tools/coverage_matrix/buttons.py [--root DIR]           # writes design/role-screen-buttons.md
  python3 tools/coverage_matrix/buttons.py [--root DIR] --check   # fails with «lệch bảng quyền: <màn>» on drift
  python3 tools/coverage_matrix/buttons.py [--root DIR] --json    # the table as JSON, for tests

Every screen of design/screens.yaml gets a section, and the App Shell frame one more (`khung`, row 9b). For a screen
with a page the tool reads the actions named in the screen's own files and in what they import — through a module's
`ui` door to the file defining the imported name, intermediate components under src/components/, relative files of the
app — as a `PermittedAction action="…"`, an action of a row or record menu (`action: "…"`), or a gate
`allowedScope(…, "…")`. It merges them with the buttons the register declares (`nut`): a declared action the code does
not have yet shows as «dự kiến». `--check` also fails when a built staff screen's code names an action its `nut` does
not declare («<màn>: ma co <x> chua khai») or `nut` names an action the permission table does not have. Files of the
frame (`layout.tsx`, `nav.ts`) and the folders of other screens are not the screen's; nav.ts holds entry rules, not
buttons. tests/bo-nut-vai-man.test.ts runs `--check` in `make test`, so drift turns `make check` red.

The «Chỗ» column (row VP12, AC-10) says where each button was measured on the drawn page: the button keeper's browser
lanes write one place file per lane, width, screen and role into design/role-screen-buttons.cho/ (out of git, written
by tests/e2e/nut-cho-luat.ts `ghiCho`). No file: the column reads «chưa đo». `--check` compares the table without this
column, so a new measurement never turns it red; a place file naming an action the permission table does not have does
(«cho do: thao tac la <x>»).
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
from functools import lru_cache
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from registry import PAGE_FILE, load_registry  # noqa: E402
from repo_ontology import load_yaml_file  # noqa: E402

OUT = "design/role-screen-buttons.md"
PLACE_DIR = "design/role-screen-buttons.cho"
PLACE_HEADER = "Chỗ"
NOT_MEASURED = "chưa đo"
WIDTHS = ("360", "414", "1024", "1440")
ACTIONS_FILE = "ontology/actions.yaml"
SCREENS_FILE = "design/screens.yaml"
FRAME_FILES = {"layout.tsx", "nav.ts"}
FRAME_ID = "khung"
FRAME_ROUTE = "(App Shell)"
SOURCE = re.compile(r"\.(tsx|ts)$")
NAMED = [
    re.compile(r'\baction="(\w+)"'),
    re.compile(r'\baction:\s*"(\w+)"'),
    re.compile(r'allowedScope\([^,()]+,\s*"(\w+)"'),
]
SCOPE_WORDS = {"company": "toàn sàn", "own": "của tôi"}
RANK = {"own": 1, "company": 2}
# Row 9b: besides the screen's own folder, the tool follows what the screen imports — names through a module's `ui` door
# to the file that defines them, intermediate components under src/components/, relative files of the app — so the
# buttons a module draws count for the screens that really use them, never for every screen that shares the module.
IMPORT = re.compile(r'(?:import|export)\s+(type\s+)?(?:([\w*{}\s,]+?)\s+from\s+)?["\']([^"\']+)["\']', re.S)
DEFINES = r"export\s+(?:default\s+)?(?:async\s+)?(?:function|const|let|class)\s+{name}\b"
VENDOR = ("src/components/ui/", "src/components/reui/", "src/generated/")


def screen_files(page: Path) -> list[Path]:
    """The page's folder and its sub-folders, without the folders of other pages and without the frame's files. The
    root not-found file answers every unknown address from the top of src/app, so it is its own only file (row VP13)."""
    if page.name.startswith("not-found."):
        return [page]
    folder = page.parent
    out: list[Path] = []

    def walk(d: Path, top: bool) -> None:
        if not top and any(PAGE_FILE.match(p.name) for p in d.iterdir() if p.is_file()):
            return
        for p in sorted(d.iterdir()):
            if p.is_dir():
                walk(p, False)
            elif SOURCE.search(p.name) and not p.name.endswith((".test.ts", ".test.tsx")) and p.name not in FRAME_FILES:
                out.append(p)

    walk(folder, True)
    return out


def resolve(root: Path, here: Path, spec: str) -> Path | None:
    """The file an import specifier names, or None when it leaves the followed part of src/."""
    return _resolve(root, here.parent, spec)


@lru_cache(maxsize=None)
def _resolve(root: Path, folder: Path, spec: str) -> Path | None:
    # The answer depends only on the importing file's folder, so files of one folder share it.
    if spec.startswith("@/"):
        base = root / "src" / spec[2:]
    elif spec.startswith("."):
        base = (folder / spec).resolve()
    else:
        return None
    for cand in (base, *(base.with_name(base.name + ext) for ext in (".ts", ".tsx")), base / "index.ts", base / "index.tsx"):
        if cand.is_file():
            try:
                rel = cand.resolve().relative_to(root.resolve()).as_posix()
            except ValueError:
                return None
            if rel.endswith((".test.ts", ".test.tsx")) or rel.startswith(VENDOR) or cand.name == "nav.ts":
                return None
            followed = rel.startswith("src/components/") or rel.startswith("src/app/") or (
                rel.startswith("src/modules/") and "/ui/" in rel
            )
            return cand.resolve() if followed else None
    return None


def imported_names(clause: str | None) -> set[str] | None:
    """The names an import or re-export takes, or None for a whole file (default, namespace, side effect, star)."""
    if not clause or "{" not in clause:
        return None
    inner = clause[clause.index("{") + 1 : clause.rindex("}")]
    names: set[str] = set()
    for part in inner.split(","):
        part = part.strip()
        if not part:
            continue
        part = re.sub(r"^type\s+", "", part)
        names.add(part.split(" as ")[0].strip())
    return names


def is_frame_file(root: Path, f: Path) -> bool:
    """A file of the App Shell frame: its buttons are the frame's (`khung`), never those of a screen that wraps itself in
    the frame, as the root not-found page does (row VP13)."""
    return f.name in FRAME_FILES and f.parent == (root / "src/app/(app)").resolve()


@lru_cache(maxsize=None)
def source_text(f: Path) -> str:
    """The text of one source file under src/, read once per run.

    The coverage tools are one-shot commands, so the cache lives as long as one process and never sees a file change
    under it. Only source files go through here: the role table this tool writes is read and written directly."""
    return f.read_text(encoding="utf-8")


@lru_cache(maxsize=None)
def _defines(name: str) -> re.Pattern[str]:
    return re.compile(DEFINES.format(name=re.escape(name)))


def used_files(root: Path, start: list[Path]) -> list[Path]:
    """Every file the screen uses: its own files, then what they import, file by file.

    The button table and the lifecycle check both walk the same screens, so the walk is kept per (root, start files);
    each caller gets its own copy of the list."""
    return list(_used_files(root, tuple(start)))


@lru_cache(maxsize=None)
def _used_files(root: Path, start: tuple[Path, ...]) -> tuple[Path, ...]:
    seen: dict[Path, bool] = {}
    order: list[Path] = []
    todo: list[tuple[Path, set[str] | None]] = [(f.resolve(), None) for f in start]

    def include(f: Path) -> None:
        if f not in seen:
            seen[f] = True
            order.append(f)
            text = source_text(f)
            for m in IMPORT.finditer(text):
                if m.group(1):
                    continue
                target = resolve(root, f, m.group(3))
                if target and not is_frame_file(root, target):
                    todo.append((target, imported_names(m.group(2))))

    visited: set[tuple[Path, frozenset[str] | None]] = set()
    while todo:
        f, names = todo.pop()
        key = (f, frozenset(names) if names is not None else None)
        if key in visited:
            continue
        visited.add(key)
        if names is None:
            include(f)
            continue
        text = source_text(f)
        here = {n for n in names if _defines(n).search(text)}
        if here:
            include(f)
        rest = names - here
        if not rest:
            continue
        for m in IMPORT.finditer(text):
            if not m.group(0).startswith("export") or m.group(1):
                continue
            target = resolve(root, f, m.group(3))
            if not target:
                continue
            given = imported_names(m.group(2))
            if given is None:
                todo.append((target, set(rest)))
            elif given & rest:
                todo.append((target, given & rest))
    return tuple(order)


def named_actions(files: list[Path], known: set[str]) -> list[str]:
    found: list[str] = []
    for f in files:
        text = source_text(f)
        for pattern in NAMED:
            for name in pattern.findall(text):
                if name in known and name not in found:
                    found.append(name)
    return found


def names(value: Any) -> list[str]:
    return [str(v) for v in value] if isinstance(value, list) else []


def build(root: Path) -> dict[str, Any]:
    reg = load_registry(root)
    actions = {str(a["name"]): a for a in load_yaml_file(root / ACTIONS_FILE)["actions"]}
    doc = load_yaml_file(root / SCREENS_FILE) or {}
    frame = doc.get(FRAME_ID) if isinstance(doc.get(FRAME_ID), dict) else {}
    errors: list[str] = []
    entries: list[tuple[str, Any, dict[str, Any], list[Path] | None]] = []
    app = root / "src/app/(app)"
    # The frame's buttons start at its layout; nav.ts holds the entry rules of the screens (their `vao`), not buttons.
    frame_start = [app / "layout.tsx"] if (app / "layout.tsx").is_file() else []
    entries.append((FRAME_ID, FRAME_ROUTE, frame, frame_start if frame_start else None))
    for sid, screen in reg.screens.items():
        page = reg.pages.get(str(screen.get("route") or ""))
        entries.append((sid, screen.get("route"), screen, screen_files(root / page) if page else None))
    screens: list[dict[str, Any]] = []
    for sid, route, decl, start in entries:
        found = named_actions(used_files(root, start), set(actions)) if start else []
        declared = names(decl.get("nut"))
        gate = decl.get("vao")
        if sid != FRAME_ID and decl.get("audience") in ("staff", "public"):
            # The entry rule and buttons of every staff or public screen, built or planned (row 9b, AC-1).
            for key in ("vao", "nut", "nut_chung"):
                if key not in decl:
                    errors.append(f"{sid}: thieu khoa {key}")
            if gate is not None and gate not in actions:
                errors.append(f"{sid}: vao {gate} khong co trong bang quyen")
            elif gate is not None and decl.get("status") == "built" and actions[gate].get("status") != "live":
                errors.append(f"{sid}: man built tro thao tac planned {gate}")
            for n in names(decl.get("mo_san")):
                if n not in declared:
                    errors.append(f"{sid}: mo_san {n} khong co trong nut")
        for n in declared:
            if n not in actions:
                errors.append(f"{sid}: nut {n} khong co trong bang quyen")
        checked = sid == FRAME_ID or (decl.get("status") == "built" and decl.get("audience") in ("staff", "public"))
        if checked and start:
            for n in found:
                if n not in declared and n != gate:
                    errors.append(f"{sid}: ma co {n} chua khai")
        listed = found + [n for n in declared if n in actions and n not in found]
        planned = [n for n in declared if n in actions and n not in found]
        cells: dict[str, list[dict[str, str]]] = {}
        for role in reg.role_names:
            cells[role] = [
                {"action": n, "scope": str(actions[n]["scope"][role])}
                for n in listed
                if role in (actions[n].get("scope") or {})
            ]
        screens.append(
            {
                "id": sid,
                "route": route,
                "audience": decl.get("audience", "staff"),
                "status": decl.get("status", "built"),
                "vao": gate,
                "actions": listed,
                "planned": planned,
                "mo_san": names(decl.get("mo_san")),
                "common": names(decl.get("nut_chung")),
                "cells": cells,
            }
        )
    places, place_errors = measured_places(root, set(actions))
    return {
        "roles": reg.role_names,
        "labels": reg.role_labels,
        "screens": screens,
        "places": places,
        "errors": errors,
        # The place files sit out of git, left by earlier browser runs: a problem in them is said, never red (AC-10).
        "place_warnings": place_errors,
    }


def measured_places(root: Path, known: set[str]) -> tuple[dict[str, Any] | None, list[str]]:
    """The place files of the button keeper merged: screen → role → action → width → place name. None when there is no
    file at all («chưa đo» everywhere)."""
    folder = root / PLACE_DIR
    files = sorted(folder.glob("*.json")) if folder.is_dir() else []
    if not files:
        return None, []
    errors: list[str] = []
    out: dict[str, Any] = {}
    for f in files:
        try:
            doc = json.loads(f.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            errors.append(f"cho do: tep hong {f.name}")
            continue
        names_of = doc.get("ten_cho") or {}
        for screen, roles in (doc.get("man") or {}).items():
            for role, acts in roles.items():
                for action, widths in acts.items():
                    if action not in known:
                        errors.append(f"cho do: thao tac la {action}")
                        continue
                    slot = out.setdefault(screen, {}).setdefault(role, {}).setdefault(action, {})
                    for width, place in widths.items():
                        slot.setdefault(str(width), str(names_of.get(place, place)))
    return out, sorted(set(errors))


def place_text(widths: dict[str, str]) -> str:
    """One action's place: the name alone when every width agrees, else the widths that share a place, by place."""
    order = [w for w in WIDTHS if w in widths] + sorted(w for w in widths if w not in WIDTHS)
    if len({widths[w] for w in order}) == 1:
        return widths[order[0]]
    groups: list[tuple[list[str], str]] = []
    for w in order:
        if groups and groups[-1][1] == widths[w]:
            groups[-1][0].append(w)
        else:
            groups.append(([w], widths[w]))
    return "; ".join(f"{'/'.join(ws)}: {place}" for ws, place in groups)


def without_place(text: str) -> str:
    """The table text without the «Chỗ» column, so `--check` reads the permission table and not the measurement."""
    out: list[str] = []
    drop = False
    for line in text.split("\n"):
        if line.startswith("| ") and line.endswith(" |"):
            cells = line[2:-2].split(" | ")
            if not drop and cells[-1].strip() == PLACE_HEADER:
                drop = True
            if drop:
                line = "| " + " | ".join(cells[:-1]) + " |"
        else:
            drop = False
        out.append(line)
    return "\n".join(out)


def aligned(rows: list[list[str]]) -> list[str]:
    """A markdown table with padded columns, as the repository's formatter writes it (the file stays as generated)."""
    widths = [max(len(unicodedata.normalize("NFC", r[i])) for r in rows) for i in range(len(rows[0]))]
    line = lambda r: "| " + " | ".join(c.ljust(w) for c, w in zip(r, widths)) + " |"  # noqa: E731
    return [line(rows[0]), "| " + " | ".join("-" * w for w in widths) + " |", *map(line, rows[1:])]


def render(table: dict[str, Any]) -> str:
    lines = [
        "# Vai × Màn tới cấp nút",
        "",
        "<!-- Tệp sinh bởi tools/coverage_matrix/buttons.py từ ontology/actions.yaml, design/screens.yaml và các nút tìm thấy",
        "     trong mã của từng màn. Không sửa tay, không commit: tệp nằm ngoài git, make sinh lại nó trước bài kiểm",
        "     (mk/derived.mk); đổi bảng quyền, sổ màn hay nút của màn rồi chạy lại lệnh. -->",
        "",
        "Mỗi màn của sổ màn có một mục, cộng mục `khung` cho App Shell. Cột «Nút theo quyền» liệt các thao tác vai ấy làm",
        "được trên màn, kèm phạm vi; «dự kiến» là nút sổ màn đã khai mà mã chưa có. «chặn» là vai không có ô nào.",
        "",
    ]
    roles = table["roles"]
    labels = table["labels"]
    for s in table["screens"]:
        lines += [f"## {s['id']} — `{s['route']}`", ""]
        rows = [["Vai", "Nút theo quyền", "Nút không theo quyền", PLACE_HEADER]]
        measured = table.get("places")
        common = ", ".join(s.get("common") or []) or "—"
        planned = set(s.get("planned") or [])
        for role in roles:
            items = s["cells"][role]
            cell = ", ".join(
                f"`{i['action']}` ({SCOPE_WORDS.get(i['scope'], i['scope'])}{', dự kiến' if i['action'] in planned else ''})"
                for i in items
            )
            if measured is None:
                place = NOT_MEASURED
            else:
                seen = (measured.get(s["id"]) or {}).get(role) or {}
                place = "; ".join(
                    f"`{i['action']}`: {place_text(seen[i['action']]) if i['action'] in seen else NOT_MEASURED}"
                    for i in items
                ) or "—"
            rows.append([labels.get(role, role), cell or "chặn", common, place])
        lines += aligned(rows)
        lines.append("")
    return "\n".join(lines)


def blocks(text: str) -> dict[str, str]:
    """The text of each screen's section, by screen id."""
    out: dict[str, str] = {}
    current: str | None = None
    for line in text.split("\n"):
        m = re.match(r"^## (\S+)", line)
        if m:
            current = m.group(1)
            out[current] = ""
        elif current is not None:
            out[current] += line + "\n"
    return out


def warn_places(table: dict[str, Any]) -> None:
    """Say the problems of the place files, with what to do; the exit code never depends on them (AC-10)."""
    for w in table["place_warnings"]:
        print(w)
    if table["place_warnings"]:
        print(f"cho do: bỏ qua ô trên — tệp ngoài git ở {PLACE_DIR}/, xoá thư mục hoặc chạy lại làn đo để ghi lại")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", default=str(Path(__file__).resolve().parents[2]))
    ap.add_argument("--check", action="store_true", help="compare design/role-screen-buttons.md with the table; never writes")
    ap.add_argument("--json", action="store_true", help="print the table as JSON; never writes")
    args = ap.parse_args(argv)
    root = Path(args.root).resolve()
    table = build(root)
    if args.json:
        print(json.dumps(table, ensure_ascii=False, indent=2))
        return 0
    want = render(table)
    path = root / OUT
    warn_places(table)
    if args.check:
        for e in table["errors"]:
            print(e)
        have = without_place(path.read_text(encoding="utf-8")) if path.is_file() else ""
        want = without_place(want)
        if have == want and not table["errors"]:
            print(f"vai-man-nut: khớp bảng quyền ({len(table['screens'])} màn)")
            return 0
        a, b = blocks(have), blocks(want)
        drift = sorted({k for k in a.keys() | b.keys() if a.get(k) != b.get(k)})
        if not drift and have != want:
            drift = ["(đầu tệp)"]
        for k in drift:
            print(f"lệch bảng quyền: {k}")
        print(f"vai-man-nut: {OUT} lệch — chạy python3 tools/coverage_matrix/buttons.py")
        return 1
    path.write_text(want, encoding="utf-8")
    print(f"wrote {OUT} ({len(table['screens'])} màn)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
