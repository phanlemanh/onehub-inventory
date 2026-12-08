"use client";
// «Gửi căn qua Zalo» of the prototype (docs/zalo-inbox/co-hoi.md §5): units picked on the inventory go to one person as
// photos and text, with or without the live link, from the company's Zalo. SP-3: one press of «Gửi» for one recipient,
// never a group, never a batch. SP-4: the text is built from the customer page's redaction rule, not hidden in the UI.
// Development only; nothing leaves the machine.
import { CheckIcon, ImageIcon, LinkIcon, SendHorizontalIcon, UserPlusIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Frame, FramePanel } from "@/components/reui/frame";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { Message, MessageContent, MessageFooter } from "@/components/ui/message";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { label } from "@/modules/company-config";

import { ZALO_COPY } from "./copy";
import { PICKED_UNITS, RECIPIENTS, type PickedUnit } from "./sample";

const C = ZALO_COPY.sendUnits;
type Mode = keyof typeof C.modes;
const lower = (s: string) => s.toLocaleLowerCase("vi");

/** The text of one unit as the recipient reads it: the customer page's fields only. */
function unitText(u: PickedUnit): string {
  return [
    `${label("Building")} ${u.building} · ${lower(label("UnitFloorLocation"))} ${u.floorBand}`,
    `${u.area} · ${u.bedrooms} ${lower(label("BedroomsTotal"))} · ${lower(label("DirectionFaces"))} ${u.facing}`,
    `${label("ListPrice")} ${u.price}`,
  ].join("\n");
}

function Photos({ count }: { count: number }) {
  return (
    <div className="grid w-56 grid-cols-4 gap-1">
      {Array.from({ length: Math.min(count, 4) }, (_, i) => (
        <div
          key={i}
          role="img"
          aria-label={`${C.photos(count)} · ${i + 1}`}
          className="flex aspect-square items-center justify-center rounded-md bg-muted text-muted-foreground"
        >
          <ImageIcon className="size-5" aria-hidden />
        </div>
      ))}
    </div>
  );
}

/** What the recipient sees in Zalo, from the company's account, in the chosen mode. */
function Preview({ mode, sent }: { mode: Mode; sent: boolean }) {
  const status = sent ? ` · ${ZALO_COPY.sent}` : "";
  return (
    <div className="flex flex-col gap-3">
      {mode !== "link"
        ? PICKED_UNITS.map((u) => (
            <Message key={u.id} align="start">
              <MessageContent>
                <Photos count={u.photos} />
                <Bubble variant="muted" align="start">
                  <BubbleContent>
                    <span className="whitespace-pre-line">{unitText(u)}</span>
                  </BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
          ))
        : null}
      {mode !== "content" ? (
        <Message align="start">
          <MessageContent>
            <Bubble variant="muted" align="start">
              <BubbleContent>
                <span className="flex flex-col gap-1">
                  <span>{C.linkLine}</span>
                  <span className="flex items-center gap-1 text-primary">
                    <LinkIcon className="size-3.5" aria-hidden />
                    onehub.center/l/0000
                  </span>
                </span>
              </BubbleContent>
            </Bubble>
            <MessageFooter>
              {ZALO_COPY.now}
              {status}
            </MessageFooter>
          </MessageContent>
        </Message>
      ) : null}
    </div>
  );
}

export function SendPanel() {
  const [mode, setMode] = useState<Mode>("both");
  const [toId, setToId] = useState(RECIPIENTS[0]!.id);
  const [sent, setSent] = useState(false);
  const to = RECIPIENTS.find((r) => r.id === toId)!;
  const n = PICKED_UNITS.length;
  return (
    <Frame data-slot="zalo-send">
      <FramePanel className="flex flex-col gap-6 md:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">{C.to}</span>
            <Select
              value={toId}
              onValueChange={(v) => {
                setToId(String(v));
                setSent(false);
              }}
              items={RECIPIENTS.map((r) => ({ value: r.id, label: `${r.name} · ${r.relation}` }))}
            >
              <SelectTrigger aria-label={C.to}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RECIPIENTS.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name} · {r.relation}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <h2 className="text-sm font-medium">{C.picked(n)}</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {PICKED_UNITS.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-2 border-b pb-2">
                <span className="tabular-nums">
                  {label("Building")} {u.building} · {u.area} · {u.price}
                </span>
                <span className="text-xs text-muted-foreground">{C.photos(u.photos)}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">{C.mode}</span>
            <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
              <TabsList variant="line">
                {(Object.keys(C.modes) as Mode[]).map((m) => (
                  <TabsTrigger key={m} value={m}>
                    {C.modes[m]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <p className="text-xs text-muted-foreground">{C.modeHint[mode]}</p>
          </div>
          <p className="text-xs text-muted-foreground">{C.redaction}</p>
          {sent ? (
            <div className="flex flex-wrap items-center gap-2">
              <p className="flex items-center gap-1 text-sm">
                <CheckIcon className="size-4" aria-hidden />
                {C.done(to.name, n)}
              </p>
              <Button
                variant="outline"
                size="sm"
                render={<Link href="/sent" />}
                nativeButton={false}
              >
                {C.viewSent}
              </Button>
            </div>
          ) : to.friend ? (
            <div className="flex flex-col gap-2">
              <div>
                <Button onClick={() => setSent(true)}>
                  <SendHorizontalIcon aria-hidden />
                  {C.action(n)}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">{C.rule}</p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm text-muted-foreground">{C.notFriend}</p>
              <Button variant="outline" size="sm">
                <UserPlusIcon aria-hidden />
                {C.befriend}
              </Button>
            </div>
          )}
        </div>
        <section
          aria-label={C.preview}
          className="flex w-full shrink-0 flex-col gap-3 border-t pt-4 md:w-80 md:border-t-0 md:border-s md:ps-6 md:pt-0"
        >
          <h2 className="text-sm font-medium">{C.preview}</h2>
          <span className="text-xs text-muted-foreground">
            {C.from} → {to.name}
          </span>
          <div className="flex flex-col gap-3 md:max-h-96 md:overflow-y-auto">
            <Preview mode={mode} sent={sent} />
          </div>
        </section>
      </FramePanel>
    </Frame>
  );
}
