#!/usr/bin/env python3
"""Would e2e-db run on these pull requests? Measured on the trees, with the list of the patched workflow.

    python3 _acceptance/e2e-db-narrow-on-pr/rang/do.py <PR> [<PR> ...] [--json FILE]

For each pull request: the base commit and the tree CI checks out (the merge commit when merged, otherwise
`git merge-tree --write-tree base head`), the e2e-db key of both trees with E2E_DB_NOT_INPUTS read from the
workflow this record's patch makes (rang/patched.py), and the changed files that are inputs. Same key = e2e-db
reuses the green run of the base; another key = it runs. The old rule (HEAVY_NOT_INPUTS) is printed beside it.

Exit 0 when measured, 2 when a pull request or a commit cannot be read.
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(ROOT / "tools"))
sys.path.insert(0, str(HERE))

import ci_inputs  # noqa: E402
import yaml  # noqa: E402
from patched import patched  # noqa: E402


def git(*args: str) -> str:
    done = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=False)
    if done.returncode != 0:
        raise SystemExit(f"do.py: git {' '.join(args)} failed: {done.stderr.strip()}")
    return done.stdout.strip()


def lists() -> tuple[list[str], list[str]]:
    workflow = yaml.safe_load(patched((ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8")))
    env = workflow["env"]
    return env["E2E_DB_NOT_INPUTS"].split(), env["HEAVY_NOT_INPUTS"].split()


def pull(number: str) -> dict:
    out = subprocess.run(
        ["gh", "pr", "view", number, "--json", "state,baseRefOid,headRefOid,mergeCommit,title"],
        cwd=ROOT, capture_output=True, text=True, check=False,
    )
    if out.returncode != 0:
        raise SystemExit(f"do.py: gh pr view {number} failed: {out.stderr.strip()}")
    return json.loads(out.stdout)


def measure(number: str, e2e_db: list[str], heavy: list[str]) -> dict:
    pr = pull(number)
    base = pr["baseRefOid"]
    git("fetch", "-q", "origin", f"pull/{number}/head")
    if pr["mergeCommit"]:
        after = git("rev-parse", f"{pr['mergeCommit']['oid']}^{{tree}}")
        how = "merge commit"
    else:
        after = git("merge-tree", "--write-tree", base, pr["headRefOid"]).splitlines()[0]
        how = "merge-tree base+head"
    changed = git("diff", "--name-only", base, after).splitlines()
    key = lambda rev, pats: ci_inputs.input_key(ROOT, rev, pats)  # noqa: E731
    inputs = [p for p in changed if not ci_inputs.is_not_input(p, e2e_db)]
    old_inputs = [p for p in changed if not ci_inputs.is_not_input(p, heavy)]
    same = key(base, e2e_db) == key(after, e2e_db)
    old_same = key(base, heavy) == key(after, heavy)
    return {
        "pr": int(number),
        "title": pr["title"],
        "state": pr["state"],
        "base": base,
        "tree": after,
        "tree_from": how,
        "changed": len(changed),
        "e2e_db": "reuses the green run" if same else "runs",
        "inputs": inputs,
        "before": "reuses the green run" if old_same else "runs",
        "inputs_before": old_inputs,
    }


def main(argv: list[str]) -> int:
    out_file = None
    if "--json" in argv:
        i = argv.index("--json")
        out_file = argv[i + 1]
        argv = argv[:i] + argv[i + 2 :]
    if not argv:
        print(__doc__, file=sys.stderr)
        return 2
    e2e_db, heavy = lists()
    rows = [measure(n, e2e_db, heavy) for n in argv]
    for r in rows:
        print(f"PR {r['pr']} ({r['state']}, {r['changed']} files, {r['tree_from']}): "
              f"e2e-db {r['e2e_db']} — before this change: {r['before']}")
        for p in r["inputs"]:
            print(f"    input: {p}")
        if not r["inputs"]:
            print("    input: none")
    if out_file:
        Path(out_file).write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
