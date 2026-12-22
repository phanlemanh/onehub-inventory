#!/usr/bin/env python3
"""E12 of the record ma-can-khong-co-day: no test that was there before this row lost or changed a line.

Compares every test file of the main this branch last merged (moc-main.txt) with the same file in a tree, by its lines: a
file may gain lines and may have them in another order; a line it lost must be in ALLOWED, with the reason.
Gained without losing a line, so not in ALLOWED: tests/nhap-excel-luu.test.ts, whose undo now takes the lock first.
Exit 0 green, 1 red with every file named, 2 cannot run. Usage: python3 bai-cu.py [tree, else this repository]
"""
import collections
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve()
ROOT = HERE.parents[3]
ALLOWED = {
    # The lists of the catalog's own columns and of what the API role reads: migration 068 adds project_slug (the slug
    # of a project, again), so each line gains that name and loses none.
    ("tests/db/danh-muc.db.test.ts", 'system: ["node_type", "parent_type"],'): 1,
    ("tests/db/danh-muc.db.test.ts", 'catalog_nodes: ["name", "node_type", "parent_type", "slug", "subdivision_slug"],'): 1,
    # The count of functions the API role may run: migration 067 adds the two that say which units are on offer. No test
    # of an apartment or of a unit in a row says it. While DT-9 stood on NT-D, that row carried this line.
    ("tests/db/bang-quyen.db.test.ts", "// caller): thirty-two."): 1,
    ("tests/db/bang-quyen.db.test.ts", "expect(r.scanned).toBe(32);"): 1,
    # One case of row DT-5, «a unit given … while a match runs keeps it»: it gave the project through the assign door in the
    # middle of a match. With the rule «one unit, one open listing» that door waits for the match, so the case writes past
    # the door (as row NT-D wrote it); what the match must leave, its own expectations, is word for word the same.
    ("tests/db/du-an-cho-khop.db.test.ts", "const d = doors(w);"): 1,
    ("tests/db/du-an-cho-khop.db.test.ts", "// The match has read its units and found their catalog units; a colleague saves; then the match writes."): 1,
    ("tests/db/du-an-cho-khop.db.test.ts", "const choice ="): 1,
    ("tests/db/du-an-cho-khop.db.test.ts", 'to === "made" ? { newSubdivisionName: `Khu Z ${n}` } : { subdivisionKey: y };'): 1,
    ("tests/db/du-an-cho-khop.db.test.ts", 'expect((await d.assign("LA", { ids: [moved], ...choice })).status).toBe(200);'): 1,
    # The scripted client of «Thêm căn» now answers the lock too, since a press no longer takes silence for a yes: its
    # comment and its first line changed, no expectation did.
    ("src/modules/listings/add-listing.test.ts", "/** The common answers: the caller is a member, the catalog has u1, nothing is open, no closed listing. */"): 1,
    ("src/modules/listings/add-listing.test.ts", '(text.includes("from company_members")'): 1,
}


def is_test(name: str) -> bool:
    return name.startswith("tests/") or (name.startswith("src/") and name.endswith((".test.ts", ".test.tsx")))


def git(*args: str, given: bytes = b"") -> bytes:
    done = subprocess.run(["git", *args], cwd=ROOT, input=given, capture_output=True)
    if done.returncode:
        print(f"bai-cu: git {args[0]}: {done.stderr.decode().strip()}", file=sys.stderr)
        sys.exit(2)
    return done.stdout


def lines(raw: bytes) -> collections.Counter:
    return collections.Counter(filter(None, (x.strip() for x in raw.decode("utf-8", "replace").split("\n"))))


def main() -> int:
    tree = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT
    base = HERE.with_name("moc-main.txt").read_text(encoding="utf-8").strip()
    names = [n for n in git("ls-tree", "-r", "-z", "--name-only", base, "--", "tests", "src").decode().split("\0") if is_test(n)]
    if len(names) < 100:
        print(f"bai-cu: only {len(names)} test files in {base}", file=sys.stderr)
        return 2
    raw = git("cat-file", "--batch", given="".join(f"{base}:{n}\n" for n in names).encode())
    red, at = [], 0
    for name in names:
        end = raw.index(b"\n", at)
        size = int(raw[at:end].split()[2])
        old, at = raw[end + 1:end + 1 + size], end + 2 + size
        now = tree / name
        fresh = now.read_bytes() if now.is_file() else b""
        if fresh == old:
            continue
        lost = lines(old) - lines(fresh)
        for (file, text), n in ALLOWED.items():
            if file == name:
                lost[text] -= n
        for text in +lost:
            red.append(f"old expectation changed: {name}\n    {text[:160]}")
    if red:
        print("\n".join(red))
        return 1
    print(f"bai-cu: {len(names)} test files of {base[:8]} kept every line")
    return 0


if __name__ == "__main__":
    sys.exit(main())
