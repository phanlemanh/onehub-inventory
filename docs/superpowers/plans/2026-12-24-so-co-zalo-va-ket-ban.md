# ZL-4 Finding and Inviting Owners on Zalo — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wherever a listing agent sees an owner of a unit they keep, they can look that owner up on Zalo and send one friend invitation from the brokerage's Zalo by pressing a button themselves.

**Architecture:** The row adds one kind of task (`ask-friend`) to the service and the task function of ZL-2, and one company table (`messaging_relations`, migration 073) that hangs on ZL-2's conversations. One pure function decides sentence, button and column word for all three places. The contacts module opens typed slots and knows nothing of Zalo; the two pages put the block of `messaging` into them.

**Tech Stack:** TypeScript on Node 24, Next.js 16 route handlers, React 19, Postgres with forced RLS, zod, `zca-js` 2.4.0 (service only), Base UI and ReUI, Vitest, Playwright.

**Spec:** `_acceptance/so-co-zalo-va-ket-ban/design.md` · `contract.md` · `evals.yaml`, same folder · protocol `_acceptance/hop-thu-doc-va-tra-loi/giao-thuc-dich-vu.md` (3.2). The executor reads all four. The clickable prototype of the block is `_acceptance/so-co-zalo-va-ket-ban/ban-mau/`: a drawing to match, not code to copy.

## Global Constraints

- **Stacked on this machine only,** by the coordinator's ruling of 24/12 (G-1912-656), which replaces «nothing is ever built on the branch of ZL-2»: ZL-2 at `fa2b81ded` and 3i at `f5540d765` are merged into this branch, and nothing of the stack is pushed or graded before both are in `main`. Tasks 6 and 7 also wait for NQ-B, which edits `owner-part.tsx` and makes the question before typed words are dropped. Migration is `073_quan_he_zalo.sql`; the decision page is `0102`.
- **SP-1:** `messaging_relations` has `company_id`, forced RLS, and goes through `withCompany`. **SP-3:** one press, one person: no list, no schedule, no lookup or invitation without a person, no greeting box opened for the next person. **SP-4:** the customer page imports nothing of `messaging` or `contacts`. `PRODUCT-INVARIANTS.md`, `governance/` and `.github/workflows/` are not touched.
- **Who:** the person has `ListAgent` **and** keeps a unit of that owner, for looking, inviting and reading alike. Held by the row rules, not only by the doors. Who is in charge of the contact does not count.
- **Values:** 100 lookups and 20 invitations a day for a company, day of Asia/Ho_Chi_Minh; greeting 1 to 150 characters (`.length` in TypeScript); an invitation holds through day 30, day 31 may ask again after a new lookup; a lookup can be tied to a saved contact for 15 minutes; name, picture and greeting live 2 minutes after the task ends.
- **Greeting, the same in all three places:** «Chào anh chị, em ở sàn [Tên sàn]. Em xin kết bạn để tiện trao đổi về căn của anh chị ạ.» A name that already begins with «Sàn» does not repeat the word. Too long: drop « về căn của anh chị»; still too long: drop «em ở sàn …» as well. No unit code, no agent's name.
- Sentences word for word from the design's tables. The block's words are in one file, `src/modules/messaging/ui/person/copy.ts`; a sentence ZL-2 already has is imported, never typed again. No dimmed button: a line with a lock stands in its place. The two buttons of the box are off only while sending.
- The browser never holds a Zalo user id, only the id of our conversation. No number, name, greeting or Zalo id in a URL, a log, `localStorage`, `sessionStorage` or IndexedDB.
- 073 replaces functions of ZL-2 by copying them from `main`, never from the branch being written. Every test of the inbox stays as it is; only names of a new table or function may be added to the lists those tests count. Signed tests outside the inbox whose counts change are listed under Task 4, with the number before and after; nothing else in them is touched.
- Test data is `[Tên]`, `0900 000 0xx`. Tests move stored times back; none waits out 60 seconds, 15 minutes or 30 days. `make check`, database tests and browser tests need a machine turn from the coordinator.
- Not in this plan: pressing at Today (ZL-5), buyers (ZL-8), team leads (ZL-3), «Kết bạn» in a conversation that has messages, saved greetings, a log of every approach.

## Review Focus

1. A shaky line makes the browser repeat «Gửi lời mời» after the first call did go through: the owner still gets one invitation, and the screen shows the mark, not «Chưa đi». (Task 6)
2. An agent opens «Kết bạn», goes to the next owner with «Sau», writes there, and comes back: each owner has their own words, and what is sent goes to the owner on screen. A colleague who looks up the owner's other number meanwhile changes nothing in an open box. (Tasks 6, 8)
3. A colleague merges, erases or removes the contact while the agent is writing the greeting: the press answers with a sentence, and nothing is sent to a person who is no longer theirs. (Tasks 3, 4)
4. The session ends while a lookup is running: the name and number typed so far stay, and the screen says to sign in instead of «Đang tìm…» for ever. (Task 6)
5. An owner who is on the grid without any number, or whose only number was just taken off: no «Tìm trên Zalo» that can only fail, and the doors refuse without placing a task. (Tasks 4, 7)

## Decisions made while planning

- **What a lookup taught is written where its presser reads it,** inside `messaging_read_task`. Every door then records it without knowing about it, and the service's two privileged functions touch no new table. The price is in the design: whoever closes the page before the answer leaves no relation behind.
- **The mark is written when the invitation is placed,** in the same transaction as the task, and how it ended is read from the task. So a colleague sees «đang gửi», «đã mời» or «chưa rõ» whether or not the presser stayed.
- **Two invitations at once are stopped by the lock `messaging_place_task` already takes** on the company's channel. The check for a mark runs under that lock; no second lock is added.
- **Six refusals are tested in the database, one sentence is chosen in TypeScript.** The door's rule and the screen's rule are two pieces of code, so one test walks every cell of the design's tables and asks both: «Kết bạn» is on screen exactly when the door accepts.
- **A fourth and a fifth door place no task:** one ties a finished lookup to the contact just saved, one reads what is known of a contact. The design counts three doors that place a task; that stays three.
- **An invitation that ended «chưa rõ» at one number of an owner does not block their other number.** Only one that went, or is going, does. Otherwise an owner whose second number can no longer be looked up from the record would be locked for good.
- **A lookup that finds nobody is charged to an owner's one known person,** even when that person came from the owner's other number. We keep no number beside a conversation, and the other way round an unclear invitation could stay locked for good. With two known people it is charged to the one looked at last, the one the screen speaks of; the other keeps their lock.
- **A conversation moves only when the contact that holds it was removed from the brokerage.** The owner chose on 24/12 to keep no mark of a number taken off («Không giữ dấu»). A locked conversation says that some number went, not which one, so a holder who only dropped a number keeps the conversation, and the answer is «đang gắn với một liên hệ khác». Whether the holder was removed is read from the contact at that moment; nothing is written down for it.
- **An open greeting box keeps its person.** Everything read again while it is open, by the list, the inbox or a colleague's lookup, waits behind it.
- **Nobody's lookup of a typed number says it is attached elsewhere** until the owner is saved: before that the answer is the same as for a number the brokerage never saw.
- **An error with a number is «chưa rõ», except three numbers with a source.** The library has a number only when Zalo took the call and then answered, so an unknown one does not say that the invitation stayed behind; ZL-2 treats a message the same way. The source of the three is the note on `sendFriendRequest` in `zca-js` 2.4.0: 225 «the user is already friends with you» and 222 «has already sent you a friend request, your request will be treated as acceptance instead» → friends; 215 «might have blocked you» → refused. Task 10 checks 225 with the real Zalo; 222 and 215 stay assumptions named in the runbook.
- **One function holds every reason to refuse.** ZL-2's `messaging_refusal` is asked at the press and again when the service is about to act. The reasons of an invitation go into it; there is no second check anywhere.

## Order

| Phase                    | Tasks                                                                                          | May start                                                                        |
| ------------------------ | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Early                    | 2 without what it leaves to ZL-2; `row-actions.tsx` of 5; `greeting.ts` and `relation.ts` of 4 | done on 24/12, on `main` at `09a07a378` (DT-11 in it)                            |
| Early, the grid          | `data-region.tsx` of 5                                                                         | done on 24/12, on 3i at `f5540d765`                                              |
| Ground                   | 0                                                                                              | when ZL-2 and 3i are in `main`: counts again what the stack was built on         |
| Service and data         | 1, the rest of 2 → 3 → the rest of 4                                                           | 1, and what of 2 and 4 needs no 073: done on the stack; 3 needs the owner's word |
| Shared table parts       | the rest of 5                                                                                  | after 0, beside 1 to 4, when not done early                                      |
| The block and its places | 6 → 7, 8                                                                                       | after 4 and 5, and when NQ-B is in `main`; 7 and 8 side by side                  |
| Proof                    | 9 → 10 → 11                                                                                    | after 7 and 8; 10 waits for the owner's five minutes                             |

## Files

| File                                                                                                                | What it is for                                                          |
| ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `db/migrations/073_quan_he_zalo.sql`                                                                                | the table, its row rules, one permission, the replaced functions of 072 |
| `src/modules/messaging/service-protocol.ts`                                                                         | `LIMITS.invitationsPerDay`, `LIMITS.greetingChars`                      |
| `services/zalo/src/{adapter,zalo-adapter,task-table}.ts`, `zca-js.d.ts`                                             | one more thing the service can do                                       |
| `src/modules/messaging/tasks.ts`                                                                                    | `ask-friend` in `PlaceTask`, new refusals, `linkFound` answers `missed` |
| `src/modules/messaging/greeting.ts`                                                                                 | the opening greeting and what is wrong with one                         |
| `src/modules/messaging/relation.ts`                                                                                 | pure: `RelationView` → sentence, button, column word                    |
| `src/modules/messaging/relation-store.ts`                                                                           | reads what is known, one query for any number of contacts               |
| `src/modules/messaging/people-http.ts`                                                                              | the five doors                                                          |
| `src/app/api/v1/messaging/{lookups/contact,lookups/number,lookups/[task],invitations,relations/[contact]}/route.ts` | their addresses                                                         |
| `src/modules/listings/kept-units.ts`                                                                                | `keepsListing`: does the person keep this unit                          |
| `src/modules/contacts/ui/person-slots.tsx`                                                                          | the slots: what another module may place at a person                    |
| `src/modules/messaging/ui/person/{copy.ts,column.ts,use-people.ts,person.tsx,greeting-box.tsx,people.tsx}`          | the block, its box, its words, its state, the provider the pages use    |
| `src/components/candidate/{row-actions,data-region}.tsx`                                                            | «mine» for each action; «Sau» after a row leaves by itself              |
| `src/modules/contacts/ui/{owner-part,contacts-grid}.tsx`, the two pages                                             | the slots drawn, and filled                                             |
| `src/modules/messaging/ui/inbox/*`, `conversation-store.ts`                                                         | «Kết bạn» in the inbox                                                  |
| `_acceptance/so-co-zalo-va-ket-ban/rang/*`, `tests/e2e-db/ket-ban-*.spec.ts`                                        | the grading command and the whole-path tests                            |

---

### Task 0: Ground

Serves E6 and the contract's Notes. `independent: false`

**Files:** Modify `_acceptance/so-co-zalo-va-ket-ban/{contract.md,design.md,chung-minh-man.md}` · Create `_acceptance/so-co-zalo-va-ket-ban/rang/goc/*.png`, `duong-nen.md`

- [ ] **Step 1:** `git fetch origin && git log origin/main --oneline | head -40`: the merges of ZL-2, 3i and DT-11 are there. One missing → stop and say which. Then merge `origin/main`.
- [ ] **Step 2:** Compare what this plan leans on with what `main` now has: the functions named in Task 3, `PlaceTask`, `readTask`, `linkFound`, `readInboxState`, `lookup.tsx`, `write-box.tsx`, `drafts.tsx`, `RecordAction`, `useWalkIds`' place in `data-region.tsx`. A different name is corrected in this plan in one commit. A different **meaning** (the protocol, who reads what, where «Tìm trên Zalo» stands in the inbox) goes back to the owner before any code.
- [ ] **Step 3:** Add `inbox` to `screens:`, copy the design's «Trong Hộp thư» table into the state table as `ST-inbox-zalo-*`, add its part to `chung-minh-man.md`. `node $AG/scripts/gate-card.js --slug so-co-zalo-va-ket-ban --gate 1 --extract` → 12 criteria.
- [ ] **Step 4:** With a machine turn: the baseline run into `duong-nen.md`, and the E6 pictures (not connected and disconnected × five places × 360 and 1440, with an old mark in the data where the table does not exist yet: the same people without it) into `rang/goc/`, taken from the commit of `main` that was merged, not from the branch (Task 5 may already be on it), and named after that commit.
- [ ] **Step 5: Commit** `chore: start inviting owners on Zalo from the merged inbox`

### Task 1: The service can invite

Serves E3, E5, E9. `independent: true` (service files and one test)

**Files:** Modify `src/modules/messaging/service-protocol.ts`, `services/zalo/src/{adapter,zalo-adapter,task-table}.ts`, `services/zalo/src/zca-js.d.ts`, `services/zalo/test/{fake-adapter,surface}.ts`, `tests/support/fake-zalo-server.ts`, `tests/zalo-khong-gui.test.ts` · Test `services/zalo/test/{zalo-adapter,task-table,service-loop}.test.ts`

**Interfaces — Produces:** `LIMITS.invitationsPerDay = 20`, `LIMITS.greetingChars = 150` · `Connection.askFriend(to: string, greeting: string): Promise<{ now: "asked" | "friend" }>` · the kind `"ask-friend"` in `CAN`. The library's own order is `sendFriendRequest(msg, userId)`.

- [ ] **Step 1: Failing tests.** `zalo-adapter.test.ts`: the library gets `("Chào anh chị\nêm 🙂", "u1")` in that order, once, unchanged; no error → `asked`; codes 225 and 222 → `friend`; 215 → `ZaloRefused` with that code; any other number → not `ZaloRefused`, the number kept for the log as ZL-2's `ZaloFault` does; no answer in `LIMITS.zaloCallMs` → rejects with something that is not `ZaloRefused`. `task-table.test.ts`: `ask-friend` calls `askFriend` once and gives `{ outcome: "done", kind: "ask-friend", now }`; refused → `not-done/refused` with the code; a number without a source, or no answer → `unclear`, and the log line of the first holds the number; killed after the call and started again → no second call.
- [ ] **Step 2:** `npx vitest run services/zalo --coverage.enabled=false` → FAIL.
- [ ] **Step 3: Implement.** One entry in `DO`; one method beside `sendText` in `requests()`. `relation.ts` then takes `Relation` from `service-protocol.ts`, and `GREETING_CHARS` of `greeting.ts` becomes `LIMITS.greetingChars` there: written early, each had to hold its own.
- [ ] **Step 4:** `tests/zalo-khong-gui.test.ts`: add `sendFriendRequest` to the closed list with its own rule: one call, in `askFriend` of the adapter; one caller of `askFriend`, the task table; `getMultiUsersByPhones` nowhere. Its breaks are cases of the test: called in another file, called through a name put together from strings, a second caller.
- [ ] **Step 5:** `npx vitest run services/zalo tests/zalo-khong-gui.test.ts --coverage.enabled=false` → PASS. **Step 6: Commit** `feat(zalo): let the service send one friend invitation for a person`

### Task 2: The concept and its words

Serves E10. Use `/ontology-add`. `independent: true`

**Files:** Create `ontology/entities/MessagingRelation.yaml`, `wiki/entities/messaging-relation.md`, `wiki/decisions/0102-quan-he-zalo.md` · Modify `ontology/glossary.md`, `ontology/actions.yaml`, `ontology/labels.yaml`, `ontology/relations.yaml`, `architecture/modules.yaml`, generated files through `make gen`

- [x] **Step 1:** Entity `MessagingRelation`, label «Quan hệ kết bạn», our own concept (RESO has none), owned by `messaging`, required `companyId`, one row for one Zalo person of a conversation **or** for one contact whose lookup tied to nobody. Fields as the table of Task 3. No name, picture, greeting or Zalo user id.
- [x] **Step 2 (on the stack, 24/12; `vong_doi` is left to Tasks 6 to 8, see below):** One new action `sendFriendInvitation` «Kết bạn», `ListAgent`, scope `own` = keeps a unit of that owner. It is `live` from the start with the database door `function app.messaging_place_task(jsonb)`; Task 4 adds its API door. `findOwnerOnZalo` stays the only action for looking. In the same commit, what Step 1 left out because ZL-2 edits the same files or names what it points at:
  - `architecture/modules.yaml`: `messaging` owns `MessagingRelation`;
  - `MessagingRelation.yaml`: `conversationId` becomes a `ref` to `Conversation`, `inviteTask` a `ref` to `MessagingTask`, and the block `vong_doi` is added (written and read by a lookup, never edited or removed by hand);
  - `ontology/relations.yaml`: `Conversation` and `Contact` to `MessagingRelation`, `lifecycle: {via: MessagingRelation}`;
  - page 0102 and the entity page link to decision 0101 and to 073.

  **Left out: the block `vong_doi`.** Its tool wants «Kết bạn» on a screen that shows the relation, so it comes with the screens. And two of its cells, «nobody edits it by hand» and «nobody removes it by hand», must point at the owner's own answer. The approved page never asked that; ZL-2 asked it separately for its own cells. The question goes to the owner with the two openings of 073.

- [x] **Step 3:** Decision 0102, one page, «Proposed» until the owner has said yes to its two openings: the mark hangs on the conversation, not on the contact; what a lookup taught is written where it is read; the two functions of 0101 that change, and the one exception to «a conversation is never pulled from its holder»: the holder was removed from the brokerage. It says why no mark of a number taken off is kept, and what that costs.
- [ ] **Step 4:** `make gen && make ontology` → green, after Step 1 and again after Step 2; generated files are drawn again, never merged by hand. **Step 5: Commit** `feat(ontology): name what the brokerage knows of a person on Zalo` (Step 1: `3edcd1c28`)

### Task 3: Migration 073

Serves E3, E4, E5, E7, E8, E12. Use `/new-migration`. Depends on 2. `independent: false`

**Before the first line:** decision 0101 says a sixth table for the service's role, or a third narrow question, opens SP-1 once more and needs the owner's word. This task needs both: `messaging_relations`, and `messaging_contact_removed`. Approving this plan did not name them. No word → this task does not start.

**Drafted on 24/12, never run:** `_acceptance/so-co-zalo-va-ket-ban/nhap-073.sql` holds what needs neither opening (the day's limits, the permission, the names, the days, `ask-friend` up to the marks), and `tests/db/ket-ban.db.test.ts` its cases. The draft is no migration and may not be applied alone. It goes away in the commit that adds 073.

**Files:** Create `db/migrations/073_quan_he_zalo.sql`, `tests/db/ket-ban.db.test.ts`, `tests/db/ket-ban-chuyen-cuoc.db.test.ts` · Modify `tests/db/hop-thu-world.ts` (`pass` also moves the new table's times; `invite`, `relationOf`), `tests/db/{bang-quyen,dang-nhap,xoa-du-lieu-khong-sot,zalo-cua-san}.db.test.ts` (as listed under Task 4), `db/tests/cach-ly.sql`, `db/scripts/cach-ly.sh`

**Interfaces — Consumes** 072. **Produces** one table and, for Task 4, these answers.

```sql
create table messaging_relations (
  id              uuid primary key default gen_random_uuid(),
  company_id      uuid not null references companies (id),
  conversation_id uuid,             -- a person Zalo showed, tied to an owner
  contact_id      uuid,             -- or: an owner whose lookup tied to nobody
  account         text,             -- the brokerage's account, for the second kind only
  result          text check (result in ('not-found', 'attached')),
  relation        text check (relation in ('friend', 'asked', 'asked-us', 'none', 'unknown')),
  found_at        timestamptz,      -- when Zalo last said the relation
  looked_at       timestamptz,      -- when anyone last looked, found or not
  looked_by       uuid,
  invited_at      timestamptz,
  invited_by      uuid,
  invite_task     uuid,             -- with company_id, below
  confirmed_at    timestamptz       -- a lookup said `asked` after that invitation ended «chưa rõ»
);
```

Constraints: exactly one of `conversation_id`, `contact_id`; `account` and `result` with `contact_id` only; the invited columns with `conversation_id` only, `invited_at` and `invited_by` together, `confirmed_at` only with them. Unique `(conversation_id)` and `(company_id, account, contact_id)`. Foreign key `(company_id, conversation_id)` to `conversations` with `on delete cascade`. `(company_id, invite_task)` to `messaging_tasks (company_id, id)` with `on delete set null (invite_task)`; 073 first gives `messaging_tasks` the unique `(company_id, id)` it lacks.

**No foreign key from `messaging_relations.contact_id` to `contacts`,** as 072 has none. Writing what is known holds the channel and then would wait for the contact; merging, erasing or removing holds the contact and then waits for the channel. With the key the two could wait for each other. `messaging_follow_contact` keeps the column true instead.

**Rules and grants:** read by company; restrictive read: `(select app.allowed('findOwnerOnZalo')) = 'own' and (contact_id in (select app.my_owner_contacts()) or conversation_id in (select c.id from conversations c))`. `quy_hang_app`: `select` only. `quy_hang_messaging`: all four. `app.permissions` gains `('sendFriendInvitation', 'ListAgent', 'own')`.

**Functions.** New, small: `app.messaging_contact_removed(p_contact uuid) returns boolean` (owner `quy_hang_identity`, for `quy_hang_messaging` only: removed from the brokerage, neither merged nor erased, **and the owner of no unit any more**: no row of `listing_owners` with `removed_at is null`. That an owner of a unit is not removed is a rule of the contacts door only, so 073 does not lean on it); `app.messaging_days_since(timestamptz) returns integer` (calendar days, Asia/Ho_Chi_Minh; also for `quy_hang_app`); `app.messaging_note_lookup(p_task uuid)` (internal); `app.messaging_member_names(p_users uuid[]) returns table (user_id uuid, name text)` (owner `quy_hang_identity`, for `quy_hang_app`: members of the session's company, locked and removed ones too, and only for a person allowed `findOwnerOnZalo`). `app.contact_members()` leaves out who is locked, and the mark must still say who invited. Replaced, each copied from `main` and changed only as said:

| Function                                   | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `messaging_day_limit`                      | `ask-friend` 20, the rest 100                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `messaging_task_action`                    | `ask-friend` → `sendFriendInvitation`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `messaging_attach`                         | a fifth argument `p_moves boolean default false` (drop and create, with its owner and grants). With it, a conversation of another contact also moves when `messaging_contact_removed(<that contact>)`, and for no other reason: not because it is locked, and not because that contact no longer has the number. It then takes off the lock of a changed number and no other: the statement names `phone_changed_at`, never «every lock». A comment there says so for row ZL-3, whose lock after a merge (074) must go along with the conversation; otherwise merging, removing the contact, making it again and looking would get around it. 073 knows one kind of lock, so no test can show this yet. The task of its last invitation gets the new `contact_id`. `started_at` stays as it is: the messages are as old as they were |
| `messaging_take_result`                    | `p_moves` is true for `find-user`; `read-profile` leaves it false, so nothing moves without a person's lookup                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `messaging_read_task`                      | when the presser reads a finished `find-user`, call `messaging_note_lookup` first; `why = 'attached'` is left out of the answer while the task has no contact                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `messaging_link_found`                     | also takes a lookup that found nobody → notes it, answers `missed`; `attached` sets the task's contact and is noted before it is answered. `p_moves` is true: the holder may have been removed from the brokerage. Asks `messaging_still_allowed` with `p_contact`, not with null: the person keeps a unit of that owner by now. The rest stays: this presser, 15 minutes, this number                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `messaging_place_task`                     | the kind `ask-friend`, below; for every kind, a service that cannot do it gives `not-done/unsupported` instead of `offline`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `messaging_refusal`                        | a branch of its own for `ask-friend`, below. ZL-2's branch for the other kinds compares the task's number with the contact's; an invitation has no number, so there it would always be `number-changed`. It gains `p_task uuid default null` (drop and create, with its owner and grants): the task about to be granted, whose own mark does not count against it                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `messaging_service_work`                   | hands `messaging_refusal` the task and, for `ask-friend`, the conversation of `(channel, account, zalo_user)`. A reason ends the task as ZL-2 ends one; `asked`, `friend` and `look-first` end it without a reason, and the screen shows what is then known of the person                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `messaging_follow_contact` and its trigger | also fires on `removed_at`; below                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

**`messaging_note_lookup`:** takes the channel lock, then reads the task again: a contact erased or changed meanwhile has been committed, or its trigger waits behind us and deletes what we wrote. Skips a task older than what the row already has (`looked_at >= ended_at`).

- Found and tied, `card` true: the conversation's row gets `relation`, `found_at`, `looked_at`, `looked_by`; `asked` after an invitation that ended `unclear` also sets `confirmed_at`. `card` false (the inbox's own lookup): nothing. The service did not ask Zalo about the friendship then, and «unknown» must not replace what is known; without a row the person reads as «chưa rõ quan hệ», as the design wants.
- Found but tied to somebody else, or not found: only while the task still has its phone and `messaging_contact_for_phone(company, phone, contact)` gives that contact; otherwise nothing. Tied to somebody else → the contact's row, `attached`, with `relation`. Not found → with no unlocked conversation on this account the contact's row, `not-found`; with exactly one, only its `looked_at` and `looked_by`; with more than one, the same two on the one with the latest `looked_at` only, and the others stay as they are. A person without a row (the inbox saw them before this row existed) or without `looked_at` comes last; when none of them has one, nothing is written.
- No contact and nothing tied: nothing.

**`ask-friend` in `messaging_place_task`,** every reason up to `look-first` from `messaging_refusal`, under the channel lock, after the repeated-request answer and the tidy. Input `{kind, conversationId, greeting, requestId}`; person and contact come from the conversation. A new mark clears `confirmed_at`. In this order: no contact, or `messaging_still_allowed` false → `not-allowed`; locked → `number-changed`; other account → `old-account`; friend by the later of the last lookup and the last invitation → `friend`; an invitation of **any** unlocked conversation of this contact on this account going, or done or confirmed with `messaging_days_since(invited_at) <= 30` → `asked`; Zalo last said `asked` → `asked`, except when it said so before day 31 of an invitation of ours that went (done or confirmed) and a later lookup, after day 30, found nobody; this conversation's last invitation `unclear`, not confirmed, and `looked_at` not after its end → `look-first`; its last invitation went (done or confirmed), is past day 30, and `messaging_days_since(invited_at) - messaging_days_since(looked_at) <= 30` → `look-first`, and this one stands before «Zalo last said `asked`»: a word from before day 31 no longer holds the owner, a lookup after day 30 decides; not ready or not able → a `not-done` task and no mark; no room → `day-full`. An invitation that did not go counts nowhere, and one still unclear never grows a day-30 rule. Otherwise the task with its greeting, and the mark on the conversation's row.

**`messaging_follow_contact`,** in this order: erased → as today, and the contact's own row goes; merged → as today, and the merged contact's own row goes; removed from the brokerage (`removed_at` newly set) or a number taken off → lock the conversations as today, the contact's own row goes, its `ask-friend` tasks still `waiting` end as `not-done/number-changed`. One already granted is with Zalo and is left alone. `removed_at` joins the early return, and the trigger in both places that name columns: `after update of` and `when`. 072 makes it a deferred constraint trigger, so 073 drops it and creates it again, deferred as before; with only the `when` changed it would never fire for a removal. Contacts removed before 073 need no statement of their own: `messaging_attach` reads the contact, not the lock.

- [ ] **Step 1: Failing tests,** `ket-ban.db.test.ts`, by group:
  - _mo hinh khop bang_ of ZL-2 (`tests/db/hop-thu.db.test.ts`) gets the fourth pair, `messaging_relations` and `MessagingRelation`. 073 adds no column to the three tables it already compares.
  - _moi mot lan_: twenty pairs of agents invite the same owner at once → one task each; the same `requestId` twice → the same task; the 21st invitation of the day → `day-full`, no row; one refused by Zalo counts, one that never left does not; a greeting of 0 and of 151 characters is refused by the table.
  - _khoa 30 ngay_: days 29 and 30 → `asked`; day 31 → `look-first`; day 31 after a lookup saying `none` → placed; saying `asked` → `asked`; two people behind one owner: Y invited today → X refused; after a merge the kept contact is held by the later of the two.
  - _chua ro_: 61 seconds after the grant → `look-first`; a colleague looks and Zalo says `none`, or `unknown`, or finds nobody → placed; Zalo says `asked`, then the next lookup finds nobody → still `asked` through day 30.
  - _ghi quan he_: only the presser's reading writes; reading twice writes once; an older lookup read late changes nothing; a miss after a find keeps `relation` and moves `looked_at`; a lookup with `card` false changes nothing known; two people behind one owner and a miss → only the one looked at last moves, and can be invited again; the other's unclear invitation stays `look-first`; one of the two without a row → the miss goes to the other; neither with a row → no row appears; a number corrected while looking → no row for the old one; erasing against reading a finished lookup, 50 times → 0 rows of that person; a typed number tied to nobody leaves no row, and its answer equals field by field that of a number of somebody else's owner.
  - _luu sau khi tim_: found, missed and attached at 14 minutes → tied and noted; at 16 → `not-found`, no row; tied to a buyer the presser is in charge of, or to an owner of a colleague's unit → `not-found`, no row.
  - _quyen_: the eight people of E7 against the table under the API role; a former agent still named on a unit reads 0 rows; a locked inviter's name is read by a colleague, and by nobody of another company; no `insert`, `update`, `delete` for the API role; another company 0 rows.
  - _khoa_: `invite_task` of another company's task is refused by the key, whoever writes it; the task tidied away → the mark stays, without its task; the row of a relation and the removal of its contact at the same time, 50 times → no deadlock.
  - _hoi lai luc cho di_: an invitation with nothing changed is granted, not refused for a number it does not have or for its own mark; placed, then a colleague's lookup says `friend` → ended, 0 calls to Zalo; placed to X, then the contact is merged into one whose Y was invited yesterday → ended, 0 calls.
  - _dich vu ban cu_: `can: ["send-text", "find-user"]` → `unsupported`.
- [ ] **Step 2: Failing tests,** `ket-ban-chuyen-cuoc.db.test.ts`: the cases of E5's «đang thuộc liên hệ khác»: never had the number → `attached`, D still reads, E reads 0 entries; **1 → 2 → 3:** D's contact goes from number 1 to number 2, so it is locked; the person moves their Zalo to number 3; E saves number 3 as a new contact and looks → `attached`, D still reads every entry and note, E reads 0; removed from the brokerage → moved; **removed, but a row of `listing_owners` still names it, written straight into the database** → `attached`, D still reads every entry and note, E reads 0; that row then ends and E looks again → moved; **took off the very number E looks up** → `attached`, D still reads every entry and note, E reads 0, the conversation stays locked, no task and no mark for E; that same contact is then removed and E looks again → moved; all of these also when E typed the number, looked, and only then saved; removed, with an invitation three days old → moved, E's door says `asked`, `messaging_read_task` answers E and no longer D. `read-profile` for a person whose holder was removed → nothing moves; D's contact takes a number off and is then merged into E's → the conversation goes along, as in 072; the tables and columns 073 adds are exactly a list written in the test, and none on it is for a number or for anything made from one; a contact taken off its unit and removed **before** 073 → moved; removing a contact leaves its conversations and entries in place; a contact's own row after merge, after a number is taken off, after erasure → gone; adding a second number changes nothing; the account changes and comes back → the mark is quiet, then holds again. Review Focus 3: merged, erased or removed between the lookup and the press → a refusal or the kept contact, never a task to the old one; a number taken off while the invitation waits for the service → `not-done/number-changed`, and the service is never offered it; the same number taken off between the offer and the grant → `not-done/number-changed`, 0 calls to Zalo; the unit moved to somebody else in that gap → `not-done/not-allowed`.
- [ ] **Step 3:** With a machine turn: `npx vitest run -c vitest.db.config.ts tests/db/ket-ban.db.test.ts tests/db/ket-ban-chuyen-cuoc.db.test.ts` → FAIL. **Step 4: Implement** 073.
- [ ] **Step 5:** The same files → PASS; then `tests/db/hop-thu*.db.test.ts`, `bang-quyen.db.test.ts`, `xoa-du-lieu-khong-sot.db.test.ts` → PASS; `git diff origin/main -- tests/db/hop-thu.db.test.ts tests/db/hop-thu-viec.db.test.ts` shows added names only. `bash db/scripts/cach-ly.sh` → green, with a case for the new table and one break for its company rule.
- [ ] **Step 6: Commit** `feat(db): keep what is known of an owner on Zalo and who invited them`

### Task 4: Reading, deciding, and the doors

Serves E1 to E7, E9, E12. Depends on 1, 3. `independent: false`

**Written early, in `3e0af6d00`:** `greeting.ts`, `relation.ts` and their two tests, the 26 cells included. Left here: everything that reads the database or answers a door.

**Files:** Create `src/modules/messaging/{greeting,relation,relation-store,people-http}.ts` and tests beside the first, second and fourth, the five `route.ts`, `tests/db/ket-ban-api.db.test.ts` · Modify `src/modules/messaging/{tasks,server,index}.ts`, `src/modules/listings/{kept-units,server}.ts`, `ontology/actions.yaml` (the doors)

**Interfaces — Produces**

```ts
// tasks.ts
type PlaceTask = … | { kind: "ask-friend"; conversationId: string; greeting: string; requestId: string };
type PlaceRefusal = … | "asked" | "look-first" | "friend";
linkFound(client, { taskId, contactId }): Promise<"linked" | "missed" | "attached" | "not-found">;
// greeting.ts
openingGreeting(company: string): string;
greetingProblem(text: string): "blank" | "long" | null; // blank after trim; the text itself is never trimmed
// relation.ts
type RelationView = {
  known: "never" | "number-changed" | "not-found" | "attached" | "person";
  conversationId?: string; // only with "person"
  relation: Relation; // the later of the last lookup and the last invitation that ended; "unknown" until Zalo said
  missed: boolean; // looked again since the invitation ended, or since they were found, and found nobody
  talked: boolean; // the conversation has messages
  invitation?: { state: "going" | "asked" | "unclear"; at: string; by: string; mine: boolean; held: boolean; lookedSince: boolean };
};
type ZaloOffer = { state: "connected" | "lost" | "expired"; admins?: string[]; lookRoom: boolean; inviteRoom: boolean; greeting: string };
type Says = "none" | "friend" | "asked-us" | "pending" | "unknown" | "asked" | "going" | "unclear" | "still-unclear" | "not-found" | "attached" | "number-changed";
type ZaloColumn = "not-looked" | "not-friend" | "asked" | "friend" | "not-found" | "unclear";
standing(view: RelationView): { says: Says | null; offers: "invite" | "look" | null; column: ZaloColumn };
// relation-store.ts
readZaloOffer(client): Promise<ZaloOffer | null>; // null: the role may not, or never connected, or disconnected
readRelations(client, contactIds?: readonly string[]): Promise<Record<string, RelationView>>; // only owners of units the person keeps
type ZaloPeople = { offer: ZaloOffer; relations: Record<string, RelationView> | null }; // null: could not be read
readZaloPeople(client): Promise<ZaloPeople | null>; // never throws, never spoils the caller's transaction
```

`held` and `lookedSince` come from the query (`messaging_days_since`), so TypeScript never counts days. `by` is the name from `app.messaging_member_names`, also when that member is locked. A contact missing from the record is one the person may not look up: the column shows «—».

**Open to other modules.** `messaging/server.ts` exports `readRelations`, `readZaloOffer` and their types: read only, several contacts at once, called inside the caller's own `withCompany`. Row ZL-5 (messaging from Today) uses it. It is the function behind the Zalo column, with the same single query and the row rules of `messaging_relations`; there is no second query and no new HTTP door. An empty list and a brokerage that never connected or disconnected give `{}`; whether Zalo is connected is `readZaloOffer`'s answer. The caller tells the five cases apart without reading a sentence: not looked up (`known: "never"`), relation not known, not friends, invited, friends (`known: "person"` with `relation` and `invitation`). `invitation` is the last one of the person spoken of and stays in the answer after day 30, with `held: false`.

| Door                      | Body                                    | Answers                                                                                                                                           |
| ------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST lookups/contact`    | `{requestId, contactId}`                | `{taskId}`                                                                                                                                        |
| `POST lookups/number`     | `{requestId, listingId, phone}`         | `{taskId}`                                                                                                                                        |
| `GET lookups/[task]`      | —                                       | `{state: "going"}`, `{state: "ended", why}`, `{state: "missing"}`, or `{state: "found", relation, name?, avatarUrl?, conversationId?, attached?}` |
| `POST lookups/[task]`     | `{contactId}`                           | `{linked: "linked" \| "missed" \| "attached"}` or 404                                                                                             |
| `POST invitations`        | `{requestId, conversationId, greeting}` | `{taskId}`                                                                                                                                        |
| `GET relations/[contact]` | —                                       | `{offer, relation}`; 403 for anyone the person may not look up                                                                                    |

How an invitation ended is read at the task door of ZL-2.

**A Zalo read that fails never closes the page it stands on.** `readZaloPeople` runs inside the transaction that reads the list, so each of its two reads has a savepoint of its own (`contacts-http.ts` does the same for the marks of an erasure) and a failure is logged with its error code only. The connection could not be read → `null`, the page as without Zalo. The connection was read and the relations were not → `relations: null`: the column stays, its cells are empty, which is not «—», and no record says anything of Zalo, has a button or a locked line of it. No new sentence. The next reading of the list brings it back.

**Signed tests whose numbers change,** because of one new permission, one table and six doors. The numbers before are ZL-2's at `0168e2095`, and the six files that hold them are the same at `6a5dc8043`; Task 0 counts them again on `main`. The version of 072 to read against is `d3b0b2d76`; every function and column of it that Task 3 names was looked up there. This changes what older, signed tests expect, so the evidence card says it.

| Test                                                    | Before → after                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/modules/identity/permission-table.test.ts`         | live actions 68 → 69, in two places                                                                                                                                                                                                                                                |
| `src/modules/identity/permissions.test.ts`              | the table gains `sendFriendInvitation: { ListAgent: "own" }`, the list of doors gains six; 1020 → 1035 (69 × 15)                                                                                                                                                                   |
| `src/modules/identity/permitted-action.test.tsx`        | 544 → 552 (4 × 69 × 2)                                                                                                                                                                                                                                                             |
| `tests/db/bang-quyen-api.db.test.ts`                    | 308 → 332 (6 doors × 4 roles)                                                                                                                                                                                                                                                      |
| `tests/db/bang-quyen.db.test.ts`                        | 732 → 744 (reading `messaging_relations`, `messaging_member_names`, and `messaging_place_task` for the new permission, × 4 roles); `messaging_days_since` joins the functions without a permission                                                                                 |
| `tests/vong-doi-thao-tac.test.ts`                       | `inventory` and `contacts` show `Conversation` and `MessagingRelation`, `inbox` shows `MessagingRelation`; cells 101 → 106 (read and written by a lookup, invited, never edited or removed by hand); references to an owner's answer 24 → 26, pointing at this record's scope gate |
| `tests/db/dang-nhap.db.test.ts`, `db/tests/cach-ly.sql` | the lists of privileged functions gain `messaging_member_names` and `messaging_contact_removed`; what the service's role reaches gains the table                                                                                                                                   |
| `tests/db/zalo-cua-san.db.test.ts`                      | the same table in what the service's role reaches                                                                                                                                                                                                                                  |
| `tests/db/xoa-du-lieu-khong-sot.db.test.ts`             | the scan after an erasure gains the table                                                                                                                                                                                                                                          |

A red one that is not here is a finding, not a number to correct.

- [ ] **Step 1: Failing tests, pure.** These two files and their tests may be done early. `main` has no `Relation` and no `LIMITS` before ZL-2, so each file then declares its own (`Relation` in `relation.ts`, 150 in `greeting.ts`), and Task 1 replaces both with the import from `service-protocol.ts`. `relation.test.ts`: the design's 26 cells typed out as data, each with `says`, `offers`, `column`; and the rows without a cell: found earlier with no relation known, `attached` with each relation, `number-changed`, going (the column as if there were no invitation), past day 30 not looked again, `asked` confirmed and then missed; on day 40, an invitation Zalo refused and one that stayed unclear with a later lookup saying `unknown` → both offer «Kết bạn». `greeting.test.ts`: names of 72, 73, 91, 92 and 120 characters, a name beginning with «Sàn», each opening text written out; none over 150; no «sàn Sàn»; `"   "` blank, 150 fine, 151 long.
- [x] **Step 2: Failing tests, doors** (24/12, for the five doors that need no table of 073; `GET relations/[contact]`, `readRelations` and `readZaloPeople` wait for it). `people-http.test.ts` with a fake client: strict bodies; a list of numbers, of contacts or of conversations, a time to send, a missing `requestId` → 400 and no task; roles → 403; refusals → 409 `{error: "conflict", why}`; not connected, disconnected and expired → 409 and no task; `Cache-Control: no-store`; a log line holds an error code only.
- [ ] **Step 3:** `npx vitest run src/modules/messaging --coverage.enabled=false` → FAIL. **Step 4: Implement** on ZL-2's `createInboxHandlers` pattern. `readRelations` is one statement: `my_owner_contacts()` left join the conversations of this account, their rows, `app.messaging_read_task(invite_task)`, and the contact's own row. What is known of an owner, first match: an unlocked conversation of this account; the contact's own row; a locked conversation (`number-changed`); `never`. The person spoken of: the one with an invitation in force, else the one looked at last. An invitation whose task says `friend` makes the relation `friend`; one that ended `unclear` and is confirmed is `asked`; one that did not go is no invitation; an `asked` the door no longer counts (Task 3) comes out as `unknown`. `keepsListing(client, listingId): Promise<boolean>` asks for the unit itself: a unit without an owner yet is kept too.
- [ ] **Step 5: Failing test, then PASS, with a machine turn:** `tests/db/ket-ban-api.db.test.ts`: every cell and every row without a cell built in the database → `standing(view).offers === "invite"` exactly when the invitation door accepts; the door for a contact always asks Zalo, also when a conversation exists; first number only; an owner without a number (Review Focus 5) and a unit kept by somebody else → 403, no task; `offer` of a brokerage not connected → null, and expired carries the admins and no name of the account; reading 60 contacts is one statement; with `messaging_read_task` made to fail, then `messaging_state`, `GET /contacts` still answers 200 with all 60 contacts, `relations: null` the first time and no `beside` the second, and the same transaction can still be read from. `readRelations` through `messaging/server` with a list: the five cases each come out as described above, and an invitation of 31 days ago is still there with `held: false`; a list that also names an owner of a colleague's unit, a buyer and a contact of another company answers only for the person's own owners; an empty list and a brokerage not connected → `{}`.
- [ ] **Step 6: Commit** `feat(messaging): look an owner up and invite them, one press at a time`

### Task 5: Two shared parts of the tables

Serves E9, E12. `independent: true`

**Files:** Modify `src/components/candidate/{row-actions,data-region}.tsx` · Test `src/components/candidate/row-actions.test.tsx`, `tests/truoc-sau.test.tsx` (start from `ban-mau/truoc-sau.test.tsx.txt`)

**Interfaces — Produces:** `RecordAction` gains `mine?: boolean`, used instead of the row's own when present · `useWalkIds(ids: string[], openId: string | null, viewKey: unknown): string[]` in `data-region.tsx`, given to both panels.

- [x] **Step 0: The button half,** alone and first: `RecordAction.mine` with its two tests, `df9154662`. The steps below are what is left, the «Sau» half.
- [x] **Step 1: Failing tests.** An action with `mine: true` on a row that is not mine shows for a role with scope `own`, and the row's other actions stay hidden. The nine cases of E12's «Sau», in one table of data: the open row leaves by itself; it leaves with another row; sorted by the changed column → on from its new place; a filter change that hides only the open row, one that hides several, a word typed into a column's filter → both off; already stepped on, then filter, order or grouping changes → off.
- [ ] **Step 2:** `npx vitest run tests/truoc-sau.test.tsx src/components/candidate --coverage.enabled=false` → FAIL.
- [ ] **Step 3: Implement.** `viewKey` changes with the filters, the order (field and direction) and the grouping. While it is the same and the open row is gone, the open row keeps its place: after the nearest row that stood before it and is still there.
- [ ] **Step 4:** PASS, and `tests/behavior.test.tsx`, `tests/ho-so-can.test.tsx` PASS with no changed line. **Step 5: Commit** `feat(ui): walk on from where a row stood when it left the list by itself`

### Task 6: The block «người Zalo»

Serves E1 to E6, E9, E10, E10U. Depends on 4, and on NQ-B in `main`. `independent: false`

**Files:** Create `src/modules/contacts/ui/person-slots.tsx`, `src/modules/messaging/ui/person/{copy.ts,column.ts,use-people.ts,person.tsx,greeting-box.tsx,people.tsx}`, tests beside `use-people` and `person` · Modify `src/modules/contacts/ui/index.ts`, `src/modules/messaging/ui/index.ts`, `src/modules/messaging/ui/inbox/{drafts.tsx,copy.ts}`, `architecture/modules.yaml` only if `main` lacks `contacts` in what `messaging` may use

**Interfaces — Produces**

```tsx
// contacts/ui/person-slots.tsx: what another module may place at a person. No word of Zalo in contacts.
type SlotPerson = { contactId: string; name: string; hasPhone: boolean };
interface PersonSlots {
  column?: { column: TypedColumn; valueOf: (contactId: string) => string | null }; // after the number
  actionsOf: (person: SlotPerson) => RecordAction[]; // after «Sửa»
  beside: (person: SlotPerson) => ReactNode; // beside the number
  under: (person: SlotPerson) => ReactNode; // right under it
  underDraft: (draft: { listingId: string; phone: string; onIncomplete: () => void }) => ReactNode;
  onSaved: (listingId: string, contactId: string) => void;
  onList: (beside: unknown) => void; // the list was read again, with what the page read beside it
}
PersonSlotsProvider({ slots, children }); usePersonSlots(): PersonSlots | null;
// messaging/ui
<ZaloPeople people={ZaloPeople | null}>{page}</ZaloPeople> // null: the children alone, no slot, no space
<ZaloPerson contactId name photo?: boolean /> // photo false in the inbox
<GreetingBox conversationId name onDone onCancel />
```

State of `use-people.ts`, by contact and one for the number being typed: looking (task id), the fresh card (name, picture, in memory), a sentence only the presser sees, the relation. A task is asked for every second, as in the inbox. An answer for a number no longer in the field is dropped. After a lookup or an invitation ends, `GET relations/[contact]` gives the truth. `under` unmounted or another person opened → the card is forgotten.

**An open box keeps its person.** «Kết bạn» takes the conversation the block speaks of at that press and keeps it, by contact, until «Thôi», Esc, or an answer to «Gửi lời mời» that says the person was invited or can no longer be. Until then the box, the sentence above it, its draft and the send all use that conversation, whatever is read again: `onList`, `GET relations/[contact]`, a colleague's lookup that found another person behind the same owner. What was read waits and shows when the box closes. A box left open is still open when its owner is on screen again; none is ever opened for anybody else (SP-3).

**Typed words are asked about before they go, with NQ-B's own function.** Only «Thôi» and Esc inside the box drop words. When the box no longer holds the greeting it opened with, both go through `ask(go, leave)` of `useRecordAsk`, with `dirty` read from the box's words and the sentences of `FRAME_COPY.discard`: «Ở lại» or Esc keeps the words and puts the cursor back in the box; «Bỏ thay đổi» closes it, and the next «Kết bạn» opens with the greeting again. Nothing is asked when the words are the opening ones, while sending, or once the answer says the person was invited or can no longer be. Going to another owner, to another conversation or closing the record loses nothing, since each person's words stay while the page is open (design), so those ways out ask nothing and the box does not call `useRecordLeave`. The inbox has no record panel: the same function must ask there too. When NQ-B's function in `main` cannot do that, or its check of typed fields does not count this as wired, this stops and asks the coordinator; no second question is written.

**One press, one `requestId`, as ZL-2 does it.** ZL-2 repeats a call that got no answer, in a `for` of a few tries with the same body, and keeps the id of an unsettled press beside the draft (`press` in `drafts.tsx`, at `6a5dc8043`). The greeting uses that same place and that same repeating function, so there is one way in the product. The id goes when the words change or an outcome is known. Once an answer to it was lost, a later answer without a reason of the rules (401, 403, 404) is no outcome: the id stays, and the person reads that nobody knows. Only a stored invitation or a refusal with a reason ends it, because the server looks for the id before it looks for a reason. One test loses the first answer, gives each of the three, then presses again: the same id, one invitation. Leaving the screen or looking at another draft does not remove it. Taken from `main` at Task 0, whatever its names are then; when `main` does not have it, this stops and asks.

- [ ] **Step 1: Failing tests,** `use-people.test.tsx`: one `requestId` for one press, used again when the call is repeated without an answer, and also when the person leaves the screen, comes back and presses again with the same words; a new one after an outcome or after the words changed (Review Focus 1); a box open for X while the list is read again and says Y for the same owner → the box, the sentence and the send stay with X, and after «Thôi» the block speaks of Y; saved while looking → tied once the task ends, no second lookup; tied as `missed` and `attached`; saved after 15 minutes → nothing tied, nothing asked; an answer for the old number never shows; 401 → `signed-out` and the asking stops (Review Focus 4); nothing asks Zalo when a person, the list or the page opens; no key in browser storage.
- [ ] **Step 2: Failing tests,** `person.test.tsx`: every `ST-*-zalo-*` row with its exact sentence and button, no dimmed button in any but «đang gửi»; seven reasons × two verbs, and an invitation ended as `number-changed` shows the design's sentence for a changed number; the card's person is not the one invited → «Đã mời kết bạn 24/12 · [Tên], ở số khác của chủ nhà này.»; colleagues get no name or picture. The box: opens with the greeting and the cursor in it; Enter breaks the line; Esc and «Thôi» close the box, not the record, and the cursor returns to «Kết bạn»; the question, two ways («Thôi», Esc) × words untouched, changed, changed and put back, sending × in the record and in the inbox: only «changed» asks, once, with 0 calls sent, «Ở lại» keeps the words and the cursor, «Bỏ thay đổi» closes and the next opening holds the greeting; with changed words «Sau» and closing the record ask nothing, and the words are there on return; blank and 151 characters → the sentence, cursor in the box, no call; a double press sends once; not gone → words kept, red edge; the last place of the day taken meanwhile → the locked line in place of «Gửi lời mời», words kept; two people each keep their own words, and the send carries the conversation on screen (Review Focus 2).
- [ ] **Step 3:** `npx vitest run src/modules/messaging/ui --coverage.enabled=false` → FAIL. **Step 4: Implement,** matching the prototype's layout (`Item`, `Avatar`, `InputGroup`; the picture is decoration, `alt=""`; results in a polite live region; 44 px targets on a phone through `TouchTarget`). `drafts.tsx` learns a third pane, `greeting`. The lookup sentences ZL-2 has stay in `inbox/copy.ts`; it gains «Sàn đã đổi số Zalo.» and «Zalo của sàn chưa làm được việc này.»
- [ ] **Step 5:** PASS; `python3 tools/boundaries.py` → green: `contacts` imports nothing of `messaging`. **Step 6: Commit** `feat(messaging): one block for an owner on Zalo`

### Task 7: Contacts and the inventory

Serves E1, E2, E4, E6, E7, E10, E12. Depends on 5, 6. `independent: true` beside 8

**Files:** Modify `src/modules/contacts/ui/{owner-part,contacts-grid,contacts-door}.tsx|ts`, `src/modules/contacts/{contacts,contacts-http,server}.ts`, `src/app/api/v1/contacts/route.ts`, `src/app/(app)/contacts/page.tsx`, `src/app/(app)/inventory/page.tsx`, `design/screens/{contacts,inventory}.yaml`, `design/patterns/{luoi,ho-so-can}.md` · Test `src/modules/contacts/ui/{owner-part,person-slots}.test.tsx`

**Interfaces — Produces:** `contactsHandlers().list(req, beside?: (client: DbClient) => Promise<unknown>)` and `myContacts(beside?)`: whatever `beside` gives travels as `beside` in the same answer, read in the same transaction. The route and the page pass `readZaloPeople`.

- [ ] **Step 1: Failing tests** with a plain stand-in for the slots (no Zalo): each slot is drawn where the design puts it: under the number field, not between the field and its error; under the owner's line; in «…» after «Sửa»; beside «Hiện số»; right under that line; the column third, after the number. `hasPhone` comes from `phoneTail`, which both lists already have. `onSaved` carries the saved contact's id, also when the number was already a contact's. «Tìm trên Zalo» of a table row opens that record. Without slots the drawn HTML equals today's, byte for byte, for the owner part, the table and the record.
- [ ] **Step 2:** `npx vitest run src/modules/contacts --coverage.enabled=false` → FAIL. **Step 3: Implement,** then place `<ZaloPeople>` around both pages. The column is `valueColumn` with kind `select`; `column-kind.ts` is not touched.
- [ ] **Step 4: Failing test, then PASS:** the four «—» kinds of people show the locked line «Chỉ kết bạn được với chủ nhà của căn bạn giữ.» in the record and no action in «…»; an owner without a number has no «Tìm trên Zalo» (Review Focus 5); `relations: null` → every contact in the table, the column with empty cells, no word, button or locked line of Zalo in the record; a role without `findOwnerOnZalo` and a brokerage not connected get no slot at all; expired → one locked line for a record; the list read again brings new words into the column.
      **Left for the turn that has 073:** placing `<ZaloPeople>` around both pages, the rows of the two screens in `design/screens/` and `design/structure.yaml`, and the sample pages. A row says that a screen shows something, and until then neither page does.
- [ ] **Step 5:** Sample pages show every state for the screen ledger; `make design` and `python3 tools/proof_gate/check.py --root .` → green. **Step 6: Commit** `feat(contacts): show who is on Zalo, and invite from the contact and the unit`

### Task 8: The inbox

Serves E3, E4, E5, E10. Depends on 6. `independent: true` beside 7

**Files:** Modify `src/modules/messaging/{conversation,conversation-store}.ts`, `src/modules/messaging/ui/inbox/{conversation-list,conversation-pane,inbox-screen,copy}.tsx|ts`, `design/screens/inbox.yaml`, `design/patterns/hop-thu.md` · Test the four test files beside them

**Interfaces — Produces:** `InboxView` gains `offer?: ZaloOffer` and `owners[].relation?: RelationView`; `ConversationView` gains `relation?: RelationView`, only while the conversation has no message. The sentence and the box both follow `relation.conversationId`. A pane opened by contact shows that conversation only when none of the contact's conversations has a message, whatever the account and locked or not; otherwise the newest, as today. Whichever is open stays open by its id: a later lookup or message never changes it while the greeting box is open.

**Corrected after the owner approved the plan (24/12, with the coordinator).** The plan said «none … on this account». After the brokerage changed its Zalo number, the old messages belong to the old account, so the row of that owner would have opened an empty conversation and the old messages could not be reached. That broke the approved scope («Cuộc đã có tin thì Hộp thư không có «Kết bạn»») and the ZL-2 test «after the brokerage changed its number, the old conversation is closed and a lookup starts a new one», which stays word for word. No criterion changes.

- [ ] **Step 1: Failing tests:** each ZL-4 row of «Trong Hộp thư» with its sentence and button; the relation's sentence replaces «Đã thấy trên Zalo.» and the middle of the frame still says «Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.»; looked up elsewhere and not found, or attached → shown at once, no lookup; initials and the name of the contact book, never a Zalo name or picture; writing → the box of the conversation is the greeting box and the «Enter để gửi…» line is gone; connection lost or expired → «Chưa mời được: …» in place of the button, words kept, and back by itself when connected; unclear or past 30 days → «Tìm trên Zalo» through `lookups/contact`; an owner with two silent conversations: the sentence, the box and the receiver are the same person; **X and Y:** A writes a greeting to X, a colleague looks the owner's other number up and finds Y, the inbox is read again twice → the open conversation, the box and the words are still X's and the send carries X; after «Thôi» Y may show; a message from Y meanwhile changes nothing either; an owner just found as a new, silent person: with messages under the brokerage's former account → the old conversation opens; with messages in a conversation locked because the owner's number changed → that one opens; in both the sentence is ZL-2's own for that `block`, and there is no «Kết bạn»; with no message in any conversation → the person just found opens, with «Kết bạn»; a conversation with messages has no «Kết bạn»; a message that arrives while the greeting is being written → the conversation shows, and the greeting stays as a draft to copy.
- [ ] **Step 2:** `npx vitest run src/modules/messaging/ui/inbox --coverage.enabled=false` → FAIL. **Step 3: Implement.** **Step 4:** PASS, every older test of the inbox unchanged. **Step 5: Commit** `feat(messaging): invite an owner from the inbox`

### Task 9: Whole-path tests and the grading command

Serves E1 to E10, E12. Depends on 7, 8. `independent: false`

**Files:** Create `tests/e2e-db/ket-ban-{tim,khong-thay,moi,da-moi,ket-cuc,chua-noi,quyen,du-lieu,mot-lan-bam,lan-luot}.spec.ts`, `tests/e2e-db/ket-ban-san.ts`, `tests/e2e/ket-ban.spec.ts`, `_acceptance/so-co-zalo-va-ket-ban/rang/{chay.sh,pha.mjs,pha.pw.ts,playwright.config.ts}` · Modify `tests/zalo-khong-gui.test.ts`

- [ ] **Step 1:** One spec for each criterion AC-1 to AC-9 and AC-12, with the fake Zalo, the real service process, Postgres and the browser, covering the cases of its eval as `evals.yaml` words them. The world extends `hop-thu-san.ts`. The fake Zalo gains an answer for each relation, the codes 225, 222 and 215, a number nobody knows, a late answer, and the three extra fields. E5 reads its 26 + 14 cells from the data of `relation.test.ts`.
- [ ] **Step 2:** `tests/e2e/ket-ban.spec.ts`: every state at 360, 414, 1024, 1440, light and dark: no sideways scroll, axe 0, 44 px, a 60-character Zalo name, keyboard only; the same state says the same words in all three places, except the one written case.
- [ ] **Step 3:** The static half of E9, in `tests/zalo-khong-gui.test.ts`. `placeTask` with `find-user` or `ask-friend`, and the functions of `use-people.ts` that look up or invite, stand in no loop, `map` or `forEach`. The doors `lookups/*` (POST) and `invitations` are called only through ZL-2's repeating function: the one loop allowed, and only because the body with its `requestId` is made before it. No bar for several rows names `findOwnerOnZalo` or `sendFriendInvitation`; the contacts table has no tick box. Its breaks are cases of the test: a loop over rows, a `requestId` made inside the repeating loop, a list of people given to it, a bulk action, a lookup when a record opens, a greeting box opened for the next person.
- [ ] **Step 4:** `pha.mjs` applies every break named under «Chiều đỏ» to a copy of the tree and asks for its pinned message; a break that stays green fails the command. Breaks of migration functions edit 073 in the copy.
- [ ] **Step 5:** `chay.sh E1` … `E10`, `E12`, `anh`, `dien-lai`, with its own `DB_LANE=zl4` and port. Independent specs run as separate processes, at most two at a time; E4, E8 and E12 run alone. The table below is one list in `chay.sh`: each file runs whole. Every call of `chay.sh` first checks the list, and stops when a file named `ket-ban*` under `tests/` is not on it, or when a command on it has `-t`, `--testNamePattern`, `-g` or `--grep`; both are breaks in `pha.mjs`.

| Case | Runs whole, besides its own `tests/e2e-db/ket-ban-*.spec.ts`                                                                                              |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E1   | `src/modules/contacts/ui/{owner-part,person-slots}.test.tsx`                                                                                              |
| E2   | `services/zalo/test/{zalo-adapter,task-table,service-loop}.test.ts`                                                                                       |
| E3   | `src/modules/messaging/greeting.test.ts`, `src/modules/messaging/ui/person/{use-people,person}.test.tsx`, every test of `src/modules/messaging/ui/inbox/` |
| E4   | `tests/db/ket-ban.db.test.ts`                                                                                                                             |
| E5   | `src/modules/messaging/relation.test.ts`, `tests/db/ket-ban-chuyen-cuoc.db.test.ts`, `tests/db/{hop-thu,hop-thu-viec,hop-thu-api}.db.test.ts`             |
| E7   | `tests/db/ket-ban-api.db.test.ts`, `tests/db/{bang-quyen,bang-quyen-api}.db.test.ts`, `db/scripts/cach-ly.sh`                                             |
| E8   | `tests/db/{xoa-du-lieu-khong-sot,zalo-cua-san}.db.test.ts`                                                                                                |
| E9   | `src/modules/messaging/people-http.test.ts`, `tests/zalo-khong-gui.test.ts`                                                                               |
| E10  | `tests/e2e/ket-ban.spec.ts`                                                                                                                               |
| E12  | `src/components/candidate/row-actions.test.tsx`, `tests/{truoc-sau,behavior,ho-so-can}.test.tsx`, `tests/vong-doi-thao-tac.test.ts`                       |
| E11  | `tests/ket-ban-thu-that.test.ts`                                                                                                                          |

- [ ] **Step 6:** With a machine turn: each case → exit 0. **Step 7: Commit** `test(messaging): prove looking up and inviting from press to phone`

### Task 10: The trial with the real Zalo

Serves E11. Depends on 9. `independent: false`

**Files:** Create `_acceptance/so-co-zalo-va-ket-ban/rang/{thu-that,doc-thu-that}.mjs`, `tests/ket-ban-thu-that.test.ts` · Modify `docs/van-hanh/zalo.md`

- [ ] **Step 1:** On ZL-2's pattern: `thu-that.mjs` leads the owner through the five steps of E11, about five minutes, and writes `evidence/thu-that.jsonl` with `step, at, source, adapter, env, commit` only. `doc-thu-that.mjs` checks it; its breaks (a step missing, a file of the flow changed since, the fake Zalo) are cases of its test. Rehearse with `chay.sh dien-lai`.
- [ ] **Step 2:** The runbook gains: product first, then service, and «Zalo của sàn chưa làm được việc này.» in between; the four unknowns of the design with room for what the trial shows; codes 222 and 215 as assumptions with their source, and where to read a number nobody knows in the log: a full contact list or too many invitations may show up as one, and the screen then says «Chưa rõ».
- [ ] **Step 3: Commit** `docs(ops): add inviting owners to the runbook of the Zalo service`. The owner does the trial, together with ZL-2's when that one is still open, before the evidence gate. The machine looks up no real number.

### Task 11: Finish

- [ ] `make log`, wiki pages, `/verify`; one fresh reviewer reads the whole branch with Review Focus in hand; findings fixed.
- [ ] With machine turns: `make test`, then `make check`, then `make e2e`; contract to `implemented`, `make check` again.
- [ ] The evidence card says in plain words, with the rule as it is now and never the old sentence of the scope page: «Cuộc trò chuyện chỉ tự chuyển khi liên hệ cũ đã bị xoá khỏi sàn; liên hệ cũ chỉ bỏ số thì cuộc ở lại.» The scope page itself stays as it was approved, with its note. Then: (1) this limit, word for word: «Nếu số ghi nhầm ở liên hệ cũ rồi mới ghi sang đúng người, thì cuộc trò chuyện vẫn nằm ở liên hệ cũ; sàn chưa chuyển được, chủ nhà ấy tạm thời chỉ gọi điện.»; (2) that AC-5 is narrower than the page approved at 14:02 on 24/12, which also moved the conversation when the old contact had dropped the number, and that the owner chose it the same day («Không giữ dấu»); (3) the limit until ZL-3: «Tới khi có ZL-3, số mới do chính người trong cuộc trò chuyện đưa vẫn mở lại được lối mời và gửi, màn không nhắc gì.»; (4) which older signed tests changed their expected numbers.
- [ ] Measure with the pre-merge check which signed records are stale (174 + 4 expected). Pin them again in **one** run when the coordinator says this row is first in the merge queue, not before.

## How it is carried out

One implementer in this session, task by task. Tasks 3, 4 and 6 lean on one another's exact answers, and a wrong guess between them is an invitation sent to the wrong person. One fresh reviewer reads the whole branch before grading.

## Where each criterion is built

AC-1: 4, 6, 7 · AC-2: 4, 6, 7 · AC-3: 1, 3, 4, 6, 8 · AC-4: 3, 4, 7, 8 · AC-5: 1, 3, 4, 6, 8 · AC-6: 0, 4, 7 · AC-7: 3, 4, 7 · AC-8: 3, 4, 6 · AC-9: 1, 4, 6 · AC-10: 2, 6, 7, 8 · AC-11: 10 · AC-12: 4, 5, 7 · whole path: 9
