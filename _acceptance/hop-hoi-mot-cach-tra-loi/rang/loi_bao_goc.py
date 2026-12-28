#!/usr/bin/env python3
"""Where the plain notices of the product stood before this row and how long they stayed, measured with the case `cho-dung`
itself on the product of the base commit. Writes tests/e2e-db/hop-hoi-loi-bao-goc.json; run once, with the lane's Postgres up.

    python3 -I _acceptance/hop-hoi-mot-cach-tra-loi/rang/loi_bao_goc.py
"""
import os
import shutil
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bai_cu import BASE  # noqa: E402
from copy_of_repo import ROOT, copy_of_repo  # noqa: E402

FIGURES = "tests/e2e-db/hop-hoi-loi-bao-goc.json"


def main() -> int:
    with copy_of_repo({}, own_packages=True) as root:
        shutil.rmtree(os.path.join(root, "src"))
        old = subprocess.run(["git", "archive", BASE, "src"], cwd=ROOT, capture_output=True, check=True).stdout
        subprocess.run(["tar", "-x", "-C", root], input=old, check=True)
        at = os.path.join(root, FIGURES)
        if os.path.exists(at):
            os.remove(at)
        # One width after the other: both write the same file.
        done = subprocess.run(
            ["npx", "playwright", "test", "-c", "playwright.db.config.ts", "tests/e2e-db/hop-hoi.spec.ts", "--project=360",
             "--project=1440", "--workers=1", "--retries=0", "-g", "the notices that leave"],
            cwd=root, env=dict(os.environ, HOP_HOI_GOC=at),
        )
        if done.returncode or not os.path.exists(at):
            return done.returncode or 1
        shutil.copyfile(at, os.path.join(ROOT, FIGURES))
    with open(os.path.join(ROOT, FIGURES), encoding="utf-8") as f:
        print(f.read())
    return 0


if __name__ == "__main__":
    sys.exit(main())
