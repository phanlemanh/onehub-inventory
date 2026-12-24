# ZL-3 Assigning Conversations and Who Sees What — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A team lead sees every conversation nobody is looking after, gives it to one person, and a stranger's words never reach the wrong owner: each role sees and does exactly its row of the permission table.

**Architecture:** One database function answers «who is in charge of this conversation» and every door, row rule and grant asks it. One other function holds every reason a conversation is locked, and the press, the grant and the screen all read that one. Tables, rights and locks live in migrations 074 to 076, what ZL-4's own table needs in 077; all four are written once, on the bodies `main` has when ZL-4 is in it.

**Tech Stack:** TypeScript on Node 24, Next.js 16 route handlers, React 19, Postgres with forced RLS, zod, Base UI and ReUI, Vitest, Playwright.

**Spec:** `_acceptance/hop-thu-giao-va-quyen/design.md` · `contract.md` · `evals.yaml`, same folder. The executor reads all three, then ZL-4's plan (`docs/superpowers/plans/2026-12-24-so-co-zalo-va-ket-ban.md`) before Task 1.

## Read against

- ZL-2: real code, pull request 430 at `eca68132a` (`db/migrations/072_hop_thu_zalo.sql`, `src/modules/messaging/**`). Not in `main` yet.
- ZL-4: only its plan, pull request 431 at `7c140030d`. **Migration 073 does not exist.** Every line marked **[073?]** is an assumption about it; Task 1 checks each one before the code that leans on it.
- The draft description of 073 arrived on 24/12 at 23:15 through the coordinator (never run on Postgres; two parts still wait for the owner: what the messaging role may do on `messaging_relations`, and `messaging_contact_removed`). What it settles for this plan: the names and values of `messaging_relations`; `messaging_attach` and `messaging_refusal` get new arguments (`p_moves`, `p_task`), so 076 and 077 copy their bodies from 073; `messaging_tidy`, `messaging_store_message`, `messaging_service_report`, `messaging_state` and `messaging_still_allowed` are not replaced by it, so 074 may copy them from 072. `left_merge_at` waits for the second answer of the owner. `sendFriendInvitation` exists only from 073 on, so its cell for the team lead goes in 077.
- Who holds which file: the MacBook's answer of 24/12, through the coordinator. ZL-2 is expected in `main` on the evening of 25/12, NQ-B on 26/12, ZL-4 on 26 or 27/12.
- NQ-B: function names from its approved plan, no code. Marked **[NQ-B?]**.

## Global Constraints

- No code before the coordinator says which rows are in `main`. Stage 1 needs ZL-2 only and touches files nobody else holds. Stage 2 needs ZL-4, which comes after NQ-B. Nothing is built on another row's branch.
- **Deadline: 31/12** for this row, with the rest of the Zalo work and what it stands on (owner, «Chốt 31/12»; the coordinator, 24/12: both rows are in it). The roadmap session expects this row on 28/12, morning to noon. The Timebox line of `opportunity.md` stays empty, as it was on the card the owner approved.
- **Written on top of the row before it** (owner, 24/12 at 21:44, in the roadmap session: «Chốt 31/12», the choice that says «cho viết chồng»; the milestone is 31/12). Stage 1 is written on ZL-2's branch `feat/hop-thu-zalo` without waiting for `main`; its latest commit is fetched at the start of each part and noted in the ledger. Code stays on this machine: it is graded and pushed only when the rows before it are in `main`. Stage 2 keeps its condition below until the coordinator says ZL-4's branch holds 073.
- **Two pieces of 073 wait for the owner's word** (coordinator, 24/12), and nothing here is built on them before it: (a) what the Zalo service may do on `messaging_relations`; (b) the function that says a contact was taken out and owns no unit any more. (a) is met only in Task 9, by the branch of `messaging_refusal` for an invitation, and as lines copied unread in Task 5. (b) is met only in Task 5, where a conversation leaves a contact taken out of the book (`messaging_attach` with `p_moves`), and by `left_merge_at`, which Task 2 creates for it. The rule model does not change with (b): there a contact who still owns a unit cannot be taken out. Tasks 1, 3, 4, 6, 7 and 8 need neither.
- **This branch is never merged before 073.** `db/scripts/migrate.sh` applies whatever file name is missing, in name order: with 074 in first, staging would run 074 then 073 while a fresh database runs 073 then 074, and no test on a fresh database would show the difference.
- Migrations `074_giao_va_quyen_hop_thu.sql` (Tasks 2, 3), `075_giao_cuoc.sql` (Task 4), `076_khoa_va_xac_nhan.sql` (Task 5), `077_noi_hop_thu_voi_quan_he.sql` (Task 9); decision page `0103`. **A migration is committed once, when its task is green, and never edited after that,** also on this branch (`.claude/hooks/guard-edits.sh` stops it, and nobody goes round the hook). A mistake found later is a new file with the next number.
- **Migration numbers follow the order of arrival** (coordinator, 24/12). Staging applies a file when it arrives, a fresh database in name order; so of two rows that replace the same function, the one that reaches `main` later carries the higher number, and copies the body `main` then has. Held: 074 to 077 for this row, 078 and 079 for ZL-5, 080 for ZL-7. **The order is ZL-3, ZL-5, ZL-7** (the MacBook agreed, 24/12). If ZL-7 is finished before ZL-5, those two settle their own order again; ZL-3 is first in every case. ZL-7 (`_acceptance/the-can-va-anh-chu-gui`, scope only, pull request 434 at `f95be4c9e`) has to touch `messaging_place_task`, `messaging_refusal` and what an erase does (`messaging_follow_contact` or `erase_contact`), and the lines of `conversation_entries`. ZL-7 writes its bodies of these functions, and the checks on `conversation_entries`, from the last version of this row. The numbers are checked against `main` again before the merge; a committed file is not renamed.
- **SP-1:** every new table has `company_id`, forced RLS and a case in the isolation suite; whoever is given a conversation works at that company. **SP-3:** assigning, saving, unlocking, merging, locking a person place no task; one press looks up one number; no list of conversations at any door. **SP-4:** the customer page imports nothing of `messaging`. `PRODUCT-INVARIANTS.md`, `governance/` and `.github/workflows/` are not touched.
- **Permission table** (the owner's Hỏi-4), held by the database, not only by the doors:

| Action                                                                            | ListAgent                                       | TeamLead               | CompanyAdmin | BuyerAgent |
| --------------------------------------------------------------------------------- | ----------------------------------------------- | ---------------------- | ------------ | ---------- |
| `viewConversations`, `sendMessage`, `addInternalNote`, `changeConversationStatus` | own: keeps a unit of that owner, or is given it | company                | company      | —          |
| `assignConversation` (new)                                                        | —                                               | company                | company      | —          |
| `saveSenderAsContact` (new)                                                       | own: is given it                                | company                | —            | —          |
| `unlockConversation` (new)                                                        | —                                               | company                | —            | —          |
| `findOwnerOnZalo`, `sendFriendInvitation` **[073?]**                              | own: keeps a unit; being given it is not enough | company, except buyers | —            | —          |
| First message to someone who never wrote                                          | nobody; ZL-5 opens it for the keeper            | nobody                 | nobody       | —          |

- **Values:** the assignee sees it within 30 seconds; the notice of a colleague within 15 and gone within 60 (a mark is stale after 45 seconds); a stranger's line lives 30 days from `arrived_at`: readable on day 29, unreadable after, even before the tidy; 100 lookups and 20 invitations a day stay shared.
- Sentences word for word from the state table of `design.md`, in `src/modules/messaging/ui/inbox/copy.ts`; a sentence ZL-2 or ZL-4 already has is imported. No dimmed button: a line stands in its place. No count on a place. A number is shown as its last three digits, and only in the unlock dialog.
- A stranger's own number is a **claim**, never proof. Rules about units, about who sees a conversation and about sending to an owner read `conversations.contact_id` only.
- **Files other rows hold** (MacBook, 24/12). Free once ZL-2 is in `main`: `contacts/owners-http.ts`, `contacts/ui/contacts-copy.ts`, `contacts/create.ts` (new), `src/app/(app)/nav.ts`. Held until ZL-4 is in: `contacts/server.ts`, `contacts/contacts-http.ts`, `person-slots.tsx` (ZL-4 makes it), all of `src/modules/messaging/**`, its doors under `src/app/api/v1/messaging/**`, the inbox screen, and migration 074, which stands on 073. Held until NQ-B **and** ZL-4 are in: `contacts/ui/contacts-grid.tsx`, `contacts/ui/owner-part.tsx`. By ZL-4's plan it also changes `ontology/{actions,relations,labels}.yaml`, `architecture/modules.yaml` and `listings/{kept-units,server}.ts`: held as well. Any other file of `src/modules/contacts/` is asked for through the coordinator first.
- Test data is `[Tên]`, `0900 000 0xx`. Tests move stored times; none waits. Database tests, browser tests and `make check` need a machine turn. A whole `tests/db` run uses at most three workers.

## Review Focus

1. A shaky line repeats «giao», «Lưu» or «Đúng là họ nhắn» after the first call went through: one line in the conversation, one contact, one unlock, and the screen shows the result, not «vừa giao cuộc này cho». (Tasks 4, 6)
2. The same person has the conversation open on phone and computer: they never read that they themselves are also there, and closing one of the two does not make the other disappear for a colleague for longer than one beat. (Task 4)
3. The team lead opens the picker, the person is locked meanwhile, the team lead chooses them: refused with a sentence, the list is read again, nothing is written. (Tasks 4, 7)
4. A brokerage with 2,000 conversations: the inbox asks the database a fixed number of questions however many there are, and the list stays under one second in the test world. (Tasks 2, 4)
5. A name of 200 characters, a number typed as `+84 900 000 001` or with dots, a name that is only spaces: read the way Contacts reads them, or refused at the field, and the typed text stays. (Tasks 6, 8)

## What the real code of ZL-2 says about the contract's assumptions

- **G1** holds, but the rule «keeps a unit of that owner» is written twice in 072: `app.my_owner_contacts()` in the row rules and the body of `app.messaging_still_allowed`. Task 2 makes it one.
- **G2, G4, G7** hold: `conversations.contact_id` is null for a stranger, an open conversation is read every 3 seconds and the list every 15, `started_at` is the hour the conversation began.
- **G3, G5** hold with one place moved: the refusal of someone without a contact is no longer in `app.messaging_place_task` but in `app.messaging_refusal`, asked at the press **and** again at the grant. Places 1, 2 and 6 of the design are therefore one function now.
- **G6:** three of the four table names are real; `messaging_relations` is still **[073?]**.
- Not in the contract: `conversation_entries.kind` is held by a check, so an assignment line needs that check replaced; the runner's order (above); once the row rule of `conversations` widens, ZL-4's rule on `messaging_relations` (`conversation_id in (select … from conversations)`) **[073?]** would open to an assignee and an admin by itself. 077 closes it, which is one more reason 074 never travels alone.

## Decisions made while planning

- **Nothing in the database is written twice.** An earlier version of this plan wrote 074 to 076 on ZL-2 alone, with a draft for the functions ZL-4 replaces too. Those files are held until ZL-4 is in `main`, so the migrations are written once, on the bodies `main` then has, and there is no draft to keep in step. The price: the first database test of this row runs on 27/12 at the earliest. What takes its place meanwhile is the lock rule, which already runs without a database. A guard test holds that nothing of ZL-4 is lost.
- **The assignment is columns on the conversation, its history is lines in it.** Who has it now is read with every list, so it stands on the row; each change is a `conversation_entries` row of a new kind, so the right to read it, isolation, erasure and the 30 days come with the words around it.
- **An assignment counts only while the person can do the work** and only if it was made after they last joined. Nothing has to be written when someone is locked, unlocked, removed or invited again.
- **What a lookup taught is remembered for each number and each person it showed,** not for each contact: first hour, last hour, on that account of the brokerage. «Opened by whom», «not looked up yet», «nobody», «someone else», the button that looks up the missing number and the reminder all come from this one table.
- **Locked unless a ground stands, and the grounds are one closed list in one function.** Every round of review found another way for an impostor to be sent to, first because a rule said when to lock and one case was not in it, then because a fact was written wrongly: whose unit it is, who stood there before, what they had said. The rule is now written the other way round, as a pure function that runs today without a database (`_acceptance/hop-thu-giao-va-quyen/rang/khoa/luat.mjs`), and the SQL is written from it. An event writes a fact; it never opens anything and never empties a fact.
- **A stranger who wrote first and is found through the number of an owner who already has someone else is not attached.** ZL-2 attaches them today; the contract asks for the stricter rule. Someone who never wrote is still attached as in ZL-2. A number Zalo shows by itself (`read-profile`) is a lookup like any other, with no exception of its own.
- **Who a call set aside is read from the call.** The line of a call says whether someone else stood at that owner. Who that was is read from what the lookups of that owner had shown by then. From then on no lookup opens the one set aside at **that** owner, whatever is merged into it later. On another account of the brokerage nobody of before can be recognised, so there every lookup of that owner is refused as well, except one: the very number that was called, while that call still counts. Whoever it shows is open, and that may be the one set aside if the number is theirs by then (limit 6, accepted by the owner). Two ways lead back, both in the contract: a new call under the conditions of AC-12 (the sure number shows them now), and being found as the owner of a new contact after the old one was taken out of the book.
- **Nothing is kept of a number that was taken off** (the owner, 24/12: «Không giữ dấu»): its row stays with the phone emptied, only which side and which hour, as `phone_changed_at` of ZL-2 already tells an hour. The stranger's number typed again can therefore not be recognised, only suspected: the rule locks when a number of another side went before and nobody knows whom it showed.
- **What somebody said of themselves is kept when they are found somewhere.** Found at a contact that never owned a unit, a person who gave an owner's number, or whom an owner's number showed, is still only a claim and stays locked. The claim goes when it is corrected, when a call settles it, or when the personal data of the last contact with that number is erased.
- **Merges made before 074 are locked too.** For them no number has a recorded lookup, so the first press on «Tìm trên Zalo» settles it, as long as the old rows can still tell whose the number is (Task 2). Counted on staging before the merge; the evidence card gives the number.
- **The hour Zalo was first connected,** for a brokerage that signed in twice or more before 074, is the earliest of what the tables show and the moment 072 ran. Before 072 nobody's words could be stored, so it cannot be too late.
- **Seven new doors: two read, five write, and each write takes one conversation.** «Hoàn tác» is the assignment door again with the previous person and the assignment it undoes.

## What can run first

| Part                                                                     | Needs          | What it can prove before ZL-4                                         |
| ------------------------------------------------------------------------ | -------------- | --------------------------------------------------------------------- |
| The lock rule and its test, `create.ts`, the merge sentence (Tasks 0, L) | ZL-2           | The rule in full, without a database; creating a contact on one table |
| Words, tables, rights, isolation, in charge (Tasks 1 to 4)               | **ZL-4**       | Nothing                                                               |
| Locks in the database, strangers, unlocking (Tasks 5, 6)                 | **ZL-4**       | Nothing: that the SQL says what the rule says is measured in Task 5   |
| Screens (Tasks 7, 8), team lead looks up and invites (Task 9)            | **ZL-4**, NQ-B | Nothing                                                               |
| Grading round, counts, merge (Tasks 10, 11)                              | all three      | Nothing                                                               |

Two of the free files still wait in part: `owners-http.ts` passes the number an owner was recorded by, for a column 074 brings (Task 2), and `nav.ts` names three places the inbox does not have yet (Task 7). The isolation suite and `tests/db` are the slowest part of grading, so they run at the end of Task 3 and not first at the end of the row.

## Order

| Stage          | Tasks                                       | May start                                                      |
| -------------- | ------------------------------------------- | -------------------------------------------------------------- |
| 1 · after ZL-2 | 0 → L                                       | ZL-2 in `main` and the coordinator assigns the row             |
| 2 · after ZL-4 | 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 | ZL-4 in `main`, and NQ-B with it; Task 7 waits if NQ-B is late |

## Files

| File                                                                                                    | What it is for                                                          |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `db/migrations/074_giao_va_quyen_hop_thu.sql`                                                           | tables, columns, permission rows, who is in charge, row rules           |
| `db/migrations/075_giao_cuoc.sql`, `076_khoa_va_xac_nhan.sql`                                           | assigning and presence; locks, claims, the call                         |
| `db/migrations/077_noi_hop_thu_voi_quan_he.sql`                                                         | a team lead's right to invite, and the rule on relations                |
| `tests/giao-luat-khoa.test.ts`                                                                          | the lock rule of `rang/khoa/` as a test of the repository               |
| `src/modules/messaging/conversation.ts`                                                                 | pure: places, in charge, what a lock says and offers                    |
| `src/modules/messaging/{assign-store,sender-store,conversation-store}.ts`                               | assigning and presence; strangers, claims, unlocking; reading           |
| `src/modules/messaging/{assign-http,sender-http,inbox-http}.ts`, `src/app/api/v1/messaging/**/route.ts` | the doors and their addresses                                           |
| `src/modules/listings/kept-units.ts`                                                                    | `readUnitsByIds`: units beside a conversation, whoever keeps them       |
| `src/modules/contacts/create.ts`                                                                        | creating a contact, for the inbox and Contacts: from `contacts-http.ts` |
| `src/modules/messaging/ui/inbox/{places,in-charge,viewers,save-sender,unlock}.tsx`                      | the new parts of the inbox                                              |
| `src/app/(app)/nav.ts`                                                                                  | three places in the second column                                       |
| `tests/db/giao-*.db.test.ts`, `tests/e2e-db/giao-*.spec.ts`, `tests/ham-thay-khong-mat-dong.test.ts`    | the tests                                                               |
| `_acceptance/hop-thu-giao-va-quyen/rang/*`                                                              | the grading command                                                     |

---

## Stage 1: needs only ZL-2, on files nobody holds

### Task 0: Ground

Serves the contract's Notes. `independent: false`

**Files:** Modify `_acceptance/hop-thu-giao-va-quyen/{contract.md,design.md,chung-minh-man.md}` · Create `_acceptance/hop-thu-giao-va-quyen/duong-nen.md`

- [ ] **Step 1:** `git fetch origin`; start from the latest `origin/feat/hop-thu-zalo`, and write its commit in the ledger. Once ZL-2 is in `main`, merge `origin/main` and do step 2 again.
- [ ] **Step 2:** Compare every name this plan takes from 072 and from `src/modules/messaging/` with `main`. A different name is corrected here in one commit. A different **meaning** goes to the coordinator before any code.
- [ ] **Step 3:** Add `inbox` to `screens:` and a `## Màn inbox` part to `chung-minh-man.md`; `make coverage-matrix` → 0 problems for this record.
- [ ] **Step 4:** With a machine turn: the baseline run into `duong-nen.md`, in a clean worktree at that commit. Red lines are told to the coordinator; they are not this row's. The contract's note asks for a baseline with ZL-4 as well: Task 1 runs it once more.
- [ ] **Step 5: Commit** `chore: start assigning conversations from the merged inbox`

### Task L: The lock rule as a test, and one way to create a contact

Serves E7, E13. `independent: true`

**Files:** Create `tests/giao-luat-khoa.test.ts`, `src/modules/contacts/create.ts`, `tests/db/giao-tao-lien-he.db.test.ts`, `src/modules/contacts/ui/contacts-copy.test.ts`, `_acceptance/hop-thu-giao-va-quyen/rang/khoa/xet.mjs` · Modify `src/modules/contacts/ui/contacts-copy.ts`

- [ ] **Step 1:** `giao-luat-khoa.test.ts` imports `_acceptance/hop-thu-giao-va-quyen/rang/khoa/` and asks its table, its stories and every order of two events for 0 faults, so that a change to the rule is noticed in `make test`. Red on a copy of the rule with one clause left out. The deep sweep, the lots and the clauses stay in E7: they take four minutes.
- [ ] **Step 2: Failing test,** `giao-tao-lien-he.db.test.ts`: for the same input `createContact` and today's door write the same row and the same trace; a number that is taken → `{ taken: true }`, 0 rows; a company of its own. → FAIL → implement `create.ts` with the signature of Task 6 → PASS. The door itself changes over in Task 6: `contacts-http.ts` and `server.ts` are held until ZL-4.
- [ ] **Step 3:** The merge dialog of Contacts asks whether the two are one person: its sentence in `contacts-copy.ts`, sent to the coordinator before the commit.
- [ ] **Step 4: Commit** `test(messaging): keep the lock rule and one way to create a contact`

---

## Stage 2: needs ZL-4, and NQ-B with it

### Task 1: The concepts, the actions, their words

Serves E2, E11. Use `/ontology-add`. `independent: true`

**Files:** Modify `ontology/{actions,labels,relations}.yaml`, `architecture/modules.yaml`, `design/structure.yaml` · Create `ontology/entities/{ContactNumber,NumberLookup,ConversationViewer}.yaml` with glossary and wiki pages, `wiki/decisions/0103-giao-va-quyen-hop-thu.md`; generated files through `make gen`

- [ ] **Step 0:** Merge `origin/main`, now with ZL-4; the baseline once more. Check each **[073?]** of this plan against the real 073, and each **[NQ-B?]**. A name is corrected here; a meaning goes to the coordinator before any code.
- [ ] **Step 1:** Our own concepts, none from RESO: `ContactNumber` «Số của liên hệ» (owned by `contacts`: one number, the contact it was typed for, when), `NumberLookup` «Lần tìm theo số» and `ConversationViewer` «Người đang mở» (owned by `messaging`), each with a required `companyId`. What `Conversation` and `ConversationEntry` gain is **not** written here: it goes in with 074 (Task 2), or the ontology and the tables disagree in between.
- [ ] **Step 2:** Actions `assignConversation` «Giao cuộc», `saveSenderAsContact` «Lưu thành liên hệ», `unlockConversation` «Mở khoá gửi», with the scopes of the table above; the four inbox actions gain `TeamLead: company`, `CompanyAdmin: company`; `findOwnerOnZalo` gains `TeamLead: company`. Labels at most 17 characters; read once by the skill `design:ux-copy`.
- [ ] **Step 3:** `design/structure.yaml`: where the three new actions are done (head of the conversation; the stranger's conversation; the place of «Gửi»), citing the owner's words at the scope gate («ZL-3 và ZL-5: có làm, duyệt phạm vi, không đổi câu nào», 24/12) and the lines of `design.md` they approved. No other words are put in the owner's mouth.
- [ ] **Step 4:** Decision 0103, one page: one function for who is in charge; assigned beside the keeper, not instead; a claim is not proof; locks computed from facts; why nothing is written on a body ZL-4 still changes.
- [ ] **Step 5:** `make gen && make ontology` → green. **Step 6: Commit** `feat(ontology): name assigning a conversation and what a claimed number is`

### Task 2: Migration 074, tables, in charge, and who may

Serves E1, E2, E3, E4, E5, E6, E10. Use `/new-migration`. Depends on 1. `independent: false`

**Files:** Create `db/migrations/074_giao_va_quyen_hop_thu.sql`, `tests/db/giao-ai-thay.db.test.ts`, `tests/db/giao-nguon-so.db.test.ts`, `tests/db/giao-tin-cu.db.test.ts` · Modify `ontology/entities/{Conversation,ConversationEntry,ListingOwner,MessagingChannel}.yaml` (below; then `make gen`), `src/modules/contacts/owners-http.ts` (the number an owner is recorded by), `tests/db/hop-thu-world.ts` (add `assign`, `lock`, `unlockMember`, `removeMember`, `invite`, `stranger`, `inCharge`; `pass` moves the new times)

**Interfaces — Consumes** 072. **Produces** for Tasks 3 to 6:

Found while writing it (24/12): `contact_number_side` asks for `addListingOwner` as `contact_for_phone` does, or any role could learn whose number it is. After the backfill, a contact that was ever edited gets one row of a number taken off, without a digit: nobody can rule out that one was. The scopes of the three new actions go into `app.permissions` with the migration that opens their door (075, 076).

New columns:

| Table                  | Column                                                                                                  | Meaning                                                                                                                                                                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `conversations`        | `assigned_to`, `assigned_by`, `assigned_at`, `assignment`, `assignment_seen_at`                         | the last assignment; `assignment` is the id of its line and its version; unassigned keeps it                                                                                                                                                      |
|                        | `saved_contact`, `claimed_phone`, `claimed_result` (`found`, `someone-else`, `nobody`)                  | what a stranger says of themselves; kept when they are attached, and read as long as they stand at no contact that ever owned a unit                                                                                                              |
|                        | `stood_before`                                                                                          | the contact this conversation was attached to when 074 ran; empty for every other; follows no merge, never emptied                                                                                                                                |
|                        | `left_merge_at` **[073?]**                                                                              | the hour of the first merge of a contact this conversation left while the merge still locked it; written in 076, never emptied                                                                                                                    |
| `conversation_entries` | kinds `assign`, `confirm`; `about_user_id`, `about_name`; `number_id`, `owner_contact_id`, `told_apart` | given to whom (both empty: taken back); which number was called, at which owner, and whether someone else stood there; no text, no `message_ref`: the checks on kind **and** on text are replaced, because `body` is `text` unless said otherwise |
| `messaging_channels`   | `first_connected_at`, `account_changed_at`                                                              | `infinity`: never changed; empty on a connected channel: read as changed                                                                                                                                                                          |
| `listing_owners`       | `side`                                                                                                  | whose unit it is, as the contact was before merges; empty: not known, or both sides of a merge owned it, and then every side is asked                                                                                                             |

**The same columns in the ontology, in the same commit.** ZL-2's «mo hinh khop bang» (`tests/db/hop-thu.db.test.ts`, from `3791e28ae`) compares `Conversation`, `ConversationEntry` and `MessagingTask` with their tables: every column a property under its camelCase name, the same say on being empty, the same values. `make check` does not run `tests/db`, so a missed column is green there and red in CI's database job.

- `Conversation`, all may be empty: `assignedTo`, `assignedBy`, `assignedAt`, `assignment`, `assignmentSeenAt`, `savedContact`, `claimedPhone` (`pii`), `claimedResult` (enum `found`, `someone-else`, `nobody`), `stoodBefore`; `leftMergeAt` in the commit of whichever migration adds the column **[073?]**.
- `ConversationEntry`: `kind` becomes `in, out, note, assign, confirm`; `aboutUserId`, `aboutName` (`pii`), `numberId`, `ownerContactId`, `toldApart`, all may be empty.
- `MessagingTask`: nothing. No migration of this row adds a column there.
- `ListingOwner.side` and the two hours of `MessagingChannel` are declared too, as the repository asks of a property; that test does not read those two tables.
- The list of values of a column stands in **one** check on that column alone. 074 drops the old check on `kind` by its name before adding the new one: with two, the test's query answers two rows and fails; inside a check on several columns it is not seen.

New tables, all with `company_id`, forced RLS, no grant to `quy_hang_app`:

```sql
contact_numbers (id uuid pk, company_id, contact_id uuid, phone text null, side uuid null, entered_at timestamptz, gone_at timestamptz null,
                 check ((phone is null) = (gone_at is not null)), unique (contact_id, phone, side))
                 -- side: the contact it was typed for, kept through merges; null: cannot be told. phone null: taken off
number_lookups (company_id, number_id uuid, account text, conversation_id uuid null, first_at timestamptz, last_at timestamptz,
                unique nulls not distinct (number_id, account, conversation_id))   -- conversation_id null: nobody has this number on Zalo
conversation_viewers (company_id, conversation_id uuid, user_id uuid, seen_at timestamptz,
                      primary key (conversation_id, user_id))
```

`number_lookups` and `conversation_viewers` go with their conversation (`on delete cascade`). `number_lookups.number_id` has **no** foreign key, for the reason 072 and 073 have none to `contacts`: whoever holds the channel must never wait for a contact. The tidy drops a row whose `contact_numbers` row is gone with an erased contact. `quy_hang_messaging` reads the column `id` of `contact_numbers` and no other (narrowed 25/12: with `contact_id` the role could list every contact of every company). **Its rights on the three new tables wait for the owner's word** (decision 0101); 074 and 075 are not merged before it.

**What the messaging role may ask (25/12).** The Zalo service calls two functions, and both refuse a person's session. So every question 074 and 075 add for that role answers in a person's session only, as `app.contact_phones` of 072 does: `app.messaging_people`, `app.conversations_in_charge` (ids only; the role may not call `messaging_in_charge`, which names who keeps a unit), and the buyer clause of `messaging_still_allowed`. 076 and 077 keep to it: `messaging_phone_is`, which answers `buyer`, takes the same condition, and `messaging_sides`, which says which side keeps a unit, is asked in a person's session or named in 0103 with its reason. This guards against a mistake, not against code that sets a session itself.

**At the grant the question is about the task (coordinator and reviewer, 25/12).** `app.messaging_task_still_stands(p_task uuid) returns boolean`, identity, in 074: yes for a waiting task of a person who may still do it, and for a lookup or an invitation only while the contact is not a mere buyer; every no is the same no. It is what makes AC-2 («trừ khách mua») hold for a contact that becomes a buyer while a lookup waits. **074 only writes and measures the function; nothing calls it before 076**, because 073 replaces `messaging_refusal` and `messaging_service_work`. 074 grants it to no role. In 076, in one file: `grant execute … to quy_hang_messaging`; at the grant (`p_task` given) `messaging_refusal` asks it in the place of `messaging_still_allowed`, and from then on `messaging_still_allowed` answers **no** outside the session of the person asked about: with both answers side by side, the difference would say «buyer». The rule itself stands in `app.messaging_right_holds`, which the messaging role may not call; both questions ask it, so 076 shuts only the shell. (Reviewer, 25/12: the first draft had the new question ask the shell, and shutting the shell would have stopped every task.) 076 carries the test through the service's own call: placed by a team lead, the contact becomes a buyer, claimed → settled, not granted, `why` = `not-allowed`; **and the way through**, by the same call: a message, a lookup by contact and a typed number, each → granted. Without it the first case is green when nothing is ever granted. One more: outside a session, for a team lead, a buyer and an owner of no unit, the two questions never differ in a way that tells them apart, because the one about a person always answers no. The list of functions of the role in `hop-thu.db.test.ts` gains this one there. ZL-8a (083) replaces the body of this function. The branch of the unit counts roles other than `BuyerAgent`, the same words as row ZL-8a (083).

Functions, each with its owner:

| Function                                                                                                                                                           | Owner     | Answers                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app.messaging_in_charge(p_company uuid, p_user uuid default null, p_conversation uuid default null) returns table (conversation_id uuid, user_id uuid, how text)` | identity  | **the one rule:** members who work, hold a role with `sendMessage`, and keep a live unit of `contact_id` (`unit`) or are `assigned_to` with `assigned_at >= coalesce(invited_at, '-infinity')` (`assigned`)                                                                                                            |
| `app.messaging_still_allowed(p_company uuid, p_user uuid, p_contact uuid, p_action text, p_conversation uuid default null) returns boolean`                        | identity  | dropped and created with a fifth argument, so calls with four still work. Scope `company` → yes, except looking up or inviting a buyer (no owner row ever, and types only `Buyer` or `Tenant`); `own` with a conversation → in charge of it; `own` with a contact → as in 072                                          |
| `app.my_conversations() returns setof uuid`                                                                                                                        | identity  | `messaging_in_charge` for the person of the session                                                                                                                                                                                                                                                                    |
| `app.keep_contact_numbers()` trigger on `contacts`                                                                                                                 | identity  | see below                                                                                                                                                                                                                                                                                                              |
| `app.contact_number_side(p_contact uuid, p_phone text) returns uuid`                                                                                               | identity  | the side a unit takes when its owner is recorded by this number: empty when two sides carry it **or when it was typed after its contact had ever been merged**, whichever contact was kept. Without a number: the contact when it was never merged, else empty                                                         |
| `app.messaging_tidy`, `app.messaging_service_report`, `app.messaging_state`                                                                                        | messaging | replaced; 073 does not replace them **[073?]**. Tidy spares lines of a conversation with `saved_contact` and drops `number_lookups` whose `contact_numbers` row is gone. The report stamps the two channel columns. `held` of the state counts readable strangers without anyone in charge and without `saved_contact` |

**Thirty days, every place that knows them** (swept in 072, `src` and `services/zalo`, 24/12, after the MacBook's question about ZL-7). A conversation with `saved_contact` is out of all of them:

| Place in 072                                                          | What changes, all in 074                                                                                                                                                                                                                                  |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `messaging_tidy`, both deletes (lines, then conversations left empty) | neither touches a conversation with `saved_contact`                                                                                                                                                                                                       |
| `messaging_store_message`                                             | an old message is dropped only when the conversation has neither a contact nor a `saved_contact`; one more condition, the rest letter for letter. It was missing here: what a saved person wrote before a long outage would have been lost without a word |
| the read rule of lines                                                | already says «who is not saved»                                                                                                                                                                                                                           |
| `messaging_state`                                                     | `held` is counted from the conversations, so `held_until` is read by nobody; `messaging_count_held` still writes it and is not replaced                                                                                                                   |

`messaging_store_message` keeps its signature, owner and grants; ZL-7 (080) copies it from 074. `messaging_service_work` is replaced by neither this row nor ZL-5. Saving a stranger (076) first deletes that conversation's own lines past their day, under the lock it already holds: a line nobody may read any more never comes back by being saved.

**Row rules,** the four of 072 replaced: `(select app.allowed(<action>)) = 'company' or ((select app.allowed(<action>)) = 'own' and id in (select app.my_conversations()))`; entries through `conversations`, and a line of a stranger who is not saved only while `arrived_at > now() - interval '30 days'`. Notes stay in the person's own name. `messaging_tasks_read_own` is untouched.

**A number's hour and side** (`keep_contact_numbers`, after insert or update of `phones`, `merged_into`, `erased_at`): a number new to the list → a row with side = that contact and the time now; one that left the list → `phone` emptied and `gone_at` written, in the same statement; one that stays → untouched; merged into another → its rows move there and keep side and hour, before the kept contact's list is written; erased → its rows go. Backfill: `coalesce(updated_at, created_at)` for every number of the row, since no hour was kept for one of them; whoever came in by a number typed after their first word is reminded of it, and a number edited around since then counts as younger than it is, which locks more, never less.

**What the old rows can still tell of a merge before 074.** The hour of a merge is `removed_at` of the row with `merged_into`; that row keeps its own numbers.

- A number that a merged row still carries takes that row as its side.
- Any other number of the kept contact is its own, with an hour just before the merge, **only** when one contact was ever merged into it, `updated_at` still is the hour of that merge, and it was not merged on itself. Otherwise nobody can tell it from a number typed later: no side, proves nothing, is never sure.
- A unit whose row is older than the first merge is the contact's own; one opened by the merge takes the side of the row closed at that hour; any later one gets none.

**Whose unit it is, from 074 on:** two triggers on `listing_owners`, since the merge in `contacts-http.ts` closes and opens rows by itself. A row opened by a merge takes the side of the row it closes. When both sides owned the same unit, the merge closes one row and leaves the other: the one that stays loses its side, or keeping A would ask for A and keeping B for B (AC-7: «giữ bên nào cũng vậy»). A row typed by a person takes `contact_number_side` (one line in `owners-http.ts`, a file nobody holds; without it the column stays empty, which locks more, never less).

**Backfill of lookups:** the rule opens nothing without a finding, so who was attached before 074 needs one or every owner would be locked on the day of the release («existing owner locked out»). A conversation attached to a contact that was never merged gets one row for each number standing there, `first_at` and `last_at` `-infinity`: found before anything here was kept. One attached to a contact that was ever merged gets none and is locked until looked up again. Every conversation attached at that moment gets `stood_before`, or whoever is merged into that owner next would find the place empty.

**What the identity role may read of a conversation:** 072 gives `quy_hang_identity` nothing on `conversations`, and `messaging_in_charge` and `my_conversations` run as that role. 074 grants it exactly `select (id, company_id, contact_id, assigned_to, assigned_at) on conversations` and `select (contact_types) on contacts` (missing until the first run on Postgres, 24/12: every placed task failed); 075 adds `saved_contact` and `contacts.full_name`: not the Zalo id, the claim, the state, nor any table of messages. The role bypasses row rules (001), so both functions compare `company_id` themselves. Everything else they read was granted before: members and roles (002, 006), `listing_owners` and `listings` (028, 044). `messaging_sides` reads the new `listing_owners.side`, granted by that name. The three helpers of Task 5 read `contact_numbers`, which this role owns the writing of.

**Channel backfill:** `generation = 1` → never changed; 2 or more → changed since the first connection; first connection = the earliest of `connected_at`, `conversations.started_at`, `messaging_tasks.placed_at`, and for the second kind also `applied_at` of 072 in `public.schema_migrations` when that table is there; never connected → both empty.

- [ ] **Step 1: Failing tests,** `giao-ai-thay.db.test.ts`, under the API role:
  - _bang o thiet ke:_ each row of the design's table «Chuyện → ai thấy» as one case, through the real functions of the repository (hand over, undo, claim an empty unit, lock, unlock, remove, invite again, change role): the set of people in charge equals the set written beforehand; an empty set means no working person reads it by «own».
  - _vai:_ team lead and admin read every conversation, a stranger's too; buyer's agent and a keeper of nothing 0 rows; a person with two roles gets the wider one.
  - _30 ngay:_ day 29 readable; day 31 unreadable **before** the tidy ran and gone after; the answer and the note of day 2 follow their own day; a saved stranger keeps all; given to F changes nothing.
  - _dong bao:_ `held` on for X, off when X is given, on again when taken back, off when saved, on while Y waits.
  - _dung sau cot:_ `quy_hang_identity` may read exactly those five columns of `conversations`, and `saved_contact` from 075 on, and may write none; one more turns the isolation suite red. The same two functions called in company 1 answer 0 rows of company 2.
  - _nhieu cuoc:_ 2,000 conversations, 40 people: one read of the list under one second, `my_conversations` runs once in the plan.
- [ ] **Step 2: Failing tests,** `giao-nguon-so.db.test.ts`: added, edited, removed and typed again, the list rewritten with one number unchanged; merged both ways, twice in a row, both sides with the same number; erased; the backfill, built on a database stopped at 073: edited before and after the conversation began, merged before and untouched, merged before and edited after, merged twice, a unit from each side, a unit both sides owned; channels with generation 0, 1, 2, and 2 with the same account; lookups: attached and never merged → a row and still open, attached and merged → none, `stood_before` written, and locked, number changed before 074 → locked as in ZL-2.
- [ ] **Step 2b: Failing tests,** `giao-tin-cu.db.test.ts`, a file of its own that names no list of functions, so ZL-7 can run it again after 080 (coordinator, 24/12). A message written 31 days ago reaches a conversation with `saved_contact` → kept, readable, still there after the tidy and 31 days later («old message of a saved stranger dropped»); the same message to a conversation nobody saved → 0 lines, and none after it is saved later; a saved conversation is not deleted by either delete of the tidy. Red with the condition of 072 put back.
- [ ] **Step 3:** With a machine turn: `npx vitest run -c vitest.db.config.ts tests/db/giao-ai-thay.db.test.ts tests/db/giao-nguon-so.db.test.ts tests/db/giao-tin-cu.db.test.ts` → FAIL. **Step 4: Implement** 074 to here.
- [ ] **Step 5:** The same → PASS; `tests/db/hop-thu*.db.test.ts` → red only where Task 3 lists it, and «mo hinh khop bang» green; `make gen && make ontology` → green. **No commit yet:** 074 goes in with Task 3, when the isolation suite has passed it.

### Task 3: Isolation and the permission ledgers

Serves E2, E3. Depends on 2. `independent: false`

**Files:** Modify `db/tests/cach-ly.sql`, `db/scripts/cach-ly.sh`, `src/modules/identity/{permissions.test.ts,permission-table.test.ts,permitted-action.test.tsx}`, `tests/db/{bang-quyen,bang-quyen-api,hop-thu,dang-nhap,xoa-du-lieu-khong-sot,zalo-cua-san}.db.test.ts`, `tests/vai-man-so-man.test.ts`, `tests/vong-doi-thao-tac.test.ts`

Only the cells the contract's Notes mark «đổi» change. The numbers are counted on `main` at Task 1; those below assume ZL-4's own expectations **[073?]** and exist to be checked, not to be typed in:

| Test                                      | `main` with ZL-4 → with this row |
| ----------------------------------------- | -------------------------------- |
| live actions                              | 67 → 70                          |
| `permissions.test.ts`                     | 1005 → 1050                      |
| `permitted-action.test.tsx`               | 536 → 560                        |
| `bang-quyen-api.db.test.ts` (7 doors × 4) | 332 → 360                        |

- [ ] **Step 1:** Isolation: one case for each new table, each new column that points at a person or a contact, and `assigned_to`; one break for each company rule, among them the assignee's, pinned «assignee of another company». New privileged functions join the list with the ledger id of the owner's answer at Gate 1.5; the messaging role's rights are written out, `contact_numbers` without `phone`.
- [ ] **Step 2:** The ledgers above, `inbox×TeamLead` and `inbox×CompanyAdmin` from blocked to open. Cells of the buyer's agent, of a keeper of nothing and of another company stay letter for letter: `git diff` of these files shows no other line.
- [ ] **Step 3:** With a machine turn: `bash db/scripts/cach-ly.sh` → green, every break red with its own message; then the whole `tests/db`, three workers, `cach-ly.db.test.ts` apart → green.
- [ ] **Step 4: Commit,** with 074: `feat(db): say in one place who looks after a conversation`

### Task 4: Places, assigning, who else is here

Serves E1, E4, E5, E8, E9. Depends on 3. `independent: false`

**Files:** Modify `src/modules/messaging/{conversation,conversation-store,inbox-http,server,index}.ts`, `src/modules/listings/{kept-units,server}.ts`, `ontology/actions.yaml` (doors) · Create `db/migrations/075_giao_cuoc.sql`, `src/modules/messaging/{assign-store,assign-http}.ts` with tests, three `route.ts`, `tests/db/giao-cho-ai.db.test.ts`

**Interfaces — Produces**

```sql
app.messaging_assign(p_conversation uuid, p_to uuid, p_seen uuid, p_request uuid) returns jsonb
  -- {assignment} | {why: 'changed', by, to} | {why: 'not-a-member' | 'not-allowed'}
app.messaging_here(p_conversation uuid, p_leaving boolean) returns text[]   -- names of the others, at most 45 s old
app.conversation_people() returns table (conversation_id, name, known boolean, in_charge jsonb)  -- of what the session may see
app.conversation_units() returns table (conversation_id uuid, listing_id uuid)
app.conversation_assignees() returns table (user_id uuid, name text)
```

```ts
type InCharge = { userId: string; name: string; how: "unit" | "assigned" };
type ConversationRow = Omit<Zl2Row, "contactId"> & {
  contactId: string | null;
  sender: "owner" | "claimed" | "unknown"; // «claimed»: a name someone typed for a stranger
  inCharge: InCharge[];
  givenBy?: string; // «[Tên] G giao cho bạn», until the person opens it
};
type Place = "unassigned" | "mine" | "all";
placesOf(row: ConversationRow, me: string): Place[];
```

| Door                                 | Action               | Body                                                | Answers                                                            |
| ------------------------------------ | -------------------- | --------------------------------------------------- | ------------------------------------------------------------------ |
| `POST conversations/[id]/assignment` | `assignConversation` | `{requestId, to: uuid \| null, seen: uuid \| null}` | `{assignment}`; 409 `{why: "changed", by, to}`; 409 `not-a-member` |
| `GET conversations/assignees`        | `assignConversation` | —                                                   | people who work, with ListAgent or TeamLead                        |
| `POST conversations/[id]/here`       | `viewConversations`  | `{leaving?: true}`                                  | `{others: string[]}`                                               |

- **What waits for the last commit of ZL-2:** `conversation-store.ts`, `conversation.ts` and `kept-units.ts` (the list with its people, the line of an assignment in a conversation, the units beside), because ZL-2 still changes those files. The database, the three doors and their ledgers do not wait.
- One lock order: channel, conversation, task. Assigning takes the conversation only, compares `assignment` with `p_seen`, writes the line and the columns together. The permission is asked inside, so a person locked a moment before writes nothing.
- `here` stamps one's own row, overwriting; the first beat of the assignee sets `assignment_seen_at`. It is called with the 3-second reading at most every 10 seconds, and once with `leaving` when the page goes.
- Units beside: the keeper their own, the assignee every live unit of that owner, team lead and admin all; read by id from the listings, no price copied. For a stranger none, saved or not.
- [ ] **Step 1: Failing tests, pure:** `placesOf` over the five conversations of E1 × four roles and one with two roles; a unit named on a locked person → `unassigned`; the red direction pinned «conversation in no place».
- [ ] **Step 2: Failing tests,** `giao-cho-ai.db.test.ts`: the seven steps of AC-4; two leads at once, 20 pairs → one line each, the other gets the name; the same `requestId` twice → one line, same answer; undo of an assignment that was replaced → 0 rows, the name; to a person of another company, locked, or a buyer's agent → refused at the door and under the API role; every read door for F: all earlier entries and notes; presence: own name never, 44 seconds yes, 46 no, one row for a person after ten beats, someone who may not read the conversation gets no name and leaves no row.
- [ ] **Step 3:** Run → FAIL. **Step 4: Implement. Step 5:** → PASS. **Step 6: Commit** `feat(messaging): give a conversation to one person and say who else is here`

### Task 5: Every reason a conversation is locked

Serves E6, E7, E13. Depends on 4. `independent: false`

**Reads:** `_acceptance/hop-thu-giao-va-quyen/rang/khoa/{luat,viec,bang,ca,duong,xet,duyet}.mjs`, already written and green. **Files:** Create `db/migrations/076_khoa_va_xac_nhan.sql`, `tests/db/{giao-khoa,giao-su-kien,giao-xac-nhan}.db.test.ts`, `tests/ham-thay-khong-mat-dong.test.ts`

**Interfaces — Produces**

```sql
app.messaging_start_of(p_conversation uuid) returns timestamptz
  -- began before the first change of account → its own started_at; after it → first_connected_at
app.messaging_ground(p_conversation uuid) returns text         -- 'stranger' | 'call' | 'lookup' | null: locked. The only place that opens.
  -- Does not ask whether they have written: messaging_refusal asks that first, and ZL-5 asks this for a first message (`basis` in luat.mjs)
app.messaging_lock(p_conversation uuid) returns jsonb          -- null exactly when messaging_ground answers
  -- {why, number: uuid | null, call: boolean}: the sentence, the next number to look up on this account, and whether a call may unlock it
app.messaging_sure_numbers(p_conversation uuid) returns setof uuid
app.messaging_note_lookup_of(p_channel uuid, p_account text, p_contact uuid, p_phone text, p_user text, p_looked_at timestamptz) returns void
app.messaging_claim(p_conversation uuid, p_phone text, p_saved uuid) returns text
app.messaging_call_card(p_conversation uuid) returns jsonb     -- {name, listings, tail, number, wroteAt} | {why: 'no-sure-number'}
app.messaging_confirm(p_conversation uuid, p_number uuid, p_request uuid) returns jsonb
```

Three narrow helpers of the identity role stand under these, because the messaging role never reads a number: `app.contact_number_ids(p_contact uuid, p_phone text) returns setof uuid`; `app.messaging_phone_is(p_company uuid, p_phone text) returns table (contact_id uuid, kind text)` (`owner`, `buyer`, `other`); `app.messaging_sides(p_contact uuid, p_at timestamptz) returns table (side uuid, holds_unit boolean, held_unit boolean)`: the contact and whatever was merged into it by that hour.

**The rule: locked by default.** A conversation of the brokerage's present account, in which the person has written, is open on one of three grounds. There is no fourth, and a case nobody thought of is locked.

| Ground     | When                                                                                                                                                                                                                                                                                                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stranger` | no contact yet, and what they say of themselves (the number they gave, any number of ours Zalo showed them for, the contact somebody saved them as) points at no owner and at no more than one contact                                                                                                                                                                 |
| `call`     | the last call at this owner on this account names them, and since that call no number of this owner was taken off, the owner was not merged again, and the number called is still older than the conversation's start. When it is not older any more (an old message came late), the conversation is locked, **whatever was or will be looked up**, until another call |
| `lookup`   | no number of the owner was taken off since a lookup last found them (`phone_changed_at` of ZL-2), and **every side that holds a live unit is proven** for them; no side holds one any more → every side that once did; no side ever did → one proven side is enough, **and** what they say of themselves points at no owner elsewhere                                  |

A **side** is a contact as it was before merges. A side is **proven** by a number that stands in the book, was typed for that side, and showed this person, unless one of these holds:

1. it is **late** (typed when its contact had already been merged; it then speaks for every side) and the person had written before it first showed them **there** (a lookup made before the number was typed at this contact counts from the typing);
2. it is late, and the person came in with another side: a number of that side showed them, or one was taken off before this one was typed without ever showing anyone; or they stood here when 074 ran and no lookup was kept;
3. it is late, and it first showed them after the brokerage had changed its Zalo account;
4. the conversation left a merged contact while locked, and the number is not older than that merge (`left_merge_at`);
5. the person had written before, and someone else already stood at that owner on this account: found there by a number (from the hour that number stood there, not from an earlier lookup of it), named by a call, or there when 074 ran (`stood_before`);
6. they were **set aside**: they stood at this owner when a call was made (found by one of its numbers, or named by an earlier call), somebody else stood there too, and the last call on this account that concerns them names another. It follows the person, whatever is merged, taken off or found later;
7. a call at this owner on another account told two people apart, so nobody of today can be recognised, and this is not the number that was called, or that call no longer counts.

**What this gives,** every combination of the seven things a lock depends on (merged or not and with whom; where the number came from; when they wrote; who stands there; what the lookup showed; the account; the call and how it lapsed), with a second sure number or without:

| The number that shows them                   | Owner never merged                                                          | Owner merged, with a double or with their own contact                                        |
| -------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| the unit's own, from before a merge          | open; locked when they had written before **and** someone else stands there | the same                                                                                     |
| carried over from the other side             | —                                                                           | locked, always                                                                               |
| typed after the merge                        | —                                                                           | open only for someone who had not written, did not come with the merge, on the first account |
| none: not looked up, nobody, or someone else | locked                                                                      | locked                                                                                       |
| after a call that counts                     | open for the one named, locked for everyone else of that owner              | the same                                                                                     |
| after a call that lapsed                     | the rows above; when the call set someone aside, locked for both            | the same                                                                                     |

`node _acceptance/hop-thu-giao-va-quyen/rang/khoa/duyet.mjs`, about four minutes, no database, exit 0 at the commit of this plan:

- 7,776 combinations; 3,111 can be played, in the other 4,665 the call is refused, and refused exactly where the contract refuses it. 0 differ from an answer written beforehand from the sentences of AC-7 and AC-12.
- 165 sentences of E7 and E13 as stories, among them every fault a reviewer has found so far: 0 wrong.
- Every order of 4 events out of 56 from 13 states: 1,981,597 states, 2,335,147 steps, 0 faults. 260,000 orders of up to 40 events, drawn by lot from a fixed seed, asked the same: 3,183,711 steps, 0 faults.
- The same questions with a third person, two more contacts and a third account, 106 events, from the reviewer: every order of 2 and 260,000 by lot, 3,175,242 steps, 0 faults. One larger lot of both lists (`LOTS=100000 DEPTH=1 SEED=3`), run once by hand at `69583eb4d`, before one question was made stricter: 31,716,739 steps, 0 faults.
- All 14 sentences of a locked conversation are reached by those orders; one that is not fails the command. An earlier run reported 0 faults while no order ever reached `late-message`, so question 4 below had been asked of nobody.
- Each of the 21 clauses left out once: 21 times at least one of the four turns red. A clause that nothing measures fails the command.
- Each of 7 facts written wrongly on purpose (the unit takes the kept contact's side; a unit both sides owned keeps one; looking again moves the first hour; being found takes back what they said; erasing a contact takes a conversation that has moved on; nobody is kept as standing there when 074 arrives; erasing a contact takes back a number somebody else still has): 7 times red.

**What is asked of every step,** answered from the log of what happened and never from the clauses of the rule:

1. Whoever wrote as a stranger is open only at the owner their number was typed for before any merge of that contact; a number typed after their first word brings the reminder.
2. Whoever owns nothing here, while a number they gave or were shown by is an owner's, is locked, also after another contact with that number was erased.
3. Whoever wrote before they were found at an owner where somebody else already stood is locked.
4. An old message that makes the called number too young locks, and a later lookup does not open it.
5. Whoever a call set aside at an owner is not open there until a later call names them; the one exception is limit 6 below.
6. The number offered for a call was not typed after the first word that is still kept.
7. Only an event of the table below opens, and only the conversation it names.
8. The same story with every merge kept the other way gives everybody the same answer, sentence and number to call.
9. The same number showing the same person again changes nothing.
10. Whoever may be written to first (ZL-5) may be answered on the same ground; every locked conversation has its sentence.

Earlier drafts of this rule failed and the lists above say how: the person set aside came back when that side lost its last unit; a unit took the side of the contact that was kept; a claim went when they were found elsewhere; erasing somebody's own contact took the call with it; those attached before 074 to a merged owner were not seen as standing there; a unit both sides owned asked for the kept side only. The sweep found the first and writing the backfill the last; the reviewer found the other four, and one more on the next draft: erasing a contact that shared the number a stranger gave took the claim with it and let the stranger in, which the sweep could not see because its question skipped every erased number.

What it does not say: two presses at the same moment and the 30 days are in the database tests; of numbers that change hands the orders hold four, and the stories the others; an erased conversation takes the hour of its first word along, exactly as the 30 days do, and the questions above follow that limit of the card; and that the SQL says the same is measured in Step 4, not here.

**Why it is locked** is only the sentence, first match wins, and never decides anything: `never-wrote`, `number-changed`, `old-account` of ZL-2, then

| `why`                  | When                                                                                                                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `claimed-two`          | not attached, or attached where nobody ever owned a unit; and: they point at two owners, or at two contacts of which none is an owner, or by a number that stands at two contacts               |
| `claimed-other-person` | the same person, pointing at one owner, who has someone else on this account; or the last call named them, set someone aside, and lapsed. «Số này đã gắn với một người Zalo khác. Gọi để kiểm.» |
| `claimed-owner`        | the same person, pointing at one owner. Also the answer when no line fits, which the walk shows never happens                                                                                   |
| `late-message`         | the last call named them, and its number is no longer older than the start; stays whatever is looked up later                                                                                   |
| `other-confirmed`      | a call on this account set them aside                                                                                                                                                           |
| `once-set-aside`       | a call on another account told two people apart; the sentence of `claimed-other-person`                                                                                                         |
| `merged`               | after a merge, a number that could prove them has not been looked up                                                                                                                            |
| `merged-no-number`     | the sides to prove have no number: the sentence that asks for one                                                                                                                               |
| `merged-other`         | one of their numbers, or one typed after the merge, shows someone else; a number carried over is not counted. «Số này đã gắn với một người Zalo khác. Gọi để kiểm.»                             |
| `merged-late`          | only a number that proves nothing shows this very person                                                                                                                                        |
| `merged-nobody`        | nobody was found: ZL-4's sentence for a number without Zalo, with its rule for the button                                                                                                       |

**A sure number:** stands in the book, speaks for a side with a live unit, is older than `messaging_start_of`, and is not a late number of someone who came in with another side (line 2 above). **The number to look up:** the first that could prove a side, or is the claim, without a lookup on this account since `phone_changed_at`; one carried over is offered only as a claim. **A call may unlock** every `why` of this table but `claimed-two` and `merged`, when no number is left to look up, no sure number shows someone else and a sure number exists; `other-confirmed` only when a sure number shows this person now. For somebody attached where nobody ever owned a unit, the call is about the owner they point at, and confirming makes the conversation that owner's. The dialog says that no sure number exists; the button is not hidden for it. When a sure number last showed somebody else there is nothing to look up from the inbox and nothing to call: the dialog and the answer `nothing-to-look-up` then say so and lead to the owner's contact, where the number that is not theirs is taken off and the owner's is looked up again.

**Lines inserted into functions 073 also replaces [073?],** written in 076 on the bodies of 073, each calling a function above:

| Function                   | Lines                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `messaging_refusal`        | with `p_task`: `messaging_task_still_stands(p_task)` in the place of `messaging_still_allowed`, for every kind; `send-text`: the test «no contact → not allowed» becomes `messaging_still_allowed(…, v_talk.id)`; at the end `messaging_ground(v_talk.id)` null → `locked`                                                                                                                                                                                                                                                             |
| `messaging_attach`         | someone who already wrote and has no contact, when the contact has another person on this account → not attached, `claimed_phone` written. The same for `find-user`, `link_found` and `read-profile`. The claim stays on whoever is attached; `messaging_confirm` empties it                                                                                                                                                                                                                                                           |
| `messaging_take_result`    | `find-user`: `messaging_note_lookup_of` for found and for nobody; every stranger claiming that number gets `claimed_result`; `read-profile`: the note, as for a lookup                                                                                                                                                                                                                                                                                                                                                                 |
| `messaging_link_found`     | the same note, with `ended_at` of the lookup as its hour; 073 gives it one more answer, `missed`, which writes no note                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `messaging_place_task`     | `find-user` with `conversationId`: the contact and number come from the lock or the claim; none to look up → `nothing-to-look-up`                                                                                                                                                                                                                                                                                                                                                                                                      |
| `messaging_follow_contact` | merged: `saved_contact` follows, the newer assignment on both; nothing about locks, because the merge itself is the fact; erased: a conversation **without a contact** whose `saved_contact` it is goes too; one attached to another contact stays there with its calls, and only `saved_contact` is emptied; `claimed_phone` equal to one of its numbers is emptied everywhere, **unless another contact still in the book has that number**: it is that contact's then, the claim keeps locking, and it goes when that one is erased |

`messaging_note_lookup_of`, asked after the attaching, writes one row for each row of `contact_numbers` that carries this phone at this contact, whoever was found and even when they stand at another contact: `first_at` the earlier, `last_at` the later of what stands there and `looked_at`, so a lookup read late changes nothing it should not.

`messaging_confirm` holds the channel first, then the conversation (row ZL-8a, 25/12: from 082 on, a changed `contact_id` ends in a trigger that takes the channel and then the conversation), and writes the line of the call with its three facts and the contact, in one transaction. It locks no contact. The API role may write none of `contact_id`, `saved_contact`, `claimed_phone`, `left_merge_at`, nor a line `confirm`, nor a row of the two tables: a case of its own in the isolation suite.

**An event writes a fact; what was seen to open in the walk,** 1,981,597 states long:

| Event                                                                                        | The fact it writes                                                                                                               | What opened after it, and nothing else did                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Someone writes                                                                               | `started_at`                                                                                                                     | the conversation of the one who writes, proven before they wrote                                                                                                                                                                                                                                           |
| An old message arrives late                                                                  | `started_at`, earlier; the number called may stop being older                                                                    | nothing, and what a call had opened is locked until another call; no lookup opens it                                                                                                                                                                                                                       |
| A stranger is saved, gives a number; a number is typed                                       | the claim; a row with its hour, and its side only when its contact was never merged                                              | nothing                                                                                                                                                                                                                                                                                                    |
| A claim is corrected; a number is taken off or edited                                        | the claim; the row emptied, `phone_changed_at`                                                                                   | an ordinary stranger, or somebody found at a contact that never owned a unit, when what they say points at no owner any more                                                                                                                                                                               |
| A unit is recorded, taken off or handed over                                                 | `listing_owners`, with the side its number tells or none                                                                         | someone already proven for every side that still holds a unit                                                                                                                                                                                                                                              |
| Two contacts are merged                                                                      | `merged_into` and its hour; the unit both owned loses its side                                                                   | someone whom a lookup had already proven for every side that holds a unit, when the side that held them back has none any more: AC-7's «mỗi bên đứng tên căn đều có một số của chính bên ấy». `claimed-two` may become an ordinary stranger when neither was ever an owner. The merge itself proves nobody |
| A lookup, or a number Zalo shows by itself                                                   | one row for the number and the person                                                                                            | the person it showed, by the rule                                                                                                                                                                                                                                                                          |
| A number is looked up first and the contact saved within 15 minutes (`messaging_link_found`) | the number's row, then the lookup with the hour it was made; they stand at that contact only from the saving                     | the person it showed, by the rule: into an owner who was merged, the number is a late one                                                                                                                                                                                                                  |
| Zalo gives a number to somebody else                                                         | nothing: the brokerage is not told                                                                                               | nobody; the next lookup shows the new holder and proves them by the rule, and whoever it showed before stays proven                                                                                                                                                                                        |
| A team lead confirms after a call                                                            | the line of the call                                                                                                             | the one named                                                                                                                                                                                                                                                                                              |
| The brokerage changes its Zalo account, or goes back                                         | the account, `account_changed_at`                                                                                                | going back: what was open there and still has its ground                                                                                                                                                                                                                                                   |
| A contact is taken out of the book; its conversation moves **[073?]**                        | `left_merge_at` when a merge locked it                                                                                           | by the next lookup, by the rule                                                                                                                                                                                                                                                                            |
| A contact is erased                                                                          | its conversations with their calls, its numbers, and what anybody said by them; a conversation attached to another contact stays | an ordinary stranger whose claim it was                                                                                                                                                                                                                                                                    |
| Thirty days pass for a stranger nobody saved                                                 | the conversation is gone                                                                                                         | who writes again begins a new hour: the limit E13 states word for word, no wider                                                                                                                                                                                                                           |
| Assigning, a role, a locked member, «Đã xong», a note, disconnecting                         | nothing the rule reads                                                                                                           | nothing                                                                                                                                                                                                                                                                                                    |
| 074 to 077 arrive                                                                            | hour and side of every number and unit as far as the old rows tell, `stood_before`                                               | nothing; owners merged before are locked until looked up, an owner never merged stays as they were                                                                                                                                                                                                         |

- [ ] **Step 1: The guard,** `ham-thay-khong-mat-dong.test.ts`: for each function that 074 to 077 replace, every line of its latest earlier body in `db/migrations/` stands in the new one in the same order, or is repeated there as `-- before: <line>`. Red on a copy with one line of the earlier body missing: «a replaced function lost lines of the one before it».
- [ ] **Step 2: Failing tests,** `giao-khoa.db.test.ts` and `giao-xac-nhan.db.test.ts`: the 165 stories of `ca.mjs`, those of a claim, a merge, an account and a moved contact in the first (the old contact removed, a new one, X found: moved and open; locked by a merge before that: moved and locked; set aside at the old contact: judged as anyone else at the new one), those of a call in the second, each played through the real doors and functions. Then press send as D, F, G and Q and count tasks: 0 while locked, 1 when open. Every red message of E7 and E13 is the text of one assertion. In the second also: two leads at once → one line; a merge of two contacts with two assignments → the newer one on both conversations; D, F, Q, K and a lead of another company refused at the function; a line of the call cannot be changed or deleted by the API role; day 31 after the call every line is there; `giao-nguon-so`'s old channels again, now through the lock.
- [ ] **Step 3: The pure rule stays the rule.** `duyet.mjs` runs first in E7 and stops it when it is red. A story that a later round finds goes into `ca.mjs` before anything else is changed.
- [ ] **Step 4: The SQL says the same,** `tests/db/giao-su-kien.db.test.ts`, in two halves, because a wrong lock comes from a wrong rule or from a wrong fact. **Facts → answer:** the end state of every played cell of the table and of every story is written straight into the tables, all in one batch, and `messaging_ground`, `why`, the number to look up and the number to call equal what `luat.mjs` answers. **Event → facts:** each step of `viec.mjs` has a twin that does it through the real function or trigger; after every step of every story, and of every order of two events from the thirteen states, the facts read back equal those of the pure step. Red: «the database and the rule disagree», with the story and the first fact that differs. The number compared is compared with the number written. A contact taken out and a conversation that moves go through ZL-4's `p_moves` **[073?]**.
- [ ] **Step 5:** Run → FAIL. **Step 6: Implement** 076; `messaging_attach` keeps ZL-4's `p_moves`, and `messaging_follow_contact` writes `left_merge_at` when a contact is taken out of the book while a merge locks the conversation. **Step 7:** → PASS; `tests/db/hop-thu*.db.test.ts` green with only the changes of Task 3; the three tests the contract names stay letter for letter. The erase scan finds 0 rows of A in the new tables.
- [ ] **Step 8: Commit** `feat(db): hold every reason a conversation is locked in one function`

### Task 6: Strangers, saving them, unlocking after a call

Serves E6, E7, E9, E10, E13. Depends on 5. `independent: false`

**Files:** Create `src/modules/messaging/{sender-store,sender-http}.ts` with tests, two `route.ts`, `tests/db/giao-cua.db.test.ts` · Modify `src/modules/contacts/{contacts-http,server}.ts` (**asked for first**; the door now calls `createContact`), `src/modules/messaging/{conversation,conversation-store,inbox-http,tasks,server,index}.ts`, `ontology/actions.yaml`

**Interfaces — Produces**

```ts
type Lock = "claimed-two" | "claimed-other-person" | "claimed-owner" | "other-confirmed" | "once-set-aside" | "late-message"
  | "merged" | "merged-other" | "merged-late" | "merged-nobody" | "merged-no-number";
type SendBlock = Zl2Block | { lock: Lock; find: boolean; call: boolean };
type Reminder = "late-number"; // on the conversation view; off after the first message sent since that lookup
lockSays(lock: Lock, who: { mayFind: boolean; mayUnlock: boolean; mayEditContact: boolean }, claim: Claim): { says: string; offers: ("find" | "unlock")[] };
// contacts/server.ts
createContact(client: DbClient, who: OpenedDoor["ctx"], input: ContactInput): Promise<{ id: string } | { taken: true }>;
```

| Door                               | Action                | Body                                    | Answers                                                                                                 |
| ---------------------------------- | --------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `POST conversations/[id]/contact`  | `saveSenderAsContact` | `{requestId, name, phone, contactType}` | `{saved: true}` · `{known: "owner" \| "buyer" \| "two", name?}`, no second contact · 422 with the field |
| `PATCH conversations/[id]/contact` | `saveSenderAsContact` | `{phone}`                               | the same; changes the claim here, never a contact's number                                              |
| `GET conversations/[id]/unlock`    | `unlockConversation`  | —                                       | the call card, or `no-sure-number`                                                                      |
| `POST conversations/[id]/unlock`   | `unlockConversation`  | `{requestId, number: uuid}`             | `{confirmed: true}` · 409 `no-sure-number`, `look-first`, `changed`                                     |
| `POST find` (ZL-2's)               | `findOwnerOnZalo`     | also `{requestId, conversationId}`      | as ZL-2, and `nothing-to-look-up`                                                                       |

- `name` in `{known: "owner"}` only for who may read that contact; an assignee gets none. A buyer's is never named. An admin's view and an assignee's never carry a word about friendship or invitation.
- «Sửa số tự khai» stands wherever the claim is what locks: before they are found, and at a contact that never owned a unit. The door refuses it elsewhere.
- `createContact` takes the whole `ContactInput`, because the door of Contacts also keeps e-mail, source and note; `ownerMember` is not read. The caller checks the input with `contactInputProblems` first. After `{ taken: true }` the transaction goes on, also when the insert itself met the number (two people at once), and the door asks `takenNumber` which contact has it.
- Saving holds the conversation first, then creates the contact through `createContact`, then `messaging_claim`, in one transaction: two people at once make one contact, the second reads what the first saved. It **must not** hold the channel: it creates a contact, and a merge holds the contact before it asks for the channel (`messaging_follow_contact`), so the two would wait for each other. It writes `saved_contact`, never `contact_id`, so the trigger of 082 has nothing to do here.
- [ ] **Step 1: Failing tests, pure:** `lockSays` over every lock × may find × may unlock × may edit, each sentence typed out from the state table; no sentence advises merging except ZL-2's own.
- [ ] **Step 2: Failing tests,** `giao-cua.db.test.ts`: saving a new number, an owner's, a buyer's, one at two contacts, `+84 900 000 001`, letters, a blank name, 200 characters; twice with one `requestId`; two people at once; as F, G, Q, K; the reason the reading door gives equals the reason the placing door gives, over every case of `giao-khoa`; a list of ids or an unknown field → 400 at each of the seven doors; no door's answer and no log line holds a full number, a name typed, or a Zalo id.
- [ ] **Step 3:** → FAIL. **Step 4: Implement. Step 5:** → PASS; `contacts-http.test.ts` and `owners-http.test.ts` unchanged and green. **Step 6: Commit** `feat(messaging): save a stranger, keep their claim apart, and unlock after a call`

### Task 7: The three places and who is in charge

Serves E1, E4, E5, E8, E11, E11U. Use `inventory-ui`, `reui`. Depends on 4. `independent: false`

**Files:** Create `src/modules/messaging/ui/inbox/{places,in-charge,viewers}.tsx` with tests · Modify `ui/inbox/{inbox-screen,conversation-list,conversation-pane,use-inbox,copy,entry}.ts(x)`, `src/app/(app)/inbox/[[...contact]]/page.tsx`, `src/app/(app)/nav.ts`, `design/screens/inbox.yaml`, `design/behaviors` rows it names

- Addresses: `/inbox` is «Chưa giao» for a lead or admin and one's own list for an agent; `?place=mine`, `?place=all`; a stranger opens at `?conversation=<id>`. The three links stand in the second column as a section of the inbox entry (`NavSection`), gated by `assignConversation`, so an agent has no column. No count. On a phone they are in the ☰ drawer and the list's head names the place.
- The person-in-charge box reuses the `Select` of `src/modules/listings/ui/record-parts/keeper-change.tsx`; choosing assigns at once, `notifyResult({ undo })`. It is not a field with unsaved text, so NQ-B asks nothing here **[NQ-B?]**; it is off while writing (`declared.ts`, «đang lưu»).
- An agent sees the names of who is in charge and cannot change them. Everything else of their inbox is as ZL-2 signed it.
- **Written 25/12, before ZL-2's last commit, as files of their own:** `ui/inbox/{assign-copy,places,in-charge,viewers}` with tests. Not wired: `InChargeBox`, `AlsoHere` and the places go into ZL-2's screen files once those stand still. The view of a conversation must carry `assignedTo` and `assignment` beside `inCharge`: a keeper who was also given the conversation stands in `inCharge` as `unit` only, and an undo built on that would drop the earlier assignment.
- [ ] **Step 1: Failing tests** for each `ST-inbox-*` line this task draws (empty places, given to you, assigning, changed meanwhile, also here, lost the right while writing: the text stays to copy) with its sentence from the state table; keyboard only; no checkbox in «Tất cả»; the picker after `not-a-member`.
- [ ] **Step 2:** `npx vitest run src/modules/messaging/ui/inbox --coverage.enabled=false` → FAIL. **Step 3: Implement. Step 4:** → PASS.
- [ ] **Step 5:** Look at 360, 414, 1024 and 1440, light and dark, beside the picture the owner chose on 08/12 (`docs/zalo-inbox/anh/chung-truong-nhom-1440-sang.png`). **Step 6: Commit** `feat(inbox): show what nobody looks after and give it to someone`

### Task 8: The stranger's conversation and the two dialogs

Serves E6, E7, E11, E13. Use `inventory-ui`, `reui`. Depends on 6, 7. `independent: false`

**Files:** Create `ui/inbox/{save-sender,unlock}.tsx` with tests · Modify `ui/inbox/{conversation-pane,write-box,lookup,copy}.ts(x)`, `tests/mot-khoi-mot-kieu/declared.ts`

- Both dialogs are NQ-B's `FormDialog` with `askBeforeDiscard` left on **[NQ-B?]**. The write box and the note keep ZL-2's drafts; leaving them follows NQ-B's rule as ZL-2 ties it. Hours through the shared date function.
- Save dialog: name, number, and the kind of contact, required and with nothing chosen beforehand (the owner's answer at Gate 1.5, 24/12).
- Unlock dialog: reads its card when it opens and again at the press; «Đúng là họ nhắn» exists only with a sure number; the two questions with unit code and the hour of the stranger's own last message, not `last_entry_at`; «Chưa chắc» closes and calls nothing.
- The reminder stands over the write box, not over the button.
- **Written 25/12:** `ui/inbox/save-sender.tsx` with both of its uses, saving and correcting the number. The unlock dialog waits: its second button is «Chưa chắc», and `FormDialog` has no word of its own for that button. The MacBook handed the change to this row (coordinator, 25/12): `closeLabel` (absent: «Thôi»; written by row `man-ket-neu-dong-bi-bo`, taken word for word, and whoever enters `main` second drops the double) and `hideSubmit` (Enter in a field then sends nothing), no change for the dialogs that stand. Written and green as a patch outside the tree; it goes in **after row NQ-B is in `main`**, because that row changes the same file, then `make gen`, `make design-exports` and the tests of every dialog that uses the frame. ZL-7 uses `hideSubmit` too.
- [ ] **Step 1: Failing tests:** every remaining `ST-inbox-*` line with its sentence; the dialog without a sure number: two sentences, one button «Đóng»; the card gone between opening and pressing → the dialog turns into that one; the red messages «dialog does not ask about this Zalo account», «dialog does not ask who is on the phone», «locked dialog without a next step». **Step 2:** → FAIL. **Step 3: Implement. Step 4:** → PASS.
- [ ] **Step 5:** The shared table of sentences goes to the coordinator for ZL-4 and ZL-5 before the commit. **Step 6: Commit** `feat(inbox): answer a stranger, save them, and unlock after a call`

### Task 9: Tie in what ZL-4 brought

Serves E2, E3, E7, E10. Depends on 8. `independent: false`

**Files:** Create `db/migrations/077_noi_hop_thu_voi_quan_he.sql` · Modify `src/modules/messaging/{relation-store,people-http}.ts`, `src/modules/messaging/ui/person/*`, `src/modules/listings/ui/**` and `src/modules/contacts/ui/**` only where ZL-4 opened its slots, the ledgers of Task 3

- [ ] **Step 1:** Merge `origin/main` once more; the **[073?]** of this task are read again in the real screens and doors.
- [ ] **Step 2:** Write 077 on the bodies `main` has: `sendFriendInvitation` for `TeamLead`, company; `ask-friend` refused with `locked` where `why` is one of the five `merged…`; the read rule of `messaging_relations` becomes `company`, or `own` with a contact or a conversation **of an owner whose unit one keeps**: never through `my_conversations()`; `messaging_member_names` and `messaging_note_lookup` unchanged. The guard of Task 5 is green against 073.
- [ ] **Step 3: Failing tests,** `giao-quyen-tim-moi.db.test.ts`: a lead with an owner of a colleague's unit, with a person who owns nothing, with a buyer; the 101st lookup and the 21st invitation after an agent used 100 and 20; an assignee and an admin 0 rows of `messaging_relations`, also for the owner of their own conversation («relation table open to assignee or admin»); «—» in the assignee's column; the send reason never names a relation. → FAIL → implement → PASS.
- [ ] **Step 4:** The block, the column and the inbox's «Kết bạn» for a lead at the four places; a found person who is held gets the sentence «Số này đã gắn với một người Zalo khác. Gọi để kiểm.» at the records too; admin and buyer's agent: page tree as before.
- [ ] **Step 5:** Count the ledgers of Task 3 again. With a machine turn: the isolation suite, then the whole `tests/db`, as in Task 3. **Step 6: Commit,** 077 included: `feat(messaging): let a team lead look up and invite from the same places`

### Task 10: Whole-path tests and the grading command

Serves every eval. Depends on 9. `independent: false`

**Files:** Create `tests/e2e-db/giao-{cho,quyen,san-khac,giao,doi-tay,nguoi-la,khoa,cung-mo,khong-gui,du-lieu,xac-nhan}.spec.ts`, `tests/e2e-db/giao-san.ts`, `tests/e2e/giao.spec.ts`, `_acceptance/hop-thu-giao-va-quyen/rang/{chay.sh,pha.mjs,pha.pw.ts,playwright.config.ts}` · Modify `tests/zalo-khong-gui.test.ts`

- [ ] **Step 1:** One spec for each of E1 to E10 and E13, extending `hop-thu-san.ts`; the fake Zalo gains a hidden number, a new id after a change of account, and a late old message. The matrix of E2 is data in one file, read by the screen, the door and the database half; the number of cells run is compared with the number written.
- [ ] **Step 2:** `tests/e2e/giao.spec.ts`: every line of the state table at four widths, light and dark: exact sentence, no sideways scroll, axe 0.
- [ ] **Step 3:** `tests/zalo-khong-gui.test.ts`: none of the seven doors but `find` reaches `placeTask`; `find` stands in no loop; its breaks are cases of the test.
- [ ] **Step 4:** `pha.mjs` breaks a copy of the tree for every message under «Chiều đỏ» and asks for exactly that message; a break that stays green fails the command. Breaks of functions edit the migrations of the copy, never those of the repository.
- [ ] **Step 5:** `chay.sh E1` … `E11`, `E13`, `anh`, with its own `DB_LANE=zl3` and port. Each case runs its database file and its spec whole; the list of files is in `chay.sh`, which stops when a `giao-*` test is not on it or a command narrows one with `-t` or `--grep`. E7 and E13 are each split into database, browser and breaks, three processes side by side, so that neither waits for the other; E8 runs alone, on a real clock.
- [ ] **Step 6:** With a machine turn: each case → exit 0. **Step 7: Commit** `test(messaging): prove assigning, strangers and unlocking from phone to screen`

### Task 11: Finish

- [ ] `make log`, wiki pages, `/verify`; one fresh reviewer reads the whole branch with Review Focus in hand; findings fixed.
- [ ] With machine turns: `make test`, `make check`, `make e2e`; the contract to `implemented`; a table of every eval with its exit code on that very commit before a round is asked for.
- [ ] On staging, read only: how many conversations a merge would lock, and how many of them stand at a contact whose own numbers nobody can tell from later ones. Both numbers go on the evidence card, with the four known limits of the contract word for word, the six below, the older signed tests that changed, and that answering someone who hides their number was never tried with the real Zalo.
- [ ] The evidence card shows the owner, as new words, the sentence of the merge dialog: «Hai liên hệ này có phải là một người không? Chỉ gộp khi chắc chắn.» (coordinator, 24/12), and the limit on a second number that the contract's Notes add.
- [ ] Records made stale are counted and pinned again in one run when the coordinator says this row is first in the merge queue.

**Limits this plan adds to those of the contract,** on the card at this gate and on the evidence card:

1. Whoever a call set aside by mistake comes back only by a new call that meets AC-12; where no sure number shows them, only the phone is left.
2. When the brokerage changes its Zalo account after somebody was set aside, nobody of the new account can be recognised: the true owner may be locked too, and without a sure number there is no call either.
3. An owner merged before the release whose contact was edited since: the old rows no longer tell whose a number is, so a lookup may not open them and there may be no sure number.
4. Erasing a stranger's own contact erases their conversation and with it the hour of their first word, as the 30 days do: a number of theirs that somebody wrote at an owner before then passes as older than they are.
5. When the owner's number passes to somebody else, Zalo shows only the new holder, and they may be sent to, unless they had written before and somebody else stands at that owner: then they stay locked. Example: an owner gives up `0900 000 0xx`, a stranger gets it, an agent presses «Tìm trên Zalo» on it, and the question about the unit goes to the stranger. What avoids it: correct the number at the contact first, then look up. The other way round locks both, and the owner may be left with the phone only.
6. **Accepted by the owner at Gate 1.5 (24/12), because it loosens AC-12.** After the brokerage changed its Zalo account, somebody a team lead once set aside may be sent to without a new call, if Zalo shows them for the very number that was called. An id of a person is good for one account, so nothing tells them from the owner. The other way was refused: every owner at whom somebody was set aside would be locked after such a change until called again, and one whose numbers were all typed after Zalo was first connected could not be opened on Zalo any more.

## How it is carried out

One implementer in this session, task by task. Tasks 2, 5 and 6 lean on one another's exact answers, and a wrong guess between them is a price sent to an impostor. A fresh reviewer reads the branch after Task 6, when the database part is complete, and again before grading.

## Where each criterion is built

AC-1: 2, 4, 7 · AC-2: 2, 3, 6, 9 · AC-3: 2, 3, 4 · AC-4: 4, 7 · AC-5: 2, 4, 7 · AC-6: 2, 5, 6, 8 · AC-7: L, 2, 5, 6, 8, 9 · AC-8: 4, 7 · AC-9: 4, 6, 10 · AC-10: 2, 5, 6, 9 · AC-11: 1, 7, 8, 10 · AC-12: L, 2, 5, 6, 8 · whole path: 10
