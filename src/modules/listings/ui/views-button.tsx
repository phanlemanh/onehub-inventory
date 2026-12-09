"use client";

import { LayersIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useInPhoneToolbar } from "@/components/candidate/phone-list";
import { Badge } from "@/components/reui/badge";
import { usePlaceChange } from "@/components/templates/app-shell/place-change";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { PermittedAction } from "@/modules/identity/ui";

import type { SavedView } from "../saved-view";
import { PhoneSquare } from "./save-view-buttons";
import { savedViewHref } from "./saved-view-api";
import { savedViewCopy, type SavedViewLabels } from "./saved-view-copy";
import { SavedViewMenu } from "./saved-view-menu";
import { viewsButtonLabel } from "./views-button-label";

export { VIEW_NAME_ON_BUTTON_MAX, viewsButtonLabel } from "./views-button-label";

/**
 * The views button of the inventory's toolbar (row IA-3, AC-5): the person's saved views moved here from the
 * second column, with the same behaviour (row 2c): one line per view, the open one lit and marked «đã đổi» while the
 * grid differs from what was saved, its «…» to rename or remove, a sentence while there is none. Pressing the open view
 * again opens it afresh.
 */

/**
 * The words of a saved-view button on a computer's toolbar. Icon only while the record is open beside the grid (Hỏi-7 of
 * the BH session), and while the toolbar's box is narrower than 42rem, so the bar keeps one line at 1024 and the rows
 * keep their height (owner, 2026-12-09, round 5 of IA-3: «thanh công cụ 1024: chỉ biểu tượng khi hẹp»). The name stays
 * for assistive tech, and the button's title shows it on hover.
 */
export const TOOLBAR_LABEL = "in-data-record-beside:sr-only @max-2xl/toolbar:sr-only";

export function ViewsButton({
  views,
  open,
  changed,
  labels,
}: {
  /** The person's views, or "unreadable" when they could not be read (row 2c says so in the list). */
  views: readonly SavedView[] | "unreadable";
  /** The view the grid opened, if any. */
  open: SavedView | null;
  changed: boolean;
  labels: SavedViewLabels;
}) {
  const [shown, setShown] = useState(false);
  const place = usePlaceChange();
  // In the phone toolbar the opener is one of the toolbar's own buttons (ghost, its size), like «Lọc».
  const inToolbar = useInPhoneToolbar();
  const copy = savedViewCopy(labels);
  const list = views === "unreadable" ? [] : views;
  const names = list.map((v) => v.name);
  const words = viewsButtonLabel(labels.view, open);
  return (
    <PhoneSquare>
      <Popover open={shown} onOpenChange={setShown}>
        <PopoverTrigger
          render={
            <Button
              variant={inToolbar ? "ghost" : "outline"}
              size={inToolbar ? "icon-lg" : "sm"}
              data-slot="views-button"
              // In the phone toolbar the icon alone, named by the views label (row IA-3, G-0812-28): the open view shows lit
              // in the list, not on the button.
              aria-label={inToolbar ? labels.view : undefined}
              // The whole name on hover, and the hint of the icon alone while a record is open beside the grid (Hỏi-7).
              title={open ? `${labels.view}: ${open.name}` : labels.view}
            />
          }
        >
          <LayersIcon aria-hidden="true" />
          {/* Icon only while the record is open beside the grid, as the save-view button does (Hỏi-7 of the BH session). */}
          {inToolbar ? null : <span className={TOOLBAR_LABEL}>{words}</span>}
        </PopoverTrigger>
        <PopoverContent align="end" data-slot="views-list">
          {/* The list's heading: where the keyboard goes once its last view is removed (ledger row focus-after-action). */}
          <div className="px-2">
            <PopoverTitle>{copy.mine}</PopoverTitle>
          </div>
          <nav aria-label={copy.mine}>
            {list.length === 0 ? (
              <p data-slot="views-empty" className="px-2 py-1.5 text-sm text-muted-foreground">
                {views === "unreadable" ? copy.unreadable : copy.empty}
              </p>
            ) : null}
            <ul className="flex flex-col gap-0.5">
              {list.map((v) => {
                const active = open?.id === v.id;
                return (
                  <li
                    key={v.id}
                    data-slot="views-item"
                    className="group/view flex min-w-0 items-center gap-1"
                  >
                    <Link
                      href={savedViewHref(v.id)}
                      aria-current={active ? "true" : undefined}
                      // A name cut on one line shows whole on hover, as in the second column of 2c.
                      title={v.name}
                      className={cn(
                        "flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none",
                        active && "bg-accent font-medium",
                      )}
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
                          return;
                        // Pressing the open view again opens it afresh, unsaved changes dropped (row 2c).
                        if (active) place.reopen();
                        setShown(false);
                      }}
                    >
                      <span className="truncate">{v.name}</span>
                      {active && changed ? (
                        <Badge
                          data-slot="place-changed"
                          variant="warning-light"
                          className="ml-auto shrink-0"
                        >
                          {copy.changed}
                        </Badge>
                      ) : null}
                    </Link>
                    <PermittedAction action="removeView">
                      <SavedViewMenu
                        id={v.id}
                        name={v.name}
                        taken={names.filter((n) => n !== v.name)}
                        labels={labels}
                      />
                    </PermittedAction>
                  </li>
                );
              })}
            </ul>
          </nav>
        </PopoverContent>
      </Popover>
    </PhoneSquare>
  );
}
