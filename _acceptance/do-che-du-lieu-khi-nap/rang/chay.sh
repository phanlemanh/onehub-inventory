#!/usr/bin/env bash
# Grading commands of do-che-du-lieu-khi-nap (row Ngoài-6 of 18d), one case per eval id, run from any folder.
# E1–E3 run one named case of the test file; E4 runs the whole file and counts its six cases; E5 checks the row's area.
# Each vitest step goes red when its case did not pass by name (dem-ca.mjs), not only when vitest exits non-zero.
set -euo pipefail
cd "$(dirname "$0")/../../.."
T=do-che-du-lieu-khi-nap
F=tests/nhap-tep-gia-tri-nhom-toc-do.test.ts
D="_acceptance/$T/rang"
ten() { node -e "console.log(require('./$D/ca.json')[$1])"; }
dem() {
  mkdir -p ".acceptance-runs/$T"
  local out code=0; out="$(mktemp ".acceptance-runs/$T/dem-ca-XXXXXX")"
  local mode="$1"; shift
  if [ "$mode" = "--ten" ]; then
    local name="$1"
    npx vitest run "$F" --coverage.enabled=false -t "$name" --reporter=verbose --reporter=json --outputFile.json="$out" || code=$?
    [ "$code" -eq 0 ] && { node "$D/dem-ca.mjs" "$out" --ten "$name" || code=$?; }
  else
    npx vitest run "$F" --coverage.enabled=false --reporter=verbose --reporter=json --outputFile.json="$out" || code=$?
    [ "$code" -eq 0 ] && { node "$D/dem-ca.mjs" "$out" --tat-ca || code=$?; }
  fi
  rm -f "$out"
  return "$code"
}
# The counter's own two directions (E4): five passed cases, then six with one renamed; both must be named.
tu_kiem() {
  node --input-type=module -e "
    import { allFaults } from './$D/dem-ca.mjs';
    import { faults, staleFault } from './$D/vung.mjs';
    import { readFileSync } from 'node:fs';
    const names = JSON.parse(readFileSync('./$D/ca.json', 'utf8'));
    const want = (got, msg) => { if (!got.includes(msg)) { console.log('DO tu-kiem: thiếu «' + msg + '» trong ' + JSON.stringify(got)); process.exit(1); } };
    if (allFaults(names).length !== 0) { console.log('DO tu-kiem: sáu tên đủ mà bộ đếm vẫn báo lỗi'); process.exit(1); }
    want(allFaults(names.slice(1)), '5 ca đạt, cần 6');
    want(allFaults([...names.slice(1), 'đổi tên']), 'thiếu ca: ' + names[0]);
    if (faults(['$F', '_acceptance/$T/contract.md']).length !== 0) { console.log('DO tu-kiem: vùng đúng mà bị báo'); process.exit(1); }
    want(faults(['$F', 'src/modules/imports/redact.ts']), 'vung: src/ đổi');
    want(faults(['$F', 'src/modules/imports/redact.ts']), 'vung: src/modules/imports/redact.ts');
    if (staleFault([true, true]) !== undefined || staleFault([]) !== undefined) { console.log('DO tu-kiem: gốc so mới mà bị báo cũ'); process.exit(1); }
    want([staleFault([true, false])], 'vung: origin/main cũ hơn nhánh');
    console.log('tu-kiem: bộ đếm và phép kiểm vùng đỏ đúng chỗ');
  "
}
case "${1:-}" in
  E1) dem --ten "$(ten 1)" ;;
  E2) dem --ten "$(ten 3)" ;;
  E3) dem --ten "$(ten 4)" && dem --ten "$(ten 5)" ;;
  E4) tu_kiem && dem --tat-ca ;;
  E5)
    tu_kiem
    base="$(git merge-base HEAD origin/main)"
    echo "vung: gốc so $base"
    # A merge commit on the branch brings the main line in through its second parent; that parent must already be in
    # this machine's origin/main, or the diff would list the main line's own files.
    cha=""
    for m in $(git rev-list --merges "$base..HEAD"); do
      if git merge-base --is-ancestor "$m^2" origin/main; then cha="$cha,1"; else cha="$cha,0"; fi
    done
    git diff --name-only "$base" HEAD | VUNG_CHA="$cha" node "$D/vung.mjs"
    ;;
  *) echo "chay.sh: eval lạ: ${1:-(trống)}" >&2; exit 2 ;;
esac
