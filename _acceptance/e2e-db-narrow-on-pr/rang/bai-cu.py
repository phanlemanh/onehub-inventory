#!/usr/bin/env python3
"""AC-8: the tests already in tests/ci-yml-patch.test.ts lose no line but the one ceiling assertion.

    python3 _acceptance/e2e-db-narrow-on-pr/rang/bai-cu.py [--base REF] [--pha]

The base is `git merge-base origin/main HEAD`. Every line the diff removes from the test file must be in REMOVABLE,
written before the change: the fs import line (widened) and the assertion that tied the workflow's ceiling to the signed patch of ci-co-postgres (60).
--pha checks a copy of HEAD's file without the line `expect(block).not.toMatch(/fetch-depth/);`: it must go red with
«AC-8 HONG: removed from the old tests:» and that line.
"""

from __future__ import annotations

import difflib
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
TEST = "tests/ci-yml-patch.test.ts"
REMOVABLE = {
    '    expect(block).toMatch(new RegExp(`^ {4}timeout-minutes: ${ceiling}$`, "m"));',
    # The fs import line, replaced by one that imports more (the new tests need mkdirSync, readdirSync, statSync).
    'import { readFileSync, rmSync, writeFileSync } from "node:fs";',
}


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
        print("AC-8 HONG: removed from the old tests: " + " | ".join(x.strip() for x in extra))
        return 1
    print("AC-8 ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
