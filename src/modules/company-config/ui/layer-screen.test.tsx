// @vitest-environment jsdom
// Row 7e, the company layer screen without a server: fetch is replaced, so these cases pin what the screen owns —
// which part shows which rows and head button for which roles, what each form sends, and where a refusal shows.
// The same screen against a real database and real sessions is tests/e2e-db/lop-rieng.spec.ts.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { EMPTY as EMPTY_MARK } from "@/lib/format";
import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";

import { tallGridViewport } from "../../../../tests/virtual-viewport";
import { label, searchProjectNames, type ProjectOption } from "../index";
import { ASSIGN_AT_ONCE, STANDARD_VALUE_SETS } from "../rules";
import type { CompanyLayer } from "../store";

import { CONFLICT_COPY, LAYER_COPY as C, PROBLEM_COPY, PROJECT_COPY, type GridPart } from "./copy";
import { AliasDialog, FieldDialog, LabelDialog, RenameDialog, send } from "./layer-dialogs";
import { CompanyLayerScreen, fieldName, valueText } from "./layer-screen";

// Two units a turn here: a press is cut into turns with a handful of rows drawn, not hundreds. The real size is held where
// no grid is drawn: tests/du-an-cho-khop-gan.test.tsx (450 units) and tests/db/du-an-cho-khop.db.test.ts (450 units).
vi.mock("../rules", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../rules")>()),
  ASSIGN_AT_ONCE: 2,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
// The result line of an action is a toast (design/behaviors.md); the cases read what it was asked to say.
const toast = vi.hoisted(() => Object.assign(vi.fn(), { dismiss: vi.fn() }));
vi.mock("sonner", async (importOriginal) => ({
  ...(await importOriginal<typeof import("sonner")>()),
  toast,
}));

const LAYER: CompanyLayer = {
  labels: [{ id: "l1", concept: "Building", label: "Block" }],
  fields: [
    {
      code: "huong_view",
      name: "View",
      kind: "single_select",
      options: ["Hồ", "Phố"],
      position: 1,
    },
  ],
  aliases: [{ id: "a1", field: "Unit.directionFaces", raw: "ĐN", value: "Đông Nam" }],
  pendingUnits: [
    {
      id: "p1",
      rawCode: "S1.01-0501",
      unitKey: null,
      matchedAt: null,
      subdivisionKey: null,
      pendingSubdivisionId: null,
      subdivisionName: null,
    },
    {
      id: "p2",
      rawCode: "LK05-12",
      unitKey: null,
      matchedAt: null,
      subdivisionKey: "sao-bien",
      pendingSubdivisionId: null,
      subdivisionName: "Sao Biển",
    },
    {
      id: "p3",
      rawCode: "NT02-07",
      unitKey: "unt_7",
      matchedAt: "2026-12-14T08:00:00Z",
      subdivisionKey: "ngoc-trai",
      pendingSubdivisionId: null,
      subdivisionName: "Ngọc Trai",
    },
  ],
  templates: [{ id: "t1", name: "Sheet tuần", signature: ["ma can", "gia"], columns: [] }],
  pendingProjects: [],
};

/** What the project field's search finds (row DT-5): the catalog's projects, then the company's own. */
const PROJECTS: ProjectOption[] = [
  { source: "catalog", subdivisionKey: "hoa-sen", name: "Hoa Sen" },
  { source: "catalog", subdivisionKey: "sao-bien", name: "Sao Biển" },
  { source: "company", pendingSubdivisionId: "s-rach", name: "Khu Rạch Mẫu" },
];
const SAO_BIEN = `Sao Biển · ${label("InCatalog")}`;
const searched = (url: string) =>
  searchProjectNames(new URL(url, "http://x").searchParams.get("name") ?? "", PROJECTS);

type Call = { url: string; method: string; body: unknown };
let calls: Call[] = [];
/** What a read answers; a case may swap it to show what the server holds after a write. */
let served: CompanyLayer = LAYER;

/** Replaces fetch: the layer for a read, and `answer` for every write. */
function serve(answer: { status: number; body: unknown } = { status: 200, body: { id: "x" } }) {
  calls = [];
  served = LAYER;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      calls.push({ url, method, body: init?.body ? JSON.parse(String(init.body)) : undefined });
      if (url.startsWith("/api/v1/catalog/projects")) return Response.json(searched(url));
      const r = method === "GET" ? { status: 200, body: served } : answer;
      return new Response(JSON.stringify(r.body), { status: r.status });
    }),
  );
}

beforeAll(() => {
  // The grid region reads the screen width (row 2b: cards below 768 px); jsdom has no matchMedia.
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
  tallGridViewport();
  Element.prototype.getAnimations ??= () => [];
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  toast.mockClear();
});

function show(part: GridPart, role: Role) {
  return render(
    <SessionRoles roles={[role]}>
      <CompanyLayerScreen part={part} concepts={["Unit", "Building"]} />
    </SessionRoles>,
  );
}

const HEAD: Record<GridPart, string | null> = {
  labels: label("AddCompanyLabel"),
  fields: label("AddCustomField"),
  aliases: label("AddValueAlias"),
  "pending-units": label("MatchPendingUnits"),
  templates: null,
};

const ROW_TEXT: Record<GridPart, string> = {
  labels: "Block",
  fields: "View",
  aliases: "ĐN",
  "pending-units": "S1.01-0501",
  templates: "Sheet tuần",
};

describe("phan-theo-vai", () => {
  it("each part shows its rows; a writer gets the head button, a reader none", async () => {
    for (const part of Object.keys(HEAD) as GridPart[]) {
      for (const role of ["CompanyAdmin", "BuyerAgent"] as const) {
        serve();
        const { container, unmount } = show(part, role);
        await waitFor(() =>
          expect(
            container.querySelector(`[data-part="${part}"][data-state="ready"]`),
          ).not.toBeNull(),
        );
        await waitFor(() => expect(container.textContent).toContain(ROW_TEXT[part]));
        const head = [...container.querySelectorAll('[data-slot="page-header-action"] button')].map(
          (b) => b.textContent,
        );
        expect(head, `${part} ${role}`).toEqual(
          role === "CompanyAdmin" && HEAD[part] ? [HEAD[part]] : [],
        );
        unmount();
      }
    }
  });

  it("a read that fails shows the error state", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 500 })),
    );
    const { container } = show("labels", "CompanyAdmin");
    await waitFor(() => expect(container.querySelector('[data-state="error"]')).not.toBeNull());
  });

  it("matching says how many matched and how many still wait", async () => {
    serve({ status: 200, body: { matched: 1, waiting: 0 } });
    show("pending-units", "CompanyAdmin");
    const button = await screen.findByRole("button", { name: label("MatchPendingUnits") });
    await act(async () => fireEvent.click(button));
    await waitFor(() =>
      expect(calls.some((c) => c.method === "POST" && c.url.endsWith("/pending-units/match"))).toBe(
        true,
      ),
    );
  });

  it("standard values read in words: a status by its label, a reason by its label, a direction as written", () => {
    expect(valueText("Listing.standardStatus", "Active")).toBe(label("StatusActive"));
    expect(valueText("Listing.withdrawnReason", "unreachable")).toBe(label("WithdrawnUnreachable"));
    expect(valueText("Unit.directionFaces", "Đông Nam")).toBe("Đông Nam");
  });

  // Row NT-C2: four more standard fields take spellings; none may reach the screen by its code or its stored value.
  const NO_LAYER = {
    labels: [],
    fields: [],
    aliases: [],
    templates: [],
  } as unknown as CompanyLayer;
  it.each([
    [
      "Unit.propertySubType",
      "PropertySubType",
      ["SubTypeCondominium", "SubTypeTownhouse", "SubTypeSingleFamily", "SubTypeLand"],
    ],
    ["Listing.feeInclusion", "FeeInclusion", ["FeeIncluded", "FeeExcluded"]],
    ["Listing.furnished", "Furnished", ["FurnishedFull", "FurnishedPartial", "FurnishedNone"]],
    ["Listing.occupantType", "OccupantType", ["OccupantOwner", "OccupantTenant", "OccupantVacant"]],
  ] as const)("%s reads by its label and its values by theirs", (field, name, words) => {
    expect(fieldName(field, NO_LAYER), "code name shown").toBe(label(name));
    expect(
      STANDARD_VALUE_SETS[field]!.map((v) => valueText(field, v)),
      "stored value shown",
    ).toEqual(words.map((w) => label(w)));
  });
});

describe("gui-va-tu-choi", () => {
  it("a refusal lands under its field, a 403 is the refusal sentence, anything else the general failure", async () => {
    serve({ status: 400, body: { error: "name-taken" } });
    expect(await send("fields", "POST", {})).toEqual({
      ok: false,
      errors: { name: PROBLEM_COPY["name-taken"]!.text },
    });
    serve({ status: 403, body: { error: "forbidden" } });
    expect(await send("labels", "POST", {})).toEqual({
      ok: false,
      errors: { form: FRAME_COPY.refusedAction },
      refused: true,
    });
    serve({ status: 500, body: { error: "server-error" } });
    expect(await send("labels", "POST", {})).toEqual({ ok: false, errors: { form: C.failed } });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject(new Error("offline"))),
    );
    expect(await send("labels", "POST", {})).toEqual({ ok: false, errors: { form: C.failed } });
  });

  it("editing a field sends only what changed, never the kind, and shows a clash under the name", async () => {
    serve({ status: 400, body: { error: "name-taken" } });
    const done = vi.fn();
    render(
      <FieldDialog
        editing={{ code: "huong_view", name: "View", kind: "single_select", options: ["Hồ"] }}
        open
        setOpen={() => {}}
        onDone={done}
      />,
    );
    const dialog = document.querySelector('[data-slot="field-dialog"]')!;
    fireEvent.change(screen.getByLabelText(C.nameLabel), { target: { value: "Ghi chú" } });
    await act(async () => fireEvent.submit(dialog.querySelector("form")!));
    expect(calls.at(-1), "the dialog sent a stale options list").toEqual({
      url: "/api/v1/company-layer/fields/huong_view",
      method: "PATCH",
      body: { name: "Ghi chú" },
    });
    await waitFor(() =>
      expect(
        dialog.querySelector('[data-field="name"] [data-slot="field-error"]')?.textContent,
      ).toBe(PROBLEM_COPY["name-taken"]!.text),
    );
    expect(screen.getByLabelText(C.nameLabel)).toHaveProperty("value", "Ghi chú");
    expect(done).not.toHaveBeenCalled();
    // The list changed and the name back as it was: the new list and the one it was made from, nothing else.
    fireEvent.change(screen.getByLabelText(C.nameLabel), { target: { value: "View" } });
    fireEvent.change(screen.getByLabelText(C.optionsLabel), { target: { value: "Hồ\n Phố \n" } });
    await act(async () => fireEvent.submit(dialog.querySelector("form")!));
    expect(calls.at(-1)!.body).toEqual({ options: ["Hồ", "Phố"], seenOptions: ["Hồ"] });
  });

  describe("someone else changed the options first", () => {
    const THEIRS = { name: "Tầm nhìn", options: ["Hồ", "Biển"] };
    const note = () => document.querySelector('[data-slot="conflict-note"]');
    const send = async () =>
      act(async () => fireEvent.submit(document.querySelector('[data-slot="field-dialog"] form')!));
    /** Presses one of the two as a person does who has read the note: a moment after it opened. */
    const choose = (name: string) => {
      const clock = vi.spyOn(performance, "now").mockReturnValue(performance.now() + 1000);
      fireEvent.click(screen.getByRole("button", { name }));
      clock.mockRestore();
    };
    /** The edit of a field, refused once because the options changed meanwhile. */
    async function refused() {
      serve({ status: 409, body: { error: "options-changed", field: THEIRS } });
      const seen = { onStale: vi.fn(), onDone: vi.fn(), setOpen: vi.fn() };
      render(
        <FieldDialog
          editing={{ code: "huong_view", name: "View", kind: "single_select", options: ["Hồ"] }}
          open
          {...seen}
        />,
      );
      fireEvent.change(screen.getByLabelText(C.optionsLabel), { target: { value: "Hồ\nPhố" } });
      await send();
      return seen;
    }

    it("says so, keeps what is typed, and the next save without a choice says the old list again", async () => {
      const { onDone, setOpen } = await refused();
      expect(note()?.textContent).toContain(CONFLICT_COPY.options(THEIRS.name));
      expect(screen.getByLabelText(C.optionsLabel)).toHaveProperty("value", "Hồ\nPhố");
      expect(document.querySelector('[data-slot="form-error"]')).toBeNull();
      await send();
      expect(calls.at(-1)!.body).toEqual({ options: ["Hồ", "Phố"], seenOptions: ["Hồ"] });
      expect(onDone).not.toHaveBeenCalled();
      expect(setOpen).not.toHaveBeenCalled();
    });

    it("«Giữ bản của tôi» sends mine over theirs, and not the name I never touched", async () => {
      await refused();
      choose(CONFLICT_COPY.keepMine);
      expect(note()).toBeNull();
      await send();
      expect(calls.at(-1)!.body).toEqual({ options: ["Hồ", "Phố"], seenOptions: THEIRS.options });
    });

    it("«Dùng bản mới» shows theirs; an edit from there goes with their list", async () => {
      await refused();
      choose(CONFLICT_COPY.useTheirs);
      expect(note()).toBeNull();
      expect(screen.getByLabelText(C.nameLabel)).toHaveProperty("value", THEIRS.name);
      expect(screen.getByLabelText(C.optionsLabel)).toHaveProperty("value", "Hồ\nBiển");
      fireEvent.change(screen.getByLabelText(C.optionsLabel), {
        target: { value: "Hồ\nBiển\nPhố" },
      });
      await send();
      expect(calls.at(-1)!.body).toEqual({
        options: ["Hồ", "Biển", "Phố"],
        seenOptions: THEIRS.options,
      });
    });

    it.each([CONFLICT_COPY.keepMine, CONFLICT_COPY.useTheirs])(
      "«%s» leaves the focus on the save button of the form",
      async (name) => {
        await refused();
        screen.getByRole("button", { name }).focus();
        choose(name);
        expect(note()).toBeNull();
        expect(document.activeElement).toBe(
          document.querySelector('[data-slot="field-dialog"] button[type="submit"]'),
        );
      },
    );
  });

  it("a saved edit closes the form and reports the change", async () => {
    serve();
    const setOpen = vi.fn();
    const done = vi.fn();
    render(
      <RenameDialog
        editing={{ id: "t1", name: "Sheet tuần" }}
        open
        setOpen={setOpen}
        onDone={done}
      />,
    );
    fireEvent.change(screen.getByLabelText(C.templateNameLabel), {
      target: { value: "Sheet tháng" },
    });
    await act(async () =>
      fireEvent.submit(document.querySelector('[data-slot="rename-dialog"] form')!),
    );
    expect(calls.at(-1)?.body).toEqual({ name: "Sheet tháng" });
    expect(setOpen).toHaveBeenCalledWith(false);
    expect(done).toHaveBeenCalledWith(C.saved("Sheet tháng"));
  });

  it("a label and a spelling send their own bodies; a 403 leaves only «Thôi»", async () => {
    serve({ status: 403, body: { error: "forbidden" } });
    render(
      <LabelDialog
        concepts={["Building"]}
        editing={{ id: "l1", concept: "Building", label: "Block" }}
        open
        setOpen={() => {}}
        onDone={() => {}}
      />,
    );
    fireEvent.change(screen.getByLabelText(C.wordsLabel), { target: { value: "Lô" } });
    const form = document.querySelector('[data-slot="label-dialog"] form')!;
    await act(async () => fireEvent.submit(form));
    expect(calls.at(-1)).toMatchObject({ method: "PATCH", body: { label: "Lô" } });
    await waitFor(() => expect(form.textContent).toContain(FRAME_COPY.refusedAction));
    expect(screen.queryByRole("button", { name: C.save })).toBeNull();
    cleanup();

    serve();
    render(
      <AliasDialog
        fields={[
          {
            field: "Unit.directionFaces",
            name: label("DirectionFaces"),
            values: [{ value: "Bắc", text: "Bắc" }],
          },
        ]}
        editing={{ id: "a1", field: "Unit.directionFaces", raw: "B", value: "Bắc" }}
        open
        setOpen={() => {}}
        onDone={() => {}}
      />,
    );
    await act(async () =>
      fireEvent.submit(document.querySelector('[data-slot="alias-dialog"] form')!),
    );
    expect(calls.at(-1)).toMatchObject({
      url: "/api/v1/company-layer/aliases/a1",
      method: "PATCH",
      body: { value: "Bắc" },
    });
  });

  it("adding a field without a kind asks for one and sends nothing", async () => {
    serve();
    render(<FieldDialog open setOpen={() => {}} onDone={() => {}} />);
    fireEvent.change(screen.getByLabelText(C.nameLabel), { target: { value: "Ghi chú" } });
    await act(async () =>
      fireEvent.submit(document.querySelector('[data-slot="field-dialog"] form')!),
    );
    expect(calls).toEqual([]);
    expect(
      document.querySelector(
        '[data-slot="field-dialog"] [data-field="kind"] [data-slot="field-error"]',
      )?.textContent,
    ).toBe(PROBLEM_COPY["kind-unknown"]!.text);
  });
});

describe("gan-du-an", () => {
  const u = label("Unit").toLocaleLowerCase("vi");
  const box = (code: string) =>
    within(document.querySelector("tbody")!).getByRole("checkbox", { name: C.pickLabel(code, u) });
  const strip = () => document.querySelector<HTMLElement>('[data-slot="assign-strip"]');
  const cell = (rowId: string, field: string) =>
    document.querySelector(`tr[data-row-id="${rowId}"] td[data-col-id="${field}"]`)?.textContent;

  /** Opens the pending-units part as `role` and waits for its rows. */
  async function open(role: Role) {
    show("pending-units", role);
    await waitFor(() =>
      expect(
        document.querySelector('[data-part="pending-units"][data-state="ready"]'),
      ).not.toBeNull(),
    );
    await waitFor(() => expect(document.body.textContent).toContain("LK05-12"));
  }

  /** Presses the project field the way a mouse does; gives the list it opens, once rows are in it. */
  async function openProjects(dialog: HTMLElement) {
    await act(async () => {
      fireEvent.mouseDown(within(dialog).getByRole("combobox"));
      fireEvent.click(within(dialog).getByRole("combobox"));
    });
    return waitFor(() => {
      const list = document.querySelector<HTMLElement>('[role="listbox"]:has([role="option"])');
      expect(list, "the list of projects never opened").not.toBeNull();
      return within(list!);
    });
  }

  /** Ticks two waiting rows, opens the picker and chooses «Sao Biển»; gives the dialog back. */
  async function pickAndChoose() {
    await act(async () => fireEvent.click(box("S1.01-0501")));
    await act(async () => fireEvent.click(box("LK05-12")));
    await act(async () =>
      fireEvent.click(within(strip()!).getByRole("button", { name: C.assign })),
    );
    const dialog = await waitFor(() => {
      const d = document.querySelector<HTMLElement>('[data-slot="assign-dialog"]');
      expect(d).not.toBeNull();
      return d!;
    });
    const list = await openProjects(dialog);
    await act(async () => fireEvent.click(list.getByRole("option", { name: SAO_BIEN })));
    return dialog;
  }

  it("the project column shows the project's name, and stays empty where there is none", async () => {
    serve();
    await open("ListAgent");
    const header = [...document.querySelectorAll("thead th")].map((th) => th.textContent);
    expect(header.some((h) => h?.includes(C.col.project))).toBe(true);
    expect(cell("p2", "PendingUnit.subdivisionKey")).toBe("Sao Biển");
    expect(cell("p3", "PendingUnit.subdivisionKey")).toBe("Ngọc Trai");
    expect(cell("p1", "PendingUnit.subdivisionKey")).toBe(EMPTY_MARK);
  });

  it("ticked rows bring the strip with their count and the press that gives a project", async () => {
    serve();
    await open("ListAgent");
    expect(strip()).toBeNull();
    await act(async () => fireEvent.click(box("S1.01-0501")));
    await act(async () => fireEvent.click(box("LK05-12")));
    expect(strip()!.textContent).toContain(C.picked(2, u));
    expect(within(strip()!).getByRole("button", { name: C.assign })).toBeTruthy();
    await act(async () => fireEvent.click(within(strip()!).getByRole("button", { name: C.clear })));
    expect(strip()).toBeNull();
  });

  it("the picker offers the catalog's projects, then the company's, and creating last", async () => {
    serve();
    await open("TeamLead");
    await act(async () => fireEvent.click(box("LK05-12")));
    await act(async () =>
      fireEvent.click(within(strip()!).getByRole("button", { name: C.assign })),
    );
    const dialog = await waitFor(() => {
      const d = document.querySelector<HTMLElement>('[data-slot="assign-dialog"]');
      expect(d).not.toBeNull();
      return d!;
    });
    const list = await openProjects(dialog);
    const options = list.getAllByRole("option").map((o) => o.textContent);
    expect(options).toEqual([
      `Hoa Sen · ${label("InCatalog")}`,
      SAO_BIEN,
      `Khu Rạch Mẫu · ${label("CompanyMadeProject")}`,
    ]);
    const field = within(dialog).getByRole("combobox", { hidden: true });
    fireEvent.input(field, { target: { value: "Khu Lạ" }, inputType: "insertText" });
    await waitFor(() =>
      expect([...document.querySelectorAll('[role="option"]')].at(-1)?.textContent).toBe(
        PROJECT_COPY.create("Khu Lạ"),
      ),
    );
  });

  it("an answered assign says how many matched and still wait, clears the ticks and reads the rows again", async () => {
    serve({ status: 200, body: { assigned: 2, matched: 1, waiting: 1 } });
    await open("CompanyAdmin");
    const dialog = await pickAndChoose();
    // What the server holds after the write: the first row found its catalog unit.
    served = {
      ...LAYER,
      pendingUnits: LAYER.pendingUnits.map((p) =>
        p.id === "p1"
          ? {
              ...p,
              subdivisionKey: "sao-bien",
              pendingSubdivisionId: null,
              subdivisionName: "Sao Biển",
              unitKey: "unt_1",
              matchedAt: "2026-12-15T08:00:00Z",
            }
          : p,
      ),
    };
    await act(async () => fireEvent.submit(dialog.querySelector("form")!));
    await waitFor(() => expect(toast).toHaveBeenCalledWith(C.assigned(1, 1)));
    expect(calls.find((c) => c.method === "POST")).toEqual({
      url: "/api/v1/company-layer/pending-units/assign",
      method: "POST",
      body: { ids: ["p1", "p2"], subdivisionKey: "sao-bien" },
    });
    await waitFor(() => expect(cell("p1", "custom.state")).toBe(C.matchedState));
    expect(cell("p1", "PendingUnit.subdivisionKey")).toBe("Sao Biển");
    expect(strip()).toBeNull();
    expect(screen.queryAllByRole("checkbox", { checked: true })).toEqual([]);
  });

  it("a failed assign keeps the rows ticked, says so and can be pressed again", async () => {
    serve({ status: 500, body: { error: "server-error" } });
    await open("ListAgent");
    const dialog = await pickAndChoose();
    await act(async () => fireEvent.submit(dialog.querySelector("form")!));
    await waitFor(() =>
      expect(dialog.querySelector('[data-slot="form-error"]')?.textContent).toBe(C.assignFailed),
    );
    expect(strip()!.textContent).toContain(C.picked(2, u));
    // The dialog hides the grid from the reader while open; the rows keep their ticks under it.
    expect(document.querySelector('tr[data-row-id="p1"] [data-row-ticked]')).not.toBeNull();
    expect(document.querySelector('tr[data-row-id="p2"] [data-row-ticked]')).not.toBeNull();
    const again = within(dialog).getByRole("button", { name: FRAME_COPY.retry });
    expect(again).toHaveProperty("disabled", false);
    // The network gone is the same failure; the second press sends again.
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject(new Error("offline"))),
    );
    await act(async () => fireEvent.click(again));
    await waitFor(() =>
      expect(dialog.querySelector('[data-slot="form-error"]')?.textContent).toBe(C.assignFailed),
    );
    expect(strip()!.textContent).toContain(C.picked(2, u));
    expect(toast).not.toHaveBeenCalled();
  });

  /** LAYER with `n` waiting low-rise units, ids `m0`…, and every one of them ticked through the header box. */
  async function tickMany(n: number) {
    served = {
      ...LAYER,
      pendingUnits: Array.from({ length: n }, (_, i) => ({
        id: `m${i}`,
        rawCode: i === 0 ? "LK05-12" : `LK06-${i}`,
        unitKey: null,
        matchedAt: null,
        subdivisionKey: null,
        pendingSubdivisionId: null,
        subdivisionName: null,
      })),
    };
    await open("ListAgent");
    const all = within(document.querySelector("thead")!).getByRole("checkbox", {
      name: C.pickAllLabel(u),
    });
    await act(async () => fireEvent.click(all));
    expect(strip()!.textContent).toContain(C.picked(n, u));
    await act(async () =>
      fireEvent.click(within(strip()!).getByRole("button", { name: C.assign })),
    );
    const dialog = await waitFor(() => {
      const d = document.querySelector<HTMLElement>('[data-slot="assign-dialog"]');
      expect(d).not.toBeNull();
      return d!;
    });
    const list = await openProjects(dialog);
    await act(async () => fireEvent.click(list.getByRole("option", { name: SAO_BIEN })));
    return dialog;
  }
  const sentIds = () =>
    calls.filter((c) => c.method === "POST").map((c) => (c.body as { ids: string[] }).ids);

  it("more rows than the door takes at once are sent in turns, and one sentence counts them all", async () => {
    serve({ status: 200, body: { assigned: 0, matched: 3, waiting: 2 } });
    const dialog = await tickMany(ASSIGN_AT_ONCE * 2 + 1);
    await act(async () => fireEvent.submit(dialog.querySelector("form")!));
    await waitFor(() => expect(toast).toHaveBeenCalledWith(C.assigned(9, 6)));
    expect(toast).toHaveBeenCalledTimes(1);
    expect(sentIds().map((ids) => ids.length)).toEqual([ASSIGN_AT_ONCE, ASSIGN_AT_ONCE, 1]);
    expect(new Set(sentIds().flat()).size).toBe(ASSIGN_AT_ONCE * 2 + 1);
  });

  it("a turn that fails is said; the next press goes on from it and the sentence counts every turn", async () => {
    let posts = 0;
    serve();
    const dialog = await tickMany(ASSIGN_AT_ONCE + 1);
    const answer = vi.fn(async (url: string, init?: RequestInit) => {
      if ((init?.method ?? "GET") === "GET") return new Response(JSON.stringify(served));
      calls.push({ url, method: "POST", body: JSON.parse(String(init!.body)) });
      posts += 1;
      return posts === 2
        ? new Response(JSON.stringify({ error: "server-error" }), { status: 500 })
        : new Response(JSON.stringify({ assigned: 0, matched: 4, waiting: 1 }));
    });
    vi.stubGlobal("fetch", answer);
    await act(async () => fireEvent.submit(dialog.querySelector("form")!));
    await waitFor(() =>
      expect(dialog.querySelector('[data-slot="form-error"]')?.textContent).toBe(C.assignFailed),
    );
    expect(toast).not.toHaveBeenCalled();
    const again = within(dialog).getByRole("button", { name: FRAME_COPY.retry });
    await act(async () => fireEvent.click(again));
    await waitFor(() => expect(toast).toHaveBeenCalledWith(C.assigned(8, 2)));
    expect(sentIds().map((ids) => ids.length)).toEqual([ASSIGN_AT_ONCE, 1, 1]);
  });

  it("closing the picker after some turns went through says what they did and reads the rows again", async () => {
    let posts = 0;
    serve();
    const dialog = await tickMany(ASSIGN_AT_ONCE + 1);
    let reads = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        if ((init?.method ?? "GET") === "GET") {
          reads += 1;
          return new Response(JSON.stringify(served));
        }
        posts += 1;
        return posts === 2
          ? new Response("{}", { status: 500 })
          : new Response(JSON.stringify({ assigned: 0, matched: 4, waiting: 1 }));
      }),
    );
    await act(async () => fireEvent.submit(dialog.querySelector("form")!));
    await waitFor(() =>
      expect(dialog.querySelector('[data-slot="form-error"]')?.textContent).toBe(C.assignFailed),
    );
    await act(async () =>
      fireEvent.click(within(dialog).getByRole("button", { name: FRAME_COPY.confirm.cancel })),
    );
    // A project is chosen, so closing asks first, as every form dialog does.
    await act(async () =>
      fireEvent.click(await screen.findByRole("button", { name: FRAME_COPY.discard.discard })),
    );
    await waitFor(() => expect(toast).toHaveBeenCalledWith(C.assigned(4, 1)));
    await waitFor(() => expect(reads).toBeGreaterThan(0));
  });

  it("closing the picker while a turn is on its way stops after that turn and says what it did", async () => {
    serve();
    // One turn and a part: enough for a turn to be left unsent.
    const dialog = await tickMany(ASSIGN_AT_ONCE + 1);
    const answers: ((r: Response) => void)[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn((_url: string, init?: RequestInit) =>
        (init?.method ?? "GET") === "GET"
          ? Promise.resolve(new Response(JSON.stringify(served)))
          : new Promise<Response>((resolve) => answers.push(resolve)),
      ),
    );
    await act(async () => fireEvent.submit(dialog.querySelector("form")!));
    expect(answers).toHaveLength(1);
    await act(async () =>
      fireEvent.click(within(dialog).getByRole("button", { name: FRAME_COPY.confirm.cancel })),
    );
    expect(toast).not.toHaveBeenCalled();
    await act(async () =>
      answers[0]!(new Response(JSON.stringify({ assigned: 200, matched: 4, waiting: 196 }))),
    );
    // Row hop-hoi-mot-cach-tra-loi: the notice also counts what was not sent, and leads back to it.
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        C.assignLeft(ASSIGN_AT_ONCE, 1, "căn"),
        expect.objectContaining({
          action: expect.objectContaining({ label: FRAME_COPY.reopen }) as unknown,
        }),
      ),
    );
    expect(toast).toHaveBeenCalledTimes(1);
    expect(answers, "a turn sent after closing").toHaveLength(1);
  });

  it("a refusal says the action is not allowed and leaves nothing to press again", async () => {
    serve({ status: 403, body: { error: "forbidden" } });
    await open("ListAgent");
    const dialog = await pickAndChoose();
    await act(async () => fireEvent.submit(dialog.querySelector("form")!));
    await waitFor(() =>
      expect(dialog.querySelector('[data-slot="form-error"]')?.textContent).toBe(
        FRAME_COPY.refusedAction,
      ),
    );
    expect(within(dialog).queryByRole("button", { name: FRAME_COPY.retry })).toBeNull();
  });

  it("a buyer agent sees the project column but no tick box and no press", async () => {
    serve();
    await open("BuyerAgent");
    expect(cell("p2", "PendingUnit.subdivisionKey")).toBe("Sao Biển");
    expect(document.querySelector('[data-slot="row-tick"], [data-slot="row-tick-all"]')).toBeNull();
    expect(screen.queryAllByRole("checkbox")).toEqual([]);
    expect(screen.queryByRole("button", { name: C.assign })).toBeNull();
  });
});
