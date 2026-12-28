#!/usr/bin/env python3
"""The earlier tests of the repository, against the commit this row began from: every file is still there, every case still
has its name, nothing is skipped that was not, and the whole unit suite is green, with at least as many cases as it had in the
files that were there: what this row adds in files of its own does not make up for a case that is gone.

    python3 -I _acceptance/hop-hoi-mot-cach-tra-loi/rang/bai_cu.py names|run
"""
import json
import os
import re
import subprocess
import sys
import tempfile

BASE = "b2fa5ee9c02d58593544f6a284d029bb564421f1"
# Its own run on GitHub (52123072274): 19349 passed and 7 skipped.
CASES, SKIPPED = 19356, 7
# What other rows brought in by a merge: a case one of them put away or gave another name is not this row's doing.
MERGED = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ban-da-ghep.txt")
# A case skipped on purpose that another row brought in, by file and by name, with its commit: any other one counts.
SKIPPED_BY = {
    ("tests/gia-chua-ro-don-vi-quet.test.ts", "take the snapshot on the base commit"): "0af677a0bcba9a2515e04ae032c3ba7507501fe0",
}
# The commit this row was graded at: a commit that has it in it holds this row's own work and excuses nothing.
OWN = "3250a57b3a36ac160fb5cc1128f78b62035022d3"
TEST = re.compile(r"\.(test|spec)\.tsx?$")
TITLE = re.compile(r"""\b(?:it|test|describe)(?:\.\w+(?:\([^()]*\))?)*\(\s*(?:\(?)(["'`])((?:\\.|(?!\1).)*)\1""", re.S)
# A case of a table has its name after the table: `])("%s: red", …`.
TABLE = re.compile(r"""[\])]\s*(?:as const,?\s*)?\)\(\s*(["'`])((?:\\.|(?!\1).)*)\1""", re.S)
# Not `test.skip(!["360"].includes(…))`: that says at which width a browser case runs.
PUT_ASIDE = re.compile(r"""\b(?:it|test|describe)\.(?:only\b|(?:skip|todo|fails|fixme)(?:\.each)?\(\s*(?:["'`]|\[))""")
# Written over on purpose, each with why: the contract of this row changes what they said (evals.yaml, E4).
CHANGED = {
    "src/modules/company-config/ui/layer-screen.test.tsx",
}


def git(*args: str) -> str:
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def names(text: str) -> list[str]:
    return [m[1] for find in (TITLE, TABLE) for m in find.findall(text)]


def is_in(old: str, new: str) -> bool:
    return subprocess.run(["git", "merge-base", "--is-ancestor", old, new], capture_output=True).returncode == 0


def merged() -> list[str]:
    """The commits other rows' work came in with, one a line. One that says nothing about it stops the check."""
    with open(MERGED, encoding="utf-8") as f:
        shas = [line.strip() for line in f if line.strip() and not line.startswith("#")]
    for sha in shas:
        if not re.fullmatch(r"[0-9a-f]{40}", sha) or not is_in(BASE, sha) or not is_in(sha, "HEAD") or is_in(OWN, sha):
            sys.exit(f"not a commit merged into this row after its base, without this row in it: {sha}")
    return shas


def put_away_by(sha: str, path: str, name: str, lost: int) -> str | None:
    """The commit in `sha` that put away this many cases of the name, or more; None when `sha` has more of them left."""
    there = subprocess.run(["git", "show", f"{sha}:{path}"], capture_output=True, text=True)
    if there.returncode or names(git("show", f"{BASE}:{path}")).count(name) - names(there.stdout).count(name) < lost:
        return None
    return git("log", "-1", "--format=%h", f"-S{name}", f"{BASE}..{sha}", "--", path).strip() or None


def check_names() -> int:
    others = merged()
    before = [f for f in git("ls-tree", "-r", "--name-only", BASE).splitlines() if TEST.search(f)]
    touched = set(git("diff", "--name-only", BASE).splitlines())
    bad, seen = [], 0
    for path in before:
        if path not in touched:
            continue
        if not os.path.isfile(path):
            bad.append(f"a test file is gone: {path}")
            continue
        was = git("show", f"{BASE}:{path}")
        with open(path, encoding="utf-8") as f:
            now = f.read()
        old = names(was)
        seen += len(old)
        left, lost = names(now), {}
        for name in old:
            if name in left:
                left.remove(name)
                continue
            lost[name] = lost.get(name, 0) + 1
            by = next(((sha, c) for sha in others if (c := put_away_by(sha, path, name, lost[name]))), None)
            if by:
                print(f"another row's doing, commit {by[1]} in {by[0][:9]}: {path}: {name}")
            else:
                bad.append(f"a case is gone or renamed: {path}: {name}")
        if len(PUT_ASIDE.findall(now)) > len(PUT_ASIDE.findall(was)):
            bad.append(f"a case is put aside: {path}")
        asked, asks = was.count("expect("), now.count("expect(")
        print(f"{path}: {len(old)} names kept, expect {asked} -> {asks}{' (written over)' if path in CHANGED else ''}")
        if asks < asked:
            bad.append(f"fewer things are asked: {path}: {asked} -> {asks}")
    print(f"{len(before)} test files at the base, {seen} names read in those this row touched")
    print("\n".join(bad) or "none gone, renamed, put aside or asking less")
    return 1 if bad or not seen else 0


def brought_in() -> set[tuple[str, str]]:
    """The skipped cases other rows brought in. One that its commit does not have, or that the base had, stops the check."""
    others = merged()
    for (path, name), sha in SKIPPED_BY.items():
        there = subprocess.run(["git", "show", f"{sha}:{path}"], capture_output=True, text=True)
        at_base = subprocess.run(["git", "cat-file", "-e", f"{BASE}:{path}"], capture_output=True).returncode == 0
        if sha not in others or there.returncode or name not in names(there.stdout) or at_base:
            sys.exit(f"not a case that commit {sha[:9]} brought in: {path}: {name}")
    return set(SKIPPED_BY)


def skips(results: dict[str, list[dict]], told: int) -> bool:
    """No more cases skipped than at the base, but for the ones named in SKIPPED_BY. Every skipped case is printed."""
    theirs, ours, seen = brought_in(), 0, 0
    for path, cases in sorted(results.items()):
        for case in cases:
            if case["status"] in ("passed", "failed"):
                continue
            seen += 1
            by = SKIPPED_BY.get((path, case["title"])) if (path, case["title"]) in theirs else None
            theirs.discard((path, case["title"]))
            ours += not by
            print(f"skipped{f', brought in by {by[:9]}' if by else ''}: {path}: {case['fullName']}")
    print(f"{seen} skipped, {seen - ours} brought in by other rows; {ours} left, {SKIPPED} at the base")
    return seen == told and ours <= SKIPPED


def run() -> int:
    env = dict(os.environ, NO_COLOR="1", DATABASE_URL="")
    # Python writes this into its own environment when the shell names no locale; the suite gets the shell's, as `npm test` does.
    if env.get("LC_CTYPE") == "C.UTF-8":
        del env["LC_CTYPE"]
    with tempfile.TemporaryDirectory() as told:
        count = os.path.join(told, "count.json")
        done = subprocess.run(
            ["npm", "run", "--silent", "test", "--", "--reporter=default", "--reporter=json", f"--outputFile.json={count}"],
            capture_output=True, text=True, env=env,
        )
        ran = {}
        if os.path.isfile(count):
            with open(count, encoding="utf-8") as f:
                ran = {os.path.relpath(r["name"], os.getcwd()): r["assertionResults"] for r in json.load(f)["testResults"]}
    out = re.sub(r"\x1b\[[0-9;]*m", "", done.stdout + done.stderr)
    print(out[-3000:])
    print("\n".join(dict.fromkeys(re.findall(r"^ FAIL .*", out, re.M))))
    total = re.search(r"^\s*Tests\s+(?:(\d+) failed \| )?(\d+) passed(?: \| (\d+) skipped)? \((\d+)\)", out, re.M)
    if done.returncode or not total or total[1]:
        return 1
    before = set(git("ls-tree", "-r", "--name-only", BASE).splitlines())
    kept = sum(len(cases) for path, cases in ran.items() if path in before)
    print(f"{total[4]} cases, {kept} of them in the files of the base, which had {CASES}")
    few = skips(ran, int(total[3] or 0))
    return 0 if sum(map(len, ran.values())) == int(total[4]) and kept >= CASES and few else 1


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else ""
    sys.exit(check_names() if what == "names" else run() if what == "run" else __doc__)
