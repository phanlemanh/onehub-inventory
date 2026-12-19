// @vitest-environment jsdom
// Row BH-3 (cot-trai-mot-kieu), decision:left-column-one-look: one look for every left column, as the owner's trial of 16/12 draws it (branch
// claude/ban-thu-bo-cuc-bang-hang, commit 8caf16d1). Each check is a function of the drawn column that returns what is
// wrong in words; each runs once on the real column (no words) and once on a broken copy (its pinned words).
//   E1 «group heads» — every head is in capitals by style, its text the label's own. Breaks: «group head <tên> not in
//     capitals», «group head <tên> text changed».
//   E2 «first-level entries» — each starts with an icon or a dot hidden from a screen reader, is a row of the column's
//     own list (not a nested one) and shows no count. Breaks: «entry <tên> has no icon», «entry <tên> sits in a nested
//     list», «entry <tên> shows a count».
//   E3 «contact types» — the group is named «Loại liên hệ», four types in their order, one chart color each. Breaks:
//     «contacts group reads <chữ>, expected Loại liên hệ», «dots of <a> and <b> share a color», «contact types out of
//     order».
//   E4 «who sees what» — every role's entries and order equal the table pinned on main before the row; /settings still
//     opens the profile. Breaks: «role <vai> sees <href> it did not see before», «role <vai> order changed at <href>».
//   E6 «nested entries» — the places inside an entry keep the nested list and draw no icon; an empty group keeps its
//     sentence. Breaks: «child entries of <tên> lost their nesting», «child entry <tên> has an icon».
import { readFileSync } from "node:fs";

import { cleanup, render } from "@testing-library/react";
import { createElement, type ComponentProps, type ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { CONTACT_TYPE_DOT, NAV, navFor } from "../src/app/(app)/nav";
import { AppShell, type NavItem } from "../src/components/templates/app-shell";
import { PlaceChangeProvider } from "../src/components/templates/app-shell/place-change";
import { FRAME_COPY } from "../src/components/templates/frame-copy";
import type { Role } from "../src/generated/ontology";
import { label } from "../src/modules/company-config";
import { CONTACT_TYPES } from "../src/modules/contacts";
import { contactsTypeHref } from "../src/modules/contacts/ui";
import { SessionRoles } from "../src/modules/identity/ui";
import { geoSections, geoTree } from "../src/modules/listings/ui";
import { ROLE_SETS, rolesDiffer, whatRolesSee, type Seen } from "./cot-trai-mot-kieu-vai";

const where = vi.hoisted(() => ({ pathname: "/inventory", search: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => where.pathname,
  useSearchParams: () => new URLSearchParams(where.search),
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

const COPY = FRAME_COPY.secondColumn;
const ALL_ROLES: Role[] = ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"];
const TREE = geoTree(
  [
    { id: "r1", "Listing.subdivisionName": "[MAU] Dự án A", "Listing.buildingName": "A.01" },
  ] as never,
  [{ project: "[MAU] Dự án A", complex: "[MAU] Khu A1", building: "A.01" }],
);
const GEOGRAPHY = geoSections(TREE, {
  all: COPY.all,
  emptyTitle: label("Subdivision"),
  empty: "—",
});

/** The three screens and the heads their left column shows to a person holding every role. */
const SCREENS = [
  { path: "/inventory", heads: [label("Inventory"), label("Subdivision")] },
  { path: "/contacts", heads: [label("Contact"), label("ContactTypes")] },
  { path: "/settings/profile", heads: [label("PersonalSettings"), label("Company")] },
] as const;

function drawn(nav: readonly NavItem[], path: string, roles: Role[] = ALL_ROLES): HTMLElement {
  where.pathname = path;
  const shell = createElement(
    AppShell,
    { nav, roles } as ComponentProps<typeof AppShell>,
    createElement("p", null, "nội dung"),
  );
  const tree: ReactNode = createElement(
    SessionRoles,
    { roles } as unknown as ComponentProps<typeof SessionRoles>,
    createElement(PlaceChangeProvider, null, shell),
  );
  render(tree);
  return document.querySelector<HTMLElement>('[data-slot="app-shell-second-column"]')!;
}

// ---- the checks ------------------------------------------------------------------------------------------------------

/** E1: each group head stands in capitals by style, with the label's own words. */
export function checkHeads(column: HTMLElement, expected: readonly string[]): string[] {
  const errors: string[] = [];
  const labels = [...column.querySelectorAll('[data-sidebar="group-label"]')];
  labels.forEach((el, i) => {
    const want = expected[i] ?? "";
    const text = (el.textContent ?? "").trim();
    const caps = el.querySelector('[data-slot="column-group-head"]');
    if (text !== want) errors.push(`group head ${want} text changed`);
    if (!caps || !caps.classList.contains("uppercase"))
      errors.push(`group head ${want} not in capitals`);
  });
  if (labels.length !== expected.length)
    errors.push(`column has ${labels.length} group heads, expected ${expected.length}`);
  return errors;
}

/** The first-level entries of a column: the rows of its own lists, not those nested in another entry. */
function firstLevel(column: HTMLElement): HTMLElement[] {
  return [
    ...column.querySelectorAll<HTMLElement>(
      '[data-sidebar="group-content"] > [data-sidebar="menu"] > li',
    ),
  ];
}

/** E2: each first-level entry starts with an icon or a dot hidden from a screen reader, sits on the column's list, no count. */
export function checkEntries(column: HTMLElement): string[] {
  const errors: string[] = [];
  const rows = firstLevel(column);
  if (rows.length === 0) errors.push("column has no first-level entry");
  for (const li of rows) {
    const a = li.querySelector<HTMLElement>("a")!;
    const name = (a.textContent ?? "").trim();
    const lead = a.firstElementChild;
    const hidden = lead?.getAttribute("aria-hidden") === "true";
    if (!lead || !hidden || !(lead.tagName.toLowerCase() === "svg" || lead.tagName === "SPAN"))
      errors.push(`entry ${name} has no icon`);
    if (a.closest('[data-sidebar="menu-sub"]')) errors.push(`entry ${name} sits in a nested list`);
    const counted = [...a.querySelectorAll("*")].some(
      (n) => n.children.length === 0 && /^\d+$/.test((n.textContent ?? "").trim()),
    );
    if (counted) errors.push(`entry ${name} shows a count`);
  }
  for (const sub of column.querySelectorAll('[data-sidebar="menu-sub"]'))
    if (!sub.closest('[data-sidebar="menu-item"], [data-sidebar="menu-sub-item"]'))
      errors.push("a nested list stands at the first level");
  return errors;
}

/** E3: the contacts column's second group, its four types and their dots. */
export function checkContactTypes(nav: readonly NavItem[]): string[] {
  const errors: string[] = [];
  const group = nav.find((i) => i.href === "/contacts")?.sections?.[1];
  const title = group?.title ?? "";
  if (title !== label("ContactTypes"))
    errors.push(`contacts group reads ${title}, expected ${label("ContactTypes")}`);
  const items = group?.items ?? [];
  if (items.map((l) => l.href).join() !== CONTACT_TYPES.map((t) => contactsTypeHref(t)).join())
    errors.push("contact types out of order");
  const colorOf = (i: number) =>
    /bg-chart-\d/.exec(JSON.stringify((items[i]?.icon as { props?: unknown })?.props ?? {}))?.[0] ??
    "";
  items.forEach((l, i) => {
    if (!colorOf(i)) errors.push(`dot of ${l.title} has no chart color`);
    for (let j = 0; j < i; j++)
      if (colorOf(i) && colorOf(i) === colorOf(j))
        errors.push(`dots of ${items[j]!.title} and ${l.title} share a color`);
  });
  return errors;
}

/** E6: the places inside an entry keep their nested list, with no icon. */
export function checkNested(column: HTMLElement, parent: string): string[] {
  const errors: string[] = [];
  const li = firstLevel(column).find((x) => x.querySelector("a")?.textContent?.trim() === parent);
  const sub = li?.querySelector('[data-sidebar="menu-sub"]');
  if (!sub) return [`child entries of ${parent} lost their nesting`];
  for (const a of sub.querySelectorAll("a"))
    if (a.querySelector("svg, [aria-hidden='true']"))
      errors.push(`child entry ${(a.textContent ?? "").trim()} has an icon`);
  return errors;
}

// ---- setup -----------------------------------------------------------------------------------------------------------

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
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
beforeEach(() => {
  where.pathname = "/inventory";
  where.search = "";
});
afterEach(cleanup);

const NAV_NOW = navFor({ geography: GEOGRAPHY });

// ---- E1 --------------------------------------------------------------------------------------------------------------

describe("E1 — group heads in capitals by style", () => {
  for (const s of SCREENS)
    it(`${s.path}: every head in capitals, the label's own words`, () => {
      expect(checkHeads(drawn(NAV_NOW, s.path), s.heads)).toEqual([]);
    });

  it("breaks: a head without the capitals style, a head whose words changed", () => {
    const column = drawn(NAV_NOW, "/contacts");
    column.querySelector('[data-slot="column-group-head"]')!.classList.remove("uppercase");
    expect(checkHeads(column, SCREENS[1].heads)).toContain(
      `group head ${label("Contact")} not in capitals`,
    );
    column.querySelectorAll('[data-slot="column-group-head"]')[1]!.textContent = "LOẠI LIÊN HỆ";
    expect(checkHeads(column, SCREENS[1].heads)).toContain(
      `group head ${label("ContactTypes")} text changed`,
    );
  });
});

// ---- E2 --------------------------------------------------------------------------------------------------------------

describe("E2 — each first-level entry: an icon or a dot, one list, no count", () => {
  it("every first-level entry of NAV declares its icon", () => {
    const missing = NAV.flatMap((i) => (i.sections ?? []).flatMap((s) => s.items))
      .filter((l) => !l.icon)
      .map((l) => `entry ${l.title} has no icon`);
    expect(missing).toEqual([]);
  });

  for (const s of SCREENS)
    it(`${s.path}: drawn on the column's own list`, () => {
      expect(checkEntries(drawn(NAV_NOW, s.path))).toEqual([]);
    });

  it("breaks: a settings entry with no icon, an entry back in a nested list, a count", () => {
    const noIcon = NAV_NOW.map((i) =>
      i.href === "/settings"
        ? {
            ...i,
            sections: i.sections!.map((s, k) =>
              k === 0
                ? { ...s, items: s.items.map((l, j) => (j === 0 ? { ...l, icon: undefined } : l)) }
                : s,
            ),
          }
        : i,
    );
    expect(checkEntries(drawn(noIcon, "/settings/profile"))).toContain(
      `entry ${label("Profile")} has no icon`,
    );
    cleanup();
    const column = drawn(NAV_NOW, "/contacts");
    const [first, second] = firstLevel(column).map((li) => li.querySelector("a")!);
    const all = (first!.textContent ?? "").trim();
    // «Tất cả liên hệ» put back in a nested list, without its icon.
    first!.firstElementChild!.remove();
    const sub = document.createElement("ul");
    sub.setAttribute("data-sidebar", "menu-sub");
    first!.replaceWith(sub);
    sub.append(first!);
    const errors = checkEntries(column);
    expect(errors).toContain(`entry ${all} has no icon`);
    expect(errors).toContain(`entry ${all} sits in a nested list`);
    // A count after a type's name.
    const n = document.createElement("span");
    n.textContent = "12";
    second!.append(n);
    const typeName = label("Seller");
    expect(checkEntries(column)).toContain(`entry ${typeName}12 shows a count`);
  });
});

// ---- E3 --------------------------------------------------------------------------------------------------------------

describe("E3 — the contact types", () => {
  it("named «Loại liên hệ», four types in order, four chart colors", () => {
    expect(checkContactTypes(NAV)).toEqual([]);
    expect(Object.values(CONTACT_TYPE_DOT).every((c) => /^bg-chart-\d$/.test(c))).toBe(true);
  });

  it("no hard-coded «Theo loại» is left in the code", () => {
    const files = ["src/app/(app)/nav.ts", "src/modules/contacts/ui/contacts-copy.ts"];
    expect(files.filter((f) => /"Theo loại"|byType/.test(readFileSync(f, "utf8")))).toEqual([]);
  });

  it("breaks: the old title, two types of one color, types out of order", () => {
    const contacts = NAV.find((i) => i.href === "/contacts")!;
    const [first, types] = contacts.sections!;
    const withTitle = (title: string) => [
      { ...contacts, sections: [first!, { ...types!, title }] },
    ];
    expect(checkContactTypes(withTitle("Theo loại"))).toContain(
      `contacts group reads Theo loại, expected ${label("ContactTypes")}`,
    );
    const same = [
      {
        ...contacts,
        sections: [
          first!,
          {
            ...types!,
            items: types!.items.map((l, i) =>
              i === 1 ? { ...l, icon: types!.items[0]!.icon } : l,
            ),
          },
        ],
      },
    ];
    expect(checkContactTypes(same)).toContain(
      `dots of ${label("Seller")} and ${label("Landlord")} share a color`,
    );
    const swapped = [
      { ...contacts, sections: [first!, { ...types!, items: [...types!.items].reverse() }] },
    ];
    expect(checkContactTypes(swapped)).toContain("contact types out of order");
  });
});

// ---- E4 --------------------------------------------------------------------------------------------------------------

/** E4 on the drawn tree: each group head of the column with the hrefs drawn under it, in order. */
function drawnGroups(column: HTMLElement): { head: string; hrefs: string[] }[] {
  return [...column.querySelectorAll('[data-sidebar="group"]')].map((g) => ({
    head: (g.querySelector('[data-sidebar="group-label"]')?.textContent ?? "").trim(),
    hrefs: [...g.querySelectorAll('[data-sidebar="group-content"] a[href]')].map(
      (a) => a.getAttribute("href") ?? "",
    ),
  }));
}

/** E4: what a role's drawn column shows against the pinned table: an empty group head, or other entries. */
export function checkDrawn(
  role: string,
  rail: string,
  drawnNow: readonly { head: string; hrefs: string[] }[],
  pinned: readonly string[][],
): string[] {
  const errors: string[] = [];
  for (const g of drawnNow)
    if (g.hrefs.length === 0) errors.push(`role ${role} sees empty group ${g.head}`);
  const shown = drawnNow.filter((g) => g.hrefs.length > 0).map((g) => g.hrefs.join(" "));
  const want = pinned.filter((g) => g.length > 0).map((g) => g.join(" "));
  if (shown.join(" | ") !== want.join(" | "))
    errors.push(`role ${role} at ${rail} draws ${shown.join(" | ")}, pinned ${want.join(" | ")}`);
  return errors;
}

describe("E4 — who sees what, unchanged", () => {
  const pinned = JSON.parse(readFileSync("tests/cot-trai-mot-kieu-vai.json", "utf8")) as Record<
    string,
    Seen[]
  >;

  it("every role's entries and their order equal the table pinned on main before the row", () => {
    const now = whatRolesSee();
    for (const [role, seen] of Object.entries(now))
      console.log(
        `role ${role}: ${seen.reduce((n, s) => n + 1 + s.groups.flat().length, 0)} entries`,
      );
    expect(rolesDiffer(pinned, now)).toEqual([]);
  });

  // The drawn column of Liên hệ and Cài đặt, role by role (the inventory's places come from the company's data).
  for (const { name, roles } of ROLE_SETS)
    for (const [rail, path] of [
      ["/contacts", "/contacts"],
      ["/settings", "/settings/profile"],
    ] as const)
      it(`${name}: the drawn column at ${path} matches the pinned table, no empty group`, () => {
        const seen = pinned[name]!.find((s) => s.rail === rail);
        const column = drawn(NAV_NOW, path, [...roles]) as HTMLElement | null;
        // A role the pinned table gives no such rail sees no entry of it: no group, no link under the rail.
        const groups = column ? drawnGroups(column) : [];
        expect(checkDrawn(name, rail, groups, seen?.groups ?? [])).toEqual([]);
      });

  it("breaks: a drawn group with no entry, an entry the table does not hold", () => {
    const groups = [
      { head: "Sàn", hrefs: [] as string[] },
      { head: "Cá nhân", hrefs: ["/settings/profile"] },
    ];
    expect(checkDrawn("ListAgent", "/settings", groups, [["/settings/profile"]])).toEqual([
      "role ListAgent sees empty group Sàn",
    ]);
    expect(
      checkDrawn(
        "ListAgent",
        "/settings",
        [{ head: "Cá nhân", hrefs: ["/settings/profile", "/settings/roles"] }],
        [["/settings/profile"]],
      ),
    ).toEqual([
      "role ListAgent at /settings draws /settings/profile /settings/roles, pinned /settings/profile",
    ]);
  });

  it("/settings still opens the profile", () => {
    expect(readFileSync("next.config.ts", "utf8")).toMatch(
      /source: "\/settings", destination: "\/settings\/profile"/,
    );
  });

  it("breaks: an entry a role did not see, two entries swapped", () => {
    const now = whatRolesSee();
    const gained = structuredClone(now);
    gained["ListAgent"]!.find((s) => s.rail === "/settings")!.groups[1]!.push("/settings/roles");
    const pinnedLa = pinned["ListAgent"]!.find((s) => s.rail === "/settings")!.groups.flat();
    if (!pinnedLa.includes("/settings/roles"))
      expect(rolesDiffer(pinned, gained)).toContain(
        "role ListAgent sees /settings#1:/settings/roles it did not see before",
      );
    const swapped = structuredClone(now);
    const g = swapped["CompanyAdmin"]!.find((s) => s.rail === "/settings")!.groups[0]!;
    [g[0], g[1]] = [g[1]!, g[0]!];
    expect(rolesDiffer(pinned, swapped)).toContain(
      `role CompanyAdmin order changed at /settings#0:${g[0]}`,
    );
  });
});

// ---- E6 --------------------------------------------------------------------------------------------------------------

describe("E6 — nested entries keep their nesting", () => {
  const NESTED: NavItem[] = [
    {
      href: "/thu",
      title: "Thử",
      sections: [
        {
          title: "Nhóm",
          items: [
            {
              href: "/thu/a",
              title: "Mục A",
              icon: createElement("svg", { "aria-hidden": true }),
              children: [
                { href: "/thu/a/1", title: "Con 1" },
                { href: "/thu/a/2", title: "Con 2" },
              ],
            },
          ],
        },
        { title: "Trống", items: [], empty: "Chưa có gì." },
      ],
    },
  ];

  it("the places inside an entry stay nested with no icon; an empty group keeps its sentence", () => {
    const column = drawn(NESTED, "/thu/a");
    expect(checkNested(column, "Mục A")).toEqual([]);
    expect(column.querySelector('[data-slot="second-column-empty"]')?.textContent).toBe(
      "Chưa có gì.",
    );
  });

  it("breaks: the children drawn flat", () => {
    const column = drawn(NESTED, "/thu/a");
    const sub = column.querySelector('[data-sidebar="menu-sub"]')!;
    sub.replaceWith(...sub.childNodes);
    expect(checkNested(column, "Mục A")).toEqual(["child entries of Mục A lost their nesting"]);
  });
});
