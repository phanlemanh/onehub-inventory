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


def check_names() -> int:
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
        left = names(now)
        for name in old:
            if name in left:
                left.remove(name)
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
                ran = {os.path.relpath(r["name"], os.getcwd()): len(r["assertionResults"]) for r in json.load(f)["testResults"]}
    out = re.sub(r"\x1b\[[0-9;]*m", "", done.stdout + done.stderr)
    print(out[-3000:])
    print("\n".join(dict.fromkeys(re.findall(r"^ FAIL .*", out, re.M))))
    total = re.search(r"^\s*Tests\s+(?:(\d+) failed \| )?(\d+) passed(?: \| (\d+) skipped)? \((\d+)\)", out, re.M)
    if done.returncode or not total or total[1]:
        return 1
    before = set(git("ls-tree", "-r", "--name-only", BASE).splitlines())
    kept = sum(n for path, n in ran.items() if path in before)
    print(f"{total[4]} cases, {kept} of them in the files of the base, which had {CASES}; {total[3] or 0} skipped, {SKIPPED} at the base")
    return 0 if sum(ran.values()) == int(total[4]) and kept >= CASES and int(total[3] or 0) <= SKIPPED else 1


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else ""
    sys.exit(check_names() if what == "names" else run() if what == "run" else __doc__)
