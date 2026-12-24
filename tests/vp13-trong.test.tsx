// @vitest-environment jsdom
// Row VP13, AC-1 (E1): the empty region of the five grid parts of the company layer. The sentence under the title is
// the one of the table «Câu trống của năm phần» in the row's design document, word for word, for a role that may add
// (CompanyAdmin) and one that may not (BuyerAgent); no sentence names the import screen; the empty region holds no
// button; a failed read still offers «Thử lại». decision:empty-state-actions
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { GRID_COPY } from "@/components/candidate/grid-copy";
import type { Role } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import type { GridPart } from "@/modules/company-config/ui/copy";
import { CompanyLayerScreen } from "@/modules/company-config/ui/layer-screen";
import { SessionRoles } from "@/modules/identity/ui";

import { tallGridViewport } from "./virtual-viewport";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));

const DESIGN = join(__dirname, "../_acceptance/trong-chan-khung-chu-trinh-duyet/design.md");
const PART_BY_NAME: Record<string, GridPart> = {
  "Nhãn riêng": "labels",
  "Trường riêng": "fields",
  "Từ điển giá trị": "aliases",
  "Căn chờ khớp": "pending-units",
  "Mẫu nhập": "templates",
};

/** The ten cells of the table, read from the design document the owner approved. */
function designTable(): Record<GridPart, { add: string; other: string }> {
  const text = readFileSync(DESIGN, "utf8");
  const start = text.indexOf("### Câu trống của năm phần");
  const rows = text
    .slice(start)
    .split("\n")
    .filter((l) => l.startsWith("| ") && !l.startsWith("| Phần") && !l.startsWith("|---"));
  const out = {} as Record<GridPart, { add: string; other: string }>;
  for (const row of rows) {
    const [name, add, other] = row
      .split("|")
      .slice(1, 4)
      .map((c) => c.trim());
    const part = PART_BY_NAME[name!];
    if (!part) break;
    const clean = (s: string) => s.replace(/\s*\(giữ nguyên\)$/, "");
    out[part] = { add: clean(add!), other: other === "như cột trái" ? clean(add!) : clean(other!) };
  }
  return out;
}

const EMPTY = {
  labels: [],
  fields: [],
  aliases: [],
  pendingUnits: [],
  templates: [],
  pendingProjects: [],
};

function serve(ok: boolean) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      ok
        ? new Response(JSON.stringify(EMPTY), { status: 200 })
        : new Response("{}", { status: 500 }),
    ),
  );
}

function show(part: GridPart, role: Role) {
  return render(
    <SessionRoles roles={[role]}>
      <CompanyLayerScreen part={part} concepts={["Unit"]} />
    </SessionRoles>,
  );
}

async function emptyRegion(): Promise<HTMLElement> {
  return waitFor(() => {
    const el = document.querySelector<HTMLElement>('[data-slot="region-state"][data-kind="empty"]');
    if (!el) throw new Error("no empty region yet");
    return el;
  });
}

beforeAll(() => {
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
});

const TABLE = designTable();
const PARTS = Object.values(PART_BY_NAME);
const ADD_ROLE: Role = "CompanyAdmin";
const READ_ROLE: Role = "BuyerAgent";

describe("trống — the empty region of the company layer (E1)", () => {
  it("the design table has the five parts", () => {
    expect(Object.keys(TABLE).sort()).toEqual([...PARTS].sort());
  });

  for (const part of PARTS) {
    for (const role of [ADD_ROLE, READ_ROLE]) {
      it(`${part} · ${role}: the sentence of the design table, no button, no import screen`, async () => {
        serve(true);
        show(part, role);
        const region = await emptyRegion();
        const why = region.querySelector('[data-slot="empty-description"]')?.textContent ?? "";
        const want = role === ADD_ROLE ? TABLE[part].add : TABLE[part].other;
        expect(why, `empty why of ${part} differs from the design table`).toBe(want);
        expect(
          region.querySelectorAll("button").length,
          `empty region of ${part} holds a button: ${region.querySelector("button")?.textContent ?? ""}`,
        ).toBe(0);
        expect(region.textContent, `empty region of ${part} says Tải lại`).not.toContain("Tải lại");
        expect(why, `empty why of ${part} names the import screen`).not.toContain(
          label("ImportScreen"),
        );
        if (role === READ_ROLE && part === "labels") {
          expect(
            why,
            "empty why for a role without addCompanyLayer names Thêm nhãn riêng",
          ).not.toContain(label("AddCompanyLabel"));
        }
        if (role === ADD_ROLE && part === "labels") {
          expect(why, "empty why of labels does not name Thêm nhãn riêng").toContain(
            `«${label("AddCompanyLabel")}»`,
          );
        }
      });
    }
  }

  it("a failed read still offers «Thử lại» (positive control)", async () => {
    serve(false);
    show("labels", ADD_ROLE);
    expect(await screen.findByRole("button", { name: GRID_COPY.retry })).toBeTruthy();
  });
});
