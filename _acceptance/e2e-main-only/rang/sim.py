"""E1 and E2: which jobs start for a pull request, a draft and a push to main, and what the summary
check says. Reads the workflow at HEAD, or the file given with --workflow (the two-way cases).

  python3 sim.py e1 [--workflow FILE]
  python3 sim.py e2 [--workflow FILE]
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import lib  # noqa: E402


def read(argv: list[str]) -> dict:
    if "--workflow" in argv:
        return lib.load(Path(argv[argv.index("--workflow") + 1]).read_text())
    return lib.load(lib.WORKFLOW.read_text())


def table(doc: dict) -> dict[str, dict[str, str]]:
    rows = {}
    for ev in lib.EVENTS:
        res = lib.simulate(doc, ev)
        rows[ev] = res
        print(f"sim: {ev}: " + " ".join(f"{j}={'run' if r != 'skipped' else 'skip'}" for j, r in res.items()))
    return rows


def e1(doc: dict) -> int:
    rows = table(doc)
    bad = [ev for ev in ("pr", "pr-draft") if rows[ev]["e2e"] != "skipped"]
    if bad:
        print(f"E1 HONG: e2e chay tren pull_request ({', '.join(bad)})")
        return 1
    if rows["push-main"]["e2e"] == "skipped":
        print("E1 HONG: e2e khong chay khi push len main")
        return 1
    push = doc["on"].get("push") or {}
    if push.get("branches") != ["main"]:
        print(f"E1 HONG: push chay tren nhanh {push.get('branches')}, khong chi main")
        return 1
    if lib.needs_of(doc["jobs"]["e2e"]) != ["quick"]:
        print(f"E1 HONG: e2e cho {lib.needs_of(doc['jobs']['e2e'])}, khong phai [quick]")
        return 1
    print("E1 ok: e2e skips on a pull request and a draft, runs on a push to main after quick; push triggers on main only")
    return 0


def e2(doc: dict) -> int:
    needs = lib.needs_of(doc["jobs"]["check"])
    if needs != ["quick"]:
        print(f"E2 HONG: check cho {needs}, khong phai [quick]")
        # still show what a pull request would get
    if str(doc["jobs"]["check"].get("if", "")).strip() != "always()":
        print("E2 HONG: check khong mang if: always()")
        return 1
    fails = []
    for ev in lib.EVENTS:
        code, out = lib.verdict(doc, lib.simulate(doc, ev, quick="success"))
        print(f"verdict: {ev}, quick green: exit {code}" + (f" — {out}" if out else ""))
        if code != 0:
            fails.append(f"check do tren {ev} khi quick xanh: {out}")
        code, out = lib.verdict(doc, lib.simulate(doc, ev, quick="failure"))
        print(f"verdict: {ev}, quick red: exit {code}" + (f" — {out}" if out else ""))
        if code == 0:
            fails.append(f"check xanh tren {ev} khi quick do")
    if fails or needs != ["quick"]:
        for f in fails:
            print(f"E2 HONG: {f}")
        return 1
    print("E2 ok: check waits for quick only; green when quick is green and red when quick is red, on a pull request, a draft and a push to main (tools/ci_verdict.py)")
    return 0


def main(argv: list[str]) -> int:
    if not argv or argv[0] not in ("e1", "e2"):
        print(__doc__)
        return 2
    doc = read(argv)
    return e1(doc) if argv[0] == "e1" else e2(doc)


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
