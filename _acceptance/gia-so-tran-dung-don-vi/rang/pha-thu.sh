#!/usr/bin/env bash
# The red directions of gia-so-tran-dung-don-vi: each one breaks ONE thing in a copy of the code and must turn its measure
# red with the message evals.yaml pins. The repository itself is never changed.
# Usage: bash _acceptance/gia-so-tran-dung-don-vi/rang/pha-thu.sh [nhanh|db]
#   nhanh (default): E1 to E1f, E2, E5, E5b, no database · db: E4, after make db-up DB_LANE=a DB_PORT=5583
set -uo pipefail
cd "$(dirname "$0")/../../.."
REPO=$PWD
RECORD=_acceptance/gia-so-tran-dung-don-vi
export NO_COLOR=1 DATABASE_URL= ANTHROPIC_API_KEY= DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}"
COPY=$(mktemp -d)
trap 'rm -r "$COPY"' EXIT
git ls-files -z --cached --others --exclude-standard -- src tests ontology design tools db "$RECORD" \
  package.json tsconfig.json 'vitest*' 'next*' |
  while IFS= read -r -d '' f; do [ -f "$f" ] && printf '%s\0' "$f"; done |
  rsync -a -0 --files-from=- ./ "$COPY/"
ln -s "$(cd node_modules && pwd -P)" "$COPY/node_modules"

READ=src/modules/imports/cell-readers.ts
FACT=src/modules/imports/column-facts.ts
HEAD=src/modules/imports/price-header.ts
WIZARD=src/modules/imports/ui/import-wizard.tsx
COPYTEXT=src/modules/imports/ui/copy.ts
STORE=src/modules/imports/store.ts
UNIT=tests/gia-so-tran-dung-don-vi.test.ts
REVIEW=tests/gia-so-tran-dung-don-vi-soat.test.ts
SCREEN=tests/gia-so-tran-dung-don-vi-man.test.tsx
SIGNED=tests/nhap-tep-gia-tri.test.ts
DB=tests/db/gia-so-tran-dung-don-vi.db.test.ts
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
#     [second file, its text, what to put there]: a rule held by two layers falls only when both do.
red() {
  local name=$1 file=$2 out rc
  n=$((n + 1))
  if ! python3 -c "$BREAK" "$COPY/$file" "$3" "$4"; then
    echo "HONG · $name: the text to break is not there exactly once"
    bad=$((bad + 1))
    return
  fi
  if [ $# -gt 6 ] && ! python3 -c "$BREAK" "$COPY/$7" "$8" "$9"; then
    echo "HONG · $name: the text of the second layer is not there exactly once"
    bad=$((bad + 1))
    cp "$REPO/$file" "$COPY/$file"
    return
  fi
  out=$(cd "$COPY" && bash -c "$6" 2>&1)
  rc=$?
  cp "$REPO/$file" "$COPY/$file"
  [ $# -le 6 ] || cp "$REPO/$7" "$COPY/$7"
  if [ "$rc" -ne 0 ] && [[ "$out" == *"$5"* ]]; then
    echo "DO DUNG · $name · «$5»"
  else
    echo "HONG · $name: exit $rc, message «$5» not seen"
    printf '%s\n' "$out" | tail -5
    bad=$((bad + 1))
  fi
}

U="npx vitest run $UNIT --coverage.enabled=false"
R="npx vitest run $REVIEW --coverage.enabled=false"
V="npx vitest run $SCREEN --coverage.enabled=false"
S="npx vitest run $SIGNED --coverage.enabled=false"
D="npx vitest run -c vitest.db.config.ts $DB"

green() {
  if ! (cd "$COPY" && bash -c "$1") >"$COPY/.xanh" 2>&1; then
    echo "HONG · the copy is not green before any break: $1"
    tail -5 "$COPY/.xanh"
    exit 1
  fi
}

if [ "${1:-nhanh}" = db ]; then
  green "$D"
  echo "ban sao xanh truoc khi pha"
  red "E4 · the facts of a column worked out again in each batch" "$STORE" \
    '    { columns, pinned, batchOf:' '    { pinned, batchOf:' 'price differs from preview in batch 1' "$D"
  red "E4 · the pinned columns sent without their doubt" "$STORE" \
    'const columns = factsAt(run.columns, input.rowOffset, input.rows.length);' \
    'const columns = factsAt(run.columns, input.rowOffset, input.rows.length).map((x) => ({ ...x, facts: { ...x.facts, priceDoubt: undefined } })) as never as typeof run.columns;' \
    'price differs from preview in a one-batch file' "$D"
else
  for t in "$U" "$R" "$V" "$S"; do green "$t"; done
  echo "ban sao xanh truoc khi pha"
  red "E1 · the word «đồng» of the person after the price per m²" "$HEAD" \
    'if (person === "Dong") return perSqm;' 'if (person === "Dong" && !perSqm) return null;' \
    'rule order: Dong Giá/m2 75 triệu' "$U"
  red "E1 · no doubt under another unit" "$HEAD" \
    'return column.readsOtherUnit || hasOtherUnit || isStrange ? { bare: "to-100m", ...perSqm } : null;' \
    'return null;' 'silent price under another unit: Giá (triệu) 4.650.000' "$U"
  red "E1 · a comma between thousands not read" "$READ" '/^\d+(?:[.,]\d+)*$/' '/^\d+(?:[.]\d+)*$/' \
    'spelling read apart: 4,650,000' "$U"
  red "E1 · any word beside a rent leaves it a rent" "$HEAD" '.every((one) => BESIDE_RENT.has(fold(one)))' '.every(() => true)' \
    'silent price under another unit: ' "$U"
  red "E1 · a price beside a rent taken for a rent" "$HEAD" 'if (namesPriceAndRent(words)) return false;' '' \
    'silent price under another unit: Price/Rent (triệu)' "$U"
  red "E1 · «full thue» taken for a rent" "$HEAD" 'new Set(["full", "du", "theo", "tong", "so", "muc", "1"])' 'new Set(["1"])' \
    'AC-1 broken: Gia tong thue (trieu) | 4.650.000' "$R"
  red "E1 · «đủ» beside a rent whatever follows" "$HEAD" 'ngày year day đầy nội thất' 'ngày year day đầy đủ nội thất' \
    'AC-1 broken: Giá đủ tháng (triệu) | 4.650.000' "$R"
  red "E1d · the words beside a rent forgotten" "$HEAD" '"giá tiền đơn mức số tổng chào price amount asking căn hộ nhà phòng văn' \
    '"giá tiền đơn mức số tổng chào price amount asking căn hộ nhà phòng' 'AC-7 broken: Giá thuê văn phòng | ' "$R"
  red "E1b · «ngđ» taken for a word" "$HEAD" 'if (has("maybe-thousand") && !person) return { bare: "under-1b" };' '' \
    'short thousands read as đồng: Giá (ngđ) 232.500.000' "$U"
  red "E1b · «bảo trì» taken for «bao thuế»" "$HEAD" 'words.some((w) => w.text.split(" ").length === 1 && table.inOrOut.has(w.text));' \
    'words.some((w) => w.text.split(" ").some((one) => table.inOrOut.has(one)));' 'a fee multiplied: Kinh phi bao tri (nghin)' "$U"
  red "E1c · «mét²» taken for a word" "$HEAD" '(?:m|mét|met|meter|metre|ft)2' '(?:m|met|meter|metre|ft)2' \
    'price of a piece taken for the whole price: Giá/mét² 232.500.000' "$U"
  red "E1c · «/m» taken for a word" "$HEAD" 'if (isOne || /[/\\]/.test(words[i]!.gap) ||' 'if (isOne ||' 'AC-3 broken: Price/m | 75 triệu' "$R"
  red "E1c · a size taken for a price per metre" "$HEAD" 'return at(i) !== "m" && isPriceOf ? 1 : 0;' 'return 1;' \
    'AC-7 broken: Giá đường 12 mét | 4.650.000.000' "$R"
  red "E1c · «ĐG» taken for a word" "$HEAD" 'if (at(i) === "đg" && i === 0) return 1;' '' 'AC-3 broken: ĐG | 232.500.000' "$R"
  red "E1c · «mặt đg» taken for «đơn giá»" "$HEAD" 'if (at(i) === "đg" && i === 0) return 1;' 'if (at(i) === "đg") return 1;' \
    'name read as a unit: Giá mặt đg' "$R"
  red "E1b · «k» at the end is always a thousand" "$HEAD" 'return isBracketed || isLast ? "maybe-thousand" : "strange";' \
    'return isLast ? "thousand" : "strange";' 'AC-2 broken: Giá K | 4.650.000' "$R"
  red "E1b · «lô K» is no name" "$HEAD" 'if (isName) return "strange";' '' 'AC-7 broken: Giá lô K | 232.500.000' "$R"
  red "E1e · «trước» of «trước bạ» taken for a tax out of the price" "$HEAD" ' || !after.slice(inOrOut).every(isClosing)' '' \
    'a tax read as the price: Giá thuế trước bạ | 232.500.000' "$R"
  red "E1e · a fee that opens the header read as the price" "$HEAD" 'if (isAlone) return true;' '' \
    'a tax read as the price: Phí công chứng | 232.500.000' "$R"
  red "E1e · «bên mua chịu thuế» taken for a tax" "$HEAD" ' && /^giá$/.test(words[i - 2]?.text ?? "")' '' \
    'price asked beside its tax: Giá bên mua chịu thuế | 232.500.000' "$R"
  red "E1e · «khách chịu thuế» taken for the name of a tax" "$HEAD" '!STANDS_TO_TAX.test(text)' 'true' \
    'price asked beside its tax: Chủ thu khách chịu thuế | 232.500.000' "$R"
  red "E1e · «Giá + thuế» taken for a tax" "$HEAD" 'if (!isTight(w.gap)) return false;' '' \
    'price asked beside its tax: Giá + thuế | 232.500.000' "$R"
  red "E1b · the sign of times taken for a word" "$HEAD" '.replace(TIMES, "")' '' 'times taken for a word: Giá bán (x 1.000 đồng)' "$R"
  red "E1b · «1.000» before any word is a thousand" "$HEAD" 'return isBracketed || isLast ? "maybe-thousand" : "strange";' \
    'return "thousand";' 'multiplied by a name: Giá (1.000 căn)' "$R"
  red "E1b · «không» read as a word of a tax" "$HEAD" '!isStrange && !isDenied && ' '!isStrange && ' \
    'multiplied by a name: Giá không (nghìn đồng)' "$R"
  red "E1 · a price column read by the cells of another" "$FACT" 'const doubted = priceDoubtOf(column.header, {' \
    'const doubted = priceDoubtOf("Giá", {' 'one column read by the header of another' "$R"
  red "E1b · a number with two signs multiplied" "$READ" 'doubt.thousand && isDoubted && isOneWay' \
    'doubt.thousand && isDoubted' 'multiplied by a guess: 4.650,000' "$R" \
    src/modules/imports/cell-value.ts 'return hasMixedMarks(raw) ? ask("price-unread") : out;' 'return out;'
  red "E1b · a rent counted in thousands" "$HEAD" 'const isRead = !has("rent") && ' 'const isRead = ' \
    'rent multiplied by a thousand: ' "$U"
  red "E1b · thousands never counted" "$HEAD" '...(isRead ? { thousand: true as const } : {})' '' \
    'thousands not counted: ' "$U"
  red "E1b · thousands beside a strange word" "$HEAD" '!has("rent") && !isStrange && ' '!has("rent") && ' \
    'thousands read under a strange header: ' "$U"
  red "E1d · a strange word let through between two known ones" "$HEAD" 'YEAR_OR_MONTH.test(text) ? "known"' \
    'YEAR_OR_MONTH.test(text) || text === "xyz" ? "known"' 'a strange word let through: Giá xyz bán' "$R"
  red "E1 · a known word lost from the list" "$HEAD" '"giá gia tiền bán chào rao chốt gốc' '"giá gia tiền bán chào rao gốc' \
    'pair read apart: Giá chốt | ' "$R"
  red "E1b · one price in full does not count" "$HEAD" ' && !column.hasFullPrice;' ';' \
    'thousands read in a column written in full' "$U"
  red "E1c · the old reason beside another price" "$FACT" 'file === undefined && isOnlyPrice,' 'file === undefined,' \
    'reason of a price per m²: ' "$U"
  red "E1c · only bare numbers looked at" "$READ" 'const own = doubt.perSqm ? readPrice(raw) : null;' \
    'const own = doubt.perSqm && raw === "" ? readPrice(raw) : null;' \
    'price per square metre taken for the whole price: 75 triệu' "$U"
  red "E1c · only headers of known words" "$HEAD" 'said.units.has("MillionPerSqm") ? {' \
    'said.units.has("MillionPerSqm") && !hasStrangeWord(said) ? {' \
    'price per square metre taken for the whole price: 75 triệu (Giá/m2 đất)' "$U"
  red "E1c · a whole price asked too" "$READ" 'const PER_SQM_TO = 500 * MILLION;' \
    'const PER_SQM_TO = 510 * MILLION;' 'whole price asked: 501 triệu' "$U"
  red "E1d · the words of a rent not known" "$HEAD" 'if (isRent) return null;' '' 'rent in full asked: ' "$U"
  red "E1d · a strange word read as đồng" "$HEAD" 'hasOtherUnit || isStrange ? { bare' 'hasOtherUnit ? { bare' \
    'silent price under a strange header: Giá lạ' "$U"
  red "E2 · asked past 100 million under a strange word" "$HEAD" 'hasOtherUnit || isStrange ? { bare: "to-100m"' \
    'hasOtherUnit || isStrange ? { bare: "under-1b"' 'asked beyond the promise: ' "$R"
  red "E1e · «ĐVT» a strange word" "$HEAD" '? ("silent" as const)' '? ("strange" as const)' 'stated unit asked: ' "$U"
  red "E1e · «đơn vị» dropped everywhere" "$HEAD" ': ("strange" as const) };' ': ("silent" as const) };' \
    'a unit price read in billions: ' "$U"
  red "E1e · the price of one unit taken for a stated unit" "$HEAD" 'isUnit && !isOfOne ?' 'isUnit ?' \
    'a unit price read in billions: Giá đơn vị (tỷ)' "$U"
  red "E1e · a tax with no rule of its own" "$HEAD" 'if (isTaxAmount(said) && !person) return { bare: "all" };' '' \
    'a tax read as the price: ' "$U"
  red "E1f · the header over the person" "$FACT" 'person: said?.guessed === false ? said.unit : undefined,' \
    'person: undefined,' 'the person was not heard: ' "$U"
  red "E2 · the 100 million line lowered" "$READ" 'const DOUBTED_TO = 100 * MILLION;' \
    'const DOUBTED_TO = 90 * MILLION;' 'cell changed outside the promise' "$U -t 'matrix before'"
  red "E2 · the 100 million line raised" "$READ" 'const DOUBTED_TO = 100 * MILLION;' \
    'const DOUBTED_TO = 130 * MILLION;' 'cell changed outside the promise' "$U -t 'matrix before'"
  red "E2 · the 500 million line lowered" "$READ" 'const PER_SQM_TO = 500 * MILLION;' \
    'const PER_SQM_TO = 490 * MILLION;' 'cell changed outside the promise' "$U -t 'matrix before'"
  red "E2 · the 500 million line raised" "$READ" 'const PER_SQM_TO = 500 * MILLION;' \
    'const PER_SQM_TO = 510 * MILLION;' 'cell changed outside the promise' "$U -t 'matrix before'"
  red "E2 · a fact on a column it does not touch" "$FACT" '...(isNeeded ? { priceDoubt: doubt } : {}),' \
    '...(doubt ? { priceDoubt: doubt } : {}),' 'FAIL  tests/nhap-tep-gia-tri.test.ts' "$S"
  red "E5 · no line under the price" "$WIZARD" '{price ? <ReadPrice {...price} /> : null}' '' \
    'read price not shown: 4.650.000' "$V"
  red "E5 · a multiplied cell in the plain words" "$FACT" 'isMultiplied: cell.why === "price-thousand" };' \
    'isMultiplied: false };' 'multiplied cell not told apart' "$V"
  red "E5 · a line on a cell that is asked" "$FACT" \
    'if (!isPrice || cell.mark === "ask" || typeof cell.value !== "number") return null;' \
    'if (!isPrice) return null; if (cell.mark === "ask") return isBareNumber(raw) ? { value: 1, isMultiplied: false } : null; if (typeof cell.value !== "number") return null;' \
    'read price shown on an asked cell' "$V"
  red "E5 · the price rounded to two decimals" "$COPYTEXT" 'nhân 1.000: ${formatMoneyPrecise(v)}' \
    'nhân 1.000: ${formatMoney(v)}' 'shown price is not the written price' "$V"
  red "E2 · an asked cell no longer counted among the prices of its column" "$FACT" \
    'const { value } = readPriceUnder(c, compared);' 'const { value } = readPriceUnder(c, reading);' \
    'far price written in silence: Giá (triệu)' "$U -t 'matrix before'"
  red "E2 · an asked cell not counted in a column in thousands" "$FACT" \
    'const { value } = readPriceUnder(c, compared);' \
    'const { value } = readPriceUnder(c, doubt?.thousand ? reading : compared);' \
    'far price written in silence: Giá (nghìn đồng)' "$U -t 'matrix before'"
  red "E2 · a tax column compared by another rule" "$HEAD" \
    'if (!PRICE_SAYS.test(text) || isCounted || hasStrangeWord(said))' \
    'if (!PRICE_SAYS.test(text) || isTaxAmount(said) || isCounted || hasStrangeWord(said))' \
    'far price written in silence: Số tiền thuế đã gồm phí' "$U -t 'matrix before'"
  red "E2 · whole columns not held" "$FACT" 'const { value } = readPriceUnder(c, compared);' \
    'const { value } = readPriceUnder(c, reading);' 'cell changed in its column: ' "$U -t 'matrix before'"
  red "E2 · a closing price compared by another rule" "$FACT" 'const { value } = readPriceUnder(c, compared);' \
    'const isClose = column.target && "standard" in column.target && column.target.standard === "Listing.closePrice"; const { value } = readPriceUnder(c, isClose ? reading : compared);' \
    'closing price read otherwise: Giá (tỷ)' "$U -t 'matrix before'"
  red "E2 · a closing price never compared" "$FACT" 'const median = around.length >= ENOUGH_PRICES ?' \
    'const isClose = column.target && "standard" in column.target && column.target.standard === "Listing.closePrice"; const median = !isClose && around.length >= ENOUGH_PRICES ?' \
    'closing price read otherwise: Giá (tỷ)' "$U -t 'matrix before'"
  red "E2 · a file with two prices compared by another rule" "$FACT" 'const { value } = readPriceUnder(c, compared);' \
    'const { value } = readPriceUnder(c, isOnlyPrice ? compared : reading);' 'two prices read otherwise: Giá (tỷ)' "$U -t 'matrix before'"
  red "E2 · the numbers of a column over the unit it is read by" "$FACT" \
    'const isCounted = said ? isCountedUnit(said.unit) : inBillions;' \
    'const isCounted = inBillions || (said !== undefined && isCountedUnit(said.unit));' \
    'closing price read otherwise: Giá chốt Dong' "$U -t 'matrix before'"
  red "E1b · thousands rounded before they are multiplied" "$READ" \
    'return /^\d{7,}[.,]\d+$/.test(text) ? Number(text.replace(",", ".")) : full.value;' 'return full.value;' \
    'thousands rounded before they are multiplied: 4567890,5' "$U"
  red "E1b · a far price told by rounded numbers" "$FACT" 'const typed = bareInFull(c) ?? value;' 'const typed = value;' \
    'far price told by rounded numbers' "$U"
  red "E5b · the first fifty rows counted" "$WIZARD" 'const prices = marked.cells.flatMap(' \
    'const prices = marked.cells.slice(0, 50).flatMap(' 'multiplied cells counted on the drawn rows only' "$V"
  red "E5b · the range of the first rows" "$WIZARD" 'const [low, high] = prices.reduce(' \
    'const [low, high] = prices.slice(0, 40).reduce(' 'price range taken from the drawn rows only' "$V"
  red "E5b · the header over the person" "$FACT" 'person: said?.guessed === false ? said.unit : undefined,' \
    'person: undefined,' 'still multiplied after the person said đồng' "$V"
  red "E5b · the choices dropped on the way back" "$WIZARD" 'if (!(await refresh(table, choices, next))) return;' \
    'if (!(await refresh(table, NO_CHOICES, next))) return;' 'an answer was lost on the way back' "$V"
fi

if [ "$n" -eq 0 ] || [ "$bad" -gt 0 ]; then
  echo "HONG · $bad of $n red directions"
  exit 1
fi
echo "PASS · $n red directions"
