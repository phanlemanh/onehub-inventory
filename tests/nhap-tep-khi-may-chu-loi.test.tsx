// @vitest-environment jsdom
// Row 11a (nhap-tep-khi-may-chu-loi): the team lead's list of list agents on the Nạp tệp screen, when the request fails.
// A server error (any code, or a 200 whose body is not a list) and a dropped connection each say so where the picker
// stands, with «Thử lại»; a retry that works brings the picker back on the same step, and the import writes for the
// agent chosen. A list agent importing for itself never loads the list.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";

beforeAll(() => {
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
  vi.unstubAllGlobals();
});

const MARKED = {
  columns: [
    {
      index: 0,
      header: "Mã căn",
      target: { standard: "unitCode" },
      mark: "fixed",
      why: "header-dictionary",
      learnLabel: null,
    },
  ],
  cells: [[{ mark: "keep", value: "unt_1", why: "catalog" }]],
  rows: [{ fate: "create", unit: { unitKey: "unt_1" } }],
  counts: { keep: 7, fixed: 1, ask: 0, block: 0 },
  createCount: 1,
  keptCount: 0,
  canApply: true,
  questions: [],
};

const AGENTS = [
  { userId: "u1", name: "[Tên] A" },
  { userId: "u2", name: "[Tên] B" },
];
const LIST = "/api/v1/imports/list-agents";

/** One answer of the list agent request: a Response, "offline" (the request never reaches the server) or "hang". */
type ListAnswer = Response | "offline" | "hang";

/**
 * A fake server. `list` answers the list agent requests in order (the last one repeats). Returns every request sent,
 * as «METHOD url», and the bodies of the POSTs to /api/v1/imports.
 */
function server(list: ListAnswer[]) {
  const sent: string[] = [];
  const opened: unknown[] = [];
  const batches: { choices?: { skipRows?: number[] } }[] = [];
  let release: (() => void) | null = null;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      sent.push(`${method} ${url}`);
      if (url === LIST) {
        const next = list.length > 1 ? list.shift()! : list[0]!;
        if (next === "offline") throw new TypeError("network");
        if (next === "hang") {
          await new Promise<void>((r) => (release = r));
          return Response.json(AGENTS);
        }
        return next.clone();
      }
      if (method === "GET") return Response.json([]);
      if (url.endsWith("/preview")) return Response.json(MARKED);
      if (url === "/api/v1/imports") {
        opened.push(JSON.parse(String(init?.body ?? "{}")));
        return Response.json({ id: "run-1" }, { status: 201 });
      }
      if (url.endsWith("/batches")) {
        batches.push(JSON.parse(String(init?.body ?? "{}")));
        return Response.json({ created: 1, done: true, learned: [] });
      }
      return Response.json({}, { status: 404 });
    }),
  );
  return { sent, opened, batches, release: () => release?.() };
}

const mount = (role: Role = "TeamLead") =>
  render(
    <SessionRoles roles={[role]}>
      <ImportWizard />
    </SessionRoles>,
  );

/** Chooses a one-row CSV and walks to the preview step (step 4). */
async function toPreview(sent: string[]) {
  const input = screen.getByLabelText(C.drop) as HTMLInputElement;
  await act(async () => {
    fireEvent.change(input, { target: { files: [new File(["Mã căn\nS1.01-0905\n"], "a.csv")] } });
  });
  await waitFor(() => expect(sent).toContain("POST /api/v1/imports/preview"));
  for (let i = 0; i < 3; i += 1)
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${C.next}`) })),
    );
  await waitFor(() => expect(document.querySelector('[data-state="dem-dau"]')).toBeTruthy());
}

const listAlert = () => document.querySelector('[data-state="dau-chu-loi"]');
const picker = () => screen.queryByRole("combobox", { name: C.pickAgent });
const listCalls = (sent: string[]) => sent.filter((s) => s === `GET ${LIST}`).length;
const posts = (sent: string[]) =>
  sent.filter((s) => s.startsWith("POST /api/v1/imports/run-1") || s === "POST /api/v1/imports");

describe("nhap-tep-khi-may-chu-loi", () => {
  it("control: the list loads, the picker shows and no list error is said", async () => {
    const { sent } = server([Response.json(AGENTS)]);
    mount();
    await toPreview(sent);
    expect(picker(), "control: picker shown").toBeTruthy();
    expect(listAlert(), "control: no list error").toBeNull();
  });

  it("AC-1: a server error says so where the picker stands, with Thử lại, and the screen does not fall", async () => {
    const { sent } = server([Response.json({ error: "server-error" }, { status: 500 })]);
    mount();
    await toPreview(sent);
    expect(listAlert(), "list agents failed: no alert").toBeTruthy();
    expect(listAlert()?.getAttribute("role")).toBe("alert");
    expect(listAlert()?.textContent).toContain(C.agentsFailed(false));
    expect(screen.getByRole("button", { name: C.retry })).toBeTruthy();
    expect(picker(), "no empty picker while the list failed").toBeNull();
  });

  it("AC-1: a 200 whose body is not a list is a server error too", async () => {
    const { sent } = server([Response.json({ error: "x" })]);
    mount();
    await toPreview(sent);
    expect(listAlert(), "list agents failed: no alert").toBeTruthy();
    expect(listAlert()?.textContent).toContain(C.agentsFailed(false));
    expect(picker()).toBeNull();
  });

  it("AC-2: a dropped connection says the network is gone, not an empty list", async () => {
    const { sent } = server(["offline"]);
    mount();
    await toPreview(sent);
    expect(listAlert(), "list agents failed: no alert").toBeTruthy();
    expect(listAlert()?.textContent).toContain(C.agentsFailed(true));
    expect(picker(), "no empty picker while offline").toBeNull();
  });

  it("AC-3: Thử lại that works brings the picker back on the same step with the row skipped before, and Áp writes for the agent chosen", async () => {
    const { sent, opened, batches } = server([
      Response.json({ error: "server-error" }, { status: 500 }),
      Response.json(AGENTS),
    ]);
    mount();
    await toPreview(sent);
    // A choice made before the failure: the first row is skipped on the preview.
    await act(async () => fireEvent.click(screen.getByRole("button", { name: `${C.skipRow} 1` })));
    expect(screen.getByRole("button", { name: `${C.skipRow} 1` }).textContent).toBe(C.keepRow);
    expect(listAlert(), "list agents failed: no alert").toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.retry })));
    await waitFor(() => expect(picker(), "picker back after retry").toBeTruthy());
    expect(listAlert()).toBeNull();
    expect(
      document.querySelector('[data-mark="keep"]')?.textContent,
      "same step, same counts",
    ).toBe("7");
    expect(
      screen.getByRole("button", { name: `${C.skipRow} 1` }).textContent,
      "the skipped row is still skipped after the retry",
    ).toBe(C.keepRow);
    // The second agent, so a screen that always sends the first one is caught.
    await act(async () => fireEvent.click(picker()!));
    const optionB = await screen.findByRole("option", { name: "[Tên] B" });
    // The select picks an item on the press and release of a pointer, not on a bare click event.
    await act(async () => {
      fireEvent.pointerDown(optionB, { pointerType: "mouse" });
      fireEvent.mouseDown(optionB);
      fireEvent.pointerUp(optionB, { pointerType: "mouse" });
      fireEvent.mouseUp(optionB);
      fireEvent.click(optionB);
    });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.apply(1, 0) })));
    await waitFor(() => expect(screen.getByText(C.done(1))).toBeTruthy());
    expect(opened).toEqual([expect.objectContaining({ listAgentUserId: "u2" })]);
    expect(batches.map((b) => b.choices?.skipRows)).toEqual([[0]]);
  });

  it("AC-4: a retry that fails again says the new reason, and a second press while it runs sends nothing more", async () => {
    const { sent, release } = server([
      Response.json({ error: "server-error" }, { status: 500 }),
      "offline",
      "hang",
    ]);
    mount();
    await toPreview(sent);
    expect(listAlert()?.textContent, "list agents failed: no alert").toContain(
      C.agentsFailed(false),
    );
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.retry })));
    await waitFor(() => expect(listAlert()?.textContent).toContain(C.agentsFailed(true)));
    expect(listCalls(sent)).toBe(2);
    expect((screen.getByRole("button", { name: C.retry }) as HTMLButtonElement).disabled).toBe(
      false,
    );
    // The third answer hangs: pressing again while it runs adds no request, and no empty picker shows meanwhile.
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.retry })));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.retry })));
    expect(listCalls(sent), "one request per retry while one runs").toBe(3);
    expect(picker(), "no empty picker while the retry runs").toBeNull();
    expect((screen.getByRole("button", { name: C.retry }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    await act(async () => release());
    await waitFor(() => expect(picker()).toBeTruthy());
  });

  it("AC-5: Áp while the list failed writes nothing and takes the focus to Thử lại; a retry that works then opens a clean picker", async () => {
    const { sent } = server([
      Response.json({ error: "server-error" }, { status: 500 }),
      Response.json(AGENTS),
    ]);
    mount();
    await toPreview(sent);
    expect(listAlert(), "list agents failed: no alert").toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.apply(1, 0) })));
    expect(posts(sent), "nothing written").toEqual([]);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: C.retry }));
    expect(document.querySelector('[data-slot="field-missing"]'), "no second line").toBeNull();
    // The press made while the list failed is not a press on the picker: after the retry the field is not marked missing.
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.retry })));
    await waitFor(() => expect(picker(), "picker back after retry").toBeTruthy());
    expect(
      document.querySelector('[data-slot="field-missing"]'),
      "picker after retry: no missing-agent line",
    ).toBeNull();
    expect(picker()?.getAttribute("aria-invalid"), "picker after retry: not invalid").toBeNull();
  });

  it("AC-6: a list agent importing for itself never loads the list and sees no list error", async () => {
    const { sent } = server([Response.json({ error: "server-error" }, { status: 500 })]);
    mount("ListAgent");
    await toPreview(sent);
    expect(listCalls(sent)).toBe(0);
    expect(listAlert()).toBeNull();
    expect(picker()).toBeNull();
  });
});
