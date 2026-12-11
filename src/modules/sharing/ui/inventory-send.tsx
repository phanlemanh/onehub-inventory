"use client";

// «Gửi cho khách» on Inventory (roadmap row 16, lối C2; row 16a: copy and share, no link): the units ticked on the grid,
// the selection strip, the phone's bar and the copy panel in the record panel's draft slot. The page puts the grid inside this; the grid draws the ticks
// through the shared pick (src/components/candidate/row-pick.tsx), so the listings module never reaches into sharing.
// A person whose roles may not send to a customer gets the grid alone: no tick, no strip (the permission table, createShareLink).
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  RowPickProvider,
  closePickAddress,
  openPickAddress,
  usePickOpen,
  type RowPick,
} from "@/components/candidate/row-pick";
import { PermittedAction, usePermitted } from "@/modules/identity/ui";

import {
  dropFromPick,
  readPick,
  togglePick,
  togglePickVisible,
  type NotSendableWhy,
} from "../pick";
import { sharePhotoFiles, type SharedPhoto } from "../public-unit";

import { useCopyPanel } from "./copy-panel";
import { SEND_COPY } from "./send-copy";
import { SendStrip } from "./send-strip";

/** One unit the grid shows, as the panel lists it: its code and building for the sender, and its public text. */
export interface SendUnit {
  id: string;
  code: string;
  building: string;
  /** The public part, built on the server by the redaction rule; absent for a unit that may not go. */
  copyText?: string;
}

export interface InventorySendProps {
  /** Every unit the grid shows, by listing id. */
  units: Readonly<Record<string, SendUnit>>;
  /** The units that may not go to a customer: why, and why in the product's words («đang giao dịch»). */
  notSendable: Readonly<Record<string, { why: NotSendableWhy; words: string }>>;
  /** The label of a unit, lower case. */
  unitWord: string;
  /** The company's real listings: their photos come through /api/v1. Otherwise the sample company. */
  live: boolean;
  children: ReactNode;
}

/** The grid with «Gửi cho khách» around it, for a person who may send to a customer; the grid alone for anyone else. */
export function InventorySend(props: InventorySendProps) {
  const permitted = usePermitted();
  if (!permitted("createShareLink")) return <>{props.children}</>;
  return (
    <PermittedAction action="createShareLink">
      <SendSession {...props} />
    </PermittedAction>
  );
}

function SendSession({ units, notSendable, unitWord: u, live, children }: InventorySendProps) {
  // The ticked listing ids, in the order they were ticked: the order of the copy.
  const [order, setOrder] = useState<string[]>([]);
  // Each press on «Gửi cho khách» opens the panel afresh (Review Focus 4).
  const [opening, setOpening] = useState(0);
  const open = usePickOpen();
  const pick = useMemo(
    () =>
      readPick(order, (id) =>
        notSendable[id] ? notSendable[id].why : units[id] ? null : undefined,
      ),
    [order, units, notSendable],
  );
  const ticked = useMemo(
    () => new Set(pick.sendable.concat(pick.excluded.map((e) => e.id))),
    [pick],
  );
  const sendUnits = useMemo(() => pick.sendable.map((id) => units[id]!), [pick, units]);
  const excluded = useMemo(
    () =>
      pick.excluded.map((e) => ({
        code: units[e.id]?.code ?? e.id,
        why: notSendable[e.id]?.words ?? "",
      })),
    [pick, units, notSendable],
  );

  // The photos that may go with a unit: chosen on the server by the public photo rule (AC-3). The sample company has
  // no photo door yet: its units go with text only (row 16a Task 3 adds it).
  async function loadPhotos(id: string, position: number): Promise<File[]> {
    if (!live) return [];
    const res = await fetch(`/api/v1/listings/${id}/photos?for=share`);
    if (!res.ok) throw new Error("photos");
    const { photos } = (await res.json()) as { photos: SharedPhoto[] };
    return Promise.all(
      sharePhotoFiles(photos, position).map(async (f) => {
        const blob = await (await fetch(f.href)).blob();
        return new File([blob], f.fileName, { type: blob.type || "image/jpeg" });
      }),
    );
  }

  const view = useCopyPanel({
    units: sendUnits.map((x) => ({
      id: x.id,
      code: x.code,
      label: [x.code, x.building].filter(Boolean).join(" · "),
      copyText: x.copyText ?? "",
    })),
    excluded,
    unitWord: u,
    onRemove: (id) => setOrder((o) => dropFromPick(o, [id])),
    loadPhotos,
    opening,
  });

  // The address opens the panel with nothing ticked (a reload, a link kept from before): close it, there is nothing to
  // send. A panel already open stays when its last unit is taken out, so the line saying why is still read.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current && pick.picked === 0) closePickAddress();
    wasOpen.current = open;
  }, [open, pick.picked]);

  function startSend() {
    setOpening((n) => n + 1);
    openPickAddress();
  }
  function clear() {
    setOrder([]);
    if (open) closePickAddress();
  }

  const value: RowPick = {
    ticked: (id) => ticked.has(id),
    toggle: (id) => setOrder((o) => togglePick(o, id)),
    toggleShown: (ids) => setOrder((o) => togglePickVisible(o, ids)),
    count: pick.picked,
    label: (code) => SEND_COPY.pickLabel(code, u),
    labelAll: SEND_COPY.pickAllLabel(u),
    strip: <SendStrip pick={pick} unitWord={u} onSend={startSend} onClear={clear} />,
    // Opened from the strip in this visit, the panel stays while the address holds it, also once its last unit has
    // left it: the line saying why is still read, and «Chép tất cả» is off with no unit (AC-3). Opened by the address
    // alone with nothing ticked, the effect above closes it.
    draft: open && (pick.picked > 0 || opening > 0) ? view : null,
  };
  return (
    <RowPickProvider value={value}>
      {children}
      <SendStrip place="bar" pick={pick} unitWord={u} onSend={startSend} onClear={clear} />
    </RowPickProvider>
  );
}
