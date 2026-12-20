// @vitest-environment jsdom
// E2 of NT-C2 (nap-tep-gia-tri-theo-nhom; AC-2, AC-3): a group of spellings is answered with one button that answers
// every spelling of it; a doubt keeps its typed answer. The reader and markTable are real; the server is a fake that
// answers each preview with markTable's own table and records every call.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { SessionRoles } from "@/modules/identity/ui";
import { fold, label } from "@/modules/company-config";
import { markTable, type Choices, type LayerView } from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };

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

type Body = { headers: string[]; rows: string[][]; choices: Choices };
function server() {
  const calls: { url: string; body: Body }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      const body = JSON.parse(String(init.body)) as Body;
      calls.push({ url, body });
      if (url.endsWith("/preview"))
        return Response.json(
          markTable(
            body,
            { layer: LAYER, today: "2026-12-17", units: new Map(), listed: new Set() },
            body.choices,
          ),
        );
      if (url === "/api/v1/imports") return Response.json({ id: "run-1" }, { status: 201 });
      if (url.endsWith("/batches")) return Response.json({ created: 1, done: true, learned: [] });
      return Response.json({}, { status: 404 });
    }),
  );
  return {
    calls,
    previews: () => calls.filter((c) => c.url.endsWith("/preview")).map((c) => c.body),
  };
}

const csv = (rows: readonly (readonly string[])[]) =>
  rows.map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(",")).join("\n");

/** Opens the screen on a file and goes to one of its steps, counted from 1. */
async function open(rows: readonly (readonly string[])[], step: number) {
  const s = server();
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  await act(async () => {
    fireEvent.change(screen.getByLabelText(C.drop), {
      target: { files: [new File([csv(rows)], "tep.csv")] },
    });
  });
  await waitFor(() => expect(s.previews()).toHaveLength(1));
  await goTo(step);
  return s;
}
async function goTo(step: number) {
  await act(async () => {
    fireEvent.click(screen.getAllByRole("tab")[step - 1]!);
  });
}

const SUBTYPE = label("PropertySubType");
const SIX = ["LK", "LK", "LK", "lk.", "LK-", "-LK", "(LK)", "LK!"];
/** One closed column written six ways, and a number Excel made a day. */
const FILE = [
  ["Mã căn", SUBTYPE, "Diện tích"],
  ...SIX.map((c, i) => [`A-${i + 1}`, c, i === 0 ? "08/05/2026" : "75,2"]),
];

const fieldsetOf = (text: string) => {
  const found = [...document.querySelectorAll("fieldset")].find((f) =>
    f.querySelector("legend")?.textContent?.includes(`«${text}»`),
  );
  if (!found) throw new Error(`no question about ${text}`);
  return found;
};
const lastValues = (s: { previews: () => Body[] }) => s.previews().at(-1)!.choices.values;

describe("a group of spellings is answered with one button", () => {
  it("the group shows its leading spelling, a few others, its cells and a button per value", async () => {
    await open(FILE, 3);
    const box = fieldsetOf("LK");
    expect(box.querySelector("legend")!.textContent).toContain("8 ô");
    expect(box.textContent).toContain(C.alsoWritten(["lk.", "LK-", "-LK"]));
    const buttons = within(box)
      .getAllByRole("button")
      .map((b) => b.textContent);
    expect(buttons).toEqual([
      label("SubTypeCondominium"),
      label("SubTypeTownhouse"),
      label("SubTypeSingleFamily"),
      label("SubTypeLand"),
      C.keepAsWritten,
    ]);
    expect(within(box).queryAllByRole("textbox"), "typed answer box").toHaveLength(0);
  });

  it("one button answers every spelling of the group, and the group asks no more", async () => {
    const s = await open(FILE, 3);
    await act(async () => {
      fireEvent.click(
        within(fieldsetOf("LK")).getByRole("button", { name: label("SubTypeTownhouse") }),
      );
    });
    await waitFor(() => expect(s.previews().length).toBeGreaterThan(1));
    const values = lastValues(s);
    // Each answer carries its spelling as written, so the last batch remembers it whole (S4-r1 t4).
    const written: Record<string, string> = {
      "1|lk": "LK",
      "1|lk.": "lk.",
      "1|lk-": "LK-",
      "1|-lk": "-LK",
      "1|(lk)": "(LK)",
      "1|lk!": "LK!",
    };
    const keys = Object.keys(written);
    for (const k of keys)
      expect(values[k], "hidden spelling unanswered").toEqual({
        value: "Townhouse",
        remember: true,
        raw: written[k],
      });
    expect(Object.keys(values).filter((k) => k.startsWith("1|"))).toHaveLength(keys.length);
    await waitFor(() => expect(() => fieldsetOf("LK"), "answered group still asks").toThrow());
  });

  it("keeping the words as written answers every spelling, remembers none, and stays pressed", async () => {
    const s = await open(FILE, 3);
    await act(async () => {
      fireEvent.click(within(fieldsetOf("LK")).getByRole("button", { name: C.keepAsWritten }));
    });
    await waitFor(() => expect(s.previews().length).toBeGreaterThan(1));
    const values = lastValues(s);
    const mine = Object.entries(values).filter(([k]) => k.startsWith("1|"));
    expect(mine).toHaveLength(6);
    for (const [k, v] of mine)
      expect(v).toEqual({
        value: null,
        remember: false,
        raw: SIX.find((x) => `1|${fold(x)}` === k),
      });
    await waitFor(() =>
      expect(
        within(fieldsetOf("LK"))
          .getByRole("button", { name: C.keepAsWritten })
          .getAttribute("aria-pressed"),
      ).toBe("true"),
    );
  });

  it("a doubt about one cell keeps its typed answer", async () => {
    await open(FILE, 3);
    expect(within(fieldsetOf("08/05/2026")).getAllByRole("textbox")).toHaveLength(1);
  });
});
