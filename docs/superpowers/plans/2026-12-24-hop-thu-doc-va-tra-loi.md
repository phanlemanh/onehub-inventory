# ZL-2 The Zalo Inbox — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A listing agent opens the inbox, reads what the owners of the units they keep wrote to the brokerage's Zalo, and answers by pressing «Gửi» themselves.

**Architecture:** The service of row ZL-1 still only calls out. It now brings messages in and does tasks a person placed, each at most once, through offer, claim and grant. The product keeps conversations, entries and tasks in three company tables (migration 072); who sees a conversation follows from who keeps a unit of that owner. The screen is one page with three regions.

**Tech Stack:** TypeScript on Node 24, Next.js 16 route handlers, React 19, Postgres with forced RLS, zod, `zca-js` 2.4.0 (service only), Base UI and ReUI, Vitest, Playwright.

**Spec:** `_acceptance/hop-thu-doc-va-tra-loi/design.md` · protocol `giao-thuc-dich-vu.md` (3.2) · `contract.md` · `evals.yaml`, same folder. The executor reads all four.

## Global Constraints

- Migration is `072_hop_thu_zalo.sql`; ZL-4 has 073. The decision page is `0101` (ZL-4 has 0102).
- **SP-1:** the three tables have `company_id`, forced RLS, and go through `withCompany`. **SP-3:** a task that sends has a person; no list, no group, no schedule, no automatic answer. **SP-4:** a note never leaves the company. `PRODUCT-INVARIANTS.md`, `governance/` and `.github/workflows/` are not touched here.
- Only `services/zalo/src/zalo-adapter.ts` imports `zca-js`. Only `services/zalo/src/task-table.ts` calls the adapter's `sendText`.
- Limits, one place (`service-protocol.ts`): sent text 2 000 characters; received text cut at 10 000; 20 messages and 200 KB for one call of messages; grant 20 s from the first grant; one Zalo call 20 s; a task nobody claimed ends after 60 s, a granted one without result after 60 s; 1 s between two tasks of a channel; numbers of a lookup readable 15 minutes after it ends, name, picture and greeting 2 minutes; unrecognised messages 30 days; 100 lookups a day for a company, day of Asia/Ho_Chi_Minh.
- Times cross between the machines as ages. Order in a conversation, «Chờ trả lời» and reopening follow the order of arrival in the product; the time on screen is when the owner wrote.
- No text, name, number or Zalo user id in a log, a URL or browser storage. The inbox never asks for or keeps a Zalo name or picture.
- Labels from `ontology/labels.yaml`; sentences word for word from the state table of the design. A blocked action is a line of text with a lock in the button's place, never a dimmed button; «Gửi» is off only while a send is being stored.
- The product goes live before the service (protocol, part 6): every new field is optional, both functions accept the old call. Every answer carries `accepts: "tasks-1"`, also to a request without new fields: that is how a new service learns it may use them, and the old one ignores it.
- Test data is `[Tên]`, `0900 000 0xx`. Tests move stored times back in the database; no test waits out 60 seconds, 15 minutes or 30 days. Each criterion has its own spec file, so the parts of a run go side by side.
- Not in this plan: writing first to an owner who never wrote, asking to be friends, team lead views, pictures, the next step on each row.

## Review Focus

1. Zalo reports two devices' worth of the same message with the same id seconds apart, once live and once from the catch-up: one entry, and the conversation does not jump to the top twice. (Task 5)
2. An owner is erased while a message of theirs is being stored: the message must not come back with the conversation. (Task 5)
3. The agent keeps the tab open overnight and the session ends: the next question answers 401, the draft stays on screen and the page says to sign in, rather than going blank. (Task 10)
4. An agent presses «Gửi», then opens another conversation before the answer comes: the result lands in the first conversation, and its text is not put into the second one's box. (Task 10)
5. An owner has three numbers: «Tìm trên Zalo» on the first finds nobody; the second can be tried without retyping, and each press costs one lookup. (Tasks 6, 10)

## Decisions made while planning

- **A number that belongs to two contacts** links by itself to neither. When a person presses «Tìm trên Zalo» on one of them, that press is the choice, and it links to that contact; otherwise such an owner could never be reached.
- **Contacts who never owned a unit** are not recognised: the question «whose number is this» answers only for a contact who is or was an owner. Their messages follow the 30 days of any unrecognised person, and the service needs no third question.
- **People send through a database function, not by inserting rows.** The API role can insert notes only. So no code of the product can write a sent message without its task, its person and its permission check.
- **Search runs in the browser** over the conversations and owners the person may see anyway: no name ever travels in an address.

## Order

| Phase               | Tasks       | May start                                          |
| ------------------- | ----------- | -------------------------------------------------- |
| A — shared protocol | 1           | once this plan is approved                         |
| B — service         | 2, 3        | after 1                                            |
| C — data and doors  | 4, 5, 6     | after 1                                            |
| D — screen          | 7, 8, 9, 10 | 7 any time; 8 after 4; 9 after 6; 10 after 7, 8, 9 |
| E — proof           | 11, 12, 13  | after 3 and 10                                     |

**Hand-over to ZL-4:** when Tasks 1, 2, 3, 5 and 6 are green on this machine, tell the coordinator the commit; ZL-4 starts from it without waiting for the screen.

The entry in the menu (Task 10, last step) waits for DT-11 (pull request 403), which owns `nav.ts` first.

## Files

| File                                                         | Holds                                                                       |
| ------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `src/modules/messaging/service-protocol.ts`                  | Types and limits both sides share (protocol, part 3)                        |
| `services/zalo/src/{adapter,zalo-adapter,zca-js.d}.ts`       | Read text, send, look up, read one profile, ask for recent messages         |
| `services/zalo/src/{message-queue,task-table}.ts`            | Messages not yet stored; the one task in hand, and the only call that sends |
| `db/migrations/072_hop_thu_zalo.sql`                         | Three tables, policies, functions, the trigger on contacts                  |
| `src/modules/messaging/{conversation,conversation-store}.ts` | Pure rules of a conversation; its reads and writes                          |
| `src/modules/messaging/{tasks,inbox-http}.ts`                | `placeTask`, `readTask` and the rest ZL-4 uses; the doors of a person       |
| `src/modules/listings/kept-units.ts`                         | The units one agent keeps, with their owners                                |
| `src/modules/messaging/ui/inbox/*`                           | List, conversation, writing box, units, copy, drafts                        |
| `src/app/(app)/inbox/[[...contact]]/page.tsx`                | The page; its address holds the contact's id or nothing                     |
| `design/patterns/hop-thu.md`, `design/screens/inbox.yaml`    | The new kind of screen and its row in the register                          |

---

### Task 1: The protocol both sides share

Serves E1, E4, E5. `independent: false`

**Files:** Modify `src/modules/messaging/service-protocol.ts`, `services/zalo/src/product-client.ts` · Test `services/zalo/test/product-client.test.ts`

**Interfaces — Produces:** the types of protocol 3.2, part 3, word for word (`TaskKind`, `TaskWork`, `TaskResult`, `InboundMessage`, and the optional fields of `ServiceRequest` and `ServiceAnswer`), plus

```ts
export const LIMITS = {
  sendChars: 2_000,
  receiveChars: 10_000,
  messagesPerCall: 20,
  messageCallBytes: 200 * 1024,
  grantMs: 20_000,
  zaloCallMs: 20_000,
  taskMs: 60_000,
  taskGapMs: 1_000,
  busyMs: 60_000,
  lookupsPerDay: 100,
} as const;
```

- [ ] **Step 1: Failing tests** in `product-client.test.ts`: an answer without any new field is accepted (old product); `accepts: "tasks-1"` with one offer of each kind is accepted; an offer with an unknown `kind`, a grant without `forMs`, or `settled` that is not a list of texts rejects the answer.
- [ ] **Step 2:** `npx vitest run services/zalo/test/product-client.test.ts --coverage.enabled=false` → FAIL.
- [ ] **Step 3: Implement** the types and extend `isAnswer`.
- [ ] **Step 4:** Same command → PASS; `npx tsc --noEmit` → no error.
- [ ] **Step 5: Commit** `feat(zalo): add tasks and messages to the service protocol`

### Task 2: What the adapter may do with Zalo

Serves E1, E2, E4, E9. Depends on 1. `independent: true` (against 4 to 8)

**Files:** Modify `services/zalo/src/{adapter,zalo-adapter,zca-js.d}.ts`, `services/zalo/test/{surface,fake-adapter}.ts`, `tests/support/fake-zalo-server.ts`, `tests/zalo-khong-gui.test.ts`, `services/zalo/README.md` · Test `services/zalo/test/zalo-adapter.test.ts`

**Interfaces — Produces:**

```ts
export type Incoming = { ref: string; from: string; at: Date; body: InboundMessage["body"] };
export type Relation = "friend" | "asked" | "asked-us" | "none" | "unknown";
export interface Connection {
  /** The Zalo user id of the account that is connected. Leaves the service only as a hash. */
  readonly ownId: string;
  onMessage(callback: (message: Incoming) => void): void;
  /** Asks Zalo for recent messages; they come through onMessage. */
  catchUp(): void;
  sendText(to: string, text: string): Promise<{ ref: string }>;
  findUser(
    phone: string,
    card: boolean,
  ): Promise<
    | { found: false }
    | { found: true; user: string; relation: Relation; name?: string; avatarUrl?: string }
  >;
  readProfile(user: string): Promise<{ phone?: string }>;
  // onUnreadable, onClose, close: as in ZL-1
}
/** Zalo answered, and the answer is no. Anything else thrown means nobody knows. */
export class ZaloRefused extends Error {
  readonly code: number;
}
```

- [ ] **Step 1: Failing tests** (library mocked, as in ZL-1): a person's text arrives with `ref`, `from`, `at` and the same bytes; a picture, a file, a voice note and a sticker arrive as their kind with no address or caption; a group message and a message of the account itself never reach the callback, live or caught up; one broken message between two good ones calls `onUnreadable` and both good ones arrive; NUL is removed, 12 000 characters become 10 000 with `cut: true`; `sendText` passes `ThreadType.User` and one id; an error with a numeric code is `ZaloRefused` with that code; status 500, an unreadable answer, a send that returns no message id are not `ZaloRefused`; `findUser` with code 216 or an empty answer is `{ found: false }`; `card: false` never returns a name or picture and asks no friendship status (`relation: "unknown"`); a picture not on `https` of Zalo's picture hosts is left out; `readProfile` gives a phone only when it reads as ten digits starting with 0 after `84` is replaced.
- [ ] **Step 2: The rule.** Change `tests/zalo-khong-gui.test.ts` from «nothing sends» to «only the task table sends»: `sendMessage` appears once, in the adapter's `sendText`; `.sendText(` appears once outside tests, in `services/zalo/src/task-table.ts`; add `findUser`, `getUserInfo`, `getFriendRequestStatus`, `getOwnId`, `requestOldMessages` to the closed list. The picture hosts of Zalo are one constant of the adapter: exactly those strings are allowed there and in its test, nowhere else. Planted breaks go red with file and line: a picture host in another file, a second caller of `sendText`, a direct `sendMessage` in another function, `ThreadType.Group` given to a send, `sendFriendRequest`.
- [ ] **Step 3:** `npx vitest run services/zalo/test/zalo-adapter.test.ts tests/zalo-khong-gui.test.ts --coverage.enabled=false` → FAIL.
- [ ] **Step 4: Implement**; teach the fake Zalo to hold messages while the service is away, record every send, lookup and profile read, and answer each with: accept, refuse with a code, 500, unreadable, silence.
- [ ] **Step 5:** Same command → PASS; `node services/zalo/test/surface.ts` with the library installed → every line `ok`.
- [ ] **Step 6: Commit** `feat(zalo): read, send and look up through the one adapter`

### Task 3: The service carries messages in and does tasks once

Serves E1, E4, E5, E8, E9. Depends on 2. `independent: true` (against 4 to 8)

**Files:** Create `services/zalo/src/{message-queue,task-table}.ts` · Modify `services/zalo/src/{service-loop,channel-runner,log}.ts` · Test beside each in `services/zalo/test/`

**Interfaces — Produces:**

```ts
export class MessageQueue {
  add(message: InboundMessage): void; // a ref already held is ignored
  next(): InboundMessage[]; // at most LIMITS.messagesPerCall and messageCallBytes
  received(refs: string[]): void;
}
export class TaskTable {
  constructor(deps: {
    now(): number;
    connection(channelId: string): { account: string; at: Connection } | null;
  });
  offered(offers: TaskWork[]): void;
  claims(): string[]; // at most one per channel, none while one is in hand
  granted(grants: { taskId: string; forMs: number }[], claimedAt: number): void;
  results(): TaskResult[];
  /** Drops the task whether it was in hand, only claimed, or already reported. */
  settled(taskIds: string[]): void;
}
/** base64url of sha256 of `${companyId}:${ownId}`. */
export function accountOf(companyId: string, ownId: string): string;
```

- [ ] **Step 1: Failing tests.** `task-table.test.ts`: two offers for one channel give one claim, the next only after `settled` and 1 s; a grant heard 21 s after the claim was sent calls nothing and results in `not-done`/`offline`; the same grant twice calls once; a claim answered by `settled` and no grant calls nothing and frees the channel for the next; `account` other than the connected one gives `wrong-account` and no call; `ZaloRefused` gives `not-done`/`refused` with the code; any other error, and no answer in 20 s, give `unclear`; a kind outside the table is never claimed. `message-queue.test.ts`: messages stay until `received`; 45 messages leave in calls of 20, 20, 5. `service-loop.test.ts`: against an old product (no `accepts`) no new field is sent; `accounts` go out with the first report after opening, before any message; messages go in a call of their own; a message triggers a call at once; `busy` makes the next question come after 1 s; every reconnection calls `catchUp` once; a new process has a new `run` and claims nothing it did not see offered.
- [ ] **Step 2:** `npx vitest run services/zalo --coverage.enabled=false` → FAIL.
- [ ] **Step 3: Implement.** `granted` measures from the time the claim was sent, on the loop's clock that never runs backwards. The table of kinds is one object `{ "send-text", "find-user", "read-profile" }`; ZL-4 adds its line there. `log` gains the events `task-claimed`, `task-ended`, `message-stored`, `caught-up`, with channel id and code only.
- [ ] **Step 4:** Same command → PASS, the tests of ZL-1 unchanged.
- [ ] **Step 5: Commit** `feat(zalo): do each task at most once and bring messages in`

### Task 4: The model and its words

Serves E10. Depends on 1. `independent: true` (against 2, 3)

**Files:** Create `ontology/entities/{Conversation,ConversationEntry,MessagingTask}.yaml`, `wiki/entities/conversation.md`, `wiki/decisions/0101-hop-thu-zalo.md`, `design/screens/inbox.yaml` (`status: planned`), `design/patterns/hop-thu.md` · Modify `ontology/{actions,labels,relations}.yaml`, `architecture/modules.yaml` (`messaging` owns the three, depends on `identity`, `contacts`, `listings`), `design/structure.yaml` (through `structure-record.mjs`, with the owner's words «Duyệt trang mới», 2026-12-24). Use `/ontology-add`.

**Interfaces — Produces:** actions, all `{ ListAgent: own }`: `viewConversations`, `sendMessage`, `addInternalNote`, `changeConversationStatus`, `findOwnerOnZalo`. Labels: `Conversation` «Cuộc trò chuyện», `ConversationEntry` «Tin trong cuộc trò chuyện», `Inbox` «Hộp thư», `InternalNote` «Ghi chú nội bộ».

- [ ] **Step 1:** Write them. The decision page follows 0093 and states what the role of the service may touch, the two narrow questions, and the four decisions above. It also records the sentence SP-3 gains («Mỗi lần bấm gửi một tin hay một lời mời kết bạn tới đúng một người; sản phẩm không gửi hàng loạt.») and its wider signal, approved 2026-12-24 at Hỏi-6, and says that it replaces the two points 0096 left open: bulk sending and the signal. The measure of the current rule is the record `loi-luat-mot-lan-mot-nguoi`.
- [ ] **Step 2:** `make gen && make ontology && make boundaries && make coverage-matrix` → green; `/design-assembly:brief inbox` → every slot settled, or its question queued with a recommendation.
- [ ] **Step 3: Commit** `feat(messaging): name conversations, entries and tasks`

### Task 5: Tables, functions and the service's door

Serves E1 to E9. Depends on 1, 4. `independent: false`

**Files:** Create `db/migrations/072_hop_thu_zalo.sql`, `tests/db/hop-thu.db.test.ts`, `tests/db/hop-thu-viec.db.test.ts` · Modify `src/modules/messaging/{service-request,service-http}.ts`, `db/tests/cach-ly.sql`, `db/scripts/cach-ly.sh` (only the lists `CA_SQL`, `pha_thu_tep` and `pha_thu_ghim`: another lane is changing the rest of the file), `tests/db/bang-quyen.db.test.ts` (reviewed functions and their count), `ontology/actions.yaml` (`doors`) · Test `src/modules/messaging/{service-request,service-http}.test.ts`. Use `/new-migration`.

**Interfaces — Produces, tables:**

- `messaging_channels` gains `account`, `account_generation`, `account_since`, `can`, `out_since`, `gap_from`, `gap_to`, `erased_at`, `held_until`, `asked_at`. The account counts as confirmed when `account_generation` equals `generation`; until then sending is `offline`. The first report of a connection confirms it: the same hash keeps `account_since`, another one sets it to `connected_at`.
- `conversations(id, company_id, channel_id, account, zalo_user, contact_id null, status 'open'|'done', last_in_seq, last_delivered_seq, last_entry_at, phone_changed_at null)`, unique `(channel_id, account, zalo_user)`.
- `conversation_entries(id, seq identity, company_id, conversation_id, kind 'in'|'out'|'note', author_user_id, author_name, body 'text'|'photo'|'file'|'voice'|'sticker'|'other'|'unreadable', text, cut, message_ref, wrote_at, arrived_at, delivery 'sending'|'delivered'|'not-sent'|'unclear', why, request_id)`. Checks: an author exactly for `out` and `note`; `delivery` exactly for `out`; text of `out` and `note` 1 to 2 000 characters. Unique `(conversation_id, message_ref)`, `(company_id, request_id)`, `(company_id, id, kind)`. Every key between the four tables carries `company_id`.
- `messaging_tasks(id, company_id, channel_id, account, kind, requested_by, request_id, contact_id, phone, zalo_user, card, greeting, entry_id, entry_kind, state 'waiting'|'granted'|'done'|'not-done'|'unclear', why, code, run, placed_at, granted_at, ended_at, found, found_name, found_avatar, relation, now_state)`. `entry_kind` is a stored generated `'out'`, and `(company_id, entry_id, entry_kind)` references `conversation_entries (company_id, id, kind)`: a task cannot point at a note, nor at an entry of another company (a case of the isolation suite). A person is required unless `kind = 'read-profile'`. One granted task for a channel (partial unique index).

**Policies.** Restrictive on all three, asking the permission once for a statement: a conversation is visible when its contact is in `app.my_owner_contacts()`, the set of contacts who own a unit the person keeps, read under the caller's own rights. API role: select on conversations and entries, update of `status` on conversations, insert of `note` entries in the person's own name; on tasks select of `id, company_id, kind, contact_id, requested_by, state, why, ended_at` of one's own rows, nothing else.

**Functions** (all `security definer`, pinned `search_path`; the first seven owned by `quy_hang_messaging`, the last three by `quy_hang_identity`):

| Function                                                      | Called by                             | Does                                                                                                                                                                                                                       |
| ------------------------------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app.messaging_service_report(text, jsonb)`                   | service                               | ZL-1, and accounts, messages, results                                                                                                                                                                                      |
| `app.messaging_service_work(text, jsonb)`                     | service                               | ZL-1, and offers, grants, `busy`; `p_holds` as a list is the old call                                                                                                                                                      |
| `app.messaging_place_task(p jsonb)`                           | person                                | Checks person, permission, connection, account and the day's room under the channel's lock; writes entry and task together. Returns `{ taskId, entryId }` or `{ why }`, `why` a `PlaceRefusal`, and then no row is written |
| `app.messaging_read_task(uuid)`                               | person                                | Everything for the one who asked, until its limit; `state, why, ended_at, now` for one who may see that contact's number; nothing for others                                                                               |
| `app.messaging_state()`                                       | person                                | State, since, gap, whether something is held, whether the day has room for each kind. Runs the tidying, notes that someone is looking (at most every 10 s)                                                                 |
| `app.messaging_link_found(uuid, uuid)`                        | person                                | Links a finished lookup of their own, within 15 minutes, to a contact holding that very number                                                                                                                             |
| `app.messaging_follow_contact()`                              | trigger on `contacts`                 | Merge: conversations move. Erase: conversations, entries and tasks go, `erased_at` is set. A number removed: `phone_changed_at` is set                                                                                     |
| `app.messaging_contact_for_phone(company, phone)`             | the two service functions             | The one contact who is or was an owner, or null                                                                                                                                                                            |
| `app.messaging_still_allowed(company, user, contact, action)` | the service's `work` and `place_task` | Yes or no: member not locked, holds the action, and, where a contact is given, keeps a unit of that owner                                                                                                                  |
| `app.company_admin_names()`                                   | person                                | Names of the company admins, nothing else                                                                                                                                                                                  |

`quy_hang_messaging` gets no new table beyond the three. It gets execute on `app.current_company_id`, `identity.session_user_id`, `app.contact_phones`, `app.messaging_contact_for_phone`, `app.messaging_still_allowed` and `app.company_admin_names`; `app.contact_phones` answers only inside a person's session, so the service's two functions, which refuse one, learn nothing from it. Permission is asked in `messaging_still_allowed`, never through `app.allowed`, which runs under its caller. Decision 0101 lists the same grants, and the test compares them with the catalog.

Rules of the functions:

- **Locks:** always the channel's row first, then conversation, then task. The three tables have no foreign key to `contacts` or `company_members` (as 064 does for people), so nothing that holds a channel waits for a contact, and whose number it is is asked after the lock. The trigger takes the channel only on a merge, an erase or a removed number, and only where the company has one. It takes that row before it deletes, so a message being stored for an erased person is either deleted with the rest or refused by `erased_at`.
- **A message** is dropped when its ref is known, when it was written before `account_since`, or when its sender has no conversation and it was written before `erased_at`. Each message is stored on its own: a bad one becomes an entry `unreadable` when its sender is known, and is always `received`.
- **A new sender** makes a conversation without contact and one `read-profile` task; a number that finds one owner links it. A conversation linked to another contact is never moved by a lookup: the task ends `done` with `why = 'attached'`. A lookup that finds the same person on the same contact clears `phone_changed_at` and ends as found.
- **Gap:** `out_since` is set when the channel leaves `connected`, and when a report comes after more than 60 s of silence (to the old `service_seen_at`). The next confirmed connection ends it: 60 s or more on the same account is written to `gap_from` and `gap_to`, anything else is forgotten, and a short one never replaces a long one still within its 24 hours.
- **Reopening:** an `in` entry sets `status = 'open'`. «Xong» updates only where `last_in_seq` equals the one the person saw.
- **Placing** a `send-text` is refused where the owner has never written (`last_in_seq` null), where the number changed, and on another account; without a connection, or for a kind not in `can`, the task is written and ends at once as `not-done`/`offline`, so the text stays on screen as «Chưa đi».
- **Grants:** offered and granted only while `waiting` and under 60 s old; the grant asks `messaging_still_allowed` again (`not-allowed`); `forMs` is what is left of 20 s from the first grant; another `run` gets nothing and the task is `unclear`; the first call of a new `run` from the holder of the lease ends every granted task of an older one. **Every id in `claims` or `results` that is ended, refused by the check, past its time or unknown (erased) comes back in `settled`**, so no claim can hold a channel. Tasks of a person go before `read-profile`.
- **Day's room:** counts `waiting`, `granted`, `unclear`, `done` and `not-done`/`refused` of the kind since midnight in Vietnam.
- **Tidying** is one function that takes a company or null: `messaging_state()` tidies its own company only, the service functions all of them after they hold every channel. No request of a person writes a row of another company: it ends tasks past 60 s, empties inputs past their limit, deletes unrecognised entries past 30 days and then empty conversations without contact, and works out `held_until` again.

- [ ] **Step 1: Failing tests, tables and people** (`hop-thu.db.test.ts`): four roles and another company × three tables × four commands against a table written in the test; D sees the conversation of A, E does not, after the unit moves E sees every entry with D's name on the notes and D sees 0; owner removed from every unit: 0 readers, put back: all rows; an `out` entry inserted by the API role, one without author, a note in E's name, a note turned into `out`, a task pointing at a note under the API role and the service role: each refused; merge moves conversations, erase leaves 0 rows of A anywhere and a caught-up old message creates none; removing a number sets `phone_changed_at`, adding one does not; in a company that never connected Zalo, adding, editing, merging, removing and erasing a contact give the same answer, the same rows and the same errors with the trigger and with the trigger dropped; `quy_hang_messaging` is refused on `contacts`, `listings`, `company_members`, and its grants in the catalog equal the list in the test.
- [ ] **Step 2: Failing tests, tasks** (`hop-thu-viec.db.test.ts`), one case a row of protocol part 4, times moved in the database: same request id twice gives one task; offline, expired and disconnected end at once with `offline`; 61 s unclaimed ends `offline` or `waited` and is never offered again; second `run` gives `unclear`; grant again after 12 s has `forMs` of 8 000 or less, after 21 s none; two connections granting at once give one grant; signing in again with the same number keeps what was written during the outage, with another number drops what came before; the gap after a killed service, a drop, and an expired session scanned again, and none after 59 s or 5 s; late result of the same run is taken; a claim of a task that ended `not-allowed`, passed 60 s, or was erased comes back in `settled`, and the next task of the channel is granted; unit handed over between press and grant gives `not-allowed`; the 101st lookup is `day-full` with no row written, two people on the last one give one task, an `offline` one gives its place back, another company still has room; the two limits of 2 and 15 minutes; an entry of 29 days stays and one of 31 is gone after the next call; a report naming another company's channel, and `messaging_state()` called by a person of another company, leave its rows byte for byte; a lookup result, a stored message and a placed task against the erase and the merge of the same contact, 50 times each on two connections, never end in a deadlock and leave no row of the erased person; `Xong` against an arriving message 50 times on two connections never ends `done` with an unseen message.
- [ ] **Step 3: Failing tests, door:** a body with 21 messages, over 200 KB, or a task field from the service that the protocol does not have: 400; one broken message among good ones: 200, all refs in `received`; the old request of ZL-1 answers as before plus `accepts`, and a service that starts with it goes on to `accounts` in its next call.
- [ ] **Step 4:** `npx vitest run src/modules/messaging --coverage.enabled=false` and, side by side on this lane's database, `npx vitest run -c vitest.db.config.ts tests/db/hop-thu.db.test.ts tests/db/hop-thu-viec.db.test.ts` → FAIL.
- [ ] **Step 5: Implement.** One migration file; it may change until this branch is merged. Merge `main` first when DT-11 is in it: `db/tests/cach-ly.sql`, `ontology/actions.yaml` and `bang-quyen.db.test.ts` keep both sides. Every new case of the isolation suite has its name in `CA_SQL`, and its break file, if any, in `pha_thu_tep` with the message in `pha_thu_ghim`.
- [ ] **Step 6:** Same commands → PASS; `bash db/scripts/cach-ly.sh`, `tests/db/bang-quyen.db.test.ts`, `tests/db/zalo-cua-san*.db.test.ts`, `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts` → green.
- [ ] **Step 7: Commit** `feat(messaging): keep conversations, entries and tasks of a company`

### Task 6: The doors of a person

Serves E2 to E8, E12. Depends on 5. `independent: false`

**Files:** Create `src/modules/messaging/{conversation,conversation-store,tasks,inbox-http}.ts`, `src/modules/listings/kept-units.ts`, routes under `src/app/api/v1/messaging/` · Modify `src/modules/{messaging,listings}/server.ts`, `src/modules/messaging/index.ts` · Test beside each, `tests/db/hop-thu-api.db.test.ts`

**Interfaces — Produces:**

```ts
// conversation.ts, safe in the browser
export type NotSentReason = "refused" | "offline" | "waited" | "not-allowed" | "wrong-account";
export type EntryView =
  | {
      id: string;
      seq: number;
      kind: "in";
      body: string;
      text?: string;
      cut?: true;
      wroteAt: string;
    }
  | { id: string; seq: number; kind: "note"; text: string; author: string; at: string }
  | {
      id: string;
      seq: number;
      kind: "out";
      text: string;
      author: string;
      at: string;
      delivery: "sending" | "delivered" | "not-sent" | "unclear";
      why?: NotSentReason;
    };
export type SendBlock =
  "lost" | "expired" | "not-connected" | "number-changed" | "old-account" | "never-wrote" | null;
export type ConversationRow = {
  id: string;
  contactId: string;
  name: string;
  units: string[];
  status: "open" | "done";
  waiting: boolean;
  last: EntryView;
  lastAt: string;
};
export type ChannelState = {
  state: "connected" | "lost" | "expired" | "not-connected";
  since?: string;
  admins?: string[];
};
export type InboxView = {
  channel: ChannelState;
  gap?: { from: string; to: string };
  held: boolean;
  dayHasRoom: boolean;
  conversations: ConversationRow[];
  owners: { contactId: string; name: string; units: string[]; phones: number; found: boolean }[];
};
export type ConversationView = ConversationRow & {
  block: SendBlock;
  entries: EntryView[];
  more: boolean;
  keptUnits: KeptUnit[];
};
export function isWaiting(row: {
  status: string;
  lastInSeq: number | null;
  lastDeliveredSeq: number | null;
}): boolean;

// tasks.ts, for ZL-4 too (protocol, part 9)
export type PlaceTask =
  | { kind: "send-text"; conversationId: string; text: string; requestId: string }
  | { kind: "find-user"; phone: string; contactId?: string; card: boolean; requestId: string };
export type PlaceRefusal =
  "day-full" | "not-allowed" | "never-wrote" | "number-changed" | "old-account";
/** For the person who placed it. `result` is what protocol part 3 gives for the kind, until its limit. */
export type TaskView = OutcomeView & { result?: Extract<TaskResult, { outcome: "done" }> };
export type OutcomeView = {
  state: "going" | "done" | "not-done" | "unclear";
  why?: string;
  at?: string;
  now?: string;
};
export function placeTask(
  client: DbClient,
  task: PlaceTask,
): Promise<{ placed: true; taskId: string } | { placed: false; why: PlaceRefusal }>;
export function readTask(client: DbClient, taskId: string): Promise<TaskView | null>;
export function readOutcome(client: DbClient, taskId: string): Promise<OutcomeView | null>;
export function linkFound(
  client: DbClient,
  input: { taskId: string; contactId: string },
): Promise<"linked" | "not-found" | "attached">;
export function dayHasRoom(client: DbClient, kind: "find-user" | "ask-friend"): Promise<boolean>;
export function channelState(client: DbClient): Promise<ChannelState>;

// kept-units.ts, listings/server
export type KeptUnit = {
  listingId: string;
  unitCode: string;
  status: ListingStandardStatus;
  listPrice: number | null;
  lastConfirmedAt: string | null;
};
export function readKeptUnits(
  client: DbClient,
  contactIds?: readonly string[],
): Promise<(KeptUnit & { ownerContactIds: string[] })[]>;
```

| Door                                                   | Action                     | Body or answer                                                                                                                                                                                                                                                         |
| ------------------------------------------------------ | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET inbox`                                            | `viewConversations`        | `InboxView`                                                                                                                                                                                                                                                            |
| `GET inbox/[contactId]?conversation=<id>&before=<seq>` | `viewConversations`        | `ConversationView`, 50 entries; without `conversation` the newest one of the contact; 404 alike for unknown, unreadable and another contact's                                                                                                                          |
| `POST conversations/[id]/messages`                     | `sendMessage`              | `{ requestId, text }` → `EntryView`; an unknown field is 400                                                                                                                                                                                                           |
| `POST conversations/[id]/notes`                        | `addInternalNote`          | `{ requestId, text }` → `EntryView`                                                                                                                                                                                                                                    |
| `PATCH conversations/[id]`                             | `changeConversationStatus` | `{ status, seenSeq }`; 409 when a newer message came                                                                                                                                                                                                                   |
| `POST find`                                            | `findOwnerOnZalo`          | `{ requestId, contactId, phone }`, `phone` the place of the number in the contact, from 0 → `{ taskId }`, `{ found: true }` without a lookup when the contact has a conversation on the account now connected and `phone_changed_at` is null, or `{ why: "day-full" }` |
| `GET tasks/[id]`                                       | `findOwnerOnZalo`          | outcome only                                                                                                                                                                                                                                                           |

- [ ] **Step 1: Failing tests.** `conversation.test.ts`: `isWaiting` against the seven rows of E10. `inbox-http.test.ts`: every door 403 for the three other roles and 401 without session; `to`, `recipients`, a group id: 400; empty and 2 001 characters: 400 and nothing stored. `hop-thu-api.db.test.ts`: the number goes from `app.contact_phones` into the task and is in no answer; a contact of a unit E keeps: 403 and 0 tasks; the third number of an owner is looked up by its place; an owner already found costs no lookup; after a corrected number, and after the company changed its Zalo number, «Tìm trên Zalo» does look up and sending opens again; units come from the listings and change with them; the unit E keeps is in no answer; the state has no code, account name or email; a conversation of another account is `old-account` as soon as the new one reports; an owner found who never wrote is `never-wrote`, and a direct call to send to them is refused with 0 tasks.
- [ ] **Step 2:** `npx vitest run src/modules/messaging src/modules/listings/kept-units.test.ts --coverage.enabled=false` and the database file → FAIL.
- [ ] **Step 3: Implement.** Errors are logged by code only, as in `channel-http.ts`.
- [ ] **Step 4:** Same commands → PASS; `make boundaries` → green.
- [ ] **Step 5: Commit** `feat(messaging): add the doors of the inbox`

### Task 7: A screen that fills the frame

Serves E10, E10U. `independent: true`

**Files:** Modify `src/components/templates/{app-shell,shell-focus}.tsx`, `design/patterns/app-frame.md` · Test beside them, `tests/e2e/app-shell.spec.ts`

**Interfaces — Produces:** `<FillFrame>` in `src/components/templates/fill-frame.tsx`: while mounted, the content region is exactly the height left under the top bar and banners and does not scroll; below 768 px with `covers`, it also covers the bottom bar.

- [ ] **Step 1: Failing tests:** at 360×800 and 1440×900 the page does not scroll and a child list does; a banner that comes and goes changes the height, not the page's scroll; leaving the screen gives every other screen its old layout; on Today, the inventory, the contacts and the settings, at 360, 414, 1024 and 1440, the boxes of the frame (top bar, rail, content region, bottom bar) equal those measured on `main` before the change; with the phone keyboard's smaller viewport the box at the bottom stays in view.
- [ ] **Step 2:** the unit file → FAIL. **Step 3: Implement.** **Step 4:** → PASS; the frame's existing tests unchanged.
- [ ] **Step 5: Commit** `feat(shell): let one screen fill the frame`

### Task 8: Parts of the conversation

Serves E10. Depends on 4. `independent: true` (against 5, 6, 7)

**Files:** Install the shadcn items `bubble`, `message`, `message-scroller` through the CLI into `src/components/ui`, left exactly as installed · Create `src/modules/messaging/ui/inbox/{copy,entry,conversation-list,write-box,units,drafts}.ts(x)` with tests beside them. Start from `_acceptance/hop-thu-doc-va-tra-loi/ban-mau/*.txt`. Use `/inventory-ui`, the ReUI skill and `ux-copy`.

**Interfaces — Produces:** `Entry`, `ConversationList`, `WriteBox`, `KeptUnits`, `useDraft(conversationId, pane: "reply" | "note")`: memory of the App Shell only, emptied by sign-out and by a change of company.

- [ ] **Step 1: Failing tests.** `copy.test.ts`: every `NotSentReason`, `SendBlock`, lookup outcome and body kind has its sentence, compared with the state table read from `design.md`. `write-box.test.tsx`: Enter sends once, also when held; Shift+Enter adds a line; `isComposing`, and `keyCode` 229 with `isComposing` false, send nothing; with a touch pointer Enter adds a line; in the note pane Enter saves a note; blocked, empty and 2 001 characters: no call, text unchanged, the sentence of the case; no `disabled` or `aria-disabled` outside a send being stored; text of one pane is never in the other. `entry.test.tsx`: an owner's text with markup or a link is shown as plain text; not sent and unclear say so in words. `drafts.test.tsx`: nothing in `localStorage`, `sessionStorage`, IndexedDB or the address.
- [ ] **Step 2:** `npx vitest run src/modules/messaging/ui/inbox --coverage.enabled=false` → FAIL. **Step 3: Implement.** **Step 4:** → PASS; `make design-components`.
- [ ] **Step 5: Commit** `feat(messaging): add the parts of the inbox`

### Task 9: Keeping the screen up to date

Serves E1, E5, E6, E8. Depends on 6. `independent: true` (against 7, 8)

**Files:** Create `src/modules/messaging/ui/inbox/{inbox-api,use-inbox}.ts` · Test beside them

**Interfaces — Produces:** `useInbox(contactId: string | null, conversationId: string | null)` → `{ inbox, conversation, send, saveNote, finish, reopen, find, problem }`; `problem` is `null | "offline" | "error" | "signed-out" | "forbidden"`.

- [ ] **Step 1: Failing tests:** asks every 3 s with a conversation open, every 15 s with the list alone, not while the tab is hidden, at once when it shows again; an older answer that comes late never replaces a newer one; `send` makes one request id for one press and uses it again when the browser repeats the call; a result lands in the conversation it was sent from after the person moved on; `finish` answered 409 leaves the conversation open and shows the new message; 401 keeps everything on screen and gives `signed-out`; 404 on the open conversation clears name, entries, notes and units and keeps the draft.
- [ ] **Step 2:** the two test files → FAIL. **Step 3: Implement.** **Step 4:** → PASS.
- [ ] **Step 5: Commit** `feat(messaging): keep the inbox up to date`

### Task 10: The screen

Serves E1 to E8, E10, E10U, E12. Depends on 7, 8, 9. `independent: false`

**Files:** Create `src/app/(app)/inbox/[[...contact]]/{page,loading}.tsx`, `src/modules/messaging/ui/inbox/inbox-screen.tsx`, `tests/e2e/hop-thu.spec.ts` · Modify `src/modules/messaging/ui/index.ts`, `design/screens/inbox.yaml` (`status: built`), `design/patterns/hop-thu.md`, `_acceptance/hop-thu-doc-va-tra-loi/chung-minh-man.md`, last `src/app/(app)/nav.ts` and `src/components/templates/nav-items.ts` (`BOTTOM_BAR_HREFS`)

- [ ] **Step 1: Failing tests** in `inbox-screen.test.tsx`: one test for each row of the design's state table with its exact sentence, each asserting that no button is dimmed; search by name and by unit code, without accents too, over what the door gave; the three-number owner of Review Focus 5; the signed-out case of 3 and the moved-on case of 4; a new message and a changed state are read out; a contact with two conversations after a merge shows two rows, each opens its own, with its own draft, while the address keeps the contact's id.
- [ ] **Step 2:** `npx vitest run src/modules/messaging/ui --coverage.enabled=false` → FAIL.
- [ ] **Step 3: Implement** the three regions: units as a column that opens and closes from 1280, a strip with a sheet below it; below 768 list and conversation are two steps and «back» returns to the same row. The empty list shows a message icon, not a check mark.
- [ ] **Step 4:** Same command → PASS. `tests/e2e/hop-thu.spec.ts` at 360, 414, 1024, 1440, light and dark: no sideways scroll, axe 0, keyboard only. `python3 tools/proof_gate/check.py --root .` and `make design` → green.
- [ ] **Step 5:** After DT-11 is in `main`: merge `main`, add «Hộp thư» under «Hôm nay» with `action: "viewConversations"` and as the third entry of the bottom bar. Failing test first: rail and bottom bar of the four roles against a written table; «Đã gửi» nowhere. If DT-11 is not in `main` when everything else is done, ask the coordinator who goes first.
- [ ] **Step 6: Commit** `feat(messaging): add the inbox screen`

### Task 11: Whole-path tests and the grading command

Serves E1 to E10, E12. Depends on 3, 10. `independent: false`

**Files:** Create `tests/e2e-db/hop-thu-{tin-toi,tim,quyen,gui,khong-di,xong-ghi-chu,ket-noi,du-lieu,can}.spec.ts`, `tests/e2e-db/hop-thu-san.ts`, `_acceptance/hop-thu-doc-va-tra-loi/rang/{chay.sh,pha.mjs,pha.pw.ts,playwright.config.ts}`

- [ ] **Step 1:** Each spec runs the fake Zalo, the real service process, Postgres and the browser, and covers the cases of its eval as `evals.yaml` words them. The world extends `zalo-san.ts`; the line between service and product gains «lose the next answer».
- [ ] **Step 2:** `pha.mjs` applies every break named under «Chiều đỏ» to a copy of the tree and requires its pinned message; a break that stays green fails the command.
- [ ] **Step 3:** `chay.sh E1` … `E10`, `E12`, `anh`. Independent specs of one eval run as separate Playwright processes, at most two at a time; E3, E5 and E10 run alone.
- [ ] **Step 4:** With a machine turn from the coordinator: each case → exit 0. **Step 5: Commit** `test(messaging): prove the inbox from phone to screen with a fake Zalo`

### Task 12: The trial with the real Zalo

Serves E11. Depends on 11. `independent: false`

**Files:** Create `_acceptance/hop-thu-doc-va-tra-loi/rang/{thu-that,doc-thu-that}.mjs` · Modify `docs/van-hanh/zalo.md`

- [ ] **Step 1:** `thu-that.mjs` leads the owner through the fourteen steps of E11, about ten minutes, and writes `evidence/thu-that.jsonl` with `step, at, source, adapter, env, commit` only. `doc-thu-that.mjs` checks it; its breaks are cases of its own test. Rehearse with the fake Zalo.
- [ ] **Step 2:** The runbook gains: product first, then service; what the inbox shows in between; the five unknowns of protocol part 10 with room for what the trial shows.
- [ ] **Step 3: Commit** `docs(ops): add the inbox to the runbook of the Zalo service`. The owner does the trial before the evidence gate; an unknown that comes out differently is fixed first.

### Task 13: Finish

- [ ] `make log`, wiki pages, `/verify`; one fresh reviewer reads the whole branch with Review Focus in hand; findings fixed.
- [ ] When `main` brought a change to `db/scripts/cach-ly.sh` or `db/tests/cach-ly.sql`, run the whole isolation suite again after the merge: whoever enters `main` second does so.
- [ ] With machine turns: `make test`, then `make check`; contract to `implemented`.
- [ ] Tell the coordinator which signed records become stale (`zalo-khong-gui.test.ts`, `service-http.ts`, `channel-runner.ts` and `nav.ts` belong to records already signed), and tell ZL-4 that `placeTask` and the rest are there.
- [ ] The sentence for SP-3 goes in a pull request of its own with its own record (`loi-luat-mot-lan-mot-nguoi`, branch `docs/sp-3-mot-lan-bam-mot-nguoi`), merged by the owner before the evidence gate. Take `main` after that merge.

## How it is carried out

One implementer in this session, task by task: twelve tasks lean on one protocol and one migration, and a wrong guess between them is a message sent twice. The service (2, 3) and the data (4, 5) touch different files but share the lane's machine turn. One fresh reviewer reads the whole branch before grading.

## Where each criterion is built

AC-1: 2, 3, 5, 9 · AC-2: 2, 5, 6, 10 · AC-3: 5, 6 · AC-4: 2, 3, 5, 8 · AC-5: 3, 5, 9 · AC-6: 5, 9 · AC-7: 5, 8 · AC-8: 5, 6, 8, 10 · AC-9: 2, 3, 5 · AC-10: 4, 7, 8, 10 · AC-11: 12 · AC-12: 6, 8, 10 · whole path: 11
