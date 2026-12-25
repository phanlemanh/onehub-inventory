"use client";

// The inbox of the brokerage's own chat account (row ZL-2): the list, one conversation, and the units of its owner. The
// address holds the contact, so the way back and a pasted link work; everything else is asked from the doors.
import { MessagesSquareIcon, UnplugIcon } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { cn } from "cn";

import { PaneSheet } from "@/components/candidate/pane-sheet";
import { PaneState, PaneWaiting } from "@/components/candidate/pane-state";
import { TouchTarget } from "@/components/candidate/touch-target";
import { FillFrame } from "@/components/templates/fill-frame";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { PageHeader } from "@/components/templates/page-header";
import { PageState } from "@/components/templates/page-state";
import {
  clearScreenBanner,
  getScreenBanner,
  showScreenBanner,
  type ScreenBannerState,
} from "@/components/templates/screen-banner";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupTextarea } from "@/components/ui/input-group";
import { LABELS } from "@/generated/labels";

import { usePermitted } from "@/modules/identity/ui";

import type { ConversationRow } from "../../conversation";
import type { Place } from "../../places";
import { PERSON_COPY } from "../person/copy";
import { ASSIGN_COPY, personName } from "./assign-copy";
import { ConversationList, conversationHref } from "./conversation-list";
import { BackButton, ConversationPane } from "./conversation-pane";
import { INBOX_COPY, notConnectedSentence, talkWith } from "./copy";
import { useDraft, useLeftDrafts, type Place as Written } from "./drafts";
import type { Problem } from "./inbox-api";
import { useLookups } from "./lookup";
import { inboxHref, placeHref, placeOf, withPlace } from "./places";
import { KeptUnits } from "./units";
import { useInbox } from "./use-inbox";

const HOME = "/inbox";
/** What was open, kept to say how it was this person's once it no longer is. */
type Open = { at: string; id: string; given: boolean };
/** Where the units have their own column (Tailwind `xl`). */
const WIDE = "(min-width: 80rem)";

export function InboxScreen({ me }: { me: string }) {
  const contact = usePathname().split("/")[2] ?? null;
  const search = useSearchParams();
  const named = search.get("conversation");
  const mayAssign = usePermitted()("assignConversation");
  const place = mayAssign ? placeOf(search.get("place"), true) : null;
  const feed = useInbox(contact, named);
  const { inbox, conversation, problem } = feed;
  const lookups = useLookups(feed.find, feed.findHere);
  const now = useNow();
  const [unitsOpen, setUnitsOpen] = useState(true);
  const [sheet, setSheet] = useState(false);
  /** What the address opens: a contact, or by its own id a conversation with somebody unknown. */
  const at = contact ?? named;
  const { list, pane, open, back } = useAddress(at, place);
  // What was being written is still there after the conversation is not.
  const [last, setLast] = useState<Open | null>(null);
  if (at && conversation) {
    const { id, inCharge } = conversation;
    const given = !inCharge.some((person) => person.userId === me && person.how === "unit");
    if (id !== last?.id || given !== last.given) setLast({ at, id, given });
  }

  const here = inboxHref(contact, named, place);
  useProblemBanner(problem, inbox !== null || problem === "offline", feed.refresh);

  if (problem === "forbidden") return <PageState kind="forbidden" />;
  if (problem === "signed-out") return <SignedOut here={here} />;
  if (!inbox && problem === "error")
    return <PageState kind="error" onRetry={() => void feed.refresh()} />;
  if (!inbox) return <InboxWaiting />;
  if (inbox.channel.state === "not-connected" && inbox.conversations.length === 0)
    return (
      <FillFrame>
        <Title />
        <PaneState icon={UnplugIcon} title={INBOX_COPY.notConnected}>
          {notConnectedSentence(inbox.channel)} {INBOX_COPY.willShow}
        </PaneState>
      </FillFrame>
    );

  const showUnits = (on: boolean) => {
    if (window.matchMedia(WIDE).matches) setUnitsOpen(on);
    else setSheet(on);
  };
  return (
    <FillFrame covers={at !== null}>
      <div className="flex min-h-0 flex-1 bg-background">
        <div
          ref={list}
          className={cn(
            "flex w-full min-w-0 flex-col md:w-80 md:shrink-0 md:border-e",
            at !== null && "max-md:hidden",
          )}
        >
          <Title />
          <ConversationList
            inbox={inbox}
            now={now}
            active={conversation?.id ?? null}
            place={place}
            me={me}
            onOpen={open}
            lookups={lookups}
          />
        </div>
        <section
          ref={pane}
          tabIndex={-1}
          aria-label={conversation ? talkWith(personName(conversation)) : LABELS.Conversation.pref}
          className={cn(
            "flex min-w-0 flex-1 flex-col outline-none",
            at === null && "max-md:hidden",
          )}
        >
          {conversation ? (
            <ConversationPane
              key={conversation.id}
              view={conversation}
              inbox={inbox}
              now={now}
              actions={feed}
              lookups={lookups}
              onBack={back}
              unitsOpen={unitsOpen}
              onUnits={showUnits}
            />
          ) : at === null ? (
            <PaneState icon={MessagesSquareIcon} title={INBOX_COPY.choose} />
          ) : feed.gone && last?.at === at ? (
            <NoLongerMine key={last.id} open={last} onBack={back} />
          ) : feed.missing ? (
            <PaneState
              icon={MessagesSquareIcon}
              title={INBOX_COPY.noSuch}
              action={<ToList onBack={back} />}
            >
              {mayAssign ? null : INBOX_COPY.noSuchWhy}
            </PaneState>
          ) : (
            <>
              <div className="p-3 md:hidden">
                <BackButton onBack={back} />
              </div>
              <PaneWaiting />
            </>
          )}
        </section>
        {conversation && !conversation.sender && unitsOpen ? (
          <aside
            aria-label={INBOX_COPY.unitsTitle}
            className="hidden w-80 shrink-0 flex-col gap-3 overflow-y-auto border-s p-3 xl:flex"
          >
            <h2 className="text-sm font-medium">{INBOX_COPY.unitsTitle}</h2>
            <KeptUnits units={conversation.keptUnits} now={now} />
          </aside>
        ) : null}
      </div>
      {conversation ? (
        <PaneSheet
          open={sheet}
          onOpenChange={setSheet}
          title={INBOX_COPY.unitsTitle}
          about={personName(conversation)}
        >
          <KeptUnits units={conversation.keptUnits} now={now} />
        </PaneSheet>
      ) : null}
    </FillFrame>
  );
}

/** The screen before its first answer; also what the server sends while the page is on its way. */
export function InboxWaiting() {
  return (
    <FillFrame>
      <div className="flex min-h-0 flex-1 bg-background">
        <div className="flex w-full flex-col md:w-80 md:shrink-0 md:border-e">
          <Title />
          <PaneWaiting />
        </div>
      </div>
    </FillFrame>
  );
}

function Title() {
  return (
    <div className="p-3">
      <PageHeader title={LABELS.Inbox.pref} />
    </div>
  );
}

/** Only where the list is not beside this. */
function ToList({ onBack }: { onBack: () => void }) {
  return (
    <span className="md:hidden">
      <TouchTarget>
        <Button variant="outline" size="sm" onClick={onBack}>
          {INBOX_COPY.back}
        </Button>
      </TouchTarget>
    </span>
  );
}

/** Nothing of the conversation stays but what this person was writing in it. */
function NoLongerMine({ open, onBack }: { open: Open; onBack: () => void }) {
  const [message] = useDraft(open.id, "reply");
  const [note] = useDraft(open.id, "note");
  const [name] = useDraft(open.id, "sender-name");
  const [phone] = useDraft(open.id, "sender-phone");
  return (
    <div role="status" className="flex flex-1 flex-col justify-center">
      <PaneState
        icon={UnplugIcon}
        title={open.given ? ASSIGN_COPY.noLongerMine : INBOX_COPY.noLongerMine}
        action={
          <>
            <LeftWords name={INBOX_COPY.message} why={INBOX_COPY.leftWords} text={message} />
            <LeftWords name={LABELS.InternalNote.pref} why={INBOX_COPY.leftNote} text={note} />
            <LeftWords name={WRITTEN["sender-name"]} why={WRITTEN["sender-name"]} text={name} />
            <LeftWords name={WRITTEN["sender-phone"]} why={WRITTEN["sender-phone"]} text={phone} />
            <ToList onBack={onBack} />
          </>
        }
      />
    </div>
  );
}

const WRITTEN: Record<Written, string> = {
  reply: INBOX_COPY.message,
  note: LABELS.InternalNote.pref,
  greeting: PERSON_COPY.greeting,
  "sender-name": LABELS.ContactFullName.pref,
  "sender-phone": LABELS.ContactPhones.pref,
};

/** Nothing that was read stays: a person who was locked out of the company comes here too. Signing in loads the page anew, so
 * what was being written has to be copied first. */
function SignedOut({ here }: { here: string }) {
  const left = useLeftDrafts();
  return (
    <div className="m-auto flex w-full max-w-sm flex-col gap-4 py-6">
      <div role="alert">
        <PageState kind="session-expired" returnTo={here} />
      </div>
      {left.length > 0 ? (
        <div className="flex flex-col gap-4 px-6">
          <p>{INBOX_COPY.copyFirst}</p>
          {left.map(({ key, pane, text, unsure }) => {
            const name = WRITTEN[pane];
            const why = unsure ? `${name}. ${INBOX_COPY.unsureSignedOut}` : name;
            return <LeftWords key={key} name={name} why={why} text={text} />;
          })}
        </div>
      ) : null}
    </div>
  );
}

function LeftWords({ name, why, text }: { name: string; why: string; text: string }) {
  if (!text) return null;
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-muted-foreground">{why}</p>
      <InputGroup>
        <InputGroupTextarea readOnly rows={3} aria-label={name} value={text} />
      </InputGroup>
    </div>
  );
}

/** The hours on the screen are of this minute. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** Opening a conversation and coming back: the address changes without asking the server for the page again. */
function useAddress(at: string | null, place: Place | null) {
  const list = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLElement>(null);
  const opened = useRef<{ row: string | null; fromList: boolean }>({ row: null, fromList: false });
  const before = useRef(at);
  useEffect(() => {
    const left = before.current;
    before.current = at;
    if (left === at) return;
    if (at === null) {
      const { row } = opened.current;
      const links = list.current?.querySelectorAll<HTMLElement>("[data-conversation]") ?? [];
      [...links]
        .find(({ dataset }) =>
          row ? dataset.conversation === row : left === (dataset.contact ?? dataset.conversation),
        )
        ?.focus();
    } else if (list.current?.offsetParent === null) pane.current?.focus();
  }, [at]);
  return {
    list,
    pane,
    open: (row: ConversationRow) => {
      opened.current = { row: row.id, fromList: at === null };
      window.history.pushState(null, "", withPlace(conversationHref(row), place));
    },
    back: () => {
      if (opened.current.fromList) window.history.back();
      else window.history.pushState(null, "", place ? placeHref(place) : HOME);
      opened.current.fromList = false;
    },
  };
}

/** A problem that leaves the screen readable is told above it, and goes when it is over. */
function useProblemBanner(problem: Problem | null, told: boolean, retry: () => Promise<void>) {
  const shown = useRef<ScreenBannerState | null>(null);
  const bannerOf = useEffectEvent((why: Problem): ScreenBannerState => {
    const { title, detail } = why === "offline" ? FRAME_COPY.offline : INBOX_COPY.notFresh;
    return { kind: "other", title, detail, retry: () => void retry() };
  });
  useEffect(() => {
    if (!problem || !told || problem === "forbidden" || problem === "signed-out") return;
    // Without a network the App Shell says so itself, and takes it back when the network returns.
    if (problem === "offline" && navigator.onLine === false) return;
    const mine = bannerOf(problem);
    shown.current = mine;
    showScreenBanner(mine);
    return () => {
      if (getScreenBanner() === shown.current) clearScreenBanner();
    };
  }, [problem, told]);
}
