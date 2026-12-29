#!/usr/bin/env bash
# The measures of the record hom-nay-dung-khung-chung, one group for each eval that is a command: `bash chay.sh <group>`, from anywhere.
# A group runs its test files whole and counts them (chay.mjs, so-ca.tsv), then breaks the product on purpose in a copy and asks the
# guard to notice (pha.mjs, pha-bang.mjs). `vua` says in a second whether every break still fits the code and every test of the row is
# in a group.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
# The repository runs on Node 24, and a shell opened by `sh -c` or `env` finds another one on the Studio. 97 says that the machine is
# broken, not the product.
node_version=$(node -p process.version 2>/dev/null) || node_version="no Node at all"
echo "Node $node_version"
case "$node_version" in v24.*) ;; *) echo "chay.sh: Node 24 is needed, and this is $node_version" >&2; exit 97 ;; esac
R=_acceptance/hom-nay-dung-khung-chung/rang

vua() { node "$R/pha.mjs" vua && node "$R/chay.mjs" vua; }

case "${1:-}" in
  khung | goi | luu-xong | roi | qua-768 | nhan | vung-hep | rao | bai-cu) vua && node "$R/chay.mjs" "$1" && node "$R/pha.mjs" "$1" ;;
  # In a browser on the sample company: only the tests. Their red side is that of the unit groups above, and what only a browser sees
  # was broken once in a copy: pha-trinh-duyet.md says how, when and what the tests said.
  khung-that) vua && node "$R/chay.mjs" "$1" ;;
  # Signed in, on Postgres: the lane's own database, started before with `make db-up`. The red side of goi-that is in pha-trinh-duyet.md
  # and in the group goi; that of roi-that, the half of it on the sample company too, is in the group roi.
  goi-that | quyen-that | doc-lai-that | roi-that)
    export DB_LANE="${DB_LANE:-khung}" DB_PORT="${DB_PORT:-5742}"
    vua
    node "$R/chay.mjs" "$1"
    case "$1" in quyen-that | doc-lai-that) node "$R/pha.mjs" "$1" ;; esac
    ;;
  # The pictures E12 judges, signed in. They go outside the record: a picture in it would make the record count as changed.
  anh)
    export DB_LANE="${DB_LANE:-khung}" DB_PORT="${DB_PORT:-5742}" KHUNG_ANH="$PWD/.acceptance-runs/hom-nay-dung-khung-chung/anh"
    npx playwright test -c "$R/playwright.config.ts"
    ;;
  tai-lieu) node "$R/tai-lieu.mjs" && python3 tools/wiki_lint.py ;;
  vua) vua ;;
  *) echo "usage: chay.sh khung|goi|luu-xong|roi|qua-768|nhan|vung-hep|rao|bai-cu|roi-that|khung-that|goi-that|quyen-that|doc-lai-that|anh|tai-lieu|vua" >&2; exit 2 ;;
esac
