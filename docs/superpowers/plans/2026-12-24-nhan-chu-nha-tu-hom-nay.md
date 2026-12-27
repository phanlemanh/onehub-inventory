# ZL-5 Messaging an Owner from Today — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On a row of Today a list agent presses «Nhắn», changes the question already written, presses «Gửi» once, and reads the owner's answer on that same row.

**Architecture:** A message remembers the unit it asks about: one column on the inbox's entries, written with the message by the function that places it. The mark on a row, the order of a frame and the inbox's next task are pure rules over what is already stored. The drawer is Today's result panel with the inbox's own write box and ZL-4's own person block inside; whether it shows a write box is the answer of the function that accepts the message.

**Tech Stack:** TypeScript on Node 24, Next.js 16 route handlers, React 19, Postgres with forced RLS, zod, Base UI and ReUI, Vitest, Playwright.

**Spec:** `_acceptance/nhan-chu-nha-tu-hom-nay/design.md` · `contract.md` · `evals.yaml`, same folder. The executor reads all three, and before Task 8 also ZL-4's plan (`docs/superpowers/plans/2026-12-24-so-co-zalo-va-ket-ban.md`) and ZL-3's (`docs/superpowers/plans/2026-12-24-hop-thu-giao-va-quyen.md`).

## Read against

- ZL-2: real code, pull request 430 at `eca68132a`. Not in `main` yet. Today: real code in `main` at `186080397`.
- ZL-4: only its plan, pull request 431 at `7c140030d`; migration 073 does not exist: **[073?]**. ZL-3: only its plan: **[ZL-3?]**. NQ-B: function names, no code: **[NQ-B?]**. Each marked line is checked against `main` before the code that leans on it.
- The draft description of 073 arrived on 24/12 at 23:15 through the coordinator (never run on Postgres; two parts still wait for the owner: what the messaging role may do on `messaging_relations`, and `messaging_contact_removed`). A lookup that finds nobody is written by the contact, not on the row of the conversation: Task 8 reads the finished lookups too.

## Global Constraints

- No code before the coordinator says which rows are in `main`. Nothing is built on another row's branch. **This branch is merged after ZL-3's**: its migrations have higher numbers and copy functions ZL-3 changes.
- Migrations take the two next free numbers after ZL-3's, 078 and 079 as things stand; decision page `0104`. A migration is committed once, when its task is green, and never edited after that (`.claude/hooks/guard-edits.sh`); a mistake found later is a new file.
- **Migration numbers follow the order of arrival** (coordinator, 24/12). Staging applies a file when it arrives, a fresh database in name order; so of two rows that replace the same function, the one that reaches `main` later carries the higher number, and copies the body `main` then has. Held: 078 and 079 for this row, after ZL-3's 074 to 077; 080 for ZL-7. **The order is ZL-3, ZL-5, ZL-7** (the MacBook agreed, 24/12). If ZL-7 is finished before ZL-5, those two settle their own order again; ZL-3 is first in every case. ZL-7 also replaces `messaging_place_task` and `messaging_refusal`, and also puts a unit on a line of `conversation_entries`: the unit of the card that was sent. Ours is the unit the message **asks about**, and only that one marks a row of Today. They are two columns (agreed with the MacBook, 24/12), so a card that was sent never counts as a price that was asked. The numbers are checked against `main` again before the merge; a committed file is not renamed.
- **SP-1:** the new column stays inside a table that already has forced RLS; the unit, the owner and the conversation are of one company; own case in the isolation suite. **SP-3:** one press, one message, one owner. Enter makes a new line in this drawer. Nothing sends, looks up or invites by itself, and nothing sends again by itself. No row can be ticked. **SP-4:** the customer page imports nothing of `messaging`. `PRODUCT-INVARIANTS.md`, `governance/` and `.github/workflows/` are not touched.
- **No new row in the permission table.** Sending is `sendMessage` and reading `viewConversations`, both with one more condition: the person keeps this unit. Today's doors answer list agents only.
- **The lock ZL-2 set is opened at one point.** A first message goes only when the last lookup said «friend» on the brokerage's present Zalo account, the owner's number has not changed since, and the person who presses keeps a unit of that owner. Everything else stays refused in the database.
- Sentences word for word from the state table of `design.md`. One that ZL-2, ZL-3 or ZL-4 has is imported from `src/modules/messaging/ui/inbox/copy.ts` or `ui/person/copy.ts`. A line stands where a button cannot work; no dimmed button.
- The written question is built from four things only: the brokerage's name, the unit code, the list price, sale or rent. No name of a person, no floor price, closing price, note, or number of days.
- Values: Today asks again every 15 seconds while something is being sent or waited for, and stops while the tab is hidden; an answer shows within 60 seconds. The two counts at the top of Today never move because of a message.
- **Files other rows hold** (MacBook, 24/12): all of `src/modules/messaging/**`, its doors and the inbox screen until ZL-4 is in `main` (26 or 27/12), then ZL-3, which comes before this row. By ZL-4's plan `ontology/{actions,relations,labels}.yaml`, `architecture/modules.yaml` and `listings/{kept-units,server}.ts` as well. Every file of `src/modules/contacts/` is asked for through the coordinator, also afterwards. `listings/today-queue.ts` is free now; `listings/index.ts` is ZL-2's until it is in `main` (evening of 25/12).
- Test data is `[Tên]`, `0900 000 0xx`. Tests move stored times; none waits. Database tests, browser tests and `make check` need a machine turn; a whole `tests/db` run uses at most three workers.

## Review Focus

1. The person answered the owner in the inbox, or the owner wrote about something else: the row still says «Chủ nhà đã trả lời», because nobody can know what the words are about; it never says it a second time as news. (Tasks 2, 5)
2. The list price changes, or a colleague confirms it, while the drawer is open: the text already changed by the person stays; an untouched text follows the new price, and nothing old is sent without being seen. (Task 6)
3. The unit's price was set at the same second as the message: the message belongs to the new round, not to the old one. (Task 2)
4. A unit with three owners, one erased and one without a number: only those with a number can be chosen, and the mark still counts the one who was asked and later lost the number. (Tasks 2, 6)
5. A message over the inbox's limit of 2,000 characters pasted into the box, or only spaces and line breaks: refused at the box with the inbox's own sentence, the text stays, no call. (Task 6)

## What the real code says about the contract's assumptions

- **G1** holds: `placeTask` and `readTask` take and answer one message from any screen; the message is written inside `app.messaging_place_task`, so the unit has to go through that function.
- **G2** holds and is one line: `app.messaging_refusal` answers `never-wrote` when `last_in_seq` is empty. It is asked at the press and again at the grant.
- **G3** **[073?]** as ZL-4's plan writes it: `readRelations(client, contactIds)` and `readZaloOffer(client)` from `messaging/server`, inside the caller's own `withCompany`, only for owners of units the person keeps.
- **G4** holds: `WriteBox`, the entries and their copy are components of `ui/inbox/`. `WriteBox` sends on Enter and always has a note tab, so it needs two settings, not a second box.
- **G5:** ZL-3 widens who reads a conversation. Today is not widened: its doors ask for the unit itself.
- **G6:** `conversation_entries`, `conversations` and `messaging_tasks` are real; `messaging_relations` is **[073?]**.
- Not in the contract: `last_entry_at` and `isWaiting` of the inbox are not used for the mark, because they speak of the whole conversation and not of the message about this unit.

## Decisions made while planning

- **The unit is a foreign key together with the company.** ZL-2 has none to `contacts` and `company_members`, because those are locked by long transactions that then wait for the channel. A message only needs the listing's key; the transactions that lock a listing whole (`listings-http.ts`, `create.ts`, `photos-server.ts`) never touch the channel, so here the wall can stand in the table itself.
- **One function says what may be sent.** `app.messaging_may_send` answers for reading what `app.messaging_refusal` would answer at the press. The drawer draws a write box when and only when it answers nothing. The screen has no rule of its own about friends, locks or numbers.
- **The mark is worked out at reading,** from every message about the unit since its round began. Nothing is written when a call is saved, a unit changes hands or an owner is erased.
- **A reply counts only after a message that left,** or may have left. An owner who writes after a message that did not go has not answered it.
- **The next tasks of the inbox have a door of their own,** asked when the inbox opens, when the tab comes back and after a saved call, not every 15 seconds. The inbox's own answer therefore never carries a task, so there is nothing to hide from a team lead, an admin or an assignee.
- **«Gửi lại» names the message it repeats.** The unit is copied from that message in the database, and the keeper is asked there. Without that name it is an ordinary new message and belongs to no unit.
- **Deadline: 31/12** for this row, with the rest of the Zalo work and what it stands on (owner, «Chốt 31/12»; the coordinator, 24/12: both rows are in it). The roadmap session expects this row on 28/12, morning to noon. The Timebox line of `opportunity.md` stays empty, as it was on the card the owner approved.
- **Written on top of the row before it** (owner, 24/12 at 21:44, in the roadmap session: «Chốt 31/12», the choice that says «cho viết chồng»; the milestone is 31/12). So Tasks 3 to 9 may be written on ZL-3's branch once that holds its migrations, on this machine only; they are graded and pushed when ZL-3 is in `main`. ZL-3 first, this row after it.
- **Before that word, everything but the rules waited for ZL-3 in `main`.** Tasks 3 to 9 change the files and functions ZL-3 changes, and ZL-3 is merged after ZL-4, so by then all four rows are there: 078 and 079 are written once, on the bodies `main` has, without a draft. What the earlier start costs: whatever ZL-3 changes late is changed here again. The guard `tests/ham-thay-khong-mat-dong.test.ts` **[ZL-3?]** holds that no line of theirs is lost.
- **«Friend» means that the last lookup said so.** ZL-4 leaves the relation as it was when a later lookup finds nobody, and takes the answer to an invitation as friendship too **[073?]**. The first message asks for more: Zalo said «friend» in the very last lookup. Where the two differ, the drawer keeps «Tìm trên Zalo», so there is always a way on.

## What can run first

| Part                                                                            | Needs in the product | Starts              | Tried in full                                    |
| ------------------------------------------------------------------------------- | -------------------- | ------------------- | ------------------------------------------------ |
| The written question and the start of a round (Task 2, first half)              | Today's code only    | with ZL-2 in `main` | at once: new files and `roundStart`, no database |
| Concepts, the mark, the order (Task 1; Task 2, second half)                     | Today's code only    | with ZL-4 in `main` | at once, no database                             |
| Column, one unit one message, doors, isolation (Tasks 3, 4)                     | ZL-2                 | with ZL-3 in `main` | in stage 2, before any screen                    |
| Today's buttons and marks, the drawer, inbox tasks, «Mở Hộp thư» (Tasks 5 to 7) | ZL-2, NQ-B           | with ZL-3 in `main` | in stage 2, for owners who have written before   |
| First message to a friend, looking up and inviting in the drawer (Task 8)       | **ZL-4**             | after Task 6        | in stage 3                                       |
| Merge lock, reminder, «Gửi lại» for others, team lead's button (Task 9)         | **ZL-3**             | after Task 8        | in stage 3                                       |
| Grading round, real Zalo, merge (Tasks 10, 11)                                  | all four             | last                | E2, E7, E8 and E10 name ZL-3 or ZL-4             |

Tasks 3 to 7 need only ZL-2 and NQ-B to work, but they change files ZL-3's Tasks 4 to 9 change too, so they come after that row and not beside it. Task 2 is the work that fills a wait, in two halves: `ask-sentences.ts` and `roundStart` lie outside every file another row holds; `ask.ts` lies in `src/modules/messaging/`, and `ask-order.ts` reads its type, so both wait for ZL-4. `listings/today-queue.ts` and `listings/index.ts` were not in the MacBook's answer: asked for before the first half begins.

## Order

| Stage                             | Tasks            | May start                                          |
| --------------------------------- | ---------------- | -------------------------------------------------- |
| 1a · the question                 | 2, first half    | ZL-2 in `main` and the coordinator assigns the row |
| 1b · rules                        | 1 → 2, the rest  | ZL-4 in `main`                                     |
| 2 · the message, Today, the inbox | 3 → 4 → 5 → 6, 7 | ZL-3 in `main`, so ZL-2, NQ-B and ZL-4 too         |
| 3 · the first message             | 8 → 9 → 10 → 11  | stage 2 done                                       |

## Files

| File                                                                                                   | What it is for                                                            |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `db/migrations/078_tin_hoi_ve_can.sql`                                                                 | the unit of a message, its wall, what may be sent                         |
| `db/migrations/079_nhan_chu_nha_dau_tien.sql`                                                          | the one point where a first message opens                                 |
| `src/modules/messaging/ask.ts`                                                                         | pure: the mark of a unit                                                  |
| `src/modules/messaging/{ask-store,ask-http}.ts`, `src/app/api/v1/messaging/{asks,next-tasks,talks}/**` | reading marks, the drawer, sending, next tasks, the way to a conversation |
| `src/modules/listings/today-queue.ts`, `today-read.ts`                                                 | `roundStart`, and Today read for another module                           |
| `src/modules/workspace/{ask-sentences,ask-order}.ts`                                                   | pure: the written question, the order of a frame                          |
| `src/modules/workspace/ui/{today-screen,today-row,use-asks}.tsx`                                       | the button, the mark, asking again                                        |
| `src/modules/messaging/ui/ask/*`                                                                       | the drawer's inside                                                       |
| `src/modules/messaging/ui/inbox/{next-task,task-filter}.tsx`, `ui/open-inbox.tsx`                      | tasks in the inbox, «Mở Hộp thư»                                          |
| `src/app/(app)/page.tsx`, `today/source.ts`                                                            | puts messaging beside Today                                               |
| `tests/nhan-chu-nha-*`, `tests/db/nhan-chu-nha-*`, `tests/e2e-db/nhan-chu-nha-*`                       | the tests                                                                 |
| `_acceptance/nhan-chu-nha-tu-hom-nay/rang/*`                                                           | the grading command, the trial with the real Zalo                         |

---

## Stage 1: the rules

### Task 1: Ground, concepts, the home pattern

Serves E11, E13. Use `/ontology-add`. `independent: false`

**Files:** Modify `contract.md`, `chung-minh-man.md` (adds `inbox`), `ontology/labels.yaml`, `architecture/modules.yaml` (`workspace` gains `messaging`), `design/patterns/trang-chu.md`, `design/structure.yaml` · Create `duong-nen.md`, `wiki/decisions/0104-nhan-tu-hom-nay.md`

- [ ] **Step 1:** Merge `origin/main`. Compare every name this plan takes from 072, `src/modules/messaging/` and Today with `main`; a different name is corrected here, a different meaning goes to the coordinator. `make coverage-matrix` → 0 problems for this record. With a machine turn: the baseline run into `duong-nen.md`.
- [ ] **Step 2:** No new entity, no new action. The unit a message asks about, and its relation to `Listing`, go in with 078 (Task 3), not here: ZL-2's «mo hinh khop bang» compares the ontology with the table. Labels «Nhắn», «Mở Hộp thư», «Việc kế», at most 17 characters.
- [ ] **Step 3:** The slot `one-button` of `trang-chu.md`: «một nút ghi việc, kèm nhiều nhất một nút nhắn», citing the owner's words at the scope gate (24/12, layout A of Hỏi-1).
- [ ] **Step 4:** Decision 0104, one page: `workspace` stands on `messaging`; the unit on the message; the mark as a rule; the one point where the first message opens; next tasks behind their own door.
- [ ] **Step 5:** `make gen && make ontology` → green. **Step 6: Commit** `docs(today): settle where the message button stands and what it rests on`

### Task 2: The mark, the order, the question

Serves E3, E5, E6, E7. `independent: true`

**Files:** Create `src/modules/messaging/ask.ts`, `src/modules/workspace/{ask-sentences,ask-order}.ts`, `tests/nhan-chu-nha-cau-san.test.ts`, `src/modules/messaging/ask.test.ts`, `src/modules/workspace/ask-order.test.ts` · Modify `src/modules/listings/{today-queue,index}.ts`

**Interfaces — Produces**

```ts
// listings
roundStart(listing: Listing, marks?: ReminderMarks): string | null; // the latest of priceSetAt, lastConfirmedAt, statusSince, answeredAt

// messaging
type Ask = { contactId: string; name: string; seq: number; at: string; delivery: "sending" | "delivered" | "not-sent" | "unclear"; why?: string };
type Reply = { contactId: string; seq: number; wroteAt: string; body: EntryBody; text?: string };
type AskMark =
  | { kind: "replied"; at: string; reply: Reply; from: string | null }  // from: the name, when the unit has several owners
  | { kind: "sending" | "waiting" | "unclear" | "not-sent"; at: string };
markOf(asks: readonly Ask[], replies: readonly Reply[], start: string | null, owners: number): AskMark | null;

// workspace
type AskTask = "price" | "pending" | "hold";
askSentence(facts: { company: string; unitCode: string; transaction: TransactionKind; listPrice: number | null; task: AskTask }): string;
askSentenceFor(row: TodayItem | TodayReminder, company: string, transaction: TransactionKind): string; // the only one that sees the whole unit; "" when it has no number
byAsk<T extends { listing: Listing }>(items: readonly T[], marks: Readonly<Record<string, AskMark>>): T[];
```

- An ask is of this round when `at >= start`. One refused with `unit-moved` is not counted at all: for whoever keeps the unit now it was never sent.
- First match wins: an owner wrote after one of their asks that is `delivered` or `unclear` (`seq` later **and** `wroteAt` later) → `replied`, with the newest reply; the newest ask is `sending` → `sending`; any is `delivered` → `waiting`, with the time of the newest delivered; else the newest of the rest.
- `byAsk`: replied, then everything not named here, then `waiting`; inside each group today's order stands.
- The text of an owner is shown on one line; a picture, file or voice as the inbox's sentence for it. The price in the question is written by `formatMoney` as on Today.
- **No stored listing says it is a lease.** The product has the word (`TransactionKind`, `sale` or `lease`) and no column for it; row 14b wrote the same limit down. The eight lease sentences are held by the rule's test; Task 6 passes `sale`, as the comparables do, and the evidence card says so.
- **Two halves, two commits.** First half, written 24/12 on a local branch, on files nobody holds: `roundStart` with `tests/nhan-chu-nha-moc.test.ts`, `ask-sentences.ts` and `nhan-chu-nha-cau-san.test.ts`. `listings/index.ts` needed no line: it already exports the whole of `today-queue.ts`. Commit `feat(workspace): write the question to an owner from four things`. Second half after ZL-4 and Task 1: the rest.
- [ ] **Step 1: Failing tests,** `ask.test.ts`: every row of the design's table «Đang ở → chuyện xảy ra»; two owners, the first one answers after the second was asked → `replied` with the first one's name («earlier owner reply hidden»); an answer, then an ask that was refused → `replied`; a message before the ask, also one that arrives late with a later `seq` → not a reply («old message counted as reply»); «Không nghe máy» leaves `start` → the mark stays; a new round → null («stale mark in a new round»); ask at exactly `start` → counted; reply after an ask that did not go → no reply; `unit-moved` → null; an owner who is no longer on the unit but was asked → counted.
- [ ] **Step 2: Failing tests,** `nhan-chu-nha-cau-san.test.ts`: four reasons × sale and rent × with and without a price, sixteen sentences typed out from the table the owner chose; the sample unit carries marker strings in closing price, floor price, note, keeper, owner, days → 0 in every sentence. `ask-order.test.ts`: order in both frames, and the frame's counts equal before and after.
- [ ] **Step 3:** `npx vitest run src/modules/messaging/ask.test.ts src/modules/workspace/ask-order.test.ts tests/nhan-chu-nha-cau-san.test.ts --coverage.enabled=false` → FAIL. **Step 4: Implement. Step 5:** → PASS, and `tests/hom-nay-luat.test.ts`, `tests/nhac-coc-tam-ngung-luat.test.ts` unchanged and green. **Step 6: Commit** `feat(workspace): work out what became of a question to an owner`

---

## Stage 2: after ZL-3 is in `main`

### Task 3: The unit of a message

Serves E4, E7, E8, E9. Use `/new-migration`. Depends on 1. `independent: false`

**Files:** Create `db/migrations/078_tin_hoi_ve_can.sql`, `tests/db/nhan-chu-nha.db.test.ts` · Modify `ontology/entities/ConversationEntry.yaml` (`listingId`, ref `Listing`, may be empty), `ontology/relations.yaml`, then `make gen`; `db/tests/cach-ly.sql`, `db/scripts/cach-ly.sh`, `tests/db/{bang-quyen.db.test.ts,hop-thu-world.ts}`

**Interfaces — Produces**

```sql
alter table conversation_entries add column listing_id uuid;  -- only on kind 'out'
  -- foreign key (listing_id, company_id) references listings (id, company_id), as the repository's other tables; index (company_id, listing_id, seq) where not null
app.messaging_ask_refusal(p_company uuid, p_user uuid, p_contact uuid, p_listing uuid) returns text
  -- null, or 'unit-moved': this person does not keep this unit now, or this contact has no live owner row on it
app.messaging_may_send(p_conversation uuid, p_listing uuid default null) returns text
  -- for the person of the session, what a press would answer now; the connection comes first, as in sendBlock
```

- Before this task: merge `origin/main`, check every **[073?]**, **[ZL-3?]** and **[NQ-B?]** of this plan against the real code; a name is corrected, a meaning goes to the coordinator.
- 078 replaces two functions, on the bodies `main` has. `messaging_place_task`: `send-text` also takes `listingId`, or `again` (the id of a message of this conversation whose unit is copied; a message without a unit copies none); refused with `unit-moved`, nothing is written. `messaging_refusal`: at the grant, a message with a unit asks `messaging_ask_refusal` again **[073?: it gets the task as `p_task`; without it the unit is read through `messaging_tasks.entry_id`]**. `NotSentReason` gains `unit-moved`.
- Who reads the column is who reads the message: no rule of its own. The API role has no right to write it.
- [ ] **Step 1: Failing tests,** `nhan-chu-nha.db.test.ts`: D sends about C → one message, one task, the unit is C; the same `requestId` twice → one; a unit where A has no live row («unit of another owner accepted»), a unit of a colleague, of another company («unit of another company»), a listing and a conversation that do not fit → refused, 0 rows; D loses C between press and grant while keeping another unit of A → `not-sent`, `unit-moved`, 0 calls; `again` by D, by E after C moved to E, by a lead, by an assignee, with C kept by nobody; `again` of a message in another conversation → refused; everyone who may read the conversation reads the column, nobody else a row; A erased → 0 rows; `messaging_may_send` equals the press in every case of this file and of `hop-thu-api.db.test.ts`.
- [ ] **Step 2:** With a machine turn: `npx vitest run -c vitest.db.config.ts tests/db/nhan-chu-nha.db.test.ts` → FAIL. **Step 3: Implement. Step 4:** → PASS; `tests/db/hop-thu*.db.test.ts` letter for letter green, among them «mo hinh khop bang»; `make gen && make ontology` → green; the isolation suite with its new case and break; then the whole `tests/db`, three workers, `cach-ly.db.test.ts` apart.
- [ ] **Step 5: Commit** `feat(db): remember which unit a message asks about`

### Task 4: The doors

Serves E2, E4, E5, E6, E7, E8, E9, E10. Depends on 2, 3. `independent: false`

**Files:** Create `src/modules/messaging/{ask-store,ask-http}.ts` with tests, four `route.ts`, `tests/db/nhan-chu-nha-cua.db.test.ts` · Modify `src/modules/messaging/{conversation,conversation-store,inbox-http,server,index}.ts`, `src/modules/listings/{today-read,server}.ts`, `ontology/actions.yaml` (doors), `tests/db/bang-quyen-api.db.test.ts`

| Door                                        | Action              | Asks for besides                                   | Answers                                                                                                    |
| ------------------------------------------- | ------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `GET asks`                                  | `viewConversations` | role ListAgent                                     | `{ zalo: "connected" \| "lost" \| "expired" \| null, reach: string[], marks: Record<listingId, AskMark> }` |
| `GET asks/[listing]?owner=<contactId>`      | `viewConversations` | keeps the unit                                     | `AskView`                                                                                                  |
| `POST asks/[listing]`                       | `sendMessage`       | keeps the unit                                     | body `{requestId, contactId, text}`, strict; the entry, or 409 `{why}`                                     |
| `GET next-tasks`                            | `viewConversations` | role ListAgent                                     | `Record<contactId, { listingId, unitCode, task: "price" \| "waiting" }[]>`, in Today's order               |
| `GET talks?listing=<id>` or `?contact=<id>` | `viewConversations` | keeps a unit of the owner; a team lead **[ZL-3?]** | `{ contactId, conversationId }[]`, only conversations with a message                                       |

```ts
type AskView = {
  owners: { contactId: string; name: string }[]; // with at least one number; the first is chosen
  talk: { conversationId: string | null; entries: EntryView[]; block: SendBlock | "unit-moved" }; // the last 20, oldest first
  shared: boolean; // another unit was asked of the same owner in its round
  last?: { text: string; delivery: "not-sent" | "unclear"; why?: NotSentReason }; // what the box opens with
};
```

- Marks: messages with a unit the person keeps, their `roundStart` through `readReminderMarks` for those units only, and the owners' messages after them.
- `reach`: units of the person where a live owner has a number, from `readKeptUnits` and `phone_count`: no number leaves the server. `zalo: null` (never connected, disconnected) → `reach` empty, marks stay.
- «The owner has written» means the conversation on the present account whose number has not changed, else none: the drawer says «Chưa tìm» and the older words can still be read.
- `next-tasks` is `readToday` of the listings module for the person of the session, joined to the owners of those units. No second rule, no second threshold.
- `POST conversations/[id]/messages` of ZL-2 also takes `again: uuid`; an outgoing `EntryView` with a unit gains `ask: { unitCode: string; again: true } | { unitCode: string; holder: string | null }`, the holder's name as the inventory shows it.
- [ ] **Step 1: Failing tests,** `nhan-chu-nha-cua.db.test.ts`: the table of E8 (four roles, another list agent, a list agent of another company × each door), a lead who is a list agent too → own units only; two recipients, two units, an unknown field → 400, 0 tasks; `GET asks` with 60 units asks the database a fixed number of questions; no answer holds a full number, a floor or a closing price; marks before and after: a saved call, «Không nghe máy», a hand-over, an erasure; `next-tasks` equals the units of `todayQueue` one by one, with an owner of two units and two owners of one name; `talks` for the wrong person `[]`. → FAIL.
- [ ] **Step 2: Implement. Step 3:** → PASS, `bang-quyen-api.db.test.ts` with five more doors × 4. **Step 4: Commit** `feat(messaging): open the doors Today and the inbox ask through`

### Task 5: The button and the mark on Today

Serves E1, E5, E6, E7, E11. Use `inventory-ui`, `reui`. Depends on 4. `independent: false`

**Files:** Create `src/modules/workspace/ui/{today-row,use-asks}.tsx`, `tests/nhan-chu-nha-hom-nay.test.tsx` · Modify `src/modules/workspace/ui/{today-screen,today-copy,index}.ts(x)`, `src/app/(app)/page.tsx`, `src/app/(app)/today/source.ts`, `tests/{hom-nay-man,nhac-coc-tam-ngung-man}.test.tsx` (only «one button on each row»), `design/screens/today.yaml`

- `today-screen.tsx` is long already: the row's face, mark and buttons move to `today-row.tsx` first, with every test green, in a commit of its own.
- Computer: «Nhắn» left of «Ghi cuộc gọi»; phone: «Nhắn» right of «Gọi». Both outline. Every other thing of the row, its order in the page tree and what the present button opens stay.
- `useAsks({ first, active })`: the page's first answer, then every 15 seconds while a mark is `sending` or `waiting`, never while hidden, at once when the tab comes back. A failed reading keeps what is shown. Without a database (the sample company) there is no «Nhắn».
- Saving a call works the queue out again as today; the marks are asked for once more.
- A unit that leaves the list because it changed hands while a message of this person was on its way: the notice «Tin chưa đi: bạn không còn giữ căn S1.01-0905.», once.
- [ ] **Step 1: Failing tests:** five states of Zalo × two frames × 360 and 1440: one «Nhắn» for each unit in `reach`, 0 otherwise («message button without a channel»); mark text for each state of the table; order; counts unchanged; hidden tab → 0 requests in ten minutes of the fake clock, waiting → one every 15 seconds; the notice once. → FAIL. **Step 2: Implement. Step 3:** → PASS, and `tests/hom-nay-*`, `tests/nhac-coc-*` green with only that sentence changed. **Step 4: Commit** `feat(today): message an owner beside calling them, and show what came of it`

### Task 6: The drawer

Serves E2, E3, E4, E6, E7, E11. Use `inventory-ui`, `reui`. Depends on 5. `independent: false`

**Files:** Create `src/modules/messaging/ui/ask/{ask-panel,ask-body,use-ask}.tsx` with tests, `tests/nhan-chu-nha-ngan.test.tsx` · Modify `src/modules/messaging/ui/{index.ts,inbox/write-box.tsx,inbox/drafts.tsx}`, `src/modules/workspace/ui/today-screen.tsx`, `tests/mot-khoi-mot-kieu/declared.ts`

- `AskPanel({ listing: { id: string; name: string }, sentence: string, side: "right" | "bottom", onClose(): void, onSent(mark: AskMark): void })`: the frame of Today's result panel, right from 768, bottom below. One drawer at a time.
- `WriteBox` gains `enter: "send" | "newline"` and `notes: boolean`; the inbox keeps `send` and `true` and its tests stay as they are.
- The box opens with, first that exists: what the person was writing for this unit **and this owner**, the text of the last message that did not go, the sentence. Another owner → another box («draft crossed owners»). The press keeps its id while nobody knows what became of it, as `Drafts` does today, under the key `ask <listing> <contact>`.
- «Changed» means different from what the box opened with. Then closing, another row, another record go through NQ-B's question **[NQ-B?: `useLeaveAsk(true)`]**; unchanged closes at once. Locking the button for a reason other than saving is declared in `declared.ts` **[NQ-B?]**.
- Pressing: the drawer closes when the message is stored, focus on that row's «Nhắn»; stored nowhere → the drawer stays with the text; nobody knows → the row says «Chưa rõ tin đã đi chưa» and pressing again is the same message.
- In this task the body knows: has written → write box with the last messages; connection lost, expired → the line in the place of the button; everything else → the inbox's present sentence and «Gọi» of the row. Task 8 replaces the last part.
- [ ] **Step 1: Failing tests:** Enter → a new line, 0 calls («sent by Enter»); two presses → one id; empty, spaces, 2,001 characters; two owners; closing changed and unchanged; price changed while open (Review Focus 2); opening and closing → 0 calls of looking up, inviting, sending («lookup without a press»); the whole way with the keyboard, focus back («focus lost»); two units asked of one owner → the sentence that Zalo does not say which. → FAIL. **Step 2: Implement. Step 3:** → PASS.
- [ ] **Step 4:** Look at 360, 414, 1024, 1440, light and dark, beside `evidence/loi-chon.png`. **Step 5: Commit** `feat(today): write to the owner in a drawer, one press for one message`

### Task 7: Next tasks in the inbox, and the way there

Serves E10, E11, E7. Use `inventory-ui`, `reui`. Depends on 4. `independent: true`

**Files:** Create `src/modules/messaging/ui/inbox/{next-task,task-filter}.tsx`, `src/modules/messaging/ui/open-inbox.tsx` with tests · Modify `ui/inbox/{inbox-screen,conversation-list,units,entry,copy}.ts(x)`, the slots of `src/modules/listings/ui/` and `src/modules/contacts/ui/` that ZL-4 opens **[073?]** (else one slot each, asked for first), `src/app/(app)/{inventory,contacts}/**` (fills them), `design/screens/{inbox,inventory,contacts}.yaml`

- One outline label under the last message, first task of Today's order: «Gọi chỉnh giá · S1.01-0905». «Lọc» at the head of the list, `?task=price|waiting`, and while it filters «Lọc: Gọi chỉnh giá»: no digit. The unit column has the line «Việc kế».
- Asked for when the inbox opens, the tab comes back, or a call was saved. Without the role the list never asks.
- «Mở Hộp thư» is a secondary button beside the owners of a unit's record and on a contact's record, only when `talks` names a conversation; it opens it by id. From a record being edited it goes through NQ-B's question **[NQ-B?: `leaveOpenRecord`]**.
- «Gửi lại» of a message with a unit only when `ask.again`; else the sentence with the holder's name, or the one for a unit nobody keeps.
- [ ] **Step 1: Failing tests:** three conversations, labels equal Today's units one by one; each filter, an empty filter, back to all; two owners of one name open the right conversation; saved call → gone in both places; who has no button; both sentences of «Gửi lại». → FAIL. **Step 2: Implement. Step 3:** → PASS. **Step 4: Commit** `feat(inbox): show what is still to be done, and open it from a record`

---

## Stage 3: the first message

### Task 8: The first message, looking up and inviting

Serves E2, E7. Depends on 6. `independent: false`

**Files:** Create `db/migrations/079_nhan_chu_nha_dau_tien.sql` · Modify `src/modules/messaging/{ask-store,ask-http,conversation}.ts`, `ui/ask/*`, `tests/db/nhan-chu-nha*.db.test.ts`

**Interfaces — Produces**

```sql
app.messaging_may_open(p_conversation uuid, p_user uuid) returns boolean
  -- the last lookup on this conversation's account said friend, and this person keeps a live unit of its contact
  -- on the row of the conversation in messaging_relations: relation = 'friend' and found_at >= looked_at; and no lookup of this contact
  -- on this account finished later that found nobody or answered `attached` (073 writes those by the contact, not on this row).
  -- An invitation answered «already friends» is not a lookup.
```

**What 073 writes on a finished lookup (ZL-4's answer, 24/12, 23:45).** `contact_id` is now there also when nobody was found and when the person found already belongs to another contact (`why` is then `attached`); empty means the number is saved for nobody. So `contact_id` never means «attached»: a finding counts for an owner only with `found` true and `why` other than `attached`. `phone` and `zalo_user` are emptied after 15 minutes, `found_name` and `found_avatar` after two, as in 072, so nothing here leans on them. The failing tests of this task get one case for each of the two: a lookup by number that found nobody, then saved; and one that found somebody of another contact. Neither opens a first message.

- [ ] **Step 1:** Write 079 on the bodies `main` and 078 have, with one change: `messaging_refusal` answers `never-wrote` only when not `messaging_may_open`. Everything after it (`number-changed`, `old-account`, `messaging_lock`) is asked as before, so a friend whose contact was merged is still locked.
- [ ] **Step 2: Failing tests:** the nine first messages of E2 straight at the function under the API role: only the friend, by the keeper, goes; friend of the brokerage's former account («friend of an old channel accepted»), of another brokerage, number changed since, not a friend («first message to a non-friend accepted»), invited, not looked up, unknown, a friend on day 1 whom a lookup on day 10 did not find («first message after a lookup that found nobody»), friend only by the answer to an invitation, a lead or an assignee who keeps no unit → refused, 0 rows; a friend when «Gửi» was pressed whom a lookup did not find before the service was allowed to send → `not-sent`, 0 calls to Zalo, and the screen offers a new lookup; invited, the owner accepts, a new lookup → goes; the three tests of ZL-2 named in the contract letter for letter green, `FOUND` stays not a friend. → FAIL.
- [ ] **Step 3: Implement.** `AskView.talk` gains `relation: RelationView` from `readRelations` and `offer: ZaloOffer`; the body for an owner who has not written is ZL-4's own block (its sentences, its two buttons, its three states of the brokerage), and after each answer the view is read again. When `block` is empty the write box stands, whatever the relation says; when it is not, never. A friend whose block is still `never-wrote` (the last lookup found nobody, or only the invitation said so) keeps ZL-4's sentence and gets «Tìm trên Zalo»; one press that says «friend» opens the write box.
- [ ] **Step 4:** Tests of the drawer: every cell of the table in AC-2 and the eight states of the brokerage, one body each, 0 dimmed buttons, the row's own button untouched; a known friend with the write box → no lookup button, except when locked after a merge; friend by the invitation alone, or missed by the last lookup → «Tìm trên Zalo», no write box, and one press opens it («friend without a way on»); accepted invitation → the write box («accepted invite never opens the composer»); refused by Zalo → «Chưa đi», the text, «Tìm trên Zalo». With a reason added at the press alone → red «drawer and door disagree». → PASS.
- [ ] **Step 5: Commit,** 079 included: `feat(messaging): let the first message go to an owner who is already a friend`

### Task 9: What ZL-3 brought

Serves E2, E7, E8, E10. Depends on 8. `independent: false`

**Files:** Modify `src/modules/messaging/{ask-store,conversation}.ts`, `ui/ask/ask-body.tsx`, `ui/open-inbox.tsx`, `tests/db/nhan-chu-nha*.db.test.ts`

- [ ] **Step 1: Failing tests:** X, a friend, merged with A who never wrote, kept either way: the drawer says why, no write box, «Tìm trên Zalo» only with a number left to look up, the three sentences letter for letter those of ZL-3 («merged friend mark opened the composer»); found by a number A had before → the write box; opened by a number typed later → the reminder over the write box in drawer and inbox, gone in both after a message sent from the drawer («Today sent without the reminder»); a stranger with only a claimed number → «Chưa tìm».
- [ ] **Step 2:** Reading: a lead and an admin read the message and its unit in the inbox and get 0 next tasks, 0 «Lọc», 403 at Today's doors («next task shown to a non-holder», «reader can send from today»); a lead has «Mở Hộp thư» in both records, an admin and an assignee do not. **Step 3:** → FAIL → implement → PASS.
- [ ] **Step 4:** With a machine turn: the isolation suite and the whole `tests/db`, as in Task 3. **Step 5: Commit** `feat(today): follow the inbox's locks and reminder`

### Task 10: Whole-path tests, the grading command, the real Zalo

Serves every eval. Depends on 7, 9. `independent: false`

**Files:** Create `tests/e2e-db/nhan-chu-nha-{nut,ngan,gui,dau,tra-loi,khong-di,dung-nguoi,noi-bo,viec-ke}.spec.ts`, `tests/e2e/nhan-chu-nha.spec.ts`, `_acceptance/nhan-chu-nha-tu-hom-nay/rang/{chay.sh,pha.mjs,pha.pw.ts,playwright.config.ts,thu-that.mjs,doc-thu-that.mjs,dem.sql}` · Modify `tests/zalo-khong-gui.test.ts`

- [ ] **Step 1:** One spec for each of E1, E2, E4 to E10, on `hop-thu-san.ts`; the fake Zalo gains an owner who accepts, one who ends the friendship, and a friend with no conversation. E6 runs on a real clock, alone.
- [ ] **Step 2:** `tests/e2e/nhan-chu-nha.spec.ts`: every line of the state table in its screen, four widths, light and dark: the sentence, no sideways scroll, axe 0, buttons at least 44 on a phone.
- [ ] **Step 3:** `tests/zalo-khong-gui.test.ts`: of this row's doors only `POST asks/[listing]` reaches `placeTask`, outside any loop.
- [ ] **Step 4:** `pha.mjs` breaks a copy for every message under «Chiều đỏ» and asks for exactly that one; a break that stays green fails the command. `chay.sh E1` to `E12`, `anh`, own `DB_LANE=zl5` and port; each case runs its files whole; it stops when a `nhan-chu-nha-*` test is not on its list or a command narrows one. `E3` is `npx vitest run tests/nhan-chu-nha-cau-san.test.ts tests/nhan-chu-nha-ngan.test.tsx` and needs no database; it goes through the file like the others, because the report writes «không có nguồn» for a bare command and the record check is then red on green tests (coordinator, 24/12).
- [ ] **Step 5:** `thu-that.mjs`, `doc-thu-that.mjs` after ZL-2's: first the person says the two numbers never wrote to each other; step, time, source and commit only; red for a missing step, another commit, or nine digits in a row. `dem.sql` counts asks and those answered within 24 hours, for the two weeks after production; it reads no text.
- [ ] **Step 6:** With a machine turn: each case but E12 → exit 0. **Step 7: Commit** `test(today): prove messaging an owner from the row to the phone`

### Task 11: Finish

- [ ] `make log`, wiki pages, `/verify`; one fresh reviewer reads the whole branch with Review Focus in hand; findings fixed.
- [ ] The owner's trial with the real Zalo, about five minutes, on the commit to be graded: a second number that has **never** written to the trial number and is already its friend. Then E12.
- [ ] With machine turns: `make test`, `make check`, `make e2e`; the contract to `implemented`; a table of every eval with its exit code on that commit before a round is asked for. The evidence card says in plain words what is not known: which unit an answer is about, when an owner accepts or ends a friendship.
- [ ] Records made stale are counted and pinned again in one run when the coordinator says this row is first in the merge queue.

## How it is carried out

One implementer, the one of ZL-3: the two rows change the same store, the same write box and the same two functions. A fresh reviewer reads the branch at the end of stage 2 and again before grading.

## Where each criterion is built

AC-1: 4, 5 · AC-2: 4, 6, 8, 9 · AC-3: 2, 6 · AC-4: 3, 4, 6 · AC-5: 2, 4, 5 · AC-6: 2, 4, 5, 6 · AC-7: 2, 3, 5, 6, 7, 8 · AC-8: 3, 4, 9 · AC-9: 2, 3, 4 · AC-10: 4, 7, 9 · AC-11: 1, 5, 6, 7, 10 · AC-12: 10, 11 · whole path: 10
