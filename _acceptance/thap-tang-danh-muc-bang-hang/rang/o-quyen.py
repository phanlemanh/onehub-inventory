#!/usr/bin/env python3
"""E8 of row NT-G, the two permission totals (owner, 2026-12-16: «Đồng ý sửa»).

A new live action adds cells to the two permission suites, so each suite's written total must grow. This check lets
exactly that through and nothing else: against the point where the branch left main, each of the two files loses only
the line of its total, the new total is main's plus the four cells of assignPendingUnitProject, and every cell main has
(action x door x role x scope, read from ontology/actions.yaml) is still there with the same scope.
Usage: o-quyen.py   (from the repository root). Exit 0 green, 1 red with one line per miss, 2 cannot run.
"""

import re
import subprocess
import sys
from pathlib import Path

import yaml

ACTION, TWIN = "assignPendingUnitProject", "matchPendingUnits"
ROLES = ("ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin")
TOTALS = {
    "api": ("tests/db/bang-quyen-api.db.test.ts", "API_CELLS"),
    "db": ("tests/db/bang-quyen.db.test.ts", "DB_CELLS"),
}


def git(*args: str) -> str:
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def cells(text: str, kind: str) -> set[tuple[str, str, str, str]]:
    """One cell per live action, door of `kind` and role, with the scope the table gives it."""
    return {
        (a["name"], door, role, (a.get("scope") or {}).get(role, "none"))
        for a in yaml.safe_load(text)["actions"]
        if a.get("status") == "live"
        for door in (a.get("doors") or {}).get(kind) or []
        for role in ROLES
    }


def total(text: str, name: str) -> int | None:
    found = re.findall(rf"^const {name} = (\d+);", text, flags=re.M)
    return int(found[0]) if len(found) == 1 else None


def misses() -> list[str]:
    base = git("merge-base", "HEAD", "origin/main").strip()
    table = "ontology/actions.yaml"
    old_table, new_table = git("show", f"{base}:{table}"), Path(table).read_text(encoding="utf-8")
    out: list[str] = []
    for kind, (path, name) in TOTALS.items():
        old_text, new_text = git("show", f"{base}:{path}"), Path(path).read_text(encoding="utf-8")
        lost = [
            line[1:]
            for line in git("diff", "-U0", "--no-renames", base, "--", path).splitlines()
            if line.startswith("-") and not line.startswith("--- ")
        ]
        if len(lost) != 1 or not lost[0].startswith(f"const {name} = "):
            out.append(f"{path} loses {len(lost)} line(s), not only its total {name}")
        old_cells, new_cells = cells(old_table, kind), cells(new_table, kind)
        for cell in sorted(old_cells - new_cells):
            out.append(f"old permission cell gone or changed: {' x '.join(cell)}")
        added = new_cells - old_cells
        twin = {(door, role, scope) for action, door, role, scope in new_cells if action == TWIN}
        want = {(role, scope) for _, role, scope in twin}
        if {c[0] for c in added} != {ACTION} or len(added) != len(ROLES):
            out.append(f"{kind}: the new cells are not the {len(ROLES)} of {ACTION}: {sorted(added)}")
        elif {(c[2], c[3]) for c in added} != want:
            out.append(f"{kind}: {ACTION} and {TWIN} have different roles")
        old_total, new_total = total(old_text, name), total(new_text, name)
        if old_total != len(old_cells):
            out.append(f"{name} at main is {old_total}, its table has {len(old_cells)} cells")
        if old_total is None or new_total != old_total + len(ROLES):
            out.append(f"{name} is {new_total}, not main's {old_total} + {len(ROLES)}")
    return out


if __name__ == "__main__":
    try:
        found = misses()
    except (subprocess.CalledProcessError, OSError, yaml.YAMLError) as err:
        print(f"o-quyen: cannot run: {err}", file=sys.stderr)
        sys.exit(2)
    for line in found:
        print(f"RED: {line}")
    print("o-quyen: ok" if not found else f"o-quyen: {len(found)} miss(es)")
    sys.exit(1 if found else 0)
