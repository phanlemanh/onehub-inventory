// Row IA-1 (mot-cho-cai-dat), E1 and E3: one place for every setting, read through the App Shell's real entry list and
// the permission table's real rule for the four roles. The wanted answers are written by hand from the contract, never
// derived from the rule they check.
//   rail          — every role's rail keeps Today, Inventory, Sent (where listShareLinks lets it, row 16 d-74) in order, no settings place, Settings last (AC-1).
//   groups        — the settings entry has the person's group then the company's, headed «Cá nhân», «Sàn» (AC-2).
//   matrix        — 4 roles × 9 places, each cell written beforehand (AC-3).
//   addresses     — each place lights the settings entry; the address helpers; old addresses answer 308 (AC-4, AC-5).
//   empty group   — a group with no entry the person may open is not drawn (AC-3).
//   label         — the settings entry's name comes from the label table (AC-8).
// Each check has a break case on a copy of the real data that must fail with its pinned message.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { NAV, navFor, settingsSections } from "../src/app/(app)/nav";
import nextConfig, { LAYER_PART_ADDRESSES } from "../next.config";
import { GET as layerGET } from "../src/app/company-layer/route";
import { LAYER_PARTS_SHOWN } from "../src/modules/company-config/ui";
import { GET as membersGET } from "../src/app/members/route";
import {
  APPEARANCE_HREF,
  MEMBERS_HREF,
  oldLayerTarget,
  SETTINGS_ROUTE,
} from "../src/app/(app)/settings/routes";
import {
  currentEntry,
  flattenLinks,
  visibleNav,
  visibleSections,
  type NavItem,
  type NavSection,
} from "../src/components/templates/nav-items";
import type { Role } from "../src/generated/ontology";
import { label } from "../src/modules/company-config";
import { actionVisibility } from "../src/modules/identity";

const ROLES: Role[] = ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"];
const permittedFor = (roles: readonly Role[]) => (action: string, mine: boolean) =>
  actionVisibility(roles, action as never, mine) === "show";

/** The working screens keep their order on the rail; another row may add its own screen (row 13a adds «Liên hệ»,
 * G-0712-15), so the rail is held by what it must and must not hold, not by its length. */
const WORKING = ["Hôm nay", "Hộp thư", "Bảng hàng", "Đã gửi"];
// Row 16 d-74 showed Đã gửi only to a role holding listShareLinks; row 16a (chep-cho-khach Hỏi-3) took it out of the
// menu for every role until row ZL-8. It stays in WORKING, so its coming back is caught.
const WORKING_OF: Record<Role, string[]> = {
  // Row ZL-2 (AC-10): the inbox right under today's screen, for the list agent; row ZL-3 (AC-1): for the team lead
  // and the company admin too.
  ListAgent: ["Hôm nay", "Hộp thư", "Bảng hàng"],
  // Row ZL-8a: the buyer's agent too, for their own buyers. This is the declared order; what navFor makes of it for them is
  // in tests/khach-thanh-ben.test.ts.
  BuyerAgent: ["Hôm nay", "Hộp thư", "Bảng hàng"],
  TeamLead: ["Hôm nay", "Hộp thư", "Bảng hàng"],
  CompanyAdmin: ["Hôm nay", "Hộp thư", "Bảng hàng"],
};
const SETTINGS_PLACES = ["Thành viên", "Tuỳ chỉnh của sàn", "Nạp tệp"];

/** Written by hand from AC-3 and ontology/actions.yaml: which role sees which place. */
const MATRIX: Record<string, Record<Role, boolean>> = {
  "Giao diện": { ListAgent: true, BuyerAgent: true, TeamLead: true, CompanyAdmin: true },
  "Thành viên": { ListAgent: false, BuyerAgent: false, TeamLead: false, CompanyAdmin: true },
  // Row 19a: the owner's words at Hỏi-1 and Hỏi-2.
  "Bảng quyền": { ListAgent: false, BuyerAgent: false, TeamLead: false, CompanyAdmin: true },
  "Nhật ký quản trị": { ListAgent: false, BuyerAgent: false, TeamLead: false, CompanyAdmin: true },
  // Row ZL-1: the brokerage's own Zalo number.
  "Zalo của sàn": { ListAgent: false, BuyerAgent: false, TeamLead: false, CompanyAdmin: true },
  "Nhãn riêng": { ListAgent: true, BuyerAgent: true, TeamLead: true, CompanyAdmin: true },
  "Trường riêng": { ListAgent: true, BuyerAgent: true, TeamLead: true, CompanyAdmin: true },
  "Từ điển giá trị": { ListAgent: true, BuyerAgent: true, TeamLead: true, CompanyAdmin: true },
  "Căn chờ khớp": { ListAgent: true, BuyerAgent: true, TeamLead: true, CompanyAdmin: true },
  // Row DT-11: everybody reads the list; the two presses have their own cells.
  "Dự án chờ khớp": { ListAgent: true, BuyerAgent: true, TeamLead: true, CompanyAdmin: true },
  "Nạp tệp": { ListAgent: true, BuyerAgent: false, TeamLead: true, CompanyAdmin: false },
  "Mẫu nhập": { ListAgent: true, BuyerAgent: true, TeamLead: true, CompanyAdmin: true },
  "Thuế phí": { ListAgent: true, BuyerAgent: true, TeamLead: true, CompanyAdmin: true },
};

function railOf(nav: readonly NavItem[], role: Role): string[] {
  return visibleNav(nav, [role], permittedFor([role])).map((i) => i.title);
}

/** Each group of the settings entry for one role: heading and the titles the column draws. */
function groupsOf(nav: readonly NavItem[], role: Role) {
  const entry = currentEntry(nav, [role], APPEARANCE_HREF, permittedFor([role]));
  if (entry?.href !== SETTINGS_ROUTE) throw new Error(`settings entry not open for ${role}`);
  return (entry.sections ?? []).map((s) => ({
    title: s.title,
    items: flattenLinks(s.items).map((l) => l.title),
  }));
}

function checkRail(nav: readonly NavItem[]) {
  for (const role of ROLES) {
    const rail = railOf(nav, role);
    const working = rail.filter((t) => WORKING.includes(t));
    if (
      rail.at(-1) !== label("Settings") ||
      JSON.stringify(working) !== JSON.stringify(WORKING_OF[role]) ||
      rail.some((t) => SETTINGS_PLACES.includes(t))
    )
      throw new Error(`rail keeps only the working screens and settings: ${role}`);
  }
}

function checkMatrix(nav: readonly NavItem[]) {
  let cells = 0;
  for (const role of ROLES) {
    const seen = new Set(groupsOf(nav, role).flatMap((g) => g.items));
    for (const [place, row] of Object.entries(MATRIX)) {
      cells++;
      if (seen.has(place) !== row[role]) {
        if (place === "Thành viên" && seen.has(place))
          throw new Error(`members shows to a role without listMembers: ${role}`);
        throw new Error(`${place} for ${role}: wanted ${row[role]}`);
      }
    }
  }
  return cells;
}

describe("mot-cho-cai-dat", () => {
  it("rail: every role sees Today, Inventory, in order, no Sent (row 16a), no settings place, settings last", () => {
    checkRail(NAV);
    expect(NAV.at(-1)!.href).toBe(SETTINGS_ROUTE);
  });

  it("rail · a screen another row adds keeps it green; settings moved off the end is caught", () => {
    const added = [...NAV.slice(0, -1), { href: "/x", title: "Liên hệ" }, NAV.at(-1)!];
    expect(() => checkRail(added)).not.toThrow();
    const moved = [NAV.at(-1)!, ...NAV.slice(0, -1)];
    expect(() => checkRail(moved)).toThrow("rail keeps only the working screens and settings");
  });

  it("rail · break: the members entry back on the rail is caught", () => {
    const broken = [...NAV.slice(0, -1), { href: "/members", title: "Thành viên" }, NAV.at(-1)!];
    expect(() => checkRail(broken)).toThrow(
      "rail keeps only the working screens and settings: ListAgent",
    );
  });

  it("groups: the person's group then the company's, headed by fixed words, never by names", () => {
    const groups = groupsOf(navFor(), "CompanyAdmin");
    expect(groups.map((g) => g.title)).toEqual(["Cá nhân", "Sàn"]);
    expect(groups.map((g) => g.title)).toEqual([label("PersonalSettings"), label("Company")]);
    // Row IA-2 adds Profile and My companies around Appearance, in the order the owner approved (2026-12-08).
    expect(groups[0]!.items).toEqual(["Hồ sơ của tôi", "Giao diện", "Các sàn của tôi"]);
    expect(groups[1]!.items).toEqual([
      "Thành viên",
      // Row 19a: right after the members, for the company admin (Hỏi-1, Hỏi-2).
      "Bảng quyền",
      "Nhật ký quản trị",
      "Zalo của sàn",
      "Nhãn riêng",
      "Trường riêng",
      "Từ điển giá trị",
      "Căn chờ khớp",
      "Dự án chờ khớp",
      "Mẫu nhập",
      "Thuế phí",
    ]);
    for (const g of groups) for (const t of g.items) expect(t).not.toMatch(/\d/);
  });

  it("matrix: 4 roles × 12 places, each cell as written", () => {
    expect(checkMatrix(NAV)).toBe(52); // row 19a: + the permission table and the admin log; row DT-11: + the company's own projects; row ZL-1: + the messaging channel
  });

  it("matrix · break: members without its action is caught", () => {
    const broken = NAV.map((item) =>
      item.href === SETTINGS_ROUTE
        ? {
            ...item,
            sections: settingsSections().map((s) => ({
              ...s,
              items: s.items.map((l) =>
                l.href === MEMBERS_HREF ? { ...l, action: undefined } : l,
              ),
            })),
          }
        : item,
    );
    expect(() => checkMatrix(broken)).toThrow(
      "members shows to a role without listMembers: ListAgent",
    );
  });

  it("matrix: the import screen sits right above the import templates for importers", () => {
    for (const role of ["ListAgent", "TeamLead"] as const) {
      const items = groupsOf(NAV, role)[1]!.items;
      expect(items.indexOf("Nạp tệp") + 1).toBe(items.indexOf("Mẫu nhập"));
    }
  });

  it("addresses: every place of the column lights the settings entry, the import screen too", () => {
    const hrefs = settingsSections().flatMap((s) => flattenLinks(s.items).map((l) => l.href));
    expect(hrefs).toEqual([
      "/settings/profile",
      "/settings/appearance",
      "/settings/companies",
      "/settings/members",
      "/settings/handover",
      "/settings/roles",
      "/settings/admin-log",
      "/settings/zalo",
      "/settings/labels",
      "/settings/fields",
      "/settings/aliases",
      "/settings/pending-units",
      "/settings/pending-projects",
      "/nhap-tep",
      "/settings/templates",
      "/settings/fee-schedule",
    ]);
    for (const href of hrefs) {
      const open = currentEntry(
        NAV,
        ["CompanyAdmin", "TeamLead"],
        href,
        permittedFor(["CompanyAdmin", "TeamLead"]),
      );
      expect(open?.href, href).toBe(SETTINGS_ROUTE);
    }
  });

  it("addresses: exactly the shown parts are rewritten to the one page; old addresses lead to the new ones", async () => {
    // Written beforehand: the six parts, in the column's order; «members» and unknown words are no part.
    expect([...LAYER_PART_ADDRESSES]).toEqual([
      "labels",
      "fields",
      "aliases",
      "pending-units",
      "pending-projects",
      "templates",
      "fee-schedule",
    ]);
    expect([...LAYER_PART_ADDRESSES]).toEqual([...LAYER_PARTS_SHOWN]);
    const rewrites = (await nextConfig.rewrites!()) as { source: string; destination: string }[];
    const [rule] = rewrites;
    const matches = (word: string) =>
      new RegExp(`^${rule!.source.replace(":part", "")}$`).test(`/settings/${word}`);
    expect(LAYER_PART_ADDRESSES.every(matches)).toBe(true);
    expect(["members", "appearance", "company-layer", "nope"].some(matches)).toBe(false);
    expect(rule!.destination).toBe("/settings/company-layer?part=:part");
    expect(oldLayerTarget({})).toBe("/settings/labels");
    expect(oldLayerTarget({ part: "pending-units" })).toBe("/settings/pending-units");
    expect(oldLayerTarget({ part: ["templates", "fields"] })).toBe("/settings/templates");
    expect(oldLayerTarget({ part: "nope" })).toBe("/settings/labels");
  });

  it("old addresses: the first answer is a 308 to the new address, without the query", () => {
    // Written beforehand: old address → Location.
    const CASES: [string, string][] = [
      ["/company-layer", "/settings/labels"],
      ["/company-layer?part=fields", "/settings/fields"],
      ["/company-layer?part=fee-schedule", "/settings/fee-schedule"],
      ["/company-layer?part=templates&part=fields", "/settings/templates"],
      ["/company-layer?part=nope", "/settings/labels"],
      ["/company-layer?phan=can-cho", "/settings/labels"],
    ];
    for (const [from, to] of CASES) {
      const res = layerGET(new Request(`http://127.0.0.1:3491${from}`));
      expect([res.status, res.headers.get("location")], from).toEqual([308, to]);
    }
    const members = membersGET();
    expect([members.status, members.headers.get("location")]).toEqual([308, "/settings/members"]);
  });

  it("empty group: a group with no entry the person may open is not kept", () => {
    const shown = (sections: readonly NavSection[]) =>
      visibleSections(sections, () => false).map((g) => g.title);
    const groups: NavSection[] = [
      { title: "Cá nhân", items: [{ href: APPEARANCE_HREF, title: "Giao diện" }] },
      {
        title: "Sàn",
        items: [{ href: MEMBERS_HREF, title: "Thành viên", action: "listMembers" }],
      },
      { title: "Góc nhìn", items: [], empty: "Chưa có góc nhìn nào." },
    ];
    expect(shown(groups), "empty group drawn").toEqual(["Cá nhân", "Góc nhìn"]);
  });

  it("label: the settings entry is named by the label table", () => {
    expect(label("Settings")).toBe("Cài đặt");
    expect(readFileSync("ontology/labels.yaml", "utf8")).toMatch(
      /\n {2}Settings:\n(?: {4}.*\n)*? {4}pref: Cài đặt\n/,
    );
    expect(NAV.at(-1)!.title).toBe(label("Settings"));
  });
});
