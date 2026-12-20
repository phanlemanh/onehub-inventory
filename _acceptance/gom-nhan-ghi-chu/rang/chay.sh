#!/usr/bin/env bash
# Commands of the record gom-nhan-ghi-chu, one per eval (E1–E6), run from the repository root.
# Usage: bash _acceptance/gom-nhan-ghi-chu/rang/chay.sh <E-id>
# The base is the merge-base of HEAD with origin/main. Every red direction runs on a copy under
# .acceptance-runs/gom-nhan-ghi-chu/ and never edits the working tree; each break first checks that it changed its file.
# The checks themselves live in rang/kiem.mjs, the word exporter of E3 in rang/xuat-chu.mjs.
set -euo pipefail
cd "$(dirname "$0")/../../.."
R=_acceptance/gom-nhan-ghi-chu/rang
B="$(git merge-base HEAD origin/main)"
RUN=.acceptance-runs/gom-nhan-ghi-chu
E="${1:-}"
# A new folder per run, so nothing of an earlier run is read and nothing is deleted.
W="$RUN/$E-$(date -u +%Y%m%dT%H%M%SZ)-$$"
mkdir -p "$W"

kiem() { node "$R/kiem.mjs" "$@"; }
vt() { npx vitest run --coverage.enabled=false --reporter=verbose "$@"; }
# The labels file as tests/language.test.ts reads it (tools/repo_ontology.load_yaml_file), as JSON.
nap() {
  python3 -c "import json, sys; sys.path.insert(0, 'tools'); from pathlib import Path; \
from repo_ontology import load_yaml_file; print(json.dumps(load_yaml_file(Path(sys.argv[1]))))" "$1"
}
# The base tree (src/ and tsconfig.json) under a folder of the run.
goc() {
  mkdir -p "$1"
  git archive "$B" src tsconfig.json | tar -x -C "$1"
}
# A break must change its file; otherwise the red direction proves nothing.
changed() {
  if cmp -s "$1" "$2"; then
    echo "chay.sh $E: bản phá không đổi tệp"
    exit 5
  fi
}
# Red direction: the command must fail and print the pinned line.
red_with() {
  local want="$1" out rc=0
  shift
  out="$("$@" 2>&1)" || rc=$?
  printf '%s\n' "$out"
  if [ "$rc" -ne 0 ] && printf '%s\n' "$out" | grep -qF -- "$want"; then
    echo "chay.sh $E: chiều đỏ đỏ đúng lời"
  else
    echo "chay.sh $E: chiều đỏ không đỏ đúng lời"
    exit 4
  fi
}

case "$E" in
  E1)
    nap ontology/labels.yaml >"$W/head.json"
    git show "$B:ontology/labels.yaml" >"$W/base.yaml"
    nap "$W/base.yaml" >"$W/base.json"
    kiem nhan "$W/head.json" "$W/base.json"
    # The generator run on a copy (tools, ontology, design and the generated folder), then compared with the file.
    mkdir -p "$W/gen/src"
    cp -R tools ontology design "$W/gen/"
    cp -R src/generated "$W/gen/src/"
    python3 "$W/gen/tools/design_codegen.py" >/dev/null
    cmp -s "$W/gen/src/generated/labels.ts" src/generated/labels.ts || {
      echo "chay.sh E1: generated lệch labels.yaml"
      exit 1
    }
    # Red: the copy without OwnerCallNote.
    awk '/^  OwnerCallNote:/{skip=1; next} skip && /^  [^ ]/{skip=0} !skip' ontology/labels.yaml >"$W/do.yaml"
    changed ontology/labels.yaml "$W/do.yaml"
    nap "$W/do.yaml" >"$W/do.json"
    red_with "chay.sh E1: thiếu khái niệm OwnerCallNote" kiem nhan "$W/do.json" "$W/base.json"
    ;;
  E2)
    git diff --quiet "$B" -- tests/language.test.ts || {
      echo "chay.sh E2: bài ngôn ngữ đã đổi"
      exit 1
    }
    kiem quet .
    vt tests/language.test.ts
    # Red: the base call-mode-copy.ts, in a folder src of the same shape.
    f=src/modules/listings/ui/record-parts/call-mode-copy.ts
    mkdir -p "$W/do/$(dirname "$f")"
    git show "$B:$f" >"$W/do/$f"
    red_with "chay.sh E2: còn chữ nhãn: $f" kiem quet "$W/do"
    ;;
  E3)
    F5=(src/modules/listings/ui/record-parts/call-mode-copy.ts src/modules/contacts/ui/contacts-copy.ts
      src/modules/listings/ui/ask-copy.ts src/modules/listings/messages.ts src/modules/imports/known-words.ts)
    git grep -n "Ghi chú" "$B" -- "${F5[@]}" >"$W/grep.txt"
    # The six product places of main and the case of tests/gom-nhan-ghi-chu.test.ts that pins each, written before.
    cat >"$W/bang.txt" <<'TABLE'
src/modules/listings/ui/record-parts/call-mode-copy.ts:58 => chu-nhu-cu: call-mode-copy note field
src/modules/listings/ui/record-parts/call-mode-copy.ts:79 => chu-nhu-cu: call-mode-copy length problem
src/modules/contacts/ui/contacts-copy.ts:96 => chu-nhu-cu: contacts-copy erase reminder
src/modules/listings/ui/ask-copy.ts:30 => chu-nhu-cu: ask-copy basis field
src/modules/listings/messages.ts:65 => chu-nhu-cu: messages basis line
src/modules/imports/known-words.ts:128 => chu-nhu-cu: known-words note header
TABLE
    kiem ma-tran "$W/grep.txt" "$W/bang.txt" tests/gom-nhan-ghi-chu.test.ts
    git diff --name-only "$B" >"$W/doi.txt"
    cat >"$W/cho-phep.txt" <<'ALLOW'
src/app/(app)/proto/[slug]/frame-showcase.tsx
src/app/(app)/proto/can-cu-tra-gia/call-proto-14b.tsx
src/app/(app)/proto/ghi-cuoc-goi/call-proto.tsx
src/modules/company-config/rules.test.ts
src/modules/company-config/ui/layer-cell-edit.test.tsx
src/modules/company-config/ui/layer-screen.test.tsx
src/modules/contacts/ui/contacts-copy.ts
src/modules/imports/known-words.ts
src/modules/imports/redact.ts
src/modules/imports/send-rule.ts
src/modules/imports/targets.ts
src/modules/listings/messages.ts
src/modules/listings/ui/ask-copy.ts
src/modules/listings/ui/record-parts/call-mode-copy.ts
ontology/labels.yaml
src/generated/labels.ts
tests/gom-nhan-ghi-chu.test.ts
_acceptance/gom-nhan-ghi-chu/**
ALLOW
    kiem pham-vi "$W/doi.txt" "$W/cho-phep.txt"
    goc "$W/goc"
    npx tsx --tsconfig "$W/goc/tsconfig.json" "$R/xuat-chu.mjs" "$W/goc" >"$W/goc.json"
    npx tsx --tsconfig tsconfig.json "$R/xuat-chu.mjs" . >"$W/head.json"
    kiem so-chu "$W/goc.json" "$W/head.json"
    out="$(vt tests/gom-nhan-ghi-chu.test.ts -t chu-nhu-cu 2>&1)" || {
      printf '%s\n' "$out"
      exit 1
    }
    printf '%s\n' "$out"
    while IFS= read -r line; do
      name="${line#* => }"
      printf '%s\n' "$out" | grep -qF -- "$name" || {
        echo "chay.sh E3: thiếu ca $name"
        exit 1
      }
    done <"$W/bang.txt"
    # Red 1: HEAD's call-mode-copy.ts with the call note read from Note instead of OwnerCallNote.
    mkdir -p "$W/do1"
    cp -R src tsconfig.json "$W/do1/"
    f=src/modules/listings/ui/record-parts/call-mode-copy.ts
    sed -E '/^  note:/s/OwnerCallNote/Note/' "$f" >"$W/do1/$f"
    changed "$f" "$W/do1/$f"
    npx tsx --tsconfig "$W/do1/tsconfig.json" "$R/xuat-chu.mjs" "$W/do1" >"$W/do1.json"
    red_with "chay.sh E3: chữ đổi ở" kiem so-chu "$W/head.json" "$W/do1.json"
    # Red 2: the generated labels with the Note label changed, loaded through a vitest config of the run. The alias takes
    # both ways src imports the file, «@/generated/labels» and a relative «../../generated/labels».
    python3 - "$W/do2-labels.ts" <<'PY'
import sys
from pathlib import Path
text = Path("src/generated/labels.ts").read_text("utf-8")
Path(sys.argv[1]).write_text(text.replace('  Note: {"pref": "Ghi chú"', '  Note: {"pref": "Ghi chú."', 1), "utf-8")
PY
    changed src/generated/labels.ts "$W/do2-labels.ts"
    root="$PWD"
    cat >"$W/vitest.do2.config.mts" <<CFG
import { defineConfig } from "vitest/config";
export default defineConfig({
  root: "$root",
  resolve: {
    alias: [
      { find: /^(@\/|(\.\.\/)+)generated\/labels\$/, replacement: "$root/$W/do2-labels.ts" },
      { find: "@", replacement: "$root/src" },
    ],
  },
  test: { testTimeout: 20_000, globalSetup: ["tests/support/temp-root.ts"], coverage: { enabled: false } },
});
CFG
    do2() { npx vitest run -c "$W/vitest.do2.config.mts" --reporter=verbose tests/gom-nhan-ghi-chu.test.ts; }
    out="$(do2 2>&1)" && rc=0 || rc=$?
    printf '%s\n' "$out"
    miss=""
    [ "$rc" -ne 0 ] || miss="vitest thoát 0"
    printf '%s\n' "$out" | grep -qF "chu-nhu-cu: lỗi độ dài đổi chữ" || miss="${miss:+$miss; }thiếu lời lỗi độ dài"
    printf '%s\n' "$out" | grep -qE "(×|✗|FAIL).*cua-cong-khai" || miss="${miss:+$miss; }ca cua-cong-khai không đỏ"
    if [ -n "$miss" ]; then
      echo "chay.sh E3: chiều đỏ 2 không đỏ đúng lời: $miss"
      exit 4
    fi
    echo "chay.sh E3: chiều đỏ đỏ đúng lời"
    ;;
  E4)
    f=src/modules/imports/known-words.ts
    git diff -U0 "$B" -- "$f" >"$W/diff.txt"
    kiem kw "$W/diff.txt"
    vt tests/nap-tep-ai-cho-qua.test.ts
    # Red: HEAD's file with one blank line after the first import.
    git show "$B:$f" >"$W/base.ts"
    awk '{print} /^import / && !done {print ""; done=1}' "$f" >"$W/do.ts"
    changed "$f" "$W/do.ts"
    git diff --no-index -U0 "$W/base.ts" "$W/do.ts" >"$W/do-diff.txt" || true
    red_with "chay.sh E4: known-words.ts đổi ngoài hai chỗ" kiem kw "$W/do-diff.txt"
    ;;
  E5)
    T3=(src/modules/company-config/rules.test.ts src/modules/company-config/ui/layer-screen.test.tsx
      src/modules/company-config/ui/layer-cell-edit.test.tsx)
    for f in "${T3[@]}"; do
      git show "$B:$f" >"$W/$(basename "$f").base"
      kiem khang-dinh "$W/$(basename "$f").base" "$f" "$f"
    done
    vt "${T3[@]}"
    # Red: layer-screen.test.tsx without its first line holding an assertion.
    f=src/modules/company-config/ui/layer-screen.test.tsx
    awk '/expect\(/ && !done {done=1; next} {print}' "$f" >"$W/do.tsx"
    changed "$f" "$W/do.tsx"
    red_with "chay.sh E5: bớt khẳng định ở $f" kiem khang-dinh "$W/layer-screen.test.tsx.base" "$W/do.tsx" "$f"
    ;;
  E6)
    for f in "src/app/(app)/proto/ghi-cuoc-goi/call-proto.tsx" "src/app/(app)/proto/can-cu-tra-gia/call-proto-14b.tsx"; do
      kiem proto "$f" "$f"
    done
    kiem showcase "src/app/(app)/proto/[slug]/frame-showcase.tsx"
    vt tests/gom-nhan-ghi-chu.test.ts -t trang-mau
    # Red: the base call-proto.tsx.
    f="src/app/(app)/proto/ghi-cuoc-goi/call-proto.tsx"
    git show "$B:$f" >"$W/do.tsx"
    red_with "chay.sh E6: $f không đọc OwnerCallNote" kiem proto "$W/do.tsx" "$f"
    ;;
  *)
    echo "usage: chay.sh E1|E2|E3|E4|E5|E6" >&2
    exit 2
    ;;
esac
