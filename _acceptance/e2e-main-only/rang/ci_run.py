"""E7: the real CI run of this pull request on the graded commit (HEAD). Waits until quick and check
have finished (at most --wait minutes), then reads the jobs: quick success, e2e skipped (never
started), check success. e2e-db and gate are reported, not judged: gate turns green only once this
record is on the branch, and e2e-db never held a merge.

  python3 ci_run.py [--sha SHA] [--wait MIN] [--from FILE]   # FILE: JSON {"run": {...}, "jobs": [...]}
"""

from __future__ import annotations

import json
import subprocess
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import lib  # noqa: E402

REPO = "phanlemanh/onehub-inventory"


def gh(path: str) -> dict:
    p = subprocess.run(["gh", "api", path], capture_output=True, text=True)
    if p.returncode != 0:
        raise SystemExit(f"E7 HONG: gh api {path}: {(p.stdout + p.stderr).strip()}")
    return json.loads(p.stdout)


def fetch(sha: str) -> dict | None:
    runs = gh(f"repos/{REPO}/actions/runs?head_sha={sha}&event=pull_request&per_page=50")["workflow_runs"]
    runs = [r for r in runs if r["name"] == "CI"]
    if not runs:
        return None
    run = max(runs, key=lambda r: r["run_attempt"] * 10**12 + r["id"])
    jobs = gh(f"repos/{REPO}/actions/runs/{run['id']}/jobs?per_page=100")["jobs"]
    return {"run": run, "jobs": jobs}


def fetch_done(sha: str, wait: float) -> dict | None:
    """The CI run of sha once quick, e2e and check have all finished (a skipped job appears only after
    quick ends), or None after wait minutes."""
    end = time.time() + wait * 60
    while True:
        data = fetch(sha)
        if data:
            jobs = {j["name"]: j for j in data["jobs"]}
            if all(jobs.get(n, {}).get("status") == "completed" for n in ("quick", "e2e", "check")):
                return data
        if time.time() > end:
            return None
        time.sleep(30)


def judge(data: dict) -> int:
    run, jobs = data["run"], {j["name"]: j for j in data["jobs"]}
    print(f"ci-run: run {run['id']} ({run['html_url']}), event {run['event']}, head {run['head_sha'][:8]}")
    for name in ("quick", "e2e", "e2e-db", "check", "gate"):
        j = jobs.get(name)
        if j is None:
            print(f"  {name}: (no job)")
            continue
        mins = ""
        if j.get("started_at") and j.get("completed_at"):
            from datetime import datetime

            t = lambda s: datetime.fromisoformat(s.replace("Z", "+00:00"))  # noqa: E731
            mins = f", {(t(j['completed_at']) - t(j['started_at'])).total_seconds() / 60:.1f} min"
        print(f"  {name}: {j['status']}/{j['conclusion']}{mins}")
    problems = []
    if run["event"] != "pull_request":
        problems.append(f"luot CI khong phai pull_request ({run['event']})")
    want = {"quick": "success", "e2e": "skipped", "check": "success"}
    for name, concl in want.items():
        j = jobs.get(name)
        if j is None:
            problems.append(f"khong co job {name}")
        elif j["conclusion"] != concl:
            problems.append(f"job {name} ket thuc {j['conclusion']}, can {concl}")
    if problems:
        for p in problems:
            print(f"E7 HONG: {p}")
        return 1
    print("E7 ok: on this pull request's CI run quick succeeded, e2e was skipped and check succeeded without it")
    return 0


def main(argv: list[str]) -> int:
    if "--from" in argv:
        return judge(json.loads(Path(argv[argv.index("--from") + 1]).read_text()))
    sha = argv[argv.index("--sha") + 1] if "--sha" in argv else lib.git("rev-parse", "HEAD").strip()
    wait = float(argv[argv.index("--wait") + 1]) if "--wait" in argv else 25
    data = fetch_done(sha, wait)
    if data is None:
        print(f"E7 HONG: chua co luot CI xong cho {sha[:8]} sau {wait:g} phut (commit da day len PR chua?)")
        return 1
    return judge(data)


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
