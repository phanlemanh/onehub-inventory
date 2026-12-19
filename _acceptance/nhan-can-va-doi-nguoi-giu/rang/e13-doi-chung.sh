#!/usr/bin/env bash
# Two controls for the copy-of-the-commit step of chay.sh E13 (row 18d, S4-r1; G 19/12, rule 44).
#   giu: the working tree's design/role-screen-buttons.md is cut in half, as make e2e leaves it mid-write; the step
#        reads the graded commit, so it stays green.
#   pha: a commit whose today screen declares a button the permission table does not have; the step graded at that
#        commit (E13_REF) goes red. The commit is a loose object built on a private index: no branch moves.
# Exit 0 only when giu is green and pha is red.
set -uo pipefail
cd "$(dirname "$0")/../../.."
T=nhan-can-va-doi-nguoi-giu
CHAY="_acceptance/$T/rang/chay.sh"
OUT=".acceptance-runs/$T/e13-doi-chung"
mkdir -p "$OUT"

# The snap step alone, with chay.sh's own helpers (no database step).
buoc() {
  bash -c "set -euo pipefail; $(sed -n '/^export DB_LANE/,/^PWDB=/p' "$CHAY"); snap tests/vai-man-nut-sinh.test.ts tests/vong-doi-thao-tac.test.ts"
}

TABLE=design/role-screen-buttons.md
make design-role-table > /dev/null
cp "$TABLE" "$OUT/bang.md"
head -c "$(($(wc -c < "$TABLE") / 2))" "$OUT/bang.md" > "$TABLE"
buoc > "$OUT/giu.log" 2>&1
giu=$?
cp "$OUT/bang.md" "$TABLE"

IDX="$OUT/index"
rm -f "$IDX"
GIT_INDEX_FILE="$IDX" git read-tree HEAD
blob=$(git show HEAD:design/screens/today.yaml | sed 's/^nut: \[/nut: [khongCo, /' | git hash-object -w --stdin)
GIT_INDEX_FILE="$IDX" git update-index --cacheinfo 100644 "$blob" design/screens/today.yaml
pha_ref=$(echo "e13 pha: today declares khongCo" | git commit-tree "$(GIT_INDEX_FILE="$IDX" git write-tree)" -p HEAD)
rm -f "$IDX"
E13_REF="$pha_ref" buoc > "$OUT/pha.log" 2>&1
pha=$?

echo "e13-doi-chung giu (cây cắt dở, chấm HEAD): exit $giu — $(grep -E '^ +Tests ' "$OUT/giu.log" | tail -1)"
echo "e13-doi-chung pha (commit $pha_ref khai nút khongCo): exit $pha — $(grep -E '^ +Tests ' "$OUT/pha.log" | tail -1)"
grep -m1 -o "today: nut khongCo[^\"]*" "$OUT/pha.log" || true
[ "$giu" -eq 0 ] && [ "$pha" -ne 0 ]
