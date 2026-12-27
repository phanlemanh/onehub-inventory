#!/usr/bin/env python3
"""E18: the five press tests stay green on a machine that stands still, and count as many cases as before their patches.
Then the other way: with the pause taken out, or every press held, call-press goes red; and the tests as they were go red
under a stall, so the stall is known to bite.

    python3 -I _acceptance/hop-hoi-mot-cach-tra-loi/rang/cho-qua-sat.py [part of a file's name]

Works on a copy of the tracked files, never on the checkout. Exit 0 all as said, 1 not, 2 a fault no longer fits.
"""
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from copy_of_repo import copy_of_repo, swap  # noqa: E402

CALL = "tests/don-mot-kieu/call-press.test.tsx"
K = "tests/mot-khoi-mot-kieu/"
CASES = {CALL: 72, K + "press.test.tsx": 17, K + "owner.test.tsx": 65, K + "contacts.test.tsx": 111, K + "layer-press.test.tsx": 52}
STALLS = ["before:0", "before:80", "before:300", "after:350"]
OWN = "src/components/candidate/own-press.ts"
EARLY = "      began - Math.max(words.at.current, button.at.current) < OWN_PRESS_MS;"
CLOCK = "tests/support/second-press.ts"
# main before the two patches: the tests as they were.
BEFORE = "7d4b0776e"


def run(root: str, file: str, stall: str) -> tuple[int, int]:
    """(red, green) cases of one file at one stall."""
    done = subprocess.run(
        ["nice", "npx", "vitest", "run", "-c", "_acceptance/hop-hoi-mot-cach-tra-loi/rang/stall.config.mts", file, "--reporter=default", "--maxWorkers=1"],
        cwd=root, capture_output=True, text=True, env=dict(os.environ, STALL=stall, NO_COLOR="1", DATABASE_URL=""),
    )
    line = re.search(r"^\s*Tests\s+(.*)$", done.stdout, re.M)
    if not line:
        print(done.stdout[-1500:] + done.stderr[-1500:])
        return (-1, -1)
    count = lambda word: int((re.search(rf"(\d+) {word}", line[1]) or [0, 0])[1])
    return count("failed"), count("passed")


def old(path: str) -> str:
    return subprocess.run(["git", "show", f"{BEFORE}:{path}"], capture_output=True, text=True, check=True).stdout


def main() -> int:
    part = sys.argv[1] if len(sys.argv) > 1 else ""
    files = [f for f in CASES if part in f]
    # (name, edits, file, stall, what is wanted)
    jobs = [("as it is", {}, f, s, (0, CASES[f])) for f in files for s in STALLS]
    if CALL in files:
        jobs += [
            ("the pause taken out", {OWN: swap(EARLY, "      false && began < 0;")}, CALL, "before:0", "red"),
            ("every press held", {OWN: swap(EARLY, "      began > -1;")}, CALL, "before:0", "red"),
            ("the test as it was", {CALL: lambda _: old(CALL)}, CALL, "before:80", "red"),
        ]
    jobs += [("the test as it was", {CLOCK: lambda _: old(CLOCK)}, f, "after:350", "red") for f in files if f.endswith("/press.test.tsx") or "layer-press" in f]

    def one(job):
        name, edits, file, stall, want = job
        with copy_of_repo(edits) as root:
            red, green = run(root, file, stall)
        ok = red > 0 and red + green == CASES[file] if want == "red" else (red, green) == want
        print(f"{'OK  ' if ok else 'BAD '} | {name} | {os.path.basename(file)} | {stall} | {red} red, {green} green", flush=True)
        return ok

    with ThreadPoolExecutor(int(os.environ.get("AT_ONCE", "3"))) as pool:
        done = list(pool.map(one, jobs))
    print(f"{sum(done)} of {len(done)} as said")
    return 0 if all(done) else 1


if __name__ == "__main__":
    sys.exit(main())
