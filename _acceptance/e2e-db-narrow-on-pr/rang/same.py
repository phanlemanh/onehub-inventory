#!/usr/bin/env python3
"""AC-6: the workflow at HEAD differs from the base's only in the three agreed places.

    python3 _acceptance/e2e-db-narrow-on-pr/rang/same.py [--base REF] [--file FILE] [--pha]

The base is `git merge-base origin/main HEAD`. Comment lines are set aside; every other line the diff removes or
adds must be in the lists below, written before the patch was applied: the e2e-db list, the e2e-db key step reading
it, and the ceiling. The check does not use rang/patched.py, so a patch tool that changed more would be caught.
--pha checks a copy of HEAD's file whose `check` job waits for [quick, e2e-db]: it must go red with
«AC-6 HONG: ci.yml changes a line outside the three agreed».
"""

from __future__ import annotations

import difflib
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
WORKFLOW = ".github/workflows/ci.yml"

REMOVED = [
    "          key=$(python3 tools/ci_inputs.py key)",
    "    timeout-minutes: 60",
]
ADDED = [
    "  E2E_DB_NOT_INPUTS: >-",
    "    wiki/** *.md _acceptance/** LO-TRINH.html",
    "    docs/*.md docs/plan/** docs/superpowers/** docs/tri-thuc/**",
    "    .claude/** .mcp.json .devcontainer/** .github/** governance/**",
    "    design/decisions.yaml design/waiting/** design/tool-stamp.json design/escapes.md design/export/**",
    "    design/language.md design/behaviors.md design/book-words.json design/reui-catalog.json",
    "    tools/autonomy.py tools/autonomy_card.py tools/ci_verdict.py tools/commit_msg.py tools/github_check.py",
    "    tools/github_setup.py tools/sdlc_*.py tools/wiki_lint.py tools/round_metrics/** tools/reui_catalog/**",
    '          key=$(python3 tools/ci_inputs.py key --not-inputs "$E2E_DB_NOT_INPUTS")',
    "    timeout-minutes: 90",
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
    print(f"same: base {base[:8]}; code lines removed {len(removed)}, added {len(added)}")
    if sorted(removed) != sorted(REMOVED) or sorted(added) != sorted(ADDED):
        for line in [f"- {x}" for x in removed if x not in REMOVED] + [f"+ {x}" for x in added if x not in ADDED]:
            print(f"same: unexpected {line}")
        for line in [f"- {x}" for x in REMOVED if x not in removed] + [f"+ {x}" for x in ADDED if x not in added]:
            print(f"same: missing {line}")
        print("AC-6 HONG: ci.yml changes a line outside the three agreed")
        return 1
    print("same: only the e2e-db list, the e2e-db key step and the ceiling changed")
    print("AC-6 ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
