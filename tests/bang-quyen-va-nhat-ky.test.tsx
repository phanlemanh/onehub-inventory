// @vitest-environment jsdom
// Row 19a (bang-quyen-va-nhat-ky), E1, E2, E7: the two settings pages' parts on the owner's option A (Hỏi-4). The wanted
// words are written by hand from the contract, never derived from the code they check.
//   trang quyền   — one row per live action, grouped by entity; a row names, in the order of the four roles, each role
//                   that may do it with «Toàn sàn» or «Của tôi», and no role that may not; no button and no field.
//   nhật ký       — lines grouped by day in Vietnam time; the kind above the list writes ?loai=; «Xem thêm» sends one
//                   GET with the cursor, adds the next lines and goes when there is none; the two empty sentences.
// Each check has a break case that must fail with its pinned message.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ACTIONS } from "../src/generated/ontology";
import { label } from "../src/modules/company-config";
import {
  ADMIN_LOG_COPY,
  permissionGroups,
  ROLE_ORDER,
  type AdminLogView,
} from "../src/modules/identity";
import { AdminLogList, PermissionTable } from "../src/modules/identity/ui";
import {
  permissionWords,
  type PermissionTableWords,
} from "../src/modules/identity/ui/permission-table";

afterEach(cleanup);

const WORDS: PermissionTableWords = {
  roles: ROLE_ORDER.map((role) => ({ role, name: label(role) })),
  scopes: { company: label("ScopeCompany"), own: label("ScopeOwn") },
  none: ADMIN_LOG_COPY.none,
};

/** Written by hand from AC-1 and ontology/actions.yaml. */
const WANTED_ROWS: Record<string, string> = {
  "Xem số chủ nhà": "Đầu chủ: Của tôi · Trưởng nhóm: Toàn sàn",
  "Xem bảng quyền": "Quản trị sàn: Toàn sàn",
  "Xem nhật ký": "Quản trị sàn: Toàn sàn",
  "Mời người": "Quản trị sàn: Toàn sàn",
};

function checkPermissionPage(container: HTMLElement) {
  const live = ACTIONS.filter((a) => a.status === "live" && a.entity).map((a) => a.name);
  const rows = [...container.querySelectorAll<HTMLElement>('[data-slot="settings-row"]')];
  const names = rows.map((r) => r.dataset.row).sort();
  if (JSON.stringify(names) !== JSON.stringify([...live].sort()))
    throw new Error("the rows are not the live actions");
  for (const [title, words] of Object.entries(WANTED_ROWS)) {
    const row = rows.find((r) => within(r).queryByText(title));
    if (!row) throw new Error(`no row «${title}»`);
    const value = row.querySelector('[data-slot="settings-value"]')?.textContent;
    if (value !== words) throw new Error(`«${title}» reads «${value}», wanted «${words}»`);
  }
  if (container.querySelector("button, input, select, textarea, a"))
    throw new Error("the permission page has a control");
}

describe("trang quyền", () => {
  it("one row per live action in titled entity groups, each naming the roles that may do it and their scope", () => {
    const { container } = render(<PermissionTable groups={permissionGroups()} words={WORDS} />);
    checkPermissionPage(container);
    const titles = [...container.querySelectorAll("h2")].map((h) => h.textContent);
    expect(titles).toContain(label("Contact"));
    expect(titles).toContain(label("Member"));
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("break: a cell that the page reads otherwise than the table is caught", () => {
    const groups = permissionGroups().map((g) => ({
      ...g,
      rows: g.rows.map((r) =>
        r.action === "viewOwnerPhone"
          ? { ...r, cells: { ...r.cells, BuyerAgent: "own" as const } }
          : r,
      ),
    }));
    const { container } = render(<PermissionTable groups={groups} words={WORDS} />);
    expect(() => checkPermissionPage(container)).toThrow(
      "«Xem số chủ nhà» reads «Đầu chủ: Của tôi · Đầu khách: Của tôi · Trưởng nhóm: Toàn sàn»",
    );
  });

  it("break: a role that may do the action, dropped from its row, is caught", () => {
    const groups = permissionGroups().map((g) => ({
      ...g,
      rows: g.rows.map((r) =>
        r.action === "viewOwnerPhone" ? { ...r, cells: { ...r.cells, TeamLead: null } } : r,
      ),
    }));
    const { container } = render(<PermissionTable groups={groups} words={WORDS} />);
    expect(() => checkPermissionPage(container)).toThrow(
      "«Xem số chủ nhà» reads «Đầu chủ: Của tôi»,",
    );
  });

  it("break: the roles named out of their fixed order are caught", () => {
    const words = { ...WORDS, roles: [...WORDS.roles].reverse() };
    const { container } = render(<PermissionTable groups={permissionGroups()} words={words} />);
    expect(() => checkPermissionPage(container)).toThrow(
      "«Xem số chủ nhà» reads «Trưởng nhóm: Toàn sàn · Đầu chủ: Của tôi»",
    );
  });

  it("a row no role may do reads «Không»", () => {
    expect(
      permissionWords(
        { ListAgent: null, BuyerAgent: null, TeamLead: null, CompanyAdmin: null },
        WORDS,
      ),
    ).toBe("Không");
  });
});

// ---- The admin log list.

const line = (id: number, at: string, sentence: string): AdminLogView => ({
  id,
  at,
  actorName: "[Tên] Quản trị",
  actorRoles: "Quản trị sàn",
  sentence,
});

/** 15:30 on 09/12 and 08:05 on 09/12 in Vietnam time, then 23:59 on 08/12 (16:59 UTC). */
const FIRST = [
  line(3, "2026-12-09T08:30:00.000Z", "Mời người [Tên] Mới 01 · Đầu khách"),
  line(2, "2026-12-09T01:05:00.000Z", "Thêm nhãn riêng · Căn"),
  line(1, "2026-12-08T16:59:00.000Z", "Xem liên hệ · Hiện số"),
];

describe("nhật ký", () => {
  it("lines grouped by day in Vietnam time, the hour at each line's end, the person and their roles under it", () => {
    const { container } = render(
      <AdminLogList initial={FIRST} next={null} filter="tat-ca" href="/settings/admin-log" />,
    );
    const days = [...container.querySelectorAll("section")].map((s) => ({
      day: s.querySelector("h2")?.textContent,
      lines: [...s.querySelectorAll('[data-slot="settings-row"]')].map((r) => r.textContent),
    }));
    expect(days).toEqual([
      {
        day: "09/12/2026",
        lines: [
          "Mời người [Tên] Mới 01 · Đầu khách[Tên] Quản trị · Quản trị sàn15:30",
          "Thêm nhãn riêng · Căn[Tên] Quản trị · Quản trị sàn08:05",
        ],
      },
      { day: "08/12/2026", lines: ["Xem liên hệ · Hiện số[Tên] Quản trị · Quản trị sàn23:59"] },
    ]);
    expect(screen.queryByText("Xem thêm")).toBeNull();
  });

  it("the kinds above the list lead to ?loai=, the current one marked", () => {
    render(<AdminLogList initial={FIRST} next={null} filter="vai" href="/settings/admin-log" />);
    const links = screen
      .getAllByRole("link")
      .map((a) => [a.textContent, a.getAttribute("href"), a.getAttribute("aria-current")]);
    expect(links).toEqual([
      ["Tất cả", "/settings/admin-log", null],
      ["Vai", "/settings/admin-log?loai=vai", "page"],
      ["Cấu hình", "/settings/admin-log?loai=cau-hinh", null],
      ["Mở số", "/settings/admin-log?loai=mo-so", null],
    ]);
  });

  it("«Xem thêm» sends one GET with the kind and the cursor, adds the lines, and goes when no page follows", async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({
        entries: [line(0, "2026-12-08T03:00:00.000Z", "Đặt thuế phí · 15/12/2026")],
        next: null,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    try {
      render(
        <AdminLogList
          initial={FIRST}
          next="con-tro-1"
          filter="cau-hinh"
          href="/settings/admin-log"
        />,
      );
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Xem thêm" }));
      });
      expect(fetchMock.mock.calls.map((c) => String((c as unknown[])[0]))).toEqual([
        "/api/v1/admin-log?sau=con-tro-1&loai=cau-hinh",
      ]);
      expect(screen.getByText("Đặt thuế phí · 15/12/2026")).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Xem thêm" })).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("a failed next page says so and keeps the lines already shown", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 500 })),
    );
    try {
      render(
        <AdminLogList
          initial={FIRST}
          next="con-tro-1"
          filter="tat-ca"
          href="/settings/admin-log"
        />,
      );
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Xem thêm" }));
      });
      expect(screen.getByRole("alert").textContent).toBe(ADMIN_LOG_COPY.error);
      expect(screen.getByText("Thêm nhãn riêng · Căn")).toBeTruthy();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("the two empty sentences: nothing written yet, nothing of this kind", () => {
    render(<AdminLogList initial={[]} next={null} filter="tat-ca" href="/settings/admin-log" />);
    expect(screen.getByText("Chưa có việc nào được ghi.")).toBeTruthy();
    cleanup();
    render(<AdminLogList initial={[]} next={null} filter="mo-so" href="/settings/admin-log" />);
    expect(screen.getByText("Chưa có việc nào thuộc loại này.")).toBeTruthy();
  });
});
