// @vitest-environment jsdom
// Row 18f (dong-hop-xoa-ca-lop, AC-1–AC-5, AC-7, AC-8; E1–E5, E7, E8): the table of closing the erase dialog, over the
// real Contacts grid, the real browser door and a stand-in server with the rules of contacts-http.ts. Written before
// the code (wiki/decisions/0056-luat-cham-bai-do.md L3): way of closing × fate of the send × whether the question
// «erased?» (GET …/erase) is answered, counted before it runs, each impossible cell with its reason. Every running cell
// compares three things with design D3: the lines said, word for word; whether the list and who is due are read again
// after the box closed; and the grid (the contact gone when it was erased, the due rows dim). Run on main by
// _acceptance/dong-hop-xoa-ca-lop/rang/do-tren-main.mjs: every running cell is red there except those in GIONG_MAIN.
// Find it again: npx vitest run src/modules/contacts/ui/dong-hop-xoa.test.tsx -t "bảng đóng hộp"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { LABELS, type ConceptCode } from "@/generated/labels";
import { SessionRoles } from "@/modules/identity/ui";

import { tallGridViewport } from "../../../../tests/virtual-viewport";
import { CONTACT_TYPES, LEAD_SOURCES, type ContactType, type LeadSource } from "..";

import type { ContactListItem } from "../contacts";

import { CONTACTS_COPY } from "./contacts-copy";
import { ContactsGrid, type ContactsWords } from "./contacts-grid";
import { httpContactsDoor } from "./contacts-door";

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
  toastMock.mockClear();
  toastMock.error.mockClear();
  toastMock.success.mockClear();
});

const said = () =>
  [...toastMock.mock.calls, ...toastMock.error.mock.calls, ...toastMock.success.mock.calls].map(
    (c) => String(c[0]),
  );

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
const VERB = WORDS.erase!;

// The lines, written here from the design and the owner's words (Hỏi-2, Hỏi-3), not read from the code under test.
const DONE = `Đã ${VERB.toLocaleLowerCase("vi")} theo yêu cầu.`;
const THIS_ONE = CONTACTS_COPY.erase.thisOne;
const ALREADY = CONTACTS_COPY.erase.already(VERB);
const NOT_ERASED = "Chưa xoá tên và số của liên hệ này.";
const UNKNOWN =
  "Chưa rõ đã xoá chưa vì máy chủ không trả lời. Tải lại trang: dòng còn trên danh sách là chưa xoá.";
const unfinished = (left: number, more: boolean, since: string) =>
  CONTACTS_COPY.erase.unfinished({ left, more, since });

// ---- The table ----

const MOMENTS = ["sau câu trả lời", "lúc còn treo", "lúc đang hỏi"] as const;
const CLOSES = ["Thôi", "Esc", "Đóng", "bấm ra ngoài"] as const;
type Close = (typeof CLOSES)[number];
type Moment = (typeof MOMENTS)[number] | "chờ trong hộp" | "trước khi gửi";
interface Way {
  name: string;
  moment: Moment;
  close: Close;
}
const WAYS: readonly Way[] = [
  // Wait in the box: press «Xoá»; when the box stays open with a line, «Thôi».
  { name: "chờ trong hộp", moment: "chờ trong hộp", close: "Thôi" },
  ...MOMENTS.flatMap((moment) =>
    CLOSES.map((close) => ({ name: `${close} ${moment}`, moment, close })),
  ),
];
const BEFORE: readonly Way[] = CLOSES.map((close) => ({
  name: `${close} trước khi gửi`,
  moment: "trước khi gửi" as const,
  close,
}));

/**
 * What the server does with the first erase of L. `erases`: it empties L. `others`: removed contacts keeping L's number,
 * marked by the erase. `asks`: the answer is lost or failed, so the box asks GET …/erase.
 */
const FATES = {
  "xoá xong · hết người": { erases: true, others: 0, asks: false },
  "xoá xong · còn người": { erases: true, others: 1, asks: false },
  "xoá xong · chạm trần": { erases: true, others: 3, asks: false },
  "xoá xong · câu trả lời không đọc được": { erases: true, others: 1, asks: false },
  "mất · đã xoá · hết người": { erases: true, others: 0, asks: true },
  "mất · đã xoá · còn người": { erases: true, others: 1, asks: true },
  "mất trên đường đi · chưa xoá": { erases: false, others: 1, asks: true },
  "lỗi máy chủ · chưa xoá": { erases: false, others: 1, asks: true },
  "bản mới": { erases: false, others: 1, asks: false },
  "đã xoá từ trước": { erases: false, others: 0, asks: false },
  "hết phiên": { erases: false, others: 1, asks: false },
  "không quyền": { erases: false, others: 1, asks: false },
  "mất mạng trước khi gửi": { erases: false, others: 1, asks: false },
} as const;
type FateKey = keyof typeof FATES;
const FATE_KEYS = Object.keys(FATES) as FateKey[];
const CHECKS = ["phép hỏi trả lời", "phép hỏi không trả lời"] as const;
type Check = (typeof CHECKS)[number] | undefined;
/** The server names at most this many due contacts in one answer (the 50 of 18b, small here). */
const LIMIT = 2;

interface Cell {
  name: string;
  way: Way;
  fate: FateKey;
  check: Check;
  impossible?: string;
}

function reasonImpossible(way: Way, fate: FateKey, check: Check): string | undefined {
  const f = FATES[fate];
  if (way.moment === "sau câu trả lời" && f.erases && !f.asks)
    return "hộp đã tự đóng khi lần xoá xong";
  if (way.moment === "sau câu trả lời" && f.erases && check === "phép hỏi trả lời")
    return "phép hỏi nói đã xoá thì hộp tự đóng";
  if (way.moment === "sau câu trả lời" && fate === "đã xoá từ trước")
    return "câu «đã xoá từ trước» đóng hộp và lưới tự nói (18b)";
  if (way.moment === "lúc còn treo" && fate === "mất mạng trước khi gửi")
    return "không có lần gửi nào đang đi";
  if (way.moment === "lúc đang hỏi" && !f.asks) return "kết cục này không có phép hỏi";
  return undefined;
}

function cells(): Cell[] {
  const out: Cell[] = [];
  for (const way of WAYS)
    for (const fate of FATE_KEYS)
      for (const check of FATES[fate].asks ? CHECKS : [undefined]) {
        const impossible = reasonImpossible(way, fate, check);
        out.push({
          name: [way.name, fate, check].filter(Boolean).join(" · "),
          way,
          fate,
          check,
          ...(impossible ? { impossible } : {}),
        });
      }
  for (const way of BEFORE)
    out.push({
      name: `${way.name} · chưa gửi`,
      way,
      fate: "mất mạng trước khi gửi",
      check: undefined,
    });
  return out;
}

/** What design D3 says the screen does after a cell: lines, a read of the list after the close, the grid. */
interface Expected {
  lines: (day: string) => string[];
  reread: boolean;
  /** L left the grid: its erase went through, now or before. */
  gone: boolean;
  /** Dim rows of those due. */
  muted: number;
  /** The box of the next contact of the request opened instead of a line (18b). */
  next?: true;
}

function expected(c: Cell): Expected {
  const f = FATES[c.fate];
  const erased = f.erases;
  const due = erased ? f.others : 0;
  const shown = Math.min(due, LIMIT);
  const left = (head: string) => (day: string) =>
    due > 0 ? [`${head} ${unfinished(shown, due > LIMIT, day)}`] : [head];
  const doneOrLeft = (day: string) =>
    due > 0 ? [`${THIS_ONE} ${unfinished(shown, due > LIMIT, day)}`] : [DONE];
  const quiet: Expected = { lines: () => [], reread: false, gone: false, muted: 0 };
  const moment = c.way.moment;
  if (moment === "trước khi gửi") return quiet;
  const open = moment === "chờ trong hộp" || moment === "sau câu trả lời";
  if (c.check === "phép hỏi không trả lời")
    return { lines: left(UNKNOWN), reread: true, gone: erased, muted: shown };
  if (erased && !f.asks && moment === "chờ trong hộp") {
    // The box closes by itself: one erased contact said done; others due open the next box (18b, 18e).
    if (c.fate === "xoá xong · hết người") return { ...quiet, lines: () => [DONE], gone: true };
    if (c.fate === "xoá xong · câu trả lời không đọc được")
      return { lines: doneOrLeft, reread: true, gone: true, muted: shown };
    return { lines: () => [], reread: false, gone: true, muted: shown, next: true };
  }
  if (erased) return { lines: doneOrLeft, reread: true, gone: true, muted: shown };
  if (c.fate === "đã xoá từ trước")
    return { lines: () => [ALREADY], reread: true, gone: true, muted: 0 };
  if (open) return quiet;
  return { lines: () => [NOT_ERASED], reread: true, gone: false, muted: 0 };
}

/**
 * Cells whose behaviour on main is already the one design D3 asks for, and why: every other running cell must be red on
 * main (rang/do-tren-main.mjs).
 */
export const GIONG_MAIN: Record<string, string> = {
  "chờ trong hộp · xoá xong · hết người":
    "lần xoá trả lời đủ: hộp tự đóng và nói như 18b, 18e — không có lần đóng nào để sửa",
  "chờ trong hộp · xoá xong · còn người":
    "lần xoá trả lời đủ: hộp tự đóng và nói như 18b, 18e — không có lần đóng nào để sửa",
  "chờ trong hộp · xoá xong · chạm trần":
    "lần xoá trả lời đủ: hộp tự đóng và nói như 18b, 18e — không có lần đóng nào để sửa",
  "chờ trong hộp · xoá xong · câu trả lời không đọc được":
    "câu trả lời không đọc được mà lần xoá đã qua: 18e đã đọc lại người đến hạn và nói «Đã xoá liên hệ này»",
  "chờ trong hộp · bản mới":
    "máy chủ từ chối và hộp ở lại nói vì sao: hành vi 18b, chưa có lần đóng nào",
  "chờ trong hộp · hết phiên":
    "máy chủ từ chối và hộp ở lại nói vì sao: hành vi 18b, chưa có lần đóng nào",
  "chờ trong hộp · không quyền":
    "máy chủ từ chối và hộp ở lại nói vì sao: hành vi 18b, chưa có lần đóng nào",
  "chờ trong hộp · đã xoá từ trước": "câu «đã xoá từ trước» đóng hộp và lưới tự nói, như 18b",
  "chờ trong hộp · mất mạng trước khi gửi":
    "không có mạng thì không gửi, hộp ở lại nói vì sao: hành vi 18b",
  "Thôi sau câu trả lời · bản mới":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "Thôi sau câu trả lời · hết phiên":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "Thôi sau câu trả lời · không quyền":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "Thôi sau câu trả lời · mất mạng trước khi gửi":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "Esc sau câu trả lời · bản mới":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "Esc sau câu trả lời · hết phiên":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "Esc sau câu trả lời · không quyền":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "Esc sau câu trả lời · mất mạng trước khi gửi":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "Đóng sau câu trả lời · bản mới":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "Đóng sau câu trả lời · hết phiên":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "Đóng sau câu trả lời · không quyền":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "Đóng sau câu trả lời · mất mạng trước khi gửi":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "bấm ra ngoài sau câu trả lời · bản mới":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "bấm ra ngoài sau câu trả lời · hết phiên":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "bấm ra ngoài sau câu trả lời · không quyền":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "bấm ra ngoài sau câu trả lời · mất mạng trước khi gửi":
    "hộp đã nói lời từ chối trước khi đóng: đóng giữ yên, không đọc lại (D3 «đã nói thì giữ»), như 18b",
  "Thôi lúc còn treo · xoá xong · hết người":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "Thôi lúc còn treo · xoá xong · còn người":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "Thôi lúc còn treo · xoá xong · chạm trần":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "Thôi lúc còn treo · xoá xong · câu trả lời không đọc được":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "Esc lúc còn treo · xoá xong · hết người":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "Esc lúc còn treo · xoá xong · còn người":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "Esc lúc còn treo · xoá xong · chạm trần":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "Esc lúc còn treo · xoá xong · câu trả lời không đọc được":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "Đóng lúc còn treo · xoá xong · hết người":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "Đóng lúc còn treo · xoá xong · còn người":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "Đóng lúc còn treo · xoá xong · chạm trần":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "Đóng lúc còn treo · xoá xong · câu trả lời không đọc được":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "bấm ra ngoài lúc còn treo · xoá xong · hết người":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "bấm ra ngoài lúc còn treo · xoá xong · còn người":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "bấm ra ngoài lúc còn treo · xoá xong · chạm trần":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "bấm ra ngoài lúc còn treo · xoá xong · câu trả lời không đọc được":
    "lần xoá trả lời được sau khi hộp đóng: 18e (S4-r3, S4-r4) đã chờ lần gửi xong rồi mới đọc lại và nói",
  "Thôi trước khi gửi · chưa gửi": "chưa gửi gì: đóng không gửi, không đọc lại — lời hứa 18b",
  "Esc trước khi gửi · chưa gửi": "chưa gửi gì: đóng không gửi, không đọc lại — lời hứa 18b",
  "Đóng trước khi gửi · chưa gửi": "chưa gửi gì: đóng không gửi, không đọc lại — lời hứa 18b",
  "bấm ra ngoài trước khi gửi · chưa gửi":
    "chưa gửi gì: đóng không gửi, không đọc lại — lời hứa 18b",
};

// ---- The stand-in server ----

const item = (id: string, over: Partial<ContactListItem> = {}): ContactListItem => ({
  id,
  fullName: `[Tên] ${id}`,
  contactTypes: ["Seller"],
  phoneTail: "011",
  phoneCount: 1,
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
  version: 1,
  ...over,
});

interface Person {
  id: string;
  state: "active" | "removed" | "erased";
  version: number;
}

/** A gate a request waits at until the cell opens it. */
function gate() {
  let open = () => {};
  const shut = new Promise<void>((r) => (open = r));
  return { shut, open };
}

/** A broken server for the break test: `noCheck` drops the question GET …/erase (G-1812-8, condition 4). */
interface Broken {
  noCheck?: boolean;
}

function scene(c: Cell, broken: Broken = {}) {
  const f = FATES[c.fate];
  const people: Person[] = [
    {
      id: "L",
      state: c.fate === "đã xoá từ trước" ? "erased" : "active",
      version: c.fate === "bản mới" ? 2 : 1,
    },
    { id: "khac", state: "active", version: 1 },
    ...Array.from({ length: f.others }, (_, i) => ({
      id: `r${i + 1}`,
      state: "removed" as const,
      version: 1,
    })),
  ];
  const due = new Map<string, string>();
  const sent: string[] = [];
  let day = "";
  let online = true;
  const post = gate();
  const ask = gate();
  const held = { post: c.way.moment === "lúc còn treo", ask: c.way.moment === "lúc đang hỏi" };
  const at = (id: string) => people.find((p) => p.id === id)!;
  const erase = () => {
    for (const p of people) if (p.state === "removed") due.set(p.id, day);
    Object.assign(at("L"), { state: "erased", version: at("L").version + 1 });
  };
  const dueRows = () => {
    const all = people.filter((p) => p.state === "removed" && due.has(p.id));
    return {
      rows: all.slice(0, LIMIT).map((p) => ({ ...item(p.id), eraseDueOn: due.get(p.id)! })),
      more: all.length > LIMIT,
      since: day,
    };
  };
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
  const lost = () => {
    throw new TypeError("Failed to fetch");
  };
  const fetchStub = (async (url: string, init?: RequestInit) => {
    const what = `${init?.method ?? "GET"} ${String(url).replace("/api/v1/contacts", "")}`;
    sent.push(what);
    if (what === "POST /L/erase") {
      day = String((JSON.parse(String(init!.body)) as { requestedOn: string }).requestedOn);
      if (held.post) await post.shut;
      if (c.fate === "đã xoá từ trước") return json(409, { error: "erased" });
      if (c.fate === "bản mới")
        return json(409, { error: "conflict", by: "[Tên] Đồng nghiệp 02", latest: { version: 2 } });
      if (c.fate === "hết phiên") return json(401, { error: "unauthorized" });
      if (c.fate === "không quyền") return json(403, { error: "forbidden" });
      if (c.fate === "lỗi máy chủ · chưa xoá") return json(500, { error: "server-error" });
      if (c.fate === "mất trên đường đi · chưa xoá") return lost();
      erase();
      if (f.asks) return lost();
      if (c.fate === "xoá xong · câu trả lời không đọc được") return json(200, {});
      const d = dueRows();
      return json(200, {
        version: at("L").version,
        ...(d.rows.length ? { left: d.rows } : {}),
        ...(d.more ? { more: true } : {}),
      });
    }
    if (what === "GET /L/erase") {
      if (broken.noCheck) return json(404, { error: "not-found" });
      if (held.ask) await ask.shut;
      if (c.check === "phép hỏi không trả lời") return lost();
      return json(200, { erased: at("L").state === "erased" });
    }
    if (what === "GET ") {
      const d = dueRows();
      return json(200, {
        contacts: people
          .filter((p) => p.state === "active")
          .map((p) => item(p.id, { version: p.version })),
        ...(d.rows.length ? { due: d } : {}),
      });
    }
    return json(404, { error: "not-found" });
  }) as unknown as typeof fetch;
  const door = httpContactsDoor([item("L"), item("khac")], (id) => id, {
    fetch: fetchStub,
    online: () => online,
  });
  return {
    door,
    sent,
    day: () => day,
    offline: () => void (online = false),
    release: () => {
      post.open();
      ask.open();
    },
  };
}

function draw(door: ReturnType<typeof httpContactsDoor>) {
  return render(
    <SessionRoles roles={["TeamLead"]}>
      <ContactsGrid
        door={door}
        words={WORDS}
        state="ready"
        title={label("Contact")}
        pageTitle={label("Contact")}
      />
    </SessionRoles>,
  );
}

const box = () => document.querySelector<HTMLElement>('[data-slot="contact-erase"]');

async function openErase(name: string) {
  const more = await screen.findAllByRole("button", { name: (n: string) => n.includes(name) });
  await act(async () => {
    fireEvent.click(more.find((b) => b.getAttribute("aria-haspopup") === "menu")!);
  });
  const items = await screen.findAllByRole("menuitem");
  await act(async () => {
    fireEvent.click(items.find((el) => el.textContent === VERB)!);
  });
  await waitFor(() => expect(box()?.textContent ?? "").toContain(name));
}

async function closeBy(how: Close) {
  const b = box()!;
  await act(async () => {
    if (how === "Thôi") fireEvent.click(within(b).getByRole("button", { name: "Thôi" }));
    else if (how === "Esc") fireEvent.keyDown(b, { key: "Escape" });
    else if (how === "Đóng") fireEvent.click(within(b).getByRole("button", { name: "Đóng" }));
    else {
      // A press outside the box, as Base UI hears it: on the backdrop.
      const outside =
        document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]') ?? document.body;
      fireEvent.pointerDown(outside);
      fireEvent.mouseDown(outside);
      fireEvent.pointerUp(outside);
      fireEvent.mouseUp(outside);
      fireEvent.click(outside);
    }
  });
  await waitFor(() => expect(box()).toBeNull());
}

const settle = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 30));
  });

/** Runs a cell on the screen; answers what the screen did. */
async function run(c: Cell, broken: Broken = {}) {
  const s = scene(c, broken);
  draw(s.door);
  await openErase("[Tên] L");
  const press = () =>
    act(async () => {
      fireEvent.click(within(box()!).getByRole("button", { name: VERB }));
    });
  let closedAt: number;
  const moment = c.way.moment;
  if (moment === "trước khi gửi") {
    closedAt = s.sent.length;
    await closeBy(c.way.close);
  } else {
    if (c.fate === "mất mạng trước khi gửi") s.offline();
    await press();
    if (moment === "lúc còn treo") {
      await waitFor(() => expect(s.sent).toContain("POST /L/erase"));
      closedAt = s.sent.length;
      await closeBy(c.way.close);
      s.release();
    } else if (moment === "lúc đang hỏi") {
      await waitFor(() => expect(s.sent).toContain("GET /L/erase"));
      closedAt = s.sent.length;
      await closeBy(c.way.close);
      s.release();
    } else {
      // Wait for the answer (and the question after a lost one) to be heard: the box closes by itself, or shows a line.
      await waitFor(() => {
        const b = box();
        expect(
          !b ||
            b.querySelector('[role="alert"], [data-slot="form-error"]') !== null ||
            !b.textContent?.includes("Đang gửi"),
        ).toBe(true);
      });
      await settle();
      // The box closed by itself, or stays open with a line: a read of the list counts once the send and the question
      // after it settled, whichever closed the box.
      const last = Math.max(
        s.sent.lastIndexOf("POST /L/erase"),
        s.sent.lastIndexOf("GET /L/erase"),
      );
      closedAt = last + 1;
      if (box()?.textContent?.includes("[Tên] L")) {
        // Still open with a line: what the box read while open (a conflict reads the latest) is not a read after the close.
        closedAt = s.sent.length;
        await closeBy(c.way.close);
      }
    }
  }
  await settle();
  await settle();
  const after = s.sent.slice(Math.max(closedAt, 0));
  const rows = [...document.querySelectorAll("tbody tr")];
  return {
    lines: said(),
    reread: after.includes("GET "),
    gone: document.querySelector('[data-record-open="L"]') === null,
    muted: rows.filter((tr) => tr.querySelector("[data-row-muted]")).length,
    next: (box()?.textContent ?? "").includes("[Tên] r1"),
    day: s.day(),
  };
}

const ALL = cells();
const IMPOSSIBLE = ALL.filter((c) => c.impossible);
const RUNNING = ALL.filter((c) => !c.impossible);

describe("bảng đóng hộp", () => {
  it(`bảng đóng hộp đủ ô: ${ALL.length} ô, ${IMPOSSIBLE.length} không thể, ${RUNNING.length} chạy`, () => {
    expect(ALL.length, "not 225 cells").toBe(225);
    for (const c of IMPOSSIBLE)
      expect(c.impossible?.trim(), `impossible cell without a reason: ${c.name}`).not.toBe("");
    expect(IMPOSSIBLE.length, "not 68 impossible cells").toBe(68);
    expect(RUNNING.length, "not 157 running cells").toBe(157);
    expect(new Set(ALL.map((c) => c.name)).size, "two cells share a name").toBe(225);
    for (const name of Object.keys(GIONG_MAIN))
      expect(
        RUNNING.some((c) => c.name === name),
        `GIONG_MAIN names no running cell: ${name}`,
      ).toBe(true);
  });

  it.each(RUNNING.map((c) => [c.name, c] as const))("%s", async (_name, c) => {
    const want = expected(c);
    const got = await run(c);
    // One comparison of everything the screen did, so a red cell shows each difference at once.
    const { day: _day, ...seen } = got;
    expect(seen, c.name).toEqual({
      lines: want.lines(got.day),
      reread: want.reread,
      gone: want.gone,
      muted: want.muted,
      next: want.next === true,
    });
  });
});

// AC-8: the four ways of closing give the same lines and the same reads in every column of the table.
describe("bảng đóng hộp — bốn đường đóng", () => {
  it("bốn đường đóng: for each moment and fate, Thôi, Esc, «Đóng» and a press outside expect the same", () => {
    for (const moment of [...MOMENTS, "trước khi gửi"] as const)
      for (const fate of FATE_KEYS)
        for (const check of [undefined, ...CHECKS]) {
          const group = RUNNING.filter(
            (c) => c.way.moment === moment && c.fate === fate && c.check === check,
          );
          if (group.length === 0) continue;
          expect(group.map((c) => c.way.close).sort(), `${moment} · ${fate}`).toEqual(
            [...CLOSES].sort(),
          );
          const seen = new Set(
            group.map((c) => JSON.stringify({ ...expected(c), lines: expected(c).lines("d") })),
          );
          expect(seen.size, `${moment} · ${fate} · ${String(check)}`).toBe(1);
        }
  });
});

// G-1812-8, condition 4 (E1): without the question «erased?» on the server the root cell goes red.
describe("bảng đóng hộp — bản phá thử", () => {
  it("a server without GET …/erase → the root cell red: expected notice Đã xoá, got Chưa rõ", async () => {
    // The root cell: the answer lost, the erase went through, nobody else due; the box asks and closes by itself.
    const root = RUNNING.find(
      (c) => c.name === "chờ trong hộp · mất · đã xoá · hết người · phép hỏi trả lời",
    );
    expect(root, "the root cell is not in the table").toBeDefined();
    const want = expected(root!).lines("");
    expect(want, "the root cell no longer expects done").toEqual([DONE]);
    let message = "";
    try {
      const got = await run(root!, { noCheck: true });
      if (got.lines[0] !== DONE)
        throw new Error(`expected notice Đã xoá, got ${(got.lines[0] ?? "nothing").slice(0, 7)}`);
    } catch (err) {
      message = (err as Error).message;
    }
    console.log(`bản phá thử → ${message}`);
    expect(message, "the broken server stayed green").toContain(
      "expected notice Đã xoá, got Chưa rõ",
    );
  });
});

// G-1812-15: the four cells «… sau câu trả lời · đã xoá từ trước» are impossible because the box closes by itself when
// the server answers «erased before» (18b): proved here by a run, not by words. Nobody presses anything after «Xoá».
describe("bảng đóng hộp — ô không thể", () => {
  it("đã xoá từ trước: the box closes by itself, with no press, and the grid says it once", async () => {
    const c = RUNNING.find((x) => x.name === "chờ trong hộp · đã xoá từ trước")!;
    const s = scene(c);
    draw(s.door);
    await openErase("[Tên] L");
    await act(async () => {
      fireEvent.click(within(box()!).getByRole("button", { name: VERB }));
    });
    await waitFor(() => expect(box(), "the box stayed open after «erased before»").toBeNull());
    await waitFor(() => expect(said()).toEqual([ALREADY]));
    expect(s.sent.filter((w) => w === "POST /L/erase")).toHaveLength(1);
    // The impossible cells are exactly the four ways of closing after this answer.
    expect(
      IMPOSSIBLE.filter(
        (x) => x.fate === "đã xoá từ trước" && x.way.moment === "sau câu trả lời",
      ).map((x) => x.name),
    ).toEqual(CLOSES.map((close) => `${close} sau câu trả lời · đã xoá từ trước`));
  });
});
