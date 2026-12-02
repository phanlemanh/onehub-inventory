#!/usr/bin/env python3
"""AC-9: the tests already in tests/ci-yml-patch.test.ts lose no line.

    python3 _acceptance/e2e-db-release-pr/rang/bai-cu.py [--base REF] [--pha]

The base is `git merge-base origin/main HEAD`. The diff of the test file may only add lines (the matrix rows, the
blocks «(PH-n)»): REMOVABLE is empty, written before the change. --pha checks a copy of HEAD's file without the line
`expect(block).not.toMatch(/fetch-depth/);`: it must go red with «PH-9 HONG: removed from the old tests:» and that line.
"""

from __future__ import annotations

import difflib
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
TEST = "tests/ci-yml-patch.test.ts"
REMOVABLE: set[str] = set()


def git(*args: str) -> str:
    done = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=False)
    if done.returncode != 0:
        raise SystemExit(f"bai-cu.py: git {' '.join(args)} failed: {done.stderr.strip()}")
    return done.stdout


def main(argv: list[str]) -> int:
    base = argv[argv.index("--base") + 1] if "--base" in argv else git("merge-base", "origin/main", "HEAD").strip()
    have = (ROOT / TEST).read_text(encoding="utf-8")
    if "--pha" in argv:
        broken = have.replace("    expect(block).not.toMatch(/fetch-depth/);\n", "", 1)
        if broken == have:
            print("bai-cu.py: the break copy changed nothing", file=sys.stderr)
            return 2
        have = broken
    removed = [
        line[1:]
        for line in difflib.unified_diff(git("show", f"{base}:{TEST}").splitlines(), have.splitlines(), lineterm="", n=0)
        if line.startswith("-") and not line.startswith("---")
    ]
    extra = [line for line in removed if line not in REMOVABLE]
    print(f"bai-cu: base {base[:8]}; lines removed from the test file {len(removed)}")
    if extra:
        print("PH-9 HONG: removed from the old tests: " + " | ".join(x.strip() for x in extra))
        return 1
    print("PH-9 ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
