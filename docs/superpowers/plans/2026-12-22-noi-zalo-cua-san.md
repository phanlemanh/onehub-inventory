# ZL-1 The Brokerage's Zalo Connection — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A company admin connects the brokerage's Zalo number by scanning a code, sees whether the connection is alive, lost or ended, and disconnects it.

**Architecture:** A small Node service, `services/zalo`, holds the Zalo connection and the encrypted session key on one always-on machine. It only calls out: every few seconds it reports to `POST /api/v1/messaging/service` and gets its work in the same answer. The product (`src/modules/messaging`) keeps the state in two company tables, draws the screen and never sees the key.

**Tech Stack:** TypeScript on Node 24 (type stripping, no build step), Next.js 16 route handlers, Postgres with forced RLS, zod, `zca-js` 2.4.0 (service only), Vitest, Playwright.

**Spec:** `_acceptance/noi-zalo-cua-san/design.md` · contract `_acceptance/noi-zalo-cua-san/contract.md` · evals `_acceptance/noi-zalo-cua-san/evals.yaml`

## Global Constraints

- Migration is `064_zalo_cua_san.sql`, written only after PR #393 is in `main`; decision is `wiki/decisions/0093-zalo-cua-san.md`. No other number.
- No line of code sends a Zalo message. Only `services/zalo/src/zalo-adapter.ts` imports `zca-js`, and it opens four things: get a code, log in with a key, listen, close.
- The session key is never in the database, a call to the product, a log or an unencrypted file. Errors of the library are never logged as they come: they carry the response.
- Content, name and id of a sender are dropped inside the adapter. Group messages are dropped there too.
- Times: poll 5 s, 1 s while a code is open; lease 90 s; self-close 75 s; product call timeout 10 s; login attempt timeout 20 s, then the next attempt at once; other retries after 1, 2, 5, then every 10 s; a change of state is reported at once (worst case 20 + 1 + 2 + 1 s, and 30 s until the screen asks: 54 of the 60 s the contract gives); a second refusal counts only 15 s or more after the first; code lives 100 s; an attempt nobody watches for 10 s is cancelled; notice of a lost connection after 10 minutes.
- Only `CompanyAdmin` views, connects and disconnects. Every company read and write goes through `withCompany`.
- `MESSAGING_SERVICE_KEY` unset or shorter than 32 characters: the service door always refuses. Keys are never created, typed or printed by an agent; tests make throwaway values at run time.
- Names in the product come from `ontology/labels.yaml` (one separate block at its end); sentences from the state table of the design, word for word, and the six of Task 7 that table leaves open, as the owner approves them with this plan.
- `PRODUCT-INVARIANTS.md`, `governance/` and `.github/workflows/` are not touched here. The owner edits SP-3 before the evidence gate.
- The scanning of a real number is done by the owner only.
- Real data never enters a test: `[Tên]`, `[Sàn]`.

- Times cross between the two machines as ages in milliseconds, never as clock times: the database subtracts them from its own `now()`.
- Installing `zca-js` 2.4.0 from npm (MIT, about 1.1 MB, with 8 direct dependencies) into `services/zalo` starts with the owner's approval of this plan, not before.

- One owner for each number, held in one place: a message goes to the company of its channel only, and no other program holds the same number. Nothing is built here for VNRE's collecting numbers or for watching groups.

## Review Focus

1. The service dies after the product accepted a login and before the key file is written: on restart the channel must become «Hết phiên» with the scan button, not stay «Mất kết nối» for ever. (Task 3, `key-missing`)
2. Zalo closes the socket with code 1000, as it did 8 of 10 times on another collector: it must count as a drop and reconnect, not as a disconnection by a person. (Task 2)
3. A retry that is scheduled and never runs, or a login that never answers (34 hours lost on that collector): the next check, one second later, must start a new attempt by itself. (Task 3, Task 4)
4. Two processes started on one data folder share an instance name, so the lease alone does not separate them: the second must refuse to start; and a lock left by a power cut must not stop the service for ever when another program got the same process id. (Task 4)
5. The device is offline while the Zalo notice is up: the offline banner shows first, and the Zalo notice comes back after it. (Task 8)

## Order

| Phase                    | Tasks      | May start                  |
| ------------------------ | ---------- | -------------------------- |
| A — service, no database | 1, 2, 3, 4 | once this plan is approved |
| B — product              | 5, 6       | when PR #393 is in `main`  |
| C — screen               | 7, 8       | after 6                    |
| D — proof                | 9, 10, 11  | after 4 and 8              |

Phases run one after another in this session; tasks 1 to 4 touch only `services/zalo/`, `src/modules/messaging/service-protocol.ts` and test settings.

## Files

| File                                                                                         | Holds                                                                    |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `src/modules/messaging/service-protocol.ts`                                                  | Types and time limits both sides share; no imports, erasable syntax only |
| `src/modules/messaging/channel.ts`                                                           | Pure rules: what the screen shows for a row at a moment                  |
| `src/modules/messaging/channel-http.ts`                                                      | Handlers of the person's doors                                           |
| `src/modules/messaging/service-http.ts`                                                      | Handler of the service's door                                            |
| `src/modules/messaging/{index,server}.ts`, `ui/`                                             | Public doors, copy, screen, notice                                       |
| `services/zalo/src/adapter.ts`                                                               | The interface of a Zalo connection                                       |
| `services/zalo/src/zalo-adapter.ts`, `zca-js.d.ts`                                           | The one file that touches the library, and the few types it may use      |
| `services/zalo/src/{key-file,config,log,product-client,channel-runner,service-loop,main}.ts` | One responsibility each, as named                                        |
| `services/zalo/test/{fake-adapter,main-fake}.ts`, `tests/support/fake-zalo-server.ts`        | Fake Zalo that outlives the service process and counts open connections  |
| `db/migrations/064_zalo_cua_san.sql`                                                         | Two tables, policies, two privileged functions, three permission cells   |

---

### Task 1: Shared protocol, key file, configuration

Serves E8. `independent: true`

**Files:** Create `src/modules/messaging/service-protocol.ts`, `services/zalo/{package.json,README.md}`, `services/zalo/src/{key-file,config,log}.ts` · Modify `tsconfig.json` (include `services`, `allowImportingTsExtensions`), `vitest.config.ts` (exclude `**/node_modules/**`), `.env.example` · Test `services/zalo/test/{key-file,config,log}.test.ts`

**Interfaces — Produces:**

```ts
export const TIMES = {
  pollMs: 5_000,
  pollActiveMs: 1_000,
  leaseMs: 90_000,
  selfCloseMs: 75_000,
  callTimeoutMs: 10_000,
  loginTimeoutMs: 20_000,
  refusalGapMs: 15_000,
  codeMs: 100_000,
  watchMs: 10_000,
  lostNoticeMs: 600_000,
  stallMs: 60_000,
  refusedDoorMs: 30_000,
} as const;
export type ExpiredReason = "refused" | "kicked" | "opened-elsewhere" | "key-missing";
export type ChannelReport = {
  channelId: string;
  generation: number;
  state: "open" | "dropped" | "expired";
  sinceMs: number; // age of the state, not a clock time
  reason?: ExpiredReason;
  lastMessageAgoMs?: number; // sent once for each message
};
export type AttemptReport = {
  attemptId: string;
  step: "waiting" | "scanned" | "expired" | "declined" | "failed" | "connected";
  image?: string;
  name?: string;
};
export type ServiceRequest = {
  instance: string;
  holds: { companyId: string; generation: number }[]; // key files this instance can open
  channels: ChannelReport[];
  attempts: AttemptReport[];
};
export type ChannelWork = {
  channelId: string;
  companyId: string;
  generation: number;
  want: "open" | "closed";
};
export type AttemptWork = { attemptId: string; channelId: string; companyId: string };
export type ServiceAnswer = {
  channels: ChannelWork[];
  attempts: AttemptWork[];
  accepted: { attemptId: string; generation: number }[];
};

export type SessionKey = { cookie: unknown; imei: string; userAgent: string };
export function writeKey(
  dir: string,
  secret: Buffer,
  at: { companyId: string; generation: number },
  key: SessionKey,
): Promise<void>;
export function readKey(
  dir: string,
  secret: Buffer,
  companyId: string,
): Promise<{ generation: number; key: SessionKey } | null>;
export function checkSecret(dir: string, secret: Buffer): Promise<void>; // throws WrongSecret
export function removeKey(dir: string, companyId: string): Promise<void>;
export function loadConfig(env: NodeJS.ProcessEnv): {
  productUrl: string;
  serviceKey: string;
  sessionSecret: Buffer;
  dataDir: string;
  bypassSecret?: string; // passes Vercel's protection of the trial address, sent as a header
};
export function log(
  event: LogEvent,
  fields?: { channelId?: string; code?: number; attempt?: number },
): void;
```

- [ ] **Step 1: Failing tests.** `key-file.test.ts`: round trip returns the same key and generation; file mode is `0o600`; the folder never holds the marker string in clear; a wrong secret, another `companyId` and one flipped byte each reject with `KeyFileError`; a write interrupted before the rename leaves the old file readable; `readKey` of an absent file is `null`; `checkSecret` writes a small encrypted check file the first time, and with another secret throws `WrongSecret`, so a mistyped key stops the service and never ends a session. `config.test.ts`: `ZALO_SESSION_KEY` absent, or not 32 bytes of base64, and `MESSAGING_SERVICE_KEY` under 32 characters, each throw an error holding the variable's name and not its value; `bypassSecret` comes from the optional `PRODUCT_BYPASS_SECRET`; an `http:` product address is refused unless the host is loopback. `log.test.ts`: an unknown field and an `Error` object do not compile and are not printed.
- [ ] **Step 2:** `npx vitest run services/zalo --coverage.enabled=false` → FAIL, modules not found.
- [ ] **Step 3: Implement.** AES-256-GCM with a random 12-byte IV; the company id and generation are the additional data; write to a temporary name, `fsync`, rename. `log` prints one JSON line from a closed list of events; it takes no free text.
- [ ] **Step 4:** Same command → PASS; `npx tsc --noEmit` → no error.
- [ ] **Step 5: Commit** `feat(zalo): add the service protocol and the encrypted key file`

### Task 2: The Zalo adapter and the rule that nothing sends

Serves E9, E3, E5. Depends on 1. `independent: false`

**Files:** Create `services/zalo/src/{adapter,zalo-adapter}.ts`, `services/zalo/src/zca-js.d.ts`, `services/zalo/package-lock.json`, `tests/zalo-khong-gui.test.ts` · Test `services/zalo/test/zalo-adapter.test.ts`

**Interfaces — Produces:**

```ts
export type CloseCause = "dropped" | "kicked" | "opened-elsewhere";
export type CodeEvents = {
  onCode(image: string): void;
  onScanned(name: string): void;
  onExpired(): void;
  onDeclined(): void;
};
export interface Connection {
  onMessage(cb: (at: Date) => void): void;
  onClose(cb: (cause: CloseCause) => void): void;
  close(): void;
}
export interface ZaloAdapter {
  requestCode(
    events: CodeEvents,
    signal: AbortSignal,
  ): Promise<{ key: SessionKey; name: string; open(): Promise<Connection> }>;
  open(key: SessionKey, signal: AbortSignal): Promise<Connection>; // throws SessionRefused, or any other error for a network fault
}
export class SessionRefused extends Error {}
```

- [ ] **Step 1: Failing tests.** `zalo-adapter.test.ts` mocks `zca-js`: close codes 1000 and 1006 give `dropped`, 3000 `opened-elsewhere`, 3003 `kicked`; after our own `close()` no cause is given; the library's error «Đăng nhập thất bại» and a login answered with status 401 or 403 become `SessionRefused`, while `TypeError("fetch failed")`, status 502 and an answer that is not JSON do not; a group message calls nothing; a person's message passes a `Date` and nothing else; an `error` event does not crash the process; a declined code calls `abort` (the library's promise never settles there). `zalo-khong-gui.test.ts` reads the syntax tree of `services/zalo/**` and `src/**`: one importing file; member calls on the library's objects belong to `loginQR`, `login`, `listener.on`, `listener.start`, `listener.stop`, `abort`; and it goes red, naming file and line, on four planted copies: `api.sendMessage(...)`, `api[name + "Message"](...)`, an import in another file, `fetch("https://….zalo.me/…")`.
- [ ] **Step 2:** `npx vitest run services/zalo tests/zalo-khong-gui.test.ts --coverage.enabled=false` → FAIL.
- [ ] **Step 3: Implement.** Pin `zca-js` to exactly `2.4.0`, `npm install --ignore-scripts` inside `services/zalo`. Construct with `{ logging: false, checkUpdate: false, selfListen: false }`; start the listener with `retryOnClose: false`, because retrying is ours. The library's `polyfill` option gets a thin wrapper of `fetch` that only notes the status of the last answer: the library keeps no status in its errors. `zca-js.d.ts` declares only the six calls above, so another call does not compile and CI needs no install of the library.
- [ ] **Step 4:** Same command → PASS. `node services/zalo/test/surface.ts` (run where the library is installed) → prints that the six names exist in 2.4.0.
- [ ] **Step 5: Commit** `feat(zalo): add the one adapter to the Zalo library`

### Task 3: One channel's life

Serves E2, E4, E5, E6. Depends on 1, 2. `independent: false`

**Files:** Create `services/zalo/src/channel-runner.ts` · Test `services/zalo/test/channel-runner.test.ts`

**Interfaces — Produces:**

```ts
export class ChannelRunner {
  constructor(
    deps: { adapter: ZaloAdapter; dir: string; secret: Buffer; now(): number },
    companyId: string,
    channelId: string,
  );
  apply(work: { channel?: ChannelWork; attempt?: AttemptWork; accepted?: number }): void; // one product answer
  tick(): void; // every second; starts whatever is due
  report(): { channel?: ChannelReport; attempt?: AttemptReport };
  closeNow(): void;
  onChange(cb: () => void): void; // something to report now
}
```

`apply` always works in this order: `accepted`, then `want: "closed"`, then attempts gone from the list. File operations run one at a time; while one is pending the key in memory is the one used, so a file still being written is never read as missing.

`tick` compares `now()` with a stored `dueAt`; the runner sets no timer of its own. That is what makes a forgotten retry impossible while the loop runs.

- [ ] **Step 1: Failing tests**, all on a fake clock and a fake adapter:
  - `drops, then reconnects on the next due tick`: delays 1, 2, 5, 10, 10 s; the key file's hash never changes.
  - `a login that never answers is given up after 20 s and tried again`: the first `open` returns a promise that never settles; at 21 s a second `open` has been called and the first signal is aborted.
  - `a retry whose time passed while nothing ran starts on the next tick`: no tick for ten minutes, then one tick calls `open` once.
  - `one refusal is retried, a second at least 15 s later ends the session`: two refusals 3 s apart do not; then state `expired`, reason `refused`, key file removed, zero `open` calls afterwards.
  - `kicked and opened elsewhere end the session at once`.
  - `connected generation with no key file, or a damaged one, reports expired, key-missing`.
  - `after a start nothing is reported about a channel until its first open ends`.
  - `one answer that accepts a login and no longer lists its attempt keeps the login`, also when the next answer comes before the file is written.
  - `a login is kept in memory until accepted`: no file before `accepted`; the file then holds the accepted generation; the same attempt accepted twice, because an answer was lost, writes once.
  - `an attempt gone from the work list is aborted`, and a login that ends later is closed and writes nothing; an existing key file keeps its hash.
  - `want closed removes the key file before anything opens`; a file whose generation is not the work's is removed, never used.
- [ ] **Step 2:** `npx vitest run services/zalo/test/channel-runner.test.ts --coverage.enabled=false` → FAIL.
- [ ] **Step 3: Implement** the class above.
- [ ] **Step 4:** Same command → PASS. Then break it three ways by hand and see the named test fail each time: skip the attempt timeout, treat a network fault as a refusal, write the key before acceptance.
- [ ] **Step 5: Commit** `feat(zalo): keep one channel connected and end it honestly`

### Task 4: The loop, its lease and its watchdog

Serves E4, E6, E8. Depends on 3. `independent: false`

**Files:** Create `services/zalo/src/{product-client,service-loop,main}.ts`, `services/zalo/test/{fake-adapter,main-fake}.ts`, `tests/support/fake-zalo-server.ts` · Test `services/zalo/test/{service-loop,main}.test.ts`

**Interfaces — Produces:** `exchange(req: ServiceRequest): Promise<ServiceAnswer>`; `runService(deps: { config; adapter: ZaloAdapter; exit(code: number): void }): { stop(): Promise<void> }`; `startFakeZalo(): Promise<{ url: string; openConnections(): number; maxOpen(): number; scan(name): void; confirm(): void; decline(): void; expireCode(): void; message(opts): void; drop(): void; restore(): void; refuse(): void; kick(): void; openElsewhere(): void; stop() }>`. `main-fake.ts` calls the same `runService` with the fake adapter; `main.ts` has no switch for it.

- [ ] **Step 1: Failing tests.** `service-loop.test.ts`: no connection opens before the first answer; no answer for 75 s closes every connection, measured by the 1 s check that also calls `tick`, and by the larger of the monotonic and the wall clock (the first may stop while a Mac sleeps, the second can be set back); a gap of more than 60 s between two checks (the machine slept) closes everything before the next poll; the loop polls at 1 s while an attempt is open, and a new step of an attempt or a new state of a channel is reported at once (a code must be on the screen within 10 s); a poll that is 60 s overdue calls `exit(1)`, also when `exchange` never settles; a 401 is logged as `door-refused` and retried at 30 s, and three minutes of 401 never exit. `main.test.ts` with real processes: a second process on the same data folder exits non-zero naming the folder's lock; after SIGKILL the next start takes the stale lock and keeps the instance name; a lock whose process id now belongs to another program is stale; a missing key exits non-zero with the variable's name only.
- [ ] **Step 2:** `npx vitest run services/zalo --coverage.enabled=false` → FAIL.
- [ ] **Step 3: Implement.** The instance name is a random id in `<dataDir>/instance`. The lock is `<dataDir>/lock` holding the process id and that process's start time (`ps -o lstart=`), taken with an exclusive create. `SIGTERM` closes the connections and leaves the key files.
- [ ] **Step 4:** Same command → PASS.
- [ ] **Step 5: Commit** `feat(zalo): run the service with a lease, a self-close and a watchdog`

### Task 5: Model, tables and the two privileged functions

Serves E7, E2, E3, E6. Needs PR #393 in `main`. `independent: false`

**Files:** Create `ontology/entities/MessagingChannel.yaml`, `wiki/entities/messaging-channel.md`, `wiki/decisions/0093-zalo-cua-san.md`, `db/migrations/064_zalo_cua_san.sql`, `tests/db/zalo-cua-san.db.test.ts` · Modify `ontology/{actions,labels}.yaml`, glossary through `tools/ledgers.py`, `architecture/modules.yaml` (`messaging`, owns `MessagingChannel`, depends on `identity`, `company-config` for labels), `db/tests/cach-ly.sql` (two tables, two rows of the privileged list, citing the owner's approval of this plan), `tests/db/bang-quyen.db.test.ts` (`REVIEWED_DEFINERS`, the count and `EXEMPT_DB`). Use `/ontology-add` and `/new-migration`.

**Interfaces — Produces:**

- `messaging_channels(id, company_id unique, kind 'zalo', state, expired_reason, account_name, connected_by, connected_at, disconnected_by, disconnected_at, state_at, last_message_at, service_seen_at, generation, owner_instance, lease_instance, lease_until)`; `state` is `new | connected | dropped | expired | disconnected`; a check keeps `account_name` null when disconnected.
- `messaging_channel_codes(id, company_id, channel_id unique, step, image, name, expires_at, requested_by, requested_at, watched_at)`; a check keeps `image` present only when `step = 'waiting'`, so no other step can hold one. One row per channel, replaced by the next attempt.
- `app.messaging_service_report(p_instance text, p_report jsonb) returns jsonb` and `app.messaging_service_work(p_instance text) returns jsonb`: `security definer`, pinned `search_path`, owned by the new role `quy_hang_messaging`, executable by the API role. The role is `nologin bypassrls`, like `quy_hang_identity`: the service belongs to no company, and the isolation suite rightly refuses a policy written for one role. What confines it is its grants: these two tables, `usage` on `public` and `app`, nothing else. The migration repeats the steps for an owner that is not a superuser (`grant … with set true, inherit true` as in 001; `create on schema app` only around the change of owner as in 032).
- Both functions raise when `app.user_id` or `app.company_id` is set, so no person's transaction can call them.
- Permissions `viewMessagingChannel`, `connectMessagingChannel`, `disconnectMessagingChannel`: `CompanyAdmin`, whole company. `POST /api/v1/messaging/service` and the two functions go on the `exempt` list with their reason (a machine door opened by a key), and the comment above the list gains that third kind.

Rules of the functions:

- **Company:** from the channel's row, never from the report.
- **Order:** every function and every writing door first locks the channel row (`for update`), then its code row, and compares the generation after the lock.
- **Who may open:** `want: "open"` and the 90 s lease go to one instance: free or its own lease, and either it `holds` the key of the current generation or it is `owner_instance`, the one whose login was accepted. Any other instance waits. `key-missing` counts from the owner only.
- **Who must delete:** any instance that `holds` a key of a channel that is disconnected or has another generation is told `want: "closed"`.
- **Accepting a login:** first "this attempt was accepted already" (same generation again), then refuse one that is cancelled, expired or unwatched for 10 s; accepting raises the generation, sets the owner and clears the image.
- **Seen:** `service_seen_at` moves only on a report about the channel, not on a poll. The first `dropped` report sets the time of loss, never later than the last report when the service had been silent for 90 s; later ones leave it.
- **Cleaning:** one function, `app.messaging_clean_codes()`, runs as the caller under the company's own policies, and inside the two privileged ones; it is listed among the database doors of the three actions: it cancels unwatched attempts and clears images of codes that are over. Every person's door calls it too, so an image goes even when the service died.

- [ ] **Step 1: Failing tests** in `zalo-cua-san.db.test.ts`: the role × table × command matrix against a table written in the test; another company reads and changes 0 rows; a report naming another company in its body leaves that company's row byte for byte; late report after disconnect changes nothing, and with two open connections neither does a report that started before «Ngắt» was committed; a second instance with an empty folder never gets the channel and cannot end its session; one that holds the key gets it only after 90 s; the same instance gets it at once; polling without a report leaves `service_seen_at` alone; `connected` twice returns one generation; image is gone after every end of an attempt; both functions raise for a signed-in admin; `quy_hang_messaging` cannot read `companies`, `contacts` or `company_members`; no column can hold a key.
- [ ] **Step 2:** `npx vitest run -c vitest.db.config.ts tests/db/zalo-cua-san.db.test.ts` → FAIL, relation does not exist.
- [ ] **Step 3: Implement** migration, ontology, decision page; `make gen`.
- [ ] **Step 4:** Same command → PASS; `bash db/scripts/cach-ly.sh`, `tests/db/bang-quyen.db.test.ts`, `make ontology`, `make boundaries` → green.
- [ ] **Step 5: Commit** `feat(messaging): add the brokerage's messaging channel`

### Task 6: The doors

Serves E1–E7. Depends on 1, 5. `independent: false`

**Files:** Create `src/modules/messaging/{index,server,channel,channel-http,service-http}.ts`, routes `src/app/api/v1/messaging/{channel,channel/code,channel/code/watch,channel/disconnect,service}/route.ts` · Test `src/modules/messaging/{channel,channel-http,service-http}.test.ts`, `tests/db/zalo-cua-san-api.db.test.ts`

**Interfaces — Produces:**

```ts
export type ChannelView = {
  state: "new" | "connected" | "lost" | "expired" | "disconnected";
  lostBy?: "zalo" | "service";
  since?: string;
  reason?: ExpiredReason;
  accountName?: string;
  connectedBy?: string;
  connectedAt?: string;
  disconnectedBy?: string;
  disconnectedAt?: string;
  lastMessageAt?: string;
  notice: "expired" | "lost" | null;
};
export type CodeView = {
  attemptId: string;
  step:
    | "asking"
    | "waiting"
    | "scanned"
    | "expired"
    | "declined"
    | "failed"
    | "cancelled"
    | "connected";
  image?: string;
  name?: string;
  expiresAt?: string;
};
export function channelView(row: ChannelRow | null, now: Date): ChannelView;
```

`GET channel` → `ChannelView`. `POST channel/code {fresh}` joins the open attempt, or starts one when none is open or `fresh` is true → `CodeView`. `POST channel/code/watch {attemptId}` keeps it alive and returns the channel's current attempt, also when another admin replaced it. `POST channel/disconnect` → `ChannelView`.

- [ ] **Step 1: Failing tests.** `channel.test.ts`: seen 89 s ago is `connected`, 91 s ago is `lost` by `service` since the last report; `dropped` is `lost` by `zalo` since the drop, unmoved by later reports; `notice` at 9 and 11 minutes; `expired` and `disconnected` stay so however long the service is silent. `service-http.test.ts`: key absent, wrong, variable unset, empty and 31 characters while the caller sends that very text: 401 each and no database call; the comparison is constant time over hashes; a body over 300 KB, an image over 200 KB, an unknown field: 400. `channel-http.test.ts`: 403 for three roles; connect while `connected` or `lost`: 409; an expired image is never returned. `zalo-cua-san-api.db.test.ts`: the service dies with a code open and never calls again; the next status request of the page leaves 0 rows with an image.
- [ ] **Step 2:** `npx vitest run src/modules/messaging --coverage.enabled=false` → FAIL.
- [ ] **Step 3: Implement.** The service handler runs both functions in one `withCompany` with no person and no company, the way sign-in does. A source test allows the two function names in `service-http.ts` only. The connecting person's name comes from `app.member_list`; without one the row shows the time alone.
- [ ] **Step 4:** Same command and `npx vitest run -c vitest.db.config.ts tests/db/zalo-cua-san-api.db.test.ts` → PASS.
- [ ] **Step 5: Commit** `feat(messaging): add the doors of the brokerage's Zalo channel`

### Task 7: The screen

Serves E1, E2, E10, E10U, E11. Depends on 6. `independent: false`

**Files:** Create `src/app/(app)/settings/zalo/page.tsx`, `src/modules/messaging/ui/{index.ts,copy.ts,channel-settings.tsx}`, `src/components/candidate/code-dialog.tsx` · Modify `src/app/(app)/nav.ts`, `settings/routes.ts`, `design/screens/company-zalo.yaml`, `design/{structure,intake}.yaml`, `design/patterns/trang-cai-dat.md`, `_acceptance/noi-zalo-cua-san/chung-minh-man.md` and the pinned lists the register's tests name · Test beside each file, `tests/e2e/zalo-cua-san.spec.ts`. Use `/inventory-ui`, the ReUI skill and `ux-copy`; start from `ban-mau/*.txt`.

Six sentences the design left open (`HH:MM` is the time of the event):

| When                       | Sentence                                                                                   | Button        |
| -------------------------- | ------------------------------------------------------------------------------------------ | ------------- |
| `refused`                  | «Zalo đã kết thúc phiên lúc HH:MM. Quét lại mã để nối tiếp.»                               | «Quét lại mã» |
| `kicked`                   | «Phiên này đã bị đăng xuất khỏi Zalo lúc HH:MM. Quét lại mã để nối tiếp.»                  | «Quét lại mã» |
| `opened-elsewhere`         | «Số này được mở ở Zalo trên máy tính hoặc trình duyệt lúc HH:MM. Quét lại mã để nối tiếp.» | «Quét lại mã» |
| `key-missing`              | «Dịch vụ không còn giữ phiên đăng nhập từ HH:MM. Quét lại mã để nối tiếp.»                 | «Quét lại mã» |
| `failed`, in the dialog    | «Chưa nối được với Zalo.»                                                                  | «Lấy mã mới»  |
| `cancelled`, in the dialog | «Lần quét này đã dừng.»                                                                    | «Lấy mã mới»  |

- [ ] **Step 1: Failing tests.** One test per row of the design's state table and of the table above with its exact sentence. `CodeDialog`: the QR stands on white in dark mode; the wait shows «dịch vụ nối Zalo chưa chạy» with «Thử lại» between second 20 and 25; a late code of the replaced attempt is not shown; the step line is a live region; closing stops the watching; it closes by itself on `connected`. «Ngắt» opens with «Giữ kết nối» focused and names how to remove the device in Zalo.
- [ ] **Step 2:** `npx vitest run src/modules/messaging src/components/candidate/code-dialog.test.tsx --coverage.enabled=false` → FAIL.
- [ ] **Step 3: Implement** choice A: `SettingsGroup` rows, the code in the dialog, disconnect through `useChange`. Poll 30 s, 2 s while the dialog is open.
- [ ] **Step 4:** Same command → PASS; `python3 tools/proof_gate/check.py --root .`, `make design`, `make coverage-matrix` → green; `tests/e2e/zalo-cua-san.spec.ts` at four widths, light and dark, axe 0, keyboard only.
- [ ] **Step 5: Commit** `feat(messaging): add the settings page of the brokerage's Zalo`

### Task 8: The notice on every screen

Serves E5. Depends on 6. `independent: false`

**Files:** Modify `src/components/templates/screen-banner.tsx`, `src/app/(app)/layout.tsx` · Create `src/modules/messaging/ui/channel-notice.tsx` · Test beside both

**Interfaces — Produces:** `ScreenBannerState` gains `action?: { label: string; href: string }`; `setStandingBanner(state: ScreenBannerState | null): void`, shown whenever no other banner is up.

- [ ] **Step 1: Failing tests.** `offline hides the standing banner and gives it back`; `a failed save hides it and gives it back`; `ChannelNotice` asks every 60 s and when the tab returns, shows both sentences by `notice`, links to `/settings/zalo`, and leaves when `notice` is null; for the three other roles nothing mounts and no request leaves.
- [ ] **Step 2:** `npx vitest run src/components/templates src/modules/messaging --coverage.enabled=false` → FAIL.
- [ ] **Step 3: Implement.** The layout mounts `ChannelNotice` only when `allowedScope(roles, "viewMessagingChannel")` is not null.
- [ ] **Step 4:** Same command → PASS, old banner tests unchanged.
- [ ] **Step 5: Commit** `feat(messaging): tell company admins when Zalo needs a new scan`

### Task 9: Whole-path tests and the grading command

Serves E1–E10U, E12. Depends on 4, 7, 8. `independent: false`

**Files:** Create `tests/e2e-db/zalo-cua-san.spec.ts`, `_acceptance/noi-zalo-cua-san/rang/{chay.sh,pha.mjs,thu-that.mjs,doc-thu-that.mjs,dong-ho-that.spec.ts,playwright.config.ts}`, `_acceptance/noi-zalo-cua-san/evidence/{loi-chon,bao-chon}.png` (copies of `anh/loi-A-da-noi-1440.png` and `anh/bao-A-1440.png`) · Modify `playwright.db.config.ts` (a throwaway service key for the dev server)

- [ ] **Step 1:** The specs start the fake Zalo and the real service process, and cover each case of E1–E8 as `evals.yaml` words it. The three-minute stop runs on the real clock in `rang/dong-ho-that.spec.ts` with its own config, only through `chay.sh E4`: CI runs every file of `tests/e2e-db/`. E4 also covers a login that hangs while the network returns; without its time limit the test fails with «reconnect never retried». Its second instance runs on a copy of the data folder under another instance name, so it does hold the key.
- [ ] **Step 2:** `pha.mjs` applies each named break to a copy of the product code and requires the pinned message of that eval; a break that stays green fails the command.
- [ ] **Step 3:** `thu-that.mjs` is the owner's ten-minute trial: it starts product and service on this machine, reads the words on the screen, and writes `evidence/thu-that.jsonl` with `step, at, source, adapter, env, commit` only. `doc-thu-that.mjs` is E12.
- [ ] **Step 4:** `chay.sh anh` saves the frames E10U names into `.acceptance-runs/noi-zalo-cua-san/e10u/`: `<state>-<360|1440>.png`, `bao-<360|1440>.png`, and the dark ones of `waiting` and `bao`.
- [ ] **Step 5:** With a machine turn from the batch: `chay.sh E1` … `E10`, then `config:executors.design.khuon` for E11 → exit 0 each.
- [ ] **Step 6: Commit** `test(zalo): prove the connection from phone to screen with a fake Zalo`

### Task 10: Running it

Serves AC-11 and the trial environment. Depends on 4. `independent: true`

**Files:** Create `docs/van-hanh/zalo.md`, `ops/zalo/center.onehub.inventory.zalo.plist` · Modify `tools/deploy/{len-ban,dat-khoa}.mjs` (`MESSAGING_SERVICE_KEY` among the optional variables, so a deployment without it still passes and the door stays shut), `docs/van-hanh/xoay-khoa.md`, `docs/van-hanh/README.md`

- [ ] **Step 1:** The runbook: install, start on boot (`KeepAlive`), read the log, change a key, move to another machine (disconnect, then scan again; never copy the data folder to run it twice), and the three steps only the owner does: make the two keys, put them on the machine and in the staging environment, scan. It says the number must not be one already connected elsewhere. During the trial the owner also opens the number once in Zalo on a computer, and the close code goes in the runbook: the library may report 1006 there instead of 3000, and then the service would push that window out; if so, it is fixed before the evidence gate.
- [ ] **Step 2:** `plutil -lint ops/zalo/*.plist` → OK; the plist holds no key, only the path of the environment file; `tests/deploy*` green.
- [ ] **Step 3: Commit** `docs(ops): add the runbook of the Zalo service`

### Task 11: Finish

- [ ] `make log`, wiki pages, `design/waiting` list of what the screen chose alone, `/verify`; then with machine turns `make test` and `make check`; contract to `implemented`.
- [ ] Tell the coordinator which signed records the shared files of tasks 7 and 8 make stale.
- [ ] After the merge, as its own pull request that the owner merges: the line that passes `MESSAGING_SERVICE_KEY` to the staging job of `deploy.yml`, with the copy of that block in the operations README (`so-tay-khop.test.ts` compares them). The trial of AC-11 runs on this machine and does not wait for it.
- [ ] In the same pull request: a step that audits `services/zalo/package-lock.json` in the security workflow, and its folder in Dependabot. Until then the library's own dependencies are not watched by CI; `npm audit` is run by hand in task 2 and before the evidence gate.

## How it is carried out

One implementer in this session, task by task: the tasks share one protocol and lean on each other's types. One fresh reviewer reads the whole branch before grading.

## Where each criterion is built

AC-1: 3, 5, 6, 7 · AC-2: 3, 5, 6, 7 · AC-3: 2, 5, 6 · AC-4: 3, 4, 5 · AC-5: 2, 3, 6, 8 · AC-6: 3, 5, 6, 7 · AC-7: 5, 6 · AC-8: 1, 2, 4 · AC-9: 2 · AC-10: 5, 7 · AC-11: 9, 10
