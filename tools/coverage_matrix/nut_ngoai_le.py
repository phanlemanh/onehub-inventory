#!/usr/bin/env python3
"""Print the button keeper's exceptions of the screen register, and which roadmap rows are done, as JSON (row VP12, AC-8).

  python3 tools/coverage_matrix/nut_ngoai_le.py [--root DIR]

Each screen's `nut_ngoai_le`, and the App Shell's (`khung`) as screen `*`, read through the row 1d reader so a wrong
shape fails with the words `make check` prints. "hang" maps each row of docs/plan/lo-trinh.json to "xong" when its
loop's contract is closed (contracts.CLOSED), else "chua": a drift may only point at a row not done. Exit 0 always;
problems go in "errors". Standard library only.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent))
import re  # noqa: E402

from contracts import CLOSED  # noqa: E402
from registry import SCREENS_FILE, _load, load_registry  # noqa: E402

ROADMAP_FILE = "docs/plan/lo-trinh.json"
STATUS = re.compile(r"^status:\s*(\S+)", re.M)


def row_states(root: Path) -> dict[str, str]:
    """Each roadmap row: "xong" when the contract of its loop (`slug`) is closed, else "chua"."""
    out: dict[str, str] = {}
    for row in json.loads((root / ROADMAP_FILE).read_text(encoding="utf-8")).get("hang", []):
        contract = root / "_acceptance" / str(row.get("slug") or "") / "contract.md"
        found = STATUS.search(contract.read_text(encoding="utf-8")) if row.get("slug") and contract.is_file() else None
        out[str(row["ma"])] = "xong" if found and found.group(1) in CLOSED else "chua"
    return out


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=str(HERE.parent.parent))
    root = Path(parser.parse_args().root).resolve()
    reg = load_registry(root)
    out: list[dict[str, str]] = []
    errors = [e for e in reg.errors if "nut_ngoai_le" in e]
    if not errors:
        frame = (_load(root, SCREENS_FILE, []) or {}).get("khung") or {}
        owners = [("*", frame.get("nut_ngoai_le") if isinstance(frame, dict) else None)]
        owners += [(sid, item.get("nut_ngoai_le")) for sid, item in reg.screens.items()]
        for man, items in owners:
            for item in items or []:
                out.append({"man": man, **{k: str(v) for k, v in item.items()}})
    print(json.dumps({"errors": errors, "ngoai_le": out, "hang": row_states(root)}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
