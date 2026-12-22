#!/usr/bin/env bash
# The red directions of nap-tep-co-khong-doc-dung-nghia: each one breaks ONE thing in a copy of the code and must turn its
# measure red with the message evals.yaml pins. The repository itself is never changed.
# Usage: bash _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/pha-thu.sh [nhanh|db]
#   nhanh (default): E1 to E1e, E2, E5, E6b, no database · db: E3 and E4, after make db-up DB_LANE=a DB_PORT=5583
set -uo pipefail
cd "$(dirname "$0")/../../.."
REPO=$PWD
RECORD=_acceptance/nap-tep-co-khong-doc-dung-nghia
RANG=$RECORD/rang
export NO_COLOR=1 DATABASE_URL= ANTHROPIC_API_KEY= DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}"
COPY=$(mktemp -d)
trap 'rm -r "$COPY"' EXIT
git ls-files -z --cached --others --exclude-standard -- src tests ontology design tools db "$RECORD" \
  package.json tsconfig.json 'vitest*' 'next*' |
  while IFS= read -r -d '' f; do [ -f "$f" ] && printf '%s\0' "$f"; done |
  rsync -a -0 --files-from=- ./ "$COPY/"
ln -s "$(cd node_modules && pwd -P)" "$COPY/node_modules"

GUESS=src/modules/imports/guess.ts
SPLIT=src/modules/imports/split-cell.ts
VIEW=src/modules/imports/ui/value-questions.tsx
CELL=src/modules/imports/cell-value.ts
UNIT=tests/nhap-tep-co-khong-doc-dung-nghia.test.ts
SCREEN=tests/nhap-tep-co-khong-doc-dung-nghia-man.test.tsx
SIGNED=tests/nhap-tep-co-khong-giu-chu.test.ts
DB=tests/db/nhap-tep-co-khong-doc-dung-nghia.db.test.ts
bad=0
n=0

BREAK='
import sys
path, old, new = sys.argv[1:]
text = open(path, encoding="utf-8").read()
if text.count(old) != 1:
    sys.exit(1)
open(path, "w", encoding="utf-8").write(text.replace(old, new))
'

# red <name> <file> <text to find, exactly once> <text to put there> <pinned message> <command run in the copy>
red() {
  local name=$1 file=$2 out rc
  n=$((n + 1))
  if ! python3 -c "$BREAK" "$COPY/$file" "$3" "$4"; then
    echo "HONG · $name: the text to break is not there exactly once"
    bad=$((bad + 1))
    return
  fi
  out=$(cd "$COPY" && bash -c "$6" 2>&1)
  rc=$?
  cp "$REPO/$file" "$COPY/$file"
  if [ "$rc" -ne 0 ] && [[ "$out" == *"$5"* ]]; then
    echo "DO DUNG · $name · «$5»"
  else
    echo "HONG · $name: exit $rc, message «$5» not seen"
    printf '%s\n' "$out" | tail -5
    bad=$((bad + 1))
  fi
}

U="npx vitest run $UNIT --coverage.enabled=false"
V="npx vitest run $SCREEN --coverage.enabled=false"
C="npx vitest run $SIGNED --coverage.enabled=false"
D="npx vitest run -c vitest.db.config.ts $DB"
S5="cd '$REPO' && npx tsx $RANG/so-dap-an.ts '$COPY'"

if [ "${1:-nhanh}" = db ]; then
  red "E3 · a yes-or-no cell read whole, by its first word" "$SPLIT" \
    'if (kind === "yes-no" && yesNo) return planYesNo(raw, yesNo);' \
    'if (kind === "yes-no" && yesNo) return { split: false, why: "one-part" };' \
    'note: «chưa cọc»' "$D"
  red "E4 · no look for a person's data" "$CELL" 'if (personalPart(raw)) return null;' '' \
    'personal data in the note: chưa cọc 0900 000 001' "$D"
else
  for t in "$U" "$V" "$S5"; do
    if ! (cd "$COPY" && bash -c "$t") >"$COPY/.xanh" 2>&1; then
      echo "HONG · the copy is not green before any break: $t"
      tail -5 "$COPY/.xanh"
      exit 1
    fi
  done
  echo "ban sao xanh truoc khi pha"
  red "E1 · words of the same answer" "$GUESS" \
    'const again = againAfter(words, value, accented);' 'const again = 0;' 'yes-no word noted: Chưa có' "$U"
  red "E1 · a place of the matrix without an answer" "$UNIT" \
    '{ at: "đã × other × space", cell: "đã xác nhận", value: true, note: "xác nhận" },' '' \
    'cell of the matrix without an answer: đã × other × space' "$U"
  red "E1b · the note less its no word" "$GUESS" \
    'if (!value) return { value, read: word, rest: text };' \
    'if (!value) return { value, read: word, rest: text.slice(word.length).trim() };' \
    'note says the opposite: chưa cọc' "$U"
  red "E1b · a no word past a cut noted too" "$SPLIT" \
    'const note = [...(part.rest === "" ? [] : [part.rest]), ...later];' \
    'const note = [part.rest === "" ? part.read : part.rest, ...later];' \
    'note says the opposite: Không, chủ đi vắng' "$U"
  red "E1c · «N/A» read by its first letter" "$GUESS" \
    'if (noDataHeadOf(text) !== null) return noAnswer;' '' 'no-data read as no: N/A' "$U"
  red "E1d · the cell cut before the name is compared" "$SPLIT" \
    'if (whole && (whole.read === "" || whole.rest === "")) {' 'if (whole && whole.read === "") {' \
    'field-name words noted: có ảnh/video' "$U"
  red "E1e · «đã» read as a yes" "$GUESS" \
    'if (deal > 0 && !after.slice(0, deal).every(inName)) return noAnswer;' '' \
    'deal words read as yes: đã cọc' "$U"
  red "E1e · «đã» swallowed after an answer" "$GUESS" \
    'return isWord(w.text, "đã") && dealWordsAt(next, accented) > 0;' \
    'return false;' 'deal words cut: có đã cọc' "$U"
  # Round 1 of the grading, two roots: the marks that join words, and words that share their bare letters.
  red "E1d · a long dash joins no words" "$SPLIT" 'const MARKS = "\\s,.;:/\\-–—";' 'const MARKS = "\\s,.;:/\\-";' \
    'field-name words noted: có điện – nước' "$U"
  red "E1d · «và» read as a word" "$GUESS" 'if (isAndWord(m[0])) return [];' '' \
    'field-name words noted: có điện và nước' "$U"
  red "E1e · a long dash after «đã»" "$SPLIT" 'const MARKS = "\\s,.;:/\\-–—";' 'const MARKS = "\\s,.;:/\\-";' \
    'deal words read as yes: đã – cọc' "$U"
  red "E1e · the name of the field compared without accents" "$GUESS" \
    'hasAccents(cell) && hasAccents(fieldName) ? spellingOf : fold' 'fold' \
    'deal words read as yes: đã bán cho khách quen' "$U"
  red "E1 · a word compared by its bare letters" "$SPLIT" \
    'if (hasAccents(word)) return spellingOf(word) === spellingOf(written);' '' 'word lost: có đá' "$U"
  red "E1 · «đá» at the head read as «đã»" "$GUESS" \
    'if (answer ? !isWord(word, answer, accented) : hasAccents(word)) return null;' '' \
    'another word read as an answer: đá granite' "$U"
  red "E1 · «da bò» read as «đã»" "$SPLIT" ' && !(accented && WHOLE_WHEN_BARE.has(bare))' '' \
    'another word read as an answer: da bò' "$U"
  red "E1 · «đã bẩn» proposed as sold" "$SPLIT" ' && spelledSo(part) ? "sold" : null;' ' ? "sold" : null;' \
    'proposed as sold: đã bẩn' "$U"
  red "E1 · a sale typed half without accents lost" "$SPLIT" 'written === undefined || isWord(w, written);' \
    'written === undefined || isWord(w, written, true);' 'sale not proposed: đã ban' "$U"
  red "E1 · a cell in decomposed letters taken for personal data" "$SPLIT" \
    'raw.trim().normalize("NFC").replace(/²/g, "2");' 'raw.trim().replace(/²/g, "2");' \
    'sale not proposed in yes-no: ' "$U"
  red "E1 · an area taken for personal data" "$SPLIT" \
    'raw.trim().normalize("NFC").replace(/²/g, "2");' 'raw.trim().normalize("NFC");' \
    'area read as personal data: 80 m², đã bán' "$U"
  red "E1 · any cell with an area let through" "$SPLIT" \
    'raw.trim().normalize("NFC").replace(/²/g, "2");' \
    'raw.trim().normalize("NFC").replace(/²/g, "2") && !raw.includes("²");' \
    'personal data not seen: 80 m² anh Mẫu' "$U"
  red "E2 · only the first word is read" "$GUESS" \
    'if (left.every(names) && !denied) return' 'if (left.length >= 0) return' 'char lost: ' \
    "$U -t 'word order'"
  red "E2 · the note in the other order" "$SPLIT" \
    'const note = [...(part.rest === "" ? [] : [part.rest]), ...later];' \
    'const note = [...later, ...(part.rest === "" ? [] : [part.rest])];' 'order changed: ' \
    "$U -t 'word order'"
  # The signed counter lets a no word stand in two places only as AC-2 says (bo-dem.txt).
  red "E5 · counter: the note lost the no word of its phrase" "$GUESS" \
    'if (!value) return { value, read: word, rest: text };' \
    'if (!value) return { value, read: word, rest: text.slice(word.length).trim() };' \
    'no word dropped from the note: chưa sold' "$C"
  # The signed matrix has no note after a no and a cut, so the counter's own cases hold this one.
  red "E5 · counter: a no word past a cut let through" "$SIGNED" \
    'if (first === "" || CUT.test(first)) return "apart";' 'if (first === "") return "apart";' \
    'next to the note «không; khách vắng» is apart' "$C"
  red "E5 · counter: loosened by one line" "$SIGNED" 'if (head === no && first.length > no.length && raw.includes(first)) return "kept";' \
    'if (head === no) return "kept";' 'counter line missing: ' "$S5"
  red "E5 · a signed answer outside the list" "$SIGNED" \
    '{ cell: "rồi đấy", want: { value: true, note: "đấy"' \
    '{ cell: "rồi đấy", want: { value: true, note: "rồi đấy"' \
    'signed answer changed outside the list: ' "$S5"
  red "E5 · a listed answer left as it was" "$SIGNED" 'note: "chưa-sold"' 'note: "-sold"' \
    'listed answer not changed: chưa-sold' "$S5"
  red "E5 · a signed case removed" "$SIGNED" '{ cell: "chủ nói có", want: { ask: "wrong-kind" } },' '' \
    'signed case removed: ' "$S5"
  red "E6b · a box with nothing in it" "$VIEW" \
    'if (cell.split.read === "" && cell.split.note.length === 0 && sale.length === 0) return;' '' \
    'empty split box: N/A' "$V"
  red "E6b · no line for the empty field" "$VIEW" ') : g.note.length > 0 ? (' ') : g.note.length > 99 ? (' \
    'blank field not said: đã cọc' "$V"
  red "E6b · the empty field said for every column" "$VIEW" '{g.read ? (' '{g.read === "?" ? (' \
    'blank field said for another column' "$V"
fi
echo "chieu do: $n · hong: $bad"
[ "$bad" -eq 0 ]
