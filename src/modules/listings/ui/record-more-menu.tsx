"use client";
// The record head's «…» of the unit record template (VP10 slice 2, design/patterns/ho-so-can.md): the actions on the
// whole record that row 12 puts in its slot (record-parts/more.tsx), drawn by the shared «…» of row 9e. Only the
// actions the session may run show; with none, there is no «…» (design/behaviors.md, the «…» rule). It stands before
// «Chép đường dẫn» at the record's head.
import { useActionPermission } from "@/components/candidate/action-permission";
import { RowActions, type RecordAction as MenuAction } from "@/components/candidate/row-actions";

import { RECORD_COPY } from "./record-copy";
import { MoveToOtherUnitDialog } from "./record-parts/draft-move";
import { RECORD_MORE } from "./record-parts/order";
import { useRecordStandIns } from "./record-parts/stand-ins";
import type { RecordAction, RecordPartProps } from "./record-parts/types";

export function RecordMoreMenu({
  props,
  unitWord,
}: {
  props: RecordPartProps;
  /** The label table's word for a unit (label("Unit")). */
  unitWord: string;
}) {
  const permitted = useActionPermission();
  // Each item is judged with its own scope (row 18b: the remove-unit item (RemoveListing) is own only on the unit one keeps); the shared «…» then
  // sees only what the session may run, so it takes them as the viewer's own.
  const actions = (useRecordStandIns().more ?? RECORD_MORE.use)(props).filter((a) =>
    permitted(a.permission, a.mine ?? true),
  );
  if (actions.length === 0) return null;
  return (
    <span data-slot={RECORD_MORE.slot} className="contents">
      <RowActions
        title={props.view.unitNumber}
        name={RECORD_COPY.moreOn(unitWord, props.view.unitNumber)}
        mine
        actions={actions.map((a): MenuAction =>
          "remove" in a && a.remove
            ? { action: a.permission, label: a.label, remove: a.remove }
            : { action: a.permission, label: a.label, onSelect: (a as RecordAction).onSelect },
        )}
      />
      <MoveToOtherUnitDialog />
    </span>
  );
}
