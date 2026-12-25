"use client";

import { EllipsisIcon } from "lucide-react";
import { useRef, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useActionPermission, type PermissionAction } from "./action-permission";
import { rememberFocus, restoreFocus } from "./focus-after-remove";
import { GRID_COPY } from "./grid-copy";
import { TouchTarget } from "./touch-target";
import { useChange, type Change } from "./use-change";

/** A removing action: always confirmed first, never undone from a toast (design/behaviors.md, «Bộ nút theo quyền»). */
export type RemoveChange = Omit<Extract<Change, { reversible: false }>, "reversible">;

/** One thing a person can do to a record, named by its row in the permission table (ontology/actions.yaml). */
export type RecordAction = {
  action: PermissionAction;
  /**
   * The item's own key when several things of one menu fall under one row of the permission table (row NQ-C: rename,
   * reset and remove a fee are all setFeeSchedule); absent, the action names it.
   */
  id?: string;
  /** Verb plus noun from the labels, e.g. label("RemoveListing"). */
  label: string;
} & (
  | {
      onSelect: () => void;
      remove?: never;
      /**
       * Row 18b: a removing action that asks in a dialog of its own (a day to fill, a sentence the shared confirmation
       * cannot hold) — it sits last in red with the removing ones, and choosing it only calls `onSelect`.
       */
      danger?: true;
    }
  | { remove: RemoveChange; onSelect?: never; danger?: never }
);

/**
 * The actions the session may run on this record, in the menu's order: ordinary ones first, removing ones last.
 * `mine` says the record is the viewer's own (own scope); an action without permission is dropped, never disabled.
 */
export function useRecordActions(
  actions: readonly RecordAction[],
  mine: boolean,
): { plain: RecordAction[]; removing: RecordAction[] } {
  const permitted = useActionPermission();
  const allowed = actions.filter((a) => permitted(a.action, mine));
  return {
    plain: allowed.filter((a) => a.remove === undefined && !a.danger),
    removing: allowed.filter((a) => a.remove !== undefined || a.danger === true),
  };
}

/**
 * The «…» of one record (row 9e, R1): ordinary actions first, removing ones last, apart behind a line and in red;
 * a removing action opens the short confirmation (X1) through the store's `useChange`. Nothing permitted, no «…».
 * Pass `run` when the screen keeps one confirmation for many rows; otherwise this menu keeps its own.
 */
export function RowActions({
  actions,
  mine,
  title,
  run,
  inGrid = false,
  direct = false,
  touch = false,
  name,
  focusCell,
}: {
  actions: readonly RecordAction[];
  mine: boolean;
  /** The record's name, so each «…» has its own accessible name. */
  title: string;
  /**
   * The «…»'s whole accessible name, when the screen words it by the «…» rule («Việc với <tên bản ghi>», owner
   * 27/11); absent, the grid's wording with `title`.
   */
  name?: string;
  run?: (change: Change) => Promise<boolean>;
  /** In the shared grid the table is the one keyboard stop: the «…» opens by a click, or Enter on its cell. */
  inGrid?: boolean;
  /**
   * The place has one or two ordinary actions in all and none that removes: they show as buttons, no «…» (luật «…» 2 of
   * design/behaviors.md, row DT-11). In the grid, Enter on the cell presses the first one.
   */
  direct?: boolean;
  /** Below 768 px the «…» stands in a 44 px touch target (row NQ-C); for a list that does not size it itself. */
  touch?: boolean;
  /** The grid's way to select a cell, so focus after a remove lands on the next row's cell the grid way. */
  focusCell?: (rowId: string, columnId: string) => void;
}) {
  const own = useChange();
  const trigger = useRef<HTMLButtonElement>(null);
  const { plain, removing } = useRecordActions(actions, mine);
  if (plain.length === 0 && removing.length === 0) return null;
  if (direct)
    return (
      <span className="flex gap-1">
        {plain.map((a, i) => (
          <Button
            key={a.id ?? a.action}
            variant="outline"
            size="sm"
            data-slot={i === 0 ? "row-actions" : undefined}
            data-action={a.action}
            data-cell-interactive={inGrid ? "" : undefined}
            tabIndex={inGrid ? -1 : undefined}
            aria-label={`${a.label} ${title}`}
            onClick={a.onSelect}
          >
            {a.label}
          </Button>
        ))}
      </span>
    );
  const start = run ?? own.run;
  const pick = (a: RecordAction) => {
    if (!a.remove) {
      a.onSelect?.();
      return;
    }
    // Focus after a remove (ledger row focus-after-action): the next row, same column, once the list read again; a
    // cancelled or refused remove puts focus back on this «…».
    const memo = rememberFocus(trigger.current);
    // The confirm keeps the default look (G-0712-43, row 13a): turning `danger` on is the owner's call.
    void start({ ...a.remove, reversible: false }).then(
      (removed) => {
        if (removed && memo) void restoreFocus(memo, focusCell ? { focusCell } : {});
        else requestAnimationFrame(() => trigger.current?.focus());
      },
      (error: unknown) => {
        requestAnimationFrame(() => trigger.current?.focus());
        throw error;
      },
    );
  };
  const item = (a: RecordAction, danger: boolean) => (
    <DropdownMenuItem
      key={a.id ?? a.action}
      variant={danger ? "destructive" : "default"}
      data-action={a.action}
      onClick={() => pick(a)}
    >
      {a.label}
    </DropdownMenuItem>
  );
  const more = (
    <DropdownMenuTrigger
      render={
        <Button
          ref={trigger}
          variant="ghost"
          size="icon-sm"
          data-slot="row-actions"
          data-cell-interactive={inGrid ? "" : undefined}
          tabIndex={inGrid ? -1 : undefined}
          aria-label={name ?? GRID_COPY.rowActions.more(title)}
          title={name ?? GRID_COPY.rowActions.more(title)}
        />
      }
    >
      <EllipsisIcon aria-hidden="true" />
    </DropdownMenuTrigger>
  );
  return (
    <>
      <DropdownMenu>
        {touch ? <TouchTarget phoneOnly>{more}</TouchTarget> : more}
        <DropdownMenuContent align="end">
          {plain.length > 0 ? (
            <DropdownMenuGroup>{plain.map((a) => item(a, false))}</DropdownMenuGroup>
          ) : null}
          {plain.length > 0 && removing.length > 0 ? <DropdownMenuSeparator /> : null}
          {removing.length > 0 ? (
            <DropdownMenuGroup>{removing.map((a) => item(a, true))}</DropdownMenuGroup>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      {run ? null : own.dialog}
    </>
  );
}

/**
 * The actions at the head of an open record (row 9e): one main button (usually the edit button) when permitted, then the «…»
 * of the rest. Goes in the record panel's header, beside «Trước», «Sau» and «Đóng».
 */
export function RecordActions({
  main,
  actions,
  mine,
  title,
}: {
  main?: { action: PermissionAction; label: string; icon?: ReactNode; onSelect: () => void };
  actions: readonly RecordAction[];
  mine: boolean;
  title: string;
}) {
  const permitted = useActionPermission();
  const showMain = main !== undefined && permitted(main.action, mine);
  return (
    <div data-slot="record-actions" className="flex items-center gap-1">
      {showMain ? (
        <Button size="sm" data-action={main.action} onClick={main.onSelect}>
          {main.icon}
          {main.label}
        </Button>
      ) : null}
      <RowActions actions={actions} mine={mine} title={title} />
    </div>
  );
}
