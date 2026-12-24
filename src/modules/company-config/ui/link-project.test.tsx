// @vitest-environment jsdom
// Row DT-11 (danh-muc-du-an-vnre), AC-5, AC-7, AC-8: the part of Settings that joins a project the company made to the
// catalog and takes that back. The search is answered by the product's own rule and every write is read from what was
// sent. The same part on a real database and real sessions is tests/e2e-db/danh-muc-du-an-vnre.spec.ts.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";

import { tallGridViewport } from "../../../../tests/virtual-viewport";
import { searchProjectNames, type ProjectOption } from "../index";
import type { LayerPendingProject } from "../layer-types";

import { LAYER_COPY, LINK_COPY as C } from "./copy";
import { PendingProjectsPart } from "./link-project";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
const toast = vi.hoisted(() => vi.fn());
vi.mock("sonner", async (importOriginal) => ({
  ...(await importOriginal<typeof import("sonner")>()),
  toast,
}));

const WARD_A = "[MAU] Phường A";
const OPTIONS: ProjectOption[] = [
  { source: "catalog", subdivisionKey: "vnre-1", name: "[MAU] Sông Xanh", hint: WARD_A },
  { source: "catalog", subdivisionKey: "vnre-2", name: "[MAU] Sông Xanh", hint: "[MAU] Phường B" },
  { source: "catalog", subdivisionKey: "vnre-3", name: "[MAU] Đồi Gió" },
  { source: "company", pendingSubdivisionId: "own-1", name: "[MAU] Song Xanh" },
];
const LISTED: LayerPendingProject[] = [
  { id: "own-1", name: "[MAU] Song Xanh", units: 12, sameNameInCatalog: true },
  { id: "own-2", name: "[MAU] Khu Hoa Nắng", units: 5, sameNameInCatalog: false },
  {
    id: "own-3",
    name: "[MAU] Đồi Gió GĐ1",
    units: 31,
    linkedTo: { subdivisionKey: "vnre-3", name: "[MAU] Đồi Gió", hint: WARD_A },
    sameNameInCatalog: false,
  },
];

let writes: { url: string; method: string; body: unknown }[] = [];
let reads = 0;
let answer: { status: number; body: unknown };

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  tallGridViewport();
  Element.prototype.getAnimations ??= () => [];
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
beforeEach(() => {
  vi.useFakeTimers();
  writes = [];
  reads = 0;
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const at = new URL(url, "http://x");
    if (at.pathname === "/api/v1/catalog/projects")
      return Response.json(searchProjectNames(at.searchParams.get("name") ?? "", OPTIONS));
    const method = init?.method ?? "GET";
    if (method === "GET") {
      reads += 1;
      return Response.json({ pendingProjects: LISTED });
    }
    writes.push({ url, method, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    return Response.json(answer.body, { status: answer.status });
  });
});
afterEach(() => {
  cleanup();
  toast.mockReset();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const wait = (ms = 400) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
async function open(role: Role = "ListAgent") {
  render(
    <SessionRoles roles={[role]}>
      <PendingProjectsPart />
    </SessionRoles>,
  );
  await wait();
}
const press = async (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  await wait();
};
const dialog = () => screen.getByRole("dialog");
const input = () => within(dialog()).getByRole<HTMLInputElement>("combobox");
const options = () => screen.queryAllByRole("option").map((o) => o.textContent);
const showList = async () => {
  fireEvent.mouseDown(input());
  fireEvent.click(input());
  await wait();
};
const said = () => toast.mock.calls.map(([message]) => message);
const cells = (id: string) =>
  [...document.querySelectorAll(`tr[data-row-id="${id}"] td[data-col-id]`)].map(
    (td) => td.textContent,
  );

describe("the projects the company made", () => {
  it("each row says its units, where it is linked, and offers its one press", async () => {
    await open();
    expect(cells("own-1")).toEqual(expect.arrayContaining(["[MAU] Song Xanh", "12", C.sameName]));
    expect(cells("own-3")).toEqual(expect.arrayContaining(["31", `[MAU] Đồi Gió · ${WARD_A}`]));
    expect(screen.getAllByRole("button", { name: new RegExp(`^${C.link.open}`) })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: new RegExp(`^${C.unlink.open}`) })).toHaveLength(
      1,
    );
  });

  // The two axes that decide the cell, written ahead: the length of the name and of the words that tell it apart.
  const NAMES = { short: "[MAU] Hồ Đôi", long: "[MAU] Khu Đô Thị Mới Ven Sông Phía Nam" };
  const TELLING = {
    none: undefined,
    short: "[MAU] Chủ Bốn",
    long: "[MAU] Công ty Cổ phần Đầu tư và Phát triển Đô thị Hai",
  };
  const PAIRS = (["short", "long"] as const).flatMap((n) =>
    (["none", "short", "long"] as const).map((t) => [n, t] as const),
  );
  it.each(PAIRS)(
    "a linked project with a %s name and %s telling words reads whole, beside any other",
    async (n, t) => {
      const [name, hint] = [NAMES[n], TELLING[t]];
      const beside = { subdivisionKey: "vnre-5", name: NAMES.long, hint: TELLING.short };
      const linkedTo = { subdivisionKey: "vnre-4", name, ...(hint ? { hint } : {}) };
      vi.stubGlobal("fetch", async () =>
        Response.json({
          pendingProjects: [
            { ...LISTED[2]!, id: "own-4", linkedTo },
            { ...LISTED[2]!, id: "own-5", linkedTo: beside },
          ],
        }),
      );
      await open();
      // One text in one cell, so its filter and its order read it whole; what shows of it is measured in a browser (E7).
      expect(cells("own-4")).toContain([name, hint].filter(Boolean).join(" · "));
      expect(cells("own-5")).toContain(`${NAMES.long} · ${TELLING.short}`);
    },
  );

  it("a role without the right reads the list and has no button", async () => {
    await open("BuyerAgent");
    expect(cells("own-1")).toContain("[MAU] Song Xanh");
    expect(
      screen.queryAllByRole("button", { name: new RegExp(`^(${C.link.open}|${C.unlink.open})`) }),
      "a link button for a role without the right",
    ).toHaveLength(0);
  });

  it("the link dialog says the units first, offers only the catalog and chooses nothing", async () => {
    await open();
    await press(`${C.link.open} [MAU] Song Xanh`);
    expect(dialog().textContent).toContain("12 căn của «[MAU] Song Xanh» sẽ chuyển");
    expect(input().value, "a project was chosen for the person").toBe("");
    await showList();
    expect(options()).toEqual([`[MAU] Sông Xanh · ${WARD_A}`, "[MAU] Sông Xanh · [MAU] Phường B"]);

    // The open list takes the rest of the dialog away from a screen reader; a mouse still reaches the button.
    fireEvent.click(within(dialog()).getByRole("button", { name: LAYER_COPY.save, hidden: true }));
    await wait();
    expect(writes, "a project was chosen for the person").toEqual([]);
    expect(dialog().textContent).toContain(LAYER_COPY.projectMissing);
  });

  it("the row pressed is the project sent, and the result says every number", async () => {
    await open();
    await press(`${C.link.open} [MAU] Song Xanh`);
    await showList();
    fireEvent.click(screen.getByRole("option", { name: "[MAU] Sông Xanh · [MAU] Phường B" }));
    await wait();
    answer = { status: 200, body: { moved: 12, matched: 9, heldBack: 2 } };
    await press(LAYER_COPY.save);
    expect(writes).toEqual([
      {
        url: "/api/v1/company-layer/pending-projects/own-1/link",
        method: "POST",
        body: { subdivisionKey: "vnre-2" },
      },
    ]);
    expect(said()).toEqual([
      "Đã nối. 12 căn chuyển sang [MAU] Sông Xanh · [MAU] Phường B. 2 căn còn chờ khớp vì căn trong danh mục đang có lần chào khác.",
    ]);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(reads).toBe(2);
  });

  it("a failed save keeps the choice; a project linked meanwhile says where to and reads the list again", async () => {
    await open();
    await press(`${C.link.open} [MAU] Song Xanh`);
    await showList();
    fireEvent.click(screen.getByRole("option", { name: `[MAU] Sông Xanh · ${WARD_A}` }));
    await wait();
    answer = { status: 500, body: {} };
    await press(LAYER_COPY.save);
    expect(dialog().textContent).toContain(C.link.failed);
    expect(input().value).toBe("[MAU] Sông Xanh");

    answer = { status: 409, body: { error: "linked", to: "[MAU] Đồi Gió" } };
    await press(FRAME_COPY.retry);
    expect(writes.map((w) => w.body)).toEqual([
      { subdivisionKey: "vnre-1" },
      { subdivisionKey: "vnre-1" },
    ]);
    expect(dialog().textContent).toContain(C.link.already("[MAU] Đồi Gió"));
    expect(within(dialog()).queryByRole("button", { name: FRAME_COPY.retry })).toBeNull();
    fireEvent.keyDown(dialog(), { key: "Escape" });
    await wait();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(reads).toBe(2);
    expect(said()).toEqual([]);
  });

  it("taking a link back asks once, says what stays, and tells both numbers", async () => {
    await open();
    await press(`${C.unlink.open} [MAU] Đồi Gió GĐ1`);
    expect(dialog().textContent).toContain(`${C.unlink.open} [MAU] Đồi Gió GĐ1?`);
    expect(dialog().textContent).toContain("lần chào vào thẳng căn của danh mục");
    expect(writes).toEqual([]);
    answer = { status: 200, body: { returned: 30, stayed: 1 } };
    fireEvent.click(within(dialog()).getByRole("button", { name: C.unlink.open }));
    await wait();
    expect(writes).toEqual([
      {
        url: "/api/v1/company-layer/pending-projects/own-3/link",
        method: "DELETE",
        body: undefined,
      },
    ]);
    expect(said()).toEqual(["Đã gỡ. 30 căn về dự án của sàn, 1 căn ở nguyên."]);
  });

  it("on a phone each project is a card of two lines that is no link, with its press beside it", async () => {
    const wide = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      ...wide(query),
      matches: query.includes("max-width"),
    })) as typeof window.matchMedia;
    try {
      await open();
      const cards = [...document.querySelectorAll<HTMLElement>('[data-slot="phone-card"]')];
      expect(cards.map((c) => c.textContent)).toEqual([
        `[MAU] Song Xanh12 căn${C.sameName}`,
        "[MAU] Khu Hoa Nắng5 căn—",
        `[MAU] Đồi Gió GĐ131 căn[MAU] Đồi Gió · ${WARD_A}`,
      ]);
      expect(cards.map((c) => c.tagName)).toEqual(["DIV", "DIV", "DIV"]);
      await press(`${C.link.open} [MAU] Song Xanh`);
      expect(dialog().textContent).toContain("12 căn của «[MAU] Song Xanh»");
    } finally {
      window.matchMedia = wide;
    }
  });
});
