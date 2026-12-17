// @vitest-environment jsdom
// Row 18b, S4-r11 t5 (0056 L2, L3): every way through one request to erase a person, as a table of three axes — how the
// contact was reached, what the server answered, and whether the team lead goes on or stops. Each cell runs the grid over
// the real door and a stand-in server that holds contacts with numbers and follows the rules of contacts-http.ts, so the
// test knows by itself who is left. Every cell asks for two things:
//   1. the screen never says it is done while someone still keeps a number of the person;
//   2. whoever is left is on the grid without anything typed (row 18e: the server marks them and names them in every
//      answer and in the list read again), and the line never asks for a number to be typed. The test then erases them,
//      again and again, and must end with nobody left.
// Reloading the page is not a cell here: the page draws the due rows on its first paint (erase-item.test.tsx, «xoá hết
// người được nhắc»).
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { LABELS, type ConceptCode } from "@/generated/labels";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { SessionRoles } from "@/modules/identity/ui";

import { tallGridViewport } from "../../../../tests/virtual-viewport";
import { CONTACT_TYPES, LEAD_SOURCES, type ContactType, type LeadSource } from "..";

import type { ContactListItem } from "../contacts";

import { CONTACTS_COPY } from "./contacts-copy";
import { httpContactsDoor } from "./contacts-door";
import { ContactsGrid, type ContactsWords } from "./contacts-grid";

const label = (code: string) => LABELS[code as ConceptCode].pref;

const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => "/contacts",
  useSearchParams: () => new URLSearchParams(),
}));

beforeAll(() => {
  tallGridViewport();
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  window.matchMedia ??= ((q: string) => ({
    matches: false,
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  for (const f of [toastMock, toastMock.error, toastMock.success]) f.mockReset();
  window.history.replaceState(null, "", "/");
});

const WORDS: ContactsWords = {
  contact: label("Contact"),
  newContact: label("NewContact"),
  draftBadge: label("DraftBadge"),
  discardDraftQuestion: label("DiscardDraftQuestion"),
  discardDraft: label("DiscardDraft"),
  create: label("CreateContact"),
  save: label("SaveContact"),
  edit: label("Edit"),
  remove: label("RemoveContact"),
  merge: label("MergeContacts"),
  mergeWith: label("MergeContactWith"),
  reveal: label("RevealOwnerPhone"),
  fullName: label("ContactFullName"),
  contactTypes: label("ContactTypes"),
  phones: label("ContactPhones"),
  ownerOf: label("OwnerOfUnits"),
  createdBy: label("CreatedByMember"),
  createdAt: label("OriginalEntryTimestamp"),
  ownerMember: label("ContactOwnerMember"),
  email: label("ContactEmail"),
  leadSource: label("LeadSource"),
  notes: label("ContactNotes"),
  types: Object.fromEntries(CONTACT_TYPES.map((t) => [t, label(t)])) as Record<ContactType, string>,
  leadSources: Object.fromEntries(LEAD_SOURCES.map((s) => [s, label(`LeadSource${s}`)])) as Record<
    LeadSource,
    string
  >,
  erase: label("EraseContactPersonalData"),
  requestedOn: label("EraseRequestedOn"),
};
const DONE = CONTACTS_COPY.erase.done(WORDS.erase!);

/** The numbers of the person whose data is erased, and one of somebody else. */
const [N1, N2, N3, OTHER] = ["0900000011", "0900000012", "0900000013", "0900000022"] as const;
const COLLEAGUE = "[Tên] Đồng nghiệp 02";

type State = "active" | "removed" | "erased";
interface Person {
  id: string;
  numbers: readonly string[];
  state: State;
  version: number;
}
const nameOf = (id: string) => `[Tên] ${id}`;
const itemOf = (p: Person): ContactListItem => ({
  id: p.id,
  fullName: nameOf(p.id),
  contactTypes: ["Seller"],
  phoneTail: p.numbers[0]!.slice(-3),
  phoneCount: p.numbers.length,
  ownerListings: [],
  createdBy: "[Tên] LA",
  createdAt: "2026-12-07T00:00:00.000Z",
  ownerMember: "[Tên] LA",
  ownerMemberId: "m-la",
  email: "",
  leadSource: null,
  notes: "",
  mine: false,
  canReveal: true,
  canEdit: true,
  version: p.version,
});

/** What the server does with the erase of the cell's own contact, the first time; every other erase is answered. */
type Answer = "answered" | "already" | "unread" | "saved meanwhile" | "removed meanwhile";

/**
 * The stand-in server: the rules of contacts-http.ts and migration 049 over a list of people. An erase marks every removed
 * contact that keeps one of the erased contact's numbers or the typed one, with the earlier day; every erase answer and
 * the list name those marked and not erased (`limit` at most, then `more`); the lookup names every removed contact.
 */
function server(people: Person[], limit: number, target: string, answer: Answer) {
  const at = (id: string) => people.find((p) => p.id === id)!;
  const due = new Map<string, string>();
  const erase = (p: Person, body: Record<string, unknown>) => {
    const numbers = new Set([
      ...p.numbers,
      ...(body.phone === undefined ? [] : [String(body.phone)]),
    ]);
    const day = String(body.requestedOn);
    for (const o of people)
      if (o !== p && o.state === "removed" && o.numbers.some((n) => numbers.has(n)))
        if (!due.has(o.id) || due.get(o.id)! > day) due.set(o.id, day);
    due.delete(p.id);
    Object.assign(p, { state: "erased", version: p.version + 1 });
  };
  const dueRows = () => {
    const all = people
      .filter((p) => p.state === "removed" && due.has(p.id))
      .sort((a, b) => due.get(a.id)!.localeCompare(due.get(b.id)!));
    return {
      rows: all.slice(0, limit).map((p) => ({ ...itemOf(p), eraseDueOn: due.get(p.id)! })),
      more: all.length > limit,
      since: all.length > 0 ? due.get(all[0]!.id)! : "",
    };
  };
  let first = true;
  const lookups = { held: [] as (() => void)[], hold: false, refuse: false };
  const lists = { refuse: false };
  const handle = (what: string, body: Record<string, unknown>): [number, unknown] => {
    if (what === "POST /lookup") {
      const digits = String(body.phone);
      const using = people.find((p) => p.state === "active" && p.numbers.includes(digits));
      if (using) return [200, { id: using.id }];
      const removed = people.filter((p) => p.state === "removed" && p.numbers.includes(digits));
      return [
        200,
        removed.length > 0
          ? {
              id: null,
              removed: removed.slice(0, limit).map(itemOf),
              ...(removed.length > limit ? { more: true } : {}),
            }
          : { id: null },
      ];
    }
    const id = /^POST \/([^/]+)\/erase$/.exec(what)?.[1];
    if (!id) {
      const d = dueRows();
      return [
        200,
        {
          contacts: people.filter((p) => p.state === "active").map(itemOf),
          ...(d.rows.length > 0 ? { due: d } : {}),
        },
      ];
    }
    const p = at(id);
    const conflict = (gone?: string): [number, unknown] => [
      409,
      {
        error: "conflict",
        by: COLLEAGUE,
        latest: { version: p.version },
        ...(gone ? { gone } : {}),
      },
    ];
    if (id === target && first) {
      first = false;
      // A colleague's erase of the same contact: it marked the others, as any erase does.
      if (answer === "already") erase(p, { requestedOn: body.requestedOn });
      if (answer === "saved meanwhile") p.version += 1;
      if (answer === "removed meanwhile")
        Object.assign(p, { state: "removed", version: p.version + 1 });
      if (answer === "unread") {
        erase(p, body);
        return [200, {}];
      }
    }
    if (p.state === "erased") return [409, { error: "erased" }];
    if (body.version !== p.version) return conflict(p.state === "removed" ? "removed" : undefined);
    erase(p, body);
    const d = dueRows();
    return [
      200,
      {
        version: p.version,
        ...(d.rows.length > 0 ? { left: d.rows } : {}),
        ...(d.more ? { more: true } : {}),
      },
    ];
  };
  const fetchStub = (async (url: string, init?: RequestInit) => {
    const what = `${init?.method ?? "GET"} ${String(url).replace("/api/v1/contacts", "")}`;
    if (what === "POST /lookup" && lookups.refuse)
      return new Response(JSON.stringify({ error: "too_many" }), { status: 429 });
    if (what.startsWith("GET") && lists.refuse) return new Response(null, { status: 503 });
    const [status, body] = handle(what, init?.body ? JSON.parse(String(init.body)) : {});
    if (what === "POST /lookup" && lookups.hold)
      await new Promise<void>((go) => lookups.held.push(go));
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return {
    fetch: fetchStub,
    lookups,
    lists,
    /** Those who still keep a number of the person whose data is erased. */
    left: () => people.filter((p) => p.state !== "erased" && p.numbers.some((n) => n !== OTHER)),
    begun: () => people.some((p) => p.state === "erased"),
  };
}

const WAYS = {
  "gõ số ra người đang dùng": { typed: true, active: true, next: false },
  "gõ số ra người đã gỡ": { typed: true, active: false, next: false },
  "chọn từ bảng không gõ": { typed: false, active: true, next: false },
  "hộp kế của cùng yêu cầu": { typed: false, active: true, next: true },
} as const;
const ANSWERS = {
  "xoá xong còn người": { answer: "answered", others: 2, limit: 50 },
  "xoá xong hết người": { answer: "answered", others: 0, limit: 50 },
  "đã xoá từ trước": { answer: "already", others: 2, limit: 50 },
  "không đọc được": { answer: "unread", others: 2, limit: 50 },
  "bị từ chối vì bản mới": { answer: "saved meanwhile", others: 2, limit: 50 },
  "chạm trần": { answer: "answered", others: 4, limit: 2 },
} as const;
const ENDINGS = ["đi tiếp", "Thôi", "Esc"] as const;
type Way = keyof typeof WAYS;
type Said = keyof typeof ANSWERS;
type Ending = (typeof ENDINGS)[number];

/** Why a cell cannot happen; the test below counts the cells that run beside these. */
function impossible(way: Way, said: Said, ending: Ending): string | null {
  if (said === "bị từ chối vì bản mới" && (way === "gõ số ra người đã gỡ" || WAYS[way].next))
    return "a removed contact is in no list: nobody edits, merges or removes it, so its version moves with an erase alone, which answers «erased»";
  if (said === "xoá xong hết người" && ending !== "đi tiếp")
    return "no box opens after the last one, so there is nothing to stop";
  return null;
}

/** The people of a cell: the contact it erases has two numbers; someone removed keeps the second one alone. */
function peopleOf(way: Way, said: Said): { people: Person[]; target: string } {
  const { active, next } = WAYS[way];
  const others = ANSWERS[said].others;
  const person = (id: string, numbers: readonly string[], state: State): Person => ({
    id,
    numbers,
    state,
    version: 1,
  });
  const people = [
    person("khac", [OTHER], "active"),
    ...(active ? [person("dang-dung", next ? [N1] : [N1, N2], "active")] : []),
    ...(active && !next ? [] : [person("da-go", [N1, N2], "removed")]),
    ...Array.from({ length: others }, (_, i) => person(`cu-${i + 1}`, [N1], "removed")),
    ...(others > 0 ? [person("so-hai", [N2], "removed")] : []),
  ];
  return { people, target: active && !next ? "dang-dung" : "da-go" };
}

const phoneBox = () =>
  screen.findByRole("textbox", {
    name: `Lọc cột ${WORDS.phones}`,
  }) as Promise<HTMLInputElement>;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const type = async (value: string) => {
  const box = await phoneBox();
  await act(async () => {
    fireEvent.change(box, { target: { value } });
  });
  await settle();
};
const openBox = () => document.querySelector<HTMLElement>('[data-slot="contact-erase"]');
const onGrid = (id: string) =>
  [...document.querySelectorAll("tbody tr")].some((tr) =>
    (tr.textContent ?? "").includes(nameOf(id)),
  );

async function pick(id: string) {
  const more = screen
    .getAllByRole("button", { name: (n: string) => n.includes(nameOf(id)) })
    .find((b) => b.getAttribute("aria-haspopup") === "menu")!;
  await act(async () => {
    fireEvent.click(more);
  });
  const erase = (await screen.findAllByRole("menuitem")).find(
    (el) => el.textContent === WORDS.erase,
  )!;
  await act(async () => {
    fireEvent.click(erase);
  });
  await waitFor(() => expect(openBox()?.textContent ?? "").toContain(nameOf(id)));
}

/** One press of the box's own button, whatever it reads, until its answer is on the screen. */
async function press() {
  const box = openBox()!;
  const button = within(box)
    .getAllByRole("button")
    .find((b) => [WORDS.erase, FRAME_COPY.retry].includes(b.textContent ?? ""))!;
  await act(async () => {
    fireEvent.click(button);
  });
  await settle();
}

async function stop(ending: Ending) {
  const box = openBox()!;
  await act(async () => {
    if (ending === "Esc") fireEvent.keyDown(box, { key: "Escape" });
    else fireEvent.click(within(box).getByRole("button", { name: "Thôi" }));
  });
  await waitFor(() => expect(openBox()).toBeNull());
  await settle();
}

/** Presses on until no box is open. */
async function goOn() {
  for (let i = 0; openBox(); i += 1) {
    expect(i, "the boxes never end").toBeLessThan(12);
    await press();
  }
}

/** Draws the cell's screen over its server; `notes` is each line said, with how many were left when it was. */
function drawCell(people: Person[], limit: number, target: string, answer: Answer) {
  const s = server(people, limit, target, answer);
  const notes: { line: string; left: number }[] = [];
  for (const f of [toastMock, toastMock.error, toastMock.success])
    f.mockImplementation((line: unknown) => {
      notes.push({ line: String(line), left: s.left().length });
    });
  render(
    <SessionRoles roles={["TeamLead"]}>
      <ContactsGrid
        door={httpContactsDoor(people.filter((p) => p.state === "active").map(itemOf), (id) => id, {
          fetch: s.fetch,
          online: () => true,
        })}
        words={WORDS}
        state="ready"
        title={WORDS.contact}
        pageTitle={WORDS.contact}
      />
    </SessionRoles>,
  );
  return { s, notes };
}

/**
 * Row 18e (was: «everyone left is drawn, or the last line asks for a number to be typed», which the test then typed):
 * whoever is left is drawn with nothing typed — all of them, or as many as the server names with the line saying more
 * stay — and no line asks to type a number.
 */
async function follow(s: ReturnType<typeof server>, line: string, limit: number) {
  await waitFor(() =>
    expect(
      s.left().some((p) => onGrid(p.id)),
      `nobody left is drawn: ${s.left().map((p) => p.id)}; «${line}»`,
    ).toBe(true),
  );
  expect(line, "asks to type a number though the server names who is due").not.toMatch(/[Gg]õ /);
  const drawn = s.left().filter((p) => onGrid(p.id)).length;
  expect(drawn, "fewer drawn than the server names").toBe(Math.min(s.left().length, limit));
}

const cells = (Object.keys(WAYS) as Way[]).flatMap((way) =>
  (Object.keys(ANSWERS) as Said[]).flatMap((said) =>
    ENDINGS.map((ending) => ({ way, said, ending })),
  ),
);
const running = cells.filter((c) => !impossible(c.way, c.said, c.ending));

describe("bảng đường đi của một yêu cầu xoá: ai còn lại thì còn trên bảng, hoặc câu nhắc chỉ đúng việc làm được", () => {
  it("the table is whole: 72 cells, 14 of them cannot happen", () => {
    expect(cells).toHaveLength(72);
    expect(running).toHaveLength(58);
  });

  it.each(running)("$way · $said · $ending", async ({ way, said, ending }) => {
    const { people, target } = peopleOf(way, said);
    const { answer, limit } = ANSWERS[said];
    const { s, notes } = drawCell(people, limit, target, answer);
    if (WAYS[way].typed) await type(N1);
    await waitFor(() => expect(onGrid(WAYS[way].active ? "dang-dung" : "da-go")).toBe(true));
    await pick(WAYS[way].active ? "dang-dung" : "da-go");
    if (WAYS[way].next) {
      await press();
      await waitFor(() => expect(openBox()?.textContent ?? "").toContain(nameOf("da-go")));
    }
    await press();
    if (ending === "đi tiếp") await goOn();
    else if (openBox()) await stop(ending);

    // Stopped before anything was erased: the contact is where it was and nothing is claimed.
    if (!s.begun()) {
      expect(onGrid(target)).toBe(true);
      expect(notes).toEqual([]);
      return;
    }
    // What the screen says is followed to the end, as someone who reads it would.
    for (let i = 0; s.left().length > 0; i += 1) {
      expect(i, `never ends: ${s.left().map((p) => p.id)} left`).toBeLessThan(12);
      const line = notes.at(-1)?.line ?? "";
      await follow(s, line, limit);
      await pick(s.left().find((p) => onGrid(p.id))!.id);
      await goOn();
    }
    expect(notes.length).toBeGreaterThan(0);
    expect(notes.filter((n) => n.line === DONE && n.left > 0)).toEqual([]);
  });

  // The other version that moves under an open box: a colleague removed the contact, so it left the list for good. Three
  // doors reach this, and each ends as the table asks; the box itself says which number to type when none was.
  it.each([
    { typed: true, ending: "đi tiếp" },
    { typed: true, ending: "Thôi" },
    { typed: true, ending: "Esc" },
    { typed: false, ending: "đi tiếp" },
    { typed: false, ending: "Thôi" },
    { typed: false, ending: "Esc" },
  ] as const)(
    "đồng nghiệp vừa gỡ liên hệ khi hộp đang mở · đã gõ số: $typed · $ending",
    async ({ typed, ending }) => {
      const { people, target } = peopleOf("gõ số ra người đang dùng", "xoá xong còn người");
      const { s, notes } = drawCell(people, 50, target, "removed meanwhile");
      if (typed) await type(N1);
      await waitFor(() => expect(onGrid(target)).toBe(true));
      await pick(target);
      await press();
      if (ending === "đi tiếp") await goOn();
      else {
        await stop(ending);
        expect(s.begun()).toBe(false);
        if (!typed) {
          expect(notes.map((n) => n.line)).toEqual([CONTACTS_COPY.erase.leftList]);
          await type(N1);
        }
        await waitFor(() => expect(onGrid(target)).toBe(true));
        await pick(target);
        await goOn();
      }
      for (let i = 0; s.left().length > 0; i += 1) {
        expect(i, `never ends: ${s.left().map((p) => p.id)} left`).toBeLessThan(12);
        await follow(s, notes.at(-1)?.line ?? "", 50);
        await pick(s.left().find((p) => onGrid(p.id))!.id);
        await goOn();
      }
      expect(notes.filter((n) => n.line === DONE && n.left > 0)).toEqual([]);
    },
  );

  const three: Person[] = [
    { id: "khac", numbers: [OTHER], state: "active", version: 1 },
    { id: "dang-dung", numbers: [N1, N2, N3], state: "active", version: 1 },
    { id: "so-hai", numbers: [N2], state: "removed", version: 1 },
    { id: "so-ba", numbers: [N3], state: "removed", version: 1 },
  ];
  const copyOf = (people: Person[]) => people.map((p) => ({ ...p }));

  // Nothing tells the screen whose number is typed, so no number typed in between may count as one of the person's. Row
  // 18e: the server marked both holders of the other numbers, so they are drawn without typing (was: «the line says the
  // numbers nobody looked up», owed), and typing other numbers in between takes none of them away.
  it("số của người khác gõ chen giữa không làm màn báo xong khi số thứ ba còn người giữ", async () => {
    const { s, notes } = drawCell(copyOf(three), 50, "dang-dung", "unread");
    await waitFor(() => expect(onGrid("dang-dung")).toBe(true));
    await pick("dang-dung");
    await press();
    await waitFor(() => expect(onGrid("so-hai") && onGrid("so-ba")).toBe(true));
    expect(notes.at(-1)!.line).toMatch(new RegExp(`^${CONTACTS_COPY.erase.thisOne} Còn 2 `));
    await type(OTHER);
    await type(N1);
    await type(N2);
    expect(onGrid("so-hai") && onGrid("so-ba"), "a number typed took a due row away").toBe(true);
    await pick("so-hai");
    await press();
    expect(s.left().map((p) => p.id)).toEqual(["so-ba"]);
    expect(
      notes.filter((n) => n.line === DONE),
      "done while someone is due",
    ).toEqual([]);
    await waitFor(() => expect(openBox()?.textContent ?? "").toContain(nameOf("so-ba")));
    await press();
    await waitFor(() => expect(notes.at(-1)!.line).toBe(DONE));
    expect(s.left()).toEqual([]);
  });

  // The server refuses both reads after an answer that could not be read (thirty lookups a minute, or a lost session):
  // the line says who is due could not be read and how to see them, and «Thử lại» brings them out. Row 18e: was the lookup
  // alone refused; the list read again would draw them now, so it is refused too.
  it("tra lại số trong ô bị từ chối: bảng nói chưa tra được và «Thử lại» đưa người còn lại ra", async () => {
    const people = peopleOf("gõ số ra người đang dùng", "không đọc được");
    const { s, notes } = drawCell(people.people, 50, people.target, "unread");
    await type(N1);
    await waitFor(() => expect(onGrid("dang-dung")).toBe(true));
    await pick("dang-dung");
    s.lookups.refuse = true;
    s.lists.refuse = true;
    await press();
    const retry = await screen.findByRole("button", { name: FRAME_COPY.retry });
    expect(s.left().some((p) => onGrid(p.id))).toBe(false);
    expect(notes.at(-1)!.line).toBe(
      `${CONTACTS_COPY.erase.thisOne} ${CONTACTS_COPY.erase.rereadFailed}`,
    );
    s.lookups.refuse = false;
    s.lists.refuse = false;
    await act(async () => {
      fireEvent.click(retry);
    });
    await waitFor(() => expect(onGrid("cu-1")).toBe(true));
  });

  it("câu trả lời của lần tra cũ về sau lần tra mới thì bỏ: người vừa xoá không hiện lại", async () => {
    const people: Person[] = [
      { id: "khac", numbers: [OTHER], state: "active", version: 1 },
      { id: "da-go", numbers: [N1, N2], state: "removed", version: 1 },
    ];
    const { s } = drawCell(people, 50, "da-go", "answered");
    s.lookups.hold = true;
    await type(N1);
    await type(OTHER);
    await type(N1);
    expect(s.lookups.held).toHaveLength(3);
    const [old, , now] = s.lookups.held;
    await act(async () => now!());
    await waitFor(() => expect(onGrid("da-go")).toBe(true));
    s.lookups.hold = false;
    await pick("da-go");
    await press();
    await waitFor(() => expect(onGrid("da-go")).toBe(false));
    await act(async () => old!());
    await settle();
    expect(onGrid("da-go")).toBe(false);
  });
});
