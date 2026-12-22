"use client";

// Row BH-4 (bang-hang-mot-dong-cong-cu), AC-6: what the grid shows, in one menu — grouping first, then the columns. It
// takes the place of the two buttons «Nhóm theo …» and «Cột», on every grid since row BH-7; each tick does what that
// button did, and the menu stays open between ticks.
import type { Table } from "@tanstack/react-table";
import { SlidersHorizontalIcon } from "lucide-react";

import { getColumnHeaderLabel, type DataGridFeatures } from "@/components/reui/data-grid/data-grid";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import { GRID_COPY } from "./grid-copy";

export function DisplayMenu<TData extends object>({
  table,
  group,
  besideViews,
  resetWidths,
}: {
  table: Table<DataGridFeatures, TData>;
  /** The saved views stand in the same group: only then may a narrow toolbar take the button's words (row BH-7). */
  besideViews: boolean;
  group?: { label: string; on: boolean; set: (on: boolean) => void };
  /** Row BH-5: gives every column its automatic width back; given only while some column has a dragged width. */
  resetWidths?: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            data-slot="display-menu"
            title={GRID_COPY.sheet.display}
          />
        }
      >
        <SlidersHorizontalIcon aria-hidden="true" />
        <span
          className={cn("in-data-record-beside:sr-only", besideViews && "@max-2xl/toolbar:sr-only")}
        >
          {GRID_COPY.sheet.display}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        {group || resetWidths ? (
          <>
            <DropdownMenuGroup>
              {group ? (
                <DropdownMenuCheckboxItem
                  checked={group.on}
                  closeOnClick={false}
                  onCheckedChange={(on) => group.set(on === true)}
                >
                  {group.label}
                </DropdownMenuCheckboxItem>
              ) : null}
              {resetWidths ? (
                <DropdownMenuItem onClick={resetWidths}>
                  {GRID_COPY.sheet.resetWidths}
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
          </>
        ) : null}
        <DropdownMenuGroup>
          <DropdownMenuLabel>{GRID_COPY.sheet.columnsMenu}</DropdownMenuLabel>
          {table
            .getAllColumns()
            .filter((column) => column.getCanHide())
            .map((column) => (
              <DropdownMenuCheckboxItem
                key={column.id}
                checked={column.getIsVisible()}
                closeOnClick={false}
                onCheckedChange={(on) => column.toggleVisibility(on === true)}
              >
                {getColumnHeaderLabel(column)}
              </DropdownMenuCheckboxItem>
            ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
