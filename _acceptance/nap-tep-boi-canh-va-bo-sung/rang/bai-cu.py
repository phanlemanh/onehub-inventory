#!/usr/bin/env python3
"""E16 of the record nap-tep-boi-canh-va-bo-sung: no line of an older test changed outside the declared table.

Compares the working tree with BASE, the main this branch last merged. A test file that was there may gain lines; a line
it lost must be in bai-cu-doi.tsv by its file and its text. Exit 0 green, 1 red with every line named, 2 cannot run.
Usage: python3 bai-cu.py <base commit>
"""
import collections
import pathlib
import re
import subprocess
import sys

TABLE = pathlib.Path(__file__).with_name("bai-cu-doi.tsv")
TESTS = ["tests", ":(glob)src/**/*.test.ts", ":(glob)src/**/*.test.tsx"]


def git(*args: str) -> str:
    run = subprocess.run(["git", *args], capture_output=True, text=True)
    if run.returncode:
        print(f"bai-cu: git {args[0]}: {run.stderr.strip()}", file=sys.stderr)
        sys.exit(2)
    return run.stdout


def lost_lines(base: str) -> list[tuple[str, int, str]]:
    """Every line a file of `base` no longer has: its file, its number in `base`, its text."""
    lost, name, at = [], None, 0
    for line in git("diff", "-U0", "--no-renames", "--no-color", base, "--", *TESTS).split("\n"):
        if line.startswith("diff --git "):
            name = None
        elif name is None and line.startswith("--- "):
            name = line[6:].rstrip("\t") if line.startswith("--- a/") else ""
        elif line.startswith("@@"):
            at = int(re.match(r"@@ -(\d+)", line).group(1))
        elif line.startswith("-") and name and not (line.startswith("--- ") and at == 0):
            lost.append((name, at, line[1:].strip()))
            at += 1
    return lost


def main() -> int:
    if len(sys.argv) != 2:
        print("bai-cu: one base commit", file=sys.stderr)
        return 2
    base = sys.argv[1]
    if not git("ls-tree", "-r", "--name-only", base, "--", "tests").strip():
        print("bai-cu: the base has no test", file=sys.stderr)
        return 2
    allowed, beyond = collections.Counter(), set()
    for row in TABLE.read_text(encoding="utf-8").splitlines():
        if not row or row.startswith("#"):
            continue
        source, name, text = row.split("\t", 2)
        if source not in ("contract", "ledger"):
            print(f"bai-cu: unknown source «{source}» in the table", file=sys.stderr)
            return 2
        allowed[(name, text.strip())] += 1
        if source == "ledger":
            beyond.add(name)
    outside = []
    for name, number, text in lost_lines(base):
        if not text:
            continue
        if allowed[(name, text)]:
            allowed[(name, text)] -= 1
        else:
            outside.append(f"old test changed outside the table: {name}:{number}")
    if outside:
        print("\n".join(outside))
        return 1
    for name in sorted(beyond):
        print(f"bai-cu: {name} changed beyond the contract's table; the decision ledger says why")
    print(f"bai-cu: no old line changed outside the table since {base}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
