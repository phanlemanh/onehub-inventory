#!/usr/bin/env bash
# The red directions of cot-gia-hieu-phay-nghin: each one breaks ONE thing in a copy of the code and must turn its measure
# red with the message evals.yaml pins, said by the failed assertion itself (do-dung.mjs). The repository is never changed.
# Usage: bash _acceptance/cot-gia-hieu-phay-nghin/rang/pha-thu.sh [nhanh|E1|E2|E4|E5]
#   nhanh (default): all of E1, E2 and E5, no database · E4: with E4b, after make db-up DB_LANE=a DB_PORT=5583
# chay.sh runs each group after the green side of its eval. E1 takes E1b to E1e and E3 along (E3 itself is `make check`,
# and its red case stands in the same test file), E2 takes E2b.
set -uo pipefail
cd "$(dirname "$0")/../../.."
RECORD=_acceptance/cot-gia-hieu-phay-nghin
export NO_COLOR=1 DATABASE_URL= ANTHROPIC_API_KEY= DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}"
# Every copy stands inside one folder, so that a run cut short leaves none behind.
TOP=$(mktemp -d)
trap 'rm -r "$TOP"' EXIT
trap 'exit 130' INT TERM HUP
COPY=$TOP/whole
mkdir "$COPY"
git ls-files -z --cached --others --exclude-standard -- src tests ontology design tools db "$RECORD" \
  package.json tsconfig.json 'vitest*' 'next*' |
  while IFS= read -r -d '' f; do [ -f "$f" ] && printf '%s\0' "$f"; done |
  rsync -a -0 --files-from=- ./ "$COPY/"
ln -s "$(cd node_modules && pwd -P)" "$COPY/node_modules"

READ=src/modules/imports/cell-readers.ts
VALUE=src/modules/imports/cell-value.ts
FACT=src/modules/imports/column-facts.ts
PAST=src/modules/imports/price-past.ts
TABLE=src/modules/imports/table.ts
CONTEXT=src/modules/imports/file-context.ts
HTTP=src/modules/imports/imports-http.ts
STORE=src/modules/imports/store.ts
WIZARD=src/modules/imports/ui/import-wizard.tsx
PICK=src/modules/imports/ui/file-context.tsx
COPYTEXT=src/modules/imports/ui/copy.ts
GROUP=${1:-nhanh}
case "$GROUP" in
  nhanh) ONLY='^E[1235]' ;;
  E1) ONLY='^E[13]' ;;
  E2 | E4 | E5) ONLY="^$GROUP" ;;
  *) echo "unknown group: $GROUP" >&2; exit 2 ;;
esac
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

# One break in a copy of its own; prints one line, and exits 1 when the measure did not see it for the reason it was made.
one() {
  local name=$1 file=$2 mine="$TOP/$n" out rc why
  cp -R "$COPY" "$mine"
  if ! python3 -c "$BREAK" "$mine/$file" "$3" "$4"; then
    echo "HONG · $name: the text to break is not there exactly once"
    rm -r "$mine"
    return 1
  fi
  out=$(cd "$mine" && bash -c "$6" 2>&1)
  rc=$?
  rm -r "$mine"
  if why=$(printf '%s\n' "$out" | node "$RECORD/rang/do-dung.mjs" "$5") && [ "$rc" -ne 0 ]; then
    echo "DO DUNG · $name · «$5»"
    return 0
  fi
  echo "HONG · $name: exit $rc, $why"
  printf '%s\n' "$out" | tail -5
  return 1
}

# The breaks do not touch each other, so a few run at once; the database takes one at a time.
AT_ONCE=${PHA_ONCE:-4}
[ "$GROUP" = E4 ] && AT_ONCE=1
started=""
collect() {
  local job
  for job in $started; do wait "$job" || bad=$((bad + 1)); done
  started=""
}

# red <name> <file> <text to find, exactly once> <text to put there> <pinned message> <command run in the copy>
red() {
  [[ "$1" =~ $ONLY ]] || return 0
  n=$((n + 1))
  one "$@" &
  started="$started $!"
  [ $((n % AT_ONCE)) -ne 0 ] || collect
}

vt() { echo "npx vitest run $* --coverage.enabled=false --maxWorkers=1"; }
U=$(vt tests/cot-gia-hieu-phay-nghin.test.ts)
# The cases of a part of a đồng, alone.
PART="$U -t 'whole đồng, as the database keeps it'"
C=$(vt tests/cot-gia-hieu-phay-nghin-canh-gia-chao.test.ts)
A=$(vt tests/cot-gia-hieu-phay-nghin-doi-y.test.ts)
W=$(vt tests/cot-gia-hieu-phay-nghin-quet.test.ts)
V=$(vt tests/cot-gia-hieu-phay-nghin-man.test.tsx)
# The table of the answers prints one line for each cell that reads wrongly, thousands for one break: only the case that
# says the pinned message runs. A name that fits no case ends green, which is no red.
NAMED="$A -t 'the person names Million'"
EMPTY="$A -t 'the person leaves it empty'"
SILENT="$A -t 'the person says nothing'"
GUESSED="$A -t 'the numbers of a file under a plain header'"
CLOSING="$A -t 'a closing price beside it'"
D="npx vitest run -c vitest.db.config.ts tests/db/cot-gia-hieu-phay-nghin.db.test.ts"
# The signed case of nap-tep-boi-canh-va-bo-sung whose answer AC-10 changed.
B="npx vitest run -c vitest.db.config.ts tests/db/nap-tep-boi-canh.db.test.ts -t 'a unit of past imports gives way'"

green() {
  if ! (cd "$COPY" && bash -c "$1") >"$COPY/.xanh" 2>&1; then
    echo "HONG · the copy is not green before any break: $1"
    tail -5 "$COPY/.xanh"
    exit 1
  fi
}

if [ "$GROUP" = E4 ]; then
  green "$D"
  green "$B"
  echo "ban sao xanh truoc khi pha"
  red "E4 · a batch loses the doubt pinned on its column" "$STORE" \
    'const columns = factsAt(run.columns, input.rowOffset, input.rows.length);' \
    'const columns = factsAt(run.columns, input.rowOffset, input.rows.length).map((x) => ({ ...x, facts: { ...x.facts, priceDoubt: undefined } })) as never as typeof run.columns;' \
    'a later batch read another price' "$D"
  red "E4 · the door does not know the earlier unit" "$HTTP" \
    'priceBefore: z.enum(["Billion", "Million", "Dong", "MillionPerSqm"]).optional(),' '' \
    'the import refused its own context' "$D"
  red "E4b · the guessed unit stored" "$PAST" \
    '(price?.source === "column" ? undefined : price?.priceBefore) ?? price?.priceUnit;' 'price?.priceUnit;' \
    'the remembered unit was replaced by a guess' "$D"
  red "E4b · the guessed unit stored, in the signed case" "$PAST" \
    '(price?.source === "column" ? undefined : price?.priceBefore) ?? price?.priceUnit;' 'price?.priceUnit;' \
    'a guessed unit replaced the remembered one' "$B"
else
  case "$GROUP" in
    E1) of=("$U" "$C" "$A") ;;
    E2) of=("$A" "$W") ;;
    E5) of=("$V") ;;
    *) of=("$U" "$C" "$A" "$W" "$V") ;;
  esac
  for t in "${of[@]}"; do green "$t"; done
  echo "ban sao xanh truoc khi pha"
  red "E1 · numbers in full counted by the reader of other columns" "$CONTEXT" \
    'inFull(t) ?? readNumber(t);' 'readNumber(t);' 'two spellings read apart: ' "$U"
  red "E1 · a number past the ceiling seen in two spellings only" "$CONTEXT" \
    '(bareInFull(t) ?? longNumber(t))' 'bareInFull(t)' 'two spellings read apart: ' "$U"
  red "E1b · the remembered unit dropped when the column reads as đồng" "$PAST" ': file?.before;' ': undefined;' \
    'a price against the remembered unit written: ' "$U"
  red "E1b · a closing price not held against asking prices that say their unit" "$READ" \
    'price <= upTo && isFarPrice(price, middle)' 'price <= upTo && false' \
    'a closing price far from the asking prices written' "$C"
  red "E1b · every such closing price asked" "$READ" 'price <= upTo && isFarPrice(price, middle)' 'price <= upTo' \
    'a closing price near the asking prices asked' "$C"
  red "E1c · no limit to a price per square metre" "$READ" 'return full <= PER_SQM_TO ? asked' \
    'return full <= Infinity ? asked' 'a whole price asked as a price per square metre: ' "$U"
  red "E1c · a whole price written with a part of a đồng" "$READ" 'return full === null ? null : Math.round(full);' \
    'return full;' 'a price with a part of a đồng is written: ' "$U"
  red "E1 · a part of a đồng compared with the limits" "$READ" 'return full === null ? null : Math.round(full);' \
    'return full;' 'a part of a đồng is compared before it is rounded: ' "$PART"
  red "E1 · a number with two readings read as one" "$READ" 'if (doubt.past && hasTwoReadings(' 'if (doubt.past && !raw && hasTwoReadings(' \
    'a number with two readings is not asked for how it is typed: ' "$PART"
  red "E1 · one with a single digit of a đồng asked for the remembered unit" "$READ" 'MARKED_WITH_PART.test(raw.trim()) ||' '' \
    'a number with two readings is not asked for how it is typed: ' "$PART"
  red "E1 · one past the limit in one reading written" "$READ" '(isTwoWay(raw) && (wholeInFull(raw) ?? 0) > upTo)' 'false' \
    '465.000,500 is written in one of its two readings' "$PART"
  red "E1 · one beside asking prices that say their unit written" "$READ" 'if (hasTwoReadings(raw, upTo)) return true;' '' \
    'a number with two readings is not asked for how it is typed: ' "$PART"
  red "E1 · the same asked for being far" "$VALUE" 'if (priceBeside && hasTwoReadings(raw, priceBeside.upTo)) return ask("price-unread");' '' \
    'a number with two readings is not asked for how it is typed: ' "$PART"
  red "E1 · such a number stands in the middle asking price" "$PAST" '.filter((raw) => !hasTwoReadings(raw, doubtedTo(false)))' '' \
    'a price held against a number nobody could read' "$PART"
  red "E1 · a remembered đồng asks as the other units do" "$PAST" 'before === "Dong" ? doubt : { ...doubt' \
    'before === undefined ? doubt : { ...doubt' 'a cell outside the promise changed: ' "$PART"
  red "E1d · a small closing price not held against the asking prices" "$READ" \
    'prices.find((price) => !isFarPrice(price.value, middle)) ?? asked' 'prices[0] ?? asked' \
    'a small closing price written far from the asking prices: ' "$U"
  red "E1d · a small closing price written outside 1 to 100 billion" "$READ" \
    'readPriceIn(raw, unit, true) ?? []' 'readPriceIn(raw, unit, false) ?? []' \
    'a small closing price written outside 1 to 100 billion: ' "$U"
  red "E1d · every small closing price asked" "$READ" 'if (middle === null) return asked;' 'return asked;' \
    'a right closing price asked: ' "$U"
  red "E1e · the guessed unit left for the next import" "$PAST" \
    '(price?.source === "column" ? undefined : price?.priceBefore) ?? price?.priceUnit;' 'price?.priceUnit;' \
    'is forgotten after a file' "$U"
  red "E1e · the header not heard" "$PAST" '(price?.source === "column" ? undefined : price?.priceBefore)' \
    'price?.priceBefore' 'the header was not heard' "$U"
  red "E1e · the unit taken back takes the remembered one along" "$CONTEXT" 'if (before) return {' \
    'if (before && l.id === "") return {' 'the remembered unit fell silent' "$U"
  red "E1e · the unit of one project kept for another" "$CONTEXT" ': withoutPast(l.contexts);' \
    ': l.contexts;' 'the unit of one project asks about the file of another' "$U"
  red "E1e · the unit kept when only the project changes" "$CONTEXT" ': withoutPast(l.contexts);' ': l.contexts;' \
    'the unit of one project asks about the file of another: ' "$SILENT"
  red "E1e · the unit of a project nobody confirmed" "$CONTEXT" '? withoutPast(l.contexts) : l.contexts' \
    '? l.contexts : l.contexts' 'the unit of a project nobody confirmed still speaks' "$SILENT"
  red "E2b · the header brings back the unit taken back" "$CONTEXT" 'isRememberedUnder(column.header) && priceOfColumn(' \
    'priceOfColumn(' 'the unit a person took back is read again: ' "$EMPTY"
  red "E2b · the numbers of the file win over the unit a person names" "$CONTEXT" \
    'if (!c.priceBefore) return [c];' 'if (!c.priceBefore) return priceOfColumn(column, rows, undefined)?.contexts ?? [c];' \
    'is not remembered: ' "$NAMED"
  red "E2b · an answer that names a unit taken for an empty one" "$CONTEXT" \
    'field === "priceUnit" && value === null && l.contexts[0]?.priceBefore;' \
    'field === "priceUnit" && l.contexts[0]?.priceBefore;' 'is not obeyed: ' "$NAMED"
  red "E2b · a closing price read in the unit taken back" "$PAST" '&& !file?.isTakenBack ?' '?' \
    'an empty answer writes a closing price: «Giá chốt»' "$CLOSING"
  red "E2b · the same under a closing header that says that unit" "$PAST" 'return file.isTakenBack ? undefined : {' 'return {' \
    'an empty answer writes a closing price: «Giá chốt (triệu)»' "$CLOSING"
  red "E2b · every closing price asked once the unit is taken back" "$PAST" \
    '  if (!isBesideFull || before === "Billion") return own;' \
    '  if (isBesideFull && file?.isTakenBack) return { bare: "all" }; if (!isBesideFull || before === "Billion") return own;' \
    'an empty answer asks about a sure closing price: ' "$CLOSING"
  red "E1e · the unit read off the numbers stands on the rows" "$TABLE" \
    'const left = context.priceUnit && leftUnit ? { ...context, priceUnit: leftUnit } : context;' 'const left = context;' \
    'a guess replaced the remembered unit: ' "$GUESSED"
  red "E1e · the door knows two of the three remembered units" "$HTTP" \
    'priceBefore: z.enum(["Billion", "Million", "Dong", "MillionPerSqm"])' 'priceBefore: z.enum(["Billion", "Million", "Dong"])' \
    'the import refused its own context: MillionPerSqm' "$U"
  red "E2 · far from both middles no longer asked" "$VALUE" \
    'priceFarBoth?.some((pair) => pair.every((middle) => isFarPrice(value, middle)))' 'false' \
    'a price far from the asking prices is now written: ' "$W"
  red "E2b · the old reading not kept under a header that settles" "$PAST" 'if (!isByCommas || !isSettledByHeader) return withMiddle;' \
    'return withMiddle;' 'a column that says its unit changed: ' "$W"
  red "E2b · any header remembers a unit" "$PAST" 'if (!isRememberedUnder(header)) return undefined;' '' \
    'a column outside the promise changed: ' "$W"
  red "E2b · the remembered unit wins over the doubt of the header" "$PAST" 'if (!isRememberedUnder(header)) return undefined;' '' \
    'a header in doubt is now written: ' "$W"
  red "E1 · small closing prices no longer count beside asking prices with two readings" "$FACT" \
    '(isLeftShort || isMixed) && !file?.isTakenBack' 'false as boolean' \
    'a closing price far from the asking prices written' "$C"
  red "E1 · they count though the person took the unit back" "$FACT" \
    '(isLeftShort || isMixed) && !file?.isTakenBack' 'isLeftShort || isMixed' \
    'an empty answer asks about a sure closing price' "$CLOSING"
  red "E1 · an asking column compared only by the prices left in it" "$FACT" \
    '(isBesideFull || isAskingInFull);' 'isBesideFull;' 'an asking price far from the others written' "$C"
  red "E1 · closing prices compared only while five are left" "$FACT" \
    '(isBesideFull || isAskingInFull);' 'isAskingInFull;' \
    'a closing price far from the asking prices written: 4.650,000 500000000' "$C"
  red "E1 · a closing price typed with both marks not looked for" "$PAST" \
    '...(closing ? cellsOf(closing, rows, isError) : [])' '' \
    'a closing price far from the asking prices written: FIVE' "$C"
  red "E1 · every file compared the new way" "$PAST" 'prices.some(isMaybeThousandth) ?' 'prices.length > 0 ?' \
    'a file typed with one mark reads another way' "$C"
  red "E2 · «4.650,000» compared another way than «4.650.000»" "$READ" \
    'return full !== null && full >= MILLION && full <= DOUBTED_TO;' 'return full !== null && full < MILLION;' \
    'two spellings read apart: ' "$W"
  red "E1 · a few prices of homes among rents taken for the middle" "$PAST" \
    'past.length * 2 >= typed.length ? past : []' 'past' 'a far rent written: ' "$C"
  red "E1 · rents left out of the count as thousandths of a price" "$PAST" \
    '.filter((value) => value >= FULL_PRICE);' '.filter(isPastThousands);' 'a rent written as a price: ' "$C"
  red "E1 · a number in full read by the remembered unit" "$FACT" \
    'const full = wholeInFull(c);' 'const full = null as number | null;' 'a far price read apart: ' "$C"
  red "E1 · a number typed with both marks left out of the comparison" "$FACT" \
    'const full = wholeInFull(c);' 'const full = c.includes(".") && c.includes(",") ? null : wholeInFull(c);' \
    'a price of 60 billion written: ' "$C"
  red "E1 · numbers typed with both marks counted against the middle" "$PAST" \
    '.filter((raw) => !isTwoWay(raw))' '' 'a small closing price asked: mostly both marks' "$C"
  red "E1 · the middle lost beside as many numbers in doubt" "$PAST" \
    'past.length * 2 >= typed.length' 'past.length * 2 > typed.length' 'a small closing price asked: 4.650.000' "$C"
  red "E2 · the remembered unit reads the column again" "$FACT" 'const said = unitFor(column, file);' \
    'const said = unitFor(column, file?.before ? { unit: file.before, guessed: "from-past" } : file);' \
    'an asked cell is now written: 46500' "$W"
  red "E3 · a comma between thousands read in every number column" "$READ" \
    'if (ONE_GROUP.test(t)) return { kind: "two-ways", decimal: Number(t) };' \
    'if (/^\d{1,3}(?:,\d{3})+$/.test(t)) return { kind: "value", value: Number(t.replaceAll(",", "")) }; if (ONE_GROUP.test(t)) return { kind: "two-ways", decimal: Number(t) };' \
    'a number column changed: ' "$U"
  red "E5 · a line beside asking prices in billions" "$FACT" 'before !== undefined && !asksInBillions(file) ?' \
    'before !== undefined ?' 'the line advises a unit the asking prices do not use' "$V"
  red "E5 · choosing the word already shown is no choice" "$PICK" '        onAnswer(v === COLUMN ? null' \
    '        if (v !== (value ?? NONE)) onAnswer(v === COLUMN ? null' 'the choice for the file did not settle the cells' "$V"
  red "E5 · the line for any column" "$COPYTEXT" 'Nếu cột này là giá cả căn, ghi đủ số đồng, quay lại' \
    'Nếu cột này ghi đủ số đồng, quay lại' 'the line sends a price per square metre to dong' "$V"
  red "E5 · rows left out counted" "$WIZARD" 'marked.rows[r]?.fate !== "create"' 'marked.rows[r] === undefined' \
    'a row left out is counted' "$V"
  red "E5 · small numbers counted" "$PAST" '(wholeInFull(raw) ?? 0) >= FULL_PRICE ? past : null' 'past' \
    'a cell that is no number in full is counted' "$V"
  red "E5 · a cell asked for being far counted" "$PAST" 'if (!isAsked || !past)' 'if (cell.mark !== "ask" || !past)' \
    'a cell the remembered unit does not ask about is counted' "$V"
  red "E5 · a closing price far from the asking prices written" "$READ" \
    'price <= upTo && isFarPrice(price, middle)' 'price <= upTo && false' \
    'a closing price far from the asking prices is not asked' "$V"
  red "E5 · a number with two readings counted" "$PAST" \
    'if (hasTwoReadings(raw, doubtedTo(past === "MillionPerSqm"))) return null;' '' \
    'a cell the remembered unit does not ask about is counted' "$V"
fi

collect
if [ "$n" -eq 0 ] || [ "$bad" -gt 0 ]; then
  echo "HONG · $bad of $n red directions"
  exit 1
fi
echo "PASS · $n red directions"
