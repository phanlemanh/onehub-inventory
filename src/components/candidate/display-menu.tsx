"use client";

// TRIAL (layout of the inventory, 2026-12-16): what the grid shows, in one menu — grouping first, then the columns. It
// takes the place of the two buttons «Nhóm theo …» and «Cột». The column list follows ReUI's DataGridColumnVisibility.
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

import { GRID_COPY } from "./grid-copy";

export function DisplayMenu<TData extends object>({
  table,
  group,
  resetWidths,
}: {
  table: Table<DataGridFeatures, TData>;
  group?: { label: string; on: boolean; set: (on: boolean) => void };
  /** Given only while a column has a width a person dragged it to. */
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
            title={GRID_COPY.trial.display}
          />
        }
      >
        <SlidersHorizontalIcon aria-hidden="true" />
        <span className="in-data-record-beside:sr-only @max-2xl/toolbar:sr-only">
          {GRID_COPY.trial.display}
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
                  {GRID_COPY.trial.resetWidths}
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
