// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung, one case for each box of the call. AC-4: a box typed in alone is asked about before it is dropped.
// AC-13: the open unit can no longer be read while a call is being recorded, and whatever stood in a box is there to be copied, also
// words the machine could make nothing of.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { cleanup, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { defaultFeeSchedule } from "@/modules/company-config";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { COMPARE_COPY } from "@/modules/listings/ui/record-parts/compare-copy";

import * as P from "../support/inventory-page";
import * as T from "./today-list";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("../../src/modules/company-config/server", () => ({ myFeeSchedule: async () => null }));
vi.mock("../../src/modules/identity/server", () => ({ currentSession: async () => null }));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../../src/app/(app)/inventory-source", () => ({
  inventorySource: async () => ({ kind: "unreadable" }),
}));

beforeEach(() => {
  T.browser();
  const others = globalThis.fetch;
  vi.stubGlobal("fetch", async (url: string | URL | Request, init?: RequestInit) =>
    String(url instanceof Request ? url.url : url).includes("fee-schedule")
      ? Response.json({ items: defaultFeeSchedule() })
      : others(url, init),
  );
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const box = (name: string) =>
  document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[data-call-field="${name}"]`);
const pick = (choice: string) => P.press(document.querySelector(choice), choice);
const sold = async () => {
  await pick('[data-call-choice="deal"]');
  await pick('[data-call-deal="sold-here"]');
};
/** «Gõ khác…» stands last beside the answers of a detail. */
const typeOther = (detail: string) =>
  P.press(
    [...document.querySelectorAll(`[data-call-detail="${detail}"] button`)].at(-1),
    `«${CALL_MODE_COPY.missing.typeOther}»`,
  );
const words = () => P.slot("record-gone")?.querySelector("textarea")?.value ?? "";
/** Today, with the two details a person may type still missing on the unit. */
const open = () => {
  const current = T.DATA.current.map(({ legalStatus: _l, financing: _f, ...listing }) => listing);
  return T.open({
    units: T.unitsFor(T.queueOf(T.ONE, T.TWO, T.THREE), T.ONE, true, { ...T.DATA, current }),
  });
};
/** The unit was taken off the inventory, and the page is read again with its record open. */
const removed = () => {
  const queue = T.queueOf(T.TWO, T.THREE);
  return { queue, units: T.unitsFor(queue, T.ONE, true, T.without(T.ONE)) };
};

interface Box {
  /** What is typed: nothing the machine reads, but for the day, whose box takes a day alone. */
  text: string;
  /** The line it stands on among the words to copy, by the name its box has on the screen. */
  line: string;
  /** What is pressed for the box to come. */
  first?: () => Promise<void>;
}
const BOXES: Record<string, Box> = {
  price: {
    text: "ba tỷ mốt gì đó",
    line: `${CALL_COPY.newPrice}: ba tỷ mốt gì đó`,
    first: () => pick('[data-call-choice="lower"]'),
  },
  gross: { text: "tầm ba tỷ hơn", line: `${CALL_COPY.newPrice}: tầm ba tỷ hơn` },
  net: { text: "4,65 tỷ rưỡi hai", line: `${P.word("NetToSeller")}: 4,65 tỷ rưỡi hai` },
  broker: { text: "hai phần", line: `${P.word("BrokerageFee")} %: hai phần` },
  "close-price": {
    text: "ba tỷ bớt lộc",
    line: `${P.word("ClosePrice")}: ba tỷ bớt lộc`,
    first: sold,
  },
  "close-date": {
    text: "2026-11-30",
    line: `${P.word("CloseDate")}: 2026-11-30`,
    first: sold,
  },
  legalStatus: {
    text: "sổ đang ở ngân hàng",
    line: `${P.word("LegalStatus")}: sổ đang ở ngân hàng`,
    first: () => typeOther("legalStatus"),
  },
  financing: {
    text: "còn nợ một ít",
    line: `${P.word("Financing")}: còn nợ một ít`,
    first: () => typeOther("financing"),
  },
  floor: { text: "dưới ba tỷ", line: `${COMPARE_COPY.field.label}: dưới ba tỷ` },
  note: { text: "[Tên] hẹn chiều", line: "[Tên] hẹn chiều" },
};

/** The record of the first unit, with its call open and the fees read. */
const openCall = async () => {
  const again = await open();
  await T.pressOn(T.ONE, P.word("RecordOwnerCall"));
  await waitFor(() => expect(box("net"), "the scene: no calculator").not.toBeNull());
  return again;
};

describe("a call with one box typed in, and nothing else", () => {
  // A net that is no number gives no price, and is not asked about yet: row gia-chua-ro-don-vi mends that box.
  const TYPED = { ...BOXES, net: { ...BOXES["net"]!, text: "3 tỷ" } };

  it.each(Object.entries(TYPED))("asks before the words of «%s» are dropped", async (name, how) => {
    await openCall();
    await how.first?.();
    await P.typeIn(box(name), how.text);
    await P.closeRecord();
    expect(P.questions(), `đóng mà không hỏi: ${name}`).toHaveLength(1);
    await P.stay();
    expect(box(name)?.value, `chữ đang gõ mất: ${name}`).toBe(how.text);
  });

  it.each(["gross", "broker"])("does not ask about «%s» as the machine filled it", async (name) => {
    await openCall();
    const filled = box(name)!.value;
    expect(filled, "the scene: the machine filled nothing").not.toBe("");
    await P.typeIn(box(name), `${filled}1`);
    await P.typeIn(box(name), filled);
    await P.closeRecord();
    expect(P.questions(), `chữ như máy điền mà vẫn hỏi: ${name}`).toHaveLength(0);
    expect(P.recordShown(), "không hỏi mà cũng không đóng").toBeNull();
  });
});

describe("a call whose unit can no longer be read", () => {
  it.each(Object.entries(BOXES))("keeps what stood in the box «%s»", async (name, how) => {
    const again = await openCall();
    // The net alone, no number, is not yet something typed for the frame (row gia-chua-ro-don-vi).
    if (name === "net") await P.typeIn(box("note"), BOXES["note"]!.text);
    await how.first?.();
    await P.typeIn(box(name), how.text);
    expect(box(name)!.value, "the scene: it is not in its box").toBe(how.text);
    await again(removed());
    expect(words().split("\n"), `chữ đang gõ mất: ${name}`).toContain(how.line);
  });

  const priceLine = () =>
    words()
      .split("\n")
      .find((line) => line.startsWith(`${CALL_COPY.newPrice}: `));
  const NET = `${P.word("NetToSeller")}: `;

  /** The price a person took back is worse to copy than none: it is the one they would send. */
  it.each<[string, () => Promise<void>, string]>([
    [
      "typed by hand",
      async () => {
        await P.typeIn(box("gross"), "3,1 tỷ");
        await P.typeIn(box("net"), "3 tỷ gì đó");
      },
      "3 tỷ gì đó",
    ],
    [
      "worked out from the net before",
      async () => {
        await P.typeIn(box("net"), "3 tỷ");
        await P.typeIn(box("net"), "3 tỷ gì đó");
      },
      "3 tỷ gì đó",
    ],
    [
      "worked out under the rate before",
      async () => {
        await P.typeIn(box("net"), "3 tỷ");
        await P.typeIn(box("broker"), "hai phần");
      },
      "3 tỷ",
    ],
  ])("leaves out the price %s once the net gives none", async (_, type, net) => {
    const again = await openCall();
    await P.typeIn(box("note"), BOXES["note"]!.text);
    await type();
    await again(removed());
    expect(priceLine(), "chép cả giá người dùng đã thay").toBeUndefined();
    expect(words().split("\n")).toContain(`${NET}${net}`);
  });

  it("says the price a net gives, and not the net beside it", async () => {
    const again = await openCall();
    await P.typeIn(box("net"), "3 tỷ");
    const given = box("gross")!.value;
    await again(removed());
    expect(priceLine(), "mất giá máy tính ra").toBe(`${CALL_COPY.newPrice}: ${given}`);
    expect(words(), "một giá mà chép hai dòng").not.toContain(NET);
  });

  it("has no box beside these", () => {
    const parts = join(process.cwd(), "src/modules/listings/ui/record-parts");
    const drawn = readdirSync(parts)
      .filter((file) => file.endsWith(".tsx") && !file.endsWith(".test.tsx"))
      .flatMap((file) => [
        ...readFileSync(join(parts, file), "utf8").matchAll(/data-call-field=(\S+)/g),
      ])
      .map(([, name]) => name!.replaceAll('"', ""));
    // The details typed freely share one line of the source.
    const typed = ["legalStatus", "financing"];
    const known = [...Object.keys(BOXES).filter((name) => !typed.includes(name)), "{detail}"];
    expect([...new Set(drawn)].toSorted(), "một ô của cuộc gọi chưa có ca").toEqual(
      known.toSorted(),
    );
  });
});
