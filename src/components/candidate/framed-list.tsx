"use client";

import type { ReactNode } from "react";

import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/components/reui/frame";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Item } from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * The framed list of the «danh sách khung» family (design/patterns/danh-sach-khung.md, row 9c), laid out after the
 * ReUI block solution-users-8: a frame with a name, a count line and an optional button at its head; one row per item
 * with a main part, a secondary part, tags and the place to change it at the end of the row; an optional footer with a
 * note and a save button. Every row keeps one column spine; the columns follow the width of the frame itself, not the
 * window: the secondary part shows from 56rem, the row keeps one line from 42rem, below that the main part takes its
 * own line.
 */
export interface FramedListRow {
  id: string;
  /** Who or what the row is: usually `ListFace`. */
  main: ReactNode;
  /** A fixed column of plain text beside the main part; hidden when the frame is narrow. */
  secondary?: ReactNode;
  /** Short tags (badges) after the secondary part. */
  tags?: ReactNode;
  /** The place to change the item at the end of the row: a button, a switch or a number field. */
  control?: ReactNode;
  /** Data attributes for the row, e.g. `{ "data-member": email }`. */
  data?: Readonly<Record<`data-${string}`, string>>;
  /** A line under the row, e.g. why its value cannot be saved (row 19); read out when it appears. */
  note?: ReactNode;
  /** The note's id, for the field it speaks of to point at with `aria-describedby` (row VP13). */
  noteId?: string;
}

const COL = {
  main: "min-w-0 basis-full @2xl:basis-0 @2xl:flex-1",
  secondary: "hidden w-56 shrink-0 text-xs text-muted-foreground @4xl:flex",
  tags: "me-auto flex min-w-0 shrink-0 flex-wrap gap-1 @2xl:me-0 @2xl:w-72",
  control: "flex shrink-0 justify-end @2xl:w-24",
  // Row 19: a control column as wide as what it holds (a number field, a switch and a «…»), for lists that ask it.
  controlFit: "flex shrink-0 items-center justify-end gap-3",
  // Row 18c (the «…» rule, owner's option B): when the frame is narrow the control stays on the main part's line and
  // the tags take the next one, so a row's «…» sits at the same place on every row; its touch target is 44px there.
  mainBeside: "min-w-0 flex-1 @2xl:basis-0",
  tagsBeside: "order-last basis-full @2xl:order-none @2xl:basis-auto",
  controlBeside: "[&_[data-slot=row-actions]]:size-11 @2xl:[&_[data-slot=row-actions]]:size-7",
};

/** The initials of a name: first letters of its first and last words; a bracketed placeholder such as «[Tên]» is skipped. */
export function initialsOf(name: string): string {
  const words = name.split(/\s+/).filter((w) => w && !w.startsWith("["));
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words.at(-1)?.[0] ?? "") : "";
  return (first + last).toLocaleUpperCase("vi");
}

/** The main part of a row for a person or a named thing: initials, the name, a smaller line under it. */
export function ListFace({
  name,
  sub,
  avatar = true,
}: {
  name: string;
  sub?: string;
  /** Without the initials, for a thing that is not a person (row 19: a fee item). */
  avatar?: boolean;
}) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      {avatar ? (
        <Avatar>
          <AvatarFallback>{initialsOf(name)}</AvatarFallback>
        </Avatar>
      ) : null}
      <span className="flex min-w-0 flex-col gap-1">
        <span className="truncate text-sm font-medium" title={name}>
          {name}
        </span>
        {sub ? (
          <span className="truncate text-xs text-muted-foreground" title={sub}>
            {sub}
          </span>
        ) : null}
      </span>
    </span>
  );
}

/** What an empty frame says (design/states.md «Trống»): what is empty, then why and what to do next. */
export interface FramedListEmpty {
  title: string;
  /** The reason and, at most, one link inside the words (an empty state offers no button unless it fills the list). */
  why: ReactNode;
}

/** One grey row of the waiting frame: the main part's two lines and the end column, where the real row puts them. */
function WaitingRow({ controlWidth }: { controlWidth: "fixed" | "fit" }) {
  return (
    <div role="listitem" className="px-1" data-part="waiting">
      <Item size="sm">
        <div className="flex w-full flex-wrap items-center gap-3 @2xl:flex-nowrap @2xl:gap-4">
          <span data-part="main" className={`${COL.main} flex flex-col gap-1.5`}>
            <span className="grid h-4 w-40">
              <Skeleton />
            </span>
            <span className="grid h-3 w-28">
              <Skeleton />
            </span>
          </span>
          <span
            data-part="control"
            className={controlWidth === "fit" ? COL.controlFit : COL.control}
          >
            <span className="grid h-7 w-24">
              <Skeleton />
            </span>
          </span>
        </div>
      </Item>
    </div>
  );
}

export function FramedList({
  title,
  count,
  headAction,
  rows,
  footer,
  slot,
  controlWidth = "fixed",
  controlBesideName = false,
  waiting,
  empty,
}: {
  /** The frame's name and the list's accessible name. */
  title: string;
  /** The line under the name, e.g. «9 người trong sàn». */
  count?: string;
  /** A button at the head of the frame (the screen's main action stays in the page header). */
  headAction?: ReactNode;
  rows: readonly FramedListRow[];
  /** The frame's footer: a note on the left, a save button on the right. */
  footer?: { note?: ReactNode; action?: ReactNode };
  /** data-slot of the frame, for tests and the proof screenshots. */
  slot?: string;
  /** The end column's width: the same 6rem on every row (default), or as wide as each row's control (row 19). */
  controlWidth?: "fixed" | "fit";
  /**
   * Row 18c: when the frame is narrow, keep the control on the main part's line and put the tags on the next line,
   * for a list whose control is the row's «…». Off by default: the other lists of the family wrap as before.
   */
  controlBesideName?: boolean;
  /**
   * While the rows are on their way (design/states.md «Chờ tải», row 14): this many grey rows in place of `rows`, in the
   * same frame, so nothing moves when the list arrives. The caller shows the frame only after a second.
   */
  waiting?: number;
  /** What the frame says when `rows` is empty (row 14); without it an empty list draws an empty panel, as before. */
  empty?: FramedListEmpty;
}) {
  const isWaiting = waiting !== undefined && waiting > 0;
  const isEmpty = !isWaiting && rows.length === 0 && empty !== undefined;
  return (
    <Frame spacing="default" data-slot={slot ?? "framed-list"}>
      <FrameHeader className="flex-row flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-px">
          <FrameTitle>{title}</FrameTitle>
          {count ? <FrameDescription>{count}</FrameDescription> : null}
        </div>
        {headAction ? <div className="flex flex-wrap items-center gap-3">{headAction}</div> : null}
      </FrameHeader>
      <FramePanel className="@container p-0">
        {/* One line between rows, as the block draws it; Item keeps its own spacing. */}
        {isEmpty ? (
          <Empty data-slot="framed-list-empty">
            <EmptyHeader>
              <EmptyTitle>{empty.title}</EmptyTitle>
              <EmptyDescription>{empty.why}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : null}
        <div
          role="list"
          aria-label={title}
          aria-busy={isWaiting ? true : undefined}
          hidden={isEmpty}
          className="flex flex-col divide-y"
        >
          {isWaiting
            ? Array.from({ length: waiting }, (_, i) => (
                <WaitingRow key={`waiting-${i}`} controlWidth={controlWidth} />
              ))
            : null}
          {(isWaiting ? [] : rows).map((r) => (
            <div key={r.id} role="listitem" className="px-1" {...r.data}>
              <Item size="sm">
                <div className="flex w-full flex-wrap items-center gap-3 @2xl:flex-nowrap @2xl:gap-4">
                  <span data-part="main" className={controlBesideName ? COL.mainBeside : COL.main}>
                    {r.main}
                  </span>
                  {r.secondary !== undefined ? (
                    <span data-part="secondary" className={COL.secondary}>
                      {r.secondary}
                    </span>
                  ) : null}
                  {r.tags !== undefined ? (
                    <span
                      data-part="tags"
                      className={controlBesideName ? `${COL.tags} ${COL.tagsBeside}` : COL.tags}
                    >
                      {r.tags}
                    </span>
                  ) : null}
                  {r.control !== undefined ? (
                    <span
                      data-part="control"
                      className={`${controlWidth === "fit" ? COL.controlFit : COL.control}${
                        controlBesideName ? ` ${COL.controlBeside}` : ""
                      }`}
                    >
                      {r.control}
                    </span>
                  ) : null}
                </div>
                {r.note !== undefined ? (
                  <div
                    id={r.noteId}
                    data-part="note"
                    role="status"
                    className="w-full text-sm text-destructive"
                  >
                    {r.note}
                  </div>
                ) : null}
              </Item>
            </div>
          ))}
        </div>
      </FramePanel>
      {footer ? (
        <FrameFooter className="flex-row flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 text-sm text-muted-foreground max-md:basis-full">
            {footer.note}
          </div>
          {/* At the end of the frame, on the right, at every width: when the note leaves no room the action wraps to its
              own line and still sits at the right (ledger row commit-place-by-container, row VP13). */}
          {footer.action ? (
            <div data-slot="framed-list-action" className="ms-auto flex items-center gap-3">
              {footer.action}
            </div>
          ) : null}
        </FrameFooter>
      ) : null}
    </Frame>
  );
}
