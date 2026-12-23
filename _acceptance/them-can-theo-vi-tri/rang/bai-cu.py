#!/usr/bin/env python3
"""E10 of the record them-can-theo-vi-tri: the older tests of the add paths still run, as many as before, unchanged.

  bai-cu.py doi <base>            no older test file changed outside the contract's table «Bài cũ đổi», and every older
                                  test that did change is one bai-cu.txt runs and counts
  bai-cu.py tep <unit|db|e2e>     the files bai-cu.txt lists for one runner
  bai-cu.py dem <kind> <report>   the passes of a run, file by file, against the count bai-cu.txt gives
  bai-cu.py anh <folder>          the forty pictures of E12 are there

Exit 0 green, 1 red with every line named, 2 cannot run.
"""
import collections
import fnmatch
import json
import pathlib
import re
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
LIST = HERE / "bai-cu.txt"
CONTRACT = HERE.parent / "contract.md"
TESTS = ["tests", ":(glob)src/**/*.test.ts", ":(glob)src/**/*.test.tsx"]
STATES = ["goi-y", "nhieu-du-an", "khong-thay", "loi", "trong-danh-muc", "co-nguoi-giu", "ba-o", "thieu", "cho-khop",
          "trung-ma"]


class CannotRun(Exception):
    pass


def git(*args: str) -> str:
    run = subprocess.run(["git", *args], capture_output=True, text=True, cwd=ROOT)
    if run.returncode:
        raise CannotRun(f"git {args[0]}: {run.stderr.strip()}")
    return run.stdout


def table() -> list[str]:
    """The file patterns of the contract's table, «draft-*.test.ts(x)» read as both endings."""
    text = CONTRACT.read_text(encoding="utf-8").split("### Bài cũ đổi", 1)
    if len(text) != 2:
        raise CannotRun("the contract has no table «Bài cũ đổi»")
    out = []
    for row in re.findall(r"^\| ([^|]+) \|", text[1].split("\n## ", 1)[0], re.M):
        for name in row.split(","):
            name = name.strip()
            if "/" in name:
                out += [name.replace("(x)", ""), name.replace("(x)", "x")]
    if not out:
        raise CannotRun("the table «Bài cũ đổi» names no file")
    return out


def changed(base: str) -> list[str]:
    """Older test files with a line of `base` gone; a file may gain lines."""
    out = []
    for row in git("diff", "--numstat", "--no-renames", base, "--", *TESTS).splitlines():
        _, gone, name = row.split("\t", 2)
        if gone != "0":
            out.append(name)
    return out


def touched(base: str) -> list[str]:
    """Older test files that read otherwise than in `base`, by a line gone or a line more; a helper is no test."""
    names = git("diff", "--name-only", "--no-renames", "--diff-filter=M", base, "--", *TESTS).splitlines()
    return [n for n in names if re.search(r"\.(test|spec)\.tsx?$", n)]


def listed() -> dict[str, dict[str, int]]:
    out: dict[str, dict[str, int]] = collections.defaultdict(dict)
    for row in LIST.read_text(encoding="utf-8").splitlines():
        if row and not row.startswith("#"):
            kind, count, name = row.split("\t")
            out[kind][name] = int(count)
    return out


def passes(kind: str, report: str) -> collections.Counter:
    """How many tests passed in each file; a file with no pass is not there."""
    text = pathlib.Path(report).read_text(encoding="utf-8")
    if not text.strip():
        raise CannotRun(f"the {kind} run left no report")
    data, out = json.loads(text), collections.Counter()
    if kind == "e2e":
        def walk(suite: dict) -> None:
            for spec in suite.get("specs", []):
                name = f"tests/e2e-db/{pathlib.Path(spec['file']).name}"
                out[name] += sum(t["status"] == "expected" for t in spec["tests"])
            for inner in suite.get("suites", []):
                walk(inner)
        for suite in data["suites"]:
            walk(suite)
    else:
        for file in data["testResults"]:
            name = str(pathlib.Path(file["name"]).resolve().relative_to(ROOT))
            out[name] += sum(t["status"] == "passed" for t in file["assertionResults"])
    return out


def main(args: list[str]) -> int:
    red: list[str] = []
    match args:
        case ["doi", base]:
            allowed = table()
            red = [f"an old case changed: {name}" for name in changed(base)
                   if not any(fnmatch.fnmatchcase(name, p) for p in allowed)]
            counted = {name for files in listed().values() for name in files}
            red += [f"a changed older test is not counted: {name}" for name in touched(base) if name not in counted]
            green = f"bai-cu: no older test changed outside the table since {base}, and each that changed is counted"
        case ["tep", kind]:
            green = "\n".join(listed()[kind])
            if not green:
                raise CannotRun(f"bai-cu.txt lists nothing for {kind}")
        case ["dem", kind, report]:
            want, got = listed()[kind], passes(kind, report)
            red = [f"fewer old cases ran: {name}: {got[name]} of {n}" for name, n in want.items() if got[name] < n]
            red += [f"more old cases ran than written: {name}: {got[name]} of {n}"
                    for name, n in want.items() if got[name] > n]
            green = f"bai-cu: {sum(want.values())} {kind} cases of {len(want)} files, as written"
        case ["anh", folder]:
            names = [f"vi-tri-{s}-{w}-{c}.png" for s in STATES for w in (360, 1440) for c in ("sang", "toi")]
            red = [f"picture missing: {n}" for n in names if not (pathlib.Path(folder) / n).is_file()]
            green = f"bai-cu: {len(names)} pictures"
        case _:
            print(__doc__, file=sys.stderr)
            return 2
    print("\n".join(red) if red else green)
    return 1 if red else 0


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1:]))
    except CannotRun as why:
        print(f"bai-cu: {why}", file=sys.stderr)
        sys.exit(2)
