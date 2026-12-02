#!/usr/bin/env python3
"""AC-2 (c): the only place the code `make ci-db` runs names `.repo-setup.json` is an existence check in
`find_repo_root` of tools/repo_ontology.py, after the check for `ontology/` (always at the root of this repository).

    python3 _acceptance/e2e-db-release-pr/rang/repo-setup.py [--pha]

The code is CI_DB_CODE of tests/ci-yml-patch.test.ts (read from that file, one list), less NOT_RUN. Each line that names
`.repo-setup.json` is printed; the run is green when there is exactly one, in tools/repo_ontology.py, inside an
`.exists()` call that follows `(d / "ontology").is_dir() or`. --pha adds a temporary file that reads the record
(json.loads of its text) to the scan: the run must go red with «PH-2 HONG:» and that file.
"""

from __future__ import annotations

import re
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
TEST = ROOT / "tests/ci-yml-patch.test.ts"
CODE = re.compile(r"\.(ts|tsx|mjs|cjs|js|sh|py)$")
EXISTS_ONLY = re.compile(r'\(d / "ontology"\)\.is_dir\(\) or \(d / "\.repo-setup\.json"\)\.exists\(\)')


def block(name: str) -> list[str]:
    text = TEST.read_text(encoding="utf-8")
    m = re.search(rf"const {name} = (?:new Set\()?\[(.*?)\]", text, re.S)
    if not m:
        raise SystemExit(f"repo-setup.py: {name} not found in {TEST.relative_to(ROOT)}")
    return re.findall(r'"([^"]+)"', re.sub(r"//[^\n]*", "", m.group(1)))


def code_files() -> list[Path]:
    not_run = set(block("NOT_RUN"))
    out: list[Path] = []
    for rel in block("CI_DB_CODE"):
        p = ROOT / rel
        files = [p] if p.is_file() else sorted(f for f in p.rglob("*") if f.is_file() and CODE.search(f.name))
        out += [f for f in files if "node_modules" not in f.parts and "__pycache__" not in f.parts
                and str(f.relative_to(ROOT)) not in not_run]
    return out


def main(argv: list[str]) -> int:
    files = code_files()
    with tempfile.TemporaryDirectory() as tmp:
        if "--pha" in argv:
            extra = Path(tmp) / "reads_repo_setup.py"
            extra.write_text('import json\nrecord = json.loads(open(".repo-setup.json").read())\n', encoding="utf-8")
            files.append(extra)
        hits: list[tuple[Path, int, str]] = []
        for f in files:
            for n, line in enumerate(f.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
                if ".repo-setup.json" in line:
                    hits.append((f, n, line))
        print(f"repo-setup: {len(files)} files of make ci-db scanned; {len(hits)} name .repo-setup.json")
        bad = []
        for f, n, line in hits:
            rel = str(f.relative_to(ROOT)) if f.is_relative_to(ROOT) else str(f)
            if rel == "tools/repo_ontology.py" and EXISTS_ONLY.search(line):
                print(f"{rel}:{n} exists-only, after ontology/")
            else:
                bad.append(f"{rel}:{n}")
        if bad or len(hits) != 1:
            print("PH-2 HONG: " + (", ".join(bad) or f"{len(hits)} places, want 1"))
            return 1
    print("PH-2 ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
