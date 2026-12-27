#!/usr/bin/env bash
# The red directions of gia-chua-ro-don-vi: each one breaks ONE thing in a copy of the code and must turn its measure red
# with the message evals.yaml pins, said by the failed assertion itself (do-dung.mjs). The repository is never changed.
# Usage: bash _acceptance/gia-chua-ro-don-vi/rang/pha-thu.sh [nhanh|E1|E2|E3|E4|E5]
#   nhanh (default): E1 to E4, no database · E5: after make db-up DB_LANE=chuaro DB_PORT=5588
# chay.sh runs each group after the green side of its eval. E1 takes E1b along, E3 takes E3b to E3f.
set -uo pipefail
cd "$(dirname "$0")/../../.."
RECORD=_acceptance/gia-chua-ro-don-vi
export NO_COLOR=1 DATABASE_URL= ANTHROPIC_API_KEY= DB_LANE="${DB_LANE:-chuaro}" DB_PORT="${DB_PORT:-5588}"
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

RULES=src/modules/listings/edit-rules.ts
RECORD_EDIT=src/modules/listings/ui/listing-record-edit.tsx
PRICE_ASK=src/modules/listings/ui/record-price-ask.tsx
CALC=src/modules/listings/ui/record-parts/call-calc.tsx
CALL=src/modules/listings/ui/record-parts/call-mode-rules.ts
MODE=src/modules/listings/ui/record-parts/call-mode.tsx
SUMMARY=src/modules/listings/ui/record-parts/draft-summary.ts
BOX=src/modules/imports/ui/value-questions.tsx
READ=src/modules/imports/cell-readers.ts
VALUE=src/modules/imports/cell-value.ts
FACT=src/modules/imports/column-facts.ts
ASK=src/modules/imports/price-question.ts
CONTEXT=src/modules/imports/file-context.ts
RESULT=src/modules/listings/ui/record-parts/call-result.tsx
OFFER=src/modules/listings/ui/record-parts/draft-offer.tsx
SUBMIT=src/modules/listings/ui/record-parts/draft-submit.ts
STORE=src/modules/imports/store.ts
PASTE=src/modules/listings/ui/listing-paste.ts
GROUP=${1:-nhanh}
case "$GROUP" in
  nhanh) ONLY='^E[1234]' ;;
  E1 | E2 | E3 | E4 | E5) ONLY="^$GROUP" ;;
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

# One break in a copy of its own; prints one line for each message asked for, one a line, and exits 1 when the measure did
# not say one of them for the reason the break was made.
one() {
  local name=$1 file=$2 mine="$TOP/$n" out rc why want wrong=0
  cp -R "$COPY" "$mine"
  if ! python3 -c "$BREAK" "$mine/$file" "$3" "$4"; then
    echo "HONG · $name: the text to break is not there exactly once"
    rm -r "$mine"
    return 1
  fi
  out=$(cd "$mine" && bash -c "$6" 2>&1)
  rc=$?
  rm -r "$mine"
  while IFS= read -r want; do
    if why=$(printf '%s\n' "$out" | node "$RECORD/rang/do-dung.mjs" "$want") && [ "$rc" -ne 0 ]; then
      echo "DO DUNG · $name · «$want»"
    else
      echo "HONG · $name: exit $rc, $why"
      wrong=1
    fi
  done <<<"$5"
  [ "$wrong" -eq 0 ] || printf '%s\n' "$out" | tail -5
  return "$wrong"
}

# The breaks do not touch each other, so a few run at once; the database takes one at a time.
AT_ONCE=${PHA_ONCE:-4}
[ "$GROUP" = E5 ] && AT_ONCE=1
started=""
collect() {
  local job
  for job in $started; do wait "$job" || bad=$((bad + 1)); done
  started=""
}

# red <name> <file> <text to find, exactly once> <text to put there> <pinned messages, one a line> <command run in the copy>
red() {
  [[ "$1" =~ $ONLY ]] || return 0
  n=$((n + 1))
  one "$@" &
  started="$started $!"
  [ $((n % AT_ONCE)) -ne 0 ] || collect
}

vt() { echo "npx vitest run $1 --coverage.enabled=false --maxWorkers=1${2:+ -t '$2'}"; }
UNIT=tests/gia-chua-ro-don-vi.test.ts
SCREEN=tests/gia-chua-ro-don-vi-man.test.tsx
STATES=$(vt tests/gia-chua-ro-don-vi-cau-chung.test.ts)
GRID=$(vt tests/gia-chua-ro-don-vi-quet-cau.test.ts)
TYPED=$(vt "$UNIT" '\(AC-1, AC-2\)')
PLACES=$(vt "$SCREEN" 'a price with two readings')
NET=$(vt "$SCREEN" 'the net to seller|the other price boxes')
LOWERED=$(vt "$SCREEN" 'a call that says PriceLowered')
DRAFTED=$(vt "$SCREEN" 'draft of a unit')
SCAN=$(vt "$SCREEN" 'every caller')
ASKS=$(vt "$SCREEN" '\(AC-3\)')
COLUMNS_=$(vt "$UNIT" '\(AC-[4-8]')
SHARED=$(vt "$UNIT" '\(AC-10\)')
WIZARD=$(vt "$SCREEN" '\(AC-10\)')
SWEEP=$(vt tests/gia-chua-ro-don-vi-quet.test.ts)
D="npx vitest run -c vitest.db.config.ts tests/db/gia-chua-ro-don-vi.db.test.ts"

green() {
  if ! (cd "$COPY" && bash -c "$1") >"$COPY/.xanh" 2>&1; then
    echo "HONG · the copy is not green before any break: $1"
    tail -5 "$COPY/.xanh"
    exit 1
  fi
}
case "$GROUP" in
  E1) of=("$TYPED" "$PLACES" "$NET" "$SCAN") ;;
  E2) of=("$ASKS") ;;
  E3) of=("$COLUMNS_" "$SHARED" "$WIZARD" "$STATES" "$GRID") ;;
  E4) of=("$SWEEP") ;;
  E5) of=("$D") ;;
  *) of=("$TYPED" "$PLACES" "$NET" "$SCAN" "$ASKS" "$COLUMNS_" "$SHARED" "$WIZARD" "$STATES" "$GRID" "$SWEEP") ;;
esac
for t in "${of[@]}"; do green "$t"; done
echo "ban sao xanh truoc khi pha"

MIXED_ASKS='return hasMixedMarks(raw) ? ask("price-unread") : out;'
SAVED='a price with two readings was saved from: '

red "E1 · both marks read as one again" "$RULES" 'else if (!hasMixedMarks(text)) {' 'else {' \
  "${SAVED}grid cell
${SAVED}paste from Excel
${SAVED}unit record
${SAVED}phone sheet
${SAVED}call sheet, new price
${SAVED}call sheet, close price
${SAVED}call mode, new price
${SAVED}call mode, price in the calculator
${SAVED}call mode, close price
${SAVED}call mode, floor price
${SAVED}call mode, net to seller
${SAVED}draft of a unit
${SAVED}status dialog, close price" "$PLACES"
red "E1 · the paste step names another trouble" "$PASTE" 'why: field === PRICE ? say.price : say.status(row.transaction)' \
  'why: say.status(row.transaction)' 'nothing says the price is not understood: paste from Excel' "$PLACES"
LOST='a price typed by hand was lost'
BACK='return { calc, typed: before === undefined ? typed : before };'
red "E1 · the price of the earlier keys stays" "$CALC" "$BACK" 'return { calc, typed };' \
  'a price of earlier keys was sent' "$NET"
red "E1 · the net wipes a price typed by hand" "$CALC" "$BACK" 'return { calc, typed: "" };' "$LOST" "$NET"
red "E1 · the second key of the net forgets the price typed" "$CALC" \
  'before: next.before === undefined ? typed : next.before' 'before: typed' "$LOST" "$NET"
red "E1 · an older price comes back over the one typed" "$CALC" '  from: "gross",
});' '  from: "gross",
  before: _before,
});' "$LOST" "$NET"
red "E1 · a price typed is said to come from the net" "$CALC" \
  '{rated && calc.from === "net" && typedNet.ok && grossValue' '{calc.from === "net" && typedNet.ok && grossValue' \
  'a price the net did not give was said to be rounded from it' "$NET"
red "E1 · the key of the condition forgets the price typed" "$MODE" 'follow(next, draft.price, ready ?? [])' \
  'follow({ ...next, before: undefined }, draft.price, ready ?? [])' "$LOST" "$NET"
red "E1 · a call goes out while the net is not read" "$CALL" \
  'if (net !== undefined && !readPrice(net.text).ok) return { ok: false, problem: "net" };' '' \
  'a call was sent without the price typed' "$NET"
red "E1 · a call goes out while the rate gives no price" "$CALL" \
  'if (net !== undefined && !net.rated) return { ok: false, problem: "broker" };' '' \
  'a call was sent without the price typed' "$NET"
red "E1 · one more caller in a file already listed" "$RECORD_EDIT" 'const read = readPrice(draft.listPrice);' \
  'const read = readPrice(draft.listPrice); void readPrice(draft.livingArea);' \
  'a caller of the price reader is not listed' "$SCAN"
red "E1 · one more box in a file already listed, under a name already listed" "$RESULT" \
  'function PriceRead({' 'export function AnotherBox({ text }: { text: string }) {
  return <p>{String(readPrice(text).ok)}</p>;
}
function PriceRead({' 'a listed caller reads the words another time' "$SCAN"
red "E1 · a price typed in the box of the result leaves the net in charge" "$MODE" \
  'setCalc((c) => (c ? grossTyped(c) : c));' '' "$LOST" "$NET"
red "E1 · one more price read through the summary of the draft" "$SUMMARY" 'price: priceOf(draft.price),' \
  'price: priceOf(draft.price) ?? priceOf(draft.note),' 'a caller of the price reader is not listed' "$SCAN"
red "E1 · one more function that reads a price for others" "$SUMMARY" 'export function priceOf(' \
  'export const priceAgain = (typed: string) => readPrice(typed).ok;
export function priceOf(' 'a function that reads a price for others is not listed' "$SCAN"
red "E1 · one more floor read through its own reader" "$CALL" \
  'const floor = readFloor(draft.floor);' 'const floor = readFloor(draft.floor); void readFloor(draft.note);' \
  'a caller of the price reader is not listed' "$SCAN"
red "E1 · a lowered price waits for another reason than the net" "$CALL" \
  'if (net !== undefined && !readPrice(net.text).ok) return { ok: false, problem: "net" };' '' \
  'the call waited for another reason: PriceLowered' "$LOWERED"
red "E1 · the draft hides why its price is refused" "$OFFER" '        error={error}
      >
        <Input
          id={DRAFT_PRICE_ID}' '      >
        <Input
          id={DRAFT_PRICE_ID}' 'nothing says the price is not understood: draft of a unit' "$DRAFTED"
red "E1 · the draft drops the words of a price it cannot read" "$SUBMIT" \
  '      submitError: null,
    }));
    return;
  }
  if (keeper.keeper)' '      submitError: null,
      price: "",
    }));
    return;
  }
  if (keeper.keeper)' 'the words typed were lost: draft of a unit' "$DRAFTED"
red "E1b · dots alone mark thousands" "$RULES" \
  'if (thousands && /^\d{1,3}([.,]\d{3})+$/.test(text)) return Number(text.replace(/[.,]/g, ""));' \
  'if (thousands && /^\d{1,3}([.]\d{3})+$/.test(text)) return Number(text.replace(/[.,]/g, ""));' \
  'a price with one reading changed: 4,650,000,000' "$TYPED"

red "E1b · a bare small number is a price" "$RULES" 'if (plain !== null && plain >= MILLION) value = plain;' \
  'if (plain !== null) value = plain;' 'words that were no price became one: 12' "$TYPED"

red "E2 · no question before a big change" "$RECORD_EDIT" 'if (!confirmed && from !== undefined' \
  'if (confirmed && from !== undefined' 'the record saved a big change without asking' "$ASKS"
red "E2 · «Thôi» of the question empties the draft" "$RECORD_EDIT" 'focusNext.current = "listPrice";
                }}' 'focusNext.current = "listPrice"; setDraft(start);
                }}' 'a typed field was lost' "$ASKS"
red "E2 · a double press on «Lưu» answers the question" "$PRICE_ASK" '{...own.guard}' '' \
  'the second press of «Lưu» changed the price' "$ASKS"
red "E2 · asked at the threshold itself" "$RULES" '/ previous > PRICE_SWING_ASK;' '/ previous >= PRICE_SWING_ASK;' \
  'asked at exactly 20 percent' "$ASKS"
red "E2 · the question outlives the price it was asked from" "$RECORD_EDIT" '    setUnder(null);
    // Asked about a move from a price that was only on its way: what is kept may be another one.
    setAsking(null);' '    setUnder(null);' 'the question kept a price that was not saved' "$ASKS"

red "E3 · the shared reader alone is mended" "$VALUE" "$MIXED_ASKS" 'return out;' 'a mixed cell was written' "$COLUMNS_"
red "E3 · such a cell is written once a person picked a unit over another" "$VALUE" "$MIXED_ASKS" \
  'return hasMixedMarks(raw) && (!ctx.facts?.priceAs || ctx.facts.priceGuessed) ? ask("price-unread") : out;' \
  'a mixed cell was written under a unit picked over another' "$COLUMNS_"
red "E3 · the earlier unit stands over the one picked" "$CONTEXT" \
  'const reach: ImportContext[] =' 'const past = value === null ? undefined : l.contexts[0]?.priceBefore;
  if (field === "priceUnit" && past) return { ...l, ...said, contexts: [onlyBefore(past)], mark: "keep" };
  const reach: ImportContext[] =' \
  'the unit picked never reached the file' "$COLUMNS_"
red "E3 · such a cell leaves the comparison" "$READ" \
  'readTypedPrice(hasMixedMarks(raw) ? raw.replace(/[.,]/g, "") : raw);' 'readTypedPrice(raw);' \
  'another cell changed' "$COLUMNS_"
red "E3b · one comma group says billions" "$READ" 'const isOpen = isUnitOpen && countsInCommaGroups(cells);' \
  'const isOpen = false && isUnitOpen;' 'a comma price was written by a guess' "$COLUMNS_"
red "E3b · a cell with both marks says the comma is a decimal mark" "$READ" 'if (hasMixedMarks(raw)) return false;' '' \
  'a cell with both marks let the commas say billions' "$COLUMNS_"
red "E3b · asking about the comma lets the others go" "$FACT" \
  '!inBillions && isUnitOpen && isByOwnNumbers && countsInBillions(cells, false);' 'false as boolean;' \
  'an asked cell is now written' "$COLUMNS_"
red "E3b · a remembered đồng reads the prices beside a column of commas" "$FACT" \
  'return countsByCommasAlone(cells)' 'return (false as boolean)' \
  'the đồng of an earlier file read the closing prices' "$COLUMNS_"
red "E3c · the commas of closing prices stand over a remembered đồng" "$FACT" \
  'const isByOwnNumbers = said === undefined || isAskingPrice(column);' 'const isByOwnNumbers = true;' \
  'a price in full was asked though đồng is remembered' "$COLUMNS_"
red "E3b · the earlier unit seen only where a header lets it speak" "$FACT" \
  'leavesSmallOpen(remembered);' '(said === undefined || said.unit === "Dong");' \
  'the earlier unit was forgotten' "$COLUMNS_"
red "E3c · a lone price in full written" "$FACT" \
  'const isFirst = isPlain && !isSaid && remembered === undefined;' 'const isFirst = false;' \
  '4650000 was written by a guess' "$COLUMNS_"
red "E3c · half of the cells is enough" "$FACT" '    2 >
  cells.length;' '    2 >=
  cells.length;' 'asked at exactly half' "$COLUMNS_"
red "E3b · the door drops the earlier unit" src/modules/imports/imports-http.ts \
  'priceBefore: z.enum(["Billion", "Million", "Dong", "MillionPerSqm"]).optional(),' '' \
  'the import refused its own context' "$COLUMNS_"
red "E3c · the earlier unit lost when the column is read again" src/modules/imports/file-context.ts \
  'return past ? [onlyBefore(past)] : [];' 'return [];' 'the earlier unit was lost on the road' "$COLUMNS_"
red "E3c · the earlier unit speaks for a unit left empty" "$CONTEXT" \
  'const reach: ImportContext[] =' 'const past = value === null ? l.contexts[0]?.priceBefore : undefined;
  if (field === "priceUnit" && past) return { ...l, ...said, contexts: [onlyBefore(past)], mark: "keep" };
  const reach: ImportContext[] =' 'a unit left empty still spoke
a price was read against the contract' "$COLUMNS_"
red "E3c · the earlier unit follows the file to another project" src/modules/imports/file-context.ts \
  'return { ...l, contexts: withoutBefore(l.contexts) };' 'return l;' \
  'the unit of one project spoke for the file of another' "$COLUMNS_"
red "E3d · the comma read as a decimal mark" "$READ" \
  'if (doubt.commaGroup && isCommaGroup(raw)) return { value: null, why: "price-unread" };' '' \
  'a price a thousand times too low was written' "$COLUMNS_"
red "E3e · asked under billions too" "$FACT" 'isPlain && isSaid && said.unit === "Million" && [' 'isPlain && isSaid && [' \
  'asked after the person said billions' "$COLUMNS_"
red "E3f · the answer reaches the first price alone" "$ASK" '    q.texts
      .filter((t) => !t.isOwn)' '    q.texts
      .slice(0, 1)
      .filter((t) => !t.isOwn)' 'a cell of the column still asks' "$WIZARD"
red "E3f · an answer goes to the other price column too" "$ASK" 'const key = valueKey(column, raw);' \
  'const key = valueKey(3 - column, raw);' \
  'an answer for one price column reached the other' "$SHARED"
red "E3f · a cell with both marks joins the group" "$READ" 'const SMALL = /^[1-9]\d{0,2}[.,]?\d{3}$/;' \
  'const SMALL = /^[1-9]\d{0,2}(?:[.,]?\d{3})+$/;' 'an answer reached a cell outside the group' "$SHARED"
red "E3f · a far price joins the group" "$ASK" 'all.filter((p) => p.isHeld || !isFarPrice(p.value, middle));' \
  'all.filter(() => middle > 0);' \
  'an answer reached a cell outside the group' "$SHARED"
red "E3f · the shared button covers an answer of its own" "$ASK" \
  '.filter((t) => !t.isOwn)
      .map' '.map' 'an answer for one price was lost' "$WIZARD"
red "E3f · the words of an answer alone tell whether it was taken" "$ASK" 'answer?.raw !== undefined && isTaken;' \
  'answer?.raw !== undefined && isTaken && readPrice(answer.value ?? "").ok;' 'an answer for one price was lost' "$WIZARD"
red "E3f · an answer in full doubted like a cell" "$VALUE" 'if (!doubt.byCells) return' 'if (doubt) return' \
  'an own answer was asked again' "$SHARED"
red "E3f · an answer in full doubted for the commas of the others" "$FACT" \
  'doubted?.bare === "to-100m" && isByCommas && !isCounted' 'doubted === undefined' \
  'an own answer was asked again' "$SHARED"
red "E3f · prices per square metre join the question" "$ASK" \
  ' && !namesPerSqm(header) && ' ' && !facts?.priceDoubt?.perSqm && ' \
  'a price per square metre was offered as the price of a home' "$SHARED"
red "E3f · the walk meets a column of prices per square metre" "$ASK" \
  ' && !namesPerSqm(header) && ' ' && !facts?.priceDoubt?.perSqm && ' \
  'a price per square metre or in dollars was asked about as the price of a home' "$STATES"
red "E3f · dollars join the question" "$ASK" ' && !namesOtherMoney(header);' ' && namesOtherMoney("") === false;' \
  'dollars were counted in đồng' "$SHARED"
red "E3f · an answer nobody can read keeps its price asked" "$ASK" 'answer?.raw !== undefined && isTaken;' \
  'answer?.raw !== undefined && (isTaken || answer.value !== null);' \
  'a cell of the column still asks' "$SHARED"
red "E3f · the answer kept for the next file" "$ASK" 'answerFor(t.raw, unit), remember: false }' \
  'answerFor(t.raw, unit), remember: true }' 'an answer was kept for the next file' "$WIZARD"

GROUP_MOVED="an answer for one price changed what the column's question is about"
NO_PLACE="a price of the column's answer has no question left"
red "E3f · an answered far price joins the question" "$ASK" \
  '(isTaken ? cell.asked : cell.why) !== "price-unread"' '(isTaken ? "price-unread" : cell.why) !== "price-unread"' \
  "$GROUP_MOVED" "$STATES"
red "E3f · a price that took the answer leaves the question for being far" "$ASK" \
  'p.isHeld || !isFarPrice(p.value, middle)' '!isFarPrice(p.value, middle)' "$NO_PLACE" "$STATES"
red "E3f · a price that took the answer and stands alone has no question" "$ASK" \
  ' && !near.some((p) => p.isHeld)' '' "$NO_PLACE" "$STATES"
red "E3f · the answer of the column settles a price per square metre" "$VALUE" \
  'isColumnAnswer(raw, read.choice) && written.why !== "price-unread"' \
  'isColumnAnswer(raw, read.choice) && written.why === "price-far"' \
  "the column's answer settled a price that asks something else" "$STATES"
red "E3f · the answer of the column settles a far price" "$VALUE" \
  'isColumnAnswer(raw, read.choice) && written.why !== "price-unread"' \
  'isColumnAnswer(raw, read.choice) && written.why === "price-per-sqm"' \
  "the column's answer settled a price that asks something else" "$STATES"
red "E3f · a press leaves the answers of an earlier one" "$ASK" '!(key.startsWith(ofColumn) &&' \
  '!(key.startsWith("none") &&' 'a price kept the unit of an earlier press' "$STATES"
red "E3f · the button on the screen leaves the answers of an earlier press" "$BOX" 'pressAll(choices.values, q, unit)' \
  '{ ...choices.values, ...pressAll({}, q, unit) }' 'a price kept the unit of an earlier press' "$WIZARD"
red "E3f · the grid meets an answered far price in the question" "$ASK" \
  '(isTaken ? cell.asked : cell.why) !== "price-unread"' '(isTaken ? "price-unread" : cell.why) !== "price-unread"' \
  "the column's question moved to other prices
a price is not what was last said of it" "$GRID"
red "E3f · the grid meets a price that leaves the question once it is answered" "$ASK" \
  '(isTaken ? cell.asked : cell.why) !== "price-unread"' 'cell.why !== "price-unread"' "$NO_PLACE" "$GRID"
red "E3f · both buttons say the same" "$ASK" '...Object.fromEntries(others), ...answerAll(q, unit)' \
  '...Object.fromEntries(others), ...answerAll(q, unit && "Million")' 'a price does not follow the other button' "$STATES"
red "E3f · the buttons stay when they change nothing" "$BOX" 'q.texts.every((t) => t.isOwn) ? null' \
  'q.texts.length === 0 ? null' 'a button of the question changes nothing' "$WIZARD"
red "E3f · a wrong press cannot be taken back on the screen" "$ASK" \
  '(isTaken ? cell.asked : cell.why) !== "price-unread"' '(isTaken ? "price-unread" : cell.why) !== "price-unread"' \
  'a wrong press can no longer be taken back' "$WIZARD"

red "E3 · the box of another question shows the column's answer" "$BOX" \
  'const isOfColumn = q.why !== "price-unread" && isColumnAnswer(q.raw, given);' 'const isOfColumn = false as boolean;' \
  'the box shows an answer the question does not take' "$WIZARD"
red "E3 · going through a box is an answer" "$BOX" 'if (typed !== shown) answer(typed || null);' 'answer(typed || null);' \
  "going through the boxes answered one:
an answer for one price was lost" "$WIZARD"
red "E3 · what is typed in the box is not taken" "$BOX" 'if (typed !== shown) answer(typed || null);' '' \
  'an answer typed in the empty box was lost' "$WIZARD"
red "E3 · no column is asked about" "$ASK" 'if (all.length === 0) return [];' 'if (all.length >= 0) return [];' \
  'the question was hardly asked' "$GRID"

red "E4 · a cell with both marks written" "$VALUE" "$MIXED_ASKS" 'return out;' 'AC-4 owes a question: ' "$SWEEP"
red "E4 · a column of commas written" "$READ" 'const isOpen = isUnitOpen && countsInCommaGroups(cells);' \
  'const isOpen = false && isUnitOpen;' 'AC-5 owes a question: ' "$SWEEP"
red "E4 · a comma group written under millions" "$READ" \
  'if (doubt.commaGroup && isCommaGroup(raw)) return { value: null, why: "price-unread" };' '' \
  'AC-7 owes a question: ' "$SWEEP"
red "E4 · a lone price in full written" "$FACT" \
  'const isFirst = isPlain && !isSaid && remembered === undefined;' 'const isFirst = false;' \
  'AC-6 owes a question: ' "$SWEEP"
red "E4 · any header takes the rule of a plain one" "$FACT" \
  'const isPlain = leavesUnitOpen(column.header);' 'const isPlain = true;' \
  'a cell outside the four groups changed: ' "$SWEEP"
red "E4 · asking about the comma lets the others go" "$FACT" \
  '!inBillions && isUnitOpen && isByOwnNumbers && countsInBillions(cells, false);' 'false as boolean;' \
  'a cell outside the four groups changed: ' "$SWEEP"

red "E5 · the import writes by the old reading" "$VALUE" "$MIXED_ASKS" 'return out;' \
  'a price nobody answered reached the inventory' "$D"
red "E5 · an answered column teaches its unit to the next file" "$STORE" \
  'const { priceUnit, propertySubType } = row.context!;' \
  'const { propertySubType } = row.context!; const priceUnit = "Million" as const;' \
  'the next file was not asked' "$D"
red "E5 · why a price had asked is written with the import" "$STORE" \
  '...(workAreas.length > 0 ? { workAreas } : {}),' \
  '...(workAreas.length > 0 ? { workAreas } : {}), cells: marked.cells,' 'why a price had asked was written down' "$D"
red "E5 · a unit left empty still writes the prices" "$CONTEXT" \
  'const reach: ImportContext[] =' 'const past = value === null ? l.contexts[0]?.priceBefore : undefined;
  if (field === "priceUnit" && past) return { ...l, ...said, contexts: [onlyBefore(past)], mark: "keep" };
  const reach: ImportContext[] =' 'a price was written under a unit left empty' "$D"

collect
if [ "$n" -eq 0 ] || [ "$bad" -gt 0 ]; then
  echo "HONG · $bad of $n red directions"
  exit 1
fi
echo "PASS · $n red directions"
