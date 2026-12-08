"use client";
// Shared pieces of the Zalo inbox prototype: the conversation list, one thread with its composer, and the connect card.
// One Zalo account of the company, shared by its members as in a support team's shared inbox (owner, 2026-12-08).
// Development only; no product file imports this one. Nothing leaves the machine: «Gửi» appends to local state.
// SP-3: every message goes out on one press of «Gửi» (or Enter) by a named person; nothing is sent on a timer or a rule.
// SP-4: an internal note is stored apart from messages and has no path out; «Kèm căn» carries shareable fields only.
import {
  ArrowLeftIcon,
  CheckIcon,
  EyeIcon,
  ImageIcon,
  ImagePlusIcon,
  LinkIcon,
  QrCodeIcon,
  RotateCcwIcon,
  SendHorizontalIcon,
  StickyNoteIcon,
  UserPlusIcon,
} from "lucide-react";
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
import {
  Message,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { ZALO_COPY } from "./copy";
import {
  MEMBERS,
  memberName,
  shareableCard,
  type ChatMessage,
  type Conversation,
  type Member,
  type OwnedUnit,
  type SharedUnitCard,
} from "./sample";

const C = ZALO_COPY;

/** What the viewer may do with conversations, from their role (docs/zalo-inbox/phan-tich.md §Quyền). */
export function rightsOf(viewer: Member) {
  const lead = viewer.role === "TeamLead" || viewer.role === "CompanyAdmin";
  return {
    seesAll: lead,
    assigns: lead,
    connects: viewer.role === "CompanyAdmin",
    replies: (c: Conversation) => lead || c.assigneeId === viewer.id,
  };
}

const titleOf = (c: Conversation) => c.owner ?? c.phone;

function initials(name: string): string {
  return name.replace(/[[\]]/g, "").trim().slice(-1).toUpperCase() || "?";
}

export function PersonAvatar({ name, size }: { name: string; size?: "sm" | "default" | "lg" }) {
  return (
    <Avatar size={size}>
      <AvatarFallback>{initials(name)}</AvatarFallback>
    </Avatar>
  );
}

export type View = "mine" | "unassigned" | "all";

/** The views of the shared inbox the viewer may open (in the product: places of the second column, IA C-2). */
export function viewsFor(viewer: Member): View[] {
  return rightsOf(viewer).seesAll ? ["mine", "unassigned", "all"] : ["mine"];
}

export function inView(c: Conversation, view: View, viewer: Member): boolean {
  if (view === "mine") return c.assigneeId === viewer.id;
  if (view === "unassigned") return c.assigneeId === null;
  return true;
}

export function ViewTabs({
  views,
  value,
  onChange,
}: {
  views: readonly View[];
  value: View;
  onChange: (v: View) => void;
}) {
  if (views.length < 2) return null;
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as View)}>
      <TabsList>
        {views.map((v) => (
          <TabsTrigger key={v} value={v}>
            {C.views[v]}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

/** The conversations of the view, one row each: owner or number, units, last line, assignee, time, unread. */
export function ConversationList({
  conversations,
  activeId,
  onOpen,
}: {
  conversations: readonly Conversation[];
  activeId?: string;
  onOpen: (id: string) => void;
}) {
  if (conversations.length === 0) {
    return <p className="p-4 text-center text-sm text-muted-foreground">{C.emptyView}</p>;
  }
  return (
    <ItemGroup data-slot="zalo-conversations">
      {conversations.map((c) => {
        const last = c.messages.filter((m) => m.kind !== "note").at(-1);
        const line =
          last?.text ?? (last?.unit ? `${C.sendUnit}: ${last.unit.code}` : C.emptyThread);
        const where = c.owner ? c.units.map((u) => u.code).join(" · ") : C.unknown;
        const who = memberName(c.assigneeId) ?? C.unassigned;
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
              <PersonAvatar name={titleOf(c)} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{titleOf(c)}</ItemTitle>
              <ItemDescription>
                {where} — {line}
              </ItemDescription>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                {who}
                {c.state === "done" ? (
                  <Badge variant="success-light" size="sm">
                    {C.stateDone}
                  </Badge>
                ) : null}
              </span>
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

/**
 * Photos the owner sent, with one press to take them into the unit's photos. They land in the private group first
 * (owner, 2026-12-08): nothing reaches the customer page before a person moves them (SP-4).
 */
function OwnerPhotos({
  count,
  units,
  canAct,
}: {
  count: number;
  units: OwnedUnit[];
  canAct: boolean;
}) {
  const [unitCode, setUnitCode] = useState(units[0]?.code ?? "");
  const [added, setAdded] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1">
        {Array.from({ length: count }, (_, i) => (
          <div
            key={i}
            role="img"
            aria-label={C.photo.alt(i + 1)}
            className="flex aspect-square w-20 items-center justify-center rounded-md bg-muted text-muted-foreground"
          >
            <ImageIcon className="size-5" aria-hidden />
          </div>
        ))}
      </div>
      {added ? (
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <CheckIcon className="size-3.5" aria-hidden />
          {C.photo.added(added)}
        </p>
      ) : canAct && units.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {units.length > 1 ? (
            <Select
              value={unitCode}
              onValueChange={(v) => setUnitCode(String(v))}
              items={units.map((u) => ({ value: u.code, label: u.code }))}
            >
              <SelectTrigger size="sm" aria-label={C.photo.unit}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {units.map((u) => (
                  <SelectItem key={u.code} value={u.code}>
                    {u.code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAdded(unitCode)}
            title={C.photo.rule}
          >
            <ImagePlusIcon aria-hidden />
            {C.photo.add}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function Turn({ m, units, canAct }: { m: ChatMessage; units: OwnedUnit[]; canAct: boolean }) {
  const ours = m.kind !== "owner";
  const author = memberName(m.authorId);
  const variant = m.kind === "note" ? "outline" : ours ? "default" : "muted";
  return (
    <Message align={ours ? "end" : "start"} data-kind={m.kind}>
      <MessageContent>
        {m.kind === "note" ? (
          <MessageHeader>
            <span className="flex items-center gap-1.5">
              <StickyNoteIcon className="size-3.5" aria-hidden />
              {C.note} · {author}
            </span>
          </MessageHeader>
        ) : null}
        {m.photos ? (
          <OwnerPhotos count={m.photos} units={units} canAct={canAct} />
        ) : (
          <Bubble variant={variant} align={ours ? "end" : "start"}>
            <BubbleContent>{m.unit ? <UnitCard unit={m.unit} /> : m.text}</BubbleContent>
          </Bubble>
        )}
        <MessageFooter>
          {m.kind === "message" && author ? `${author} · ` : null}
          {m.at}
          {m.kind === "message" && m.status ? ` · ${m.status === "seen" ? C.seen : C.sent}` : null}
        </MessageFooter>
      </MessageContent>
    </Message>
  );
}

/**
 * One conversation of the shared inbox: its header (owner or unknown number, assignee, done), the transcript with
 * messages and internal notes, and the composer with its two modes. `onBack` draws the phone's back arrow; `dense`
 * trims the header for the record panel and the floating panel.
 */
export function ChatThread({
  conversation,
  viewer,
  onBack,
  dense = false,
  headerAction,
}: {
  conversation: Conversation;
  viewer: Member;
  onBack?: () => void;
  dense?: boolean;
  headerAction?: React.ReactNode;
}) {
  const rights = rightsOf(viewer);
  const [messages, setMessages] = useState<ChatMessage[]>(conversation.messages);
  const [assigneeId, setAssigneeId] = useState<string | null>(conversation.assigneeId);
  const [state, setState] = useState(conversation.state);
  const [mode, setMode] = useState<"reply" | "note">("reply");
  const [draft, setDraft] = useState("");
  const [card, setCard] = useState<SharedUnitCard | null>(null);
  const canReply = rights.replies({ ...conversation, assigneeId });
  const canSend = draft.trim().length > 0 || (mode === "reply" && card !== null);
  const viewing =
    conversation.viewingId !== viewer.id ? memberName(conversation.viewingId) : undefined;

  function send() {
    if (!canSend) return;
    const at = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    const next: ChatMessage[] = [];
    const base = { at, authorId: viewer.id };
    if (mode === "note") {
      next.push({ ...base, id: `n${Date.now()}`, kind: "note", text: draft.trim() });
    } else {
      if (card)
        next.push({ ...base, id: `u${Date.now()}`, kind: "message", unit: card, status: "sent" });
      if (draft.trim())
        next.push({
          ...base,
          id: `t${Date.now()}`,
          kind: "message",
          text: draft.trim(),
          status: "sent",
        });
    }
    setMessages((all) => [...all, ...next]);
    setDraft("");
    setCard(null);
  }

  return (
    <div className="flex h-full min-h-0 flex-col" data-slot="zalo-thread">
      <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
        {onBack ? (
          <Button variant="ghost" size="icon-sm" onClick={onBack} aria-label={C.back}>
            <ArrowLeftIcon />
          </Button>
        ) : null}
        <PersonAvatar name={titleOf(conversation)} size={dense ? "sm" : "default"} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-sm font-medium">{titleOf(conversation)}</span>
          {dense ? null : (
            <span className="truncate text-xs text-muted-foreground tabular-nums">
              {conversation.owner
                ? `${conversation.phone} · ${conversation.units.map((u) => u.code).join(" · ")}`
                : C.unknown}
            </span>
          )}
        </div>
        {headerAction}
        <div className="flex w-full items-center gap-2 md:w-auto" data-slot="zalo-thread-actions">
          {rights.assigns ? (
            <Select
              value={assigneeId ?? ""}
              onValueChange={(v) => setAssigneeId(v ? String(v) : null)}
              items={[
                { value: "", label: C.unassigned },
                ...MEMBERS.map((m) => ({ value: m.id, label: m.name })),
              ]}
            >
              <SelectTrigger size="sm" aria-label={C.assignee}>
                <UserPlusIcon aria-hidden />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">{C.unassigned}</SelectItem>
                {MEMBERS.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Badge variant="outline" size="sm">
              {C.assignedTo(memberName(assigneeId) ?? C.unassigned)}
            </Badge>
          )}
          {conversation.owner === null && canReply ? (
            <Button variant="outline" size="sm">
              {C.saveContact}
            </Button>
          ) : null}
          {canReply ? (
            state === "open" ? (
              <Button variant="outline" size="sm" onClick={() => setState("done")}>
                <CheckIcon aria-hidden />
                {C.done}
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setState("open")}>
                <RotateCcwIcon aria-hidden />
                {C.reopen}
              </Button>
            )
          ) : null}
        </div>
      </div>
      <div className="relative min-h-0 flex-1 px-3 md:max-h-96">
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
                        <Turn m={m} units={conversation.units} canAct={canReply} />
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
      <div className="flex flex-col gap-2 border-t p-3">
        {viewing ? (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <EyeIcon className="size-3.5" aria-hidden />
            {C.viewing(viewing)}
          </p>
        ) : null}
        {canReply ? (
          <>
            <Tabs value={mode} onValueChange={(v) => setMode(v as "reply" | "note")}>
              <TabsList variant="line">
                <TabsTrigger value="reply">{C.reply}</TabsTrigger>
                <TabsTrigger value="note">
                  <StickyNoteIcon aria-hidden />
                  {C.note}
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <InputGroup data-mode={mode}>
              {card && mode === "reply" ? (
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
                aria-label={mode === "note" ? C.note : C.composer}
                placeholder={mode === "note" ? C.notePlaceholder : C.composer}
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
                {mode === "reply" && conversation.units[0] ? (
                  <InputGroupButton
                    size="xs"
                    title={C.sendUnitHint}
                    onClick={() => setCard(shareableCard(conversation.units[0]!))}
                  >
                    <LinkIcon aria-hidden />
                    {C.sendUnit}
                  </InputGroupButton>
                ) : null}
                <span aria-hidden className="flex-1" />
                <InputGroupButton
                  size="xs"
                  variant={mode === "note" ? "secondary" : "default"}
                  disabled={!canSend}
                  onClick={send}
                >
                  {mode === "note" ? (
                    <StickyNoteIcon aria-hidden />
                  ) : (
                    <SendHorizontalIcon aria-hidden />
                  )}
                  {mode === "note" ? C.saveNote : C.send}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <p className="text-xs text-muted-foreground">
              {mode === "note" ? C.noteRule : C.sendRule}
            </p>
          </>
        ) : (
          <p className="text-xs text-muted-foreground">{C.readOnly}</p>
        )}
      </div>
    </div>
  );
}

/**
 * Before the company connects its account: the company admin reads what is kept, who sees what and the platform risk,
 * then the code; anyone else reads that the admin has not connected yet.
 */
export function ConnectCard({ viewer, onConnected }: { viewer: Member; onConnected?: () => void }) {
  const [shown, setShown] = useState(false);
  if (!rightsOf(viewer).connects) {
    return (
      <div className="flex flex-col items-center gap-2 p-6 text-center" data-slot="zalo-connect">
        <QrCodeIcon className="size-8 text-muted-foreground" aria-hidden />
        <p className="max-w-sm text-sm text-muted-foreground">{C.connect.waiting}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-4 p-6 text-center" data-slot="zalo-connect">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-base font-semibold tracking-tight">{C.connect.title}</h2>
        <p className="max-w-md text-sm text-muted-foreground">{C.connect.lead}</p>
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
        <ul className="flex max-w-md flex-col gap-2 text-left text-sm">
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
