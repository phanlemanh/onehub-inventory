import {
  CalendarCheckIcon,
  ContactIcon,
  LayoutGridIcon,
  SendIcon,
  SlidersHorizontalIcon,
  UsersIcon,
} from "lucide-react";
import { createElement } from "react";

import type { NavItem, NavLink, NavSection } from "@/components/templates/app-shell";
import { flattenLinks, visibleNav } from "@/components/templates/nav-items";
import { STATUS_ORDER } from "@/components/candidate/grid-view";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { label } from "@/modules/company-config";
import { allowedScope } from "@/modules/identity";
import {
  LAYER_PARTS_SHOWN,
  LAYER_ROUTE,
  layerPartHref,
  PART_TITLE,
} from "@/modules/company-config/ui";
import { CONTACT_TYPES } from "@/modules/contacts";
import { CONTACTS_COPY, contactsTypeHref } from "@/modules/contacts/ui";
import { inventoryStatusHref } from "@/modules/listings/ui";

import type { Role } from "@/generated/ontology";

const icon = (Icon: typeof SendIcon) => createElement(Icon, { "aria-hidden": true });

const COPY = FRAME_COPY.secondColumn;

/**
 * The App Shell's entries for one person: the inventory's second column gains one group per project of the places
 * the grid holds (row 2d) after the status shortcuts, then their saved views (row 2c) when their roles can list them.
 */
export function navFor({
  savedViews,
  geography,
}: { savedViews?: NavSection | null; geography?: readonly NavSection[] | null } = {}): NavItem[] {
  return NAV.map((item) =>
    item.href === "/inventory"
      ? {
          ...item,
          sections: [
            ...(item.sections ?? []),
            ...(geography ?? []),
            ...(savedViews ? [savedViews] : []),
          ],
        }
      : item,
  );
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

/** The import screen (row 11): a place of the company layer's second column since VP10-4, no longer a rail entry. */
const IMPORT_LINK: NavLink = {
  href: "/nhap-tep",
  title: label("ImportScreen"),
  action: "importListings",
};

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
  // Row 13a (Hỏi-3 lối A, P-3): the company's contacts, after the Sent entry; the second column holds every contact, then one
  // entry per contact type. Shows when the permission table gives the session viewContacts.
  {
    href: "/contacts",
    title: label("Contact"),
    icon: icon(ContactIcon),
    action: "viewContacts",
    sections: [
      {
        items: [
          { href: "/contacts", title: `${COPY.all} ${label("Contact").toLocaleLowerCase("vi")}` },
        ],
      },
      {
        title: CONTACTS_COPY.byType,
        items: CONTACT_TYPES.map((t) => ({ href: contactsTypeHref(t), title: label(t) })),
      },
    ],
  },
  // Shows when the permission table gives the session listMembers (row 9e), not by a role's name.
  { href: "/members", title: label("Member"), icon: icon(UsersIcon), action: "listMembers" },
  // The company's own layer (row 7e): one entry per part in the second column.
  {
    href: LAYER_ROUTE,
    title: label("CompanyLayer"),
    icon: icon(SlidersHorizontalIcon),
    action: "readCompanyLayer",
    sections: [
      {
        items: LAYER_PARTS_SHOWN.flatMap((p): NavLink[] => [
          // Importing a sheet file (row 11) sits right above the import templates it uses (VP10-4, AC-2), shown when
          // the permission table gives the session importListings.
          ...(p === "templates" ? [IMPORT_LINK] : []),
          { href: layerPartHref(p), title: label(PART_TITLE[p]) },
        ]),
      },
    ],
  },
];
