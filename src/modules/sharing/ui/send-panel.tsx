"use client";

// The «Gửi cho khách» panel (roadmap row 16, lối C2, design doc §4c): the body and foot of the record panel that opens
// from the selection strip of Inventory. Who gets it, the units to send, the message; «Tạo link» writes the send once,
// then «Gửi» opens the device's share sheet inside the press, before any await (src/lib/share) — the person picks the
// recipient and presses send (SP-3). The steps are src/modules/sharing/ui/send-flow.ts; this file draws them.
import { CopyIcon, LinkIcon, XIcon } from "lucide-react";
import { useMemo, useReducer, useRef, useState, type ReactNode } from "react";

import type { RecordView } from "@/components/candidate/record-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  openShare,
  sharedText,
  type ShareDevice,
  type ShareMessage,
  type ShareOutcome,
} from "@/lib/share";

import {
  RECIPIENT_NAME_MAX,
  SEND_MAX_LISTINGS,
  SEND_MESSAGE_MAX,
  defaultSendMessage,
} from "../send";

import { SEND_COPY } from "./send-copy";
import { SEND_FLOW_START, linkFor, nextStep, pickKey, sendFlow } from "./send-flow";

/** One unit as the panel lists it: its code and what the sender checks before sending. */
export interface SendUnit {
  id: string;
  code: string;
  building: string;
  bedrooms: string;
  price: string;
}

/** Why the server refused a listing. */
export type SendRefusal = "listing_not_found" | "listing_not_active" | "listing_not_ready";

/** What the server answered for one «Tạo link»: the link, the listings it refused and why, or nothing. */
export type CreateLinkResult =
  | { ok: true; url: string }
  | { ok: false; refused: readonly { id: string; why: SendRefusal }[] }
  | { ok: false; error: true };

export interface SendPanelProps {
  /** The ticked units that may be sent, in the order they were ticked. */
  units: readonly SendUnit[];
  /** Ticked units that may not be sent, named with why (the selection strip counts them). */
  excluded: readonly { code: string; why: string }[];
  /** The label of a unit, lower case, and the name of the Sent screen (concept words come from label()). */
  unitWord: string;
  sentWord: string;
  /** Why a refused listing cannot go, in the product's words, by the server's reason. */
  reasons: Readonly<Record<SendRefusal, string>>;
  /** Takes a unit out of the send (and unticks it on Inventory). */
  onRemove(id: string): void;
  /** Writes the send on the server; the page passes the real door or, on the sample company, a stand-in. */
  createLink(input: { listingIds: string[]; recipientName: string }): Promise<CreateLinkResult>;
  /** The message left through the share sheet or the clipboard: the page closes the panel and says so. */
  onShared(sent: { how: "chia-se" | "da-chep"; recipientName: string; count: number }): void;
  /** The device's share sheet and clipboard; tests pass a fake. */
  device?: ShareDevice;
  /** The share step itself; tests pass a broken one to show the measure turns red. */
  share?: (message: ShareMessage, device: ShareDevice) => Promise<ShareOutcome>;
  /** Counts the times the panel was opened: a new count starts it afresh — no link, no name, the default message. */
  opening?: number;
}

/** The panel as the record frame shows it: title, body and the one button at its foot. */
export function useSendPanel(props: SendPanelProps): RecordView {
  const { units, excluded, unitWord: u, sentWord, reasons } = props;
  const [flow, dispatch] = useReducer(sendFlow, SEND_FLOW_START);
  const [recipientName, setRecipientName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [refusedLine, setRefusedLine] = useState<string | null>(null);
  // One «Tạo link» at a time, even on a double press inside one frame (Review Focus 2).
  const writing = useRef(false);
  // Opened again after a link was made: start at «Tạo link» with nothing typed (Review Focus 4).
  const [openedAt, setOpenedAt] = useState(props.opening ?? 0);
  if (openedAt !== (props.opening ?? 0)) {
    setOpenedAt(props.opening ?? 0);
    dispatch({ type: "reset" });
    setRecipientName("");
    setMessage(null);
    setNotice(null);
    setRefusedLine(null);
  }

  const ids = useMemo(() => units.map((x) => x.id), [units]);
  const key = pickKey(ids);
  const link = linkFor(flow, key);
  const step = nextStep(flow, key);
  const over = Math.max(0, units.length - SEND_MAX_LISTINGS);
  const name = recipientName.trim();
  const text = message ?? defaultSendMessage(units.length, u, name || undefined);

  async function create() {
    if (writing.current || units.length === 0 || over > 0) return;
    writing.current = true;
    dispatch({ type: "create-start" });
    setNotice(null);
    setRefusedLine(null);
    try {
      const result = await props.createLink({ listingIds: ids, recipientName: name });
      if (result.ok) {
        dispatch({ type: "create-ok", url: result.url, key });
        return;
      }
      dispatch({ type: "create-failed" });
      if ("refused" in result) {
        const codeOf = new Map(units.map((x) => [x.id, x.code]));
        const items = result.refused.map((r) => ({
          code: codeOf.get(r.id) ?? r.id,
          why: reasons[r.why],
        }));
        setRefusedLine(
          items.length === 1
            ? SEND_COPY.excludedOne(items[0]!.code, items[0]!.why)
            : SEND_COPY.excludedMany(items, u),
        );
        for (const r of result.refused) props.onRemove(r.id);
        return;
      }
      setNotice(SEND_COPY.createError);
    } catch {
      dispatch({ type: "create-failed" });
      setNotice(SEND_COPY.createError);
    } finally {
      writing.current = false;
    }
  }

  function send() {
    if (!link) return;
    // No await before this call: the share sheet needs the person's press (src/lib/share).
    void (props.share ?? openShare)({ text, url: link }, props.device ?? globalThis.navigator).then(
      (how) => {
        dispatch({ type: "shared", outcome: how });
        setNotice(
          how === "da-chep" ? SEND_COPY.copied : how === "loi" ? SEND_COPY.shareFailed : null,
        );
        if (how === "chia-se" || how === "da-chep")
          props.onShared({ how, recipientName: name, count: units.length });
      },
    );
  }

  function copyLink() {
    if (!link) return;
    const device: ShareDevice | undefined = props.device ?? globalThis.navigator;
    void device?.clipboard?.writeText(link);
  }

  const body: ReactNode = (
    <div data-slot="send-panel" className="flex flex-col gap-6">
      {link ? (
        <section className="flex flex-col gap-2">
          <Label htmlFor="send-link">{SEND_COPY.linkLabel}</Label>
          {/* The look of ReUI c-input-group-40 from the store's InputGroup: link icon, the link, copy. */}
          <InputGroup>
            <InputGroupAddon>
              <LinkIcon aria-hidden />
            </InputGroupAddon>
            <InputGroupInput id="send-link" data-slot="send-link" readOnly value={link} />
            <InputGroupAddon align="inline-end">
              <InputGroupButton aria-label={SEND_COPY.copyLink} onClick={copyLink}>
                <CopyIcon aria-hidden />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <p className="text-muted-foreground text-xs">{SEND_COPY.linkHint}</p>
        </section>
      ) : null}

      <section className="flex flex-col gap-2">
        <Label htmlFor="send-recipient">{SEND_COPY.recipient}</Label>
        <Input
          id="send-recipient"
          value={recipientName}
          maxLength={RECIPIENT_NAME_MAX}
          onChange={(e) => setRecipientName(e.target.value)}
          disabled={flow.busy}
        />
        <p className="text-muted-foreground text-xs">{SEND_COPY.recipientHint(sentWord)}</p>
      </section>

      <section aria-labelledby="send-units" className="flex flex-col gap-2">
        <h3 id="send-units" className="text-sm font-semibold">
          {SEND_COPY.unitsHeading(units.length, u)}
        </h3>
        {over > 0 ? (
          <p data-slot="send-limit" className="text-destructive text-xs">
            {SEND_COPY.limit(SEND_MAX_LISTINGS, over, u)}
          </p>
        ) : null}
        <ul className="divide-border border-border divide-y rounded-md border">
          {units.map((x) => (
            <li
              key={x.id}
              data-slot="send-unit"
              className="flex min-h-11 items-center gap-3 px-3 py-2"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">
                  {x.code} · {x.building}
                </span>
                <span className="text-muted-foreground truncate text-xs">{x.bedrooms}</span>
              </span>
              <span className="text-sm font-semibold tabular-nums">{x.price}</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={SEND_COPY.removeLabel(x.code, u)}
                onClick={() => props.onRemove(x.id)}
                disabled={flow.busy}
              >
                <XIcon aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
        {excluded.length > 0 ? (
          <p data-slot="send-excluded" className="text-muted-foreground text-xs">
            {excluded.length === 1
              ? SEND_COPY.excludedOne(excluded[0]!.code, excluded[0]!.why)
              : SEND_COPY.excludedMany(excluded, u)}
          </p>
        ) : null}
        {refusedLine ? (
          <p role="status" data-slot="send-refused" className="text-sm">
            {refusedLine}
          </p>
        ) : null}
      </section>

      <section className="flex flex-col gap-2">
        <Label htmlFor="send-message">{SEND_COPY.message}</Label>
        <Textarea
          id="send-message"
          value={text}
          maxLength={SEND_MESSAGE_MAX}
          rows={3}
          onChange={(e) => setMessage(e.target.value)}
          disabled={flow.busy}
        />
        <p className="text-muted-foreground text-xs">{SEND_COPY.messageHint}</p>
      </section>

      {notice ? (
        <p role="status" data-slot="send-notice" className="text-sm">
          {notice}
        </p>
      ) : null}
      {flow.outcome === "loi" && link ? (
        <p data-slot="send-manual" className="text-muted-foreground text-xs break-all select-all">
          {sharedText({ text, url: link })}
        </p>
      ) : null}
    </div>
  );

  const footer: ReactNode =
    step === "create" ? (
      <Button
        data-slot="send-create"
        className="w-full"
        disabled={units.length === 0 || over > 0 || flow.busy}
        onClick={() => void create()}
      >
        {flow.busy ? SEND_COPY.creating : SEND_COPY.create}
      </Button>
    ) : (
      <Button data-slot="send-share" className="w-full" onClick={send}>
        {step === "resend" ? SEND_COPY.resend : SEND_COPY.send}
      </Button>
    );

  return { title: SEND_COPY.panelTitle(units.length, u), mode: "draft", body, footer };
}
