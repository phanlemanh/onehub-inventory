// VP10-4 (khuon-tao-moi-va-luat-truong), AC-1 and AC-2 (E1 part, E2): «Nạp tệp» leaves the rail for the company layer's
// second column, right above «Mẫu nhập», and the inventory head holds one button chosen by one condition (Hỏi-2).
// Read through the App Shell's real entry list and the permission table's real rule for the four roles. The wanted
// answers are written by hand from the contract (importers: ListAgent, TeamLead), never derived from the rule they check.
//   khong-con-o-dai      — no rail entry (nor the phone menu, which reads the same list) points at /nhap-tep.
//   cot-hai-tuy-chinh    — «Nạp tệp» right above «Mẫu nhập» for ListAgent and TeamLead, absent for the others.
//   luat-vao-man         — entryRefused('/nhap-tep') follows importListings; the open screen lights both entries.
//   doi-nut-dau-man      — the head's chooser: «Nạp tệp» while the draft save slot is empty, «Thêm căn» once filled.
import { describe, expect, it } from "vitest";

import { NAV, entryRefused } from "../src/app/(app)/nav";
import { SETTINGS_ROUTE } from "../src/app/(app)/settings/routes";
import { openLinkIndex } from "../src/components/templates/app-shell/second-column";
import {
  currentEntry,
  flattenLinks,
  visibleNav,
  type NavItem,
  type NavLink,
} from "../src/components/templates/nav-items";
import type { Role } from "../src/generated/ontology";
import { label } from "../src/modules/company-config";
import { actionVisibility, allowedScope } from "../src/modules/identity";
import { pageHeadAction, type PageHeadAction } from "../src/modules/listings";

const IMPORT_HREF = "/nhap-tep";
const IMPORT = label("ImportScreen");
const TEMPLATES = label("ImportTemplate");
const ROLES: Role[] = ["ListAgent", "TeamLead", "CompanyAdmin", "BuyerAgent"];
/** Written by hand from AC-2: the roles that import a sheet. */
const IMPORTERS: readonly Role[] = ["ListAgent", "TeamLead"];

const permittedFor = (roles: readonly Role[]) => (action: string, mine: boolean) =>
  actionVisibility(roles, action as never, mine) === "show";

/**
 * The titles of the company's group of the settings entry's second column for one role, as the column draws them.
 * Row IA-1 moved the company layer's places into that group, the last one of the column.
 */
function layerTitles(nav: readonly NavItem[], role: Role): string[] {
  const layer = currentEntry(nav, [role], SETTINGS_ROUTE, permittedFor([role]));
  return (layer?.sections ?? [])
    .slice(-1)
    .flatMap((s) => flattenLinks(s.items))
    .map((l) => l.title);
}

/** What breaks AC-2 for one role in an entry list, in words. */
function importNavProblems(nav: readonly NavItem[], role: Role): string[] {
  const out: string[] = [];
  const permitted = permittedFor([role]);
  const importer = IMPORTERS.includes(role);
  if (visibleNav(nav, [role], permitted).some((item) => item.href === IMPORT_HREF))
    out.push(`rail points at ${IMPORT_HREF} for ${role}`);
  const titles = layerTitles(nav, role);
  const at = titles.indexOf(IMPORT);
  if (!importer && at >= 0) out.push(`${role} sees ${IMPORT} in the company layer`);
  if (importer && at < 0) out.push(`${role} misses ${IMPORT} in the company layer`);
  if (importer && at >= 0 && titles[at + 1] !== TEMPLATES)
    out.push(`${IMPORT} not right above ${TEMPLATES}`);
  const refused = entryRefused(nav, IMPORT_HREF, [role]);
  if (refused === importer) out.push(`${IMPORT_HREF} ${refused ? "refuses" : "lets in"} ${role}`);
  if (importer) {
    const open = currentEntry(nav, [role], IMPORT_HREF, permitted);
    if (open?.href !== SETTINGS_ROUTE)
      out.push(`${IMPORT_HREF} lights ${open?.href ?? "no rail entry"} for ${role}`);
    const links = (open?.sections ?? []).flatMap((s) => flattenLinks(s.items));
    if (links[openLinkIndex(links, IMPORT_HREF, "")]?.title !== IMPORT)
      out.push(`${IMPORT_HREF} does not light ${IMPORT} for ${role}`);
  }
  return out;
}

/** What breaks AC-1's one-button rule for one role, in words: the real page (slot empty) and the filled slot. */
function headProblems(choose: (filled: boolean) => PageHeadAction | null, role: Role): string[] {
  const out: string[] = [];
  for (const filled of [false, true]) {
    const action = choose(filled);
    if (action === null || allowedScope([role], action) === null)
      out.push(`${filled ? "draft" : "real"} page head is empty for ${role}`);
  }
  return out;
}

/** The entry list with the company layer's places changed by `change`. */
function layerChanged(change: (links: readonly NavLink[]) => NavLink[]): NavItem[] {
  return NAV.map((item) =>
    item.href === SETTINGS_ROUTE
      ? { ...item, sections: (item.sections ?? []).map((s) => ({ ...s, items: change(s.items) })) }
      : item,
  );
}

describe("khong-con-o-dai, cot-hai-tuy-chinh, luat-vao-man (AC-2)", () => {
  for (const role of ROLES)
    it(`${role}: the real entry list keeps AC-2`, () => {
      expect(importNavProblems(NAV, role)).toEqual([]);
    });

  it("by hand: the company layer's column of each role", () => {
    const head = [
      label("CompanyLabel"),
      label("CustomField"),
      label("ValueDictionary"),
      label("PendingUnit"),
      // Row DT-11: the projects the company made, linked to the catalog's.
      label("PendingSubdivision"),
    ];
    const tail = [TEMPLATES, label("FeeSchedule")];
    expect(layerTitles(NAV, "ListAgent")).toEqual([...head, IMPORT, ...tail]);
    // Row 18a: the team lead's group opens with the handover of the locked members.
    expect(layerTitles(NAV, "TeamLead")).toEqual([
      label("HandOverMember"),
      ...head,
      IMPORT,
      ...tail,
    ]);
    // Row IA-1: the company's group opens with the members, shown to the company admin alone; row 19a puts the
    // permission table and the admin log right after it, for the company admin alone too; row ZL-1 the Zalo of the company.
    expect(layerTitles(NAV, "CompanyAdmin")).toEqual([
      label("Member"),
      label("PermissionTable"),
      label("AdminLog"),
      label("MessagingChannel"),
      ...head,
      ...tail,
    ]);
    expect(layerTitles(NAV, "BuyerAgent")).toEqual([...head, ...tail]);
    expect(ROLES.map((r) => entryRefused(NAV, IMPORT_HREF, [r]))).toEqual([
      false,
      false,
      true,
      true,
    ]);
  });

  describe("red direction, same rule", () => {
    it("the link without its action", () => {
      const ungated = layerChanged((links) =>
        links.map((l) => (l.href === IMPORT_HREF ? { href: l.href, title: l.title } : l)),
      );
      expect(importNavProblems(ungated, "CompanyAdmin")).toEqual([
        "CompanyAdmin sees Nạp tệp in the company layer",
        // Without its own action the place is opened by the company layer's, which the admin holds.
        "/nhap-tep lets in CompanyAdmin",
      ]);
    });

    it("«Nạp tệp» after «Mẫu nhập»", () => {
      const after = layerChanged((links) => {
        const link = links.find((l) => l.href === IMPORT_HREF);
        if (!link) return [...links]; // the person's group holds no import link
        const rest = links.filter((l) => l !== link);
        const t = rest.findIndex((l) => l.title === TEMPLATES);
        return [...rest.slice(0, t + 1), link, ...rest.slice(t + 1)];
      });
      expect(importNavProblems(after, "ListAgent")).toContain("Nạp tệp not right above Mẫu nhập");
    });

    it("the rail entry back", () => {
      const back: NavItem[] = [
        ...NAV,
        { href: IMPORT_HREF, title: IMPORT, action: "importListings" },
      ];
      expect(importNavProblems(back, "TeamLead")).toContain(
        "rail points at /nhap-tep for TeamLead",
      );
    });

    it("the link gone from the column", () => {
      const gone = layerChanged((links) => links.filter((l) => l.href !== IMPORT_HREF));
      expect(importNavProblems(gone, "ListAgent")).toEqual([
        "ListAgent misses Nạp tệp in the company layer",
        "/nhap-tep lights no rail entry for ListAgent",
        "/nhap-tep does not light Nạp tệp for ListAgent",
      ]);
      // With no entry naming its action, the screen's entry rule lets every role in.
      expect(importNavProblems(gone, "BuyerAgent")).toEqual(["/nhap-tep lets in BuyerAgent"]);
    });
  });
});

describe("doi-nut-dau-man (AC-1, Hỏi-2)", () => {
  it("the chooser: import while the draft save slot is empty, create once it is filled", () => {
    expect(pageHeadAction(false)).toBe("importListings");
    expect(pageHeadAction(true)).toBe("createListing");
  });

  for (const role of IMPORTERS)
    it(`${role}: never an empty head, whichever the slot`, () => {
      expect(headProblems(pageHeadAction, role)).toEqual([]);
    });

  it("red direction: a chooser that gives nothing while the slot is empty", () => {
    const broken = (filled: boolean) => (filled ? "createListing" : null);
    expect(headProblems(broken, "ListAgent")).toEqual(["real page head is empty for ListAgent"]);
  });
});
