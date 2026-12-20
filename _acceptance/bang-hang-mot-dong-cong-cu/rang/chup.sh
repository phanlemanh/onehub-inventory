#!/usr/bin/env bash
# The evidence gate's frames of row BH-4 (rang/chup.pw.ts), from the tree checked out. Run from the repository root.
set -euo pipefail
npx playwright test -c _acceptance/bang-hang-mot-dong-cong-cu/rang/chup.config.ts --retries=0
ls _acceptance/bang-hang-mot-dong-cong-cu/evidence/sau/gate-*.png
