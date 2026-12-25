// The entries of the App Shell and which of them a person sees: plain data and pure rules, safe anywhere (the browser
// tests read them without React). The rail and second column draw them (nav-menu.tsx, app-shell/second-column.tsx).
import type { ReactNode } from "react";

import type { ActionPermission, PermissionAction } from "@/components/candidate/action-permission";
import type { Role } from "@/generated/ontology";

/** One entry of the second column of the App Shell (row 1o): a place inside the screen of its rail entry. */
export interface NavLink {
  href: string;
  title: string;
  /**
   * The icon or dot before the name of a first-level entry (row BH-3, one look for every left column), drawn for the
   * eye only (`aria-hidden`). An entry nested in another one draws none.
   */
  icon?: ReactNode;
  /**
   * What sits at the end of the entry (row 2c): the «…» of a saved view, already gated by the permission table. It shows
   * on hover, on keyboard focus and on the open entry. Absent, the entry is drawn as before.
   */
  trailing?: ReactNode;
  /**
   * The places inside this one (row 2d: a complex's buildings), drawn as one nested list of the same entries. Absent,
   * the entry is drawn as before.
   */
  children?: readonly NavLink[];
  /**
   * The open address's parameters the entry carries while its own screen is open (row 2d, VP5): every one of them rides
   * along except those listed, and the entry's own parameters win. So a press before the page comes alive — when the
   * browser follows the address as it is — opens what a press after it does. Absent, the address is the href alone.
   */
  keepAddress?: { except: readonly string[] };
  /**
   * The permission-table action that opens the entry's screen (VP10-4): the entry shows only when the session may run
   * it, by the rail's own rule (`visibleNav`), so a place inside another screen's column carries its own gate. Absent,
   * the entry shows to whoever sees its rail entry.
   */
  action?: PermissionAction;
}

/**
 * The address an entry opens from the open one (`pathname`, `search`): its href, with the open address's parameters
 * it keeps (`keepAddress`) when it points at the open screen. Elsewhere, or without `keepAddress`, the href itself.
 */
export function linkHref(link: NavLink, pathname: string, search: string): string {
  if (!link.keepAddress) return link.href;
  const url = new URL(link.href, "http://x");
  if (url.pathname !== pathname) return link.href;
  const dropped = new Set([...link.keepAddress.except, ...url.searchParams.keys()]);
  const next = new URLSearchParams();
  for (const [k, v] of new URLSearchParams(search)) if (!dropped.has(k)) next.append(k, v);
  for (const [k, v] of url.searchParams) next.append(k, v);
  const query = next.toString();
  return query ? `${url.pathname}?${query}` : url.pathname;
}

/** Every entry of a list, the nested ones right after their parent, in reading order. */
export function flattenLinks(links: readonly NavLink[]): NavLink[] {
  return links.flatMap((l) => [l, ...flattenLinks(l.children ?? [])]);
}

/** A titled group of the second column; without a title it sits under the screen name. */
export interface NavSection {
  title?: string;
  items: readonly NavLink[];
  /** The sentence the group shows while it holds no entry (row 2c); absent, the group shows its title alone as before. */
  empty?: string;
  /**
   * The group is one project of the inventory (row BH-1), drawn as one line that opens to its places; its first item is
   * the whole project. One project is open at a time, and one complex in it. Absent, the group shows its entries.
   */
  foldable?: boolean;
  /** The heading over the foldable groups, said once for all of them (row BH-1: the label of Subdivision). */
  heading?: string;
}

export interface NavItem {
  href: string;
  title: string;
  /** Roles that see this entry (declared in ontology/roles.yaml); absent means every role. */
  roles?: readonly Role[];
  /**
   * The permission-table action that opens this screen (row 9e): the entry shows only when the session may run it, so
   * a changed cell of ontology/actions.yaml moves the entry without code. Prefer it over `roles`.
   */
  action?: PermissionAction;
  /** The rail icon (lucide); absent shows a neutral dot until the entry declares one. */
  icon?: ReactNode;
  /** What the second column holds while this screen is open; absent means the screen has no sub-places. */
  sections?: readonly NavSection[];
}

/** Without the identity module's rule nothing behind an action is permitted. */
const DENY_ALL: ActionPermission = () => false;

/**
 * The entries a person sees, in the declared order: unrestricted entries and every entry open to at least one of
 * the roles they hold (decision 0016: a person holding several roles gets the sum). An entry naming an action shows
 * only when `permitted` gives it — the permission table's rule, provided by the identity module. Without roles, or
 * with none, only unrestricted entries show.
 */
export function visibleNav(
  items: readonly NavItem[],
  roles: readonly Role[] = [],
  permitted: ActionPermission = DENY_ALL,
): NavItem[] {
  return items.filter(
    (item) =>
      (!item.roles || item.roles.some((r) => roles.includes(r))) &&
      (item.action === undefined || permitted(item.action, true)),
  );
}

/**
 * The entries of a second-column list a person sees, in the declared order, nested ones too: an entry naming an action
 * shows only when `permitted` gives it, the rail's own rule (`visibleNav`). A hidden entry takes the places inside it.
 */
export function visibleLinks(
  links: readonly NavLink[],
  permitted: ActionPermission = DENY_ALL,
): NavLink[] {
  return links
    .filter((link) => link.action === undefined || permitted(link.action, true))
    .map((link) =>
      link.children ? { ...link, children: visibleLinks(link.children, permitted) } : link,
    );
}

/**
 * The groups of a second column with only the entries a person sees (`visibleLinks`). A group that held entries and
 * has none left for this person, with no sentence for being empty, is dropped (row IA-1: the company's group of the
 * settings entry); a group declared empty with its sentence (row 2c) stays.
 */
export function visibleSections(
  sections: readonly NavSection[],
  permitted: ActionPermission = DENY_ALL,
): NavSection[] {
  return sections
    .map((section) => ({ ...section, items: visibleLinks(section.items, permitted) }))
    .filter(
      (section, i) =>
        section.items.length > 0 || section.empty !== undefined || sections[i]!.items.length === 0,
    );
}

/** The path of an entry's address, without its parameters. */
function pathOf(href: string): string {
  return new URL(href, "http://x").pathname;
}

export function isCurrent(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The visible entry whose screen is open, if any, its second column holding only the entries the person sees: the entry
 * of the open address itself, else the one whose second column holds a visible entry of the open address (VP10-4: the
 * import screen is a place of the company layer's column, so both light up).
 */
export function currentEntry(
  items: readonly NavItem[],
  roles: readonly Role[] | undefined,
  pathname: string,
  permitted: ActionPermission = DENY_ALL,
): NavItem | undefined {
  const open = visibleNav(items, roles, permitted).map((item) =>
    item.sections ? { ...item, sections: visibleSections(item.sections, permitted) } : item,
  );
  return (
    open.find((item) => isCurrent(pathname, item.href)) ??
    open.find((item) =>
      (item.sections ?? []).some((section) =>
        flattenLinks(section.items).some((link) => isCurrent(pathname, pathOf(link.href))),
      ),
    )
  );
}

/** The screens of the phone's bottom bar, in its order (Gate 1 Hỏi-1 of ap-quyet-dinh-thiet-ke-0312; the inbox, row ZL-2). */
export const BOTTOM_BAR_HREFS = ["/", "/inventory", "/inbox", "/sent"] as const;

/**
 * The entries of the phone's bottom bar: of the screens the person's roles open (the rail's own rule, `visibleNav`),
 * only today's screen, the inventory, the inbox and the sent list, in that order. The account comes after them; the company's admin screens stay in
 * the sheet.
 */
export function bottomBarItems(
  items: readonly NavItem[],
  roles: readonly Role[] = [],
  permitted: ActionPermission = DENY_ALL,
): NavItem[] {
  const open = visibleNav(items, roles, permitted);
  return BOTTOM_BAR_HREFS.flatMap((href) => open.filter((item) => item.href === href));
}
