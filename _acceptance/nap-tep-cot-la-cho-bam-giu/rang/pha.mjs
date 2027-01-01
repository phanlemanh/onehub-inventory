#!/usr/bin/env node
// Break runs of nap-tep-cot-la-cho-bam-giu: `node pha.mjs don-vi | may-chu`, or `vua` to ask only whether each break still fits
// the code. Works on a copy of the tree in the system's temporary folder, removed at the end and when a signal stops the run. Exit 0 only when every break turned
// its check red with every pinned text, said by a failed assertion. Lane Postgres: DB_LANE, DB_PORT.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const I = "src/modules/imports";
const MARK = `${I}/mark.ts`;
const HELD = `${I}/held-columns.ts`;
const TABLE = `${I}/table.ts`;
const VALUES = `${I}/ui/value-questions.tsx`;
const GUESS = `${I}/guess.ts`;
const STORE = `${I}/store.ts`;
const TARGET = `${I}/target-schema.ts`;
const HTTP = `${I}/imports-http.ts`;
const LEARN = "src/modules/company-config/import-learn.ts";
const PUBLIC = "src/modules/sharing/public-unit.ts";
const WIZARD = `${I}/ui/import-wizard.tsx`;
const MAPPING = `${I}/ui/column-mapping.tsx`;
const BLOCK = `${I}/ui/held-columns-block.tsx`;
const WAITS = '    target: null,\n    mark: "block",\n    why: as.why,\n';

const unit = (file) => ["npx", "vitest", "run", "--coverage.enabled=false", `tests/${file}`];
const rules = unit("nap-tep-cot-la.test.ts");
const asMain = unit("nap-tep-cot-la-so-main.test.ts");
/** The kind of field each spelling of a cell makes, against what main answered before the row. */
const kinds = unit("nap-tep-cot-la-kieu-main.test.ts");
const samples = unit("nap-tep-cot-la-tep-mau.test.ts");
const texts = unit("nap-tep-cot-la-loi-luat.test.ts");
const screen = unit("nap-tep-cot-la-man.test.tsx");
/**
 * The cases of a Postgres file whose red a break pins, and no others: every case makes a company of its own, five seconds, and the
 * whole file for each of twenty breaks is over an hour. A pattern that fits no case leaves the run green, which is an error here.
 */
const cases = (file) => (pattern) => ["npx", "vitest", "run", "-c", "vitest.db.config.ts", `tests/db/${file}.db.test.ts`, "-t", pattern];
const doors = cases("nap-tep-cot-la");
/** What the company remembers of a file, import after import and undo after undo. */
const remembers = cases("nap-tep-cot-la-nho");

/** [which run, what is broken, the texts its red has to say, the edits [file, from, to], the check]. */
const BREAKS = [
  ["don-vi", "a column nobody answered becomes a field", ["AssertionError: fields nobody pressed for: expected ["], [[MARK, WAITS, '    target: proposed,\n    mark: "fixed",\n    why: as.why,\n']], samples],
  ["don-vi", "a waiting column only asks, and the file may be applied", ["AssertionError: cells kept while the column waits: expected 3 to be +0"], [[MARK, WAITS, '    target: null,\n    mark: "ask",\n    why: as.why,\n']], rules],
  ["don-vi", "a column taken out of a standard field counts as kept", ["AssertionError: the column taken out waits: expected false to be true"], [[MARK, '      else hold(c, { why: c.why, field: own ? { custom: own.code } : fieldOf(g) }, read);\n', '      else Object.assign(c, { target: own ? { custom: own.code } : { newField: { name: ownFieldName(c), ...fieldOf(g) } }, mark: "fixed" });\n']], rules],
  ["don-vi", "no column looks like a person's", ["AssertionError: expected undefined to be 'name'", "AssertionError: expected undefined to be 'cells'"], [[HELD, "export function personSign(header: string, cells: readonly string[]): HeldSign | undefined {\n", "export function personSign(header: string, cells: readonly string[]): HeldSign | undefined {\n  if (header || cells) return undefined;\n"]], rules],
  ["don-vi", "a phone goes into the company's field unasked", ["AssertionError: a cell of a person went into the field unasked: expected"], [[HELD, "  if (SAYS_CONTACT.test(name)) return false;\n", "  if (name) return false;\n"]], rules],
  ["don-vi", "a named column that counts up is dropped", ["AssertionError: expected 'sequence' not to be 'sequence'"], [[GUESS, '(ctx.header ?? "").trim() === ""))', "true))"]], rules],
  ["don-vi", "a person's cells become choices", ["AssertionError: names offered as choices: expected"], [[HELD, "  withoutPlainDecimals(typed(cells)).some(saysPerson);", "  cells.length < 0;"]], rules],
  ["don-vi", "a list sent for a person's cells stands", ["AssertionError: names sent as choices: expected"], [[MARK, "asWritten(newField, cells, sayPerson([...cells, ...(newField.options ?? [])]))", "asWritten(newField, cells, cells.length < 0)"]], rules],
  ["don-vi", "the template speaks over the person", ["AssertionError: the template over the person: expected"], [[MARK, 'if (t && (!chosen || isSameCode || ("standard" in t && !isTakenOut)))', "if (t)"]], rules],
  ["don-vi", "the same press sent again asks for a second field", ["AssertionError: the field made by the first import: expected"], [[MARK, "if (t && chosen && asksForField(chosen.target, t, layer))", "if (t && chosen && !index)"]], rules],
  ["don-vi", "the company's memory takes back a column taken out", ["AssertionError: the column went back to the price: expected"], [[MARK, '("standard" in t && !isTakenOut)', '"standard" in t']], rules],
  ["don-vi", "the screen does not say the column was taken out", ["AssertionError: a column moved to another field is not said to be taken out: expected"], [[MAPPING, "const out = [...returned, ...moved.map((c) => c.index)];", "const out = [...returned];"]], screen],
  ["don-vi", "a press sent again is no press", ["AssertionError: a column already answered waits again: expected true to be false"], [[MARK, 'target: t, mark: "fixed", why: "chosen", learnLabel: null };\n', 'target: t, mark: "keep", why: "template", learnLabel: null };\n']], rules],
  ["don-vi", "a column of a field no longer in use only asks", ["AssertionError: cells kept while the column waits: expected ["], [[MARK, 'if (c.why === "returned" || c.why === "target-retired") {', 'if (c.why === "returned") {']], rules],
  ["don-vi", "the button counts a waiting column twice", ["TestingLibraryElementError: Unable to find an accessible element with the role \"button\" and name \"Tiếp (4)\""], [[WIZARD, 'marked?.questions.filter((q) => q.kind !== "column" || !heldAt.has(q.column)).length ?? 0', "marked?.questions.length ?? 0"]], screen],
  ["don-vi", "the blocks are counted by the cell", ["AssertionError: blocks counted: expected"], [[WIZARD, "(marked?.counts.block ?? 0) - heldCells + heldAt.size", "marked?.counts.block ?? 0"]], screen],
  ["don-vi", "«Áp» does not name the columns that wait", ["AssertionError: every waiting column by name: expected 'Còn 3 chỗ chặn"], [[WIZARD, "      ? heldAt.size > 0\n", "      ? heldAt.size < 0\n"]], screen],
  ["don-vi", "«Áp» names only the columns asked alone", ["AssertionError: every waiting column by name: expected"], [[WIZARD, "const named = [...waiting.alone, ...waiting.together];", "const named = [...waiting.alone];"]], screen],
  ["don-vi", "the one press keeps the person's columns too", ["AssertionError: expected [ '1', '2', '3', '4' ] to deeply equal [ '3', '4' ]"], [[BLOCK, "onClick={() => keep(together)}", "onClick={() => keep([...alone, ...together])}"]], screen],
  ["don-vi", "the keyboard is left on nothing", ["AssertionError: the keyboard moved on: expected false to be true"], [[BLOCK, '    setTimeout(() => (root.current?.querySelector<HTMLElement>("button") ?? root.current)?.focus());\n', ""]], screen],
  ["don-vi", "what the machine will do is hidden while a column waits", ["AssertionError: supplied while the column waits: expected [] to deeply equal [", "AssertionError: chon-tep/nhieu-cot.csv: expected { supplied: []"], [[HELD, '  row.fate === "create" || row.waits === true;\n', '  row.fate === "create";\n']], rules],
  ["don-vi", "a row stopped for another reason too is promised", ["AssertionError: supplied to rows that make no listing: expected ["], [[TABLE, "stops.every(isHeld)", "stops.some(isHeld)"]], rules],
  ["don-vi", "the values step shows no cut cell while a column waits", ["AssertionError: the sale words and the cut cells while a column waits: expected [ 1, +0 ] to deeply equal [ 1, 2 ]"], [[VALUES, "    if (!willCreate(marked.rows[r]!)) return;\n", '    if (marked.rows[r]!.fate !== "create") return;\n']], screen],
  ["don-vi", "the unit code is still asked about", ["AssertionError: the unit code is asked about: expected 1 to be +0"], [[MARK, "    delete stack.proposed;\n", ""]], rules],
  ["don-vi", "a dropped column goes in as the unit code", ["AssertionError: the dropped column went in as the code: expected"], [[MARK, ' || stack.why === "chosen" || stack.pressed', ""]], rules],
  ["don-vi", "a bare stack chosen by hand is a unit code against the company's memory", ["AssertionError: a way in that main had shut: expected ["], [[MARK, "      if (code) hold(code,", "      if (code && rows.length < 0) hold(code,"]], asMain],
  ["don-vi", "the remembered code column chosen again makes no whole code", ["AssertionError: expected 'no-unit-column' to be 'composed'"], [[MARK, "      if (t && (!chosen || isSameCode || (", "      if (t && (!chosen || ("]], rules],
  ["don-vi", "the column that blocks leaves the step once it is chosen as the unit code", ["AssertionError: the column that blocks is not on the step: expected undefined to be truthy"], [[MAPPING, "(!answer || isUnitCode(answer))", "!answer"]], screen],
  ["don-vi", "an answer the company's memory stood over is lost", ["AssertionError: the answer was lost and the column still blocks: expected true to be false"], [[MARK, "    if (unheard.some((index) => !choices.returned?.includes(index)))", "    if (unheard.length > 999)"]], rules],
  ["don-vi", "the door takes only short choices", ["AssertionError: the door refuses what the block offers: expected false to be true"], [[TARGET, "export const AnswerSchema = targetWith(CELL_LIMIT);", "export const AnswerSchema = targetWith(SUGGESTED_OPTION_LIMIT);"]], rules],
  ["don-vi", "a number that only may be a phone goes in unasked", ["AssertionError: a phone went in unasked: expected ["], [[HELD, 'found.some((k) => k === "phone-in-cell" || k === "phone-maybe")', 'found.includes("phone-in-cell")']], rules],
  ["don-vi", "a dropped column carries its cells", ["AssertionError: a dropped column still carries its cells: expected"], [[MARK, "        learnLabel: learnable(chosen.target),\n", "        learnLabel: learnable(chosen.target),\n        ...{ examples: rows?.map((r) => r[index]) },\n"]], rules],
  ["don-vi", "a press makes a field of the header", ["AssertionError: the press made another field than its line names: expected"], [[MAPPING, "answerHeld(list, (c) => c.proposed as HeldTarget)", 'answerHeld(list, (c) => ({ newField: { name: c.header, kind: "text", options: [] } }))']], screen],
  ["don-vi", "the ontology says the owner rule sees every column", ["AssertionError: what the rule does not see: expected"], [["ontology/entities/ImportRun.yaml", "This rule reads the name of a column and never its cells, so it does not see every column about an owner: a column", "This rule sees every column about an owner: a column"]], texts],
  ["don-vi", "a phone among days leaves a column of days", ["AssertionError: a person's cell among cells of a kind: expected"], [[MARK, "const isText = isDoubted ||", 'const isText = (isDoubted && draft.kind !== "date") ||']], rules],
  ["don-vi", "a phone makes text of a column of yes and no", ["AssertionError: the kind of a yes-or-no column: expected"], [[MARK, 'draft.kind === "text" || draft.kind === "boolean") return draft;', 'draft.kind === "text") return draft;']], rules],
  ["don-vi", "a phone goes into a field named after a currency", ["AssertionError: a phone went in unasked under"], [[HELD, 'const phones = !SAYS_PHONE.test(name.replace(NO_PHONE, " "));', "const phones = !SAYS_PHONE.test(name);"]], rules],
  ["don-vi", "a measure is read as a yes or a no", ["AssertionError: cells of a kept column left out: expected"], [[GUESS, "  if (/^\\s*\\d+[.,/]\\d/.test(raw)) return null;\n", ""]], rules],
  ["don-vi", "digits are lost to a number", ['AssertionError: digits lost to a number: expected'], [[MARK, '(draft.kind === "number" && losesDigits(cells))', '(cells.length < 0 && losesDigits(cells))']], rules],
  ["don-vi", "a fraction of Excel counts as lost digits", ['AssertionError: expected { newField:'], [[HELD, 'LOST_AS_NUMBER.test(v) && !isWholeFraction(v)', 'LOST_AS_NUMBER.test(v)']], rules],
  ["don-vi", "the row number is asked about", ['AssertionError: the row number is asked about: expected'], [[MARK, 'saysRowNumber(c.header) ? null : hintOf', 'saysRowNumber(c.header) && cells.length < 0 ? null : hintOf']], rules],
  ["don-vi", "a column with no name goes by its place", ["AssertionError: row numbers written as areas: expected"], [[MARK, 'if (s === "") return -1;', 'if (s === "" && signature.length < 0) return -1;']], rules],
  ["don-vi", "a renamed code column waits as well", ["AssertionError: a renamed code column cannot be picked: expected"], [[HELD, "const isSame = before.length === 1 &&", "const isSame = before.length === 99 &&"]], rules],
  ["don-vi", "a list of ordinary words is made a text", ["AssertionError: a list lost to the name of its column: expected"], [[MARK, 'cells, sign === "cells")', "cells, sign !== undefined)"]], rules],
  ["don-vi", "an answer taken back still blocks", ["AssertionError: the answer taken back still stands, and both columns block: expected 'same-target' to be 'template'"], [[MAPPING, "(isStandard(c, t) || isPicked(c))", "(isStandard(c, t) || (isPicked(c) && columns.length < 0))"]], screen],
  ["don-vi", "another file's template goes first", ['AssertionError: the answer of another file: expected'], [[MARK, '(hits === best.hits && isSameFile)', '(hits === best.hits && isSameFile && hits < 0)']], rules],
  ["don-vi", "what the machine left out stays out", ['AssertionError: cells left out unasked: expected false to be true'], [[MARK, '"skip" in to && to.auto ? undefined : to', '"skip" in to && to.auto && index < 0 ? undefined : to']], rules],
  ["don-vi", "the columns asked alone are not counted over the limit", ['AssertionError: nothing says the four do not fit: expected'], [[BLOCK, 'const over = held.filter(makesField).length - room;', 'const over = together.filter(makesField).length - room;']], screen],
  ["don-vi", "the numbers of the rows are written as a price", ["AssertionError: the numbers of the rows written as a measure: expected false to be true"], [[GUESS, "const isRowsOwn = isCounting && isBroken", "const isRowsOwn = numbers.length < 0 && isBroken"]], rules],
  ["don-vi", "an empty twin follows its name into the field of the other", ["AssertionError: asked or sent elsewhere the second time: expected"], [[MARK, "!told.has(JSON.stringify(c.target))", "told.size >= 0"]], rules],
  ["don-vi", "a file of columns with no name does not know itself", ["AssertionError: the named column of such a file asked again: expected"], [[MARK, "if ((isSameFile || hits * 2 >= signature.length)", "if (hits * 2 >= signature.length"]], rules],
  ["don-vi", "a name among numbers leaves a column of numbers", ["AssertionError: a person's cell among cells of a kind: expected"], [[HELD, "    redactCell(cell).includes(REDACT_MARKS.name)\n", "    cell.length < 0\n"]], rules],
  ["may-chu", "an import of the older code writes on", ["AssertionError: a batch of an import opened before the row: expected [ 200, undefined ]"], [[STORE, '  if (isOpenedUnasked(run.columns)) return { ok: false, problem: "table-changed" };\n', ""]], doors("an import opened by the code before this row")],
  ["may-chu", "a column nobody answered becomes a field", ["AssertionError: expected [ 201, undefined ] to deeply equal [ 400, 'blocked-cells' ]"], [[MARK, WAITS, '    target: proposed,\n    mark: "fixed",\n    why: as.why,\n']], doors("columns past the twenty fields wait")],
  ["may-chu", "another floor and another tower go into the units of the first", ["AssertionError: a unit of the first file taken for one of the second: expected ["], [[MARK, "      if (code) hold(code,", "      if (code && rows.length < 0) hold(code,"]], doors("the unit code column remembered from a file")],
  ["may-chu", "the writing door lets a waiting column by", ["AssertionError: expected [ 200, undefined ] to deeply equal [ 400, 'blocked-cells' ]"], [[STORE, '  if (marked.counts.block > 0) return { ok: false, problem: "blocked-cells" };\n  const agentFullName', "  const agentFullName"]], doors("the writing door refuses a column")],
  ["may-chu", "a kept cell goes round the gate", ["AssertionError: cells past the gate: expected [ 'dấu-ba', 'dấu-bốn' ]"], [[STORE, 'const out = cellOut({ place: "kept", row, header, raw, value: cell.value });', "const out = { raw, value: cell.value };"]], doors("a cell the gate of cell-out.ts refuses")],
  ["may-chu", "a field goes round the gate", ["AssertionError: cells past the gate: expected [ 'dấu-một', 'dấu-hai' ]"], [[STORE, 'cellOut({ place: "field", row, header, raw, value })?.value ?? undefined;', "(void row, void header, void raw, value);"]], doors("a cell the gate of cell-out.ts refuses")],
  ["may-chu", "the note goes round the gate", ["AssertionError: cells past the gate: expected [ 'dấu-ba' ] to deeply equal []"], [[STORE, 'cellOut({ place: "note", row, raw: note, value: null })?.raw;', "(void row, note);"]], doors("a cell the gate of cell-out.ts refuses")],
  ["may-chu", "an answer longer than eighty letters is refused", ["AssertionError: the door refuses a choice of the field: expected [ 400,"], [[HTTP, "value: z.string().max(CELL_LIMIT).nullable(),\n            remember", "value: z.string().max(80).nullable(),\n            remember"]], doors("a choice of \\d+ letters answers")],
  ["may-chu", "a long choice is sent to the dictionary", ["AssertionError: the choice cannot be remembered: expected [ 500,"], [[STORE, "a.value.length <= NAME_LIMIT;", "a.value.length >= 0;"]], doors("a choice of \\d+ letters answers")],
  // The door drops half a character too (the next break), so the cut is seen only with the door open: a door alone broken
  // leaves the case of this header green, and the words pinned here are that case's.
  ["may-chu", "a field name is cut inside an emoji", ["AssertionError: a header cut inside an emoji: the open: expected [ 500,"], [[MARK, 'text.slice(0, length).replace(/[\\uD800-\\uDBFF]$/, "");', "text.slice(0, length);"], [TARGET, '.transform((s) => s.replace(UNHELD, ""));', ".transform((s) => s);"]], doors("whatever its header and its cells")],
  ["may-chu", "half a character reaches the database", ["AssertionError: half an emoji: the open: expected [ 500,"], [[TARGET, '.transform((s) => s.replace(UNHELD, ""));', ".transform((s) => s);"]], doors("whatever its header and its cells")],
  ["may-chu", "the words of a formula's error go into the field", ["AssertionError: errors of a formula: not what the preview showed: expected ["], [[STORE, "if (m.value === null || isFormulaError(raw)) continue;", "if (m.value === null) continue;"]], doors("whatever its header and its cells")],
  ["may-chu", "a bare code in a column of whole ones goes into a unit", ['AssertionError: a bare code went into the unit of another floor: expected'], [[MARK, "      if (code) hold(code,", "      if (code && rows.length < 0) hold(code,"]], remembers("eight whole codes and two bare ones")],
  ["may-chu", "a changed answer is not remembered", ['AssertionError: the first answer still stands: expected', 'AssertionError: what is remembered after'], [[LEARN, 'and columns <> $2::jsonb and retired_at is null returning', 'and columns <> $2::jsonb and retired_at < now() returning']], remembers("the last answer still standing")],
  ["may-chu", "a phone in a column of yes and no goes onto the listing", ["AssertionError: a person's cell on the listing, new fields: expected"], [[MARK, 'draft.kind === "text" || draft.kind === "boolean") return draft;', 'draft.kind === "text") return draft;']], doors("a cell of a person, read back from the listing")],
  ["may-chu", "the note of a listing goes out to a customer", ["AssertionError: a name goes out to a customer: expected"], [[PUBLIC, "project: ({ listing }) => text(listing.subdivisionName),", 'project: ({ listing }) => text([listing.subdivisionName, ...Object.values(listing.customFields ?? {})].join(" ")),']], doors("a name the machine does not know")],
  ["may-chu", "an undo leaves the company with no memory", ['AssertionError: what is remembered after'], [[LEARN, 'if (w.ok && ids.replacedTemplateId)', 'if (!w.ok && ids.replacedTemplateId)']], remembers("the last answer still standing")],
  ["may-chu", "an undone import's answer comes back", ['AssertionError: what is remembered after', 'AssertionError: the answer of an undone import: expected'], [[STORE, 'replacedTemplateId && (await templateBefore(c, replacedTemplateId));', 'replacedTemplateId;']], remembers("the last answer still standing|undoes their own")],
  ["may-chu", "an answer nobody gave is written down as the person's", ['AssertionError: cells left out and nobody told: expected false to be true'], [[STORE, 'if (!t || isUnanswered(col)) return { skip: true, auto: true };', 'if (!t || isUnanswered(col)) return { skip: true };']], remembers("filled in the next file")],
  ["may-chu", "a file wider than a template may be never ends", ['AssertionError: the last batch of a wide file: expected'], [[STORE, 'if (isKeepable && columns.every', 'if (columns.every']], remembers("a file of 201 columns")],
  ["don-vi", "money is read by its nine digits again", ["AssertionError: a form doubted: expected"], [[HELD, 'reads: isSum(cell) || BARE_ROUND.test(cell) ? "amounts" : "words"', 'reads: "words"']], kinds],
  ["don-vi", "money in billions is a doubt", ["AssertionError: a form doubted: expected"], [[HELD, "  if (isSureSum(cell)) return false;\n", ""]], kinds],
  ["don-vi", "a price by the square metre is asked about as a person's", ["AssertionError: a price by the square metre asked about as a person's: expected"], [[HELD, "  cells.filter((v) => DECIMAL.test(v)).every(isPhoneShaped)\n", "  cells.length > 0\n"]], kinds],
  ["don-vi", "phones cut by one mark pass for prices", ["AssertionError: phones asked about: expected false to be true"], [[HELD, "  cells.filter((v) => DECIMAL.test(v)).every(isPhoneShaped)\n", "  cells.length < 0\n"]], kinds],
  ["don-vi", "a sum with its unit is asked about in a field the company has", ["AssertionError: a price or a sum asked about: expected"], [[HELD, "isWords ? !SUM_WITH_UNIT.test(v) :", "isWords ? true :"]], kinds],
  ["don-vi", "nobody is asked about a person's cells", ["AssertionError: a person's cell nobody is asked about: expected"], [[HELD, "  withoutPlainDecimals(typed(cells)).some(saysPerson);", "  cells.length < 0;"]], kinds],
  ["don-vi", "a phone cut by one dot is a number with decimals", ["AssertionError: a person's cell nobody is asked about: expected"], [[HELD, "/^-?(?:0|[1-9]\\d*)[.,]\\d+", "/^-?\\d+[.,]\\d+"]], kinds],
  ["don-vi", "a column asked about for its cells keeps its choices", ["AssertionError: asked about for its cells, and no field of text: expected"], [[MARK, 'cells, sign === "cells")', "cells, cells.length < 0)"]], kinds],
  ["don-vi", "a column nobody doubts is made a text", ["AssertionError: a kind that main gave otherwise, and no doubt about the cells: expected"], [[MARK, 'cells, sign === "cells")', "cells, cells.length > 0)"]], kinds],
  ["don-vi", "a card in groups by spaces passes for money", ["AssertionError: a person's cell nobody is asked about: expected"], [[HELD, "  SUM.test(cell) && (!SPACED_NUMBER.test(cell) || SPACED_SUM.test(cell));", "  SUM.test(cell);"]], kinds],
  ["don-vi", "an account named in the cell is not seen", ["AssertionError: a person's cell nobody is asked about: expected"], [[HELD, "    namesAccount(cell) ||\n", ""]], kinds],
  ["don-vi", "a phone a tool wrote with .0 passes for decimals", ["AssertionError: a person's cell nobody is asked about: expected"], [[HELD, "  if (whole) return whole;\n", ""]], kinds],
  ["don-vi", "a phone beside a sum passes for one sum", ["AssertionError: a person's cell nobody is asked about: expected"], [[HELD, "(cell: string): boolean => SUM_WITH_UNIT.test(cell) ||", "(cell: string): boolean => /^[1-9][\\d ., ]*đ$/.test(cell) ||"]], kinds],
  ["don-vi", "a card in threes by dots passes for money", ["AssertionError: a person's cell nobody is asked about: expected"], [[HELD, "  if (hasOddInThrees(cell)) return true;\n", ""]], kinds],
  ["don-vi", "a card in threes is seen only when it stands alone", ["AssertionError: a person's cell nobody is asked about: expected"], [[HELD, "  [...cell.matchAll(IN_THREES)].some(\n    ([, number = \"\"]) =>\n", "  [...cell.matchAll(IN_THREES)].some(\n    ([, number = \"\"]) =>\n      number === cell &&\n"]], kinds],
  ["don-vi", "a day after «Zalo» is read as its number", ["AssertionError: a named day or hour is no number of a person: expected"], [[HELD, "fold(cell).replace(DAY_OR_HOUR, \" \")", "fold(cell)"]], kinds],
  ["don-vi", "a phone named in the cell is not seen", ["AssertionError: a person's cell nobody is asked about: expected"], [[HELD, "    namesPhone(cell) ||\n", ""]], kinds],
  ["don-vi", "a phone among the choices sent is kept", ["AssertionError: a phone sent as a choice: expected"], [[MARK, "sayPerson([...cells, ...(newField.options ?? [])])", "sayPerson(cells)"]], kinds],
  ["don-vi", "a press that keeps stands with no place left", ["AssertionError: a press that cannot keep the column: expected"], [[BLOCK, "=> room > 0 || !makesField(c);", "=> room > -1 || !makesField(c);"]], screen],
  ["may-chu", "a header row too long for a template stops the import", ["AssertionError: the last batch under long names: expected"], [[STORE, 'if ((err as { code?: string }).code === "54000") return null;\n', ""]], remembers("names of 200 letters")],
];

/** The file with the break in it; words that stand nowhere, or twice, break nothing and are an error. */
function broken(whole, [file, from, to]) {
  const places = whole.split(from).length - 1;
  if (places !== 1) throw new Error(`the break fits ${places} places of ${file}`);
  return whole.replace(from, () => to);
}

// Each edit is written from the whole file: a second one in the same file would undo the first, and break nothing.
for (const [, name, , edits] of BREAKS)
  if (new Set(edits.map(([file]) => file)).size !== edits.length) throw new Error(`${name}: two edits in one file`);

const which = process.argv[2] ?? "";
if (which === "vua") {
  let bad = 0;
  for (const [, name, , edits] of BREAKS)
    for (const edit of edits)
      try {
        broken(readFileSync(join(ROOT, edit[0]), "utf8"), edit);
      } catch (error) {
        bad += 1;
        console.error(`${name}: ${error.message}`);
      }
  console.log(`${BREAKS.length - bad}/${BREAKS.length} breaks fit the code`);
  process.exit(bad === 0 ? 0 : 1);
}
const breaks = BREAKS.filter(([of]) => of === which);
if (breaks.length === 0) {
  console.error("usage: pha.mjs vua | don-vi | may-chu");
  process.exit(2);
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

let child;
/** As `sh`, but a signal is heard while it runs. The command leads a group of its own, so its workers stop with it. */
function run(cmd, args, opts) {
  return new Promise((done) => {
    child = spawn(cmd, args, { ...opts, detached: true, stdio: ["ignore", "pipe", "pipe"] });
    const parts = [];
    child.stdout.on("data", (part) => parts.push(part));
    child.stderr.on("data", (part) => parts.push(part));
    child.on("error", (error) => done({ status: 1, out: error.message }));
    child.on("close", (status) => done({ status: status ?? 1, out: Buffer.concat(parts).toString("utf8") }));
  });
}

/** The tracked files and the new ones as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "cot-la-pha-")));
  const files = sh("git", ["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard"]);
  if (files.status !== 0) throw new Error(files.out);
  for (const rel of files.out.split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
  }
  // Never `.cache`: another run beside this one may be clearing it, and the copy would stop on a file that is gone.
  mkdirSync(join(dir, "node_modules"));
  const packages = readdirSync(join(ROOT, "node_modules")).filter((name) => name !== ".cache");
  const clone = sh("cp", ["-cR", ...packages.map((name) => join(ROOT, "node_modules", name)), join(dir, "node_modules")]);
  if (clone.status !== 0) throw new Error(clone.out);
  // Tests that ask git which files the tree holds find a repository.
  const init = sh("git", ["init", "-q", dir]);
  if (init.status !== 0) throw new Error(init.out);
  return dir;
}

/** What the failed assertions say: vitest's list of failed tests, or playwright's first failure on. */
function failures(out) {
  const start = out.search(/^.*⎯ Failed (?:Tests|Suites) |^ +1\) \[/m);
  return start < 0 ? "" : out.slice(start);
}

let dir;
let ok = true;
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"])
  process.on(signal, () => {
    try {
      if (child?.pid && child.exitCode === null) process.kill(-child.pid, "SIGKILL");
    } catch {
      // The group is gone already.
    }
    if (dir) rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    console.error(`stopped by ${signal}, the copy is removed`);
    process.exit(1);
  });
try {
  dir = workingCopy();
  const env = { ...process.env, INIT_CWD: dir, PWD: dir, NO_COLOR: "1" };
  for (const [, name, want, edits, [cmd, ...args]] of breaks) {
    const wholes = edits.map((edit) => [join(dir, edit[0]), readFileSync(join(dir, edit[0]), "utf8"), edit]);
    for (const [path, whole, edit] of wholes) writeFileSync(path, broken(whole, edit));
    const r = await run(cmd, args, { cwd: dir, env });
    const said = failures(r.out);
    const missing = want.filter((text) => !said.includes(text));
    if (r.status !== 0 && missing.length === 0) console.log(`${name}: red with «${want.join("», «")}»`);
    else {
      ok = false;
      console.error(`${name}: ${r.status === 0 ? "STAYED GREEN" : `red without «${missing.join("», «")}»`}`);
      console.error(r.out.split("\n").slice(-80).join("\n"));
    }
    for (const [path, whole] of wholes) writeFileSync(path, whole);
  }
} catch (error) {
  ok = false;
  console.error(error instanceof Error ? error.message : String(error));
} finally {
  if (dir) rmSync(dir, { recursive: true, force: true });
}
process.exit(ok ? 0 : 1);
