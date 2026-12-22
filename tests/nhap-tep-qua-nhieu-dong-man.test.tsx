// @vitest-environment jsdom
// E2 of row 11b (nhap-tep-qua-nhieu-dong): the Nạp tệp screen never stays on «Đang đọc tệp…». A file past the row limit
// says so at the file problem place, a reader that throws anything says the file cannot be read, and a good file chosen
// after either reads and goes on. Written before the fix; tests/nhap-excel-man.test.tsx keeps the rest of the screen.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { SessionRoles } from "@/modules/identity/ui";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C, PROBLEM_WORDS, STEP_WORDS } from "@/modules/imports/ui/copy";

// The reader stays real; a case may make it throw once, the way an unforeseen failure of the browser would.
const breakWith = vi.hoisted(() => ({ next: undefined as unknown, armed: false }));
vi.mock("@/modules/imports/read-file", async (load) => {
  const real = await load<typeof import("@/modules/imports/read-file")>();
  return {
    ...real,
    readTable: async (...args: Parameters<typeof real.readTable>) => {
      if (breakWith.armed) {
        breakWith.armed = false;
        throw breakWith.next;
      }
      return real.readTable(...args);
    },
  };
});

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
  breakWith.armed = false;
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
  counts: { keep: 1, fixed: 1, ask: 0, block: 0 },
  createCount: 1,
  keptCount: 0,
  canApply: true,
  questions: [],
};

/** A server that answers the preview; returns the preview calls the screen made. */
function server() {
  const previews: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      if (url.endsWith("/preview")) {
        previews.push(url);
        return Response.json(MARKED);
      }
      return Response.json({}, { status: 404 });
    }),
  );
  return previews;
}

const mount = () =>
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );

async function choose(name: string, text: string) {
  const input = screen.getByLabelText(C.drop) as HTMLInputElement;
  await act(async () => {
    fireEvent.change(input, { target: { files: [new File([text], name)] } });
  });
}

const tooMany = () => `Mã căn\n${Array.from({ length: 200_000 }, (_, i) => `X-${i}`).join("\n")}\n`;
const GOOD = "Mã căn\nA-1\nA-2\n";

/** The file problem place reads these words, the screen is not busy, and no wait region is left. */
async function says(words: string) {
  await waitFor(
    () => expect(screen.queryByText(C.reading), "still busy after the read failed").toBeNull(),
    { timeout: 20_000 },
  );
  const alert = document.querySelector('[data-state="tep-loi"]');
  expect(alert, "still busy after the read failed").not.toBeNull();
  expect(alert?.getAttribute("role")).toBe("alert");
  expect(alert?.textContent).toContain(words);
  expect(alert?.textContent).toContain(C.chooseAgain);
  // Row NT-P (AC-3): the drop zone with its «Chọn tệp» button is back, and no row names the file that failed.
  expect(document.querySelector('[data-slot="file-pick"][data-state="chua-chon"]')).not.toBeNull();
  // The step's wait is a DataRegion shown only while the file is read.
  expect(document.querySelector('[data-slot="data-region"]')).toBeNull();
}

const selectedStep = () => screen.getByRole("tab", { selected: true }).textContent ?? "";

describe("qua-nhieu-dong-man: the choose-file step never stays busy", () => {
  it("AC-1: a .csv of 200,000 rows says too many rows, sends no preview and stays on step 1", async () => {
    const previews = server();
    mount();
    await choose("nhieu.csv", tooMany());
    await says(PROBLEM_WORDS["too-many-rows"]);
    expect(previews).toEqual([]);
    expect(selectedStep()).toContain(STEP_WORDS[0]);
  }, 30_000);

  it("AC-5: a reader that throws an Error says the file cannot be read", async () => {
    server();
    mount();
    breakWith.next = new Error("x");
    breakWith.armed = true;
    await choose("gon.csv", GOOD);
    await says(PROBLEM_WORDS.broken);
  });

  it("AC-5: a reader that throws something that is not an Error says the same", async () => {
    server();
    mount();
    breakWith.next = "x";
    breakWith.armed = true;
    await choose("gon.csv", GOOD);
    await says(PROBLEM_WORDS.broken);
  });

  it("AC-6: after the too-many-rows message a good file reads, previews once and goes on to step 2", async () => {
    const previews = server();
    mount();
    await choose("nhieu.csv", tooMany());
    await says(PROBLEM_WORDS["too-many-rows"]);
    await choose("gon.csv", GOOD);
    await waitFor(() => expect(document.querySelector('[data-state="tep-loi"]')).toBeNull());
    await waitFor(() => expect(previews).toHaveLength(1));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: new RegExp(`^${C.next}`) })).toBeTruthy(),
    );
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${C.next}`) }));
    await waitFor(() => expect(selectedStep()).toContain(STEP_WORDS[1]));
  }, 30_000);

  it("control: a good file the first time shows no message", async () => {
    const previews = server();
    mount();
    await choose("gon.csv", GOOD);
    await waitFor(() => expect(previews).toHaveLength(1));
    expect(document.querySelector('[data-state="tep-loi"]')).toBeNull();
  });
});
