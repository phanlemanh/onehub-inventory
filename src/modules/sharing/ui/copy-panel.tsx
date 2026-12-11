"use client";

// The «Gửi cho khách» panel after roadmap row 16a (_acceptance/chep-cho-khach, decision 0078): no link any more. Each
// unit arrives with its public text already built on the server by the redaction rule (src/modules/sharing/public-unit.ts);
// the panel shows exactly that text, copies it, or — on a phone that shares files — opens the share sheet with it and the
// unit's Public photos. The person picks the recipient in the chat app and presses send (SP-3). Nothing is written.
import { CheckIcon, CopyIcon, SendIcon, XIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import type { RecordView } from "@/components/candidate/record-panel";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { SEND_MAX_LISTINGS, SEND_MESSAGE_MAX } from "../send";

import { COPY_COPY, copyAllText, defaultCopyMessage } from "./copy-text";

/** One unit as the panel lists it: what the sender recognises it by, and the public text built on the server. */
export interface CopyUnit {
  id: string;
  /** For the sender only (the unit's code · building); never copied. */
  label: string;
  /** The public part, from the redaction rule; the only thing of the unit that is copied or shared. */
  copyText: string;
}

/** What the device offers; `navigator` fits, tests pass a fake. */
export type CopyDevice = {
  share?: (data: { text?: string; files?: File[] }) => Promise<void>;
  canShare?: (data: { files?: File[] }) => boolean;
  clipboard?: { writeText(text: string): Promise<void> };
};

export interface CopyPanelProps {
  units: readonly CopyUnit[];
  excluded: readonly { code: string; why: string }[];
  unitWord: string;
  onRemove(id: string): void;
  /** The photos that may go with the unit at `position`, already passed through the redaction rule; none on the sample company. */
  loadPhotos?: (unitId: string, position: number) => Promise<File[]>;
  device?: CopyDevice;
  opening?: number;
  /** The scope-gate prototype draws two layouts side by side (Hỏi-4); the chosen one stays. */
  layout?: "a" | "b";
}

const probe = () => new File([new Uint8Array(1)], "probe.jpg", { type: "image/jpeg" });

export function useCopyPanel(props: CopyPanelProps): RecordView {
  const { units, excluded, unitWord: u } = props;
  const layout = props.layout ?? "b";
  const device: CopyDevice | undefined =
    props.device ?? (globalThis.navigator as unknown as CopyDevice | undefined);
  const [message, setMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState<ReadonlySet<string>>(new Set());
  const [manual, setManual] = useState<string | null>(null);
  const [openedAt, setOpenedAt] = useState(props.opening ?? 0);
  if (openedAt !== (props.opening ?? 0)) {
    setOpenedAt(props.opening ?? 0);
    setMessage(null);
    setNotice(null);
    setCopied(new Set());
    setManual(null);
  }

  const canShareFiles = useMemo(() => {
    try {
      return !!device?.share && !!device.canShare?.({ files: [probe()] });
    } catch {
      return false;
    }
  }, [device]);

  // Photos load when the panel opens, so the share sheet opens inside the press, before any await.
  const photos = useRef(new Map<string, File[] | "loi">());
  const [, setLoaded] = useState(0);
  const key = units.map((x) => x.id).join(",");
  useEffect(() => {
    if (!canShareFiles || !props.loadPhotos) return;
    let live = true;
    units.forEach((x, i) => {
      if (photos.current.has(x.id)) return;
      props.loadPhotos!(x.id, i + 1).then(
        (files) => live && (photos.current.set(x.id, files), setLoaded((n) => n + 1)),
        () => live && (photos.current.set(x.id, "loi"), setLoaded((n) => n + 1)),
      );
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload only when the set of units or the share ability changes; loadPhotos is a new function each render
  }, [key, canShareFiles]);

  const over = Math.max(0, units.length - SEND_MAX_LISTINGS);
  const greeting = message ?? defaultCopyMessage(units.length, u);
  const all = copyAllText(
    greeting,
    units.map((x) => x.copyText),
  );

  function copy(text: string, ids: readonly string[]) {
    const clip = device?.clipboard;
    if (!clip) {
      setManual(text);
      setNotice(COPY_COPY.copyBlocked);
      return;
    }
    clip.writeText(text).then(
      () => {
        setManual(null);
        setNotice(COPY_COPY.copied);
        setCopied((s) => new Set([...s, ...ids]));
      },
      () => {
        setManual(text);
        setNotice(COPY_COPY.copyBlocked);
      },
    );
  }

  function share(unit: CopyUnit) {
    const files = photos.current.get(unit.id);
    const withFiles = Array.isArray(files) && files.length > 0;
    // No await before this call: the share sheet needs the person's press.
    void device!.share!({
      text: unit.copyText,
      ...(withFiles ? { files } : {}),
    }).then(
      () => {
        setNotice(files === "loi" ? COPY_COPY.noPhotos : null);
        setCopied((s) => new Set([...s, unit.id]));
      },
      () => setNotice(files === "loi" ? COPY_COPY.noPhotos : null),
    );
  }

  const unitList =
    layout === "b" ? (
      <ItemGroup data-slot="copy-units">
        {units.map((x) => (
          <Item key={x.id} variant="outline" size="sm" data-slot="copy-unit">
            <ItemContent>
              <ItemTitle>{x.label}</ItemTitle>
              {copied.has(x.id) ? (
                <ItemDescription>
                  <span className="flex items-center gap-1" data-slot="copy-unit-done">
                    <CheckIcon aria-hidden className="size-3" />
                    {COPY_COPY.done}
                  </span>
                </ItemDescription>
              ) : null}
              {/* The unit's line above is for the sender; only the box below is copied or shared. */}
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground text-xs">{COPY_COPY.preview}</span>
                <p
                  data-slot="copy-unit-text"
                  className="border-border bg-muted/40 rounded-md border p-2 text-sm whitespace-pre-line"
                >
                  {x.copyText}
                </p>
              </div>
            </ItemContent>
            <ItemActions>
              <div className="flex flex-col items-stretch gap-1 [&>button]:min-h-11 md:[&>button]:min-h-8">
                {canShareFiles ? (
                  <Button size="sm" onClick={() => share(x)}>
                    <SendIcon aria-hidden />
                    {COPY_COPY.share}
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant={canShareFiles ? "outline" : "default"}
                  onClick={() => copy(x.copyText, [x.id])}
                >
                  <CopyIcon aria-hidden />
                  {COPY_COPY.copyOne}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={COPY_COPY.removeLabel(x.label, u)}
                  onClick={() => props.onRemove(x.id)}
                >
                  <XIcon aria-hidden />
                </Button>
              </div>
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    ) : (
      <>
        <ul className="divide-border border-border divide-y rounded-md border">
          {units.map((x) => (
            <li key={x.id} className="flex min-h-11 items-center gap-3 px-3 py-2">
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{x.label}</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={COPY_COPY.removeLabel(x.label, u)}
                onClick={() => props.onRemove(x.id)}
              >
                <XIcon aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">{COPY_COPY.preview}</h3>
          <pre
            data-slot="copy-preview"
            className="border-border bg-muted/40 rounded-md border p-3 font-sans text-sm whitespace-pre-wrap"
          >
            {all}
          </pre>
        </section>
      </>
    );

  const body: ReactNode = (
    <div data-slot="copy-panel" className="flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        <Label htmlFor="copy-message">{COPY_COPY.message}</Label>
        <Textarea
          id="copy-message"
          value={greeting}
          maxLength={SEND_MESSAGE_MAX}
          rows={2}
          onChange={(e) => setMessage(e.target.value)}
        />
      </section>
      <section aria-labelledby="copy-units-heading" className="flex flex-col gap-2">
        <h3 id="copy-units-heading" className="text-sm font-semibold">
          {COPY_COPY.unitsHeading(units.length, u)}
        </h3>
        {over > 0 ? (
          <p className="text-destructive text-xs">{COPY_COPY.limit(SEND_MAX_LISTINGS, over, u)}</p>
        ) : null}
        {unitList}
        {excluded.length > 0 ? (
          <p data-slot="send-excluded" className="text-muted-foreground text-xs">
            {COPY_COPY.excluded(excluded, u)}
          </p>
        ) : null}
      </section>
      {canShareFiles ? null : (
        <p className="text-muted-foreground text-xs" data-slot="copy-photo-hint">
          {COPY_COPY.photoHint}
        </p>
      )}
      {notice ? (
        <p role="status" data-slot="copy-notice" className="text-sm">
          {notice}
        </p>
      ) : null}
      {manual ? (
        <p
          data-slot="copy-manual"
          className="text-muted-foreground text-xs whitespace-pre-line select-all"
        >
          {manual}
        </p>
      ) : null}
    </div>
  );

  const footer: ReactNode =
    layout === "a" && canShareFiles ? (
      <div className="grid w-full grid-cols-2 gap-2 [&>button]:min-h-11">
        <Button
          variant="outline"
          disabled={units.length === 0 || over > 0}
          onClick={() =>
            copy(
              all,
              units.map((x) => x.id),
            )
          }
        >
          {COPY_COPY.copyAll}
        </Button>
        <Button
          disabled={units.length === 0 || over > 0}
          onClick={() =>
            void device!.share!({ text: all }).then(
              () => setCopied(new Set(units.map((x) => x.id))),
              () => undefined,
            )
          }
        >
          {COPY_COPY.share}
        </Button>
      </div>
    ) : (
      <div className="w-full [&>button]:min-h-11 md:[&>button]:min-h-9">
        <Button
          data-slot="copy-all"
          className="w-full"
          disabled={units.length === 0 || over > 0}
          onClick={() =>
            copy(
              all,
              units.map((x) => x.id),
            )
          }
        >
          <CopyIcon aria-hidden />
          {layout === "a" ? COPY_COPY.copyForCustomer : COPY_COPY.copyAll}
        </Button>
      </div>
    );

  return { title: COPY_COPY.panelTitle(units.length, u), mode: "draft", body, footer };
}
