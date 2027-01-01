import {
  ArrowLeftRightIcon,
  BookAIcon,
  Building2Icon,
  CalendarCheckIcon,
  ContactIcon,
  FileSpreadsheetIcon,
  HistoryIcon,
  LayoutGridIcon,
  LayoutListIcon,
  Link2Icon,
  ListPlusIcon,
  MessageCircleIcon,
  MessagesSquareIcon,
  PaletteIcon,
  PercentIcon,
  PuzzleIcon,
  SendIcon,
  SettingsIcon,
  ShieldCheckIcon,
  TagIcon,
  UploadIcon,
  UserIcon,
  UsersIcon,
  UserXIcon,
} from "lucide-react";
import { createElement } from "react";

import type { NavItem, NavLink, NavSection } from "@/components/templates/app-shell";
import { flattenLinks, visibleNav } from "@/components/templates/nav-items";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { label } from "@/modules/company-config";
import { allowedScope } from "@/modules/identity";
import { LAYER_PARTS_SHOWN, PART_TITLE } from "@/modules/company-config/ui";
import { CONTACT_TYPES } from "@/modules/contacts";
import { contactsTypeHref } from "@/modules/contacts/ui";
import { forBuyersAlone } from "@/modules/messaging";
import { inboxPlaces } from "@/modules/messaging/ui";

import type { Role } from "@/generated/ontology";

import {
  ADMIN_LOG_HREF,
  APPEARANCE_HREF,
  HANDOVER_HREF,
  MEMBERS_HREF,
  MY_COMPANIES_HREF,
  PROFILE_HREF,
  ROLES_HREF,
  SETTINGS_ROUTE,
  settingsPartHref,
  ZALO_HREF,
} from "./settings/routes";

const icon = (Icon: typeof SendIcon) => createElement(Icon, { "aria-hidden": true });

/**
 * The dot before a contact type in the left column, as ReUI's Verve template marks its groups (row BH-3, the owner's
 * trial of 16/12): drawn for the eye only, in the box of an icon so the names stand on one edge.
 */
const dot = (color: string) =>
  createElement(
    "span",
    { "aria-hidden": true, className: "flex size-4 shrink-0 items-center justify-center" },
    createElement("span", { className: `size-2 rounded-full ${color}` }),
  );

/** One color per contact type, from the brand's chart colors, none shared (row BH-3, AC-3). */
export const CONTACT_TYPE_DOT: Record<(typeof CONTACT_TYPES)[number], string> = {
  Seller: "bg-chart-1",
  Landlord: "bg-chart-3",
  Buyer: "bg-chart-2",
  Tenant: "bg-chart-4",
};

/** The icon of each part of the company layer in the settings column (row BH-3). */
const PART_ICON: Record<(typeof LAYER_PARTS_SHOWN)[number], typeof SendIcon> = {
  labels: TagIcon,
  fields: ListPlusIcon,
  aliases: BookAIcon,
  "pending-units": PuzzleIcon,
  "pending-projects": Link2Icon,
  templates: FileSpreadsheetIcon,
  "fee-schedule": PercentIcon,
};

/** The icon of each place of the inbox (row ZL-3). */
const PLACE_ICON = { mine: UserIcon, unassigned: UserXIcon, all: MessagesSquareIcon } as const;

const COPY = FRAME_COPY.secondColumn;

/**
 * The App Shell's entries for one person: the inventory's second column lists places only (row IA-3) — «Tất cả hàng»,
 * then one group per project of the places the grid holds (row 2d); the status shortcuts moved to the chip strip above
 * the grid and the saved views to the toolbar's views button. The settings entry keeps its two groups (row IA-1).
 */
export function navFor({
  geography,
  roles = [],
}: {
  geography?: readonly NavSection[] | null;
  roles?: readonly Role[];
} = {}): NavItem[] {
  return inOrderFor(roles).map((item) => {
    if (item.href === "/inventory") {
      return { ...item, sections: [...(item.sections ?? []), ...(geography ?? [])] };
    }
    return item;
  });
}

/**
 * Whoever holds the inbox as a buyer's agent alone starts from the units, so the inbox stands right after the inventory
 * (row ZL-8a); for everybody else it is right under today's screen.
 */
function inOrderFor(roles: readonly Role[]): NavItem[] {
  if (!forBuyersAlone(roles)) return NAV;
  const inbox = NAV.filter((item) => item.href === "/inbox");
  return NAV.filter((item) => item.href !== "/inbox").flatMap((item) =>
    item.href === "/inventory" ? [item, ...inbox] : [item],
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

/** The import screen (row 11): a place of the company's group of the settings entry, its address unchanged (VP10-4). */
const IMPORT_LINK: NavLink = {
  href: "/nhap-tep",
  icon: icon(UploadIcon),
  title: label("ImportScreen"),
  action: "importListings",
};

/**
 * The person's own group (row IA-1): what each person sets for themselves — who they are, the look of the app, and the
 * companies they belong to (row IA-2, the order of choice A on the information architecture page).
 */
const PERSON_LINKS: readonly NavLink[] = [
  { href: PROFILE_HREF, icon: icon(UserIcon), title: label("Profile") },
  { href: APPEARANCE_HREF, icon: icon(PaletteIcon), title: label("Appearance") },
  { href: MY_COMPANIES_HREF, icon: icon(Building2Icon), title: label("MyCompanies") },
];

/**
 * The company's group (row IA-1): the members (row 9b) and their handover (row 18a), then every part of the company layer (row 7e) with the import
 * screen right above the import templates it uses (VP10-4, AC-2). Each place shows by its own action, so a person
 * whose roles open none of them does not see the group.
 */
const COMPANY_LINKS: readonly NavLink[] = [
  { href: MEMBERS_HREF, icon: icon(UsersIcon), title: label("Member"), action: "listMembers" },
  // Row 18a: the locked members whose units and contacts wait for a handover, right after the members.
  {
    href: HANDOVER_HREF,
    icon: icon(ArrowLeftRightIcon),
    title: label("HandOverMember"),
    action: "listHandovers",
  },
  {
    href: ROLES_HREF,
    icon: icon(ShieldCheckIcon),
    title: label("PermissionTable"),
    action: "viewPermissionTable",
  },
  {
    href: ADMIN_LOG_HREF,
    icon: icon(HistoryIcon),
    title: label("AdminLog"),
    action: "viewAdminLog",
  },
  // Row ZL-1: the brokerage's own messaging channel.
  {
    href: ZALO_HREF,
    icon: icon(MessageCircleIcon),
    title: label("MessagingChannel"),
    action: "viewMessagingChannel",
  },
  ...LAYER_PARTS_SHOWN.flatMap((p): NavLink[] => [
    ...(p === "templates" ? [IMPORT_LINK] : []),
    {
      href: settingsPartHref(p),
      icon: icon(PART_ICON[p]),
      title: label(PART_TITLE[p]),
      action: "readCompanyLayer",
    },
  ]),
];

/**
 * The settings entry's second column (row IA-1): two groups, one kind of entry and no counts, each headed by fixed
 * words naming whose settings they are — the person's, then the company's (PersonalSettings, Company) — never by a
 * person's or a company's name (the owner, 2026-12-07; design/ia.md, rule T-2).
 */
export function settingsSections(): NavSection[] {
  return [
    { title: label("PersonalSettings"), items: PERSON_LINKS },
    { title: label("Company"), items: COMPANY_LINKS },
  ];
}

/**
 * The rail holds the working screens only, then the settings entry at its end (row IA-1): the members and the company
 * layer left the rail for its second column.
 */
export const NAV: NavItem[] = [
  { href: "/", title: label("Today"), icon: icon(CalendarCheckIcon) },
  // Row ZL-2 (AC-10): the brokerage's inbox, right under today's screen. Row ZL-3 (AC-1): the team lead and the company admin too.
  {
    href: "/inbox",
    title: label("Inbox"),
    icon: icon(MessageCircleIcon),
    action: "viewConversations",
    // Three places for whoever gives conversations; a list agent has one list, so no column (ZL-3, AC-1).
    sections: [
      {
        items: inboxPlaces().map(({ place, ...link }) => ({
          ...link,
          icon: icon(PLACE_ICON[place]),
          action: "assignConversation" as const,
        })),
      },
    ],
  },
  {
    href: "/inventory",
    title: label("Inventory"),
    icon: icon(LayoutGridIcon),
    sections: [
      {
        items: [
          {
            href: "/inventory",
            icon: icon(LayoutListIcon),
            title: `${COPY.all} ${label("Listing").toLocaleLowerCase("vi")}`,
          },
        ],
      },
    ],
  },
  // Row ZL-8 (AC-7): what went to buyers from the brokerage's own account, for whoever may read it. Row 16a had taken it out.
  {
    href: "/sent",
    title: label("Sent"),
    icon: icon(SendIcon),
    action: "listSentListings",
    sections: [
      {
        items: [
          {
            href: "/sent",
            icon: icon(SendIcon),
            title: `${COPY.all} ${label("Sent").toLocaleLowerCase("vi")}`,
          },
        ],
      },
    ],
  },
  // Row 13a (Hỏi-3 lối A, P-3): the company's contacts; the second column holds every contact, then one
  // entry per contact type. Shows when the permission table gives the session viewContacts.
  {
    href: "/contacts",
    title: label("Contact"),
    icon: icon(ContactIcon),
    action: "viewContacts",
    sections: [
      {
        items: [
          {
            href: "/contacts",
            icon: icon(ContactIcon),
            title: `${COPY.all} ${label("Contact").toLocaleLowerCase("vi")}`,
          },
        ],
      },
      {
        // Row BH-3 (AC-3): the group is named by its label, as every other group of a column is.
        title: label("ContactTypes"),
        items: CONTACT_TYPES.map((t) => ({
          href: contactsTypeHref(t),
          icon: dot(CONTACT_TYPE_DOT[t]),
          title: label(t),
        })),
      },
    ],
  },
  {
    href: SETTINGS_ROUTE,
    title: label("Settings"),
    icon: icon(SettingsIcon),
    sections: settingsSections(),
  },
];
