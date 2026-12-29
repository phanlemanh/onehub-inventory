// Row ZL-8 (gui-can-qua-zalo-cua-san, eval E1): a unit with a value of its own in every field of its own, of its catalog unit, of its
// owner and of the floor price. What the service is given to send, all that it is told, and what the product writes to its log carry
// none of them but the nine approved parts, also when the press is refused or fails. The call at Zalo itself and the service's own log
// are looked at with the real service in tests/e2e-db/gui-can-zalo-dau-rieng.spec.ts.
import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { ServiceAnswer } from "@/modules/messaging/service-protocol";

import { ONTOLOGY } from "../support/customer-output";
import {
  ALONE,
  changedAlone,
  markUnit,
  partsOf,
  REMOVED,
  seenIn,
  untold,
  type Marked,
  type Run,
} from "../support/gui-can-zalo-dau";
import { seedSampleInventory } from "./can-mau";
import { sendDoors, WORDS, type Pressed, type Who } from "./gui-can-zalo-doors";
import { dropSendWorld, sendWorld, type SendWorld } from "./gui-can-zalo-world";
import { ABLE, disconnect, one, pass, poll, rows } from "./hop-thu-world";
import { PERSON } from "./khach-world";

vi.mock("server-only", () => ({}));

let w: SendWorld;
let d: ReturnType<typeof sendDoors>;
let marked: Marked;
let listing: string;
/** A unit without a direction, a size, a floor or bedrooms, and with no furnishing either. */
let bare: string;
let parts: string[];

/** All the product wrote to its log, and all it told the service, since the test began. */
let log: string;
let told: ServiceAnswer[];
const LOGS = ["log", "info", "warn", "error", "debug"] as const;

beforeAll(async () => {
  w = await sendWorld("dau_rieng");
  d = sendDoors(w);
  await seedSampleInventory(w.db.owner, w.A, { id: w.id[PERSON.D], name: "[Tên] D" });
  [listing, bare] = [w.ready[0]!, w.ready[1]!];
  await rows(w, "update listings set furnished = null where id = $1", [bare]);
  marked = await markUnit(run, { company: w.A, listing, caller: w.id[PERSON.D] });
  const place = await one<{ building: string; project: string }>(
    w,
    `select b.building_name as building, n.name as project from catalog_units u
       join catalog_buildings b on b.building_key = u.building_key join catalog_nodes n on n.slug = u.subdivision_key
      where u.upi = $1`,
    [marked.upi],
  );
  parts = partsOf(place.building, place.project);
});
afterAll(() => dropSendWorld(w));

const run: Run = (sql, values) => rows(w, sql, values);
/** Nothing waits, the pause between two messages is over, the service is there, and nothing was said yet. */
async function fresh() {
  await rows(
    w,
    "update messaging_tasks set state = 'done', ended_at = now() where state <> 'done'",
  );
  await pass(w, 120);
  await poll(w, ABLE);
  [log, told] = ["", []];
}
beforeEach(async () => {
  await fresh();
  for (const how of LOGS)
    vi.spyOn(console, how).mockImplementation((...said: unknown[]) => {
      // As Node writes it: an error with its message, and whatever Postgres added to it.
      log += `${said.map((one) => (one instanceof Error ? `${one.stack} ${JSON.stringify(one)}` : typeof one === "string" ? one : JSON.stringify(one))).join(" ")}\n`;
    });
  return () => vi.restoreAllMocks();
});

const hear = async (more: Parameters<typeof poll>[1]) => {
  const answer = await poll(w, more);
  told.push(answer);
  return answer;
};
/** The service asks what there is to do, then for all it may do of it. */
async function listen(also: readonly (string | undefined)[] = []): Promise<void> {
  const { offers } = await hear(ABLE);
  const claims = [...(offers ?? []).map((offer) => offer.taskId), ...also.filter((id) => id)];
  await hear({ ...ABLE, claims: [...new Set(claims)] as string[] });
}
/** Nothing internal was told to the service or written to the log; of the log, not one word of the message either. */
function nothingLeft(text = "") {
  expect(seenIn(JSON.stringify(told), marked.secrets), "internal value sent to a buyer").toEqual(
    [],
  );
  expect(seenIn(log, marked.secrets), "internal value in the log").toEqual([]);
  // The service is told which brokerage a channel is of, in that one field; the text and the log say it nowhere.
  const said = JSON.stringify(told, (key, value) => (key === "companyId" ? undefined : value));
  for (const where of [said, log, text])
    expect(where, "the brokerage's own id outside its field").not.toContain(w.A);
  for (const words of [WORDS, ...parts, ...text.split("\n").filter(Boolean)])
    expect(log, "a word of the message in the log").not.toContain(words);
}
const textOf = async (entryId: string) =>
  (await one<{ text: string }>(w, "select text from conversation_entries where id = $1", [entryId]))
    .text;
const deliveryOf = async (entryId: string) =>
  (
    await one<{ delivery: string }>(w, "select delivery from conversation_entries where id = $1", [
      entryId,
    ])
  ).delivery;
/** The row of the marked unit is changed while `during` runs, and is as it was afterwards. */
async function changed<T>(sql: string, back: string, during: () => Promise<T>): Promise<T> {
  const put = async (set: string) => {
    await rows(w, "set session_replication_role = replica");
    await rows(w, `update listings set ${set} where id = $1`, [listing]);
    await rows(w, "set session_replication_role = origin");
  };
  await put(sql);
  try {
    return await during();
  } finally {
    await put(back);
  }
}
const PRICE = ["list_price = 4100000000", "list_price = 3250000000"] as const;

describe("the table of marks", () => {
  it("says of every field of the model whether a buyer may get it", () => {
    expect(untold()).toEqual([]);
    expect(marked.secrets.length, "too few fields are looked for").toBeGreaterThan(80);
  });

  it.each(["Listing", "Unit", "Contact", "ListingOwner", "OwnerCall", "OwnerFloorPrice"])(
    "a field added to %s and told nowhere is named",
    (entity) => {
      const model = ONTOLOGY.replace(
        `export interface ${entity} {\n`,
        (head) => `${head}  secretNote?: string;\n`,
      );
      expect(untold(model)).toEqual([`in no line: ${entity}.secretNote`]);
    },
  );

  it("only what has no column, and the brokerage the service serves, is not measured", () => {
    expect(ALONE.map(({ entity, field }) => `${entity}.${field}`)).toEqual([
      "Listing.openSides",
      "Unit.openSides",
      "Contact.phoneTail",
      "Contact.phoneCount",
    ]);
    const looked = marked.secrets.map(({ field }) => field);
    for (const field of [
      "Listing.complexName",
      "Unit.stack",
      "Contact.erasedAt",
      "Listing.removedBy",
    ])
      expect(looked).toContain(field);
  });

  it("finds a value however it is written, and nothing in what a buyer may read", () => {
    const seen = (text: string) => seenIn(text, marked.secrets);
    expect(seen("2.987.654.321")).toEqual(["OwnerFloorPrice.netAmount"]);
    expect(seen("2,99 tỷ")).toEqual(["OwnerFloorPrice.netAmount"]);
    expect(seen("gọi ngày 21/10/1987")).toEqual(["OwnerFloorPrice.statedOn"]);
    expect(seen("về tay 2,988 tỷ")).toEqual(["OwnerFloorPrice.netAmount"]);
    expect(seen("chốt 2,871 tỷ")).toEqual(["Listing.closePrice"]);
    expect(seen("đất 7.302,5 m²")).toEqual(["Listing.lotSizeArea"]);
    expect(seen("đường 7.318,5 m")).toEqual(["Unit.roadWidth"]);
    // Either number of the owner, as it is stored and as it is read.
    expect(seen("0900 000 097")).toEqual(["Contact.phones"]);
    expect(seen("gọi 0900000097")).toEqual(["Contact.phones"]);
    expect(seen("căn Đang bán")).toEqual(["Listing.standardStatus"]);
    expect(seen("căn Để trống")).toEqual(["Listing.occupantType"]);
    expect(seen("tầng 17B")).toEqual(["Listing.floor"]);
    expect(seen("dau-truong-rieng")).toEqual(["Listing.customFields"]);
    expect(seen(parts.join("\n"))).toEqual([]);
  });
});

describe("a message that goes", () => {
  // The team lead reads the floor price and the owner of every unit; the buyer's agent reads neither.
  it.each<[Who]>([["K"], ["T"]])(
    "%s sends the marked unit: the nine approved parts, each once, and nothing else",
    async (who) => {
      const { status, body } = await d.press(who, w.conversations.M, [listing]);
      expect(status, JSON.stringify(body)).toBe(200);
      await listen([body.taskId]);
      const text = await textOf(body.entryId!);
      const offers = told.flatMap((answer) => answer.offers ?? []);
      expect(
        offers.filter((offer) => offer.taskId === body.taskId),
        "it was not given to the service",
      ).not.toEqual([]);
      expect(told.flatMap((answer) => answer.granted ?? []).map((of) => of.taskId)).toContain(
        body.taskId,
      );
      expect(JSON.stringify(offers), "the service has other words").toContain(JSON.stringify(text));
      nothingLeft(text);
      expect(text.startsWith(`${WORDS}\n\n1. `)).toBe(true);
      for (const part of parts) expect(text.split(part).length - 1, `«${part}» once`).toBe(1);
      // Nothing beside the words, the number and the nine parts.
      const rest = parts.reduce((left, part) => left.replace(part, ""), text.replace(WORDS, ""));
      expect(rest.replace(/[\s·]/g, ""), "a word that is no approved part").toBe("1.Giáchào");
    },
  );

  it("a unit without a direction, a size, a floor or furnishing: what is missing is not there at all", async () => {
    const { status, body } = await d.press("K", w.conversations.M, [bare]);
    expect(status).toBe(200);
    await listen([body.taskId]);
    const text = await textOf(body.entryId!);
    const said = text.slice(text.indexOf("1. "));
    expect(said, "a dash for what is missing").not.toMatch(/[—–]|: *$|- *$/m);
    for (const label of ["Hướng", "Tầng", "nội thất", "phòng ngủ", "m²", "null", "undefined"])
      expect(text, "the label of a part that is missing").not.toContain(label);
    expect(said.split("\n").every((line) => line.trim())).toBe(true);
    nothingLeft(text);
  });
});

/** The error Postgres would give, with every row of the unit as it is stored now. */
async function failsWithTheRows() {
  const [row] = await rows<{ row: object }>(
    w,
    `select jsonb_build_array(to_jsonb(l), to_jsonb(u), to_jsonb(c)) as row
       from listings l, catalog_units u, contacts c where l.id = $1 and u.upi = $2 and c.id = $3`,
    [listing, marked.upi, marked.owner],
  );
  d.during(/messaging_place_task/, () =>
    Promise.reject(
      Object.assign(new Error("a check failed"), {
        ...{ code: "23514", detail: `Failing row contains (${JSON.stringify(row)}).` },
      }),
    ),
  );
}
/** All that leaves for one message that goes and one that the database refuses, without the ids each press makes. */
async function allThatLeaves() {
  await fresh();
  const went = await d.press("K", w.conversations.M, [listing]);
  expect(went.status, JSON.stringify(went.body)).toBe(200);
  await listen([went.body.taskId]);
  const text = await textOf(went.body.entryId!);
  await failsWithTheRows();
  expect((await d.press("K", w.conversations.M, [listing])).status).toBe(500);
  expect(log, "the failure is not in the log").toContain("23514");
  return { text, told: JSON.stringify(told).replaceAll(went.body.taskId!, "the task"), log };
}

describe("a field too short to be looked for", () => {
  it.each(ALONE.map((one) => [`${one.entity}.${one.field}`, one] as const))(
    "%s changed alone changes no byte of what leaves",
    async (_, one) => {
      const before = await allThatLeaves();
      const after = await changedAlone(run, marked, one, allThatLeaves);
      expect(after, "what leaves changed with an internal field").toEqual(before);
    },
  );

  it("an approved part changed alone does change what leaves", async () => {
    const bedrooms = { entity: "Listing", field: "bedroomsTotal" } as const;
    const before = await allThatLeaves();
    const after = await changedAlone(
      run,
      marked,
      { ...bedrooms, to: () => ({ bedrooms_total: 2 }) },
      allThatLeaves,
    );
    expect(after.text).not.toBe(before.text);
    expect(after.told).not.toBe(before.told);
    expect(after.log).toBe(before.log);
  });
});

/** Every branch of AC-3 and AC-6 in which the press is refused, or stored and not sent; the last one ends the connection. */
const BRANCHES: [
  what: string,
  expected: number,
  run: () => Promise<{ status: number; body: Pressed }>,
][] = [
  [
    "the price changed before the press",
    409,
    async () => {
      const seen = await d.shown(PERSON.K, [listing]);
      return changed(...PRICE, () => d.press("K", w.conversations.M, [listing], { seen }));
    },
  ],
  ...(
    [
      ["it is not for sale any more", "standard_status = 'Hold'", "standard_status = 'Active'"],
      ["it is not ready any more", "legal_status = null", "legal_status = 'dau-phap-ly'"],
      [
        "it was removed",
        `removed_at = '${REMOVED.at}', removed_by = '${REMOVED.by}'`,
        "removed_at = null, removed_by = null",
      ],
    ] as const
  ).map(
    ([what, sql, back]) =>
      [
        what,
        409,
        async () => {
          const seen = await d.shown(PERSON.K, [listing]);
          return changed(sql, back, () => d.press("K", w.conversations.M, [listing], { seen }));
        },
      ] as (typeof BRANCHES)[number],
  ),
  [
    "the price changes while the message is being stored",
    409,
    async () => {
      const seen = await d.shown(PERSON.K, [listing]);
      d.during(/insert into conversation_cards/, () =>
        rows(w, `update listings set ${PRICE[0]} where id = $1`, [listing]),
      );
      const said = await d.press("K", w.conversations.M, [listing], { seen });
      return changed(PRICE[1], PRICE[1], async () => said);
    },
  ],
  [
    "the price changes while it waits for the service",
    200,
    async () => {
      const said = await d.press("K", w.conversations.M, [listing]);
      await changed(...PRICE, () => listen([said.body.taskId]));
      expect(await deliveryOf(said.body.entryId!), "it went although the unit had changed").toBe(
        "not-sent",
      );
      return said;
    },
  ],
  [
    "«Gửi lại» of a unit that changed",
    409,
    async () => {
      const first = await d.press("K", w.conversations.M, [listing]);
      await rows(w, "delete from messaging_tasks where id = $1", [first.body.taskId]);
      return changed(...PRICE, () => d.again("K", w.conversations.M, first.body.entryId!));
    },
  ],
  ["eleven units", 400, () => d.press("K", w.conversations.M, w.ready.slice(0, 11))],
  [
    "more than 2.000 characters",
    400,
    async () => {
      const units = w.ready.slice(0, 10);
      const long =
        "update company_pending_units set building_text = $2 where id in (select pending_unit_id from listing_pending_units where listing_id = any ($1::uuid[]))";
      await rows(w, long, [units, "T".repeat(80)]);
      const said = await d.press("K", w.conversations.M, units, { words: "a".repeat(1_000) });
      await rows(w, long, [units, null]);
      return said;
    },
  ],
  [
    "the text of the unit comes from the browser",
    400,
    async () =>
      d.post("K", w.conversations.M, {
        ...{ requestId: randomUUID(), listingIds: [listing], words: WORDS, digest: "0".repeat(64) },
        text: marked.secrets.flatMap(({ ways }) => ways).join(" "),
      }),
  ],
  ["the buyer belongs to somebody else", 404, () => d.press("K", w.conversations.Q, [listing])],
  [
    "the database fails, and its message quotes the whole row",
    500,
    async () => {
      const row = marked.secrets.flatMap(({ ways }) => ways).join(", ");
      const text = await d.shown(PERSON.K, [listing]);
      d.during(/messaging_place_task/, () =>
        Promise.reject(
          Object.assign(new Error(`a check failed ${WORDS} ${text.join(" ")}`), {
            ...{ code: "23514", detail: `Failing row contains (${row}).` },
          }),
        ),
      );
      const said = await d.press("K", w.conversations.M, [listing]);
      // Without a line in the log nothing was looked at.
      expect(log).toContain("23514");
      return said;
    },
  ],
  [
    "the brokerage is not connected",
    200,
    async () => {
      await disconnect(w);
      const said = await d.press("K", w.conversations.M, [listing]);
      expect(await deliveryOf(said.body.entryId!), "it waits for a service that is gone").toBe(
        "not-sent",
      );
      return said;
    },
  ],
];

describe("a message that is refused, or stored and not sent", () => {
  it.each(BRANCHES)(
    "%s (%i): the service is told nothing of the unit, the log neither",
    async (what, expected, run) => {
      const last = what === "the brokerage is not connected";
      const { status, body } = await run();
      expect(status, JSON.stringify(body)).toBe(expected);
      if (!last) await listen([body.taskId]);
      nothingLeft();
      expect(
        told.flatMap((answer) => answer.granted ?? []),
        "the service may send a refused message",
      ).toEqual([]);
      // The drawer of whoever pressed gets the text as it is now, by the same rule.
      for (const unit of body.units ?? [])
        if (unit.copyText) expect(seenIn(unit.copyText, marked.secrets)).toEqual([]);
    },
  );
});
