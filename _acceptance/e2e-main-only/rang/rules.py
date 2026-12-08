"""E4: the branch rules of main on GitHub, read only. The ruleset named "main" requires exactly the
checks check and gate; no active ruleset on the default branch requires e2e or e2e-db; there is
no classic branch protection that could require them.

  python3 rules.py [--from FILE]   # FILE: JSON list of rulesets as `gh api .../rulesets/<id>` gives
"""

from __future__ import annotations

import json
import subprocess
import sys

REPO = "phanlemanh/onehub-inventory"


def gh(path: str) -> tuple[int, str]:
    p = subprocess.run(["gh", "api", path], capture_output=True, text=True)
    return p.returncode, p.stdout + p.stderr


def live() -> list[dict]:
    code, out = gh(f"repos/{REPO}/rulesets")
    if code != 0:
        raise SystemExit(f"E4 HONG: khong doc duoc rulesets: {out.strip()}")
    sets = []
    for r in json.loads(out):
        code, one = gh(f"repos/{REPO}/rulesets/{r['id']}")
        if code != 0:
            raise SystemExit(f"E4 HONG: khong doc duoc ruleset {r['id']}")
        sets.append(json.loads(one))
    code, out = gh(f"repos/{REPO}/branches/main/protection")
    if code == 0:
        sets.append({"name": "classic-protection", "raw": json.loads(out)})
    elif "Branch not protected" not in out:
        raise SystemExit(f"E4 HONG: khong doc duoc bao ve nhanh: {out.strip()}")
    return sets


def required(rs: dict) -> list[str]:
    out = []
    for rule in rs.get("rules", []):
        if rule.get("type") == "required_status_checks":
            out += [c["context"] for c in rule["parameters"]["required_status_checks"]]
    return out


def on_default(rs: dict) -> bool:
    inc = ((rs.get("conditions") or {}).get("ref_name") or {}).get("include", [])
    return rs.get("target") == "branch" and rs.get("enforcement") == "active" and (
        "~DEFAULT_BRANCH" in inc or "refs/heads/main" in inc or "~ALL" in inc
    )


def main(argv: list[str]) -> int:
    sets = json.loads(open(argv[argv.index("--from") + 1]).read()) if "--from" in argv else live()
    problems = []
    main_set = [s for s in sets if s.get("name") == "main"]
    for s in sets:
        if s.get("name") == "classic-protection":
            problems.append("nhanh main co bao ve kieu cu — phai doc required checks cua no")
            continue
        req = required(s)
        print(f"rules: {s.get('name')} ({s.get('enforcement')}, {'default branch' if on_default(s) else 'other'}): {sorted(req)}")
        if on_default(s):
            hit = [c for c in req if c in ("e2e", "e2e-db")]
            if hit:
                problems.append(f"ruleset {s.get('name')} con bat {', '.join(hit)}")
    if len(main_set) != 1:
        problems.append("khong co dung mot ruleset ten main")
    elif not on_default(main_set[0]) or sorted(required(main_set[0])) != ["check", "gate"]:
        problems.append(f"ruleset main bat {sorted(required(main_set[0]))}, khong phai [check, gate]")
    if problems:
        for p in problems:
            print(f"E4 HONG: {p}")
        return 1
    print("E4 ok: ruleset main requires exactly check and gate; no active ruleset on main requires e2e or e2e-db; no classic protection")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
