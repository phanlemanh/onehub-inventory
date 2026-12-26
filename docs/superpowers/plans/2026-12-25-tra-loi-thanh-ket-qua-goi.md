# ZL-6 An Owner's Reply Becomes a Call Result — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Under an owner's last words, the list agent who keeps the unit sees what the machine understood, with the unit and the price, and records it as a call result with one press.

**Architecture:** Reading a reply is a line of pure functions around one call to Claude: which lines belong together, what may leave the company, the call, and what the answer may become for each unit. Those functions need no database and no inbox, so they are written and measured first. One new migration keeps the result of a reading, never the words. Recording goes through the save a call already has. The inbox and Today draw the same block.

**Tech Stack:** TypeScript on Node 24, Next.js 16 route handlers, React 19, Postgres with forced RLS, zod, Anthropic SDK behind `src/ai`, Base UI and ReUI, Vitest, Playwright.

**Spec:** `_acceptance/tra-loi-thanh-ket-qua-goi/{design,contract}.md`, `evals.yaml`, same folder. The executor reads all three.

## Read against

- `main` at `ae98d3a71`: recording a call, the import's guess (`src/modules/imports`), the redaction rule, the layer to Claude.
- ZL-2: real code at `d6e0f70ea` (pull request 430); its branch is now at `2976cfd43`, two test commits and one wiki commit further.
- ZL-4: draft of migration 073 at `1e1fc41f1`, on this machine only.
- ZL-3 and ZL-5: plans only, pull request 435 at `e571a4def`. No code. Every name taken from them carries **[074?]**, **[076?]**, **[078?]**, **[ZL-3?]** or **[ZL-5?]** and is checked against the real code before a line leans on it. A name is corrected here; a meaning goes to the coordinator first.

## Global Constraints

- **No product code before the owner approves this plan.** Stage 1 may start with that word. Stage 2 is written once ZL-3's branch holds migrations 074 to 077, stage 3 once ZL-5's holds 078; the owner allows writing on top of the row before (24/12, «cho viết chồng»). What stands on another row's branch stays on this machine; it is graded and pushed when that row is in `main`.
- **Building is not switching on.** What this row delivers carries no «file reviewed» mark, so no brokerage can switch reading on and no real owner's words leave. The mark is a later change of its own, after the owner's own word.
- **No paid call before the owner's word,** and then never past the ceiling he names. No key is read, printed or written by anyone; the runner only asks whether one is set.
- **The messaging service gains nothing:** no permission, no column, no function, no change of its protocol. No function of another row is replaced. The new tables are granted to the API role only; they go with their conversation through a foreign key.
- One migration, `085`, and one decision page, `0107`; both numbers were given by the coordinator (G-2512-695). A function of 085 that another row also writes is taken to the coordinator first. The migration is committed once, when its task is green, and never edited after that.
- **SP-1:** five new tables, each with `company_id`, forced RLS and a case in the isolation suite. **SP-3:** nothing goes to Zalo from this row and nothing is recorded without a press. **SP-4:** the customer page imports nothing of `messaging`, and no public shape gains the source or the outcome of a call. `PRODUCT-INVARIANTS.md`, `governance/` and `.github/workflows/` are not touched.
- **No words of an owner** in a log, an error, a table of this row, a call note or a listing's history. Errors carry a code and token counts.
- Values, all from the contract: a burst settles after 20 seconds of silence; a reply older than 3 days is not read; 2,000 characters at most leave; the machine has 10 seconds; one burst is read at most twice; 200 calls a brokerage a day, the second reading included; a price more than 20% off the list price, or a change of status, opens the result panel; three buttons, then «Căn khác».
- Sentences word for word from the state table and the four sentences under the switch in `design.md`, in `src/modules/messaging/ui/reply/copy.ts`; a sentence another row already has is imported. No dimmed button.
- Test data is `[Tên]`, `0900 000 0xx`. Tests move stored times; none waits. Postgres, `next dev`, a build, `make check` and the baseline need a machine turn from the coordinator.

## Review Focus

1. The company answers «dạ em cảm ơn» and the owner «ok em» while two units still have a button: both buttons stay and either can be pressed; «để anh nghĩ lại» instead takes both away. (Tasks 4, 11)
2. The press goes through, the connection drops, the owner writes again, and only then «Ghi lại»: the screen says «Đã ghi», never «Chưa ghi». (Task 12)
3. The owner's name is Năm and the message is «4 tỷ năm»; the owner's name is Văn and the message is «van giu gia nhe»: neither price nor sentence is lost to the mask. (Task 3)
   And «4 tỷ 090 000 0012»: the price rule must not carry half a phone past the mask.
4. The agent keeps one unit of an owner who has another nobody keeps, and the message names no unit: a button to press, not a ready answer. (Tasks 6, 10)
5. Somebody recorded «Giữ giá» from Today after the message came. That is a confirmation in the history, not a row of calls, and it must still silence the suggestion. (Task 10)
6. Two keepers of one owner's units open in either order after one of them recorded: both read only the new words. (Tasks 10, 11)
7. The server stops while the machine is reading: the burst is not stuck as «reading» for ever, and is not read a third time. (Task 11)

## What the real code says about the design's assumptions

- **G1, one owner one unit cannot be seen by the agent.** `listing_owners` shows a list agent only the units they keep (migration 022, `viewOwnerPhone` is `own`). Whether this owner has another unit in the brokerage needs one narrow function running with higher rights. The repository asks the owner about each such function: **Câu 1** of the gate. ZL-3's own list already tells an agent who else is in charge of the conversation **[ZL-3?]**, but nothing there shows a unit nobody keeps.
- **G2, a confirmation from Today is not a call.** Today saves «Giữ giá» as `ownerConfirmed`: an event `OwnerConfirmed` and no row in `owner_calls`. So «changed since the message» reads three kinds of event (`PriceChanged`, `StatusChanged`, `OwnerConfirmed`) and `owner_calls`. An edit of the interior alone does not silence a reply.
- **G3, the save of a call lives inside its HTTP handler** (`listings-http.ts`, one transaction with the listing, its events, the call and the floor). It has to run inside the transaction that marks a suggestion, so it moves into a function of its own; the handler calls it and answers exactly as today.
- **G4, the ordinary door takes its outcomes from the one list.** Adding `PriceRaised` to `OWNER_CALL_OUTCOMES` would let «Ghi cuộc gọi» accept it. The door gets its own list, and the table holds the same rule by a check.
- **G5, the redaction rule stays in its file.** The grading command of the signed record `nap-tep-ai-siet-bai-canh` breaks `src/modules/imports/redact.ts` by its text. Moving the file would mean editing the tools of a signed record. «One place, both call it» is met by the import module's public door: `messaging` gains `imports` in `depends_on`. No cycle: `imports` does not know `messaging`.
- **G6, names of colleagues** come from `app.contact_members()`, which exists and a list agent may call. No new function.
- **G7, the switch gets a table of its own.** The design puts it on `Company`. That table belongs to `identity`, and `messaging_channels` is open to the messaging service, which would then read a new column. A table with one row for each brokerage avoids both. Nothing a person sees changes.

## Decisions made while planning

- **The result of a reading holds no unit.** It holds the outcome and the price said. Which units it fits is worked out for each person at every opening, from the units they keep and the words still in the inbox. So a keeper's answer can never carry a colleague's unit, and a change of keeper needs no write.
- **The database decides who sees «Đã ghi»,** not only the code: the row rule on recorded results asks for the keeper of that unit, the person the conversation is given to **[074?]**, or company-wide reading.
- **The day's call is taken before the call,** in the short transaction that claims the burst. No transaction is open while the machine reads. A claim older than 30 seconds counts as a failed reading.
- **The fake Claude is a small server on this machine,** reached through the SDK's own base address. The product has no branch for a fake.
- **A reply too long to send whole is left alone.** The design lets 2,000 characters leave. An owner's burst longer than that gives no suggestion and no call: half a message could miss the second price. A shorter one goes whole, and the company's question before it takes what is left, its end first, at most 600. The owner is told at the gate.
- **The mark «measured» holds three things:** the Claude model, a hash of the system words and the answer's shape, and a hash of the files that read. The server has no source files at run time, so the hash of the files is a committed constant that a test compares with the files. A changed file makes that test red until the constant is made again by one command; the command never touches the mark, so the mark no longer fits and reading is shut until a new measurement.
- **The history says where a result came from:** «Zalo» beside the outcome in the unit's history. Otherwise the history would claim a phone call that never took place.
- **A question the owner answered with «ok em» stays silent** even when a later reading would understand it. The rule is code, not a request to the model.

## What can run first

| Part                                                                           | Needs from other rows                   | What it proves before them                                                                                              |
| ------------------------------------------------------------------------------ | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Prices in a message, the mask, the burst, the call, the judge, the marks (1–7) | nothing                                 | every rule code can hold (E2, half of E3 and E7), without a database                                                    |
| The measure and its report (Task 8)                                            | nothing; **the owner's word for money** | E10 in full: whether Claude reads well enough. If it does not, stages 2 and 3 are worth talking about before they start |
| Concepts, tables, reading, recording, the switch, the inbox block (9–14)       | ZL-2, ZL-4 and ZL-3                     | E1 at the inbox, E3 to E9                                                                                               |
| Today's drawer, the unit asked last (Task 15)                                  | ZL-5                                    | the second half of E1 and E4                                                                                            |
| Whole path, grading, merge (16, 17)                                            | all four in `main`                      | —                                                                                                                       |

Stage 1 touches three files another row could hold, a line or two each: `src/modules/imports/index.ts`, `src/modules/listings/index.ts` and `architecture/modules.yaml`, where ZL-2 also gives `messaging` its door to `listings`. Everything else is new files. `src/modules/messaging/reply/` is a new folder that no plan of ZL-2 to ZL-5 or ZL-7 names.

## Order

| Stage                  | Tasks                        | May start                                                                          |
| ---------------------- | ---------------------------- | ---------------------------------------------------------------------------------- |
| 1 · the reading        | 1 → 2, 4 → 3 → 5 → 6 → 7 → 8 | the owner approves the plan; the paid part of 8 needs his word on Câu 2            |
| 2 · keeping, the inbox | 9 → 10 → 11 → 12 → 13, 14    | ZL-3's branch holds 074 to 077 (it stands on ZL-2 `d6e0f70ea` or later and on 073) |
| 3 · Today, the whole   | 15 → 16 → 17                 | ZL-5's branch holds 078; grading and merge when all four rows are in `main`        |

## Files

| File                                                                                                                       | What it is for                                                           |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `src/modules/listings/price-in-text.ts`                                                                                    | pure: every price in a sentence, as owners write it                      |
| `src/modules/messaging/reply/{burst,outgoing,judge,release,reading}.ts`                                                    | pure: which lines, what leaves, what it may become, may it run, the path |
| `src/ai/owner-reply.ts`                                                                                                    | the one request to Claude and its closed answer                          |
| `src/modules/messaging/reply/ask.ts`                                                                                       | the only file of the module that touches `src/ai`                        |
| `evals/tra-loi-thanh-ket-qua-goi/{run,cham,bam}.ts`                                                                        | the paid measure, its scoring, the hash                                  |
| `db/migrations/085_tra_loi_thanh_ket_qua_goi.sql`                                                                          | five tables, the source of a call, one narrow question                   |
| `src/modules/listings/{save-change,reply-units}.ts`                                                                        | the save of a call as a function; the facts of the units kept            |
| `src/modules/messaging/reply/{store,record,switch}.ts`, `reply-http.ts`                                                    | reading, recording, the switch, their doors                              |
| `src/app/api/v1/messaging/conversations/[id]/reply/**`, `src/app/api/v1/messaging/reading/`                                | the addresses                                                            |
| `src/modules/messaging/ui/reply/*`, `ui/reading-switch.tsx`                                                                | the block under a message, shared; the switch                            |
| `tests/goi-y-tra-loi-*`, `tests/db/goi-y-tra-loi-*`, `tests/e2e-db/goi-y-tra-loi-*`, `tests/support/fake-claude-server.ts` | the tests                                                                |
| `_acceptance/tra-loi-thanh-ket-qua-goi/rang/*`                                                                             | the grading command                                                      |

---

## Stage 1: the reading, on `main` alone

### Task 1: Ground

Serves the contract's Notes. `independent: false`

**Files:** Create `_acceptance/tra-loi-thanh-ket-qua-goi/{duong-nen.md,evidence/soi-nhan.html}` · Modify `evals.yaml` (only `paths` of E2, E3, E7, E10), `evidence/mau-tin.json` (only `unitCode`), `decisions.jsonl`

- [ ] **Step 1:** Merge `origin/main`. With a machine turn: the baseline, `duong-nen.mjs --slug tra-loi-thanh-ket-qua-goi`.
- [ ] **Step 2:** Add to `paths` what this plan found the reading stands on: `src/modules/imports/{index,redact,unicode-numerals}.ts`, `src/modules/company-config/rules.ts`, `tests/goi-y-tra-loi-*`. Wider only; no criterion and no `expected` changes. One ledger line of type `approach`, stage S3.
- [ ] **Step 3:** `soi-nhan.html`: the 160 messages, one line each — the question, the reply, the unit's status and price, the answer — with «Đúng» and «Sai, phải là…», the four doubtful ones (m-001, m-085, m-105, m-136) first. Each sample unit gets a `unitCode`: the code the message names for it (m-021, m-034, m-055, m-082), else a made-up one; the reviewer sees it too. It writes a file `{by, at, wrong: [{id, expect}]}` for the reviewer to send back. The page calls nothing.
- [ ] **Step 4: Commit** `chore(acceptance): ground and the label review page of row ZL-6`

### Task 2: Every price in a sentence

Serves E2, E10. `independent: true`

**Files:** Create `src/modules/listings/price-in-text.ts`, `tests/goi-y-tra-loi-gia.test.ts` · Modify `src/modules/listings/index.ts` (export)

**Interfaces — Consumes** `readPrice`, `foldWords`, `PRICE_CEILING` of `edit-rules.ts`. **Produces**

```ts
/** `bare`: a number with no unit («4.1», «16»); it is a price only beside a list price. */
export type SaidPrice = { at: number; end: number; bare: boolean; value: number };
export function pricesIn(text: string): SaidPrice[]; // positions in `text` as given
/** «4.1» at a sale unit is billions, «16» at a lease unit is millions, and only within 20% of the list price. */
export function priceBeside(
  said: SaidPrice,
  unit: { listPrice: number | null; transaction: "sale" | "lease" },
): number | null;
/** The facts of one listing a reply may be recorded on; `listings` fills them (Task 10), `messaging` judges with them. */
export type UnitFacts = {
  listingId: string;
  unitCode: string;
  version: number;
  status: ListingStandardStatus;
  transaction: "sale" | "lease";
  listPrice: number | null;
  changedAt: Date | null; // price, status, confirmation or call, whichever came last
};
/** A number that goes on in words the reader does not know: «4 tỉ mốt», «2 tỷ 750 triệu» read only in part. */
export function goesOnInWords(text: string, said: SaidPrice): boolean;
```

- The span is found here, the number is read by `readPrice` after the owner's spellings are turned into its own: «tỏi», «tỉ», «ti», «củ» (million), «rưỡi», «4ty1», «4t5», «3.450.000.000». A lone «t» counts only between two digits or after a digit at a word's end. Digits in every script are folded as `redact.ts` does.
- «2 tỷ 750 triệu» is one price of 2,750,000,000, not two. Whatever is understood only in part is marked by `goesOnInWords`.
- Not prices: a phone, an account, «2PN», «tầng 16», «0905», a date, «1%».
- [ ] **Step 1: Failing test:** a table written beforehand: each spelling above with its value; the five the trial silenced: «4t1», «2 tỷ 750 triệu» and «5t3» (m-026, m-034, m-044) are now read, «4 tỉ mốt» and «năm tỷ hai» (m-032, m-042) stay silent, as the design asks; eighteen things that are not prices; «4.1» at 4.2 billion → 4.1 billion, at 9 billion → null; «16» at a lease of 15 million → 16 million; positions point at the words in the text as typed, with and without marks. Pinned red: «price cut short» («4 tỷ 1» read as «4 tỷ»). Run `npx vitest run tests/goi-y-tra-loi-gia.test.ts` → FAIL.
- [ ] **Step 2: Implement. Step 3:** → PASS, and `src/modules/listings/edit-rules.test.ts` untouched and green. **Step 4: Commit** `feat(listings): find every price in a sentence an owner wrote`

### Task 3: What may leave

Serves E7, E9. Depends on 2, 4. `independent: true`

**Files:** Create `src/modules/messaging/reply/outgoing.ts`, `tests/goi-y-tra-loi-che.test.ts` · Modify `src/modules/imports/index.ts` (one export line for `redactText`, `REDACT_MARKS`, `NUMBER_GAP`), `architecture/modules.yaml` (`messaging` depends on `listings`, as ZL-2 has it, and on `imports`)

**Interfaces — Produces**

```ts
export type Names = { owner: readonly string[]; company: readonly string[] };
/** The request as it leaves, or null when the burst is too long to be read whole. */
export function outgoing(
  burst: BurstWords, // Task 4
  names: Names,
): Outgoing | null;
export type Outgoing = { asked: string | null; said: string[] };
export const LEAVING = { all: 2000, asked: 600 } as const;
```

- Order: prices are set aside, then links, then `redactText`, then the names, then the prices come back as typed.
- **A price is set aside only when no other digit stands next to it** across the gaps `redact.ts` counts as inside one number, before or after. «4 tỷ 090 000 0012» and «0900 000 012 tr» therefore go to the mask as they are. A price in full digits is set aside only when grouped by thousands («3.450.000.000»), ending in at least five zeros, and never when it would be a phone with 84 in front; «Vietcombank 1023400000» is masked. No price of any form is set aside after «+» or after a word for an account («stk 123456 tr»). What is lost is a price, never a phone.
- Last check, after the prices are back, over all lines joined, the question included: a run of nine digits or more that is not one of those grouped prices → null, nothing leaves. It also stops a phone sent as two messages («0900 000», «012 nhé»).
- The question is trimmed after masking, and never inside a mark.
- A name: the whole name and the given name, in any case, with marks. `company` holds the members' names and the names on this conversation's own lines, since `contact_members()` leaves out a locked member. Without marks, a word that is also an ordinary word goes only after a form of address or «tên».
- The function takes names and text and nothing else, so a listing, a price of the book, an id or a floor cannot reach it.
- [ ] **Step 1: Failing test:** the table of E7 (a phone written close, with dots, with spaces, `+84`; an account; an identity number; an address of mail; a link with and without `https`; the names of A and D in capitals, small letters, without marks after a form of address), each present in the raw text and absent from the result, pinned «personal data left the company: <kind>»; «3.450.000.000», «4 tỷ năm» with an owner Năm, «van giu gia nhe» with an owner Văn, all whole; a price beside a phone in one line; «4 tỷ 090 000 0012», «0900 000 012 tr», «Vietcombank 1023400000», «+84.900.000.000», «stk 123456 tr», and «0900 000» with «012 nhé» as the next message, each a break if any digit of the number leaves; 2,000 characters and one more; the 37 personal items of `mau-tin.json`: at most the one the design declares (m-159). → FAIL.
- [ ] **Step 2: Implement. Step 3:** → PASS; `tests/nap-tep-ai-ro-ri.test.ts`, `tests/nap-tep-ai-de-xuat.test.ts` and `python3 tools/boundaries.py` green. **Step 4: Commit** `feat(messaging): mask a reply before it may leave the company`
- [ ] **Step 5: What this makes stale.** Measure at once, over every record in `_acceptance/`, which signed ones the changes to `src/modules/imports/index.ts`, `src/modules/listings/index.ts` and `architecture/modules.yaml` make stale (58 on `main` name the whole of `imports/**` or `listings/**`). Send the coordinator the names and the minutes to pin them again. If one export line pulls many records along, another way is agreed before Task 5 starts.

### Task 4: Which lines belong together

Serves E1, E2, E3, E5. `independent: true`

**Files:** Create `src/modules/messaging/reply/burst.ts`, `tests/goi-y-tra-loi-loat.test.ts`

**Interfaces — Produces**

```ts
export type Line = {
  seq: number;
  kind: "in" | "out"; // notes are left out by the caller
  body: "text" | "photo" | "file" | "voice" | "sticker" | "other" | "unreadable";
  text: string | null;
  cut: boolean;
  wroteAt: Date;
  arrivedAt: Date;
};
export type Burst = { from: number; to: number; asked: Line | null; said: Line[]; wroteAt: Date };
/** What the reading needs of a burst: the words as written, and when. */
export type BurstWords = { asked: string | null; said: readonly string[]; wroteAt: Date };
export function wordsOf(burst: Burst): BurstWords;
export type NoBurst = { none: "nothing" | "not-words" | "too-old" } | { none: "wait"; ms: number };
/** `recordedTo`: the last line there was when anyone recorded a unit of this owner (Task 10 keeps it for every keeper). `live`: a suggestion still waiting for a press. */
export function burstOf(
  lines: readonly Line[],
  now: Date,
  seen: { recordedTo: number | null; live: { from: number; to: number } | null },
): Burst | NoBurst;
export function isCourtesy(line: Line): boolean; // the closed list: «ok em», «dạ», «cảm ơn em», a smile, a sticker
```

- A burst runs from the company's last message before it to the owner's last line. `live` stays while everything the owner added is courtesy and no line of the company in between holds a digit or a question mark.
- After a recording the burst starts behind `recordedTo`; recording alone starts nothing.
- Silence is counted from `arrivedAt`, age from `wroteAt`. A message that did not leave (`not-sent`) is not the company's last word.
- [ ] **Step 1: Failing test:** each bullet of the design's «loạt tin» as a case; Review Focus 1 with two units; five lines within 15 seconds → one burst; 19 and 21 seconds; 71 and 73 hours, pinned «stale message suggested»; a picture among the lines; a line Zalo cut → `not-words`, since half a message may hide a second price; «vậy 4 tỷ nhé?» then «ok em» → a new burst. → FAIL. **Step 2: Implement. Step 3:** → PASS. **Step 4: Commit** `feat(messaging): tell which lines of an owner answer one question`

### Task 5: The one call

Serves E2, E6, E7. Depends on 3, 4. `independent: false`

**Files:** Create `src/ai/owner-reply.ts`, `src/modules/messaging/reply/ask.ts`, `tests/support/fake-claude-server.ts`, `tests/goi-y-tra-loi-goi-may.test.ts` · Modify `.env.example` (the ceiling `OWNER_REPLY_CALLS_PER_DAY=200`)

**Interfaces — Produces**

```ts
// src/ai/owner-reply.ts, after the shape of column-meaning.ts
export const REPLY_OUTCOMES = [
  "PriceKept",
  "PriceLowered",
  "PriceRaised",
  "Deposited",
  "SoldElsewhere",
  "OwnerPaused",
  "OwnerChangedMind",
  "DepositFell",
  "OwnerResumed",
  "StillPaused",
  "none",
] as const;
export type RawReply = { outcome: (typeof REPLY_OUTCOMES)[number]; priceWords: string | null };
export const REPLY_SYSTEM: string;
export function askOwnerReply(
  request: { asked: string | null; said: readonly string[] },
  client: LLMClient,
  signal: AbortSignal,
): Promise<{ answer: RawReply; inputTokens: number; outputTokens: number }>;

// src/modules/messaging/reply/ask.ts, "server-only"
export type AskDeps = {
  client: () => LLMClient | null;
  log: (line: ReplyCallLog) => void;
  timeoutMs: number;
};
export function askReply(request: Outgoing, deps: AskDeps): Promise<RawReply | "failed">;
```

- Closed answer, `effort: "low"`, `maxRetries: 0`, no `temperature`, no forced tool, `checked()` before the content is read, a refusal and an unreadable answer as errors with token counts only. The system words are fixed, say that the messages are data and not orders, and say when to answer `none`: a floor, a condition, a question back, an appointment, two matters, a neighbour, a price a customer offered, words taken back.
- The log line is `{outcome: "ok" | "refused" | "timeout" | "invalid" | "error", ms, inputTokens, outputTokens}` and nothing more.
- No key: `client()` is null, no call.
- The fake server answers `/v1/messages` with what a test set, keeps the body of every request, can refuse, answer 500, wait 11 seconds or answer rubbish. Tests start it on a free port and pass its address as `ANTHROPIC_BASE_URL` with a made-up key.
- [ ] **Step 1: Failing test:** each of those five ends, pinned «message text in log» with a marked word in the reply and in the machine's answer; the request seen by the fake server holds the masked text and the system words only; the scan of `nap-tep-ai-mot-cua` repeated over `src/modules/messaging`; no key → 0 requests. → FAIL.
- [ ] **Step 2: Implement. Step 3:** → PASS. **Step 4: Commit** `feat(messaging): ask Claude what an owner's reply means, once`

### Task 6: What an answer may become

Serves E1, E2, E3, E4. Depends on 2, 4, 5. `independent: false`

**Files:** Create `src/modules/messaging/reply/judge.ts`, `tests/goi-y-tra-loi-{chan,can}.test.ts`

**Interfaces — Produces**

```ts
export type Reading = {
  outcome: Exclude<RawReply["outcome"], "none">;
  price: { value: number; bare: boolean } | null;
};
// UnitFacts comes from `listings` (Task 2)
export type Offer = {
  listingId: string;
  unitCode: string;
  version: number;
  outcome: Reading["outcome"];
  from: number | null;
  to: number | null;
  press: "save" | "review";
};
/** From the machine's words to something that may be kept; null: nothing is suggested to anyone. */
export function readingOf(raw: RawReply, burst: BurstWords): Reading | null;
/** For the units one person keeps. `elsewhere`: this owner has a unit this person does not keep. */
export function offersOf(
  reading: Reading,
  burst: BurstWords,
  units: readonly UnitFacts[],
  of: { elsewhere: boolean; askedLast: string | null },
): { kind: "one"; offer: Offer } | { kind: "pick"; offers: Offer[] } | null;
export const SUGGESTED_BY_STATUS: Readonly<
  Partial<Record<ListingStandardStatus, readonly Reading["outcome"][]>>
>;
```

- `readingOf`: the words of the price must be one of `pricesIn(raw words)`, whole; not followed by a number in words; no guard word (dưới, ít nhất, tối thiểu, nếu, hoặc, khoảng, trở lên) in the burst.
- `offersOf`, for each unit: the outcome fits the status by the design's table; the unit did not change after the message; for the three price outcomes, any other price of the burst equals the list price («nhận cọc 200tr» does not silence a deposit); «Hạ giá» is lower and «Tăng giá» higher than the list price; «Giữ giá» only when no other price stands in the burst, nor one the company offered in the question that the owner only agreed to. More than 20% or a change of status → `review`.
- Which unit: codes in the words are compared with the codes of the units kept. The whole code → `one` when exactly one listing kept has it, else `pick`: a unit for sale and for lease is two listings with one code. Known limit: when a colleague keeps the other of the two, this person still gets `one`, for a listing of their own and with its price in the button. Only the last part, fitting one unit kept: `one` when `elsewhere` is false, `pick` when it is true, since a colleague's unit may end alike. A code that fits none of them → null, for this person only. No code, one unit kept and `elsewhere` false → `one`. Else `pick`, the unit asked last first, then by code.
- `SUGGESTED_BY_STATUS` is checked against `OUTCOMES_BY_STATUS`: nothing in it that a call could not have, `PriceRaised` apart.
- [ ] **Step 1: Failing tests:** `chan`: the case table of AC-2, at least three sentences for each kind, with a machine that answers wrongly on purpose → null each, and the same kinds with a clean sentence → an offer; 15 outcomes × 6 statuses against the 90 cells written beforehand, counted; exactly 20% → `save`, 20.1% → `review`; lease and sale. Pinned: «price cut short», «outcome not allowed for status», «suggested on a listing changed since». `can`: AC-3 with the units of D and of E; the text of either answer holds no code of the other, pinned «other keeper's listing leaked»; two codes with one ending → `pick`, both kept by D or one by D and one by E; four units → four offers; pinned «listing guessed». → FAIL.
- [ ] **Step 2: Implement. Step 3:** → PASS. The sentences of the tests stand in no file of `src/`; a scan says so. **Step 4: Commit** `feat(messaging): turn what was understood into an offer for a unit, or into nothing`

### Task 7: May it run at all

Serves E7, E10. Depends on 5, 6. `independent: false`

**Files:** Create `src/modules/messaging/reply/{reading,release,release-marks,reading-hash}.ts`, `evals/tra-loi-thanh-ket-qua-goi/bam.ts`, `tests/goi-y-tra-loi-dau.test.ts`

**Interfaces — Produces**

```ts
// release-marks.ts: committed facts, both null in what this row delivers until Task 8 fills the first
export const MEASURED: { model: string; words: string; code: string; at: string } | null;
export const TRANSFER_REVIEWED: { by: string; on: string; ownersWord: string } | null;
// release.ts
export type Shut = "no-key" | "not-measured" | "file-not-reviewed";
export function shutBy(of: {
  hasKey: boolean;
  model: string;
  measured: typeof MEASURED;
  reviewed: typeof TRANSFER_REVIEWED;
}): Shut | null;
// reading.ts: the whole path without a database, used by the server and by the measure alike
export function readBurst(
  burst: BurstWords,
  names: Names,
  deps: AskDeps,
): Promise<Reading | null | "failed">;
export const READING_FILES: readonly string[]; // beside the hash
```

- The first true sentence wins, in the order of the design. A mark with an empty name, date or word is no mark.
- `READING_FILES` is written by name: `price-in-text.ts`, `edit-rules.ts`, `redact.ts`, `unicode-numerals.ts`, `src/ai/owner-reply.ts`, and `burst`, `outgoing`, `judge`, `reading` of this folder. Of `company-config/rules.ts` only the text of `fold` is hashed; the rest of that file has nothing to do with reading. A test follows each imported name to the file that defines it, through the public doors and not into everything they export, and names a file missing from the list. Files that hold no reading (`src/ai/llm.ts`, `ask.ts`) stand in a second list with the reason.
- **No later task edits a listed file,** so the paid result of Task 8 stays valid through stages 2 and 3.
- Tests hand marks to `shutBy`. A browser test hands them through `OWNER_REPLY_MARKS`, read only when `NODE_ENV` is not `production`; a test builds the condition both ways.
- [ ] **Step 1: Failing test:** the eight combinations; another model, other words, other code; the constant against the files, with a copy of one file changed by a letter → «measured another version»; the comparison of marks left out → «switch opened without a passing measure»; `TRANSFER_REVIEWED` in the committed file is null, pinned «switch opened without the owner's word on the transfer file»; production ignores the variable. → FAIL. **Step 2: Implement. Step 3:** → PASS. **Step 4: Commit** `feat(messaging): keep reading shut until it is measured and the transfer file is reviewed`

### Task 8: The measure

Serves E10. Depends on 7. `independent: false`

**Files:** Create `evals/tra-loi-thanh-ket-qua-goi/{run,cham}.ts`, `tests/goi-y-tra-loi-cham.test.ts`, `_acceptance/tra-loi-thanh-ket-qua-goi/rang/{chay.sh,doc-bao-cao.ts}`; after the paid run `evidence/{do-may.json,so-lan-do.jsonl,nhan-soi.json}` · Modify `release-marks.ts` (only after a passing run)

- `run.ts` takes each of the 160 messages through `readBurst` and `offersOf`, the same functions the server uses, and writes for every message and round: id, outcome, price, milliseconds, tokens. It never writes the machine's words.
- **The ceiling is held by the program:** `so-lan-do.jsonl` adds up calls and dollars over every run; the program stops before the call that would pass the owner's ceiling (Câu 2: 1,600 calls or 20 USD, whichever comes first). Each call is written down before it is sent, at the most it could cost, and corrected when the answer says what it did cost; a call that never answers keeps the most. A run needs `--loi-chu-kho <id>` and refuses unless that ledger line exists, was decided by the owner and answers Câu 2. Runs against the fake server write to another file. A spent ceiling means stop and ask.
- Tuning uses the odd half only, one round of 80 calls at a time. The even half is not looked at message by message until the full run. The full run is 160 × 3; the report shows both halves apart.
- `doc-bao-cao.ts` (E10) counts again from the single results, never from a total: thresholds of AC-10, 160 × 3, the hash of the messages, the words, the code and the model, the name of the person who checked the labels. Median and slowest time.
- [ ] **Step 1: Failing test:** `cham.ts` over a made-up run: all right → passes; one wrong price, also at a message that must stay silent → «wrong price suggested»; a message left out → «message missing from the run»; another hash → «measured another version»; three silent messages with «Giữ giá» pass, four do not; 68 of 96 pass, 67 do not; no reviewer → refused; the ceiling reached → 0 further requests at the fake server, also when every call times out; an id that is missing, or not the owner's → refused. → FAIL. **Step 2: Implement. Step 3:** → PASS, and one whole dry run against the fake server. **Step 4: Commit** `test(messaging): measure how well a reply is read, inside a ceiling`
- [ ] **Step 5:** Wait for two things: the owner's word on Câu 2, and the labels checked by a person who is not the machine. A corrected label is a ledger line and a new hash.
- [ ] **Step 6:** The paid runs. Not good enough after the ceiling → stop, show the owner the table of answers against suggestions, and start neither stage 2 nor 3 without a word. Good enough → `MEASURED` is filled. **Step 7: Commit** `test(messaging): the measured reading of 160 sample replies`

---

## Stage 2: keeping it, and the inbox · on ZL-3's branch

Before Task 9: merge the branch of ZL-3 as it stands, note its commit in the ledger, and check each **[074?]**, **[076?]** and **[ZL-3?]** below against the code. The list of names went to the coordinator on 25/12 for the sessions of ZL-3 and ZL-5 to confirm; their answer is written here first.

### Task 9: Concepts, permissions, words

Serves E11. Use `/ontology-add`. `independent: false`

**Files:** Create `ontology/entities/{OwnerReplySuggestion,OwnerReplyRecord,OwnerReplyDismissal,OwnerReplyReading}.yaml` with glossary and wiki pages, `wiki/decisions/0107-tra-loi-thanh-ket-qua-goi.md` · Modify `src/modules/listings/{owner-call,listings-http}.ts` (`OWNER_CALL_DOOR_OUTCOMES`, the present fourteen, is what the ordinary door takes), `ontology/entities/OwnerCall.yaml`, `ontology/{actions,relations,labels}.yaml`, `architecture/modules.yaml`; generated files through `make gen`; `contract.md` (`inbox` in `screens:` and its row in Vai × Màn, in the words Notes already fixed)

- `OwnerCall`: `source` (`Call` | `Zalo`), outcome `PriceRaised` «Tăng giá» with the rule that it comes from Zalo only. **Both change what the business means and are named in the pull request.**
- Our own concepts, none from RESO: the suggestion «Gợi ý từ tin chủ nhà», what was recorded from it, who set it aside, and the switch «Gợi ý kết quả từ tin của chủ nhà». Owned by `messaging`, each with a required `companyId`. The count of calls is no concept, as in the import.
- Actions `readOwnerReply`, `recordOwnerReply` (ListAgent, own), `setReplyReading` (CompanyAdmin, company).
- [ ] **Step 1:** Write them; the decision page, one page: what leaves and what never does; two marks; the unit is worked out at reading; why the redaction rule is reached through the import's door; the narrow question of Câu 1.
- [ ] **Step 2:** `tests/ghi-cuoc-goi-mo-hinh.test.ts` pins fourteen outcomes: it now asks for fifteen in the model and fourteen at the ordinary door. `make gen && make ontology` → green. **Step 3: Commit** `feat(ontology): a call result that comes from an owner's message`

### Task 10: The migration and the facts of the units

Serves E2, E3, E5, E6, E8, E9. Use `/new-migration`. Depends on 9. `independent: false`

**Files:** Create `db/migrations/085_tra_loi_thanh_ket_qua_goi.sql`, `src/modules/listings/reply-units.ts`, `tests/db/goi-y-tra-loi-bang.db.test.ts` · Modify `src/modules/listings/{owner-call,owner-calls,server}.ts`, `tests/db/isolation*`, the list of privileged functions

```sql
owner_reply_suggestions (id uuid pk, company_id, conversation_id, from_seq bigint, to_seq bigint,
  state text check (state in ('reading', 'none', 'failed', 'suggested')), reads smallint check (reads between 1 and 2),
  started_at timestamptz, outcome text null, price bigint null, price_bare numeric null,
  recorded_to_seq bigint null, created_at, -- the last line there was when a unit was recorded; says nothing of which unit
  unique (conversation_id, to_seq), foreign key (company_id, conversation_id) references conversations on delete cascade)
owner_reply_records (company_id, conversation_id, suggestion_id, listing_id, call_id uuid null, outcome text, price bigint null, edited boolean,
  recorded_by uuid, recorded_name text, recorded_at timestamptz, primary key (suggestion_id, listing_id),
  foreign key (company_id, conversation_id) … on delete cascade, -- first: see the order of locks in Task 12
  foreign key (company_id, suggestion_id) … on delete cascade, foreign key (listing_id, company_id) … on delete cascade)
owner_reply_dismissals (company_id, suggestion_id, user_id, at, primary key (suggestion_id, user_id), … on delete cascade)
owner_reply_call_days (company_id, day date, calls integer, primary key (company_id, day))
owner_reply_switches (company_id primary key, reading boolean, changed_by uuid, changed_name text, changed_at timestamptz)
alter table owner_calls add column source text not null default 'Call' check (source in ('Call', 'Zalo'));
  -- the check on outcome replaced with 'PriceRaised' added; and: outcome <> 'PriceRaised' or source = 'Zalo'
app.owner_has_unit_elsewhere(p_contact uuid) returns boolean   -- Câu 1
```

- `app.owner_has_unit_elsewhere`: owned by the identity role, which already reads the columns it needs (028). It answers only for an owner of a unit the person keeps, in their own brokerage; for anyone else it raises 42501. Yes or no: no unit, no code, no name, no count. Any unit not removed counts, whatever its status. If the owner says no to Câu 1, the function is left out, `elsewhere` is always true, and AC-1 and AC-3 are changed by him first.
- Row rules: company, forced; then by permission. Suggestions and dismissals: `readOwnerReply` is `own` and the conversation is readable; a dismissal is one's own. Records, by their own `conversation_id`: read by who keeps that listing, or who recorded it, or whoever the conversation is given to **[074?]**, or `viewConversations` at company width; written in one's own name for a listing one keeps; `call_id` and `edited` changed only on one's own record. `recorded_to_seq` is changed on the suggestion by whoever may read it. Days: counted with `readOwnerReply`, read also with `setReplyReading`, or the admin would never see that the day is spent. Switch: read by whoever may read a conversation, written by `setReplyReading`.
- Grants to `quy_hang_app` only, and only the columns that change. **The messaging role gets none**; the suite says so for all five tables.
- `readReplyUnits(client, contactId): Promise<UnitFacts[]>`: units the person keeps of this owner, still linked; `changedAt` as G2 says.
- `recordOwnerCall` takes `source`, default `Call`; readers of outcomes (`today-queue`, `today-read`, `history`, `call-copy`) take `PriceRaised` as they take a lowered price.
- [ ] **Step 1: Failing tests:** two keepers claim one burst at once → one row; twenty claims with one call left → one; a second record of the same suggestion and unit refused by the table; a unit of another brokerage; every role × five tables; erasing A → 0 rows of this kind, the call stays and no column of it leads to a conversation or a contact, pinned «still linked to a person»; T, Q and the assignee read a record without reading a suggestion's unit; the narrow question for one unit, two units one of them nobody's, one removed, an owner of somebody else → 42501; confirmation from Today after the message → `changedAt` later; `PriceRaised` with `Call` refused. Isolation: a case for each table, pinned «row level security missing». → FAIL.
- [ ] **Step 2: Implement.** Try the file on a fresh database and on one stopped before it. **Step 3:** → PASS. **Step 4: Commit** `feat(db): keep what was understood of a reply, never its words`

### Task 11: The reading door

Serves E1, E2, E3, E6, E7, E8. Depends on 10. `independent: false`

**Files:** Create `src/modules/messaging/reply/{store,switch}.ts`, `src/modules/messaging/reply-http.ts`, routes `conversations/[id]/reply/route.ts` (POST) and `conversations/[id]/reply/dismiss/route.ts`, `reading/route.ts` (GET, PUT), `tests/db/goi-y-tra-loi-doc.db.test.ts` · Modify `src/modules/messaging/{conversation,conversation-store,server,index}.ts`

| Door                                    | Action                                    | Answers                                                              |
| --------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------- |
| `POST conversations/[id]/reply`         | `readOwnerReply`                          | `{suggestion: SuggestionView \| null, again?: ms}`                   |
| `POST conversations/[id]/reply/dismiss` | `readOwnerReply`                          | body `{suggestionId}`                                                |
| `GET`, `PUT reading`                    | `viewMessagingChannel`, `setReplyReading` | `{on, by?, since?, shut: Shut \| null, spent: boolean}`; body `{on}` |

- `ConversationView` gains `recorded: {listingId, unitCode, outcome, price, by, at}[]` and `unkept: {listingId, unitCode, way: "claim" \| "change" \| "ask-lead"}[]`. Both come with the conversation, without a call to the machine. `recorded` follows the design's table: a person who recorded and no longer keeps the unit does not get the line. `unkept` is empty unless all three hold: reading is on and not shut, the owner wrote within 3 days, the unit can be claimed by the rule of «Nhận căn». With reading off the screen is as before this row. No note and no floor is selected, so none can be sent, pinned «call note leaked».
- Order of the reading door: marks and switch; the lock **[076?: `app.messaging_lock`; whether the API role may call it is checked against the code]**; `burstOf`; units kept and not changed; an existing row for this burst; then in one short transaction claim and take a call of the day; commit; `readBurst`; write the end where the row is still this claim. A failed one is claimed once more at a later opening.
- The conversation itself never waits for this door: the screen asks for it apart. `again` tells when silence is over, and comes back every second while any claim is under 30 seconds old, the same person's included, so a second screen gets the suggestion too.
- Turning the switch on asks `shutBy` again on the server. Turning it off always works. Off, or shut: the door answers null and touches nothing.
- [ ] **Step 1: Failing tests** with the fake server: 1 call for two people and two screens, pinned «read twice»; five failures → 2 calls; 20 openings with 1 left → 1, pinned «over the daily cap»; a claim left behind 31 seconds ago → read once more, then never; each of the six people without a unit → refused, 0 calls; a locked conversation and a stranger → 0 calls, pinned «suggested in a locked conversation»; a new brokerage → off, pinned «reading on for a new company»; marks taken away while on → 0 calls, off still possible, marks back → 0 calls; dismissed for D, there for E; unkept units by role, and none with reading off, with a reply 4 days old or a unit sold; E opens first after D recorded → the call holds only the new words; two openings during one slow call → both end with the suggestion; a conversation that waits for the machine → «thread waits for the model». → FAIL. **Step 2: Implement. Step 3:** → PASS. **Step 4: Commit** `feat(messaging): read a reply when its keeper opens the conversation`

### Task 12: The recording door

Serves E4, E5, E8. Depends on 11. `independent: false`

**Files:** Create `src/modules/listings/save-change.ts`, `src/modules/messaging/reply/record.ts`, route `conversations/[id]/reply/record/route.ts`, `tests/db/goi-y-tra-loi-ghi.db.test.ts` · Modify `src/modules/listings/{listings-http,save-door,server}.ts`

```ts
// listings: the transaction body of listings-http.ts, moved as it is
export function saveChange(
  c: DbClient,
  who: SaveActor,
  input: SaveInput,
  options: ChangeOptions,
): Promise<SaveOutcome>; // today's `Outcome`, renamed
// messaging
type Press = { suggestionId: string; listingId: string; version: number } & (
  | { as: "offered"; outcome: Reading["outcome"]; price: number | null }
  | { as: "edited"; change: CallChange }
);
type Pressed =
  | { recorded: RecordedLine } // now, or before with the same content
  | { recordedBefore: RecordedLine } // before, and this edit differs
  | { notRecorded: "newer" | "changed" | "not-keeper" | "locked" }
  | { refused: "not-ready"; missing: ReadyCondition[] } // as the save says it today
  | { refused: "invalid"; why: unknown };
```

- **Step 0, a commit of its own:** `saveChange` moves out of the handler with no other change; every test of calls and edits stays green untouched. `refactor(listings): let another module save a call in its own transaction`.
- One transaction, in this order: is this unit of this suggestion recorded already, by this person or as they may read it → answer that, before any question about the conversation, the unit or the lock; the person keeps the unit and the owner is still on it; insert the record, `on conflict do nothing`, and when nothing went in read what is there; the burst is still the last one (courtesy counts as Task 4 says); the lock **[076?]**; `offered` equals what `offersOf` gives now; `saveChange` with source `Zalo` and the version seen; the call's id into the record, `recorded_to_seq` into the suggestion. Anything refused rolls all of it back.
- **Order of locks:** conversation, suggestion, listing. The insert takes the conversation first, through its first foreign key, so an erasure waits for the press or the press finds the conversation gone. No row of a suggestion is locked before it. The transaction never calls `app.messaging_state`, which locks the channel. The migration says in a comment that the order of the three foreign keys matters. When the erasure wins, the insert fails with 23503 and is answered as a conversation that is not there. A deadlock the database still reports is tried once more.
- A press names a suggestion, a unit and a version. A unit that is not an offer of this suggestion for this person is refused, whatever the body says, pinned «recorded on another listing».
- `edited` takes any outcome of the unit's status and `PriceRaised`, a price, details and a note. The server sets «đã sửa» by comparing what was saved with the offer: «Xem lại rồi ghi» saved as suggested is not edited. The ordinary door refuses `PriceRaised` with 400.
- [ ] **Step 1: Failing tests:** nothing pressed → 0 rows, pinned «recorded without a press»; the source in the call and in the history, pinned «source lost»; the unit changed in between, pinned «recorded on a changed listing»; recorded, connection lost, unit given to E, «Ghi lại» → `recorded`; «Chủ bán lại» on a unit that is not complete → `not-ready` with what is missing; erasing A during a press, both orders → both end, 0 suggestions left; each outcome pressed here and by hand on two equal units → the same price, status, confirmation and history, source apart, pinned «not confirmed like a call»; 20 presses at once → one row, pinned «recorded twice»; the four things in between → 0 rows and the right reason; recorded, then a new message, then again → `recorded`, pinned «said not recorded after recording»; kept, then edited to 4.1 billion → `recordedBefore`, price unchanged; unit 1 then unit 2, with and without «ok em»; the four calls of D in AC-8; a lead who keeps, an assignee who keeps, pinned «keeper refused by role»; no note. → FAIL.
- [ ] **Step 2: Implement. Step 3:** → PASS, with `tests/db/ghi-cuoc-goi*.db.test.ts` green. **Step 4: Commit** `feat(messaging): record what an owner wrote, at one press`

### Task 13: The switch on the brokerage's Zalo page

Serves E7, E11. Use `inventory-ui`, `reui`. Depends on 11. `independent: true`

**Files:** Create `src/modules/messaging/ui/reading-switch.tsx` with its test · Modify `src/app/(app)/settings/zalo/page.tsx`, `ui/{index,copy}.ts`, `design/screens/company-zalo.yaml`

- [ ] **Step 1: Failing test:** the four states of `company-zalo` in the state table, the four sentences letter for letter, pinned «state sentence differs»; on and shut → switch and sentence, off works; shut and off → the sentence in the switch's place, no dimmed switch; a press that fails puts the switch back and says so. → FAIL. **Step 2: Implement** with the store's `Switch`. **Step 3:** → PASS. **Step 4: Commit** `feat(settings): let the company admin turn reading of replies on and off`

### Task 14: The block in the inbox

Serves E1, E3, E4, E5, E11. Use `inventory-ui`, `reui`. Depends on 12. `independent: true`

**Files:** Create `src/modules/messaging/ui/reply/{reply-block,use-reply,copy,reply-save-door}.ts(x)` with tests · Modify `ui/inbox/conversation-pane.tsx` (one place under a line), `src/modules/listings/ui/record-parts/{call-result,call-mode-rules,call-copy,history}.ts(x)`, `design/screens/inbox.yaml`

- `ReplyBlock({ conversationId, view, onRecorded })` draws every line `ST-inbox-suggest-*` of the state table. Its data comes from `useReply`: asks the reading door when the owner's last line changes, when `again` is over, when the tab comes back. Every answer carries the conversation and the suggestion it is about and changes nothing else.
- `CallResultPanel` gains `initialPrice` and `raise` (one more choice, «Tăng giá»); without them it is as today. «Sửa» and «Xem lại rồi ghi» open it with `reply-save-door`, a `ListingSaveDoor` that posts to the recording door.
- A press keeps its own state: «Đang ghi…», «Đã ghi», unsure, newer, changed, not the keeper, locked, failed. «Ghi lại» sends the same press again.
- [ ] **Step 1: Failing tests:** each state's sentence, letter for letter, pinned «state sentence differs»; `not-ready` and `invalid` shown in the panel with the messages it has today; arriving while typing → text and focus stay, pinned «focus stolen»; scrolled up → position stays; a late answer after changing conversation, 3 seconds on the fake clock → nothing moves; keyboard order and the group's name; recorded → focus on «Đã ghi»; four units → three buttons and «Căn khác» with the fourth; the panel without the new settings: its present tests untouched. → FAIL. **Step 2: Implement. Step 3:** → PASS.
- [ ] **Step 4:** Look at 360, 414, 1024, 1440, light and dark, beside the frames shown at the scope gate. **Step 5: Commit** `feat(inbox): offer an owner's reply as a call result`

---

## Stage 3: Today, and the whole · on ZL-5's branch, then `main`

### Task 15: The same block in Today's drawer

Serves E1, E4, E11, E12. Use `inventory-ui`, `reui`. Depends on 14. `independent: false`

**Files:** Modify `src/modules/messaging/ui/ask/ask-body.tsx` **[ZL-5?]**, `src/modules/workspace/ui/today-screen.tsx`, `src/modules/messaging/reply/store.ts` (the unit asked last, from `conversation_entries.listing_id` **[078?]**), `design/screens/today.yaml`

- One drawer at a time: «Sửa» closes the drawer and opens the result panel, filled in; closing it goes back to the row. Recording takes the row away when the drawer closes, by Today's own rule. No row gets a new button.
- [ ] **Step 1: Failing tests:** the same suggestion in both places from one call; the row leaves after closing, not under the reader; the buttons of a row are those of ZL-5; the unit asked last comes first. → FAIL. **Step 2: Implement. Step 3:** → PASS, `tests/hom-nay-*` untouched, `config:executors.design.khuon` without «lệch:». **Step 4: Commit** `feat(today): the reply's result beside the question that was asked`

### Task 16: Whole-path tests and the grading command

Serves every eval. Depends on 13, 15. `independent: false`

**Files:** Create `tests/e2e-db/goi-y-tra-loi-*.spec.ts`, `tests/e2e/goi-y-tra-loi.spec.ts`, `_acceptance/tra-loi-thanh-ket-qua-goi/rang/{pha.mjs,playwright.config.ts}` · Modify `rang/chay.sh`, `tests/zalo-khong-gui.test.ts`

- [ ] **Step 1:** One spec for each of E1 to E9, on the world of the inbox, with the fake Zalo and the fake Claude. E6 compares the time of a thread with reading on and off. E9 searches the server's and the service's log.
- [ ] **Step 2:** E11: 21 lines of the state table × four widths, light and dark, the number of lines asserted; keyboard only; axe 0. `chay.sh anh` for E11U.
- [ ] **Step 3:** `tests/zalo-khong-gui.test.ts`: no file of `reply/` reaches `placeTask`. The public shapes of `sharing` hold no source, outcome or suggestion.
- [ ] **Step 4:** `pha.mjs` breaks a copy for every message under «Chiều đỏ» and asks for exactly that one; a break that stays green fails the command. `chay.sh` runs each case's files whole and stops when a `goi-y-tra-loi-*` test is not on its list.
- [ ] **Step 5:** With a machine turn: E1 to E9, E11, E12 → exit 0; E10 reads the report. If any file of `READING_FILES` changed since Task 8, reading is shut and the measure runs again **inside the same ceiling**; a spent ceiling means the owner is asked. **Step 6: Commit** `test(messaging): prove a reply from the message to the recorded result`

### Task 17: Finish

- [ ] `make log`, wiki pages, `/verify`; one fresh reviewer reads the whole branch with Review Focus in hand; findings fixed.
- [ ] With machine turns: `make test`, `make check`, `make e2e`; the contract to `implemented`; a table of every eval with its exit code on that commit before a round is asked for.
- [ ] The evidence card says in plain words: reading is off everywhere and cannot be switched on; what was measured and on which messages; that the sample messages were written by a machine; what still gets past the mask.
- [ ] Records made stale are counted and pinned again in one run when the coordinator says this row is first in the merge queue.

## How it is carried out

Stage 1: one implementer, a fresh reviewer at the end of Task 7, before any money is spent. Stage 2 and 3: one implementer; it touches the store, the pane and the result panel others have just changed. A fresh reviewer reads the branch after Task 12 and again before grading.

## Where each criterion is built

AC-1: 4, 6, 11, 14, 15 · AC-2: 2, 4, 6, 10 · AC-3: 6, 10, 11, 14 · AC-4: 6, 12, 14, 15 · AC-5: 4, 12, 14 · AC-6: 5, 11 · AC-7: 3, 5, 7, 11, 13 · AC-8: 10, 11, 12 · AC-9: 5, 10, 16 · AC-10: 2 to 8 · AC-11: 9, 13, 14, 15, 16 · whole path: 16
