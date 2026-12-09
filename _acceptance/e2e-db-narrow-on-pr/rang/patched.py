#!/usr/bin/env python3
"""Print the workflow as this record's patch makes it, read from the file given (default: the repository's ci.yml).

    python3 _acceptance/e2e-db-narrow-on-pr/rang/patched.py [ci.yml] > copy.yml

Four replacements, each must match exactly once: the e2e-db list of files that are not inputs, the key step of
e2e-db reading it, the ceiling 60 -> 90, and the 40-minute remark of `check`. The patch in this record
(ci-yml.patch) is the diff between the file and this output; the owner allows applying it at the scope gate.
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]

NOT_INPUTS = """\
  # Files `make ci-db` does not read, for e2e-db only (owner, 2026-12-02: «đồng ý thu hẹp»), measured in
  # _acceptance/e2e-db-narrow-on-pr: machine settings, CI and governance files, the design ledgers the run never
  # opens, and tools it never calls. docs/van-hanh/** stays an input (tests/db/sao-luu.db.test.ts reads the runbook);
  # so do design/screens/**, design/intake/**, design/patterns/**, design/theme.json and tools/design-assembly/**,
  # which `make ci-db` reads first to draw the screens ledger. tests/ci-yml-patch.test.ts holds both directions.
  E2E_DB_NOT_INPUTS: >-
    wiki/** *.md _acceptance/** LO-TRINH.html
    docs/*.md docs/plan/** docs/superpowers/** docs/tri-thuc/**
    .claude/** .mcp.json .devcontainer/** .github/** governance/**
    design/decisions.yaml design/waiting/** design/tool-stamp.json design/escapes.md design/export/**
    design/language.md design/behaviors.md design/book-words.json design/reui-catalog.json
    tools/autonomy.py tools/autonomy_card.py tools/ci_verdict.py tools/commit_msg.py tools/github_check.py
    tools/github_setup.py tools/sdlc_*.py tools/wiki_lint.py tools/round_metrics/** tools/reui_catalog/**
"""

REPLACEMENTS = [
    (
        '  HEAVY_NOT_INPUTS: "docs/** wiki/** *.md _acceptance/** LO-TRINH.html"\n',
        '  HEAVY_NOT_INPUTS: "docs/** wiki/** *.md _acceptance/** LO-TRINH.html"\n' + NOT_INPUTS,
    ),
    (
        "          key=$(python3 tools/ci_inputs.py key)\n"
        '          echo "key=heavy-ok-e2e-db-$key" >> "$GITHUB_OUTPUT"\n',
        '          key=$(python3 tools/ci_inputs.py key --not-inputs "$E2E_DB_NOT_INPUTS")\n'
        '          echo "key=heavy-ok-e2e-db-$key" >> "$GITHUB_OUTPUT"\n',
    ),
    (
        "  # tests, on a Postgres of this run only (db/scripts/ci-db.sh, connected as quy_hang_login).\n"
        "  e2e-db:\n"
        "    needs: quick\n"
        "    if: github.event_name != 'pull_request' || !github.event.pull_request.draft\n"
        "    runs-on: ubuntu-latest\n"
        "    timeout-minutes: 60\n",
        "  # tests, on a Postgres of this run only (db/scripts/ci-db.sh, connected as quy_hang_login). On main it runs\n"
        "  # after every merge; a pull request that changes only E2E_DB_NOT_INPUTS reuses the green run of the same\n"
        "  # inputs. Ceiling 90 minutes (owner, 2026-12-02): a full run takes 44 to 47 minutes and two stopped at 60.\n"
        "  e2e-db:\n"
        "    needs: quick\n"
        "    if: github.event_name != 'pull_request' || !github.event.pull_request.draft\n"
        "    runs-on: ubuntu-latest\n"
        "    timeout-minutes: 90\n",
    ),
    (
        "  # run that reaches its 40-minute ceiling does not hold a merge.",
        "  # run that reaches its ceiling does not hold a merge.",
    ),
]


def patched(text: str) -> str:
    for old, new in REPLACEMENTS:
        count = text.count(old)
        if count != 1:
            raise SystemExit(f"patched.py: expected one match, found {count}: {old.splitlines()[0].strip()}")
        text = text.replace(old, new, 1)
    return text


if __name__ == "__main__":
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / ".github/workflows/ci.yml"
    sys.stdout.write(patched(source.read_text(encoding="utf-8")))
