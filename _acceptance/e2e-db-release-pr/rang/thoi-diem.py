#!/usr/bin/env python3
"""When does each automatic release pull request look for a green e2e-db run, and is main's run done by then?

    python3 _acceptance/e2e-db-release-pr/rang/thoi-diem.py [evidence/phat-hanh.json]

Reads the rows `rang/do.py --json` wrote (default: this record's evidence/phat-hanh.json) and, for each release run,
asks GitHub (read only) for: the main push run of the release commit's parent, the pull request run, and both e2e-db
jobs. Prints minutes from the merge (main run created) to the release update (pull request run created), from that to
the lookup (pull request e2e-db started), main's e2e-db length, and how long after the lookup main's e2e-db finished.
A positive last column means the green run did not exist yet when the pull request looked for it.
"""
import json, subprocess, sys
from pathlib import Path
from datetime import datetime
def gh(path):
    return json.loads(subprocess.run(["gh","api",path],capture_output=True,text=True,check=True).stdout)
def ts(s): return datetime.fromisoformat(s.replace("Z","+00:00")) if s else None
HERE = Path(__file__).resolve().parent
rows=json.load(open(sys.argv[1] if len(sys.argv) > 1 else HERE.parent / "evidence/phat-hanh.json"))
print("run         parent    upd_after_merge  lookup_after_pr  main_e2edb_min  main_done_after_lookup  pr_e2edb  pr_concl")
for r in rows:
    if "note" in r: continue
    full=subprocess.run(["git","rev-parse",r["parent"]],capture_output=True,text=True).stdout.strip()
    mr=gh(f"repos/{{owner}}/{{repo}}/actions/workflows/ci.yml/runs?head_sha={full}&event=push")["workflow_runs"]
    pr=gh(f"repos/{{owner}}/{{repo}}/actions/runs/{r['run']}")
    pj=[j for j in gh(f"repos/{{owner}}/{{repo}}/actions/runs/{r['run']}/jobs")["jobs"] if j["name"]=="e2e-db"]
    mj=[j for j in gh(f"repos/{{owner}}/{{repo}}/actions/runs/{mr[0]['id']}/jobs")["jobs"] if j["name"]=="e2e-db"] if mr else []
    m0=ts(mr[0]["created_at"]) if mr else None
    p0=ts(pr["created_at"])
    look=ts(pj[0]["started_at"]) if pj and pj[0]["started_at"] else None
    md=ts(mj[0]["completed_at"]) if mj and mj[0]["completed_at"] else None
    ms=ts(mj[0]["started_at"]) if mj and mj[0]["started_at"] else None
    f=lambda a,b: f"{(a-b).total_seconds()/60:7.1f}" if a and b else "      -"
    print(f"{r['run']} {r['parent']} {f(p0,m0)}m        {f(look,p0)}m         {f(md,ms)}        {f(md,look)}m                {r['e2e_db_min']!s:6} {r['e2e_db_conclusion']}")
