// @vitest-environment jsdom
// Row DT-11 (danh-muc-du-an-vnre), eval E6 «tell two projects apart» on the screen: the rows of the project field, as the
// person reads them, for projects the search door answered with. The words come from the product's own rule.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  projectHints,
  searchProjectNames,
  type CatalogProject,
} from "@/modules/company-config/project-names";
import {
  NO_PROJECT,
  ProjectField,
  projectToSend,
  type ProjectDraft,
} from "@/modules/company-config/ui";
import { projectRows } from "@/modules/company-config/ui/project-suggest";

const TWIN = { name: "[MAU] Song Sinh", ward: "[MAU] Phường 1", builderName: "[MAU] Chủ A" };
const CATALOG: CatalogProject[] = [
  { subdivisionKey: "vnre-1", sourceId: "1", ...TWIN, buildingCount: 3 },
  { subdivisionKey: "vnre-2", sourceId: "2", ...TWIN, buildingCount: 5 },
  { subdivisionKey: "vnre-3", sourceId: "3", name: "[MAU] Đồng Lúa", ward: "[MAU] Phường 2" },
  { subdivisionKey: "mau-tep", name: "[MAU] Không Phường" },
];

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.getAnimations ??= () => [];
  const hints = projectHints(CATALOG);
  const options = CATALOG.map(({ subdivisionKey, name }) => {
    const hint = hints.get(subdivisionKey);
    return { source: "catalog" as const, subdivisionKey, name, ...(hint ? { hint } : {}) };
  });
  vi.stubGlobal("fetch", (url: string) => {
    const typed = new URL(url, "http://x").searchParams.get("name") ?? "";
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(searchProjectNames(typed, options)),
    });
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

let draft: ProjectDraft;
function Form() {
  const [value, setValue] = useState<ProjectDraft>(NO_PROJECT);
  const keep = (d: ProjectDraft) => {
    draft = d;
    setValue(d);
  };
  return <ProjectField id="du-an" draft={value} onChange={keep} />;
}
async function type(text: string) {
  const input = document.getElementById("du-an") as HTMLInputElement;
  fireEvent.focus(input);
  fireEvent.input(input, { target: { value: text }, inputType: "insertText" });
  await act(async () => void (await vi.advanceTimersByTimeAsync(400)));
}
const rows = () => screen.queryAllByRole("option").map((o) => o.textContent);

describe("tell two projects apart", () => {
  it("each row says its ward, and two of one name read differently", async () => {
    render(<Form />);
    await type("[mau]");
    const got = rows().filter((r) => r?.includes("Trong danh mục"));
    expect(new Set(got).size, `two rows read the same: ${got.join(" | ")}`).toBe(CATALOG.length);
    expect(got).toEqual([
      "[MAU] Đồng Lúa · Trong danh mục · [MAU] Phường 2",
      "[MAU] Không Phường · Trong danh mục",
      "[MAU] Song Sinh · Trong danh mục · [MAU] Phường 1 · [MAU] Chủ A · 3 toà",
      "[MAU] Song Sinh · Trong danh mục · [MAU] Phường 1 · [MAU] Chủ A · 5 toà",
    ]);
  });

  it("the row pressed is the project sent; the name alone, held by two, is not a choice", async () => {
    render(<Form />);
    await type("song sinh");
    expect(projectToSend(draft).ok).toBe(false);
    fireEvent.click(screen.getByRole("option", { name: /5 toà/ }));
    expect(projectToSend(draft)).toEqual({ ok: true, choice: { subdivisionKey: "vnre-2" } });
  });

  it("a name the company linked says both names, and what is sent stays the company's project", () => {
    const linked = {
      source: "company" as const,
      pendingSubdivisionId: "own-1",
      name: "[MAU] Khu Cũ",
      linkedTo: { subdivisionKey: "vnre-3", name: "[MAU] Đồng Lúa" },
    };
    const result = searchProjectNames("[MAU] Khu Cũ", [linked]);
    const [row] = projectRows({ status: "done", result }, "[MAU] Khu Cũ").flatMap((g) => g.items);
    expect(row).toMatchObject({
      text: "[MAU] Khu Cũ · Trong danh mục là [MAU] Đồng Lúa",
      pick: { kind: "company", pendingSubdivisionId: "own-1" },
    });
  });
});
