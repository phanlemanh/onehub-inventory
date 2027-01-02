"use client";

import type { CSSProperties, ReactElement, ReactNode } from "react";
import Link from "next/link";
import { Building2Icon, ChevronRightIcon, LayoutListIcon } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  cloneElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { useActionPermission } from "@/components/candidate/action-permission";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import type { Role } from "@/generated/ontology";
import { cn } from "@/lib/utils";

import { FRAME_COPY } from "../frame-copy";
import {
  clampColumnWidth,
  COLUMN_COOKIE,
  COLUMN_COOKIE_MAX_AGE,
  COLUMN_WIDTH,
  COLUMN_WIDTH_COOKIE,
  columnOpenFromCookie,
  columnWidthCookie,
  columnWidthFromCookie,
} from "./column-cookie";
import {
  currentEntry,
  flattenLinks,
  isCurrent,
  linkHref,
  type NavItem,
  type NavLink,
  type NavSection,
} from "../nav-menu";
import { usePlaceChange } from "./place-change";

/**
 * The column's longest run: the screen less the top bar (3rem) and the inset's 8 px margin above and below, so the
 * column never makes the page taller than the screen (owner, BH session 2026-11-27: the inventory grid at the right height).
 */
const COLUMN_HEIGHT = {
  "--second-column-height": "calc(100svh - 4rem)",
  // The column's middle from the window's top: the inset's 8 px margin and the top bar, then half the column (row IA-3,
  // AC-6). The column sticks at that same 3.5rem, so the middle holds when the page scrolls.
  "--second-column-middle": "calc(3.5rem + (100svh - 4rem) / 2)",
} as CSSProperties;

const COPY = FRAME_COPY.secondColumn;

const listeners = new Set<() => void>();

function readOpen(): boolean {
  const pair = document.cookie.split("; ").find((c) => c.startsWith(`${COLUMN_COOKIE}=`));
  return columnOpenFromCookie(pair?.slice(COLUMN_COOKIE.length + 1));
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Open unless the person folded it; the choice survives a reload. */
export function useColumnOpen(initial = true): [boolean, (open: boolean) => void] {
  const open = useSyncExternalStore(subscribe, readOpen, () => initial);
  const setOpen = useCallback((next: boolean) => {
    document.cookie = `${COLUMN_COOKIE}=${next ? 1 : 0}; path=/; max-age=${COLUMN_COOKIE_MAX_AGE}; samesite=lax`;
    for (const listener of listeners) listener();
  }, []);
  return [open, setOpen];
}

function readWidth(): number {
  const pair = document.cookie.split("; ").find((c) => c.startsWith(`${COLUMN_WIDTH_COOKIE}=`));
  return columnWidthFromCookie(pair?.slice(COLUMN_WIDTH_COOKIE.length + 1));
}

/** The width the person dragged the column to; it survives a reload (row IA-3, Hỏi-2). */
export function useColumnWidth(
  initial: number = COLUMN_WIDTH.initial,
): [number, (width: number) => void] {
  const width = useSyncExternalStore(subscribe, readWidth, () => initial);
  const setWidth = useCallback((next: number) => {
    document.cookie = columnWidthCookie(next);
    for (const listener of listeners) listener();
  }, []);
  return [width, setWidth];
}

/**
 * The entry of the open place: among the links of the screen's path whose every query parameter the address carries,
 * the one carrying the most (a status shortcut or a saved view over «Tất cả», whatever else the address holds, such as
 * an open record), the later one among equals (a place of row 2d over the status the grid also filters by); the first
 * link of the screen when none fits. One entry, never two. Nested entries count in reading order.
 */
export function openLinkIndex(links: readonly NavLink[], pathname: string, search: string): number {
  const here = new URLSearchParams(search);
  const pathOf = (link: NavLink) => new URL(link.href, "http://x").pathname;
  const inside = links.findIndex((l) => isCurrent(pathname, l.href));
  // A page inside a screen (an open conversation) has no link of its own: it stands in the place of that screen its address carries.
  const screen =
    inside < 0 || links.some((l) => pathOf(l) === pathname) ? pathname : pathOf(links[inside]!);
  let best = -1;
  let bestCount = -1;
  links.forEach((link, i) => {
    const url = new URL(link.href, "http://x");
    if (url.pathname !== screen) return;
    const wanted = [...url.searchParams.entries()];
    if (!wanted.every(([k, v]) => here.getAll(k).includes(v))) return;
    if (wanted.length > bestCount || (wanted.length > 0 && wanted.length === bestCount)) {
      best = i;
      bestCount = wanted.length;
    }
  });
  return best >= 0 ? best : inside;
}

/**
 * The open address with its repeated parameters gathered in one place, in the order each name first appears. The
 * server hands `useSearchParams` its address already gathered, the page keeps the order of its address bar; a link that
 * keeps the address reads this one so both write the same href (round 6 of IA-3, the hydration guard of row 1u).
 */
export function groupedSearch(params: Pick<URLSearchParams, "keys" | "getAll">): string {
  const gathered = new URLSearchParams();
  for (const key of new Set(params.keys()))
    for (const value of params.getAll(key)) gathered.append(key, value);
  return gathered.toString();
}

/**
 * One group of the column (row BH-3, the owner's trial of 16/12: one look for every left column). Its head is in
 * capitals as in ReUI's Verve template, by style only, so the label keeps its own writing for a screen reader and for
 * every reading of the text; the vendor label keeps its own size (12 px). The only capitals by style in the product:
 * design/language.md, «Viết hoa».
 */
function ColumnGroup({ head, children }: { head: string; children: ReactNode }) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>
        <span data-slot="column-group-head" className="uppercase">
          {head}
        </span>
      </SidebarGroupLabel>
      <SidebarGroupContent>{children}</SidebarGroupContent>
    </SidebarGroup>
  );
}

/** A place and, when it holds others, the arrow that opens them without leaving the open place (row BH-1). */
function FoldRow({
  name,
  open,
  onPress,
  nested = false,
  children,
}: {
  name: string;
  open: boolean;
  /** A complex in a project: its sub-list row keeps no room for an action by itself, so the row keeps it. */
  nested?: boolean;
  /** Absent, the place holds nothing and has no arrow. */
  onPress: (() => void) | null;
  children: ReactNode;
}) {
  const hint = open ? COPY.closePlace(name) : COPY.openPlace(name);
  return (
    // The arrow is the sidebar's own action button: no fill whether the place is open or folded (owner, 2026-12-18), a
    // fill only under the pointer. It stands over the row's right end, which the row keeps free for it. Its box is the
    // column's one button size, the 28 px of «Gập cột thứ hai» (the button keeper holds a place to one height, and a
    // control is at least 24 px), set from here as the action's contract takes no class: square, centred in the 32 px
    // row, so the arrows still stand in one line. Its name shows on hover, as every icon-only button's does (S4 r2).
    <div
      className={cn(
        "relative min-w-0",
        "[&>[data-slot=place-fold]]:top-0.5 [&>[data-slot=place-fold]]:right-0 [&>[data-slot=place-fold]]:w-7",
      )}
    >
      <div className={cn("min-w-0", nested && onPress && "pr-7")}>{children}</div>
      {onPress ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <SidebarMenuAction
                data-slot="place-fold"
                aria-label={hint}
                aria-expanded={open}
                onClick={onPress}
              />
            }
          >
            <ChevronRightIcon
              aria-hidden="true"
              className={cn("transition-transform", open && "rotate-90")}
            />
          </TooltipTrigger>
          <TooltipContent side="right" role="tooltip">
            {hint}
          </TooltipContent>
        </Tooltip>
      ) : null}
    </div>
  );
}

/** Where the open place stands: its project's name and the complex holding it, or nothing. */
interface OpenBranch {
  project: string | null;
  complex: string | null;
}

/**
 * The inventory's places in the rows of ReUI's `c-sidebar-2` (row BH-1, the owner's trial of 16/12): one line per
 * project under one heading, its complexes inside it, their buildings inside them. Pressing a name shows that place
 * and opens it; the arrow opens it without leaving the open place. One project and one complex are open at a time, so
 * the column stays short however much the company sells. What the person opened holds until the open place changes;
 * then the column follows the open place again.
 */
function FoldedPlaces({
  title,
  heading,
  sections,
  active,
  follows,
  anchorOf,
  markOf,
}: {
  title: string;
  heading: string;
  sections: readonly NavSection[];
  active: NavLink | undefined;
  /** The place whose branch opens: the open entry, or the place a saved view shows (its address names no place). */
  follows: NavLink | undefined;
  anchorOf: (link: NavLink) => ReactElement;
  markOf: (link: NavLink) => ReactNode;
}) {
  const nav = useRef<HTMLElement>(null);
  const holds = (link: NavLink) => follows !== undefined && flattenLinks([link]).includes(follows);
  const followed: OpenBranch = {
    project: sections.find((s) => s.foldable && s.items.some(holds))?.title ?? null,
    complex: sections.flatMap((s) => s.items).find((l) => l.children && holds(l))?.href ?? null,
  };
  const here = follows?.href;
  const [own, setOwn] = useState<{ here: string | undefined; at: OpenBranch } | null>(null);
  // A fold made at one place is dropped once the place changes, not only set aside: coming back to that place (Back,
  // or its name) follows it again instead of bringing the old fold back (S4 round 1 of BH-1).
  const [seen, setSeen] = useState(here);
  if (seen !== here) {
    setSeen(here);
    if (own !== null) setOwn(null);
  }
  const open = own !== null && own.here === here ? own.at : followed;
  useEffect(() => {
    nav.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
  }, [active?.href]);
  const plain = sections.filter((s) => !s.foldable).flatMap((s) => s.items);
  const projects = sections.filter((s) => s.foldable && s.items.length > 0);
  return (
    <nav ref={nav} aria-label={title} className="flex flex-col">
      {plain.length > 0 ? (
        // The screen's own group keeps its head, as every other column's groups do (design/ia.md C-3).
        <ColumnGroup head={title}>
          <SidebarMenu>
            {plain.map((link) => (
              <SidebarMenuItem key={link.href}>
                <SidebarMenuButton isActive={link === active} render={anchorOf(link)}>
                  {link.icon ?? <LayoutListIcon aria-hidden="true" />}
                  <span>{link.title}</span>
                  {markOf(link)}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </ColumnGroup>
      ) : null}
      <ColumnGroup head={heading}>
        {projects.length === 0 ? (
          // No unit yet: the same sentence the column has always said, under the same head (row 2c).
          <p data-slot="second-column-empty" className="px-2 text-xs text-muted-foreground">
            {sections.find((x) => x.empty)?.empty}
          </p>
        ) : null}
        <SidebarMenu>
          {projects.map(({ title: name = "", items: [whole, ...places] }) => {
            const opened = open.project === name;
            return whole ? (
              <SidebarMenuItem key={name} data-slot="place-project">
                <FoldRow
                  name={name}
                  open={opened}
                  onPress={
                    places.length > 0
                      ? () => setOwn({ here, at: { project: opened ? null : name, complex: null } })
                      : null
                  }
                >
                  <SidebarMenuButton
                    isActive={whole === active}
                    // A long name is cut, as in the trial; the pointer reads it whole (owner, 2026-12-18).
                    render={cloneElement(anchorOf(whole) as ReactElement<{ title?: string }>, {
                      title: name,
                    })}
                    // Pressing the open project again unfolds it, when its arrow had folded it.
                    onClick={() => setOwn(null)}
                  >
                    <Building2Icon aria-hidden="true" />
                    <span>{name}</span>
                    {markOf(whole)}
                  </SidebarMenuButton>
                </FoldRow>
                {opened && places.length > 0 ? (
                  <PlaceList
                    places={places}
                    active={active}
                    open={open.complex}
                    anchorOf={anchorOf}
                    markOf={markOf}
                    onOpen={(complex) => setOwn({ here, at: { project: name, complex } })}
                  />
                ) : null}
              </SidebarMenuItem>
            ) : null;
          })}
        </SidebarMenu>
      </ColumnGroup>
    </nav>
  );
}

/** The complexes and loose buildings of the open project, or the buildings of the open complex (row BH-1). */
function PlaceList({
  places,
  active,
  open,
  anchorOf,
  markOf,
  onOpen,
}: {
  places: readonly NavLink[];
  active: NavLink | undefined;
  /** The address of the place that shows what it holds. */
  open: string | null;
  anchorOf: (link: NavLink) => ReactElement;
  markOf: (link: NavLink) => ReactNode;
  onOpen: (place: string | null) => void;
}) {
  return (
    // The list's own right margin and padding are taken back, so the arrows of every level stand in one line.
    <div className="-mr-6">
      <SidebarMenuSub>
        {places.map((place) => {
          const inside = place.children ?? [];
          const opened = open === place.href;
          return (
            <SidebarMenuSubItem key={place.href}>
              <FoldRow
                nested
                name={place.title}
                open={opened}
                onPress={inside.length > 0 ? () => onOpen(opened ? null : place.href) : null}
              >
                <SidebarMenuSubButton isActive={place === active} render={anchorOf(place)}>
                  <span className="truncate">{place.title}</span>
                  {markOf(place)}
                </SidebarMenuSubButton>
              </FoldRow>
              {opened && inside.length > 0 ? (
                <PlaceList
                  places={inside}
                  active={active}
                  open={null}
                  anchorOf={anchorOf}
                  markOf={markOf}
                  onOpen={onOpen}
                />
              ) : null}
            </SidebarMenuSubItem>
          );
        })}
      </SidebarMenuSub>
    </div>
  );
}

/** The places inside the open screen, or a sentence when it has none. */
export function SecondColumnNav({
  items,
  roles,
}: {
  items: readonly NavItem[];
  roles?: readonly Role[];
}) {
  const pathname = usePathname();
  const search = groupedSearch(useSearchParams());
  const { isMobile, setOpenMobile } = useSidebar();
  const permitted = useActionPermission();
  const place = usePlaceChange();
  const entry = currentEntry(items, roles, pathname, permitted);
  if (!entry) return null;
  // Only the entries the person sees: an entry naming an action is gated as the rail's are (currentEntry, VP10-4).
  const sections = entry.sections ?? [];
  // A screen of one page has no places to list: no second column (IA-3, owner's choice at the scope gate of VP13).
  if (sections.length === 0) return null;
  const links = sections.flatMap((s) => flattenLinks(s.items));
  const openIndex = openLinkIndex(links, pathname, search);
  const activeLink = links[openIndex];
  const anchorOf = (link: NavLink) => (
    <Link
      // With the open address's other parameters where the entry keeps them (VP5): a press before the page
      // comes alive opens the same place as one after it.
      href={linkHref(link, pathname, search)}
      aria-current={link === activeLink ? "true" : undefined}
      // The address may keep the open record, but the list is drawn anew: words typed there are asked about first.
      data-opens-afresh=""
      title={link.trailing ? link.title : undefined}
      onClick={(event) => {
        // A modified or non-primary click opens the entry elsewhere (new tab, window): this screen stays as it is.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
          return;
        // Pressing the open entry again opens its place afresh, unsaved changes dropped (row 2c).
        if (link === activeLink) place.reopen();
        // The open screen may take the entry in place (row 2d), keeping what else it shows.
        else if (place.pick(link.href)) event.preventDefault();
        if (isMobile) setOpenMobile(false);
      }}
    />
  );
  const markOf = (link: NavLink) => {
    const changed = place.changed?.href === link.href ? place.changed.mark : null;
    return changed ? (
      <Badge data-slot="place-changed" variant="warning-light" className="ml-auto shrink-0">
        {changed}
      </Badge>
    ) : null;
  };
  const folding = sections.find((s) => s.foldable);
  if (folding) {
    // The open entry is a place: its branch opens. Otherwise (the whole inventory, a saved view) the place the screen
    // says it shows, when it says one.
    const inPlaces = (link: NavLink | undefined) =>
      link !== undefined &&
      sections.some((s) => s.foldable && flattenLinks(s.items).includes(link));
    const shown = place.shown
      ? sections
          .flatMap((s) => (s.foldable ? flattenLinks(s.items) : []))
          .find((l) => l.href === place.shown)
      : undefined;
    return (
      <FoldedPlaces
        title={entry.title}
        heading={folding.heading ?? entry.title}
        sections={sections}
        active={activeLink}
        follows={inPlaces(activeLink) ? activeLink : (shown ?? activeLink)}
        anchorOf={anchorOf}
        markOf={markOf}
      />
    );
  }
  const entryOf = (link: NavLink, nested = false) => {
    const active = link === activeLink;
    // A first-level entry is drawn as the inventory's: its icon or dot, then the name, on the column's one edge (row
    // BH-3). The places inside it keep the nested list of row 2d, with no icon.
    const Row = nested ? SidebarMenuSubItem : SidebarMenuItem;
    const RowButton = nested ? SidebarMenuSubButton : SidebarMenuButton;
    const button = (
      <RowButton isActive={active} render={anchorOf(link)}>
        {nested ? null : link.icon}
        <span className="truncate">{link.title}</span>
        {markOf(link)}
      </RowButton>
    );
    const row = link.trailing ? (
      // The «…» stands beside the entry, shown on hover, keyboard focus, touch and the open entry.
      <div className="group/place flex min-w-0 items-center gap-0.5">
        <div className="min-w-0 flex-1">{button}</div>
        <div
          data-slot="second-column-trailing"
          className={cn(
            "shrink-0 opacity-0 group-focus-within/place:opacity-100 group-hover/place:opacity-100 pointer-coarse:opacity-100 has-[[aria-expanded=true]]:opacity-100",
            active && "opacity-100",
          )}
        >
          {link.trailing}
        </div>
      </div>
    ) : (
      button
    );
    return (
      <Row key={`${link.href}-${link.title}`}>
        {row}
        {link.children?.length ? (
          // The places inside this one (row 2d): one nested list of the same entries.
          <SidebarMenuSub>{link.children.map((child) => entryOf(child, true))}</SidebarMenuSub>
        ) : null}
      </Row>
    );
  };
  return (
    <nav aria-label={entry.title} className="flex flex-col">
      {sections.map((section, i) => (
        <ColumnGroup key={section.title ?? i} head={section.title ?? entry.title}>
          {section.items.length === 0 && section.empty ? (
            <p data-slot="second-column-empty" className="px-2 text-xs text-muted-foreground">
              {section.empty}
            </p>
          ) : null}
          <SidebarMenu>{section.items.map((link) => entryOf(link))}</SidebarMenu>
        </ColumnGroup>
      ))}
    </nav>
  );
}

/** A press on the edge that moves less than this is a press, not a drag: it folds the column (row IA-3, AC-8 L1). */
const DRAG_THRESHOLD_PX = 3;

/** The two strokes of the fold that bend into an arrow pointing the way the column will go (the Verve template). */
function FoldStrokes({ open }: { open: boolean }) {
  const stroke =
    "block h-2 w-0.5 bg-foreground/40 transition-transform duration-100 ease-linear group-hover/rail:bg-foreground/60 group-has-focus-visible/rail:bg-foreground/60";
  return (
    // Verve's strokes stand 9 px in from the edge (its button's 8 px padding): the store's 28 px Button centres them at
    // 14 px, so they step 5 px back.
    <span aria-hidden className="flex -translate-x-1.25 flex-col items-center">
      <span
        className={cn(
          stroke,
          "origin-bottom rounded-t-full",
          open
            ? "group-hover/rail:rotate-40 group-has-focus-visible/rail:rotate-40"
            : "group-hover/rail:-rotate-40 group-has-focus-visible/rail:-rotate-40",
        )}
      />
      <span
        className={cn(
          stroke,
          "origin-top rounded-b-full",
          open
            ? "group-hover/rail:-rotate-40 group-has-focus-visible/rail:-rotate-40"
            : "group-hover/rail:rotate-40 group-has-focus-visible/rail:rotate-40",
        )}
      />
    </span>
  );
}

/**
 * The column's edge as one control (row IA-3, the Verve template): a press anywhere on it folds the column, a drag
 * changes its width, the arrow keys change it by one step. Shown while the column is open.
 */
function ColumnEdge({
  width,
  onWidth,
  onFold,
}: {
  width: number;
  /** A new width while dragging (`done` false) and once the drag or key ends (`done` true). */
  onWidth: (width: number, done: boolean) => void;
  onFold: () => void;
}) {
  const drag = useRef<{ x: number; width: number; moved: boolean } | null>(null);
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={COPY.resize}
      aria-valuemin={COLUMN_WIDTH.min}
      aria-valuemax={COLUMN_WIDTH.max}
      aria-valuenow={width}
      tabIndex={0}
      data-slot="second-column-edge-hover"
      className="group/resize absolute inset-y-0 -left-1.5 w-3 cursor-col-resize touch-none outline-none focus-visible:bg-ring/50"
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, width, moved: false };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start) return;
        const dx = event.clientX - start.x;
        if (!start.moved && Math.abs(dx) < DRAG_THRESHOLD_PX) return;
        start.moved = true;
        onWidth(clampColumnWidth(start.width + dx), false);
      }}
      onPointerUp={(event) => {
        const start = drag.current;
        drag.current = null;
        if (!start) return;
        if (start.moved) onWidth(clampColumnWidth(start.width + event.clientX - start.x), true);
        else onFold();
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onKeyDown={(event) => {
        const next =
          event.key === "ArrowLeft"
            ? width - COLUMN_WIDTH.step
            : event.key === "ArrowRight"
              ? width + COLUMN_WIDTH.step
              : event.key === "Home"
                ? COLUMN_WIDTH.min
                : event.key === "End"
                  ? COLUMN_WIDTH.max
                  : null;
        if (next === null) return;
        event.preventDefault();
        onWidth(clampColumnWidth(next), true);
      }}
    >
      {/* The edge lights as Verve's does under the pointer: a one-pixel line over the column's last pixel column, the
          place a press folds and a drag resizes (owner, 2026-12-09; AC-8 L1, VP10 L6). */}
      <span
        aria-hidden
        className="absolute inset-y-0 right-1/2 w-px bg-transparent transition-colors group-hover/resize:bg-ring/50"
      />
    </div>
  );
}

/**
 * Desktop second column beside the screen. Its edge runs the whole height of the screen and is one control: a press
 * folds the column, a drag or the arrow keys change its width (row IA-3). The fold handle sits on that edge at the
 * column's middle, a 28 × 48 button whose hint shows at once, and its two strokes bend into an arrow pointing the way
 * the column will go (the arrangement of the ReUI Verve template). Hidden on the phone (the column rides in the sheet).
 */
export function SecondColumn({
  items,
  roles,
  initialOpen = true,
  initialWidth = COLUMN_WIDTH.initial,
}: {
  items: readonly NavItem[];
  roles?: readonly Role[];
  /** The remembered choice read on the server, so the first paint already matches it. */
  initialOpen?: boolean;
  /** The remembered width read on the server (Hỏi-2). */
  initialWidth?: number;
}) {
  const [open, setOpen] = useColumnOpen(initialOpen);
  const [width, setWidth] = useColumnWidth(initialWidth);
  // The width while a drag runs, written to the cookie only when it ends.
  const [dragWidth, setDragWidth] = useState<number | null>(null);
  // A drag that starts on the fold «|» changes the width as the edge does (row BH-1, CT2: «Cho kéo luôn»); the press
  // that ends it is then not a fold.
  const railDrag = useRef<{ x: number; width: number; moved: boolean } | null>(null);
  const railDragged = useRef(false);
  const pathname = usePathname();
  const permitted = useActionPermission();
  const entry = currentEntry(items, roles, pathname, permitted);
  // The column lists places only (IA-3): a screen with none has no column and no fold, its content takes the width.
  if (!entry || (entry.sections ?? []).length === 0) return null;
  const shownWidth = dragWidth ?? width;
  const hint = open ? COPY.collapse : COPY.expand;
  return (
    <div
      data-slot="app-shell-second-column-edge"
      style={{ ...COLUMN_HEIGHT, "--second-column-width": `${shownWidth}px` } as CSSProperties}
      className={cn(
        "hidden shrink-0 self-stretch transition-colors md:flex",
        open &&
          "border-r has-[[data-slot=second-column-rail]:hover]:border-ring/50 has-[[data-slot=second-column-edge-hover]:hover]:border-ring/50",
      )}
    >
      <aside
        data-slot="app-shell-second-column"
        data-state={open ? "open" : "closed"}
        className={cn(
          // Ends at the work area's bottom (screen less the top bar and the inset's two 8 px margins), so the column never makes
          // the page taller than the screen (owner, BH session 2026-11-27: the inventory grid at the right height). Its
          // height is fixed, so the fold handle's middle is the column's middle (row IA-3, AC-6).
          "sticky top-14 h-(--second-column-height) self-start overflow-x-hidden overflow-y-auto pb-4",
          open ? "w-(--second-column-width)" : "w-0",
        )}
      >
        <div className="w-(--second-column-width)">
          <SecondColumnNav items={items} roles={roles} />
        </div>
      </aside>
      {/* Zero-width block after the column: the edge control and the fold stand on the column's edge. */}
      <div className="relative w-0 self-stretch">
        {open ? (
          <ColumnEdge
            width={shownWidth}
            onFold={() => setOpen(false)}
            onWidth={(next, done) => {
              if (!done) return setDragWidth(next);
              setDragWidth(null);
              setWidth(next);
            }}
          />
        ) : null}
        {/* The fold, done the way the Verve template does it (owner, 2026-12-09: «kiểm tra nút của verve và dùng đúng cách
            của nó»): a 28 × 48 target whose left side stands on the column's edge at the column's middle, no fill, no
            frame, two strokes 9 px in that bend into an arrow when the pointer is anywhere on the target. Verve draws a
            plain button; the store's rules keep the store's Button (no-raw-controls, no-restyle), so the Button keeps
            its own 28 × 28 size in the link variant, which paints nothing, and a press on the target's empty part is
            handed to it, as TouchTarget does. The frame wrapper is the target's own box, kept for the measures that
            name it (AC-8 L2, VP10 L6). */}
        <div
          data-slot="second-column-rail-target"
          className={cn(
            "group/rail fixed top-(--second-column-middle) z-30 flex h-12 w-7 -translate-y-1/2 cursor-pointer touch-none items-center",
            open && "cursor-col-resize",
          )}
          onPointerDown={(event) => {
            railDragged.current = false;
            if (!open || event.button !== 0) return;
            railDrag.current = { x: event.clientX, width: shownWidth, moved: false };
            // Held from the press: a quick drag leaves the 28 px target in one move, and its moves must still come here.
            // The click that ends a press without a drag then lands on this box, which hands it to the fold below.
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const start = railDrag.current;
            if (!start) return;
            const dx = event.clientX - start.x;
            if (!start.moved && Math.abs(dx) < DRAG_THRESHOLD_PX) return;
            start.moved = true;
            setDragWidth(clampColumnWidth(start.width + dx));
          }}
          onPointerUp={(event) => {
            const start = railDrag.current;
            railDrag.current = null;
            if (!start?.moved) return;
            railDragged.current = true;
            setDragWidth(null);
            setWidth(clampColumnWidth(start.width + event.clientX - start.x));
          }}
          onPointerCancel={() => {
            railDrag.current = null;
            setDragWidth(null);
          }}
          onClick={(event) => {
            // Only a press on the target's own empty part is handed on. The hint renders through a portal, so its
            // click bubbles here in React although it is outside this box in the page.
            const own = event.target instanceof Node && event.currentTarget.contains(event.target);
            if (!own || (event.target instanceof Element && event.target.closest("button"))) return;
            event.currentTarget.querySelector<HTMLElement>("button")?.click();
          }}
        >
          <div data-slot="second-column-rail-frame" className="flex h-full w-full items-center">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="link"
                    size="icon-sm"
                    data-slot="second-column-rail"
                    aria-label={hint}
                    aria-expanded={open}
                    onClick={() => {
                      // The click that ends a drag of the «|» is not a fold.
                      if (railDragged.current) {
                        railDragged.current = false;
                        return;
                      }
                      setOpen(!open);
                    }}
                  />
                }
              >
                <FoldStrokes open={open} />
              </TooltipTrigger>
              <TooltipContent side="right" role="tooltip">
                {hint}
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  );
}
