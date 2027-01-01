// Row hom-nay-dung-khung-chung, AC-9 (evals.yaml E9), signed in, on Postgres, beside the list at 1440: whoever has Today sees a unit
// there exactly as the inventory shows it to them, a unit of their own and one of another's, the owner's number and the photos
// too, compared in what the server sends and not only on the screen. Whoever has no Today gets nothing of the unit in the
// address, and a unit of another brokerage, or none at all, opens for nobody. The owner's whole number is nowhere before it is
// asked for, and asking is kept alike on both. An inventory the page could not read leaves the call as usable as before.
import {
  expect,
  test,
  type Browser,
  type Page,
  type Request,
  type Response,
  type TestInfo,
} from "@playwright/test";

import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { OWNER_COPY } from "../../src/modules/contacts/ui/owner-copy";
import { dungYen } from "../e2e/dung-yen";
import { addPhoto } from "./anh-can-the-gioi";
import {
  as,
  callsOf,
  callSave,
  dueUnits,
  everyOtherReadingFails,
  frame,
  keepNothing,
  openToday,
  pick,
  results,
  rowOf,
  quiet,
} from "./hom-nay-san";
import {
  closeOwner,
  makeWorld,
  openInventory,
  rows,
  type Person,
  type World,
} from "./them-can-san";

test.skip(({ viewport }) => viewport?.width !== 1440, "beside a list, one width");
test.afterAll(closeOwner);

const NOTE = "[Tên] hẹn chiều mai";

/** Today is a list agent's: alone, or with each of the three other roles. */
const WITH_TODAY = {
  "ListAgent alone": ["ListAgent"],
  "ListAgent and BuyerAgent": ["ListAgent", "BuyerAgent"],
  "ListAgent and TeamLead": ["ListAgent", "TeamLead"],
  "ListAgent and CompanyAdmin": ["ListAgent", "CompanyAdmin"],
} as const satisfies Record<string, readonly Role[]>;
type Agent = keyof typeof WITH_TODAY;
const AGENTS = Object.keys(WITH_TODAY) as Agent[];
const WITHOUT_TODAY = ["BuyerAgent", "TeamLead", "CompanyAdmin"] as const satisfies readonly Role[];

/** A unit, and what it says of itself that no other one does: any place it reaches is seen. */
interface Unit {
  id: string;
  price: number;
  legalStatus: string;
  owner: string;
  phone: string;
  contact: string;
}

interface Scene {
  w: World;
  agents: Record<Agent, Person>;
  /** Each of these agents keeps one, due for a call today, with an owner whose number is known and two photos. */
  units: Record<Agent, Unit>;
  /** A list agent of another brokerage, and a unit of theirs. */
  stranger: Person;
  abroad: Unit;
}

async function member(w: World, tag: string, roles: readonly Role[]): Promise<Person> {
  const email = `khung-quyen-${tag.toLowerCase()}-${w.stamp}@example.test`;
  const name = `[Tên] ${tag}`;
  const [made] = await rows<{ id: string }>(
    "insert into identity.users (email, name) values ($1, $2) returning id::text",
    [email, name],
  );
  await rows(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [w.companyId, made!.id, name, [...roles]],
  );
  return { userId: made!.id, email, name };
}

/** Units of these people, the nth with its own price, papers, owner and number. */
async function unitsOf(w: World, keepers: readonly Person[], from: number): Promise<Unit[]> {
  const said = keepers.map((_, i) => ({
    price: 3_217_000_000 + (from + i) * 1_002_000_000,
    legalStatus: `[Tên] giấy riêng số ${from + i}`,
    owner: `[Tên] Chủ căn số ${from + i}`,
    phone: `09000000${11 + from + i}`,
    contact: crypto.randomUUID(),
  }));
  const ids = await dueUnits(
    w,
    said.map(({ price, legalStatus }, i) => ({
      status: "Active" as const,
      price,
      legalStatus,
      keeper: keepers[i]!,
    })),
  );
  for (const [i, unit] of said.entries()) {
    const by = keepers[i]!.userId;
    await rows(
      `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by)
       values ($1, $2, $3, '{Seller}', $4, $4, $5)`,
      [unit.contact, w.companyId, unit.owner, unit.phone, by],
    );
    await rows(
      `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
       values (gen_random_uuid(), $1, $2, $3, 'Seller', $4)`,
      [w.companyId, unit.contact, ids[i], by],
    );
  }
  return said.map((unit, i) => ({ ...unit, id: ids[i]! }));
}

let made: Promise<Scene> | null = null;
const scene = (browser: Browser, info: TestInfo) =>
  (made ??= (async () => {
    const w = await makeWorld(info, "khung-quyen", WITHOUT_TODAY);
    const people: Person[] = [];
    for (const [i, name] of AGENTS.entries())
      people.push(await member(w, `D${i}`, WITH_TODAY[name]));
    const units = await unitsOf(w, people, 0);
    for (const [i, person] of people.entries()) {
      const { context, page } = await as(browser, info, person);
      // One a customer may see and one for the brokerage alone.
      await addPhoto(page, units[i]!.id, "Public");
      await addPhoto(page, units[i]!.id, "Private");
      await context.close();
    }
    const far = await makeWorld(info, "khung-san-khac", ["ListAgent"]);
    await keepNothing(far);
    const stranger = far.people.ListAgent!;
    const [abroad] = await unitsOf(far, [stranger], AGENTS.length);
    const by = <T>(all: readonly T[]) =>
      Object.fromEntries(AGENTS.map((name, i) => [name, all[i]!])) as Record<Agent, T>;
    return { w, agents: by(people), units: by(units), stranger, abroad: abroad! };
  })());

/** What is drawn of the unit in the record frame, under its head: every part, and every button and field by its name. */
const drawn = (page: Page) =>
  frame(page).evaluate((root) =>
    ['[data-slot="record-panel-body"]', '[data-slot="record-panel-foot"]'].flatMap((place) =>
      [...(root.querySelector(place)?.querySelectorAll("*") ?? [])]
        .filter((el) => el.checkVisibility())
        .flatMap((el) => {
          const slot = el.getAttribute("data-slot");
          const isPressed = el.matches("button, a[href], input, textarea, select, [role=combobox]");
          const name =
            el.getAttribute("aria-label") ??
            (el as HTMLInputElement).labels?.[0]?.textContent ??
            el.textContent ??
            "";
          return [
            ...(slot ? [slot] : []),
            ...(isPressed ? [`${el.tagName.toLowerCase()} «${name.trim()}»`] : []),
          ];
        }),
    ),
  );

/** The record is drawn with its photos, which every unit here has. Alike is not enough: two records without theirs are alike too. */
const hasPhotos = (page: Page, at: Screen) =>
  expect(
    frame(page).locator('[data-slot="photo-tile"]').first(),
    `the measure: no photo drawn on ${at}`,
  ).toBeVisible();

/** Every answer has come and is read. Twice: an answer may ask for more. */
async function atRest({ page, heard }: Visit): Promise<void> {
  await heard();
  await quiet(page);
  await heard();
}

/** What a part of the record shows while its own read is on the way. */
const WAITING = [
  '[data-slot="photo-loading"]',
  '[data-slot="owner-loading"]',
  '[data-slot="compare-waiting"]',
  '[data-call-calc="loading"]',
].join(", ");

/**
 * The record once its own reads have come, the same twice in a row. The answers are waited for, and not only the parts that say
 * they wait: to a role that sees the owners of its own units alone, an owner still on the way looks like one that is refused.
 */
async function settled(visit: Visit): Promise<string[]> {
  const { page } = visit;
  await atRest(visit);
  await expect(frame(page).locator(WAITING), "a part of the record still waits").toHaveCount(0);
  await dungYen(page);
  let last = await drawn(page);
  await expect
    .poll(
      async () => {
        const before = last;
        last = await drawn(page);
        return JSON.stringify(before) === JSON.stringify(last);
      },
      { intervals: [300] },
    )
    .toBe(true);
  return last;
}

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
const isObject = (v: Json | undefined): v is { [key: string]: Json } =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** The rows of a reading of a page, as React sends them: `<number>:<json>`; what is not data is left out. */
function rowsIn(body: string): Map<string, Json> {
  const out = new Map<string, Json>();
  for (const line of body.split("\n")) {
    const at = /^([0-9a-f]+):(?=[[{"])/.exec(line);
    if (!at) continue;
    try {
      out.set(at[1]!, JSON.parse(line.slice(at[0].length)) as Json);
    } catch {
      // Words of a page, with line ends of their own.
    }
  }
  return out;
}

/** A value with what it points at in other rows put in its place: the same thing is sent once and named after. */
function whole(value: Json, sent: ReadonlyMap<string, Json>, depth = 0): Json {
  if (depth > 40) return value;
  if (typeof value === "string") {
    const to = /^\$([0-9a-f]+)((?::[^:]+)*)$/.exec(value);
    if (!to || !sent.has(to[1]!)) return value;
    let at: Json | undefined = sent.get(to[1]!);
    for (const step of to[2]!.split(":").slice(1)) {
      if (typeof at === "string") at = whole(at, sent, depth + 1);
      const isElement = Array.isArray(at) && at[0] === "$";
      const key = isElement ? ({ type: 1, key: 2, props: 3 }[step] ?? step) : step;
      at = (at as Record<string | number, Json> | undefined)?.[key];
    }
    return at === undefined ? value : whole(at, sent, depth + 1);
  }
  if (Array.isArray(value)) return value.map((v) => whole(v, sent, depth + 1));
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, whole(v, sent, depth + 1)]));
}

/** What a page was sent of one unit: its record, its row, who keeps it. Each once, however often it is sent. */
function sentOf(body: string, id: string): Record<"record" | "row" | "keeper", Json[]> {
  const sent = rowsIn(body);
  const out = { record: new Set<string>(), row: new Set<string>(), keeper: new Set<string>() };
  const add = (to: Set<string>, value: Json) => to.add(JSON.stringify(whole(value, sent)));
  const look = (value: Json): void => {
    if (Array.isArray(value)) return value.forEach(look);
    if (!isObject(value)) return;
    for (const [name, to] of [
      ["records", out.record],
      ["keepers", out.keeper],
    ] as const) {
      const all = value[name];
      if (isObject(all) && all[id] !== undefined) add(to, all[id]);
    }
    if (value["id"] === id && "Listing.listPrice" in value) add(out.row, value);
    Object.values(value).forEach(look);
  };
  for (const row of sent.values()) look(row);
  const read = (from: Set<string>) => [...from].toSorted().map((text) => JSON.parse(text) as Json);
  return { record: read(out.record), row: read(out.row), keeper: read(out.keeper) };
}

type Screen = "/inventory" | "/";

const WINDOWS_1252 = new Map(
  Array.from({ length: 256 }, (_, byte) => [
    new TextDecoder("windows-1252").decode(Uint8Array.of(byte)),
    byte,
  ]),
);

/**
 * The words of an answer. React's own kind names no charset: the browser hands it over read as windows-1252, every
 * Vietnamese letter garbled, and a search for a name would find nothing whatever was sent. Here it is read back.
 */
async function wordsOf(answer: Response): Promise<string> {
  const text = await answer.text();
  if (/charset/i.test(answer.headers()["content-type"] ?? "")) return text;
  const bytes = Array.from(text, (letter) => WINDOWS_1252.get(letter));
  return bytes.includes(undefined) ? text : Buffer.from(bytes as number[]).toString("utf8");
}

/** What the server sends for one page alone, on the way from the other: the frame around both is not sent again. */
async function sentFor(visit: Visit, screen: Screen, id: string | null): Promise<string> {
  const { page } = visit;
  await visit.leave(() => (screen === "/" ? openInventory(page) : openToday(page)));
  const answer = page.waitForResponse((r) => {
    const headers = r.request().headers();
    return (
      headers["rsc"] === "1" &&
      !headers["next-router-prefetch"] &&
      new URL(r.url()).pathname === screen
    );
  });
  await page.evaluate(
    (to) =>
      (window as unknown as { next: { router: { push(to: string): void } } }).next.router.push(to),
    id ? `${screen}?record=${id}` : screen,
  );
  const body = await wordsOf(await answer);
  expect(body.length, "the measure: nothing was read").toBeGreaterThan(500);
  return body;
}

/** The address the person typed comes back to them; that is not a unit's data. */
const withoutAddress = (body: string, id: string) =>
  body.replace(new RegExp(`record(?:[\\\\"':=]|%22|%3A|%3D)*${id}`, "g"), "");

/** The listings of a brokerage whose code is in `body`. */
async function idsIn(body: string, companyId: string): Promise<string[]> {
  const all = await rows<{ id: string }>("select id::text from listings where company_id = $1", [
    companyId,
  ]);
  return all.map((l) => l.id).filter((id) => body.includes(id));
}
const compact = (text: string) => text.replace(/[\s.\-\u00a0]/g, "").replace(/\+84/g, "0");
/** How often a whole number is in `body`, however it is spaced and with or without the code of the country. */
const times = (body: string, phone: string) => compact(body).split(phone).length - 1;
/** Which of the unit's price, papers, owner and owner's number are in `body`. */
const found = (body: string, unit: Unit) => [
  ...[String(unit.price), unit.legalStatus, unit.owner].filter((mark) => body.includes(mark)),
  ...(times(body, unit.phone) > 0 ? [unit.phone] : []),
];

interface Visit {
  page: Page;
  close: () => Promise<void>;
  /** Goes to another page by its address: what the page before had not read yet by then is cut. */
  leave: (open: () => Promise<void>) => Promise<void>;
  /** The addresses asked for on this visit whose end was never told: neither come, nor cut, nor given up. */
  open: () => string[];
  /** The words of every answer that was cut, or given up by its page: each asked for again by the same person at the same address. */
  again: () => Promise<string>;
  /** Every answer with words in it: the pages, their readings and the calls to /api/v1, once each that was asked for has come. */
  heard: (which?: (r: Request) => boolean) => Promise<string>;
  /** The reads of /api/v1 so far, each address with its answer. */
  reads: () => Promise<Record<string, string>>;
}

/**
 * An address of a file is signed for a while; what it points at is not. The history of a brokerage without one event of its
 * own starts at the moment of the read.
 */
const lasting = (body: string) =>
  body
    .replace(/((?:https?:\/\/|\/)[^"?\s]+)\?[^"\s]*/g, "$1")
    .replace(/"startedOn":"[^"]*"/, '"startedOn":"[the read]"');

/** «So giá» beside the price, only where the frame is wide enough (row 14b): the two lists leave it different widths. */
const BESIDE = ["call-so-gia-compact", "compact-floor", "compact-middle"];

/** The words of a finished request; a redirect and an empty answer have none. */
async function readBody(r: Request): Promise<{ status: number | undefined; text: string }> {
  const answer = await r.response();
  const status = answer?.status();
  const isText = /html|json|x-component/.test(answer?.headers()["content-type"] ?? "");
  const hasBody = status !== undefined && status !== 204 && (status < 300 || status >= 400);
  return { status, text: answer && isText && hasBody ? await wordsOf(answer) : "" };
}

/** The requests whose answers have words in them: a page, its readings and the calls to /api/v1. */
const hasWords = (r: Request) => ["document", "fetch", "xhr"].includes(r.resourceType());

async function visitor(browser: Browser, info: TestInfo, person: Person): Promise<Visit> {
  const { context, page } = await as(browser, info, person);
  const heard: { request: Request; words: Promise<string> }[] = [];
  // The requests in the order they began, and the first one whose answer has to be read: those of a page that was left do not.
  const begun = new Map<Request, number>();
  let kept = 0;
  const cut: Request[] = [];
  const asked = new Set<string>();
  const reads: Promise<[string, string]>[] = [];
  const answered = new Set<string>();
  const readOf = (r: Request) => {
    const { pathname, search } = new URL(r.url());
    return r.method() === "GET" && pathname.startsWith("/api/v1/") ? `${pathname}${search}` : null;
  };
  // The last request to each address whose answer has words in it, and the requests that came or were given up.
  const last = new Map<string, Request>();
  const ended = new Set<Request>();
  page.on("request", (r) => {
    begun.set(r, begun.size);
    const address = readOf(r);
    if (address) asked.add(address);
    if (hasWords(r)) last.set(`${r.method()} ${r.url()}`, r);
  });
  page.on("requestfailed", (r) => {
    ended.add(r);
    if (hasWords(r)) cut.push(r);
  });
  // Finished ones: the first of two mounts of a development build drops its answers unread, and asks the same again.
  page.on("requestfinished", (r) => {
    ended.add(r);
    const body = readBody(r).catch((error: unknown) => {
      // What ends as its page is left or closed is cut, and asked for again; at any other time a read that fails is a failure.
      if (begun.get(r)! >= kept) throw error;
      cut.push(r);
      return { status: undefined, text: "" };
    });
    heard.push({ request: r, words: body.then(({ text }) => text) });
    const address = readOf(r);
    if (!address) return;
    answered.add(address);
    reads.push(body.then(({ status, text }) => [address, `${status} ${lasting(text)}`]));
  });
  return {
    page,
    close: () => {
      kept = Infinity;
      return context.close();
    },
    leave: async (open) => {
      kept = Infinity;
      last.clear();
      await open();
      kept = begun.size;
    },
    open: () => [...begun.keys()].filter((r) => hasWords(r) && !ended.has(r)).map((r) => r.url()),
    again: async () => {
      await Promise.all(heard.map(({ words }) => words));
      const told: string[] = [];
      for (const request of cut) {
        const address = `${request.method()} ${request.url()}`;
        expect(request.method(), `cut, and not to be asked twice: ${address}`).toBe("GET");
        const headers = Object.fromEntries(
          Object.entries(request.headers()).filter(([name]) => /^(accept|rsc|next-.*)$/.test(name)),
        );
        const answer = await page.evaluate(
          ([to, sent]) =>
            fetch(to, { headers: sent, cache: "no-store" }).then(
              async (r) => ({ status: r.status, text: await r.text() }),
              (error: unknown) => ({ status: 0, text: String(error) }),
            ),
          [request.url(), headers] as const,
        );
        const first = (await request.response().catch(() => null))?.status() ?? answer.status;
        expect(answer.status, `cut, and not answered again: ${address}`).toBeGreaterThan(0);
        expect(answer.status, `cut, and answered otherwise: ${address}`).toBe(first);
        told.push(answer.text);
      }
      return told.join("\n");
    },
    heard: async (which = () => true) => {
      await expect
        .poll(() => [...last].filter(([, r]) => !ended.has(r)).map(([address]) => address), {
          message: "asked for, and not come yet",
        })
        .toEqual([]);
      const all = await Promise.all(heard.map(async (h) => ({ ...h, words: await h.words })));
      return all
        .filter(({ request }) => which(request))
        .map(({ words }) => words)
        .join("\n");
    },
    reads: async () => {
      await expect
        .poll(() => [...asked].filter((address) => !answered.has(address)), "reads not answered")
        .toEqual([]);
      return Object.fromEntries(await Promise.all(reads));
    },
  };
}

/** One unit on one screen, as this person gets it. */
async function seenAt(
  browser: Browser,
  info: TestInfo,
  person: Person,
  at: Screen,
  unit: Unit,
  units: readonly Unit[],
) {
  const open = (page: Page, query = "") =>
    at === "/" ? openToday(page, query) : openInventory(page, query);
  // What the page asks for without a record is not the record's.
  const bare = await visitor(browser, info, person);
  await open(bare.page);
  await quiet(bare.page);
  const own = Object.keys(await bare.reads());
  await bare.close();

  const visit = await visitor(browser, info, person);
  const { page } = visit;
  await open(page, `?record=${unit.id}`);
  await expect(frame(page)).toHaveAttribute("data-record-id", unit.id);
  await hasPhotos(page, at);
  const reading = await settled(visit);
  const modes: Record<string, string[]> = { reading };
  let beside = 0;
  let width = 0;
  const edit = frame(page).locator('[data-slot="record-edit"]').first();
  if (await edit.isVisible()) {
    await edit.click();
    await expect(frame(page).locator('[data-slot="record-edit-save"]')).toBeVisible();
    modes["editing"] = await settled(visit);
    await frame(page).locator('[data-slot="record-edit-cancel"]').click();
    await expect(frame(page).locator('[data-slot="record-edit-save"]')).toHaveCount(0);
  }
  const call = frame(page).locator('[data-slot="record-call-open"]');
  if (await call.isVisible()) {
    await call.click();
    await expect(results(page)).toBeVisible();
    const parts = await settled(visit);
    modes["calling"] = parts.filter((part) => !BESIDE.includes(part));
    beside = parts.filter((part) => BESIDE.includes(part)).length;
    width = (await frame(page).boundingBox())!.width;
  }
  const reads = Object.fromEntries(
    Object.entries(await visit.reads()).filter(([address]) => !own.includes(address)),
  );
  const words = [await visit.again(), await visit.heard()].join("\n");
  const phones = units.reduce((sum, { phone }) => sum + times(words, phone), 0);
  await visit.close();
  return { modes, reads, phones, beside, width };
}

const revealsOf = (listing: string) =>
  rows<Record<string, unknown>>(
    `select company_id::text, listing_id::text, contact_id::text, user_id::text,
            (now() - revealed_at < interval '1 minute') as just_now
       from owner_phone_reveals where listing_id = $1 order by revealed_at`,
    [listing],
  );

/** Asks for the owner's whole number in the open record; false where this person sees no owner. */
async function reveal(visit: Visit, at: Screen, unit: Unit): Promise<boolean> {
  const { page } = visit;
  await hasPhotos(page, at);
  await settled(visit);
  const line = page.locator('[data-slot="record-owner"] [data-slot="owner-line"]').first();
  if ((await line.count()) === 0) return false;
  await expect(line).toContainText(unit.owner);
  await line.getByRole("button", { name: OWNER_COPY.moreOn(unit.owner) }).click();
  await page.getByRole("menuitem", { name: label("RevealOwnerPhone") }).click();
  await expect(line.locator('a[href^="tel:"]')).toHaveAttribute("href", `tel:${unit.phone}`);
  // Asking is written down each time: its answer is read here, for it can not be asked for again.
  await visit.heard();
  return true;
}

/** The question for an owner's whole number: the one request whose answer may tell it. */
const isAsking = (r: Request) =>
  r.method() === "POST" && new URL(r.url()).pathname.endsWith("/reveal");

/** Whatever was sent on this visit, read or cut, tells no owner's whole number but that of `asked`, and only to the question for it. */
async function nothingTold(visit: Visit, units: readonly Unit[], asked?: Unit): Promise<void> {
  const toldIn = (words: string, of = units) =>
    of.map(({ phone }) => phone).filter((phone) => times(words, phone) > 0);
  await atRest(visit);
  await expect.poll(visit.open, "asked for, and its end never told").toEqual([]);
  expect(toldIn(await visit.again()), "the whole number, in an answer that was cut").toEqual([]);
  expect(
    toldIn(await visit.heard((r) => !isAsking(r))),
    "the whole number, where nobody asked for it",
  ).toEqual([]);
  expect(
    toldIn(
      await visit.heard(isAsking),
      units.filter((unit) => unit !== asked),
    ),
    "the whole number of another owner than the one asked about",
  ).toEqual([]);
}

for (const name of AGENTS)
  for (const whose of ["their own unit", "another's unit"] as const)
    test(`${name}, ${whose}: Today shows it as the inventory does, owner and photos too`, async ({
      browser,
    }, info) => {
      test.setTimeout(300_000);
      const s = await scene(browser, info);
      const person = s.agents[name];
      const mine = s.units[name];
      const units = Object.values(s.units);
      const isOwn = whose === "their own unit";
      const unit = isOwn ? mine : s.units[AGENTS.find((other) => other !== name)!];

      const there = await seenAt(browser, info, person, "/inventory", unit, units);
      const here = await seenAt(browser, info, person, "/", unit, units);
      // The measure: a whole record, with the reads of its photos and, to whom sees one, its owner.
      expect(there.modes["reading"]!.length).toBeGreaterThan(20);
      expect(Object.keys(there.modes)).toContain("reading");
      if (isOwn) expect(Object.keys(there.modes)).toEqual(["reading", "editing", "calling"]);
      const asked = Object.keys(there.reads).join(" ");
      expect(asked).toContain(`/api/v1/listings/${unit.id}/photos`);
      if (isOwn) expect(asked).toContain(`/api/v1/listings/${unit.id}/owners`);
      if (isOwn)
        expect(
          found(Object.values(there.reads).join("\n"), unit),
          "the measure: an owner who is sent is not seen",
        ).toContain(unit.owner);
      expect(here.modes, "parts, buttons and fields").toEqual(there.modes);
      if (here.beside !== there.beside) {
        const [wide, narrow] = here.width > there.width ? [here, there] : [there, here];
        expect(wide.width, "one width, and two layouts").toBeGreaterThan(narrow.width);
        expect([wide.beside, narrow.beside]).toEqual([BESIDE.length, 0]);
      }
      expect(here.reads, "what the record asks /api/v1 for, and the answers").toEqual(there.reads);
      expect([there.phones, here.phones], "the whole number, before it is asked for").toEqual([
        0, 0,
      ]);

      const visit = await visitor(browser, info, person);
      const { page } = visit;
      const pageThere = await sentFor(visit, "/inventory", unit.id);
      const pageHere = await sentFor(visit, "/", unit.id);
      const sentThere = sentOf(pageThere, unit.id);
      expect(sentThere.record, "the measure: no record in what the inventory sends").toHaveLength(
        1,
      );
      expect(found(pageThere, unit), "the measure: words that are sent are not seen").toEqual(
        expect.arrayContaining([String(unit.price), unit.legalStatus]),
      );
      expect(sentOf(pageHere, unit.id), "the page's data of the unit").toEqual(sentThere);
      expect(
        (await idsIn(withoutAddress(pageHere, unit.id), s.w.companyId)).toSorted(),
        "sent with Today: a unit neither on the list nor in the address",
      ).toEqual([...new Set([mine.id, unit.id])].toSorted());
      const alone = await sentFor(visit, "/", null);
      expect(await idsIn(alone, s.w.companyId)).toEqual([mine.id]);

      const before = await revealsOf(unit.id);
      const mark = {
        company_id: s.w.companyId,
        listing_id: unit.id,
        contact_id: unit.contact,
        user_id: person.userId,
        just_now: true,
      };
      await visit.leave(() => openInventory(page, `?record=${unit.id}`));
      const isShown = await reveal(visit, "/inventory", unit);
      const once = await revealsOf(unit.id);
      expect(once.length - before.length, "asked for on the inventory").toBe(isShown ? 1 : 0);
      await visit.leave(() => openToday(page, `?record=${unit.id}`));
      expect(await reveal(visit, "/", unit), "the owner on one screen only").toBe(isShown);
      const twice = await revealsOf(unit.id);
      expect(twice.length - once.length, "asked for on Today").toBe(isShown ? 1 : 0);
      expect(twice.slice(before.length)).toEqual(isShown ? [mark, mark] : []);
      if (isOwn) expect(isShown, "the keeper sees no owner").toBe(true);
      // The measure of «none before it is asked for»: the same count sees the number once it is.
      if (isShown)
        expect(
          found(await visit.heard(), unit),
          "the measure: a number that is sent is not seen",
        ).toContain(unit.phone);
      await nothingTold(visit, units, unit);
      await visit.close();
    });

for (const role of WITHOUT_TODAY)
  test(`${role} alone: nothing of the unit in the address, and no record asked for`, async ({
    browser,
  }, info) => {
    const s = await scene(browser, info);
    const unit = s.units[AGENTS[0]!];
    const visit = await visitor(browser, info, s.w.people[role]!);
    const { page } = visit;
    await openToday(page, `?record=${unit.id}`);
    await expect(page.locator('[data-slot="today-list"]')).toBeVisible();
    await quiet(page);
    await expect(frame(page)).toHaveCount(0);
    // The search of the frame around every page knows each unit by its code; nothing more of it is in any answer.
    expect(found(await visit.heard(), unit), "sent with the page").toEqual([]);
    expect(Object.keys(await visit.reads()).filter((a) => a.includes("/listings/"))).toEqual([]);
    const sent = await sentFor(visit, "/", unit.id);
    expect(await idsIn(withoutAddress(sent, unit.id), s.w.companyId), "sent: a unit").toEqual([]);
    expect(sentOf(sent, unit.id)).toEqual({ record: [], row: [], keeper: [] });
    expect(found(sent, unit)).toEqual([]);
    await expect(frame(page)).toHaveCount(0);
    // The measure: the same count finds the price where this same person does see it.
    const there = await sentFor(visit, "/inventory", unit.id);
    expect(found(there, unit)).toEqual(
      expect.arrayContaining([String(unit.price), unit.legalStatus]),
    );
    // The record begins its own reads only once it is drawn, more than half a second after the page's answer.
    await expect(frame(page)).toHaveAttribute("data-record-id", unit.id);
    await hasPhotos(page, "/inventory");
    await nothingTold(visit, Object.values(s.units));
    await visit.close();
  });

/** Nothing opens at this address for this person, and no answer says a word of the unit. */
async function opensNothing(browser: Browser, info: TestInfo, who: Person, id: string, of?: Unit) {
  const visit = await visitor(browser, info, who);
  await openToday(visit.page, `?record=${id}`);
  await expect(visit.page.locator('[data-slot="today-list"]')).toBeVisible();
  await quiet(visit.page);
  await expect(frame(visit.page), id).toHaveCount(0);
  if (of) expect(found(await visit.heard(), of), id).toEqual([]);
  const asked = Object.keys(await visit.reads());
  expect(asked.filter((address) => address.includes(id))).toEqual([]);
  await visit.close();
}

for (const name of [...AGENTS, ...WITHOUT_TODAY.map((role) => `${role} alone` as const)])
  test(`${name}: a unit of another brokerage, and a code of none, open nothing`, async ({
    browser,
  }, info) => {
    const s = await scene(browser, info);
    const who = AGENTS.includes(name as Agent)
      ? s.agents[name as Agent]
      : s.w.people[name.replace(" alone", "") as Role]!;
    await opensNothing(browser, info, who, s.abroad.id, s.abroad);
    await opensNothing(browser, info, who, crypto.randomUUID());
    await opensNothing(browser, info, who, "khong-phai-ma");
  });

test("a list agent of another brokerage: the unit in the address opens nothing", async ({
  browser,
}, info) => {
  const s = await scene(browser, info);
  const unit = s.units[AGENTS[0]!];
  await opensNothing(browser, info, s.stranger, unit.id, unit);
});

test("an inventory that could not be read: the call opens in the frame, and is kept once", async ({
  browser,
}, info) => {
  test.setTimeout(240_000);
  const w = await makeWorld(info, "khung-hong", ["ListAgent"]);
  await keepNothing(w);
  const [id, next] = await dueUnits(w, [{ status: "Active" }, { status: "Active" }]);
  const { context, page } = await as(browser, info, w.people.ListAgent!);
  const mend = await everyOtherReadingFails(w);
  try {
    const unread = page.locator('[data-slot="record-unread"]');
    let isIt = false;
    for (let turn = 0; turn < 40 && !isIt; turn += 1) {
      await openToday(page);
      if ((await rowOf(page, id!).count()) === 0) continue;
      await rowOf(page, id!).getByRole("button").first().click();
      await expect(results(page)).toBeVisible();
      isIt = (await unread.count()) > 0;
    }
    expect(isIt, "the scene: no page with its list and without the inventory").toBe(true);
    await expect(frame(page).locator('[data-slot="call-result"]')).toHaveCount(1);
    await expect(results(page), "another place for the call").toHaveCount(1);
    await expect(unread.getByRole("button")).toBeVisible();
    await mend();

    // Saved as it stands, without the unit's details.
    await pick(page, "Active", "PriceKept");
    await callSave(page).click();
    await expect(frame(page)).toHaveCount(0);
    const calls = await callsOf(id!);
    expect(calls.length, `owner_calls: ${calls.length} dòng khi không đọc được Bảng hàng`).toBe(1);
    expect(calls[0]).toMatchObject({ outcome: "PriceKept", caller: w.people.ListAgent!.userId });

    // The next unit of the same page: once read again its details come, and what was typed stays.
    await rowOf(page, next!).getByRole("button").first().click();
    await expect(unread).toBeVisible();
    await page.locator('[data-call-field="note"]').fill(NOTE);
    await unread.getByRole("button").click();
    await expect(unread, "read again, and still without its details").toHaveCount(0);
    await expect(page.locator('[data-slot="call-tabs"]')).toBeVisible();
    await expect(page.locator('[data-call-field="note"]')).toHaveValue(NOTE);
  } finally {
    await mend();
    await context.close();
  }
});
