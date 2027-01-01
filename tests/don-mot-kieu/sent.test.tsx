// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E3: the record of a sent link is drawn with the record's shared line and
// loses none of its six labels and values; the empty Sent screen says where a send starts, with one link and no button.
import { cleanup, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { Role } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { SentScreen } from "@/modules/messaging/ui";
import type { SentField } from "@/modules/sharing/ui";

import SentPage from "../../src/app/(app)/sent/page";
import { tallGridViewport } from "../virtual-viewport";

import { readBase, WRITES_BASE, writeBase } from "./base-read";
import { drawSent, SENT_CASES, SENT_HEADERS, sentLines } from "./sent-face";

// The page reads the inventory source and the sharing module's server door; neither runs without a database here.
vi.mock("server-only", () => ({}));
// The list asks for itself again through the router (row ZL-8); no router is mounted here.
vi.mock("next/navigation", async (orig) => ({
  ...(await orig<object>()),
  useRouter: () => ({ refresh: () => {} }),
}));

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

/** The empty Sent screen of the sample company, for a role; null when the role is kept from the whole screen. */
async function emptyArea(role = "BuyerAgent"): Promise<HTMLElement | null> {
  vi.stubEnv("NODE_ENV", "development");
  const tree = await (SentPage as unknown as PageFn)({
    searchParams: Promise.resolve({ state: "empty", role }),
  });
  vi.unstubAllEnvs();
  if ((tree.props as { kind?: string }).kind === "forbidden") return null;
  // The role that is stood in for goes round the screen, for the buttons inside it.
  const { children: screen } = tree.props as { children: ReactElement };
  const grid = (screen.props as { children: ReactElement[] }).children.find(
    (child) => child.type === SentScreen,
  );
  const { container } = render(grid!);
  return container.querySelector<HTMLElement>('[data-slot="region-state"][data-kind="empty"]')!;
}

// Row ZL-8 (AC-7): the page lists what went to buyers from the brokerage's own Zalo, with the words of its approved design.
const WHY = "Chưa gửi căn nào qua Zalo của sàn. Lần chép không ghi ở đây.";
const WAY = "Mở Bảng hàng";
const linksOf = (area: HTMLElement) => [...area.querySelectorAll("a")];
describe("the empty Sent screen (AC-4)", () => {
  it("says why, then where a send starts, with the way to «Bảng hàng» as the one link and no button", async () => {
    const area = (await emptyArea())!;
    const sentences = [...area.querySelectorAll("p, div")]
      .filter((el) => el.querySelector("p, div") === null)
      .map((el) => el.textContent);
    expect(sentences.slice(-2)).toEqual([WHY, WAY]);
    expect(linksOf(area).map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      [WAY, "/inventory"],
    ]);
    expect(area.querySelectorAll('button, [role="button"], [data-slot="button"]')).toHaveLength(0);
  });

  it("names the screen and the brokerage's Zalo as they are really called", async () => {
    const area = (await emptyArea())!;
    expect(linksOf(area)[0]?.textContent).toBe(`Mở ${label("Inventory")}`);
    expect(area.textContent).toContain(label("MessagingChannel"));
  });

  // Every role of the product, typed by hand: a role let in or shut out by mistake turns its own case red. This is the sample
  // company, where the list agent still opens the screen; on a real one the door refuses them (tests/sent-page.test.tsx).
  it.each<[Role, number | "no screen"]>([
    ["ListAgent", 1],
    ["BuyerAgent", 1],
    ["TeamLead", 1],
    ["CompanyAdmin", "no screen"],
  ])("%s: %s link", async (role, links) => {
    const area = await emptyArea(role);
    expect(area ? linksOf(area).length : "no screen").toBe(links);
    expect(area?.querySelectorAll("button") ?? []).toHaveLength(0);
  });
});
