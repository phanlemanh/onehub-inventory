#!/usr/bin/env bash
# Grading commands of bai-cu-doc-ma-thoat-vitest (row Ngoài-13 of 18d), one case per eval id, run from any folder.
# E1–E4 run DT-8's real bai-cu.mjs with a fake npx first on PATH; E5 its --thu and a break test on a copy; E6 the
# re-pin of DT-8; E7 the row's area. Scratch files go under .acceptance-runs/bai-cu-doc-ma-thoat-vitest/.
set -euo pipefail
cd "$(dirname "$0")/../../.."
T=bai-cu-doc-ma-thoat-vitest
D="_acceptance/$T/rang"
B=_acceptance/dat-va-duong-thap-tang/rang
RUN=".acceptance-runs/$T"
mkdir -p "$RUN/bin"
cp "$D/gia-npx.mjs" "$RUN/bin/npx" && chmod +x "$RUN/bin/npx"

# Runs the real bai-cu.mjs unit with the fake npx answering as $1; prints its output, then «exit=<code>».
voi() {
  local code=0 out
  out="$(GIA_NPX="$1" GIA_NPX_GHIM="$B/bai-cu.json" GIA_NPX_LOAI=unit PATH="$PWD/$RUN/bin:$PATH" node "$B/bai-cu.mjs" unit 2>&1)" || code=$?
  printf '%s\nexit=%s\n' "$out" "$code"
}
# Wants: the output of `voi $1` holds $2, does not hold $3 (may be empty), and exit is zero ($4 = 0) or non-zero.
can() {
  local got; got="$(voi "$1")"
  echo "$got" | tail -3
  grep -qF -- "$2" <<<"$got" || { echo "DO $1: thiếu «$2»"; return 1; }
  if [ -n "$3" ] && grep -qF -- "$3" <<<"$got"; then echo "DO $1: có «$3»"; return 1; fi
  local code; code="$(sed -n 's/^exit=//p' <<<"$got" | tail -1)"
  if [ "$4" = 0 ] && [ "$code" != 0 ]; then echo "DO $1: thoát $code, cần 0"; return 1; fi
  if [ "$4" != 0 ] && [ "$code" = 0 ]; then echo "DO $1: thoát 0, cần khác 0"; return 1; fi
}
xanh() {
  node -e "const p=require('./$B/bai-cu.json').unit;console.log('old suites (unit): '+Object.keys(p).length+' files, '+Object.values(p).reduce((a,b)=>a+b,0)+' cases, all green')"
}
dau() { node -e "console.log(Object.keys(require('./$B/bai-cu.json').unit)[0])"; }

case "${1:-}" in
  E1) can 1 "vitest exited 1 — old suites not trusted" "all green" 1 ;;
  E2) can 0 "$(xanh)" "not trusted" 0 ;;
  E3)
    can term "vitest stopped by SIGTERM — old suites not trusted" "all green" 1
    can no-report "vitest wrote no report — old suites not trusted" "ENOENT" 1
    can term-no-report "vitest stopped by SIGTERM — old suites not trusted" "ran 0 cases" 1
    can cut-report "vitest stopped by SIGTERM — old suites not trusted" "SyntaxError" 1
    can bad-report "vitest wrote a report that cannot be read (no testResults list) — old suites not trusted" "TypeError" 1
    can null-case "vitest wrote a report that cannot be read (cannot be counted: a case without status in" "TypeError" 1
    # npx missing from PATH (only git on it): spawnSync answers ENOENT, the run never starts.
    mkdir -p "$RUN/chi-git" && ln -sf "$(command -v git)" "$RUN/chi-git/git"
    code=0; out="$(PATH="$PWD/$RUN/chi-git" "$(command -v node)" "$B/bai-cu.mjs" unit 2>&1)" || code=$?
    echo "$out" | tail -2
    grep -qF "vitest did not start:" <<<"$out" || { echo "DO not-start: thiếu «vitest did not start:»"; exit 1; }
    grep -qF "all green" <<<"$out" && { echo "DO not-start: có «all green»"; exit 1; }
    [ "$code" != 0 ] || { echo "DO not-start: thoát 0"; exit 1; }
    echo "E3 đạt: bảy kết cục hỏng (term, no-report, term-no-report, cut-report, bad-report, null-case, npx không có trên PATH) đều đỏ có tên; các dòng «vitest … not trusted» ở trên là chiều đỏ được đo, không phải lỗi của lượt"
    ;;
  E4) can red "old suite $(dau) has 1 red cases" "vitest exited" 1 ;;
  E5)
    # The self-check table, read from what --thu prints, not from the source: every case by name, ten in all.
    out="$(node "$B/bai-cu.mjs" unit --thu 2>&1)"
    echo "$out" | tail -2
    for name in read-cut read-no-list read-bad-file read-null-case read-none green short red not-run exit-1-all-passed sigterm sigterm-no-report did-not-start no-report sigterm-cut-report unreadable-report red-with-exit-1; do
      grep -qx "bai-cu --thu: $name ok" <<<"$out" || { echo "DO E5: --thu không chạy ca $name"; exit 1; }
    done
    grep -qF "bai-cu --thu: 12 made-up runs named as they should be, 5 reports read" <<<"$out" || { echo "DO E5: --thu không đủ 12 ca và 5 lần đọc"; exit 1; }
    # Break tests: a copy of bai-cu.mjs with one branch of the run check made dead must fail --thu, naming that branch.
    pha() { # <sed expression> <message --thu must name>
      rm -rf "$RUN/pha" && mkdir -p "$RUN/pha" && cp "$B/bai-cu.json" "$RUN/pha/"
      sed "$1" "$B/bai-cu.mjs" > "$RUN/pha/bai-cu.mjs"
      if cmp -s "$B/bai-cu.mjs" "$RUN/pha/bai-cu.mjs"; then echo "DO E5: bản phá «$1» giống bản thật"; exit 1; fi
      local o; o="$(node "$RUN/pha/bai-cu.mjs" unit --thu 2>&1)" && { echo "DO E5: bản phá «$1» vẫn qua --thu"; exit 1; }
      grep -qF -- "$2" <<<"$o" || { echo "DO E5: bản phá «$1» đỏ mà không nêu «$2»: $o"; exit 1; }
      echo "E5: bản phá «$1» đỏ, nêu «$2»"
    }
    pha 's/run\.status/0/g' "vitest exited 1"
    pha 's/run\.signal/null/g' "vitest stopped by SIGTERM"
    pha 's/run\.error/undefined/g' "vitest did not start"
    pha 's/unreadable !== null) return/false) return/' "unreadable-report said null"
    pha 's/return { unreadable: `cannot be counted: ${e.message}` };/throw e;/' "SyntaxError: Unexpected end of JSON input"
    ;;
  E6) node "$D/kiem-ghim.mjs" --thu && node "$D/kiem-ghim.mjs" ;;
  E7)
    node --input-type=module -e "
      import { faults, staleFault } from './$D/vung.mjs';
      const want = (got, msg) => { if (!got.includes(msg)) { console.log('DO tu-kiem: thiếu «' + msg + '»'); process.exit(1); } };
      if (faults(['$B/bai-cu.mjs', '_acceptance/$T/contract.md']).length) { console.log('DO tu-kiem: vùng đúng mà bị báo'); process.exit(1); }
      want(faults(['tests/x.test.ts']), 'vung: src/ hay tests/ đổi');
      want(faults(['_acceptance/dat-va-duong-thap-tang/evals.yaml']), 'vung: _acceptance/dat-va-duong-thap-tang/evals.yaml');
      if (staleFault([true]) !== undefined) { console.log('DO tu-kiem: gốc mới bị báo cũ'); process.exit(1); }
      want([staleFault([true, false])], 'vung: origin/main cũ hơn nhánh');
      console.log('tu-kiem: phép kiểm vùng đỏ đúng chỗ');
    "
    base="$(git merge-base HEAD origin/main)"
    echo "vung: gốc so $base"
    cha=""
    for m in $(git rev-list --merges "$base..HEAD"); do
      if git merge-base --is-ancestor "$m^2" origin/main; then cha="$cha,1"; else cha="$cha,0"; fi
    done
    git diff --name-only "$base" HEAD | VUNG_CHA="$cha" node "$D/vung.mjs"
    ;;
  *) echo "chay.sh: eval lạ: ${1:-(trống)}" >&2; exit 2 ;;
esac
