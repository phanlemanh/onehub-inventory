#!/usr/bin/env bash
# Runner of the machine evals of khoa-nguoi-ban-giao (row 18a): `bash chay.sh <eval id>`. Each case runs from the repo
# root and exits with the eval's own exit code.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
DIR=_acceptance/khoa-nguoi-ban-giao/rang
case "${1:-}" in
  E19) node "$DIR/e19.mjs" . ;;
  *) echo "chay.sh: không có eval '${1:-}'" >&2; exit 2 ;;
esac
