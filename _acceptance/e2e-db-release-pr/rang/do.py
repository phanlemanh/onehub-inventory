#!/usr/bin/env python3
"""Would e2e-db reuse a green run on the automatic release pull request? Measured on real CI runs.

    python3 _acceptance/e2e-db-release-pr/rang/do.py [--since 2026-11-28] [--json FILE] [--pha] [--chi-danh-sach]

For every CI run of the release branch since the date: the release commit, its parent on main, the files it changes,
the e2e-db key of both trees under E2E_DB_NOT_INPUTS read from the repository's ci.yml (tools/ci_inputs.py) and under
the list of main (the merge-base with origin/main, so the count holds after main moves), how long the run's e2e-db job took, and whether the
main run of the parent had a green e2e-db that finished before the pull request run looked for it (the cache entry
exists only after that). Reuse = same key AND main green before the lookup. The step `Same inputs as main` skips a run
when the key under the new list is the same as its parent's (the release branch is rebuilt on main each time, so the
release commit's parent stands for the merge commit's first parent).

AC-8 holds (`PH-8 ok`) when there are at least 22 runs, the key is the same under the new list in every run and under
main's in none, no run could reuse a green run, and the main step skips every run. --chi-danh-sach (the owner keeps
part 1 only) counts the main step as skipping none and pins that at 0. --pha measures under main's list in place of
the new one: it must go red with «PH-8 HONG: release PR runs under main's list».

Exit 0 when AC-8 holds, 1 when it does not, 2 when git or gh cannot be read.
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
        print(f"do.py: {' '.join(cmd[:4])} failed: {done.stderr.strip()[-300:]}", file=sys.stderr)
        raise SystemExit(2)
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
    base = run("git", "merge-base", "origin/main", "HEAD")
    old = not_inputs(run("git", "show", f"{base}:.github/workflows/ci.yml"))
    new = old if "--pha" in argv else not_inputs((ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8"))
    only_list = "--chi-danh-sach" in argv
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
    n = len(real)
    same_new = sum(x["same_key_new"] for x in real)
    same_old = sum(x["same_key_old"] for x in real)
    reuse = sum(x["same_key_new"] and x["main_green_before_lookup"] for x in real)
    skip = 0 if only_list else same_new
    skip_min = round(sum(x["e2e_db_min"] or 0 for x in real if x["same_key_new"])) if skip else 0
    print(f"do: main step would skip: {skip} of {n} runs, {skip_min} e2e-db minutes")
    if same_new != n:
        print("PH-8 HONG: release PR runs under main's list")
        return 1
    want_skip = 0 if only_list else n
    problems = [p for p, bad in [
        (f"{n} runs, want at least 22", n < 22),
        (f"same key under main's list in {same_old} runs, want 0", same_old != 0),
        (f"reuse in {reuse} runs, want 0", reuse != 0),
        (f"main step skips {skip}, want {want_skip}", skip != want_skip),
    ] if bad]
    if problems:
        print("PH-8 HONG: " + "; ".join(problems))
        return 1
    print("PH-8 ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
