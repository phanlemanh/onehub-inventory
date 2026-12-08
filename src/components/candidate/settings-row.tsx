"use client";

import { Children, createContext, useContext, type ReactNode } from "react";

import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";

/** Rows inside a SettingsGroup leave the frame to the group, so they take Item's plain variant, not a restyle. */
const InGroup = createContext(false);

/**
 * One row of a settings page (row IA-2, the «trang cài đặt» family): what the row is about on the left — its title and
 * an optional sentence under it — and its value or control at the row's end, the shape of the ReUI block settings-3.
 * Alone it is one framed row; inside a SettingsGroup the rows share one frame, a line between them. A row with no
 * control only shows, and its value is plain text that wraps instead of being cut.
 */
export function SettingsRow({
  title,
  description,
  children,
  row,
}: {
  title: ReactNode;
  description?: ReactNode;
  /** The value or the control at the row's end. */
  children?: ReactNode;
  /** A name for the row, for tests and the screen register (`data-row`). */
  row?: string;
}) {
  const inGroup = useContext(InGroup);
  return (
    <Item variant={inGroup ? "default" : "outline"} data-slot="settings-row" data-row={row}>
      {/* A floor for the words: on a narrow phone the value or control goes under them instead of cutting them. */}
      <div className="flex min-w-60 flex-1">
        <ItemContent>
          <ItemTitle>{title}</ItemTitle>
          {description ? <ItemDescription>{description}</ItemDescription> : null}
        </ItemContent>
      </div>
      {children !== undefined && children !== null ? (
        <ItemActions data-part="control">{children}</ItemActions>
      ) : null}
    </Item>
  );
}

/**
 * Several settings rows in one frame, a line between each (settings-3); `label` names the group for a screen reader. The
 * frame and the lines are this wrapper's own, so the rows keep Item as shipped (design/patterns/danh-sach-khung.md,
 * «Ví dụ sai»).
 */
export function SettingsGroup({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="settings-group"
      className="flex flex-col divide-y divide-border rounded-lg border border-border"
    >
      <InGroup.Provider value={true}>
        {Children.toArray(children).map((child, i) => (
          <div key={i} data-part="settings-group-row">
            {child}
          </div>
        ))}
      </InGroup.Provider>
    </div>
  );
}

/** A value shown at a row's end: plain text, chosen and copied like any text, wrapping when long. */
export function SettingsValue({ children }: { children: ReactNode }) {
  return (
    <span className="text-sm wrap-anywhere" data-slot="settings-value">
      {children}
    </span>
  );
}
