// The inbox refuses a write from an old tab in words of its own, 409 `another-owner` (record trang-cu-khong-ghi-nham, AC-9,
// AC-10). As in trang-cu-cua-ghi.db.test.ts every call goes through the real route file, first with the marks of other tabs and
// then, with the same body and the same ids, with a mark that must pass and be seen to write. X works in both companies and
// looks at the inbox of A; the tab before was drawn for B. The service and Claude are stand-ins, and nothing leaves this test.
import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { READING_HASH } from "@/modules/messaging/reply/reading-hash";
import type { SuggestionView } from "@/modules/messaging/reply/view";
import { messageDigest, unitsMessage } from "@/modules/sharing";

import { INBOX } from "../support/cua-ghi";
import { startFakeClaude, type FakeClaude } from "../support/fake-claude-server";

import { dropWorld, type World } from "./bang-quyen-world";
import { claim, find, ownSide } from "./giao-goi-world";
import { photoForm } from "./giao-cua-world";
import { age, DAY, stranger } from "./giao-world";
import { coded, pressOf } from "./goi-y-tra-loi-world";
import { sendDoors } from "./gui-can-zalo-doors";
import {
  ABLE,
  bring,
  carryOut,
  contact,
  conversationOf,
  inbox,
  look,
  message,
  one,
  own,
  poll,
  recognise,
  saw,
} from "./hop-thu-world";
import { retype } from "./khach-world";
import { photo } from "./the-can-anh-cua-world";
import {
  NOBODY,
  otherMarks,
  refusedThenDone,
  signedIn,
  type Browser,
  type Ids,
  type Json,
  type Sends,
} from "./trang-cu-world";

const REFUSED = { status: 409, text: '{"error":"conflict","why":"another-owner"}' };

/** Where the row stands that each door is there to write: a control that changed something else proves nothing about it. */
const WRITES: Record<string, string | null> = {
  "POST messaging/asks/[listing]": "conversation_entries",
  // A question asked by POST, so that what was typed never stands in an address (row ZL-8).
  "POST messaging/buyers": null,
  "PATCH messaging/conversations/[id]": "conversation_sides",
  "POST messaging/conversations/[id]/assignment": "conversations",
  "POST messaging/conversations/[id]/contact": "contacts",
  "PATCH messaging/conversations/[id]/contact": "conversations",
  "PATCH messaging/conversations/[id]/entries/[entry]": "conversation_entries",
  "POST messaging/conversations/[id]/here": "conversation_viewers",
  "POST messaging/conversations/[id]/listings": "conversation_cards",
  "POST messaging/conversations/[id]/messages": "conversation_entries",
  "POST messaging/conversations/[id]/notes": "conversation_entries",
  "POST messaging/conversations/[id]/reply": "owner_reply_suggestions",
  "POST messaging/conversations/[id]/reply/dismiss": "owner_reply_dismissals",
  "POST messaging/conversations/[id]/reply/record": "owner_calls",
  "POST messaging/conversations/[id]/unlock": "conversation_entries",
  "POST messaging/find": "messaging_tasks",
  "POST messaging/invitations": "messaging_tasks",
  "POST messaging/lookups/[task]": "conversations",
  "POST messaging/lookups/contact": "messaging_tasks",
  "POST messaging/lookups/number": "messaging_tasks",
  "POST messaging/photos/[entry]/listings": "listing_photos",
  "PUT messaging/reading": "owner_reply_switches",
};

let w: World;
let browser: Browser;
let claude: FakeClaude;

beforeAll(async () => {
  claude = await startFakeClaude();
  w = await inbox("trang_cu");
  await w.db.owner.query(
    `update company_members set roles = '{ListAgent,TeamLead,CompanyAdmin}'
      where user_id = any($1::uuid[])`,
    [[w.id.X, w.id.Y]],
  );
  browser = await signedIn(w, w.A);
  // The marks a company needs before its owners' replies may be read, made up as in playwright.db.config.ts.
  vi.stubEnv("ANTHROPIC_API_KEY", "made-up");
  vi.stubEnv("ANTHROPIC_BASE_URL", claude.url);
  vi.stubEnv("CLAUDE_MODEL", "claude-opus-5-5");
  vi.stubEnv(
    "OWNER_REPLY_MARKS",
    JSON.stringify({
      measured: { model: "claude-opus-5-5", ...READING_HASH, at: "2026-12-25" },
      reviewed: { by: "[Tên]", on: "2026-12-25", ownersWord: "[lời thử của bài kiểm]" },
    }),
  );
}, 120_000);

afterAll(async () => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  await claude.stop();
  await dropWorld(w);
});

let numbers = 0;
/** An owner X keeps a unit of, whom X has found on Zalo and who has written `text`. */
async function talkOfX(text: string) {
  numbers += 1;
  const number = `09000001${String(numbers).padStart(2, "0")}`;
  const user = `chu-${numbers}`;
  const owner = await contact(w, [number]);
  const { id: listing } = await coded(w, "X", owner);
  await poll(w);
  const conversation = await recognise(w, "X", owner, number, user);
  await bring(w, await message(w, user, text));
  return { owner, listing, conversation, user, number };
}

/** Every write door of the inbox once, as X in A. `n` keeps the numbers of two tellings apart. */
async function story(n: number, pass: string | undefined) {
  const failures: string[] = [];
  const statuses: Record<string, number> = {};
  const others = otherMarks(w, w.A, w.B);
  const step = async (door: string, ids: Ids, sends: Sends): Promise<Json> => {
    // The service speaks up before every write, as it does all day: what it notes is not a write of the door.
    await poll(w, ABLE);
    const row = WRITES[door];
    const done = await refusedThenDone(
      w,
      browser,
      { door, ids, sends },
      { others, pass },
      REFUSED,
      {
        noRow: row === null,
      },
    );
    failures.push(...done.failures);
    statuses[door] = done.status;
    if (row !== null && !done.wrote.includes(`public.${row}`))
      failures.push(`${door}: the control wrote no row of ${row}`);
    return done.body;
  };
  const press = () => ({ requestId: randomUUID() });
  const at = "messaging/conversations/[id]";
  /** The service carries out what a door has asked for. */
  const service = async (body: Json, result: Parameters<typeof carryOut>[2]) => {
    if (typeof body["taskId"] === "string") await carryOut(w, body["taskId"], result);
  };

  // One conversation: its messages, its notes, who looks after it.
  const a = await talkOfX("Căn này còn không em?");
  const talk = { id: a.conversation };
  await step(`POST ${at}/here`, talk, {});
  await step(`POST ${at}/notes`, talk, { ...press(), text: "ghi lại" });
  await step(`POST ${at}/messages`, talk, { ...press(), text: "Dạ còn ạ" });
  const { seq } = await one<{ seq: string }>(
    w,
    "select last_in_seq::text as seq from conversations where id = $1",
    [talk.id],
  );
  await step(`PATCH ${at}`, talk, { status: "done", seenSeq: Number(seq) });
  await step(`POST ${at}/assignment`, talk, { ...press(), to: w.id.LA, seen: null });
  await step(
    `POST messaging/asks/[listing]`,
    { listing: a.listing },
    {
      ...press(),
      text: "Giá này anh chị còn giữ không ạ",
      contactId: a.owner,
      conversationId: a.conversation,
    },
  );
  const { id: line } = await one<{ id: string }>(
    w,
    "select id::text from conversation_entries where conversation_id = $1 and kind = 'in' limit 1",
    [talk.id],
  );
  // A line nobody could place: what a team lead has to say.
  await w.db.owner.query(
    "update conversation_entries set transaction_side = 'unclear', side_set_by = null where id = $1",
    [line],
  );
  await step(`PATCH ${at}/entries/[entry]`, { ...talk, entry: line }, { side: "buyer" });
  const picture = await photo(w, a.user);
  await step("POST messaging/photos/[entry]/listings", { entry: picture }, () =>
    photoForm(a.listing),
  );
  await step(
    "POST messaging/invitations",
    {},
    {
      ...press(),
      conversationId: a.conversation,
      greeting: "Chào anh chị",
    },
  );

  // A buyer X may write to, asked for by the drawer and sent one unit in the words it showed (row ZL-8).
  const wanted = `09000005${n}1`;
  const buyer = await contact(w, [wanted]);
  await retype(w, buyer, ["Buyer"]);
  await look(w, "X", buyer, wanted, saw(`mua-${n}`, "friend"));
  await bring(w, await message(w, `mua-${n}`, "Em có căn nào không"));
  await w.db.owner.query(
    `update listings set standard_status = 'Active', occupant_type = 'Vacant', legal_status = 'Sổ hồng', furnished = 'Partially'
      where id = $1`,
    [a.listing],
  );
  const asked = await step("POST messaging/buyers", {}, { contactId: buyer });
  expect(asked["buyers"]).toMatchObject([{ contactId: buyer }]);
  const { id: withBuyer } = await one<{ id: string }>(
    w,
    "select id from conversations where contact_id = $1",
    [buyer],
  );
  const words = "Em gửi anh/chị căn này:";
  const digest = await messageDigest(
    unitsMessage(words, await sendDoors(w).shown("X", [a.listing])),
  );
  await step(
    `POST ${at}/listings`,
    { id: withBuyer },
    { ...press(), listingIds: [a.listing], words, digest },
  );

  // Somebody unknown, kept as a contact and corrected.
  const x = { id: await stranger(w, `la-${n}`) };
  await step(`POST ${at}/contact`, x, {
    ...press(),
    name: "[Tên] Người lạ",
    phone: `0900 000 2${n}1`,
    contactType: "Seller",
  });
  await step(`PATCH ${at}/contact`, x, { phone: `0900 000 2${n}2` });

  // Numbers looked up: of an owner, of somebody unknown, by hand; and whom one was found to be.
  const b = await contact(w, [`09000003${n}1`]);
  await coded(w, "X", b);
  const found = await step("POST messaging/find", {}, { ...press(), contactId: b, phone: 0 });
  await service(found, { outcome: "done", kind: "find-user", found: false });
  const c = await contact(w, [`09000003${n}2`]);
  const { id: kept } = await coded(w, "X", c);
  const looked = await step("POST messaging/lookups/contact", {}, { ...press(), contactId: c });
  await service(looked, { outcome: "done", kind: "find-user", found: false });
  const typed = `09000003${n}3`;
  const byHand = await step(
    "POST messaging/lookups/number",
    {},
    {
      ...press(),
      listingId: kept,
      phone: typed,
    },
  );
  await service(byHand, saw(`tim-${n}`, "none"));
  const late = await contact(w, [typed]);
  await own(w, late, kept);
  await step(
    "POST messaging/lookups/[task]",
    { task: String(byHand["taskId"] ?? NOBODY) },
    { contactId: late },
  );

  // The machine's reading of a reply, on for the brokerage from here.
  await step("PUT messaging/reading", {}, { on: n === 1 });
  await w.db.owner.query("update owner_reply_switches set reading = true");
  const replies = [await talkOfX("Vẫn giữ giá em nhé"), await talkOfX("Anh giữ nguyên giá nhé")];
  claude.answer({ as: "json", value: { outcome: "PriceKept", priceWords: null } });
  // An owner who has just written may still be writing.
  await w.db.owner.query(
    `update conversation_entries set wrote_at = wrote_at - interval '1 minute', arrived_at = arrived_at - interval '1 minute'
      where conversation_id = any($1::uuid[])`,
    [replies.map((r) => r.conversation)],
  );
  const shown = [];
  for (const r of replies) {
    const said = await step(`POST ${at}/reply`, { id: r.conversation }, { about: null });
    shown.push(said["suggestion"] as SuggestionView | null);
  }
  const [first, second] = shown;
  await step(
    `POST ${at}/reply/dismiss`,
    { id: replies[0]!.conversation },
    {
      suggestionId: first?.id ?? NOBODY,
    },
  );
  if (!second) failures.push(`POST ${at}/reply: no suggestion to record`);
  await step(
    `POST ${at}/reply/record`,
    { id: replies[1]!.conversation },
    second ? { ...pressOf(second) } : {},
  );

  // Last, for it makes everything ten days older: a call to the owner opens a conversation that was shut.
  const number = `09000004${n}1`;
  const d = await contact(w, [number]);
  await coded(w, "X", d);
  await ownSide(w);
  await age(w, 10 * DAY);
  const shut = { id: await stranger(w, `goi-${n}`) };
  await find(w, d, number, null);
  expect(await claim(w, "X", shut.id, number, d)).toBe("saved");
  const card = await browser.call(`GET ${at}/unlock`, shut, null, pass);
  await step(`POST ${at}/unlock`, shut, {
    ...press(),
    number: String(card.body["number"] ?? NOBODY),
  });
  return { failures, statuses };
}

describe("a write of the inbox from an old tab", () => {
  it("is refused at every door, 409 another-owner, and the same write passes with the mark of this tab", async () => {
    const told = await story(1, `${w.id.X} ${w.A}`);
    expect(told.failures).toEqual([]);
    expect(Object.keys(told.statuses).sort()).toEqual([...INBOX].sort());
    const bare = await story(2, undefined);
    expect(bare.failures).toEqual([]);
    expect(bare.statuses).toEqual(told.statuses);
    expect(await conversationOf(w, "tim-1")).toBeDefined();
  }, 240_000);
});
