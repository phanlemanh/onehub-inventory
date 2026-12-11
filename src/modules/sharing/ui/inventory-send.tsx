"use client";

// «Gửi cho khách» on Inventory (roadmap row 16, lối C2): the units ticked on the grid, the selection strip, the phone's
// bar and the send panel in the record panel's draft slot. The page puts the grid inside this; the grid draws the ticks
// through the shared pick (src/components/candidate/row-pick.tsx), so the listings module never reaches into sharing.
// A person whose roles may not send a link gets the grid alone: no tick, no strip (the permission table, createShareLink).
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  RowPickProvider,
  closePickAddress,
  openPickAddress,
  usePickOpen,
  type RowPick,
} from "@/components/candidate/row-pick";
import { notifyResult } from "@/components/templates/notify";
import { PermittedAction, usePermitted } from "@/modules/identity/ui";

import {
  dropFromPick,
  readPick,
  togglePick,
  togglePickVisible,
  type NotSendableWhy,
} from "../pick";
import { SHARE_CODE_PATTERN } from "../send";

import { rememberSampleSend } from "./sample-sends";
import { SEND_COPY } from "./send-copy";
import { useSendPanel, type CreateLinkResult, type SendRefusal, type SendUnit } from "./send-panel";
import { SendStrip } from "./send-strip";

export interface InventorySendProps {
  /** Every unit the grid shows, as the panel lists it, by listing id. */
  units: Readonly<Record<string, SendUnit>>;
  /** The units that may not go in a link: why, and why in the product's words («đang giao dịch»). */
  notSendable: Readonly<Record<string, { why: NotSendableWhy; words: string }>>;
  /** The label of a unit, lower case; the name of the Sent screen and its address. */
  unitWord: string;
  sentWord: string;
  sentHref: string;
  /** Why the server refused a listing, in the product's words. */
  reasons: Readonly<Record<SendRefusal, string>>;
  /** The company's real listings: the link is written through /api/v1. Otherwise the sample company: no request. */
  live: boolean;
  children: ReactNode;
}

/** The grid with «Gửi cho khách» around it, for a person who may send a link; the grid alone for anyone else. */
export function InventorySend(props: InventorySendProps) {
  const permitted = usePermitted();
  if (!permitted("createShareLink")) return <>{props.children}</>;
  return (
    <PermittedAction action="createShareLink">
      <SendSession {...props} />
    </PermittedAction>
  );
}

const CODE_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

/** A made-up link of the sample company: the shape of a real one, marked «MAU», never written anywhere. */
export function sampleLinkUrl(origin: string, random: (n: number) => Uint8Array): string {
  const tail = [...random(19)].map((b) => CODE_LETTERS[b % CODE_LETTERS.length]).join("");
  const code = `MAU${tail}`;
  if (!SHARE_CODE_PATTERN.test(code)) throw new Error("sample link code out of shape");
  return `${origin}/s/${code}`;
}

function SendSession({
  units,
  notSendable,
  unitWord: u,
  sentWord,
  sentHref,
  reasons,
  live,
  children,
}: InventorySendProps) {
  const router = useRouter();
  // The ticked listing ids, in the order they were ticked: the order of the link.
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

  async function createLink(input: {
    listingIds: string[];
    recipientName: string;
  }): Promise<CreateLinkResult> {
    // The sample company has no database: a made-up link, and no request (Review Focus 5).
    if (!live)
      return {
        ok: true,
        url: sampleLinkUrl(window.location.origin, (n) =>
          crypto.getRandomValues(new Uint8Array(n)),
        ),
      };
    const res = await fetch("/api/v1/share-links", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    if (res.status === 201) return { ok: true, url: ((await res.json()) as { url: string }).url };
    if (res.status === 422) {
      const body = (await res.json()) as {
        refused?: { id: string; why: SendRefusal }[];
      };
      if (body.refused && body.refused.length > 0) return { ok: false, refused: body.refused };
    }
    return { ok: false, error: true };
  }

  const view = useSendPanel({
    units: sendUnits,
    excluded,
    unitWord: u,
    sentWord,
    reasons,
    onRemove: (id) => setOrder((o) => dropFromPick(o, [id])),
    createLink,
    onShared: ({ how, recipientName, count }) => {
      // Copied with no share sheet: nothing has gone out yet. The panel stays, saying to paste it into the chat app
      // (ST-send-copied); the ticks stay until the person closes it or sends from the share sheet.
      if (how === "da-chep") return;
      if (!live)
        rememberSampleSend({
          id: crypto.randomUUID(),
          recipientName,
          units: sendUnits.map((x) => `${x.code} · ${x.building}`),
          sentAt: new Date().toISOString(),
        });
      setOrder([]);
      closePickAddress();
      notifyResult({
        message: SEND_COPY.sent(sentWord, count, u, recipientName || undefined),
        next: { label: SEND_COPY.viewSent(sentWord), onClick: () => router.push(sentHref) },
      });
    },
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
    // left it (taken out, or refused by the server): the line saying why is still read, and «Tạo link» is off with no
    // unit (AC-3, S4 round 1 finding t4). Opened by the address alone with nothing ticked, the effect above closes it.
    draft: open && (pick.picked > 0 || opening > 0) ? view : null,
  };
  return (
    <RowPickProvider value={value}>
      {children}
      <SendStrip place="bar" pick={pick} unitWord={u} onSend={startSend} onClear={clear} />
    </RowPickProvider>
  );
}
