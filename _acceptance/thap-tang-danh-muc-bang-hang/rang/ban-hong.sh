#!/usr/bin/env bash
# «Bản hỏng» (broken copies) for the red side of E3, E6, E7 and E8 (row NT-G): the old tree had no load command, so on it
# these evals stop before the place their pinned message describes. Here each eval runs on a throwaway copy of HEAD with
# exactly one spot of the product taken out, and must go red there with its pinned message. The checkout is never edited.
# E8 and E8-truoc are the red side of AC-8 for a pending apartment, measured by the case E7 and E8 both run: the import
# matches without asking for a project, and the store as it was before the fix of 2026-12-16.
# Usage: DB_LANE=<lane> DB_PORT=<port> bash _acceptance/thap-tang-danh-muc-bang-hang/rang/ban-hong.sh [E3|E6|E7|E7-khoa|E8|E8-truoc]...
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

[ "$#" -gt 0 ] || set -- E3 E6 E7 E7-khoa E8 E8-truoc
bad=0
for e in "$@"; do
  copy=$(mktemp -d "${TMPDIR:-/tmp}/ntg-ban-hong.XXXXXX")
  git archive HEAD | tar -x -C "$copy"
  ln -s "$root/node_modules" "$copy/node_modules"
  cd "$copy"
  chay=$e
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
    E8)
      what="lượt nhập khớp căn chờ mà không đòi đã có dự án"
      pin="pending apartment matched at import"
      chay=E7
      break_one src/modules/company-config/store.ts \
        "r.subdivision_key ? await matchInCatalog(c, r) : null" "await matchInCatalog(c, r)" || exit 2
      ;;
    E8-truoc)
      what="store.ts của fae7078e7, trước bản sửa ngày 16/12"
      pin="pending apartment matched at import"
      chay=E7
      git -C "$root" show fae7078e7:src/modules/company-config/store.ts > src/modules/company-config/store.ts || exit 2
      ;;
    E7-khoa)
      what="câu ghi của lượt khớp so id::text, không dùng khoá chính"
      pin="match write does not use the primary key"
      chay=E7
      break_one src/modules/company-config/store.ts \
        "where id = \$1::uuid and unit_key is null" "where id::text = \$1 and unit_key is null" || exit 2
      ;;
    *) echo "ban-hong: unknown eval $e" >&2; exit 2 ;;
  esac
  echo "## $e — bản hỏng của $(git -C "$root" rev-parse --short HEAD): $what"
  code=0
  NO_COLOR=1 bash "$run" "$chay" > ban-hong.log 2>&1 || code=$?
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
