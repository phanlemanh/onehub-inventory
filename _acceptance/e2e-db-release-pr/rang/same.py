#!/usr/bin/env python3
"""AC-7: the workflow at HEAD differs from the base's only in the agreed lines.

    python3 _acceptance/e2e-db-release-pr/rang/same.py [--base REF] [--file FILE] [--pha] [--chi-danh-sach]

The base is `git merge-base origin/main HEAD`. Comment lines, and lines removed and added back unchanged, are set
aside; every other line the diff removes or adds
must be in the lists below, copied from the plan (docs/superpowers/plans/2026-12-02-e2e-db-release-pr.md) before the
workflow was edited: the head of E2E_DB_NOT_INPUTS, the step `Same inputs as main`, and the six conditions after it.
--chi-danh-sach (the owner keeps part 1 only) allows the list line alone. --pha checks a copy of HEAD's file whose
`check` job waits for [quick, e2e-db]: it must go red with «PH-7 HONG: ci.yml changes a line outside the agreed».
"""

from __future__ import annotations

import difflib
from collections import Counter
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
WORKFLOW = ".github/workflows/ci.yml"

OLD_IF = "steps.earlier.outputs.cache-hit != 'true'"
NEW_IF = "steps.earlier.outputs.cache-hit != 'true' && steps.main.outputs.same != 'true'"
LIST_REMOVED = ["    wiki/** *.md _acceptance/** LO-TRINH.html"]
LIST_ADDED = ["    wiki/** *.md _acceptance/** LO-TRINH.html .release-please-manifest.json .repo-setup.json"]
COND_REMOVED = [f"        if: {OLD_IF}"] * 2 + [f"      - if: {OLD_IF}"] * 4
COND_ADDED = [f"        if: {NEW_IF}"] * 2 + [f"      - if: {NEW_IF}"] * 4
STEP_ADDED = [
    "      - name: Same inputs as main",
    "        id: main",
    "        if: github.event_name == 'pull_request' && steps.earlier.outputs.cache-hit != 'true'",
    "        env:",
    "          KEY: ${{ steps.key.outputs.key }}",
    "        run: |",
    "          parent=$(git cat-file -p HEAD | sed -n 's/^parent //p' | head -n 1)",
    '          if [ -z "$parent" ] || ! git fetch -q --no-tags --depth=1 origin "$parent"; then',
    '            echo "e2e-db runs: cannot read main"',
    "            exit 0",
    "          fi",
    '          if ! git diff --quiet "$parent" HEAD -- .github/workflows/ci.yml; then',
    '            echo "e2e-db runs: this pull request changes .github/workflows/ci.yml, which holds the list"',
    "            exit 0",
    "          fi",
    '          if ! main_key=$(python3 tools/ci_inputs.py key --rev "$parent" --not-inputs "$E2E_DB_NOT_INPUTS"); then',
    '            echo "e2e-db runs: cannot read main"',
    "            exit 0",
    "          fi",
    '          if [ "heavy-ok-e2e-db-$main_key" = "$KEY" ]; then',
    '            echo "same=true" >> "$GITHUB_OUTPUT"',
    '            echo "e2e-db not run: no input changed from main $parent; see the e2e-db run of main for that commit." \\',
    '              | tee -a "$GITHUB_STEP_SUMMARY"',
    "          else",
    '            echo "e2e-db runs: inputs differ from main $parent"',
    "          fi",
]


def git(*args: str) -> str:
    done = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=False)
    if done.returncode != 0:
        raise SystemExit(f"same.py: git {' '.join(args)} failed: {done.stderr.strip()}")
    return done.stdout


def code(text: str) -> list[str]:
    return [line for line in text.splitlines() if not line.lstrip().startswith("#")]


def main(argv: list[str]) -> int:
    base = argv[argv.index("--base") + 1] if "--base" in argv else git("merge-base", "origin/main", "HEAD").strip()
    have = Path(argv[argv.index("--file") + 1] if "--file" in argv else ROOT / WORKFLOW).read_text(encoding="utf-8")
    if "--chi-danh-sach" in argv:
        want_removed, want_added = LIST_REMOVED, LIST_ADDED
    else:
        want_removed, want_added = LIST_REMOVED + COND_REMOVED, LIST_ADDED + STEP_ADDED + COND_ADDED
    if "--pha" in argv:
        broken = have.replace("    needs: [quick]\n", "    needs: [quick, e2e-db]\n", 1)
        if broken == have:
            print("same.py: the break copy changed nothing", file=sys.stderr)
            return 2
        have = broken
    removed, added = [], []
    for line in difflib.unified_diff(code(git("show", f"{base}:{WORKFLOW}")), code(have), lineterm="", n=0):
        if line.startswith(("---", "+++", "@@")):
            continue
        (removed if line.startswith("-") else added).append(line[1:])
    # A line the diff removes and adds back unchanged (difflib aligning around the new step) is no change.
    moved = Counter(removed) & Counter(added)
    removed, added = list((Counter(removed) - moved).elements()), list((Counter(added) - moved).elements())
    print(f"same: base {base[:8]}; code lines removed {len(removed)}, added {len(added)}")
    if sorted(removed) != sorted(want_removed) or sorted(added) != sorted(want_added):
        for line in [f"- {x}" for x in removed if x not in want_removed] + [f"+ {x}" for x in added if x not in want_added]:
            print(f"same: unexpected {line}")
        for line in [f"- {x}" for x in want_removed if x not in removed] + [f"+ {x}" for x in want_added if x not in added]:
            print(f"same: missing {line}")
        print("PH-7 HONG: ci.yml changes a line outside the agreed")
        return 1
    print("same: only the e2e-db list, the main step and the conditions after it changed")
    print("PH-7 ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
