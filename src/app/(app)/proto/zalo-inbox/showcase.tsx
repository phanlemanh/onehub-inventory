"use client";
// The three layouts of the Zalo inbox prototype (docs/zalo-inbox/phan-tich.md §Lối giao diện), each on the real App
// Shell: A, an inbox screen of its own; B, the conversation inside the unit record's owner part; C, a floating inbox
// over any screen. Development only; the production build answers this route «not found».
import { MessageCircleIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { Frame, FramePanel } from "@/components/reui/frame";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RecordStandInProvider, type RecordStandIns } from "@/modules/listings/ui";

import { ZALO_COPY } from "./copy";
import { ChatThread, ConnectCard, ConversationList } from "./parts";
import { CONVERSATIONS } from "./sample";

const C = ZALO_COPY;
export type Layout = "a" | "b" | "c";

/** The prototype's own board: the three layouts and the connect state. Hidden for screenshots with board=hidden. */
export function Board({
  layout,
  connected,
  query,
}: {
  layout: Layout;
  connected: boolean;
  query: string;
}) {
  const href = (next: Record<string, string>) => {
    const q = new URLSearchParams(query);
    for (const [k, v] of Object.entries(next)) q.set(k, v);
    return `?${q}`;
  };
  return (
    <div
      data-slot="proto-board"
      className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-dashed pb-3 text-sm"
    >
      <span className="font-medium">{C.board.heading}</span>
      {(Object.keys(C.board.options) as Layout[]).map((key) => (
        <Link
          key={key}
          href={href({ loi: key })}
          aria-current={key === layout ? "page" : undefined}
          className="text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground"
        >
          {C.board.options[key]}
        </Link>
      ))}
      <Link
        href={href({ noi: connected ? "chua" : "roi" })}
        className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
      >
        {connected ? C.board.notConnected : C.board.connected}
      </Link>
      <span className="text-xs text-muted-foreground">{C.board.note}</span>
    </div>
  );
}

/** Layout A: an inbox screen of its own — list, thread, and the owner's units beside it on a wide screen. */
export function InboxScreen({ connected: initial }: { connected: boolean }) {
  const [connected, setConnected] = useState(initial);
  const [activeId, setActiveId] = useState<string | undefined>(CONVERSATIONS[0]?.id);
  const [phoneThread, setPhoneThread] = useState(false);
  const active = CONVERSATIONS.find((c) => c.id === activeId);
  if (!connected) {
    return (
      <Frame>
        <FramePanel>
          <ConnectCard onConnected={() => setConnected(true)} />
        </FramePanel>
      </Frame>
    );
  }
  return (
    <Frame dense className="min-h-96 flex-1" data-slot="zalo-inbox-a">
      <FramePanel className="flex h-full min-h-0 p-0">
        <aside
          data-phone-thread={phoneThread || undefined}
          className="flex w-full min-w-0 flex-col gap-2 border-e p-2 data-[phone-thread]:hidden md:w-80 md:shrink-0 md:data-[phone-thread]:flex"
        >
          <Input placeholder={C.search} aria-label={C.search} />
          <ConversationList
            conversations={CONVERSATIONS}
            activeId={activeId}
            onOpen={(id) => {
              setActiveId(id);
              setPhoneThread(true);
            }}
          />
        </aside>
        {active ? (
          <section
            data-phone-thread={phoneThread || undefined}
            className="hidden min-w-0 flex-1 bg-background data-[phone-thread]:fixed data-[phone-thread]:inset-x-0 data-[phone-thread]:top-12 data-[phone-thread]:bottom-14 data-[phone-thread]:z-30 data-[phone-thread]:flex md:flex md:data-[phone-thread]:static"
          >
            <div className="min-w-0 flex-1">
              <ChatThread
                key={active.id}
                conversation={active}
                onBack={phoneThread ? () => setPhoneThread(false) : undefined}
              />
            </div>
            <aside className="hidden w-64 shrink-0 flex-col gap-3 border-s p-3 xl:flex">
              <h3 className="text-xs font-medium text-muted-foreground">{C.unitsOfOwner}</h3>
              {active.units.map((u) => (
                <Link
                  key={u.code}
                  href={`/proto/zalo-inbox?loi=b&noi=roi`}
                  className="flex items-center justify-between gap-2 text-sm transition-colors hover:text-primary"
                >
                  <span className="font-medium tabular-nums">{u.code}</span>
                  <Badge variant="outline" size="sm">
                    {u.status}
                  </Badge>
                </Link>
              ))}
              <p className="mt-auto text-xs text-muted-foreground">{C.keptByCompany}</p>
            </aside>
          </section>
        ) : null}
      </FramePanel>
    </Frame>
  );
}

/** Layout B: the unit record of the real inventory, its owner part carrying the conversation with that owner. */
export function RecordChat({ connected, children }: { connected: boolean; children: ReactNode }) {
  const owner = CONVERSATIONS[0]!;
  const value: RecordStandIns = {
    parts: {
      "record-owner": () => (
        <section
          data-slot="record-owner"
          aria-label={C.record.chat}
          className="flex flex-col gap-3 border-t pt-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-medium">{C.record.chat}</h3>
            <Link
              href="/proto/zalo-inbox?loi=a&noi=roi"
              className="text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {C.record.openFull}
            </Link>
          </div>
          <Frame dense className="h-96">
            <FramePanel className="h-full p-0">
              {connected ? <ChatThread conversation={owner} dense /> : <ConnectCard />}
            </FramePanel>
          </Frame>
          <p className="text-xs text-muted-foreground">{C.keptByCompany}</p>
        </section>
      ),
    },
  };
  return <RecordStandInProvider value={value}>{children}</RecordStandInProvider>;
}

/** Layout C: a floating inbox over any screen, opened from a button at the bottom corner. */
export function FloatingInbox({
  connected: initial,
  startOpen,
  children,
}: {
  connected: boolean;
  startOpen: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(startOpen);
  const [connected, setConnected] = useState(initial);
  const [activeId, setActiveId] = useState<string | undefined>(
    startOpen ? CONVERSATIONS[0]?.id : undefined,
  );
  const active = CONVERSATIONS.find((c) => c.id === activeId);
  const unread = CONVERSATIONS.reduce((n, c) => n + c.unread, 0);
  return (
    <>
      {children}
      {open ? (
        <div
          data-slot="zalo-floating"
          className="fixed inset-x-2 top-16 bottom-20 z-40 md:inset-x-auto md:top-24 md:right-6 md:bottom-6 md:w-96"
        >
          <Frame dense className="h-full bg-background">
            <FramePanel className="flex h-full min-h-0 flex-col p-0">
              {!connected ? (
                <>
                  <div className="flex justify-end p-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setOpen(false)}
                      aria-label={C.close}
                    >
                      <XIcon />
                    </Button>
                  </div>
                  <ConnectCard onConnected={() => setConnected(true)} />
                </>
              ) : active ? (
                <ChatThread
                  key={active.id}
                  conversation={active}
                  dense
                  onBack={() => setActiveId(undefined)}
                  headerAction={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setOpen(false)}
                      aria-label={C.close}
                    >
                      <XIcon />
                    </Button>
                  }
                />
              ) : (
                <div className="flex min-h-0 flex-col gap-2 p-2">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <span className="text-sm font-medium">{C.inbox}</span>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setOpen(false)}
                      aria-label={C.close}
                    >
                      <XIcon />
                    </Button>
                  </div>
                  <Input placeholder={C.search} aria-label={C.search} />
                  <ConversationList conversations={CONVERSATIONS} onOpen={setActiveId} />
                </div>
              )}
            </FramePanel>
          </Frame>
        </div>
      ) : (
        <div className="fixed right-4 bottom-20 z-40 md:right-6 md:bottom-6">
          <Button size="lg" onClick={() => setOpen(true)} aria-label={C.open}>
            <MessageCircleIcon aria-hidden />
            {C.inbox}
            {unread > 0 ? (
              <Badge variant="secondary" size="sm" radius="full">
                {unread}
              </Badge>
            ) : null}
          </Button>
        </div>
      )}
    </>
  );
}
