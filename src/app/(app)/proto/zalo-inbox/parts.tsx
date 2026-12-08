"use client";
// Shared pieces of the Zalo inbox prototype: the conversation list, one thread with its composer, and the connect card.
// Development only; no product file imports this one. Nothing leaves the machine: «Gửi» appends to local state.
// SP-3: every message goes out on one press of «Gửi» (or Enter) by the person; nothing is sent on a timer or a rule.
import { ArrowLeftIcon, LinkIcon, QrCodeIcon, SendHorizontalIcon } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/reui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Message, MessageContent, MessageFooter, MessageGroup } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";

import { ZALO_COPY } from "./copy";
import { shareableCard, type ChatMessage, type Conversation, type SharedUnitCard } from "./sample";

const C = ZALO_COPY;

function initials(name: string): string {
  return name.replace(/[[\]]/g, "").trim().slice(-1).toUpperCase();
}

export function OwnerAvatar({ name, size }: { name: string; size?: "sm" | "default" | "lg" }) {
  return (
    <Avatar size={size}>
      <AvatarFallback>{initials(name)}</AvatarFallback>
    </Avatar>
  );
}

/** The conversations of the person, one row each: owner, last line, time, unread count. */
export function ConversationList({
  conversations,
  activeId,
  onOpen,
}: {
  conversations: readonly Conversation[];
  activeId?: string;
  onOpen: (id: string) => void;
}) {
  return (
    <ItemGroup data-slot="zalo-conversations">
      {conversations.map((c) => {
        const last = c.messages.at(-1);
        const line =
          last?.text ?? (last?.unit ? `${C.sendUnit}: ${last.unit.code}` : C.emptyThread);
        return (
          <Item
            key={c.id}
            size="sm"
            variant={c.id === activeId ? "muted" : "default"}
            render={
              <a
                href={`#${c.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onOpen(c.id);
                }}
              />
            }
            aria-current={c.id === activeId ? "true" : undefined}
          >
            <ItemMedia>
              <OwnerAvatar name={c.owner} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{c.owner}</ItemTitle>
              <ItemDescription>
                {c.units.map((u) => u.code).join(" · ")} — {line}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <span className="flex flex-col items-end gap-1 text-xs text-muted-foreground tabular-nums">
                {c.lastAt}
                {c.unread > 0 ? (
                  <Badge
                    variant="primary-light"
                    radius="full"
                    aria-label={`${c.unread} ${C.unread}`}
                  >
                    {c.unread}
                  </Badge>
                ) : null}
              </span>
            </ItemActions>
          </Item>
        );
      })}
    </ItemGroup>
  );
}

function UnitCard({ unit }: { unit: SharedUnitCard }) {
  return (
    <span className="flex flex-col gap-0.5" data-slot="zalo-unit-card">
      <span className="flex items-center gap-1.5 font-medium">
        <LinkIcon className="size-3.5" aria-hidden />
        {unit.code}
      </span>
      <span className="text-xs opacity-80">
        {unit.area} · {unit.price}
      </span>
    </span>
  );
}

function Turn({ m }: { m: ChatMessage }) {
  const mine = m.from === "me";
  return (
    <Message align={mine ? "end" : "start"}>
      <MessageContent>
        <Bubble variant={mine ? "default" : "muted"} align={mine ? "end" : "start"}>
          <BubbleContent>{m.unit ? <UnitCard unit={m.unit} /> : m.text}</BubbleContent>
        </Bubble>
        <MessageFooter>
          {m.at}
          {mine && m.status ? ` · ${m.status === "seen" ? C.seen : C.sent}` : null}
        </MessageFooter>
      </MessageContent>
    </Message>
  );
}

/**
 * One conversation: its header (owner, number, units), the transcript and the composer. `onBack` draws the phone's
 * back arrow; `dense` trims the header for the record panel and the floating panel.
 */
export function ChatThread({
  conversation,
  onBack,
  dense = false,
  headerAction,
}: {
  conversation: Conversation;
  onBack?: () => void;
  dense?: boolean;
  headerAction?: React.ReactNode;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(conversation.messages);
  const [draft, setDraft] = useState("");
  const [card, setCard] = useState<SharedUnitCard | null>(null);
  const canSend = draft.trim().length > 0 || card !== null;

  function send() {
    if (!canSend) return;
    const at = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    const next: ChatMessage[] = [];
    if (card) next.push({ id: `u${Date.now()}`, from: "me", at, unit: card, status: "sent" });
    if (draft.trim())
      next.push({ id: `t${Date.now()}`, from: "me", at, text: draft.trim(), status: "sent" });
    setMessages((all) => [...all, ...next]);
    setDraft("");
    setCard(null);
  }

  return (
    <div className="flex h-full min-h-0 flex-col" data-slot="zalo-thread">
      <div className="flex items-center gap-2 border-b px-3 py-2">
        {onBack ? (
          <Button variant="ghost" size="icon-sm" onClick={onBack} aria-label={C.back}>
            <ArrowLeftIcon />
          </Button>
        ) : null}
        <OwnerAvatar name={conversation.owner} size={dense ? "sm" : "default"} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-sm font-medium">{conversation.owner}</span>
          {dense ? null : (
            <span className="truncate text-xs text-muted-foreground tabular-nums">
              {conversation.phone} · {conversation.units.map((u) => u.code).join(" · ")}
            </span>
          )}
        </div>
        <Badge variant="info-light" size="sm">
          {C.zalo}
        </Badge>
        {headerAction}
      </div>
      <div className="relative min-h-0 flex-1 px-3">
        <MessageScrollerProvider>
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent>
                {messages.length === 0 ? (
                  <p className="m-auto max-w-64 text-center text-sm text-muted-foreground">
                    {C.emptyThread}
                  </p>
                ) : (
                  messages.map((m) => (
                    <MessageScrollerItem key={m.id}>
                      <MessageGroup>
                        <Turn m={m} />
                      </MessageGroup>
                    </MessageScrollerItem>
                  ))
                )}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
      </div>
      <div className="flex flex-col gap-1.5 border-t p-3">
        <InputGroup>
          {card ? (
            <InputGroupAddon align="block-start">
              <Badge variant="outline" size="sm">
                {C.sendUnit}: {card.code} · {card.area} · {card.price}
              </Badge>
              <InputGroupButton size="xs" onClick={() => setCard(null)}>
                {C.close}
              </InputGroupButton>
            </InputGroupAddon>
          ) : null}
          <InputGroupTextarea
            aria-label={C.composer}
            placeholder={C.composer}
            value={draft}
            rows={dense ? 1 : 2}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <InputGroupAddon align="block-end">
            <InputGroupButton
              size="xs"
              title={C.sendUnitHint}
              onClick={() => conversation.units[0] && setCard(shareableCard(conversation.units[0]))}
            >
              <LinkIcon aria-hidden />
              {C.sendUnit}
            </InputGroupButton>
            <span aria-hidden className="flex-1" />
            <InputGroupButton size="xs" variant="default" disabled={!canSend} onClick={send}>
              <SendHorizontalIcon aria-hidden />
              {C.send}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <p className="text-xs text-muted-foreground">{C.sendRule}</p>
      </div>
    </div>
  );
}

/** Before the person connects: what is kept, what happens when they leave, the platform risk, then the code. */
export function ConnectCard({ onConnected }: { onConnected?: () => void }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-col items-center gap-4 p-6 text-center" data-slot="zalo-connect">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-base font-semibold tracking-tight">{C.connect.title}</h2>
        <p className="text-sm text-muted-foreground">{C.connect.lead}</p>
      </div>
      {shown ? (
        <div className="flex flex-col items-center gap-3">
          <div className="flex size-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-muted-foreground">
            <QrCodeIcon className="size-20" aria-hidden />
            <span className="text-xs">{C.connect.qrNote}</span>
          </div>
          <Button variant="outline" onClick={onConnected}>
            {C.connect.scanned}
          </Button>
        </div>
      ) : (
        <ul className="flex max-w-sm flex-col gap-2 text-left text-sm">
          {C.connect.points.map((p) => (
            <li key={p} className="flex gap-2">
              <span aria-hidden className="text-muted-foreground">
                •
              </span>
              {p}
            </li>
          ))}
        </ul>
      )}
      {shown ? null : <Button onClick={() => setShown(true)}>{C.connect.action}</Button>}
      <p className="text-xs text-muted-foreground">{C.connect.fallback}</p>
    </div>
  );
}
