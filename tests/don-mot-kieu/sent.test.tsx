// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E3: the record of a sent link is drawn with the record's shared line and
// loses none of its six labels and values; the empty Sent screen says where a send starts, with one link and no button.
import { cleanup, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { Role } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { SEND_COPY, SentGrid, type SentField } from "@/modules/sharing/ui";

import SentPage from "../../src/app/(app)/sent/page";
import { tallGridViewport } from "../virtual-viewport";

import { readBase, WRITES_BASE, writeBase } from "./base-read";
import { drawSent, SENT_CASES, SENT_HEADERS, sentLines } from "./sent-face";

// The page reads the inventory source and the sharing module's server door; neither runs without a database here.
vi.mock("server-only", () => ({}));

beforeAll(() => {
  tallGridViewport();
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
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
  vi.unstubAllEnvs();
});

/** What the record lost against the lines read before the change, in the words the eval pins. */
function lost(lines: [string, string][], before: [string, string][]): string[] {
  const now = new Map(lines);
  return before
    .filter(([name, value]) => now.get(name) !== value)
    .map(([name]) => `sent record lost the field ${name}`);
}

describe("the record of a sent link (AC-4)", () => {
  it.runIf(WRITES_BASE)("base · the lines before the change", () => {
    const sent: Record<string, [string, string][]> = {};
    for (const [name, row] of Object.entries(SENT_CASES)) {
      const lines = sentLines(drawSent(row).container);
      cleanup();
      expect(lines, name).toHaveLength(6);
      sent[name] = lines;
    }
    writeBase({ sent });
  });

  for (const [name, row] of Object.entries(SENT_CASES))
    it(`${name}: six shared lines, each label and value as before`, () => {
      const { container } = drawSent(row);
      const before = readBase().sent[name]!;
      expect(before).toHaveLength(6);
      expect(
        container.querySelectorAll('[data-slot="record-field"][data-mode="read"]'),
        "not drawn with the record's shared line",
      ).toHaveLength(6);
      expect(lost(sentLines(container), before)).toEqual([]);
      expect(sentLines(container)).toEqual(before);
      expect(
        [...container.querySelectorAll("[data-field]")].map((el) => el.getAttribute("data-field")),
      ).toEqual(Object.keys(SENT_HEADERS) as SentField[]);
    });

  it("an empty value reads «—», and a name of 80 letters is whole", () => {
    const base = readBase().sent;
    expect(base["never opened, no name"]!.map(([, value]) => value)).toContain("—");
    expect(base["name of 80 letters"]!.some(([, value]) => value.length === 80)).toBe(true);
  });

  it("break: a line taken out is named", () => {
    const before = readBase().sent["whole"]!;
    const [first] = before;
    expect(lost(before.slice(1), before)).toEqual([`sent record lost the field ${first![0]}`]);
  });
});

type PageFn = (props: { searchParams: Promise<Record<string, string>> }) => Promise<ReactElement>;

/** The empty Sent screen of the sample company, for a role; no role keeps nobody from sending. */
async function emptyArea(role?: string): Promise<HTMLElement> {
  vi.stubEnv("NODE_ENV", "development");
  const tree = await (SentPage as unknown as PageFn)({
    searchParams: Promise.resolve({ state: "empty", ...(role ? { role } : {}) }),
  });
  const grid = (tree.props as { children: ReactElement[] }).children.find(
    (child) => child.type === SentGrid,
  );
  vi.unstubAllEnvs();
  const { container } = render(grid!);
  return container.querySelector<HTMLElement>('[data-slot="region-state"][data-kind="empty"]')!;
}

const WHY = "Bạn chưa gửi link nào cho khách.";
const HINT = "Chọn căn rồi bấm «Gửi cho khách» ở Bảng hàng.";
const linksOf = (area: HTMLElement) => [...area.querySelectorAll("a")];
/** What is wrong with the link of the empty screen for a role. */
const linkProblem = (area: HTMLElement, canSend: boolean) =>
  !canSend && linksOf(area).length > 0 ? "link shown to a role that cannot send" : null;

describe("the empty Sent screen (AC-4)", () => {
  it("says why, then where a send starts, with «Bảng hàng» as the one link and no button", async () => {
    const area = await emptyArea();
    const sentences = [...area.querySelectorAll("p, div")]
      .filter((el) => el.querySelector("p, div") === null)
      .map((el) => el.textContent);
    expect(sentences.slice(-2)).toEqual([WHY, HINT]);
    expect(linksOf(area).map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Bảng hàng", "/inventory"],
    ]);
    expect(area.querySelectorAll('button, [role="button"], [data-slot="button"]')).toHaveLength(0);
  });

  it("names the button and the screen as they are really called", async () => {
    const area = await emptyArea();
    const button = SEND_COPY.sendToCustomer(3).replace(/ \(3\)$/, "");
    expect(area.textContent).toContain(`«${button}»`);
    expect(linksOf(area)[0]?.textContent).toBe(label("Inventory"));
  });

  it("a role that cannot send reads the first sentence only", async () => {
    const area = await emptyArea("CompanyAdmin");
    expect(linkProblem(area, false)).toBeNull();
    expect(area.textContent).toContain(WHY);
    expect(area.textContent).not.toContain("Gửi cho khách");
  });

  // Every role of the product, typed by hand: a role let in or shut out by mistake turns its own case red.
  it.each<[Role, number]>([
    ["ListAgent", 1],
    ["BuyerAgent", 1],
    ["TeamLead", 1],
    ["CompanyAdmin", 0],
  ])("%s: %i link", async (role, links) => {
    const area = await emptyArea(role);
    expect(linkProblem(area, links > 0)).toBeNull();
    expect(linksOf(area)).toHaveLength(links);
    expect(area.querySelectorAll("button")).toHaveLength(0);
  });

  it("break: the link drawn for every role is named", async () => {
    expect(linkProblem(await emptyArea(), false)).toBe("link shown to a role that cannot send");
  });
});
