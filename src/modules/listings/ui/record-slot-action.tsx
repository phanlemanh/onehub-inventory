"use client";
// How the unit record frame draws a button a slot asks for (VP10 slice 2, design/patterns/ho-so-can.md). A slot only
// describes the action; the frame always draws an outline button at the section head, through the permission table,
// so the record keeps one primary button — the one at its foot (owner, 27/11: «mỗi khung nhìn một nút chính, ngăn là
// khung nhìn riêng»). While the action runs the button is turned off and reads «Đang lưu…» (owner, 27/11, question (e)).
import { useActionPermission } from "@/components/candidate/action-permission";
import { Button } from "@/components/ui/button";

import { RECORD_COPY } from "./record-copy";
import { useRecordStandIns } from "./record-parts/stand-ins";
import type { RecordAction, RecordPartProps } from "./record-parts/types";

/** One section-head button, drawn by the frame from a slot's description; nothing when the slot asks for none. */
export function RecordSlotAction({
  slot,
  use,
  props,
  standIn,
}: {
  /** The slot's `data-slot`, kept on the button for the checks. */
  slot: string;
  /** The slot's hook from record-parts/order.ts. */
  use: (props: RecordPartProps) => RecordAction | null;
  props: RecordPartProps;
  /** Which showcase stand-in may replace the slot's hook (never provided in the product). */
  standIn?: "ready" | "confirm";
}) {
  const standIns = useRecordStandIns();
  const action = ((standIn && standIns[standIn]) || use)(props);
  const permitted = useActionPermission();
  if (!action || !permitted(action.permission, action.mine ?? true)) return null;
  return (
    <Button
      variant="outline"
      size="sm"
      data-slot={slot}
      data-action={action.permission}
      data-action-key={action.key}
      disabled={action.busy}
      aria-busy={action.busy || undefined}
      onClick={action.onSelect}
    >
      {action.icon}
      {action.busy ? RECORD_COPY.saving : action.label}
    </Button>
  );
}

/**
 * The list a slot's button may bring (RecordAction.missing): one quiet sentence under the part's head, each item a link
 * the frame turns into its own jump to that part's line. Nothing when the slot brings none, or may not run its action.
 */
export function RecordSlotMissing({
  slot,
  use,
  props,
  standIn,
  onPick,
}: {
  slot: string;
  use: (props: RecordPartProps) => RecordAction | null;
  props: RecordPartProps;
  standIn?: "ready" | "confirm";
  /** Takes the person to the part named by an item's key. */
  onPick: (key: string) => void;
}) {
  const standIns = useRecordStandIns();
  const action = ((standIn && standIns[standIn]) || use)(props);
  const permitted = useActionPermission();
  const missing = action?.missing;
  if (!action || !missing || missing.items.length === 0) return null;
  if (!permitted(action.permission, action.mine ?? true)) return null;
  return (
    <p
      data-slot={slot}
      // Whose list this is: a list shown under another listing's record is a list of the previous unit (row 15, E10).
      data-listing={props.listing?.id}
      role="status"
      className="flex flex-wrap items-center gap-x-1 text-xs text-muted-foreground"
    >
      <span>{`${missing.lead} `}</span>
      {missing.items.map((item, i) => (
        <span key={item.key} className="inline-flex items-center">
          <Button
            variant="link"
            size="xs"
            data-slot="missing-part"
            data-part={item.key}
            onClick={() => onPick(item.key)}
          >
            {item.label}
          </Button>
          {i < missing.items.length - 1 ? ", " : null}
        </span>
      ))}
    </p>
  );
}
