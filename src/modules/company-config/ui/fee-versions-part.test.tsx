// @vitest-environment jsdom
// Row 19b (lich-su-muc-thue-phi), E6 / AC-6: «Các mức đã áp» under the fee items frame, for the four roles of a company,
// on three companies written by hand before the code: A with three versions, C that never changed, D with twelve.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { cleanup, fireEvent, render, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";

import type { FeeItemValue, FeeScheduleVersion } from "../fee-schedule";
import type { FeeScheduleView } from "../fee-store";
import { label } from "../index";
import { FEE_COPY as C, FEE_VERSIONS_COPY as V, includedItemsLine } from "./fee-copy";
import { FeePart } from "./fee-part";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("@/components/templates/notify", () => ({ notifyResult: () => {} }));

const items = (brokerage: number, registration = true): FeeItemValue[] => [
  { code: "pit", kind: "Law", rateBasisPoints: 200, included: true },
  { code: "registration", kind: "Law", rateBasisPoints: 50, included: registration },
  { code: "brokerage", kind: "Own", rateBasisPoints: brokerage, included: true },
];
const version = (id: number, day: number | null, brokerage: number): FeeScheduleVersion => ({
  id,
  validFrom: day === null ? null : new Date(Date.UTC(2026, 10, day, 3)).toISOString(),
  items: items(brokerage, day === null),
  changedByName: day === null ? null : `[Tên] ${id}`,
});
const VIEW_ITEMS: FeeScheduleView["items"] = items(100).map((i) => ({
  ...i,
  name: label(
    i.code === "pit"
      ? "PersonalIncomeTax"
      : i.code === "registration"
        ? "RegistrationFee"
        : "BrokerageFee",
  ),
  defaults: { rateBasisPoints: i.rateBasisPoints, included: true, name: "" },
  source: { kind: "default" as const },
}));
// Newest first, as the read returns them.
const COMPANIES: Record<"A" | "C" | "D", FeeScheduleVersion[]> = {
  A: [version(3, 20, 100), version(2, 14, 200), version(1, null, 100)],
  C: [version(1, null, 100)],
  D: [
    ...Array.from({ length: 11 }, (_, k) => version(12 - k, 20 - k, 100 + 10 * (11 - k))),
    version(1, null, 100),
  ],
};
const ROLES: Role[] = ["CompanyAdmin", "ListAgent", "BuyerAgent", "TeamLead"];

beforeAll(() => {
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

async function show(role: Role, versions: FeeScheduleVersion[]) {
  const view: FeeScheduleView = { items: VIEW_ITEMS, versions };
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(view), { status: 200 })),
  );
  render(
    <SessionRoles roles={[role]}>
      <FeePart screenTitle={label("CompanyLayer")} />
    </SessionRoles>,
  );
  await waitFor(() => expect(document.querySelector('[data-state="ready"]')).not.toBeNull());
  return document.querySelector('[data-slot="fee-versions"]') as HTMLElement;
}
const lines = (frame: HTMLElement) => within(frame).queryAllByRole("listitem");

describe("E6, AC-6", () => {
  it("cac-muc-12-o: bốn vai × ba sàn thấy giống nhau, mới nhất trên đầu, không ô sửa", async () => {
    let cells = 0;
    for (const role of ROLES) {
      // A: three lines, the first «Đang áp», the last «Từ trước».
      let frame = await show(role, COMPANIES.A);
      expect(frame, `cac-muc-12-o: ${role} A`).not.toBeNull();
      let rows = lines(frame);
      expect(rows, `cac-muc-12-o: ${role} A 3 dòng`).toHaveLength(3);
      expect(rows[0]!.textContent, `cac-muc-12-o: ${role} A dòng đầu «${V.current}»`).toContain(
        V.current,
      );
      expect(
        rows[0]!.textContent,
        `cac-muc-12-o: ${role} A dòng «${V.current}» là mức mới nhất`,
      ).toContain("[Tên] 3");
      expect(rows[1]!.textContent).not.toContain(V.current);
      expect(rows[2]!.textContent, `cac-muc-12-o: ${role} A dòng cuối «${V.fromBefore}»`).toContain(
        V.fromBefore,
      );
      expect(
        rows[2]!.textContent,
        `cac-muc-12-o: ${role} A dòng «${V.fromBefore}» không tên người`,
      ).not.toContain("[Tên]");
      // The 14/11 version has registration off: its line lists only the switched-on items.
      expect(rows[1]!.textContent).toContain(`${label("BrokerageFee")} 2%`);
      expect(rows[1]!.textContent).not.toContain(label("RegistrationFee"));
      expect(
        within(frame).queryAllByRole("textbox"),
        `cac-muc-12-o: ${role} A không ô sửa`,
      ).toHaveLength(0);
      expect(within(frame).queryAllByRole("switch")).toHaveLength(0);
      // No «…» in the frame. The same two queries find the real «…» of the own item on the admin's page (the
      // positive control), so a renamed button cannot turn this line into one that never matches.
      const brokerage = label("BrokerageFee");
      if (role === "CompanyAdmin") {
        expect(
          document.querySelectorAll('[data-slot="row-actions"]').length,
          `cac-muc-12-o: ${role} A «…» của khoản riêng có trên trang`,
        ).toBeGreaterThan(0);
        expect(document.body.querySelector(`[aria-label="${C.more(brokerage)}"]`)).not.toBeNull();
      }
      expect(
        frame.querySelectorAll('[data-slot="row-actions"]'),
        `cac-muc-12-o: ${role} A không «…» trong khung`,
      ).toHaveLength(0);
      expect(frame.querySelector(`[aria-label="${C.more(brokerage)}"]`)).toBeNull();
      cells += 1;
      cleanup();

      // C: never changed.
      frame = await show(role, COMPANIES.C);
      expect(frame.textContent, `cac-muc-12-o: ${role} C`).toContain(V.noChange);
      cells += 1;
      cleanup();

      // D: ten lines, then «Xem thêm» opens the other two.
      frame = await show(role, COMPANIES.D);
      rows = lines(frame);
      expect(rows, `cac-muc-12-o: ${role} D 10 dòng`).toHaveLength(10);
      const more = frame.querySelector('[data-slot="fee-versions-more"]') as HTMLButtonElement;
      expect(more.textContent).toBe(V.more(2));
      fireEvent.click(more);
      expect(lines(frame), `cac-muc-12-o: ${role} D Xem thêm`).toHaveLength(12);
      cells += 1;
      cleanup();
    }
    expect(cells).toBe(12);
    console.log(`cac-muc-12-o: ${cells} ô`);
  });

  it("ghep-framed-list: khung dựng bằng FramedList của họ danh sách khung, không khung tự vẽ", () => {
    const src = readFileSync(join(__dirname, "fee-versions-part.tsx"), "utf8");
    expect(src).toContain('from "@/components/candidate/framed-list"');
    expect(src).not.toMatch(/<(section|article|ul|ol|table)\b/);
    expect(src).not.toMatch(/className="[^"]*\b(border|rounded|shadow)\b/);
  });
});

// E5 «chu-tu-bang-nhan»: every concept word of the line comes from the label table (ontology/labels.yaml); the files
// that build and show the line never write one by hand.
describe("chu-tu-bang-nhan (E5)", () => {
  const CONCEPTS = [
    "NetToSeller",
    "ListPrice",
    "FeeExcluded",
    "PersonalIncomeTax",
    "RegistrationFee",
    "BrokerageFee",
  ] as const;

  it("the line's concept words are the labels", () => {
    expect(V.netExcluded).toBe(
      `${label("NetToSeller")} bằng ${label("ListPrice")} (${label("FeeExcluded")})`,
    );
    expect(V.netLine("1 tỷ", "từ trước", "x")).toBe(
      `${label("NetToSeller")} 1 tỷ · theo mức từ trước: x`,
    );
    expect(
      includedItemsLine([
        { code: "pit", kind: "Law", rateBasisPoints: 200, included: true },
        { code: "registration", kind: "Law", rateBasisPoints: 50, included: true },
        { code: "brokerage", kind: "Own", rateBasisPoints: 100, included: true },
      ]),
    ).toBe(
      `${label("PersonalIncomeTax")} 2% · ${label("RegistrationFee")} 0,5% · ${label("BrokerageFee")} 1%`,
    );
  });

  it("no file of the line writes a label by hand", () => {
    const files = [
      "src/modules/listings/ui/record-parts/net.tsx",
      "src/app/(app)/inventory-fees.ts",
      "src/modules/company-config/ui/fee-versions-part.tsx",
    ];
    for (const f of files) {
      const src = readFileSync(join(__dirname, "../../../..", f), "utf8");
      for (const c of CONCEPTS) {
        expect(src.includes(label(c)), `chu-tu-bang-nhan: ${f} viết tay «${label(c)}»`).toBe(false);
      }
    }
  });
});
