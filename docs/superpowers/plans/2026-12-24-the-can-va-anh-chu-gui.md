# ZL-7 Unit Card and Owner's Photos — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** In the inbox, a listing agent attaches the card of a unit they keep to a message, and puts the photos an owner sent on Zalo into that unit's internal photos, each by pressing a button.

**Architecture:** The card is text made by the one redaction rule (`customerCopies` of `sharing`) and travels inside ZL-2's text message; the database compares a mark of the unit at the press, and again when the message is let go once the owner has agreed to that question (Task 8b). An owner's photo is an address on the message line; the server streams it from Zalo to a person who may read the conversation, and only a press stores a copy, through row 15's `addPhoto`, always in the Private tab. `listings` knows a photo by a random source key and never learns of the inbox.

**Tech Stack:** TypeScript on Node 24, Next.js 16 route handlers, React 19, Postgres with forced RLS, zod, `zca-js` 2.4.0 (service only), Base UI and ReUI, Vitest, Playwright.

**Spec:** `_acceptance/the-can-va-anh-chu-gui/` · `design.md` · `contract.md` · `evals.yaml` (scope approved by the owner 24/12). Also read: the plans of ZL-3 and ZL-5 as they stand at the commit part two starts from, and `_acceptance/hop-thu-doc-va-tra-loi/giao-thuc-dich-vu.md`. The prototype in `ban-mau/` is a drawing to match, not code to copy.

## Global Constraints

- **Two parts.** Part one (Tasks 1 to 4) touches no file under `src/modules/messaging/**`, `services/zalo/**`, `src/app/(app)/inbox/**` or `src/app/api/v1/messaging/**`, and starts when the owner has approved this plan. Part two (Tasks 5 to 14) is written on the final branch of ZL-5, which stands on ZL-3, from the moment ZL-5 goes to grading; the coordinator gives the commit (G-1912-668). It is pushed and graded only after ZL-3 and ZL-5 are in `main`, and every function is compared with `main` again at that moment (Task 13b). One pull request (434) carries both parts; it stays a draft until part two is done.
- **Part two lives on a branch of its own until then,** `claude/zl-7-phan-hai`, in this worktree and never pushed. The branch of 434 holds part one alone, so a fix for its CI can be pushed without carrying ZL-5 along. The repository merges with merge commits, so the commits of ZL-5 are the same ones once they are in `main`.
- **SP-1:** the new table has `company_id` and forced RLS and goes through `withCompany`; the Zalo service's role (`quy_hang_messaging`) gets no right on a unit, a photo or a new table. A step that seems to need one stops and goes to the coordinator: that is the owner's question (0101). **SP-3:** one press, one message, one owner; no photo is stored without a press. **SP-4:** one redaction rule; no filter in the UI. `PRODUCT-INVARIANTS.md`, `governance/` and `.github/workflows/` are not touched.
- **Attaching a card and adding a photo need two things today: the role `ListAgent`, and that very unit of this owner in the person's name.** Reading the conversation is not enough (ZL-3 lets team leads, company admins and an assignee read, and gives the first two `sendMessage` for the whole company). The unit alone is not enough either: a list agent who became a team lead may still have units in their name. Looking at a photo goes by ZL-3's rule for reading the conversation, which asks for the role itself; a unit still in one's name opens nothing.
- **Values:** words and card together at most 2,000 characters (`LIMITS.sendChars`), joined by one blank line; one card per message; a picture is read from `https` at `.zadn.vn` or `.zdn.vn` only, no redirect, at most 20 MB, 10 seconds of silence; a group is consecutive photos less than 5 minutes apart with no other entry between; the grid shows at most 9 cells; Private tab at most 20 photos.
- The browser never holds an address of a photo, only the id of the message. No address, caption, card text or digest in a URL or a log. An address leaves the server in no answer.
- Sentences word for word from the state table of `design.md`; a sentence another row already has is imported from its `copy.ts`. No dimmed button: a line with a lock, or nothing.
- A committed migration is never edited. File names end in `_the_can_va_anh_chu_gui.sql`, so the globs of `evals.yaml` find both. **080** and **081** belong to this row (G-1912-668). The decision page is **0106**. A hook refuses edits to a committed migration, and 081 may still change when it is compared with `main`: it stays an uncommitted draft, with a copy in the notes folder after each change, and is committed in Task 13b.
- A replaced database function starts from its last body on the final branch of ZL-5, never from 072, and is compared with `main` in Task 13b; a dropped line of the old body fails `tests/ham-thay-khong-mat-dong.test.ts` (ZL-3).
- Test data is `[Tên]`, `0900 000 0xx`, generated pictures. Tests move stored times back or use a fake clock; none waits. `make check`, `make test`, database tests, browser tests and the baseline need a machine turn from the coordinator.
- Not in this plan: sending pictures to Zalo, cards for buyers or of several units (ZL-8), «Kèm căn» on Today, files and videos, finding hand-uploaded photos of a person.

## Review Focus

1. The owner's data is erased while a colleague is adding their photo: the photo is either refused or erased with the rest, never left behind with nothing pointing at it. (Task 8)
2. The agent undoes a removal or moves a photo to «Gửi được» at the moment of the erase: the photo ends either readable and kept, or erased; never marked erased and still shown. (Task 1)
3. The team lead opens the erase box, goes to the unit to take a photo down or make one shareable, and comes back: the box shows the list as it is now, and the list is read once more right before the erase, and a changed list stops that press. (A change in the instant between that read and the erase is not caught.) (Task 5b)
4. A draft with a card stays open over lunch and the price changes: pressing «Gửi» sends nothing, the new card stands in the old one's place, and the words typed are still there. (Tasks 9, 10)
5. Zalo answers with a sign-in page, an endless body or a picture type we do not store: the person reads the right sentence, and the server neither loads the whole body nor passes it on. (Task 3)

## Decisions made while planning

- **Two migrations.** The photo half stands on 026 alone and can be written now; the inbox half replaces functions ZL-3 and ZL-5 are still changing. One file would keep everything waiting, and a committed file cannot be extended.
- **An erased photo has its own mark, `erased_at`,** instead of a `removed_at` dated 30 days back. The purge takes it at once, undo refuses it, and the record of who removed what stays true.
- **Bytes go right after the erase, in a second transaction the erase route opens.** The trigger that follows a contact is deferred to the commit, and the bucket is outside the transaction anyway. If the second step fails, nobody can read the photo and the next purge finishes (contract, AC-8).
- **`listings` keeps the source key per photo; the key itself is drawn once per message line.** So the unique index of `listings` alone stops a second photo of the same message in the same unit, also through undo.
- **The mark of the unit is taken before the text is built, and compared in the same transaction and again at the grant.** A price that changes in between makes the marks differ, so no lock on the unit is needed. The mark covers every column of the listing except `version`, `updated_at`, `last_confirmed_at` and `custom_fields`: a new column counts from the day it is added.
- **The units of a card are rows of their own, `conversation_cards`** (message, position, unit, its text and mark), not columns of the message (coordinator, G-1912-662): ZL-8 sends several units in one message. In this row the database allows exactly one per message; ZL-8 lifts that one constraint.
- **The person's own session writes the card's row,** in the transaction that places the message. `messaging_place_task` runs as the Zalo service's role, which may not touch the table; so that function stays as it is, and the unit is asked about before it is called.
- **Asking about the unit once more when the message is let go is allowed** since 25/12, as the third narrow question of the service and no more than that question. It is a task of its own (8b).
- **«Gửi lại» compares the text, not the mark.** Hours later the mark may differ for reasons the owner never sees.
- **The reason about the unit is asked before ZL-2's `not-allowed`.** A unit handed to a colleague would otherwise say «not allowed», not «Bạn không còn giữ căn này». Every unit the person does not keep gets that same answer, one of another company and one that does not exist included, so the door tells nobody which units exist.
- **The page loads a picture with `fetch`, not with `<img src>`.** Only then can the screen tell «no longer there» from «could not load», and the same bytes are redrawn when the person adds the photo.
- **10 seconds means 10 seconds without a byte,** not for the whole picture: 19 MB on a slow line takes longer and is not a failure.
- **The service's role gains no function either.** Photos are erased by a trigger of another owner on the contact, although `messaging_follow_contact` is where the conversation goes.
- **The route by which ZL-3 removes a conversation is a branch of `messaging_follow_contact`,** not a button: erasing a contact also takes a conversation without a contact whose `saved_contact` it is. This plan reads «lối xoá cuộc của ZL-3» in AC-8 so. ZL-2's 30-day clean-up of strangers does not touch photos of a unit: nobody asked for those to go, and a photo can only be added while the owner is known.
- **Two guards of the repository speak of this row.** `tests/zalo-khong-gui.test.ts` lets no file of `src` or `services/zalo` name a Zalo address, so the tests of `src/lib/pictures` use a made-up host. **The owner allowed one exception (25/12, «Cho tải ảnh», `decisions.jsonl` line 58):** AC-9 of ZL-1, signed, says a network call straight to a Zalo domain turns that test red, and Task 9 has to make one to read a picture. No file of the ZL-1 record changes; the exception lives in this record and in the test. Four conditions, all promised to the owner: (1) one file by its full path, exactly `.zadn.vn` and `.zdn.vn`, no pattern; (2) that file only does GET, does not import `zca-js`, carries no Zalo session and no cookie; (3) a case that goes red for each: another method, a third host, a second file that names the picture hosts, a redirect out of the two; (4) a line of its own on the card of the evidence gate, since it loosens a test of another row. `tests/them-can-canh-trang-khach.test.ts` names every value `sharing` exports.
- **The test host for pictures is outside the product.** Browser tests start Next with a preload that sends `*.zdn.vn` to the fake Zalo; the product has no switch that widens its list of hosts.

## What ZL-2's third round taught (read on 25/12, G-2512-782)

Five defects found in the inbox, looked for in this plan before its code exists. Each line is a rule for the task named, with a case that goes red without it. ZL-2's `tab-owner.ts` was read before its commit: Task 5, Step 2 checks the names again.

1. **The role goes, then the network.** What was read leaves for good at a 401 or 403, and a later failure never brings it back. (a) A picture, an add or a card that answers 401 or 403 tells the feed, which empties the whole inbox as for its own reads; no picture keeps a «Thử lại» of its own beside it. (b) Blob addresses are given back then, and the large picture closes. (c) The words of a draft stay to be copied, its card does not: it holds the code and the price of a unit. (d) The erase box drops the list it showed before, at every read that fails. (Tasks 5b, 9, 10, 11)
2. **Someone else signed in in another tab.** `ask` reads JSON alone, so a picture (a stream) and an add (multipart) get functions of their own **in `inbox-api.ts`**, with the same `owner` first; nothing in `ui/inbox` calls `fetch`, and a test reads the folder for it. All calls go through the feed, so `another-owner` has one answer. `ask` also drops the body of a refusal: the new card of a 409 and the statuses 410, 413, 415 and 502 of a picture need to come through it. The four new doors compare the tab through the one function the other doors use, before the body is read, not through a copy in `photos-http.ts`. `readSentPhotos` carries the owner of the page: read again right before the erase, it stops an erase in an old tab. (Tasks 9, 10, 11, 12)
3. **The company changes on the screen.** The owner is taken once, when the feed is made, never read again at each photo. Adding stops after the photo on its way when the screen it began on is gone; an answer that comes later touches nothing, does not reload the page and announces nothing. No picture, mark or card is kept in a variable of a module: they live and go with the feed. (Tasks 10, 11)
4. **A press repeated while nobody knows how it ended.**
   - _Send:_ a press is the same one only with the same words **and** the same card. `Drafts.press` compares words alone, so the card (unit and digest) joins the comparison, and choosing, changing or dropping it ends the press before. While a press is unsure its card is not read anew: a new digest would be a new message.
   - _Send, at the server:_ looking for the `requestId` first is not enough. The first call may still be running, and a reason given to the second would read as «not stored». A send with a card, and `again` of one, first takes `pg_advisory_xact_lock` on company and `requestId`, then looks. (`messaging_place_task` has this through the row of the channel, but the unit is asked about before it.)
   - _Add:_ the unique key and the lock on the listing already make a repeat harmless. «Thử lại» leaves out the photos the last read marks as added.
   - _Erase box:_ for a contact already erased the door answers 409 `erased`, and the box says what it says today for that, not «Chưa đọc được…» with no way on.
5. **Who pressed is never taken from the call.** No new table keeps a name. `conversation_cards` has nobody: the author of the line is the one, checked by its row rule. `conversation_photos.added_by` is the person of the session: the row rule asks for it, and also that the photo's `source_key` is the line's `photo_key`; no door reads either from a body. The trigger ZL-2 adds to 072 on the names of lines also binds the test data: an outgoing line there carries the name the member has in `company_members`. (Tasks 8, 9)

Found on the way: the record of a unit reads its photos once per page (`use-photos.ts`), so photos added from the inbox would be missing from a record opened before. After an add the inbox has the list of that unit read again, through the `ui` door of `listings`. (Task 11)

## What the real Zalo sent (trial of 25/12, 07:43 to 07:53)

Five photos, notes folder, `zl7-thu-anh/ket-qua.jsonl`. No sign-in, host `photo-stal-<n>.zdn.vn`, JPEG: nothing that stops the photos.

| Measured                                                                                                                      | What this plan does with it                                                                                                                                                                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `href` and `thumb` are one address in all five; one rendition, 1,280 on its long side, 107 to 262 KB                          | Task 7 keeps both fields, they may differ for another way of sending. No screen says «ảnh gốc». The photo above 5 MB (Task 14, Step 1b) is still tried; when none above 5 MB can be made to arrive, the card says so and it does not count as met (coordinator, G-2512-716)                  |
| the first call for a photo: 202 and no byte; the second, 0.1 to 0.5 s later: the photo                                        | done in Task 3: asked again four times inside the 10 seconds, then `failed`. The fake Zalo (Task 7) answers so too: 202 once, 202 for ever, 200 with no byte                                                                                                                                 |
| the words typed with a photo came 5 s after it as a text message of their own; `title`, `description` empty                   | Task 7 reads `description` as the caption when it is there; the usual case is a text line right under the photos, which the inbox already draws. No frame the owner saw holds a caption                                                                                                      |
| three photos: three messages, one `params.group_layout_id`, `id_in_group` 0 to 2 of `total_item_in_group` 3, arriving 0, 2, 1 | Task 7: `picture.set?: { id: string; index: number }` from those fields. Task 8: columns `photo_set text`, `photo_index smallint`, both or neither. Task 11: the rule of a group stays; inside it, neighbours of the same set stand by their index, and a line without a set keeps its place |

## Functions that run above the caller's rights

The isolation suite lists every such function with the owner's approval, and a new one «needs the owner's word first» (`db/tests/cach-ly.sql`, case 19). This plan has four; the first three are below. They are a numbered question of their own, first in the message that presents the plan. «The plan is approved» without an answer to that question does not cover them. The ledger line of the answer is the reference the suite cites. They have nothing to do with the third question of the Zalo service (Task 8b), which the Mac Studio asks. All three belong to `quy_hang_identity`; none answers a name, a number or a price.

| Function                     | Why the person's own rights are not enough                                                                    | Who can cause it to run                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `app.photos_by_source`       | says «in a unit of someone else» to a person who may not read that unit's internal photos; the unit stays out | anyone signed in, for photo keys they hold      |
| `app.erase_photos_by_source` | takes an owner's photos out of units other people keep                                                        | no role; only the trigger below                 |
| `app.contact_photos_erased`  | the trigger on `contacts` that finds the photos of the person being erased                                    | who may erase a contact's personal data already |

**With a no:** `app.photos_by_source` goes, and a photo used in a colleague's unit shows no mark. The two erase functions go together: the owner's Private photos then disappear only from units the person who erases keeps, AC-8 promises more than that, and the contract goes back to the owner before Task 1 writes the migration.

Task 8b adds a fourth, `app.unit_card_refusal_at_grant`, with the owner's yes of 25/12 (ZL-8, question 5). The comparison at the press is **not** one of them: it runs with the person's own rights.

## Order

| Phase                  | Tasks          | May start                                                                                                   |
| ---------------------- | -------------- | ----------------------------------------------------------------------------------------------------------- |
| **Part one**           | 1, 2, 3 → 4    | the owner approved this plan and answered on the three functions; 4 when NQ-B is in `main` (expected 26/12) |
| **Part two** · Ground  | 5              | ZL-5 is in grading and the coordinator gave the commit                                                      |
| Concept, service, data | 6, 7 → 8 → 8b  | after 5; 6 and 7 side by side; 8b in the same draft of 081                                                  |
| Doors                  | 9              | after 8                                                                                                     |
| Screens                | 5b, 10, 11, 12 | 5b after 4 and 5; 10 after 9, then 11 (same files); 12 after 5b and 9, beside them                          |
| Proof                  | 13 → 13b → 14  | after 12; 13b when ZL-3 and ZL-5 are in `main`; 14 waits for the owner's trial                              |

## Functions of other rows that part two writes again

Each from its last body on the final branch of ZL-5, compared with `main` in Task 13b. The middle column is who writes it last by today's plans; Task 5 checks it.

| Function or constraint                     | Last written by              | What this row adds                                                                                                                                                                                                                                                                       |
| ------------------------------------------ | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app.messaging_refusal(…)`                 | ZL-5 (079)                   | **only in Task 8b:** at the grant, asks about the card first                                                                                                                                                                                                                             |
| `app.messaging_service_work(…)`            | ZL-2; ZL-3 and ZL-5 leave it | nothing planned. If Task 8b has to copy it: the line `case v_why … else v_why end` stays as it is (the new reasons of ZL-3 and ZL-5 pass through it), its comment «không xảy ra được» is corrected, since 079 makes it untrue; another change to that line goes to the coordinator first |
| `app.messaging_store_message(uuid, jsonb)` | ZL-3 (074)                   | keeps the two addresses and the caption of a photo, draws the source key. 074 keeps messages older than 30 days of a conversation saved as a contact: a copy of 072 would lose that silently                                                                                             |
| constraint `conversation_entries_text`     | ZL-3 (`assign`, `confirm`)   | stays as it is; the new columns get constraints of their own                                                                                                                                                                                                                             |
| **Not written again**                      |                              | `messaging_place_task`, `messaging_follow_contact`, `messaging_service_report`, `messaging_tidy`, `messaging_attach`                                                                                                                                                                     |

**The helpers of 076 whose first argument is now the company** (draft of ZL-5 at `ccc900b3f`, coordinator 25/12): `messaging_kept(uuid, uuid, timestamptz)`, `messaging_sides(uuid, uuid, timestamptz)`, `messaging_numbers(uuid, uuid)`, `contact_number_ids(uuid, uuid, text)`, `messaging_asked_sides`. **No line of this row calls one of them:** neither 080, the draft of 081, its tests, nor a task below. Four places lean on them through a function of ZL-3 or ZL-5, and Task 5 looks at each:

| Place                                                          | Through                                                                                   | What to look at                                                        |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Task 8b, `messaging_refusal` written again                     | its body in 079, which asks about locks and first messages                                | copy the calls as they stand, company first; compare again in Task 13b |
| Task 8, `messaging_store_message` written again                | its body in 074; a saved conversation keeps messages older than 30 days                   | the same                                                               |
| Task 8, the photos of an erased contact                        | the branch «erased» of `messaging_follow_contact`                                         | which conversations it deletes, a merged contact's included            |
| Tasks 8, 9, test data: a conversation of ZL-3 that can be sent | the lock: an owner merged into another, or a changed number, is locked until it is opened | `hop-thu-world.ts` of that branch makes the conversations, not our SQL |

In TypeScript the same holds for `placeTask`, `sendMessage`, `readConversation`, `ENTRY` and `entryView`, `Written`, `NotSentReason`, `WriteBox`, `Entry`, and the `again` of ZL-5, which «Gửi lại» of a card goes through.

## Files

| File                                                                                                                                        | What it is for                                                                           | Part |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---- |
| `db/migrations/080_nguon_anh_the_can_va_anh_chu_gui.sql`                                                                                    | where a photo came from, and erasing by it                                               | 1    |
| `src/modules/listings/{photos-server,photos-http}.ts`, `ui/photos/{source.ts,copy.ts,photo-part.tsx}`                                       | origin of a photo, erased photos, undo refused                                           | 1    |
| `src/modules/listings/as-shown.ts`, `inventory-read.ts`                                                                                     | one listing read exactly as the inventory shows it                                       | 1    |
| `src/modules/sharing/{unit-card,with-card}.ts`                                                                                              | the card's text and digest; words and card in one message                                | 1    |
| `src/lib/pictures/read.ts`                                                                                                                  | a picture read from a short list of hosts, as a stream                                   | 1    |
| `src/modules/contacts/ui/erase-photos.tsx`, `contacts-copy.ts`                                                                              | the list of photos inside the erase box                                                  | 1    |
| `src/modules/contacts/ui/erase-dialog.tsx`, `src/components/candidate/form-dialog.tsx` (only when Enter still sends)                        | the erase box waits for that list                                                        | 2    |
| `src/modules/listings/photo-path.ts`, `ui/query-words.ts`, `ui/photos/photo-part.tsx`                                                       | a link that opens one photo of a unit                                                    | 1    |
| `db/migrations/081_hop_thu_the_can_va_anh_chu_gui.sql`                                                                                      | `conversation_cards`, `conversation_photos`, the photo on a line, the replaced functions | 2    |
| `src/modules/messaging/service-protocol.ts`, `service-request.ts`, `services/zalo/src/zalo-adapter.ts`                                      | a photo message carries addresses and caption                                            | 2    |
| `src/modules/messaging/{card-store,photo-store,photos-http,photo-groups}.ts`                                                                | card, photos, their doors, the grouping rule                                             | 2    |
| `src/app/api/v1/messaging/{conversations/[id]/cards/[listing],photos/[entry]/[size],photos/[entry]/listings,contacts/[id]/photos}/route.ts` | the addresses of those doors                                                             | 2    |
| `src/modules/messaging/ui/inbox/{unit-card,photo-group,photo-large}.tsx`, `{use-picture,use-add-photos}.ts`                                 | card and photos on screen                                                                | 2    |
| `src/app/api/v1/contacts/[id]/erase/route.ts`, `contacts-grid.tsx`, `src/app/(app)/contacts/*`                                              | the erase box gets its list, bytes go at once                                            | 2    |
| `_acceptance/the-can-va-anh-chu-gui/rang/*`, `tests/{db,e2e-db,e2e}/the-can-anh-*`                                                          | the grading command and the whole-path tests                                             | 2    |

---

# Part one — free of the inbox

### Task 1: A photo knows its source

Serves E5, E7, E8. Use `/new-migration`. `independent: true`

**Files:** Create `db/migrations/080_nguon_anh_the_can_va_anh_chu_gui.sql`, `tests/db/the-can-anh-nguon.db.test.ts` · Modify `src/modules/listings/{photos-server,photos-http}.ts`, `src/modules/listings/ui/photos/{source.ts,copy.ts,photo-part.tsx}`, `ontology/entities/ListingPhoto.yaml` (+ `make gen`), `db/tests/cach-ly.sql` (case 19 and the photo case), `tests/db/bang-quyen.db.test.ts` (`REVIEWED_DEFINERS` and the count of scanned functions, each with its reason), `src/modules/listings/{index,server}.ts` (exports, see Task 2 on who holds them), `tests/db/anh-can.db.test.ts` (new cases only), `tests/anh-can-giao-dien.test.tsx`

**Interfaces — Produces**

```sql
alter table listing_photos add column source_key uuid, add column erased_at timestamptz,
  add constraint listing_photos_erased check (erased_at is null or removed_at is not null);
create unique index listing_photos_one_source on listing_photos (listing_id, source_key)
  where source_key is not null and removed_at is null;
-- Definer, owner quy_hang_identity, execute for no role: only the trigger of Task 8, of the same owner, calls it. Private in use, or removed from either tab:
-- removed_at and removed_by filled where empty (p_by, else added_by), erased_at = now(). Public in use: untouched.
-- Both lose source_key.
app.erase_photos_by_source(p_company uuid, p_keys uuid[], p_by uuid) returns void
-- Definer, execute for quy_hang_app only, company of the session: one row for each photo in use of these keys;
-- listing_id is null when the caller does not keep the unit, or keeps it without being a list agent any more (081 replaces the
-- body: app.allowed('addPhotoFromConversation') = 'own').
app.photos_by_source(p_keys uuid[]) returns table (source_key uuid, listing_id uuid)
grant select (id, company_id, listing_id, permission, source_key, removed_at, removed_by, added_by, erased_at),
      update (source_key, removed_at, removed_by, erased_at) on listing_photos to quy_hang_identity;
```

```ts
/** Where a photo came from. `record` runs right after the insert and before addPhoto's own purge, inside its failure handling. */
export type PhotoOrigin = { key: string; record(photoId: string): Promise<void> };
addPhoto(client, store, actor, listingId, tab, full, thumb, origin?: PhotoOrigin)
// PhotoErrorCode gains "photo-again" → 409
readPhotoForm<T>(req: Request, fields: z.ZodType<T>): Promise<(T & { full: Uint8Array; thumb: Uint8Array }) | null>
PhotoHandlers.purgeDue(req: Request): Promise<void> // door removeListingPhoto; until nothing is due; never throws, logs the code alone
// listings/server.ts also gives: photoStore(client), the store photoHandlers() uses · addPhoto · readPhotoForm · PhotoOrigin
/** Photos in use of these keys that the caller may read, under the ordinary row rules. */
readPhotosOfSource(client, keys: readonly string[]): Promise<{ photoId: string; key: string; listingId: string; unitCode: string; tab: PhotoTab }[]>
```

- [ ] **Step 1: Failing database tests.** Same key twice in one unit → `photo-again`, one row, two bytes; in a second unit → allowed; 50 rounds of two connections → always one in use. The second time is found before any byte is stored and leaves the transaction usable: the same transaction still reads. Add, remove, add again, undo the first → `photo-again`; undo and add at once, 50 rounds → one in use. `record` throws → no row, no byte, also in a store outside the transaction. `erase_photos_by_source` on five photos (Private; Public in use; removed; hand-uploaded; same key in another company) → by hand: 1 and 3 erased, the rest as before; no photo of these keys keeps the key. Erased → `readPhotoBytes`, `restorePhoto`, `movePhoto` answer `photo-not-found`, never a 500, also when the erase commits while they wait (Review Focus 2). `purgeRemovedPhotos` and `purgeAllDue` take an erased photo at once and one removed yesterday not; a store that throws → still unreadable, the next purge takes it. `photos_by_source`: keeper sees the listing id, colleague sees null, another company 0 rows. The app role and `quy_hang_messaging` calling the erase function → 42501. 51 photos erased behind 60 older ones that are due → after one `purgeDue` 0 bytes of the 51. Adding and erasing at once with an old removed photo that is due, 50 rounds → no deadlock.
- [ ] **Step 2:** `npx vitest run --config vitest.db.config.ts tests/db/the-can-anh-nguon.db.test.ts` (machine turn; take the exact call from the `Makefile`) → FAIL.
- [ ] **Step 3: Implement** the migration, then the server. `addPhoto` and `restorePhoto` ask for the key in use right after the listing lock, before a byte is stored; the unique index is only the backstop, since a violation would end the transaction. A purge takes erased photos before old ones. every update of a photo in use says `erased_at is null` and checks that a row came back. `readNewPhoto` becomes `readPhotoForm` with `{ tab }`; an unknown field → null.
- [ ] **Step 4:** The screen: an undo answered `photo-again` says «Ảnh này đã có lại trong căn.», with no «Thử lại», and the photos are read again. Test in `anh-can-giao-dien.test.tsx`.
- [ ] **Step 5:** Ontology: `sourceKey` and `erasedAt` on `ListingPhoto` (`display: none`), the rules `photo-one-per-source` and `photo-erased-at-once`. `make gen && make ontology` → green.
- [ ] **Step 6:** Steps 2 and `tests/anh-can*` → PASS, old cases unchanged. **Step 7: Commit** `feat(listings): let a photo know its source and be erased by it`

### Task 2: The card's text

Serves E1, E2, E3. `independent: true`

**Files:** Create `src/modules/listings/as-shown.ts`, `src/modules/sharing/{unit-card,with-card}.ts` with tests, `tests/db/the-can-anh-the.db.test.ts` · Modify `src/modules/listings/{inventory-read,index,server}.ts`, `src/modules/sharing/{index,server}.ts`, `src/app/(app)/inventory-view.ts` (keeps exporting the name), `tests/support/customer-output.ts`. (`listings/{index,server}.ts` are held by ZL-2 and ZL-4 until they are in `main`: one export line each, asked of the coordinator; refused → these lines and the move out of `inventory-view.ts` go to Task 5.)

**Interfaces — Produces**

```ts
readInventory(client, viewerId, only?: readonly string[]) // the same read, of these listings alone
catalogAttributesOf(data) // moved here from inventory-view.ts, one copy
readAsShown(client, viewerId, ids): Promise<Map<string, { listing: Listing; code: string; catalog?: CatalogAttributes }>>

// sharing/server.ts
export type UnitCard = { text: string; digest: string }; // digest: sha-256 of text, hex
unitCard(shown: { listing: Listing; catalog?: CatalogAttributes }, words: PublicWords): UnitCard | { why: "not-active" | "not-ready" }
// sharing/index.ts, browser-safe
withCard(words: string, card: string): string // trimmed words, one blank line, card; the card alone when there are no words
```

- [ ] **Step 1: Failing tests.** `unit-card.test.ts`: text equals `customerCopies([listing], …)[0].copyText` for every unit of the sample company; every internal field of `tests/support/customer-output.ts` filled with a marker → 0 markers; no direction and no furnishing → no empty line, no dash; each reason of `notSendableWhy`. `with-card.test.ts`: words + card, card alone, words of spaces only, words ending in line breaks → exactly one blank line. Database: for a catalog unit, a waiting pending unit, a matched pending unit and a unit without a building, `readAsShown` of one id gives the listing and catalog values `readInventory` gives for the whole company, so the text is the one of «Gửi cho khách» byte for byte.
- [ ] **Step 2:** `npx vitest run src/modules/sharing src/modules/listings/as-shown.test.ts --coverage.enabled=false` → FAIL. **Step 3: Implement;** `unitCard` calls `customerCopies`, nothing of `public-unit.ts`. `tests/support/customer-output.ts` copies the text of `inventory-view.ts` and edits it for its red cases: it now copies the new file as well, and an edit of a line that moved goes to the file that holds it. The cases of `do-dau-ra-trang-khach` and `danh-muc-du-an-vnre` that name the file by hand change that name only; no expected value changes.
- [ ] **Step 4:** → PASS, with `tests/{chep-cho-khach-*,do-dau-ra-trang-khach,danh-muc-du-an-vnre,tin-rao-gia-tri-rieng}.test.ts`; the database test with a machine turn. **Step 5: Commit** `feat(sharing): make the card of one unit from the redaction rule`

### Task 3: Reading a picture from Zalo's hosts

Serves E4, E7. `independent: true`

**Files:** Create `src/lib/pictures/read.ts`, `src/lib/pictures/read.test.ts`

**Interfaces — Produces**

```ts
export type PictureRules = { hosts: readonly string[]; maxBytes: number; silenceMs: number };
export type PictureRead =
  | {
      kind: "picture";
      mime: "image/jpeg" | "image/png" | "image/webp";
      body: ReadableStream<Uint8Array>;
    }
  | { kind: "gone" | "failed" | "too-large" | "not-a-picture" };
export function readPicture(
  address: string,
  rules: PictureRules,
  send?: typeof fetch,
): Promise<PictureRead>;
```

- [ ] **Step 1: Failing tests** with a counting `send` and a fake clock. No call at all for: `http:`, `https://127.0.0.1`, `https://zdn.vn.example.com`, `https://evilzdn.vn`, an address with a user name or a port, no address. The call carries `redirect: "manual"`, `cache: "no-store"`, no cookie, no referrer; 301 → `failed`, one call. 404 and 410 → `gone`; 403, 500, a thrown error, 10 s without headers → `failed`; 9 s between chunks four times → `picture`. Declared 21 MB → `too-large`, 0 bytes read. Undeclared and endless → the body ends after exactly `maxBytes + 1` bytes and the source is cancelled. HTML, GIF, an empty body → `not-a-picture`; the first bytes split over three chunks → still recognised, and every byte comes out once. The reader of the body goes away → the source is cancelled. No thrown message and no log holds the address.
- [ ] **Step 2:** `npx vitest run src/lib/pictures --coverage.enabled=false` → FAIL. **Step 3: Implement.** Only the first 12 bytes are held back. **Step 4:** → PASS. **Step 5: Commit** `feat: read a picture from a short list of hosts as a stream`

`maxBytes + 1`: once the answer has begun, its status can no longer change. The browser counts, and more than 20 MB means «too large».

### Task 4: The list of photos for the erase box, and a link to one photo

Serves E8, E9. `independent: true`. The coordinator allows `contacts-copy.ts` (G-1912-668). **Starts after NQ-B is in `main`** (expected 26/12): merge `main` first. When it is late, part two does not wait: only Tasks 5b and 12 need this one. The box itself is Task 5b, since it needs an option of `form-dialog.tsx` that ZL-3 writes.

**Files:** Create `src/modules/contacts/ui/erase-photos.tsx` with its test, `src/modules/listings/photo-path.ts` · Modify `src/modules/contacts/ui/contacts-copy.ts`, `src/modules/listings/ui/{query-words.ts,photos/photo-part.tsx}`, `tests/anh-can-giao-dien.test.tsx`

**Interfaces — Produces**

```ts
export type SentPhotos = {
  internal: number; // in use in the Private tab: will be erased
  kept: { photoId: string; unitCode: string; href: string; thumb: string }[]; // in use in the Public tab: stay
};
/** null: could not be read. */
export type ReadSentPhotos = (contactId: string) => Promise<SentPhotos | null>;
ErasePhotos({ photos: SentPhotos | null | "reading", onRetry(): void }) // draws only; reads nothing by itself
photoPath(listingId: string, photoId: string): string // /inventory?record=…&photo=…, both words from QUERY_WORD; exported by listings/index.ts
```

- [ ] **Step 1: Failing tests** of `ErasePhotos`: reading → a waiting line; `null` → «Chưa đọc được ảnh người này gửi.», «Thử lại» calls `onRetry` once; 0 and 0 → nothing at all; 2 and 1 → «Ảnh người này gửi qua Zalo», «2 ảnh Nội bộ: xoá hẳn.», «1 ảnh Gửi được: giữ lại, vì căn đang dùng.», one thumbnail, «Mở ảnh ở căn S1.01-0905» in a new tab.
- [ ] **Step 2: Failing tests** of the photo part: `?photo=<id>` opens the tab that photo is in, scrolls to it and puts the focus on it; a photo no longer in use → the record as usual; closing the record drops `photo` from the address.
- [ ] **Step 3:** `npx vitest run src/modules/contacts/ui tests/anh-can-giao-dien.test.tsx --coverage.enabled=false` → FAIL. **Step 4: Implement.** Words through the skill `design:ux-copy`. **Step 5:** → PASS. **Step 6: Commit** `feat(contacts): draw the photos an erase takes and the ones it leaves`

---

# Part two — on the final inbox

### Task 5: Ground

Serves the contract's Notes. `independent: false`

**Files:** Modify `_acceptance/the-can-va-anh-chu-gui/{contract.md,design.md,evals.yaml,chung-minh-man.md}`, this plan · Create `duong-nen.md`, `rang/goc/*.png`

- [ ] **Step 1:** The coordinator gave the final commit of ZL-5, and that commit contains the final one of ZL-3; if not → stop and say so. From the branch of 434, cut `claude/zl-7-phan-hai`, merge that commit, push nothing. ZL-5 changes after its grading → merge its new commit here before the next task.
- [ ] **Step 2:** Walk the table «Functions of other rows» and the names under it against that commit. Another name → corrected here in one commit. Another **meaning** (who reads a conversation, what `again` does, when a conversation goes) → tell the coordinator before the contract changes.
- [ ] **Step 3:** Add `inbox` to `screens:` and its row to «Vai × Màn», in the words the contract already has. Add `src/app/api/v1/contacts/**` to the paths of E8, `src/modules/listings/**` to E2: more is measured, nothing less; one line in `decisions.jsonl`.
- [ ] **Step 3b:** In `design.md`, «Dữ liệu»: the unit, text and mark of a card move from columns of the message to `conversation_cards`. Read the owner's answer on Task 8b, as the coordinator passed it on word for word.
- [ ] **Step 3c: Column rights of the service.** ZL-8a changes what `quy_hang_messaging` may read of `conversation_entries` from the whole table to a list of columns. Look whether it is in `main` or in the commit this part starts from, and write which came first into `decisions.jsonl`. **ZL-8a first:** 081 itself grants the service each new column it has to read, by name. **ZL-7 first:** give the coordinator the list of those columns for ZL-8a. The list is expected to be empty: `messaging_store_message` writes the addresses, the caption and the key and reads none of them back. When ZL-8a lists the columns of `insert` as well, 081 grants the insert of `picture_small`, `picture_large`, `caption` and `photo_key`. Task 13b looks again.
- [ ] **Step 4:** Read the result of the trial with the real Zalo (`zl7-thu-anh/ket-qua.jsonl` in the notes folder). Hosts, names of the address and caption fields, how many messages three photos make, the picture's type, opened without signing in or not. **Stop and tell the coordinator** when a photo needs a sign-in, comes from another host, or comes as a type outside JPEG, PNG and WebP: the scope then changes.
- [ ] **Step 5:** With a machine turn: the baseline into `duong-nen.md`; pictures of a conversation without photos and of the erase box, from that commit, before any change of part two. **Step 6: Commit** `chore: start the card and the photos from the merged inbox`

### Task 5b: The erase box waits for the list

Serves E8, E9. Depends on 4, 5. `independent: true`. The coordinator allows `erase-dialog.tsx` (G-1912-668). ZL-3 gives `FormDialog` an option that hides its main button and one for the words of the cancel button, and it is in the commit this part starts from. **This row uses ZL-3's option and adds none of its own that does the same.**

**Files:** Modify `src/modules/contacts/ui/{erase-dialog.tsx,erase-dialog.test.tsx}` · `src/components/candidate/form-dialog.tsx` with its test **only** when Enter still sends while ZL-3's option hides the button

**Interfaces — Produces**

```ts
EraseDialog({ …, sentPhotos?: ReadSentPhotos }) // absent: the box of today, to the letter
```

- [ ] **Step 1:** Task 4 was finished after `claude/zl-7-phan-hai` was cut → merge the branch of 434 into it first. Read ZL-3's option in `form-dialog.tsx`: its name, and what Enter in a field does while the button is hidden. Write the case first: button hidden, Enter in the date field → 0 submits. Green → `form-dialog.tsx` is not touched. Red → `submit()` returns at once while that option is on, nothing else in the file changes, and ZL-3's own cases stay green unchanged.
- [ ] **Step 2: Failing tests** of the box. No `sentPhotos` → the DOM snapshot of today. Reading and `null` → no erase button, and no photo of the list before; read again → the button is there. The contact erased meanwhile → the sentence of today for it. Enter in the date field while reading and after a failed read → 0 erases, 0 lookups. Two quick presses → one read, one erase: `busy` is set before the read. 0 and 0 → no photo part. Coming back to the tab reads again. A press reads once more first: the same list → one erase; a different one → no erase, the new list, focus on it, and a second press goes (Review Focus 3). Focus still starts on «Thôi».
- [ ] **Step 3:** → FAIL. **Step 4: Implement.** **Step 5:** `npx vitest run src/modules/contacts/ui src/components/candidate --coverage.enabled=false` → PASS, `dong-hop-xoa`, `erase-item`, `erase-paths` unchanged. **Step 6: Commit** `feat(contacts): let the erase box say which photos go and which stay`

### Task 6: The concept and its words

Serves E9. Use `/ontology-add`. `independent: true`

**Files:** Create `ontology/entities/{ConversationCard,ConversationPhoto}.yaml`, their glossary and wiki pages, `wiki/decisions/0106-the-can-va-anh-tu-hop-thu.md` · Modify `ontology/{actions,relations,labels}.yaml`, `ontology/entities/ConversationEntry.yaml`, `architecture/modules.yaml` (`messaging` owns both, depends on `sharing`), generated files

- [ ] **Step 1:** `ConversationPhoto` «Ảnh từ cuộc trò chuyện», our own concept: message, photo, who pressed, when. `ConversationCard` «Thẻ căn trong tin», our own concept: message, position, unit, the text that was sent. `ConversationEntry`: the caption, when Zalo no longer had the photo; the addresses and the mark are named as never shown.
- [ ] **Step 2:** Action `addPhotoFromConversation`, `ListAgent`, own. Its surface and mode go through `structure-facts.mjs --actions addPhotoFromConversation`; a pair not decided is written with the owner's words of the scope gate («Có, vào ảnh Nội bộ» and the approval of 24/12), never with invented ones.
- [ ] **Step 3:** The decision page: text card and not a picture; addresses kept and no copy; the mark of a unit; erasing by source key; the second transaction for the bytes; `messaging` → `sharing`. **Step 4:** `make gen && make ontology` → green. **Step 5: Commit** `feat(ontology): name the photos that come from a conversation`

### Task 7: A photo message carries its addresses

Serves E4, E7, E8. `independent: true`

**Files:** Modify `src/modules/messaging/{service-protocol,service-request}.ts`, `services/zalo/src/zalo-adapter.ts`, `services/zalo/test/{zalo-adapter,service-loop}.test.ts`, `src/modules/messaging/service-request.test.ts`, `tests/support/fake-zalo-server.ts`

**Interfaces — Produces:** `InboundMessage.body` for a photo: `{ kind: "photo"; picture?: { small: string; large: string; caption?: string } }`, addresses at most 2,048 characters, caption at most 2,000. `accepts` stays as it is. The fake Zalo serves pictures and gains: gone, silent, broken off, 21 MB with and without a length, not a picture, cut short, a redirect.

- [ ] **Step 1: Failing tests.** Adapter: the fields the trial found → both addresses and the caption; one address missing → the other in both places; a host outside the two → no `picture`; a caption longer than the limit → cut, no half character. Request: with, without, with an unknown field → the message is kept as a photo without `picture`, never lost, and the call is not refused. A photo with addresses stays inside `messageCallBytes`. The log of the service on every branch that throws: 0 addresses, 0 captions.
- [ ] **Step 2:** `npx vitest run services/zalo src/modules/messaging/service-request.test.ts --coverage.enabled=false` → FAIL. **Step 3: Implement. Step 4:** → PASS. **Step 5: Commit** `feat(zalo): carry the addresses of a photo an owner sent`

### Task 8: Migration of the inbox half

Serves E3, E4, E5, E7, E8. Use `/new-migration`. Depends on 1, 5, 6. `independent: false`

**Files:** Create `db/migrations/081_hop_thu_the_can_va_anh_chu_gui.sql`, `tests/db/the-can-anh-{tin,anh,xoa}.db.test.ts` · Modify `tests/db/hop-thu-world.ts` (`photo`, `card`), `tests/db/bang-quyen.db.test.ts`, `db/tests/cach-ly.sql`

**Interfaces — Produces**

```sql
alter table conversation_entries
  add column picture_small text, add column picture_large text, add column caption text, -- body 'photo' of kind 'in'
  add column photo_key uuid,              -- drawn by messaging_store_message when there is an address
  add column picture_gone_at timestamptz;
create table conversation_cards (          -- the units of the card a message carried
  company_id uuid not null, entry_id uuid not null, position smallint not null default 1, listing_id uuid not null,
  text text not null, mark text not null,
  primary key (entry_id, position),       -- entry: on delete cascade; both foreign keys carry company_id
  constraint conversation_cards_one check (position = 1)   -- one unit per message in this row; ZL-8 lifts it
);
create table conversation_photos (
  id uuid primary key default gen_random_uuid(), company_id uuid not null, entry_id uuid not null, photo_id uuid not null,
  added_by uuid not null, added_at timestamptz not null default now(),
  unique (photo_id)                       -- entry: on delete cascade; both foreign keys carry company_id
);
app.unit_card_mark(p_company uuid, p_listing uuid) returns text           -- invoker's rights; two md5 side by side: the listing's row, then the rest
-- The one rule of the press, with the rights of who asks. Execute: quy_hang_app alone.
app.unit_card_refusal(p_company uuid, p_user uuid, p_contact uuid, p_listing uuid, p_mark text) returns text
  -- unit-not-kept: not in p_user's name, or p_user is no working member with the role ListAgent (company_members, asked now)
  -- null, or the first of: unit-not-kept, unit-not-theirs, unit-not-active, unit-not-ready, unit-changed
  -- calls unit_card_listing_refusal of Task 8b first
-- «No longer there»: the app role may update this one column, of a photo line it can read, from null only.
grant update (picture_gone_at) on conversation_entries to quy_hang_app;
-- Before a conversation of an erased contact is deleted. Definer, owner quy_hang_identity.
app.contact_photos_erased() returns trigger
grant select (id, company_id, conversation_id, photo_key), update (photo_key) on conversation_entries to quy_hang_identity;
  -- update: «for update» asks for it; the trigger changes nothing on the line
-- A photo kept after its sender was erased goes with its unit (G-2512-792).
alter table listing_photos add column sender_erased boolean not null default false; -- never beside a source_key (check)
app.erase_photos_by_source(...)               -- the body of 080, and what stays in use gets sender_erased
app.listing_photos_go_with_listing() returns trigger -- after removed_at of a listing is set; the rights of who runs it
```

The mark covers the listing's row, its pending unit, its catalog unit and the names of its project. One thing the text can show is outside it: the kind of a waiting unit guessed from the catalog units around it. The text and its digest are made anew at the press, so only what changes in the catalog within the minute of Task 8b slips through; that is written down, not solved. Row rules of `conversation_cards`: read when the line can be read; insert when the line is an outgoing one this person wrote in this same transaction and they keep the unit and hold `ListAgent`; no update, no delete by any role, so a card goes only with its line. Row rules of `conversation_photos`: read when the line can be read; insert when the person has `addPhotoFromConversation`, keeps the photo's unit, is `added_by` themselves, and the photo's `source_key` is the line's `photo_key`; no update, no delete. The columns of an incoming line are written by the service's function alone.

**The photos go when the conversation goes.** `app.contact_photos_erased` runs before a conversation is deleted, and acts only when the contact it stands with (or the contact a stranger was saved as) carries `erased_at`. So exactly the conversations the erase really deletes lose their photos, in the same transaction, also one that a look-up moved to this person after the erase began (G-2512-788); there is no second list to hold equal. A stranger's conversation that ran out of its 30 days stands with nobody and is not touched. It locks the photo lines `for update`, then reads the keys in a **second** statement and calls `app.erase_photos_by_source`: a colleague's add in flight holds the line by its foreign key, so the two wait for each other (Review Focus 1). It replaces the trigger on `contacts` that this plan had before. The function, its owner and its rights are the ones the owner approved (1c), and it reads fewer columns: nothing of `conversations`. Not in `messaging_follow_contact`, which is the chat service's role's, and 0101 lists every function that role may call.

**A photo that stays, and its unit.** «Gửi được» photos in a unit in use stay after the erase and forget their source, so a later removal of the unit found nothing to erase. They now carry `sender_erased`, a yes or no that says nothing about whom. The trigger on `listings` is **not** a fourth function above the caller's rights: only `app.remove_listing` (044) may set `removed_at`, it runs as `quy_hang_identity`, and that role may already write these columns. The trigger takes the photos that still have a source too, `for update` and by id, then reads the mark in a second statement: a removal and an erase at once wait for each other on the photo, and the later one sees what the earlier did. The erase takes no lock on the listing, since a hand-over locks listings first and contacts after. The coordinator widened the owner's «Xoá luôn» to this case; it is not the owner's word, and the evidence card says so. `ListingPhoto.yaml` gains `senderErased` (`display: none`, system) and the rule `photo-goes-with-listing`.

**When the bytes go:** the photo cannot be read from that moment; the bytes go at the next purge. `DELETE /api/v1/listings/[id]` asks for one after a removal that went through, as the erase route does. That purge takes them for a team lead. For a list agent it does not: the row rule asks whether they keep the unit, and nobody keeps a removed one, so the bytes wait for a team lead's next purge or for `make don-anh`. **081 does not widen that rule** (G-2512-800): widening a right is the owner's to say, and AC-8 holds as it is. A case of Task 9 pins it: a list agent removes the unit → 0 ways to read the photo, the bytes still there after their own purge, gone after a team lead's.

- [ ] **Step 1: Failing tests, `the-can-anh-tin`:** the five events before the press, by the table of E3, each with its reason; nothing happened → null; a price only confirmed again (`last_confirmed_at`, `updated_at`, `version`) → the same mark; every column of the listing changed one at a time: wherever the card's text or `notSendableWhy` changes the mark changes, and the number of columns tried is the number in the catalog of the database; `unit_card_refusal` says `unit-not-ready` exactly where `readyToList` says so, over the 16 combinations; a unit of another company, of a colleague, and none at all → `unit-not-kept`; D with unit 1 still in their name, but now a buyer's agent, a team lead, a company admin, or locked → `unit-not-kept`, and as list agent **and** team lead → null; `conversation_cards`: a second unit for a message, a card on a note, on a message of someone else, on a message of an earlier transaction, without a mark → refused; the app role of another company and `quy_hang_messaging` → 0 rows read, 42501 on writing, and no grant of the service's role on it in the catalog of the database; the columns of `conversation_entries` the service may read are exactly the list of Task 5, Step 3c, plus those it had; its own case in `cach-ly.sql`; ZL-5's `listing_id` stays empty; the answer to the service holds no value of the unit. Every case of ZL-2 to ZL-5 stays green unchanged.
- [ ] **Step 2: Failing tests, `the-can-anh-anh` and `-xoa`:** two addresses → a key; none → none, old lines none; `picture_gone_at` written twice → the first time stays; by a stranger to the conversation, on a text line, back to null, or any other column by the app role → no write; `conversation_photos` by the app role of another company and by the service's role → 0 rows read and written; with a colleague as `added_by`, or a photo of another line → refused. Erase A: 0 lines, 0 cards, 0 addresses, 0 marks, the five photos of E8's table, one of them «Gửi được» in a removed unit; A merged into B, then B erased → the same; the ZL-3 branch (no contact, `saved_contact` is A) → the same; a conversation that stays with another contact → its photos stay; another owner's photo in the same unit → stays. Adding and erasing at once, 50 rounds → never a photo in use without a line. **A look-up moves a conversation into the person being erased** (review of 080, G-2512-788): on a second connection, a look-up ties a conversation with a photo already in a unit to that contact, once between our trigger and the start of the commit, and once with the look-up begun before the erase and committed after our trigger. Whenever the conversation is gone afterwards, its Private photo is erased as well; whenever it stays, so does the photo. Break: the photos not erased when the conversation is deleted → red. **The person first, then the unit:** `bai-anh-mat-theo-can.patch` in the notes folder adds nine cases to `the-can-anh-nguon`, and `pha-san.py` has their five breaks. Written on 25/12, not run yet: first on 080 alone → red, then with 081.
- [ ] **Step 3:** Run them (machine turn) → FAIL. **Step 4: Implement.** **Step 5:** → PASS, with `tests/db/{hop-thu,ket-ban}*`, ZL-3's case «a conversation saved as a contact keeps a message older than 30 days» run again after this migration and added to `rang/chay.sh E8`, the tests of ZL-3 and ZL-5, `bang-quyen`, `xoa-du-lieu-khong-sot` and `db/scripts/cach-ly.sh`. **Step 6: Commit** the tests and the rest, `test(db): prove the card and the photos of a conversation`; 081 stays a draft until Task 13b, its copy in the notes folder brought up to date.

### Task 8b: Asking about the unit once more when the message is let go

**The owner said yes** (25/12, 20:55, with the scope of ZL-8, question 5; passed on by the Mac Studio, #243, and the coordinator). Word for word in `decisions.jsonl`; compared with the record of ZL-8 when that is on GitHub. **What it covers:** the service asks one thing, whether the units in this message are still as they were at the press, and gets yes or no with one reason of a closed list. The service reads no unit, price, owner or catalog. One more function for the service, a column or a right goes back to the owner. Serves the second half of E3. Depends on 8. `independent: false`

What it is for: a message with a card waits at most 60 seconds after the press (`messaging_tidy`). In that minute the price can change, or the unit can go to a colleague.

```sql
-- The half of the rule that stands on the listing, its owners and the members alone; the rights of who asks.
app.unit_card_listing_refusal(p_company uuid, p_user uuid, p_contact uuid, p_listing uuid, p_mark text) returns text
-- The one question. Definer, owner quy_hang_identity, execute for quy_hang_messaging alone. Every card of the message, by position.
app.unit_card_refusal_at_grant(p_company uuid, p_user uuid, p_contact uuid, p_entry uuid) returns text
  -- null, or one of: unit-not-kept, unit-not-theirs, unit-not-active, unit-not-ready, unit-changed
grant select (company_id, entry_id, position, listing_id, mark) on conversation_cards to quy_hang_identity; -- not its text
```

- **No role gains a right on the catalog.** The five events of AC-3 stand on `listings`, `listing_owners` and `company_members`, of which `quy_hang_identity` reads members, owners and six columns of a unit since 002, 028 and 044. The first draft held that this was enough; the run on the other machine on 25/12 showed it is not. The check needs ten more columns of `listings` (`list_price`, `legal_status`, `occupant_type`, `furnished`, `living_area`, `floor`, `bedrooms_total`, `direction_faces`, `property_sub_type`, `property_sub_type_source`), granted one by one, never the table. This is a new right to read: the owner said yes on 26/12 («Đồng ý cả hai», `decisions.jsonl` d-20261226T005548Z-75). Comparing `version` instead does not work: an old import read again changes the unit and keeps its version. The whole mark also covers the catalog, the waiting unit and the project, and that role does not read those. So a mark is two digests side by side, 64 characters: the listing's row first, the rest second. The grant compares the first, the press both. A code or a project name that changes within the at most 60 seconds no longer stops the message; written down as a limit.
- **One rule, not two.** `unit_card_refusal` of the press calls `unit_card_listing_refusal`, then adds what needs the other tables: no code → `unit-not-ready`, the second digest → `unit-changed`.
- **`messaging_refusal` asks it only at the grant:** `p_kind = 'send-text'` and `p_task` is given (073 has that parameter, the press leaves it out), before ZL-2's `not-allowed`. Its last body comes from the branch of ZL-5. The reasons are plain text in the tables, no list in a constraint to widen; `messaging_service_work` passes them through and is not copied. In TypeScript `NotSentReason` and its sentences gain the five.
- **The first digest has one home,** `app.unit_card_listing_mark(…eleven columns of the unit…)`, never the whole row, called by the mark and by the rule; the app role and `quy_hang_identity` may call it, the service may not.
- **ZL-8 uses the same function:** it already walks every card of the message.

- [ ] **Step 1:** The owner's answer into the decision page (0106) and, as the third question, into 0101. **Step 2: Failing tests:** the five events after the press, each «Chưa đi» with its reason and 0 calls to Zalo (the service has been offered the words the person saw; it is not granted the task); nothing happened → sent; the card of another company or of another message → `null`, and nothing about it said; the answer to the service holds 0 values of the unit; the service's role: 42501 on `conversation_cards`, `listings`, `listing_owners`, the catalog, and on `unit_card_listing_refusal`; the app role: 42501 on the new question; the list of functions the service may call grows by exactly this one; ZL-5's cases unchanged. Breaks: the question left out of `messaging_refusal`; its company filter; the first digest. **Step 3:** Implement, in 081 while that is a draft. **Step 4: Commit** `feat(db): stop a message whose unit changed after the press`

### Task 9: The doors

Serves E1 to E8. Depends on 1, 2, 3, 8. `independent: false`

**Files:** Create `src/modules/messaging/{card-store,photo-store,photos-http}.ts` with tests, four `route.ts`, `tests/db/the-can-anh-cua.db.test.ts` · Modify `src/modules/messaging/{conversation,conversation-store,tasks,inbox-http,server,index}.ts`, `src/app/api/v1/messaging/conversations/[id]/messages/route.ts`, `src/app/api/v1/contacts/[id]/erase/route.ts`, `ontology/actions.yaml` (doors), `tests/db/bang-quyen-api.db.test.ts`

| Door                                     | Action                     | Asks for besides                          | Answers                                                                                                                |
| ---------------------------------------- | -------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `GET conversations/[id]/cards/[listing]` | `sendMessage`              | keeps this unit of this owner             | `{ listingId, code, text, digest }`, or 409 `{ why }`                                                                  |
| `POST conversations/[id]/messages`       | `sendMessage`              | with `card`: the same                     | body gains `card?: { listingId, digest }`; words may then be empty; text differs → 409 `{ why: "unit-changed", card }` |
| `GET photos/[entry]/[size]`              | `viewConversations`        | reads the line                            | the stream; 404, 410 gone, 502 failed, 413 too large, 415 not a picture                                                |
| `POST photos/[entry]/listings`           | `addPhotoFromConversation` | keeps this unit of this owner             | multipart `listing`, `full`, `thumb`, nothing else; the marks of the line, also when it was there already              |
| `GET contacts/[id]/photos`               | `eraseContactPersonalData` | that contact may be erased by this person | `SentPhotos` without a listing id beyond the link                                                                      |

```ts
type PhotoOnLine = {
  caption?: string;
  gone?: true;
  units: { listingId: string; code: string }[];
  elsewhere?: true;
};
// EntryView: kind "in", body "photo" gains photo?: PhotoOnLine (absent: the sentence of ZL-2); kind "out" gains card?: { listingId?: string; code?: string }, only for who keeps the unit
// ConversationView gains myUnits: (KeptUnit & { notSendable?: "not-active" | "not-ready" })[], the units of this owner the reader keeps.
// After ZL-3 the units beside a conversation are more than that: an assignee, a team lead and an admin see units they do not keep.
```

- **The `requestId` comes first,** for a send and for «Gửi lại», after a lock on it (ZL-2's round, 4): a message of this person with it is there → that message is the answer, whatever has changed since. The browser repeats a press whose answer was lost, and takes any reason to mean «not stored» (`use-inbox.ts`); a reason here would send the card twice.
- **Send,** in one transaction: the mark, `unit_card_refusal`, `readAsShown`, `unitCard`, digest compared, `withCard`, length, `unit_card_refusal` again with that mark, `placeTask` as it is, then the card's row, unless the message has one (two equal presses at once: the second gets the first one's message from `placeTask`). A card's row that cannot be written takes the message back with it. The routes pass `PUBLIC_UNIT_WORDS`; messaging does not read `company-config`.
- **«Gửi lại»** goes through ZL-5's `again`: a line with a card is built again and must give the same text and no reason, else 409 `{ why: "card-moved" }`; the text sent is the stored one.
- **«Keeps this unit of this owner»** in the table means the role `ListAgent` too, asked in the same transaction, at every door and for `myUnits`: without the role `myUnits` is empty, whoever the unit is named after.
- **`myUnits`** comes from `readKeptUnits`, which gains the fields `notSendableWhy` asks for. An open conversation is read every 3 seconds, so `readAsShown` is for the card's door and the send alone.
- **Picture:** `cache-control: private, no-store`, `x-content-type-options: nosniff`, `content-security-policy: sandbox`, the type by its first bytes. `gone` writes `picture_gone_at`, once. The stream starts after the transaction has ended: no connection is held while Zalo answers.
- **Add:** the listing row is locked first, then the unit is asked for again, then `addPhoto(…, "Private", …, { key, record })`. `photo-again` for this line is success. No contact, a text line, a line without a key, another owner's unit → 404 or 409 `not-kept`, 0 rows, 0 bytes.
- **What the erase box lists:** `readPhotosOfSource` over the keys of the conversations the erase takes: those of the contact, and those without a contact whose `saved_contact` it is. A photo in a removed unit is not in it, so the box never says it stays (owner 25/12, «Xoá luôn»); like a photo already taken down, it goes without a line of its own.
- **Erase:** the route calls `photoHandlers().purgeDue(req)` after an erase that went through; a failure of it changes nothing in the answer.

- [ ] **Step 1: Failing tests,** `the-can-anh-cua.db.test.ts` and beside the files: every line of the table × D, E, T, company admin, F assigned, F not assigned, a buyer agent, a list agent of another company, against a table written by hand; the text of the message equals the text the inventory gives; the browser sends card text, two cards, a tab name → 400; E3's five events between opening the card and the press; digest right and price changed before the mark is compared → refused by the database; stored, the answer lost, then each of the five events, then the same `requestId` → the stored message, one task, one card, and the same for `again`; two equal presses at once → one; the first held open before its commit, the price changed, the same `requestId` again → the second waits and gives the stored message; each new door with the tab of another person, and of another company → 409 `another-owner`, 0 rows, 0 bytes, 0 calls to the picture host; D keeps a unit of A and is also the assignee of the conversation → `myUnits` holds D's own two and no other; the card's row failing → 0 messages, 0 tasks; `again` with the unit as it was, changed, no longer sendable; each `PictureRead` → its status, and 0 addresses in any answer; T, F assigned and the company admin add or attach → refused, 0 rows; hand-over during the add → `not-kept`; **the role taken away while unit 1 is still in D's name,** through the real change of role, with the conversation open: D now a buyer's agent → the conversation, the small and the large photo, the add, the card's door and the send are all refused, 0 bytes, 0 rows, 0 tasks, also for a photo D looked at a minute before; D now a team lead → reads by that role, `myUnits` empty, card's door, send with a card and add refused, 0 rows; the role given back → all of it works again (the positive control); pinned «read without the role» and «unit kept without the role»; the 20 of the Private tab; marks for D and for E, where neither the code nor the id of unit 1 stands in any answer to E; a removed photo loses its mark, an undone removal gets it back; the erase answers, then 0 bytes; a store that throws → 200, 0 readable.
- [ ] **Step 2:** → FAIL. **Step 3: Implement. Step 4:** → PASS, `bang-quyen-api.db.test.ts` with four more doors × 4. **Step 5: Commit** `feat(messaging): open the doors for the card and the photos`

### Task 10: The card on screen

Serves E2, E3, E9. Skills `reui`, then `inventory-ui`; words through `design:ux-copy`. Depends on 9. `independent: false`

**Files:** Create `src/modules/messaging/ui/inbox/unit-card.tsx` with a test · Modify `ui/inbox/{write-box,drafts,entry,conversation-pane}.tsx`, `copy.ts`, `inbox-api.ts`, `use-inbox.ts` and their tests

**Interfaces — Produces:** `WriteBox` gains `cards?: { units: ConversationView["myUnits"]; read(listingId): Promise<CardAnswer> }`; absent (Today of ZL-5, a reader who keeps no unit here) → no «Kèm căn». `useDraft` keeps `{ text, card? }` per conversation; the note pane never sees the card.

- [ ] **Step 1: Failing tests:** the nine `ST-inbox-card-*` states, each with its sentence; the menu holds `myUnits` and nothing else; `myUnits` empty → no «Kèm căn»; a unit that cannot go is a line with a lock, not a button; the card shows the text the door gave, character for character, and «Mã căn không gửi đi»; «Bỏ thẻ» → a send without a card; a card with no words goes; pressing twice → one call; the answer lost, then the same words with another card → another `requestId`, with the same card → the same one and no new read of the card; 403 and then no network → no card and no conversation, the words still there to copy; the note pane has no button and stores no card; words + card over 2,000 → the sentence, no call; 409 with a new card → the new card, the words stay, no second call by itself (Review Focus 4); the four reasons → card gone, words stay; «Gửi lại» refused → the sentence under that line, box and chosen card untouched; to another conversation and back → still there; keyboard only, focus back on «Kèm căn» after the menu and after «Bỏ thẻ».
- [ ] **Step 2:** `npx vitest run src/modules/messaging/ui --coverage.enabled=false` → FAIL. **Step 3: Implement. Step 4:** → PASS, older tests unchanged. **Step 5: Commit** `feat(messaging): attach the card of a unit to a message`

### Task 11: The photos on screen

Serves E4, E5, E7, E9. Skills as Task 10. Depends on 10. `independent: false`

**Files:** Create `src/modules/messaging/photo-groups.ts`, `ui/inbox/{photo-group,photo-large}.tsx`, `ui/inbox/{use-picture,use-add-photos}.ts` with tests · Modify `ui/inbox/{conversation-pane,entry}.tsx`, `copy.ts`, `inbox-api.ts`

**Interfaces — Produces**

```ts
groupPhotos(entries: readonly EntryView[]): (EntryView | { kind: "photos"; lines: PhotoLine[] })[]
usePicture(entryId, size): { state: "waiting" | "shown" | "gone" | "failed" | "bad" | "too-large"; url?: string; retry(): void }
useAddPhotos(): { add(lines, unit): Promise<void>; progress?: { done: number; of: number }; problems: Map<string, PhotoProblem>; retry(): void }
```

- [ ] **Step 1: Failing tests, pure:** 4:59 → one group, 5:00 → two; a note, an answer, an assignment between → two; old photos without `photo` never join; the marks table of E5 (none, unit 1, unit 2, both, elsewhere × some, all) → its lines, and whether the group has a button.
- [ ] **Step 2: Failing tests, screen:** the seventeen `ST-inbox-photo*` states with their sentences; `myUnits` of one → its code on the button and no menu, of several → a menu of them, empty → no button; adding goes one photo after another, «Đang thêm 2/3…», and one that fails does not stop the rest; «Thử lại» sends only what is not in; a full tab → the sentence and no further call; more than 20 MB counted by the browser → too large; a cut picture → «không đọc được»; a caption with HTML → plain text; 12 photos → 9 cells, the last «+3»; pictures load when scrolled to; blob addresses are given back; the large picture: arrows, Esc, focus back on the same photo, «Ảnh 1/3 chủ nhà gửi lúc 08:10»; who only reads → no button and no dimmed button; leaving during an add → what is done stays, the marks are right on return; 403 on a picture or an add, then no network → nothing of the conversation comes back, 0 further calls; another company chosen, and another person signed in in a second tab, at photo 2 of 3 → 0 photos more, and the new screen is not reloaded by the old one; the answer to an add lost and the photo marked → «Thử lại» leaves it out; a record opened before shows the photo after the add; no `fetch` in `ui/inbox` outside `inbox-api.ts`; the result is announced.
- [ ] **Step 3:** → FAIL. **Step 4: Implement;** `redraw` of row 15 for the two copies, through the `ui` door of `listings`. **Step 5:** → PASS. **Step 6: Commit** `feat(messaging): show the photos an owner sent and put them in a unit`

### Task 12: The erase box in the contact book

Serves E8, E9. Depends on 5b, 9. `independent: true`

**Files:** Modify `src/modules/contacts/ui/contacts-grid.tsx` (a slot passed through), `src/app/(app)/contacts/*`, `src/modules/messaging/ui/index.ts` (`readSentPhotos`) and tests

- [ ] **Step 1: Failing tests:** the page hands `readSentPhotos` to the box, `contacts` imports nothing of `messaging` (`tools/boundaries.py`); two contacts of one request → each box its own list; a «Gửi được» photo in a unit in use and one in a removed unit → «1 ảnh Gửi được: giữ lại, vì căn đang dùng.», one thumbnail, one code; only the one in a removed unit → the box as today; 401, 403, offline, 500 and a tab of another person → «Chưa đọc được…» with nothing of the list before, 0 erases. **Step 2:** → FAIL. **Step 3: Implement. Step 4:** → PASS. **Step 5: Commit** `feat(contacts): show an owner's photos before their data is erased`

### Task 13: Whole-path tests and the grading command

Serves E1 to E9, E9U. Depends on 10, 11, 12. `independent: false`

**Files:** Create `tests/e2e-db/the-can-anh-{the,gui,doi-can,xem,them,khach,loi,xoa}.spec.ts`, `tests/e2e-db/the-can-anh-san.ts`, `tests/e2e/the-can-anh.spec.ts`, `tests/support/pictures-from-fake-zalo.mjs`, `_acceptance/the-can-va-anh-chu-gui/rang/{chay.sh,pha.mjs,playwright.config.ts}` · Modify `chung-minh-man.md`, `tests/zalo-khong-gui.test.ts`

- [ ] **Step 1:** One spec for each criterion AC-1 to AC-8, in the order above, with the fake Zalo, the real service, Postgres and the browser, covering its eval as `evals.yaml` words it. The preload answers for `*.zdn.vn` and counts calls to every other host.
- [ ] **Step 2:** `tests/e2e/the-can-anh.spec.ts`: the 29 states at 360, 414, 1024, 1440, light and dark; the number of states checked equals the rows of the design's table; axe 0, no sideways scroll, keyboard only, 0 dimmed buttons. The new parts join the axe test.
- [ ] **Step 2b:** The case of the role taken away (Task 9) runs whole in `chay.sh E4` too, through the browser: the open conversation stops showing photos at its next read, and the two buttons are gone.
- [ ] **Step 3:** `pha.mjs` applies every break under «Chiều đỏ» of `evals.yaml` to a copy of the tree, and two of its own (the role left out of `unit_card_refusal`, the role left out of the read of a photo), and asks for its pinned message; one that stays green fails the command.
- [ ] **Step 4:** `chay.sh E1` … `E9`, `anh`, each file whole, own `DB_LANE=zl7` and port; it stops when a `the-can-anh*` file is in no list or when a command narrows a file. Independent specs run as separate processes, at most two at a time.
- [ ] **Step 5:** With a machine turn: each case → exit 0. **Step 6: Commit** `test(messaging): prove the card and the photos from press to phone`

### Task 13b: Compare with `main`, then push

Serves the contract's Notes. Depends on 13. **Starts when ZL-3 and ZL-5 are both in `main`.** `independent: false`

**Files:** Commit `db/migrations/081_hop_thu_the_can_va_anh_chu_gui.sql` · Modify what the comparison finds

- [ ] **Step 1:** Merge `origin/main` into `claude/zl-7-phan-hai`. For every row of «Functions of other rows», the constraint and the TypeScript names too: the last body in `main` against the body part two started from. The same → one line that says so in `decisions.jsonl`. Different → the draft of 081 is written again from the body in `main`, and the tests of Task 8 run again.
- [ ] **Step 2:** With a machine turn, on a database built from 001 to 081: the tests of Task 8, `tests/ham-thay-khong-mat-dong.test.ts`, the isolation suite, and ZL-3's cases for a conversation saved as a contact, a message older than 30 days and a message that has to stay. → PASS.
- [ ] **Step 3: Commit** 081, `feat(db): keep unit cards and photo addresses in the inbox`. Bring the branch of 434 forward to this branch and push. No force push.

### Task 14: The real Zalo, and the finish

Serves E10. Depends on 13. `independent: false`

**Files:** Create `rang/{thu-that,doc-thu-that}.mjs`, `tests/the-can-anh-thu-that.test.ts` · Modify `docs/van-hanh/zalo.md`

- [ ] **Step 1:** On ZL-2's pattern: `thu-that.mjs` leads the owner through the steps of E10 in one sitting, about ten minutes; the look a day later comes from the five photos of 25/12 (the owner, 26/12, d-20261226T010840Z-79); `doc-thu-that.mjs` checks the log; its breaks are cases of its test. The trial runs against the product on this machine, as ZL-2's does; the branch does not go to staging before the merge (G-1912-668).
- [ ] **Step 1b: The photo above 5 MB, on staging after the merge.** Only the host cuts an answer above 4.5 MB, so this machine cannot prove it. The owner chose on 25/12 to try it right after the merge (AC-10 and E10 say so since that day): the steps `large-photo-shown` and `large-photo-added` are written into the log then, with staging as `env`. Until that check the evidence card says «ảnh trên 5 MB trên bản thử: chưa đo».
- [ ] **Step 2:** The runbook: product first, then service; what a photo from an old service looks like; where to read that Zalo no longer has a photo. `make log`, wiki pages, `/verify`; one fresh reviewer reads the whole branch with Review Focus in hand.
- [ ] **Step 3:** With machine turns: `make test`, `make check`, `make e2e`; contract to `implemented`, `make check` again. **Step 4: Commit** `docs(ops): add the card and the photos to the runbook of the Zalo service`
- [ ] **Step 5:** The evidence card says in plain words: a photo a person already made shareable stays after an erase, and goes when its unit is removed (a line of its own: the coordinator widened «Xoá luôn» to this, the owner has not spoken of this case); other photos of a removed unit keep their bytes with no end, as before this row (Known limits); and, as Known limits and a line of its own: «Ảnh đã xoá hẳn còn nằm trong kho, không ai xem được, tới khi Trưởng nhóm ghi ảnh hay xoá dữ liệu một liên hệ, hoặc có người chạy lệnh dọn; không có hạn chắc chắn.», with the recommendation of a purge by schedule in a later operations row, instead of a wider right; hand-uploaded photos are not found by it; what the trial showed about how long Zalo keeps a photo; and that a photo above 5 MB has not been tried on the real host yet.

## How it is carried out

One implementer in this session, task by task; Tasks 8, 9 and 11 lean on one another's exact answers. A fresh reviewer reads part one before it waits, and the whole branch before grading.

## Where each criterion is built

AC-1: 2, 9 · AC-2: 2, 9, 10 · AC-3: 2, 8, 8b, 9, 10 · AC-4: 3, 7, 8, 9, 11 · AC-5: 1, 8, 9, 11 · AC-6: 1, 9 · AC-7: 1, 3, 7, 9, 11 · AC-8: 1, 4, 5b, 7, 8, 9, 12 · AC-9: 4, 5b, 6, 10, 11, 12 · AC-10: 5, 14 (the photo above 5 MB: Step 1b) · whole path: 13, 13b
