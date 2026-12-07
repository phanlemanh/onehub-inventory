import { CalendarCheckIcon, LayoutGridIcon, SendIcon, SettingsIcon } from "lucide-react";
import { createElement } from "react";

import type { NavItem, NavLink, NavSection } from "@/components/templates/app-shell";
import { flattenLinks, visibleNav } from "@/components/templates/nav-items";
import { STATUS_ORDER } from "@/components/candidate/grid-view";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { label } from "@/modules/company-config";
import { allowedScope } from "@/modules/identity";
import { LAYER_PARTS_SHOWN, PART_TITLE } from "@/modules/company-config/ui";
import { inventoryStatusHref } from "@/modules/listings/ui";

import type { Role } from "@/generated/ontology";

import { APPEARANCE_HREF, MEMBERS_HREF, SETTINGS_ROUTE, settingsPartHref } from "./settings/routes";

const icon = (Icon: typeof SendIcon) => createElement(Icon, { "aria-hidden": true });

const COPY = FRAME_COPY.secondColumn;

/**
 * The App Shell's entries for one person: the inventory's second column gains one group per project of the places
 * the grid holds (row 2d) after the status shortcuts, then their saved views (row 2c) when their roles can list them;
 * the settings entry's two groups are headed by the person's name and the company's name (row IA-1).
 */
export function navFor({
  savedViews,
  geography,
  person,
  company,
}: {
  savedViews?: NavSection | null;
  geography?: readonly NavSection[] | null;
  person?: string | null;
  company?: string | null;
} = {}): NavItem[] {
  return NAV.map((item) => {
    if (item.href === "/inventory") {
      return {
        ...item,
        sections: [
          ...(item.sections ?? []),
          ...(geography ?? []),
          ...(savedViews ? [savedViews] : []),
        ],
      };
    }
    if (item.href === SETTINGS_ROUTE)
      return { ...item, sections: settingsSections(person, company) };
    return item;
  });
}

/**
 * Whether the screen at `href` turns these roles away (row 2b, AC-9): its sidebar entry's action, which the register's
 * `vao` must equal (tests/vai-man-so-man.test.ts), read through the permission table as the members page does (row 9b).
 * An entry without an action lets every role in, so the rule moves with design/screens.yaml and nav.ts, not a role list.
 */
export function entryRefused(
  nav: readonly NavItem[],
  href: string,
  roles: readonly Role[],
): boolean {
  const action = entryAction(nav, href);
  return action !== undefined && allowedScope(roles, action) === null;
}

/** The action that opens the screen at `href`, or undefined when every role may enter it. */
export function entryAction(nav: readonly NavItem[], href: string): NavItem["action"] {
  return navEntries(nav).find((entry) => entry.href === href)?.action;
}

/**
 * Every address the App Shell leads to, once, with the action that opens it: the rail entries first, then the places of
 * their second columns, nested ones too (VP10-4: the import screen is a place of the company layer). A place without an
 * action of its own is opened by its rail entry's action.
 */
export function navEntries(nav: readonly NavItem[]): { href: string; action: NavItem["action"] }[] {
  const all = [
    ...nav.map((item) => ({ href: item.href, action: item.action })),
    ...nav.flatMap((item) =>
      (item.sections ?? []).flatMap((section) =>
        flattenLinks(section.items).map((link) => ({
          href: link.href,
          action: link.action ?? item.action,
        })),
      ),
    ),
  ];
  return all.filter((entry, i) => all.findIndex((e) => e.href === entry.href) === i);
}

/** The top-bar search (row 3f) leads to the inventory, so it shows by the same rule as the inventory's entry. */
export function searchShownFor(nav: readonly NavItem[], roles: readonly Role[]): boolean {
  return visibleNav(nav, roles).some((item) => item.href === "/inventory");
}

/** The import screen (row 11): a place of the company's group of the settings entry, its address unchanged (VP10-4). */
const IMPORT_LINK: NavLink = {
  href: "/nhap-tep",
  title: label("ImportScreen"),
  action: "importListings",
};

/** The person's own group (row IA-1): what each person sets for themselves. */
const PERSON_LINKS: readonly NavLink[] = [{ href: APPEARANCE_HREF, title: FRAME_COPY.theme.row }];

/**
 * The company's group (row IA-1): the members (row 9b), then every part of the company layer (row 7e) with the import
 * screen right above the import templates it uses (VP10-4, AC-2). Each place shows by its own action, so a person
 * whose roles open none of them does not see the group.
 */
const COMPANY_LINKS: readonly NavLink[] = [
  { href: MEMBERS_HREF, title: label("Member"), action: "listMembers" },
  ...LAYER_PARTS_SHOWN.flatMap((p): NavLink[] => [
    ...(p === "templates" ? [IMPORT_LINK] : []),
    { href: settingsPartHref(p), title: label(PART_TITLE[p]), action: "readCompanyLayer" },
  ]),
];

/**
 * The settings entry's second column (row IA-1): two groups, one kind of entry and no counts — the person's own group
 * headed by their name, then the company's headed by its name. Without names (no session) each group is headed by the
 * entry's own title.
 */
export function settingsSections(person?: string | null, company?: string | null): NavSection[] {
  return [
    { ...(person ? { title: person } : {}), items: PERSON_LINKS },
    { ...(company ? { title: company } : {}), items: COMPANY_LINKS },
  ];
}

/**
 * The rail holds the working screens only, then the settings entry at its end (row IA-1): the members and the company
 * layer left the rail for its second column.
 */
export const NAV: NavItem[] = [
  { href: "/", title: label("Today"), icon: icon(CalendarCheckIcon) },
  {
    href: "/inventory",
    title: label("Inventory"),
    icon: icon(LayoutGridIcon),
    sections: [
      {
        items: [
          {
            href: "/inventory",
            title: `${COPY.all} ${label("Listing").toLocaleLowerCase("vi")}`,
          },
        ],
      },
      {
        title: COPY.byStatus,
        // One order for statuses everywhere (STATUS_ORDER); each shortcut opens the grid filtered to its status.
        items: STATUS_ORDER.map((status) => ({
          href: inventoryStatusHref(status),
          title: label(`Status${status}`),
        })),
      },
    ],
  },
  {
    href: "/sent",
    title: label("Sent"),
    icon: icon(SendIcon),
    sections: [{ items: [{ href: "/sent", title: COPY.allLinks }] }],
  },
  {
    href: SETTINGS_ROUTE,
    title: label("Settings"),
    icon: icon(SettingsIcon),
    sections: settingsSections(),
  },
];
