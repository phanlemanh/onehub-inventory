#!/usr/bin/env python3
"""AC-3 (a): every file the preparation of `make ci-db` opens is an input of e2e-db.

    python3 _acceptance/e2e-db-narrow-on-pr/rang/doc-that.py [--workflow FILE] [--pha]

`make ci-db` waits for `design-role-table` (mk/design-role-table.mk), which waits for `design-derived`
(`node tools/design-assembly/derived.mjs --quiet`, mk/design-assembly.mk) and then runs
`tools/coverage_matrix/buttons.py`; `make -n ci-db` must print exactly those two and db/scripts/ci-db.sh, so a new
prerequisite turns the tool red. This tool runs those two commands as make does, records every file they open
(rang/trace.cjs, rang/pytrace.py) plus the ES modules derived.mjs imports (walked from its relative imports), keeps
the paths inside the repository, and checks each against E2E_DB_NOT_INPUTS read from the workflow (default: the
repository's ci.yml). --pha adds `design/screens/**` to the list: the run must go red with «AC-3 HONG:» and the
matched path. The two commands only write the derived files the repository keeps out of git.
"""

from __future__ import annotations

import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(ROOT / "tools"))

import ci_inputs  # noqa: E402

IMPORT = re.compile(r"""(?:from|import\()\s*["'](\.[^"']+)["']""")


def import_closure(entry: Path) -> set[Path]:
    seen: set[Path] = set()
    todo = [entry]
    while todo:
        f = todo.pop().resolve()
        if f in seen or not f.is_file():
            continue
        seen.add(f)
        for rel in IMPORT.findall(f.read_text(encoding="utf-8")):
            todo.append(f.parent / rel)
    return seen


# What `make -n ci-db` prints, written before the run: the two preparation commands this tool traces, then the run.
MAKE_PLAN = [
    "if [ -f tools/design-assembly/derived.mjs ]; then node tools/design-assembly/derived.mjs --quiet; fi",
    "python3 tools/coverage_matrix/buttons.py >/dev/null",
    "bash db/scripts/ci-db.sh",
]


def make_plan() -> list[str]:
    done = subprocess.run(["make", "-n", "ci-db"], cwd=ROOT, capture_output=True, text=True, check=False)
    if done.returncode != 0:
        raise SystemExit(f"doc-that.py: make -n ci-db exited {done.returncode}: {done.stderr.strip()[-400:]}")
    return [line.strip() for line in done.stdout.splitlines() if line.strip()]


def run_traced(log: Path) -> None:
    env = {**os.environ, "TRACE_OUT": str(log), "NODE_OPTIONS": f"--require {HERE / 'trace.cjs'}"}
    for cmd in (
        ["node", "tools/design-assembly/derived.mjs", "--quiet"],
        ["python3", str(HERE / "pytrace.py"), "tools/coverage_matrix/buttons.py"],
    ):
        done = subprocess.run(cmd, cwd=ROOT, env=env, capture_output=True, text=True, check=False)
        if done.returncode != 0:
            raise SystemExit(f"doc-that.py: {' '.join(cmd)} exited {done.returncode}: {done.stderr.strip()[-400:]}")


def main(argv: list[str]) -> int:
    workflow = Path(argv[argv.index("--workflow") + 1]) if "--workflow" in argv else ROOT / ".github/workflows/ci.yml"
    env = yaml.safe_load(workflow.read_text(encoding="utf-8"))["env"]
    if "E2E_DB_NOT_INPUTS" not in env:
        print("AC-3 HONG: the workflow has no E2E_DB_NOT_INPUTS")
        return 1
    patterns = env["E2E_DB_NOT_INPUTS"].split()
    if "--pha" in argv:
        patterns.append("design/screens/**")
    plan = make_plan()
    if plan != MAKE_PLAN:
        print("AC-3 HONG: make ci-db runs commands this tool does not trace: " + " | ".join(plan))
        return 1
    print("doc-that: make -n ci-db = the two traced preparation commands, then db/scripts/ci-db.sh")
    with tempfile.TemporaryDirectory() as tmp:
        log = Path(tmp) / "reads.txt"
        log.touch()
        run_traced(log)
        paths = {Path(line) for line in log.read_text(encoding="utf-8").splitlines() if line}
    paths |= import_closure(ROOT / "tools/design-assembly/derived.mjs")
    root = ROOT.resolve()
    rel = set()
    for p in paths:
        try:
            r = p.resolve().relative_to(root).as_posix()
        except ValueError:
            continue
        if r and not r.startswith(("node_modules/", ".git/")) and "__pycache__" not in r and (root / r).is_file():
            rel.add(r)
    matched = sorted(p for p in rel if ci_inputs.is_not_input(p, patterns))
    print(f"doc-that: {len(rel)} files opened by the preparation of make ci-db, {len(matched)} match E2E_DB_NOT_INPUTS")
    if not rel:
        print("AC-3 HONG: the trace recorded no file")
        return 1
    if matched:
        print("AC-3 HONG: " + ", ".join(matched))
        return 1
    print("AC-3 ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
