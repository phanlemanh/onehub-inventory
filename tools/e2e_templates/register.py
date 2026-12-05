#!/usr/bin/env python3
"""Print the screen register and the role list as JSON, read by the row 1d reader (roadmap row 1f).

  python3 tools/e2e_templates/register.py [--root DIR]

The browser suite in tests/e2e/screens reads this instead of parsing YAML itself, so a wrong register
fails there with the same words `make check` prints. Exit 0 always; problems go in "errors".
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "coverage_matrix"))
sys.path.insert(0, str(HERE.parent))
from registry import LABELS_FILE, load_registry  # noqa: E402
from repo_ontology import YamlError, load_yaml_file  # noqa: E402


def title_text(root: Path, key: Any) -> str | None:
    """Display name of a label key (its `pref`), or None when the screen has no title."""
    if key is None:
        return None
    try:
        doc = load_yaml_file(root / LABELS_FILE) or {}
    except YamlError:
        return None
    concept = (doc.get("concepts") or {}).get(key)
    return str(concept["pref"]) if isinstance(concept, dict) and concept.get("pref") else None


def entry_problems(screens: dict[str, dict[str, Any]]) -> list[str]:
    """`vao_vung` (optional): the path the grid region suite opens, only on a grid screen and under its own route."""
    problems: list[str] = []
    for sid, item in screens.items():
        if "vao_vung" not in item:
            continue
        entry, route = str(item["vao_vung"] or ""), str(item["route"] or "")
        if item["family"] != "grid":
            problems.append(f"{sid}: vao_vung chi cho ho grid")
        elif entry != route and not entry.startswith((f"{route}?", f"{route}#", f"{route}/")):
            problems.append(f"{sid}: vao_vung ngoai man")
    return problems


DECISIONS_FILE = "design/decisions.yaml"


def decision_ids(root: Path) -> set[str]:
    """Ids of the design decisions ledger; empty when it is missing or unreadable."""
    try:
        doc = load_yaml_file(root / DECISIONS_FILE) or {}
    except YamlError:
        return set()
    rows = doc.get("decisions") if isinstance(doc, dict) else None
    return {str(r["id"]) for r in rows or [] if isinstance(r, dict) and r.get("id")}


def empty_no_step_problems(root: Path, screens: dict[str, dict[str, Any]]) -> list[str]:
    """`trong_khong_buoc` (optional, grid only): regions whose empty state offers no next step, each by the address the
    region suite opens and the id of the design decision that says so (row VP13). The browser suite then asks the
    opposite of such a region: no button and no link inside it, and words that say why."""
    problems: list[str] = []
    ids: set[str] | None = None
    for sid, item in screens.items():
        if "trong_khong_buoc" not in item:
            continue
        value = item["trong_khong_buoc"]
        if item["family"] != "grid":
            problems.append(f"{sid}: trong_khong_buoc chi cho ho grid")
            continue
        if not isinstance(value, list) or not all(
            isinstance(d, dict)
            and set(d) == {"vung", "so"}
            and isinstance(d["vung"], str)
            and isinstance(d["so"], str)
            for d in value
        ):
            problems.append(f"{sid}: trong_khong_buoc phai la danh sach {{vung, so}}")
            continue
        measured = str(item.get("vao_vung") or item["route"] or "")
        for d in value:
            if d["vung"] != measured:
                problems.append(f"{sid}: trong_khong_buoc cho vung khong do: {d['vung']}")
            if ids is None:
                ids = decision_ids(root)
            if d["so"] not in ids:
                problems.append(f"{sid}: trong_khong_buoc dan dong so khong co: {d['so']}")
    return problems


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=str(HERE.parent.parent))
    root = Path(parser.parse_args().root).resolve()
    reg = load_registry(root)
    out = {
        "errors": reg.errors + entry_problems(reg.screens) + empty_no_step_problems(root, reg.screens),
        "roles": [{"name": n, "label": reg.role_labels.get(n)} for n in reg.role_names],
        "screens": [
            {
                "id": sid,
                "route": item["route"],
                "title": item["title"],
                "title_text": title_text(root, item["title"]),
                "family": item["family"],
                "audience": item["audience"],
                "status": item["status"],
                **({"vao_vung": item["vao_vung"]} if "vao_vung" in item else {}),
                **({"trong_khong_buoc": item["trong_khong_buoc"]} if "trong_khong_buoc" in item else {}),
            }
            for sid, item in reg.screens.items()
        ],
    }
    json.dump(out, sys.stdout, ensure_ascii=False)
    sys.stdout.write("\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
