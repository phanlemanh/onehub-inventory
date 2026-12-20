// @vitest-environment jsdom
// Row DT-5 (du-an-cho-khop), eval E4 and E9: giving ticked units a project in Settings with the one project field, and
// what the grid's write tells the record once a project was saved. The search door is answered by the product's own
// rule; every write is read from what was sent. Pinned messages name the red side.
import { act, cleanup, fireEvent, render, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "../src/generated/ontology";
import { label, searchProjectNames, type ProjectOption } from "../src/modules/company-config";
import { ASSIGN_AT_ONCE } from "../src/modules/company-config/rules";
import { useAssignPick } from "../src/modules/company-config/ui/assign-project";
import { LAYER_COPY as C, PROJECT_COPY } from "../src/modules/company-config/ui/copy";
import { SessionRoles } from "../src/modules/identity/ui";
import type { ListingSaveDoor, SaveOutcome } from "../src/modules/listings/save-door";
import { INVENTORY_FIELDS, InventoryGrid, type InventoryField } from "../src/modules/listings/ui";
import type { DetailsEditApi } from "../src/modules/listings/ui/listing-details-edit";
import { useListingCellEdit } from "../src/modules/listings/ui/use-listing-cell-edit";

const toast = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({ toast: Object.assign(toast, { error: vi.fn() }) }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(),
}));
/** What the grid lends its record: the provider keeps the api and draws nothing. */
const lent = vi.hoisted(() => ({ api: null as unknown }));
vi.mock("../src/modules/listings/ui/listing-details-edit", async (original) => ({
  ...(await original<object>()),
  DetailsEditProvider: ({ api }: { api: unknown }) => {
    lent.api = api;
    return null;
  },
}));

const KNOWN: ProjectOption[] = [
  { source: "catalog", subdivisionKey: "dong-mau", name: "Đồng Mẫu" },
  { source: "catalog", subdivisionKey: "sinh-a", name: "Song Sinh Mẫu", hint: "sinh-a" },
  { source: "catalog", subdivisionKey: "sinh-b", name: "Song Sinh Mẫu", hint: "sinh-b" },
  { source: "company", pendingSubdivisionId: "s-rach", name: "Khu Rạch Mẫu" },
];
const IN_CATALOG = `Đồng Mẫu · ${label("InCatalog")}`;
const MADE = `Khu Rạch Mẫu · ${label("CompanyMadeProject")}`;
const u = label("Unit").toLocaleLowerCase("vi");

let writes: Record<string, unknown>[] = [];
let answer: (nth: number) => Response;

beforeEach(() => {
  vi.useFakeTimers();
  writes = [];
  answer = () => Response.json({ matched: 1, waiting: 2 });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.getAnimations ??= () => [];
  window.matchMedia ??= ((query: string) => ({
    matches: true,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    const at = new URL(url, "http://x");
    if (at.pathname === "/api/v1/catalog/projects")
      return Promise.resolve(
        Response.json(searchProjectNames(at.searchParams.get("name") ?? "", KNOWN)),
      );
    writes.push(JSON.parse(String(init?.body)));
    return Promise.resolve(answer(writes.length));
  });
});
afterEach(() => {
  cleanup();
  toast.mockReset();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const wait = (ms = 400) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const done = vi.fn();

/** The strip over `n` ticked units, as the pending-units grid draws it. */
function Strip({ n }: { n: number }) {
  const ids = Array.from({ length: n }, (_, i) => `u${i}`);
  const pick = useAssignPick({ on: true, rowIds: ids, unitWord: u, done });
  return (
    <>
      <button onClick={() => pick!.toggleShown(ids)}>tick</button>
      {pick!.strip}
    </>
  );
}
async function openDialog(n: number) {
  done.mockReset();
  const view = render(
    <SessionRoles roles={["ListAgent"]}>
      <Strip n={n} />
    </SessionRoles>,
  );
  fireEvent.click(view.getByText("tick"));
  fireEvent.click(view.getByRole("button", { name: C.assign }));
  await wait();
}
const dialog = () => document.querySelector<HTMLElement>('[data-slot="assign-dialog"]')!;
const input = () => dialog().querySelector<HTMLInputElement>('[data-field="project"] input')!;
const says = () => dialog().textContent ?? "";
const fieldError = () =>
  dialog().querySelector('[data-field="project"] [data-slot="record-field-error"]')?.textContent ??
  null;
async function choose(text: string, row?: string) {
  fireEvent.focus(input());
  fireEvent.input(input(), { target: { value: text }, inputType: "insertText" });
  await wait();
  if (row === undefined) return;
  const option = [...document.querySelectorAll<HTMLElement>("[role=option]")].find(
    (o) => o.textContent === row,
  );
  expect(option, `no row «${row}» under «${text}»`).toBeDefined();
  fireEvent.click(option!);
  await wait();
}
async function press() {
  fireEvent.submit(dialog().querySelector("form")!);
  await wait();
}

const MATCHES_NOW = "Máy khớp ngay";

describe("AC-6 · the assign dialog uses the project field", () => {
  it("offers the catalog's projects, then the company's, and a new one last", async () => {
    await openDialog(3);
    fireEvent.mouseDown(input());
    fireEvent.click(input());
    await wait();
    const rows = () => [...document.querySelectorAll("[role=option]")].map((o) => o.textContent);
    expect(rows()).toEqual([
      IN_CATALOG,
      `Song Sinh Mẫu · ${label("InCatalog")} · sinh-a`,
      `Song Sinh Mẫu · ${label("InCatalog")} · sinh-b`,
      MADE,
    ]);
    await choose("Khu Lạ");
    expect(rows().at(-1)).toBe(PROJECT_COPY.create("Khu Lạ"));
    expect(writes, `${writes.length} write before save, expected 0`).toEqual([]);
  });

  it("is a line of a record, its label before the field, as the approved sketch draws it", async () => {
    await openDialog(3);
    const line = dialog().querySelector('[data-slot="record-field"][data-field="project"]');
    expect(line, "the dialog stacks the label on the field").not.toBeNull();
    const name = line!.querySelector<HTMLLabelElement>('[data-slot="record-field-label"]')!;
    expect(name.textContent).toBe(C.col.project);
    expect(name.control).toBe(input());
  });

  it("says «Máy khớp ngay…» for a project of the catalog and for no other", async () => {
    await openDialog(3);
    expect(says(), "match sentence shown before a choice").not.toContain(MATCHES_NOW);
    await choose("khu rach", MADE);
    expect(says(), "match sentence shown for a company project").not.toContain(MATCHES_NOW);
    await choose("Khu Lạ", PROJECT_COPY.create("Khu Lạ"));
    expect(says(), "match sentence shown for a new project").not.toContain(MATCHES_NOW);
    await choose("dong mau", IN_CATALOG);
    expect(says()).toContain(MATCHES_NOW);
    // The whole name typed, no row pressed: it is the project that will be sent.
    await choose("Đồng Mẫu");
    expect(says()).toContain(MATCHES_NOW);
  });

  it.each([
    ["the catalog's", "dong mau", IN_CATALOG, { subdivisionKey: "dong-mau" }],
    ["the company's", "khu rach", MADE, { pendingSubdivisionId: "s-rach" }],
    ["a new one", "Khu Lạ", PROJECT_COPY.create("Khu Lạ"), { newSubdivisionName: "Khu Lạ" }],
  ])("%s project goes with every turn of one press", async (_, text, row, choice) => {
    await openDialog(ASSIGN_AT_ONCE * 2 + 50);
    await choose(text, row);
    await press();
    expect(writes.map((w) => (w.ids as string[]).length)).toEqual([
      ASSIGN_AT_ONCE,
      ASSIGN_AT_ONCE,
      50,
    ]);
    for (const { ids, ...project } of writes) {
      expect(ids).toBeDefined();
      expect(project).toEqual(choice);
    }
    expect(done).toHaveBeenCalledWith(C.assigned(3, 6));
  });

  it("after a turn that failed, another project starts again from the first unit", async () => {
    await openDialog(ASSIGN_AT_ONCE + 50);
    await choose("khu rach", MADE);
    answer = (nth) =>
      nth === 2 ? new Response("{}", { status: 500 }) : Response.json({ matched: 0, waiting: 1 });
    await press();
    expect(says()).toContain(C.assignFailed);
    await choose("Khu Lạ", PROJECT_COPY.create("Khu Lạ"));
    await press();
    expect(writes.map((w) => (w.ids as string[]).length)).toEqual([
      ASSIGN_AT_ONCE,
      50,
      ASSIGN_AT_ONCE,
      50,
    ]);
    expect(writes[3]).toMatchObject({ newSubdivisionName: "Khu Lạ" });
  });

  it.each([
    ["nothing typed", ""],
    ["words that are no project", "Khu Lạ"],
    ["a name two projects share", "Song Sinh Mẫu"],
  ])("%s: asked for under the field, nothing sent", async (_, text) => {
    await openDialog(2);
    await choose(text);
    await press();
    expect(writes).toEqual([]);
    expect(fieldError()).toBe(C.projectMissing);
    expect(input().value).toBe(text);
  });

  it("a project the server no longer takes is said under the field, and the words stay", async () => {
    await openDialog(2);
    await choose("khu rach", MADE);
    answer = () => Response.json({ error: "project-unknown" }, { status: 400 });
    await press();
    expect(fieldError()).toBe(PROJECT_COPY.refused["project-unknown"]);
    expect(input().value).toBe("Khu Rạch Mẫu");
    expect(done).not.toHaveBeenCalled();
  });
});

describe("AC-5 · the grid's write after a project was saved", () => {
  const ID = "4d415500-0001-4000-8000-000000000002";
  const LISTING = { id: ID, version: 1, standardStatus: "Active" } as Listing;
  const HEADERS = {} as Record<InventoryField, string>;
  const GRID_HEADERS = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])) as typeof HEADERS;
  function lend(outcomes: SaveOutcome[]) {
    const reread = vi.fn();
    const door: ListingSaveDoor = { save: async () => outcomes.shift()! };
    const listings = [LISTING];
    const rows: never[] = [];
    const hook = renderHook(() =>
      useListingCellEdit({
        rows,
        listings,
        headers: HEADERS,
        labels: undefined,
        door,
        onServerWork: reread,
      }),
    );
    const save = (change: Parameters<typeof hook.result.current.writeListing>[1]) =>
      act(
        async () =>
          void (await hook.result.current.writeListing(ID, change, "2026-12-20T03:00:00Z")),
      );
    return { hook, reread, save };
  }
  const saved = (over: object = {}): SaveOutcome => ({
    kind: "saved",
    listing: { ...LISTING, version: 2 },
    ...over,
  });

  it("reads the page again, since the project's name is the unit's; a price alone does not", async () => {
    const { reread, save } = lend([saved(), saved(), { kind: "fault" }]);
    await save({ field: "record", listPrice: 5_000_000_000 });
    expect(reread).not.toHaveBeenCalled();
    await save({ field: "record", project: { subdivisionKey: "dong-mau" } });
    expect(reread, "the grid kept the old project").toHaveBeenCalledTimes(1);
    await save({ field: "record", project: null });
    expect(reread, "read again after a failed save").toHaveBeenCalledTimes(1);
  });

  it("says whether the save matched the unit, and forgets it at the next one", async () => {
    const { hook, save } = lend([saved({ matched: true }), saved()]);
    expect(hook.result.current.matchedBy(ID)).toBe(false);
    await save({ field: "record", project: { subdivisionKey: "dong-mau" } });
    expect(hook.result.current.matchedBy(ID), "the match was not told").toBe(true);
    await save({ field: "record", listPrice: 5_000_000_000 });
    expect(hook.result.current.matchedBy(ID)).toBe(false);
  });

  it("the grid lends that answer to the record it opens", async () => {
    const door: ListingSaveDoor = { save: async () => saved({ matched: true }) };
    render(
      <SessionRoles roles={["ListAgent"]}>
        <InventoryGrid
          title="x"
          headers={GRID_HEADERS}
          rows={[]}
          state="ready"
          emptyWhy="x"
          reloadLabel="x"
          listings={[LISTING]}
          editLabels={{} as never}
          door={door}
        />
      </SessionRoles>,
    );
    const api = () => lent.api as DetailsEditApi;
    await act(
      async () =>
        void (await api().write(
          ID,
          { field: "record", project: { subdivisionKey: "dong-mau" } },
          "2026-12-20T03:00:00Z",
        )),
    );
    expect(api().matched?.(ID), "the record is not told of the match").toBe(true);
  });
});
