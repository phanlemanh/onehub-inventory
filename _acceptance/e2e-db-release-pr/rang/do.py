#!/usr/bin/env python3
"""Would e2e-db reuse a green run on the automatic release pull request? Measured on real CI runs.

    python3 _acceptance/e2e-db-release-pr/rang/do.py [--since 2026-11-28] [--json FILE]

For every CI run of the release branch since the date: the release commit, its parent on main, the files it changes,
the e2e-db key of both trees under E2E_DB_NOT_INPUTS read from the repository's ci.yml (tools/ci_inputs.py) and under
the list of main (git show origin/main:.github/workflows/ci.yml), how long the run's e2e-db job took, and whether the
main run of the parent had a green e2e-db that finished before the pull request run looked for it (the cache entry
exists only after that). Reuse = same key AND main green before the lookup.

Exit 0 when measured, 2 when git or gh cannot be read.
"""

from __future__ import annotations

import json
import subprocess
import sys
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(ROOT / "tools"))

import ci_inputs  # noqa: E402
import yaml  # noqa: E402

BRANCH = "release-please--branches--main--components--onehub-inventory"


def run(*cmd: str) -> str:
    done = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, check=False)
    if done.returncode != 0:
        raise SystemExit(f"do.py: {' '.join(cmd[:4])} failed: {done.stderr.strip()[-300:]}")
    return done.stdout.strip()


def not_inputs(text: str) -> list[str]:
    return yaml.safe_load(text)["env"]["E2E_DB_NOT_INPUTS"].split()


def key(tree: str, patterns: list[str]) -> str:
    return ci_inputs.input_key(ROOT, tree, patterns)


def ts(s: str | None) -> datetime | None:
    return datetime.fromisoformat(s.replace("Z", "+00:00")) if s else None


def e2e_db_job(run_id: int) -> dict | None:
    jobs = json.loads(run("gh", "api", f"repos/{{owner}}/{{repo}}/actions/runs/{run_id}/jobs", "--paginate"))["jobs"]
    return next((j for j in jobs if j["name"] == "e2e-db"), None)


def main_run(sha: str) -> dict | None:
    runs = json.loads(
        run("gh", "api", f"repos/{{owner}}/{{repo}}/actions/workflows/ci.yml/runs?head_sha={sha}&event=push")
    )["workflow_runs"]
    return runs[0] if runs else None


def minutes(job: dict | None) -> float | None:
    if not job or not job.get("started_at") or not job.get("completed_at"):
        return None
    return round((ts(job["completed_at"]) - ts(job["started_at"])).total_seconds() / 60, 1)


def main(argv: list[str]) -> int:
    since = argv[argv.index("--since") + 1] if "--since" in argv else "2026-11-28"
    new = not_inputs((ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8"))
    old = not_inputs(run("git", "show", "origin/main:.github/workflows/ci.yml"))
    runs = json.loads(run("gh", "run", "list", "--workflow", "ci.yml", "--branch", BRANCH, "--limit", "100",
                          "--json", "databaseId,headSha,createdAt,status,conclusion"))
    rows = []
    for r in sorted(runs, key=lambda r: r["createdAt"]):
        if r["createdAt"][:10] < since:
            continue
        head = r["headSha"]
        if subprocess.run(["git", "cat-file", "-e", head], cwd=ROOT, capture_output=True).returncode != 0:
            rows.append({"run": r["databaseId"], "head": head[:10], "note": "commit no longer fetchable"})
            continue
        parent = run("git", "rev-parse", f"{head}^")
        files = run("git", "diff", "--name-only", parent, head).splitlines()
        kp_new, kh_new = key(f"{parent}^{{tree}}", new), key(f"{head}^{{tree}}", new)
        kp_old, kh_old = key(f"{parent}^{{tree}}", old), key(f"{head}^{{tree}}", old)
        job = e2e_db_job(r["databaseId"])
        mrun = main_run(parent)
        mjob = e2e_db_job(mrun["id"]) if mrun else None
        lookup = ts(job["started_at"]) if job and job.get("started_at") else None
        main_done = ts(mjob["completed_at"]) if mjob and mjob.get("conclusion") == "success" else None
        rows.append({
            "run": r["databaseId"], "created": r["createdAt"], "head": head[:10], "parent": parent[:10],
            "files": files, "same_key_new": kp_new == kh_new, "same_key_old": kp_old == kh_old,
            "e2e_db_min": minutes(job), "e2e_db_conclusion": job and job.get("conclusion"),
            "main_e2e_db": mjob and mjob.get("conclusion"), "main_e2e_db_done": mjob and mjob.get("completed_at"),
            "main_green_before_lookup": bool(main_done and lookup and main_done <= lookup),
            "main_green_ever": bool(main_done),
        })
    if "--json" in argv:
        Path(argv[argv.index("--json") + 1]).write_text(json.dumps(rows, indent=1, ensure_ascii=False) + "\n")
    hdr = "run          created              files                                   key(new) key(old) e2e-db  main-e2e-db  green-before-lookup"
    print(hdr)
    for x in rows:
        if "note" in x:
            print(f"{x['run']}  {x['head']}  {x['note']}")
            continue
        print(f"{x['run']}  {x['created']}  {','.join(x['files'])[:38]:38}  {'same' if x['same_key_new'] else 'CHG':8} "
              f"{'same' if x['same_key_old'] else 'CHG':8} {x['e2e_db_min']!s:6}  {x['main_e2e_db']!s:11}  "
              f"{x['main_green_before_lookup']}")
    real = [x for x in rows if "note" not in x]
    print(f"do: {len(real)} runs; same key under the new list: {sum(x['same_key_new'] for x in real)}; "
          f"under main's list: {sum(x['same_key_old'] for x in real)}; main green before the lookup: "
          f"{sum(x['main_green_before_lookup'] for x in real)}; reuse = both: "
          f"{sum(x['same_key_new'] and x['main_green_before_lookup'] for x in real)}; "
          f"e2e-db minutes: {round(sum(x['e2e_db_min'] or 0 for x in real))}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
