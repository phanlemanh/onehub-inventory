#!/usr/bin/env bash
# «Bản hỏng» (broken copies) for the red side of E3, E6 and E7 (row NT-G): the old tree had no load command, so on it
# these evals stop before the place their pinned message describes. Here each eval runs on a throwaway copy of HEAD with
# exactly one spot of the product taken out, and must go red there with its pinned message. The checkout is never edited.
# Usage: DB_LANE=<lane> DB_PORT=<port> bash _acceptance/thap-tang-danh-muc-bang-hang/rang/ban-hong.sh [E3|E6|E7]...
# Exit 0 when every broken copy is red with its message, 1 when one is not, 2 when it cannot run.
set -euo pipefail
cd "$(dirname "$0")/../../.."
root=$PWD
run=_acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh

# break <file> <text there exactly once> <text in its place>
break_one() {
  python3 - "$@" <<'P'
import sys
from pathlib import Path

path, old, new = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
text = path.read_text(encoding="utf-8")
if text.count(old) != 1:
    sys.exit(f"ban-hong: {path} holds the text to break {text.count(old)} time(s), not once")
path.write_text(text.replace(old, new), encoding="utf-8")
P
}

[ "$#" -gt 0 ] || set -- E3 E6 E7
bad=0
for e in "$@"; do
  copy=$(mktemp -d "${TMPDIR:-/tmp}/ntg-ban-hong.XXXXXX")
  git archive HEAD | tar -x -C "$copy"
  ln -s "$root/node_modules" "$copy/node_modules"
  cd "$copy"
  case "$e" in
    E3)
      what="load-sql.ts không ghi cột low_rise_type"
      pin="low-rise columns empty"
      break_one src/modules/catalog/load-sql.ts "u.lotPosition, u.lowRiseType]" "u.lotPosition, null]" || exit 2
      ;;
    E6)
      what="cửa company-layer không có đường gán dự án"
      pin="no assign-project route"
      break_one src/modules/company-config/company-layer-http.ts "    assign: (req) =>" "    boAssign: (req) =>" || exit 2
      ;;
    E7)
      what="lượt khớp tra mã mà không dùng dự án của căn chờ"
      pin="low-rise pending not matched"
      break_one src/modules/company-config/store.ts \
        "p.subdivision_key ? { project: p.subdivision_key } : undefined," "undefined," || exit 2
      ;;
    *) echo "ban-hong: unknown eval $e" >&2; exit 2 ;;
  esac
  echo "## $e — bản hỏng của $(git -C "$root" rev-parse --short HEAD): $what"
  code=0
  NO_COLOR=1 bash "$run" "$e" > ban-hong.log 2>&1 || code=$?
  # The pin must be in a failed assertion or a thrown error, not only in the code frame vitest prints around it.
  hits=$(grep -cE "^(AssertionError|Error): .*$pin" ban-hong.log || true)
  grep -E "^ +[×✓] |^(AssertionError|Error): |^ +(Test Files|Tests) " ban-hong.log | sed "s#$copy#<bản chép>#g" || true
  echo "$e thoát $code, «$pin» trong $hits lỗi"
  if [ "$code" = 0 ] || [ "$hits" = 0 ]; then
    echo "HỎNG: $e không đỏ đúng câu ghim trên bản hỏng"
    bad=1
  fi
  echo
  cd "$root"
done
exit "$bad"
