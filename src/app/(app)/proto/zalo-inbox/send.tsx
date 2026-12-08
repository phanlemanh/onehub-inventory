"use client";
// The «Gửi cho khách» panel of row 16 with a second way to send: through the company's Zalo (owner, 2026-12-08 10:02,
// docs/zalo-inbox/quyet-dinh.md: «Dựng thử cho tôi cùng ngăn»). The panel is drawn over the real inventory; ticking rows
// on the grid is row 16's work (PR #238) and is not in this prototype. SP-3: one press of «Gửi» for one recipient,
// never a group, never a batch. SP-4: what the recipient gets is built from the customer page's redaction rule.
// Development only; nothing leaves the machine.
import {
  CopyIcon,
  ImageIcon,
  LinkIcon,
  SendHorizontalIcon,
  UserPlusIcon,
  XIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Message, MessageContent } from "@/components/ui/message";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { label } from "@/modules/company-config";

import { ZALO_COPY } from "./copy";
import { PICKED_UNITS, RECIPIENTS, type PickedUnit } from "./sample";

const C = ZALO_COPY.sendUnits;
type Via = keyof typeof C.vias;
type Mode = keyof typeof C.modes;
const lower = (s: string) => s.toLocaleLowerCase("vi");
/** Proposed ceiling for a send with photos from one Zalo number; nobody approved this number yet. */
const PHOTO_CAP = 10;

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
    <div className="grid w-48 grid-cols-4 gap-1">
      {Array.from({ length: Math.min(count, 4) }, (_, i) => (
        <div
          key={i}
          role="img"
          aria-label={`${C.photos(count)} · ${i + 1}`}
          className="flex aspect-square items-center justify-center rounded-md bg-muted text-muted-foreground"
        >
          <ImageIcon className="size-4" aria-hidden />
        </div>
      ))}
    </div>
  );
}

function Said({ children }: { children: ReactNode }) {
  return (
    <Message align="start">
      <MessageContent>
        <Bubble variant="muted" align="start">
          <BubbleContent>{children}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  );
}

/** What the recipient sees in Zalo, from the company's account, in the chosen mode. */
function Preview({ mode, text }: { mode: Mode; text: string }) {
  return (
    <div className="flex flex-col gap-2">
      {text.trim() ? <Said>{text}</Said> : null}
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
        <Said>
          <span className="flex flex-col gap-1">
            <span>{C.linkLine}</span>
            <span className="flex items-center gap-1 text-primary">
              <LinkIcon className="size-3.5" aria-hidden />
              onehub.center/s/0000
            </span>
          </span>
        </Said>
      ) : null}
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">{title}</h3>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </section>
  );
}

/**
 * Row 16's «Gửi cho khách» panel over the real inventory, with «Gửi qua»: the device's share sheet as row 16 builds
 * it, or the company's Zalo. The strip at the bottom stands in for row 16's selection strip and reopens the panel.
 */
export function SendDrawer({ startVia, children }: { startVia: Via; children: ReactNode }) {
  const n = PICKED_UNITS.length;
  const router = useRouter();
  const [open, setOpen] = useState(true);
  const [via, setVia] = useState<Via>(startVia);
  const [mode, setMode] = useState<Mode>("both");
  const [toId, setToId] = useState(RECIPIENTS[0]!.id);
  const [name, setName] = useState("");
  const [link, setLink] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const to = RECIPIENTS.find((r) => r.id === toId)!;
  const zalo = via === "zalo";
  const text = draft ?? C.messageDefault(n, zalo && mode !== "link");
  const overCap = zalo && mode !== "link" && n > PHOTO_CAP;
  const blocked = zalo && !to.friend;

  function send() {
    const who = zalo ? to.name : name.trim() || undefined;
    setOpen(false);
    setLink(false);
    setSent(true);
    toast(C.done(n, who), {
      action: { label: C.viewSent, onClick: () => router.push("/sent") },
    });
  }

  return (
    <>
      {children}
      {open ? (
        <aside
          data-slot="zalo-send-panel"
          aria-label={C.panelTitle}
          className="fixed inset-x-0 top-12 bottom-14 z-40 flex flex-col border-s bg-background md:top-14 md:bottom-0 md:left-auto md:w-1/3 md:min-w-96"
        >
          <header className="flex items-center justify-between gap-2 border-b px-4 py-3">
            <h2 className="text-base font-semibold tracking-tight">
              {C.panelTitle}{" "}
              <span className="text-sm font-normal text-muted-foreground">· {C.count(n)}</span>
            </h2>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={C.close}
              onClick={() => setOpen(false)}
            >
              <XIcon />
            </Button>
          </header>
          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4">
            <Section title={C.via} hint={C.viaHint[via]}>
              <Tabs
                value={via}
                onValueChange={(v) => {
                  setVia(v as Via);
                  setLink(false);
                }}
              >
                <TabsList variant="line">
                  {(Object.keys(C.vias) as Via[]).map((v) => (
                    <TabsTrigger key={v} value={v}>
                      {C.vias[v]}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </Section>

            {!zalo && link ? (
              <Section title={C.linkLabel}>
                <InputGroup>
                  <InputGroupAddon>
                    <LinkIcon aria-hidden />
                  </InputGroupAddon>
                  <InputGroupInput
                    readOnly
                    value="inventory.onehub.center/s/0000"
                    aria-label={C.linkLabel}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton size="icon-xs" aria-label={C.linkLabel}>
                      <CopyIcon />
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </Section>
            ) : null}

            <Section title={C.to} hint={zalo ? (to.friend ? C.toZaloHint : undefined) : C.toHint}>
              {zalo ? (
                <>
                  <Select
                    value={toId}
                    onValueChange={(v) => setToId(String(v))}
                    items={RECIPIENTS.map((r) => ({
                      value: r.id,
                      label: `${r.name} · ${r.relation}`,
                    }))}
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
                  {blocked ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm text-muted-foreground">{C.notFriend}</p>
                      <Button variant="outline" size="sm">
                        <UserPlusIcon aria-hidden />
                        {C.befriend}
                      </Button>
                    </div>
                  ) : null}
                </>
              ) : (
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="[Tên] Khách thử"
                  aria-label={C.to}
                />
              )}
            </Section>

            <Section title={C.picked(n)}>
              <ul className="flex flex-col text-sm">
                {PICKED_UNITS.map((u) => (
                  <li
                    key={u.id}
                    className="flex items-center justify-between gap-2 border-b py-2 last:border-b-0"
                  >
                    <span className="tabular-nums">
                      {u.code}{" "}
                      <span className="text-muted-foreground">
                        · {u.building} · {C.bedrooms(u.bedrooms)}
                        {zalo && mode !== "link" ? ` · ${C.photos(u.photos)}` : ""}
                      </span>
                    </span>
                    <span className="tabular-nums">{u.price}</span>
                  </li>
                ))}
              </ul>
            </Section>

            {zalo ? (
              <Section title={C.mode} hint={overCap ? C.photoCap(PHOTO_CAP) : C.modeHint[mode]}>
                <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
                  <TabsList variant="line">
                    {(Object.keys(C.modes) as Mode[]).map((m) => (
                      <TabsTrigger key={m} value={m}>
                        {C.modes[m]}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
              </Section>
            ) : null}

            <section className="flex flex-col gap-2">
              <Label htmlFor="zalo-send-message">{C.message}</Label>
              <Textarea
                id="zalo-send-message"
                value={text}
                onChange={(e) => setDraft(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">{C.messageHint}</p>
            </section>

            {zalo ? (
              <Section title={C.preview} hint={C.redaction}>
                <span className="text-xs text-muted-foreground">
                  {C.from} → {to.name}
                </span>
                <Preview mode={mode} text={text} />
              </Section>
            ) : null}
          </div>
          <footer className="flex flex-col gap-2 border-t px-4 py-3">
            {zalo ? <p className="text-xs text-muted-foreground">{C.rule}</p> : null}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                {C.close}
              </Button>
              {!zalo && !link ? (
                <Button onClick={() => setLink(true)}>
                  <LinkIcon aria-hidden />
                  {C.create}
                </Button>
              ) : (
                <Button onClick={send} disabled={blocked || overCap}>
                  <SendHorizontalIcon aria-hidden />
                  {C.send}
                </Button>
              )}
            </div>
          </footer>
        </aside>
      ) : sent ? null : (
        <div className="fixed inset-x-0 bottom-16 z-40 flex justify-center md:bottom-6">
          <div className="flex items-center gap-3 rounded-full border bg-background py-1 ps-4 pe-1 text-sm">
            <span>{C.strip(n)}</span>
            <Button size="sm" onClick={() => setOpen(true)}>
              {C.stripAction(n)}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
