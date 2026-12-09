#!/bin/bash
# vai-dang-nhap-khong-dat-lai E5 (AC-5): the deploy step's sign-in check on a real Postgres of its own
# (tests/db/vai-dang-nhap-thu.db.test.ts, tests/db/rieng-cum.ts starts the cluster). Per-record command (LENH-HO-SO).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
DB_LANE="${DB_LANE:-d}" DB_PORT="${DB_PORT:-5571}" exec npx vitest run -c vitest.db.config.ts tests/db/vai-dang-nhap-thu.db.test.ts --reporter=verbose
