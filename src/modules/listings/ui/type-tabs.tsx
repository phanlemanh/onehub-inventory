"use client";

// Row BHH2 (the-loai-hinh-bang-hang): the property type at the head of the inventory's toolbar line. With room it is four
// tabs, narrower the same tabs without counts, then one button shaped as the status button beside it; with no room for
// both it gives way, and the type filtered on reads in the «Đang lọc» strip. The room is what the tools at the right
// leave (container `lead` of the shared grid), so CSS picks the form and the first paint is right; the screen is told
// only when the control gives way.
import { ChevronDownIcon } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";

import type { TypedColumn } from "@/components/candidate/column-kind";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ListingPropertySubType } from "@/generated/ontology";
import { formatCount } from "@/lib/format";

import { PROPERTY_SUB_TYPES } from "../unit-attributes";

import { focusStatusMenu } from "./status-menu";
import { EVERY_TYPE, TYPE_FIELD, TYPE_TABS, tabOfType, type LitType } from "./type-scope";

/** The value of «Tất cả» and «Mọi loại hình»: no type filter. */
const ALL = "all";

const SCOPE = '[data-slot="type-scope"]';
/** The type's chip in the strip: what says the type when the control gave way. */
const CHIP = `[data-chip-field="${TYPE_FIELD}"]`;

/** The room under which the control gives way, in px: the least that holds it beside the status button (design.md §3). */
const LEAST_ROOM = 240;

/** A test DOM without layout has no checkVisibility: there everything counts as seen. */
const isSeen = (el: Element) => typeof el.checkVisibility !== "function" || el.checkVisibility();

/**
 * The status button while it holds the keyboard for the type control: a pick whose own change takes the room («Lưu thay
 * đổi» comes to the line) asks for the control when it is gone and its chip is not drawn yet.
 */
let standIn: Element | null = null;
function standInStatus(): void {
  focusStatusMenu();
  standIn = document.activeElement;
  // The person went elsewhere: nothing follows them.
  standIn?.addEventListener("blur", () => (standIn = null), { once: true });
}

/** Puts the keyboard on the type control in the form it has now; when it gave way, on the type's chip, else the status. */
export function focusTypeScope(): void {
  const scopes = [...document.querySelectorAll<HTMLElement>(SCOPE)];
  if (scopes.some((el) => el.contains(document.activeElement) && isSeen(document.activeElement!)))
    return;
  const control = [
    ...document.querySelectorAll<HTMLElement>(
      `${SCOPE} [role="tab"][aria-selected="true"], ${SCOPE} [data-slot="type-menu"], ${CHIP} button`,
    ),
  ].find(isSeen);
  if (control) control.focus();
  else standInStatus();
}

/** A type in the words of the column that holds it, so a tab and a cell never name one type two ways. */
const typeWords = (column: TypedColumn, type: ListingPropertySubType) =>
  column.valueLabels?.[type] ?? type;

/** The button's words and its accessible name, as the status button's: the concept alone, the type, or several. */
export function typeMenuWords(column: TypedColumn, lit: LitType): { words: string; name: string } {
  if (lit === null) return { words: column.header, name: column.header };
  const words =
    lit === "several" ? GRID_COPY.sheet.severalOf(column.header) : typeWords(column, lit);
  return { words, name: `${column.header}: ${words}` };
}

export function TypeScope({
  column,
  lit,
  counts,
  fits,
  onPick,
  onFits,
}: {
  /** The type column: its header names the control, its value labels name the types. */
  column: TypedColumn;
  lit: LitType;
  counts: ReadonlyMap<ListingPropertySubType | null, number>;
  /** Whether the control has room, as last told by `onFits`. */
  fits: boolean;
  /** A press, on the lit tab too: it puts that tab's columns back on the grid. */
  onPick: (type: ListingPropertySubType | null) => void;
  /** Says whether there is room for the control; without it, what the control says must be read elsewhere. */
  onFits: (fits: boolean) => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  /** The keyboard is in the control, or was when the form it stood on went out of sight. */
  const holdsFocus = useRef(false);
  /** The type's chip held the keyboard when the room came back. */
  const returnsFocus = useRef(false);
  const tellFits = useRef(onFits);
  useEffect(() => {
    tellFits.current = onFits;
  });
  useEffect(() => {
    const lead = boxRef.current?.closest('[data-slot="toolbar-lead"]');
    if (!lead) return tellFits.current(true);
    const observer = new ResizeObserver(() => {
      // Not drawn at all (the phone's layout stands): nothing to say.
      if (lead.getClientRects().length === 0) return;
      const hasRoom = lead.getBoundingClientRect().width >= LEAST_ROOM;
      // Room again: the chip that held the keyboard leaves in the change this tells, and the control takes it back.
      returnsFocus.current = hasRoom && document.activeElement?.closest(CHIP) != null;
      tellFits.current(hasRoom);
      if (holdsFocus.current) focusTypeScope();
    });
    observer.observe(lead);
    return () => observer.disconnect();
  }, []);
  // Given way: the chip that now says the type is drawn in this same change; back again, it is gone in the same change.
  useEffect(() => {
    const follows = fits ? returnsFocus : holdsFocus;
    const isHeldForIt = standIn !== null && standIn === document.activeElement;
    if (!follows.current && !isHeldForIt) return;
    follows.current = false;
    // Several types keep their chip, and the keyboard on it.
    if (fits && !isHeldForIt && document.activeElement !== document.body) return;
    focusTypeScope();
  }, [fits]);
  const onFocus = useCallback(() => {
    holdsFocus.current = true;
  }, []);
  const tab = tabOfType(lit);
  const { words, name } = typeMenuWords(column, lit);
  return (
    <div
      ref={boxRef}
      data-slot="type-scope"
      data-lit={lit ?? ALL}
      className="flex min-w-0 items-center @max-[240px]/lead:hidden"
      onFocusCapture={onFocus}
      onBlurCapture={(event) => {
        // A form that goes out of sight blurs its control: the focus then follows to the form that shows.
        if (isSeen(event.target)) holdsFocus.current = false;
      }}
    >
      {/* The tab list is 4 px taller than the toolbar's buttons: the margin keeps the line as high as without it. */}
      <div data-slot="type-tabs" className="-my-0.5 hidden shrink-0 @min-[408px]/lead:flex">
        <Tabs value={lit === null ? ALL : tab}>
          <TabsList aria-label={column.header}>
            {TYPE_TABS.map((type) => (
              <TabsTrigger
                key={type ?? ALL}
                value={type ?? ALL}
                data-type={type ?? ALL}
                onClick={() => onPick(type)}
              >
                {type ? typeWords(column, type) : EVERY_TYPE}
                <span
                  data-slot="type-count"
                  className="hidden text-muted-foreground tabular-nums @min-[576px]/lead:inline"
                >
                  {formatCount(counts.get(type) ?? 0)}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      <div className="flex min-w-0 @min-[408px]/lead:hidden">
        <DropdownMenu>
          <TouchTarget spill>
            <DropdownMenuTrigger
              render={
                <Button
                  variant={lit !== null ? "secondary" : "outline"}
                  size="sm"
                  className="w-full"
                  data-slot="type-menu"
                  aria-label={name}
                />
              }
            >
              <span className="min-w-0 truncate">{words}</span>
              <ChevronDownIcon aria-hidden="true" />
            </DropdownMenuTrigger>
          </TouchTarget>
          <DropdownMenuContent align="start" className="min-w-52">
            <DropdownMenuRadioGroup
              value={lit === null ? ALL : lit === "several" ? "" : lit}
              onValueChange={(value) =>
                onPick(value === ALL ? null : (value as ListingPropertySubType))
              }
            >
              {[null, ...PROPERTY_SUB_TYPES].map((type) => (
                <DropdownMenuRadioItem
                  key={type ?? ALL}
                  value={type ?? ALL}
                  data-type={type ?? ALL}
                  closeOnClick
                >
                  <span className="flex-1">
                    {type ? typeWords(column, type) : GRID_COPY.sheet.everyOf(column.header)}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {formatCount(counts.get(type) ?? 0)}
                  </span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
