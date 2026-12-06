#!/usr/bin/env python3
"""AC-7: the four pull requests of 2026-12-02 under the e2e-db list of the workflow at HEAD.

    python3 _acceptance/e2e-db-narrow-on-pr/rang/e7.py [--pha]

Expected, written before the run: 162 runs on design/theme.json and tools/design-assembly/waiting.mjs; 163 and 164
reuse the green run; 165 runs on its three tests/e2e files. --pha measures under the old shared list
(HEAVY_NOT_INPUTS): it must go red with «AC-7 HONG: PR 163 runs». Reads GitHub (gh pr view), read only.
"""

from __future__ import annotations

import sys
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(HERE))

from do import measure  # noqa: E402

EXPECTED = {
    162: ("runs", ["design/theme.json", "tools/design-assembly/waiting.mjs"]),
    163: ("reuses the green run", []),
    164: ("reuses the green run", []),
    165: ("runs", ["tests/e2e/phone-list.ts", "tests/e2e/screens/sent.spec.ts", "tests/e2e/vung-da-hydrate.spec.ts"]),
}


def main(argv: list[str]) -> int:
    env = yaml.safe_load((ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8"))["env"]
    if "E2E_DB_NOT_INPUTS" not in env:
        print("AC-7 HONG: ci.yml has no E2E_DB_NOT_INPUTS")
        return 1
    heavy = env["HEAVY_NOT_INPUTS"].split()
    e2e_db = heavy if "--pha" in argv else env["E2E_DB_NOT_INPUTS"].split()
    bad = []
    for number, (verdict, inputs) in EXPECTED.items():
        row = measure(str(number), e2e_db, heavy)
        print(f"PR {number}: {row['e2e_db']} — inputs: {', '.join(row['inputs']) or 'none'}")
        if row["e2e_db"] != verdict:
            bad.append(f"PR {number} {row['e2e_db'].split()[0]}")
        elif sorted(row["inputs"]) != sorted(inputs):
            bad.append(f"PR {number} inputs {row['inputs']}")
    if bad:
        print("AC-7 HONG: " + "; ".join(bad))
        return 1
    print("AC-7 ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
