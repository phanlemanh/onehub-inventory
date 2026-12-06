"""E3: apart from the e2e job's `if` and the check job's `needs`, the workflow is the one on the base
of the pull request — triggers, env, permissions, concurrency, every other job (e2e-db, quick,
gate) and every other key of e2e and check. Comments may change; nothing else.

  python3 same.py [--workflow FILE]
"""

from __future__ import annotations

import difflib
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import lib  # noqa: E402

ALLOWED = {("e2e", "if"), ("check", "needs")}


def code_lines(text: str) -> list[str]:
    out = []
    for line in text.split("\n"):
        s = line.strip()
        if s == "" or s.startswith("#"):
            continue
        out.append(line)
    return out


def main(argv: list[str]) -> int:
    head_text = Path(argv[argv.index("--workflow") + 1]).read_text() if "--workflow" in argv else lib.WORKFLOW.read_text()
    base_text = lib.base_workflow()
    head, base = lib.load(head_text), lib.load(base_text)
    problems = []
    for key in sorted(set(head) | set(base), key=str):
        if key == "jobs":
            continue
        if head.get(key) != base.get(key):
            problems.append(f"khoa {key} cua workflow doi")
    names = sorted(set(head["jobs"]) | set(base["jobs"]))
    for name in names:
        h, b = head["jobs"].get(name), base["jobs"].get(name)
        if h is None or b is None:
            problems.append(f"job {name} {'mat' if h is None else 'moi'}")
            continue
        for k in sorted(set(h) | set(b)):
            if h.get(k) != b.get(k) and (name, k) not in ALLOWED:
                problems.append(f"job {name}: khoa {k} doi")
    diff = list(difflib.ndiff(code_lines(base_text), code_lines(head_text)))
    changed = [l[2:] for l in diff if l.startswith("+ ")]
    gone = [l[2:] for l in diff if l.startswith("- ")]
    print(f"same: base {lib.base_ref()[:8]}; code lines added {len(changed)}, removed {len(gone)}")
    for l in changed:
        print(f"  + {l.strip()}")
    for l in gone:
        print(f"  - {l.strip()}")
    if len(changed) != 2 or len(gone) != 2:
        problems.append(f"so dong ma doi khac 2/2 ({len(changed)}/{len(gone)})")
    if problems:
        for p in problems:
            print(f"E3 HONG: {p}")
        return 1
    print("E3 ok: only e2e.if and check.needs changed; triggers, env, concurrency, e2e-db, quick, gate and the steps of e2e are the base's")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
