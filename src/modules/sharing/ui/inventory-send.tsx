"use client";

// «Gửi cho khách» on Inventory (roadmap row 16, lối C2; row 16a: copy and share, no link): the units ticked on the grid,
// the selection strip, the phone's bar and the copy panel in the record panel's draft slot. The page puts the grid inside this; the grid draws the ticks
// through the shared pick (src/components/candidate/row-pick.tsx), so the listings module never reaches into sharing.
// A person whose roles may not send to a customer gets the grid alone: no tick, no strip (the permission table, createShareLink).
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { leaveOpenRecord } from "@/components/candidate/data-region";
import {
  RowPickProvider,
  closePickAddress,
  openPickAddress,
  usePickOpen,
  type RowPick,
} from "@/components/candidate/row-pick";
import { PermittedAction, usePermitted } from "@/modules/identity/ui";
import { sharePhotos } from "@/modules/listings/ui";

import {
  dropFromPick,
  readPick,
  togglePick,
  togglePickVisible,
  type NotSendableWhy,
} from "../pick";
import { sharePhotoFiles, type PublicUnitField } from "../public-unit";

import { useCopyPanel } from "./copy-panel";
import { SEND_COPY } from "./send-copy";
import type { SendLane } from "./send-lane";
import { SendStrip } from "./send-strip";

/** One unit the grid shows, as the panel lists it: its code and building for the sender, and its public text. */
export interface SendUnit {
  id: string;
  code: string;
  building: string;
  /** The public part, built on the server by the redaction rule; absent for a unit that may not go. */
  copyText?: string;
  /** The fields the rule left out of that text, by name alone. */
  heldBack?: readonly PublicUnitField[];
}

type UnitText = { copyText: string; heldBack: readonly PublicUnitField[] | undefined };

/** Taken once for each one given, and not at all when the person has ticked units of their own by then. */
export type StartWith = { listingIds: readonly string[]; onStart: () => void };

export interface InventorySendProps {
  /** Every unit the grid shows, by listing id. */
  units: Readonly<Record<string, SendUnit>>;
  /** The units that may not go to a customer: why, and why in the product's words («đang giao dịch»). */
  notSendable: Readonly<Record<string, { why: NotSendableWhy; words: string }>>;
  /** The label of a unit, lower case. */
  unitWord: string;
  /** The company's real listings: their photos come through /api/v1. Otherwise the sample company's drawn photos. */
  live: boolean;
  /** Another way to send the ticked units, drawn by the module that owns it (row ZL-8). */
  lane?: SendLane | null;
  /** Units to tick and open the panel on by itself (row ZL-8: a message composed again). */
  startWith?: StartWith | null;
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

function SendSession({
  units,
  notSendable,
  unitWord: u,
  live,
  lane,
  startWith,
  children,
}: InventorySendProps) {
  // The ticked listing ids, in the order they were ticked: the order of the copy.
  const [order, setOrder] = useState<string[]>([]);
  // Each press on «Gửi cho khách» opens the panel afresh (Review Focus 4).
  const [opening, setOpening] = useState(0);
  // The text of a unit the server answered a press with, until the page itself reads another one (row ZL-8).
  const [newer, setNewer] = useState<ReadonlyMap<string, { was: string; now: UnitText }>>(
    new Map(),
  );
  const textOf = ({ id, copyText = "", heldBack }: SendUnit): UnitText => {
    const text = newer.get(id);
    return text?.was === copyText ? text.now : { copyText, heldBack };
  };
  const open = usePickOpen();
  // The browser's way forward brings the panel back without a press: another time all the same.
  const [seen, setSeen] = useState({ open, times: 0 });
  if (seen.open !== open) setSeen({ open, times: seen.times + (open ? 1 : 0) });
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

  // The photos that may go with a unit: chosen by the listings module's public photo rule, on the server for a real
  // company and over the drawn photos for the sample one (AC-3, AC-11); at most ten, named by place.
  async function loadPhotos(id: string, position: number): Promise<File[]> {
    const photos = await sharePhotos(id, live);
    return Promise.all(
      sharePhotoFiles(photos, position).map(async (f) => {
        // An error answer (the photo turned Private or was removed, the session ended) is a photo not loaded, never a
        // file: the panel then says so and the text goes alone.
        const res = await fetch(f.href);
        if (!res.ok) throw new Error(`photo ${f.fileName} answered ${res.status}`);
        const blob = await res.blob();
        return new File([blob], f.fileName, { type: blob.type || "image/jpeg" });
      }),
    );
  }

  const view = useCopyPanel({
    units: sendUnits.map((x) => ({
      id: x.id,
      code: x.code,
      label: [x.code, x.building].filter(Boolean).join(" · "),
      ...textOf(x),
    })),
    excluded,
    unitWord: u,
    onRemove: (id) => setOrder((o) => dropFromPick(o, [id])),
    loadPhotos,
    opening,
    shows: seen.times,
    lane,
    onReplaceText: (id, copyText, heldBack) =>
      setNewer((m) =>
        new Map(m).set(id, { was: units[id]?.copyText ?? "", now: { copyText, heldBack } }),
      ),
  });

  // The address opens the panel with nothing ticked (a reload, a link kept from before): close it, there is nothing to
  // send. A panel already open stays when its last unit is taken out, so the line saying why is still read.
  const wasOpen = useRef(false);
  // Opened by `startWith` with no unit left of its list: what became of them is read there.
  const startedEmpty = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current && pick.picked === 0 && !startedEmpty.current) closePickAddress();
    if (open) startedEmpty.current = false;
    wasOpen.current = open;
  }, [open, pick.picked]);

  const own = useRef(false);
  useEffect(() => void (own.current = order.length > 0));
  useEffect(() => {
    if (!startWith || own.current) return;
    leaveOpenRecord(() => {
      startWith.onStart();
      startedEmpty.current = true;
      setOrder([...startWith.listingIds]);
      setOpening((n) => n + 1);
      openPickAddress();
    });
  }, [startWith]);

  // Both take an edited message with them, so the record panel asks before either runs (row NQ-B). The units ticked are
  // let go only after the answer: staying leaves the panel as it was.
  function startSend() {
    leaveOpenRecord(() => {
      setOpening((n) => n + 1);
      openPickAddress();
    });
  }
  function clear() {
    if (!open) return setOrder([]);
    leaveOpenRecord(() => {
      setOrder([]);
      closePickAddress();
    });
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
