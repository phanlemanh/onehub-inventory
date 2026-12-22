#!/usr/bin/env bash
# The red sides of E6: each breaks one thing in a scratch clone of HEAD, and kiem-diff must name it through a real git diff.
set -uo pipefail
R="$PWD/_acceptance/don-bai-chap-chon/rang"
mkdir -p .acceptance-runs/don-bai-chap-chon
C="$(mktemp -d "$PWD/.acceptance-runs/don-bai-chap-chon/diff-XXXXXX")"
trap 'rm -rf "$C"' EXIT
git clone -q --shared . "$C/k" 2>/dev/null || { echo "do-diff: không tạo được bản sao" >&2; exit 2; }
K="$C/k"
git -C "$K" update-ref refs/remotes/origin/main "$(git rev-parse refs/remotes/origin/main)"
node "$R/kiem-diff.mjs" --root "$K" >/dev/null || { echo "do-diff: đối chứng (bản sao y nguyên) không xanh" >&2; exit 1; }
echo "do-diff: đối chứng bản sao y nguyên xanh"
n=0
# pha <pinned text> <shell command run inside the clone>
pha() {
  local ghim="$1" log code
  (cd "$K" && eval "$2") || { echo "do-diff: không phá được: $2" >&2; exit 2; }
  log="$(node "$R/kiem-diff.mjs" --root "$K" 2>&1)"
  code=$?
  if [ "$code" != 1 ] || ! grep -qF -- "ngoài phép: $ghim" <<<"$log"; then
    echo "do-diff: chiều đỏ không đỏ: thoát $code, cần 1 với «$ghim»" >&2
    printf '%s\n' "$log" | head -20 >&2
    exit 1
  fi
  n=$((n + 1))
  echo "do-diff: đỏ đúng: $ghim"
  git -C "$K" reset -q && git -C "$K" checkout -q -- . && git -C "$K" clean -fdq
}
G=tests/chay-lai-ci.test.ts
S=tests/e2e/ho-so-can.spec.ts
L='test.setTimeout(90_000);'
pha "playwright.config.ts: tệp ngoài danh sách" "echo '// x' >> playwright.config.ts"
pha "tests/e2e/moi.spec.ts: tệp ngoài danh sách" "echo '// x' > tests/e2e/moi.spec.ts"
pha "$S: tệp bị dời hay xoá (D)" "rm $S"
pha "tests/e2e/ho-so-can-2.spec.ts: tệp ngoài danh sách" "git mv $S tests/e2e/ho-so-can-2.spec.ts"
pha "$G: bỏ «expect(retryProblems(await measure(join(ROOT, \"playwright.db.config.ts\")))).toEqual([]);»" "grep -vF '\"playwright.db.config.ts\")))).toEqual([]);' $G > x && mv x $G"
pha "$S: bỏ «scanned += 1;»" "grep -vF 'scanned += 1;' $S > x && mv x $S"
pha "$S: thêm «test.setTimeout(120_000);»" "perl -pi -e 's/90_000/120_000/ if /setTimeout\(90_000\)/' $S"
pha "12 hạn riêng, cần đúng 13" "git show origin/main:$S > $S"
for tu in 'retries' '.skip(' '.fixme(' '.only(' 'test.slow' 'describe.configure' 'testTimeout'; do
  pha "$S: thêm từ cấm «$tu»" "T='$tu' perl -pi -e 's/^(\s+)test\.setTimeout\(90_000\);\$/\$1test.setTimeout(90_000);\n\$1x\$ENV{T};/' $S"
done
pha "0 tệp đổi, cần đúng 12" "git checkout -q origin/main -- tests"
echo "do-diff: $n chiều đỏ đều đỏ đúng"
