#!/usr/bin/env node
// Break runs of hop-thu-doc-va-tra-loi: `node pha.mjs E1` … `E10`, `E12`. Works on a copy of the tree in the system's
// temporary folder, removed at the end, so the working tree is never touched. FILES breaks a file and runs the check that
// guards it; what needs the browser and the service goes through pha.pw.ts, one break after another on one dev server.
// Exit 0 only when every break turned its check red with the pinned message. Lane Postgres: DB_LANE, DB_PORT.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const RANG = "_acceptance/hop-thu-doc-va-tra-loi/rang";
const id = process.argv[2] ?? "";
if (!/^E([1-9]|10|12)$/.test(id)) {
  console.error("usage: pha.mjs E1..E10 | E12");
  process.exit(2);
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** The tracked files and the new ones as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "hop-thu-pha-")));
  const files = sh("git", ["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard"]);
  if (files.status !== 0) throw new Error(files.out);
  for (const rel of files.out.split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
  }
  const clone = sh("cp", ["-cR", join(ROOT, "node_modules"), join(dir, "node_modules")]);
  if (clone.status !== 0) throw new Error(clone.out);
  rmSync(join(dir, "node_modules", ".cache"), { recursive: true, force: true });
  // The browser suite asks git which records a run changed (tests/e2e-db/canh-ho-so.ts).
  const init = sh("git", ["init", "-q", dir]);
  if (init.status !== 0) throw new Error(init.out);
  return dir;
}

function edit(dir, rel, from, to) {
  const before = readFileSync(join(dir, rel), "utf8");
  if (before.split(from).length !== 2)
    throw new Error(`the break does not fit one place of ${rel}`);
  writeFileSync(
    join(dir, rel),
    before.replace(from, () => to),
  );
}

/** Runs a check that must fail and say every text of `want`. */
function red(name, want, cmd, args, opts) {
  const r = sh(cmd, args, opts);
  const missing = want.filter((text) => !r.out.includes(text));
  if (r.status !== 0 && missing.length === 0) {
    console.log(`${name}: red with ${want.map((t) => `«${t}»`).join(", ")}`);
    return true;
  }
  console.error(
    `${name}: ${r.status === 0 ? "STAYED GREEN" : `red without «${missing.join("», «")}»`}`,
  );
  console.error(r.out.split("\n").slice(-60).join("\n"));
  return false;
}

const MIGRATION = "db/migrations/072_hop_thu_zalo.sql";
const unit = (...files) => ["vitest", "run", "--coverage.enabled=false", ...files];
const db = (file, name) => ["vitest", "run", "-c", "vitest.db.config.ts", file, "-t", name];
const READERS =
  "contact_id in (select app.my_owner_contacts()));\ncreate policy conversations_update_by";

/** `[eval, name, want, [file, what stands there, what stands there instead] or [file] to take it away, the check]`. */
const FILES = [
  [
    "E2",
    "a conversation nobody recognised is read",
    ["LA reads a stranger"],
    [MIGRATION, READERS, READERS.replace("contact_id in", "contact_id is null or contact_id in")],
    db("tests/db/hop-thu.db.test.ts", "a removed unit opens nothing"),
  ],
  [
    "E2",
    "every way a lookup can fail is said to be an app that did not answer",
    ['"why":"not-allowed"}: forbidden', '"why":"wrong-account"}: error'],
    [
      "src/modules/messaging/ui/inbox/use-inbox.ts",
      "if (why) return endOf(why);",
      'if (why) return ["forbidden", "error"].includes(endOf(why)) ? "unclear" : endOf(why);',
    ],
    unit("src/modules/messaging/ui/inbox/use-inbox.test.tsx"),
  ],
  [
    "E3",
    "the narrowing to who keeps the unit is gone",
    ["X reads it"],
    [MIGRATION, ` and ${READERS}`, `);\ncreate policy conversations_update_by`],
    db("tests/db/hop-thu.db.test.ts", "a conversation follows the unit"),
  ],
  [
    "E3",
    "the grant no longer asks for an owner still on the unit",
    ["granted though the owner was taken off the unit"],
    [
      MIGRATION,
      " and o.removed_at is null\n                        and l.removed_at",
      " \n                        and l.removed_at",
    ],
    db("tests/db/hop-thu-viec.db.test.ts", "the owner was taken off the unit"),
  ],
  [
    "E3",
    "the grant no longer asks for a unit still there",
    ["granted though the unit was removed"],
    [
      MIGRATION,
      "and l.removed_at is null and l.list_agent_user_id = p_user",
      "and l.list_agent_user_id = p_user",
    ],
    db("tests/db/hop-thu-viec.db.test.ts", "the unit was removed"),
  ],
  [
    "E3",
    "the grant no longer asks what the role may do",
    ["granted though the person is no list agent any more"],
    [MIGRATION, " on p.role = any (m.roles) and p.action = p_action", " on p.role = any (m.roles)"],
    db("tests/db/hop-thu-viec.db.test.ts", "the person is no list agent any more"),
  ],
  [
    "E3",
    "the grant no longer asks whether the person is locked",
    ["granted though the person is locked"],
    [
      MIGRATION,
      "m.user_id = p_user and m.locked_at is null and m.removed_at is null",
      "m.user_id = p_user and m.removed_at is null",
    ],
    db("tests/db/hop-thu-viec.db.test.ts", "a locked person"),
  ],
  [
    "E3",
    "the grant asks neither for a lock nor for a removal",
    ["granted though the person is removed"],
    [
      MIGRATION,
      "m.user_id = p_user and m.locked_at is null and m.removed_at is null",
      "m.user_id = p_user",
    ],
    db("tests/db/hop-thu-viec.db.test.ts", "a removed person"),
  ],
  [
    "E3",
    "the row of a conversation that is gone waits for the next turn of the list",
    ["404 asks for the list at once"],
    [
      "src/modules/messaging/ui/inbox/use-inbox.ts",
      "this.tickets.list.shown = this.tickets.list.asked;\n          void this.readList();",
      "this.tickets.list.shown = this.tickets.list.asked;",
    ],
    unit("src/modules/messaging/ui/inbox/use-inbox.test.tsx"),
  ],
  [
    "E3",
    "a person who is no list agent any more keeps what was read",
    ["403, and then forbidden 500: nothing that was read comes back"],
    [
      "src/modules/messaging/ui/inbox/use-inbox.ts",
      'if (why === "signed-out" || why === "forbidden") return',
      'if (why === "signed-out") return',
    ],
    unit("src/modules/messaging/ui/inbox/use-inbox.test.tsx"),
  ],
  [
    "E4",
    "the database takes a message under any name",
    ["not the name of the person who writes"],
    [
      MIGRATION,
      "for each row when (new.kind in ('out', 'note')) execute function app.messaging_author_name()",
      "for each row when (false) execute function app.messaging_author_name()",
    ],
    db("tests/db/hop-thu.db.test.ts", "a message or a note under another person's name"),
  ],
  [
    "E5",
    "a person no row can hold reaches the database",
    ["messaging_tasks_zalo_user_check"],
    ["src/modules/messaging/service-request.ts", "const User = ref(100);", "const User = Ref;"],
    db("tests/db/hop-thu-viec.db.test.ts", "a person no row can hold"),
  ],
  [
    "E6",
    "«Xong» no longer looks at the last message",
    ["reply hidden in done, time"],
    [
      "src/modules/messaging/conversation-store.ts",
      "where id = $1 and ($2 = 'open' or coalesce(last_in_seq, 0) <= $3)",
      "where id = $1 and $3::bigint is not null",
    ],
    db("tests/db/hop-thu-viec.db.test.ts", "against an arriving message"),
  ],
  [
    "E6",
    "«Xong» counts one's own words as all that came before them",
    ["done over a message nobody saw"],
    [
      "src/modules/messaging/ui/inbox/use-inbox.ts",
      "seenSeq: this.seen.get(talk.id) ?? 0,",
      "seenSeq: lastSeq(talk),",
    ],
    unit("src/modules/messaging/ui/inbox/use-inbox.test.tsx"),
  ],
  [
    "E7",
    "a task may point at any kind of line",
    ["note can be sent"],
    [
      MIGRATION,
      `foreign key (company_id, entry_id, entry_kind)
    references conversation_entries (company_id, id, kind) on delete cascade`,
      "check (entry_kind = 'out')",
    ],
    db("tests/db/hop-thu.db.test.ts", "no role turns a note into a message"),
  ],
  [
    "E10",
    "another sentence for a state",
    ["every state of the approved table > sending"],
    ["src/modules/messaging/ui/inbox/copy.ts", 'sending: "Đang gửi…"', 'sending: "Đang chuyển…"'],
    unit("src/modules/messaging/ui/inbox/inbox-screen.test.tsx"),
  ],
  [
    "E10",
    "the list carries the numbers of the owners",
    ["a number in the data of the screen"],
    [
      "src/modules/messaging/conversation-store.ts",
      "    channel: state.channel,\n",
      `    channel: state.channel,
    ...(await client.query(
      "select string_agg(array_to_string(app.contact_phones(x), ' '), ' ') as numbers from unnest($1::uuid[]) x",
      [[...units.keys()]],
    )).rows[0],\n`,
    ],
    db("tests/db/hop-thu-api.db.test.ts", "no number of an owner is in what goes to the screen"),
  ],
  [
    "E10",
    "the entry of the inbox shows to every role",
    ["BuyerAgent: Hôm nay, Bảng hàng"],
    ["src/app/(app)/nav.ts", '    action: "viewConversations",\n', ""],
    unit("tests/ap-0312/thanh-duoi-vai.test.ts"),
  ],
  [
    "E10",
    "the inbox is not in the register of screens",
    ["inbox"],
    ["design/screens/inbox.yaml"],
    unit("tests/coverage-matrix.test.ts", "tests/vai-man-so-man.test.ts"),
  ],
];

let dir;
let ok = true;
try {
  dir = workingCopy();
  const env = { ...process.env, ZALO_BAN_SAO: dir, INIT_CWD: dir, PWD: dir };
  for (const [of, name, want, [file, from, to], check] of FILES) {
    if (of !== id) continue;
    const whole = readFileSync(join(dir, file), "utf8");
    if (from === undefined) rmSync(join(dir, file));
    else edit(dir, file, from, to);
    ok = red(`${of} ${name}`, want, "npx", check, { cwd: dir, env }) && ok;
    writeFileSync(join(dir, file), whole);
  }
  if (id !== "E10") {
    // What pha.pw.ts asks to know which code the dev server serves.
    mkdirSync(join(dir, "src/app/api/pha-do"), { recursive: true });
    writeFileSync(
      join(dir, "src/app/api/pha-do/route.ts"),
      'export const dynamic = "force-dynamic";\nexport const GET = () => new Response("goc");\n',
    );
    // The dev server of the copy looks at the files itself. macOS told it of a change seconds late, and minutes late when
    // several measures ran at once (rounds 1 and 2: E5, then E2 and E5), so the break was never served.
    edit(
      dir,
      "next.config.ts",
      "const config: NextConfig = {\n",
      "const config: NextConfig = {\n  watchOptions: { pollIntervalMs: 500 },\n",
    );
    const r = spawnSync(
      "npx",
      ["playwright", "test", "-c", `${RANG}/playwright.config.ts`, "--grep", `${id} `],
      { cwd: dir, env, stdio: "inherit" },
    );
    ok = r.status === 0 && ok;
  }
} catch (error) {
  ok = false;
  console.error(String(error instanceof Error ? error.message : error));
} finally {
  if (dir) rmSync(dir, { recursive: true, force: true });
}
process.exit(ok ? 0 : 1);
