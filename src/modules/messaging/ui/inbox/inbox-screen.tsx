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
import { LABELS } from "@/generated/labels";

import { usePermitted } from "@/modules/identity/ui";
import { ListingListRecord, useLastCalls, type ListRecordUnits } from "@/modules/listings/ui";

import { BUYER_COPY } from "../../buyer-copy";
import { isOfBuyer, isOnlyBuyer, type Place } from "../../places";
import { ASSIGN_COPY, personName } from "./assign-copy";
import { ConversationList } from "./conversation-list";
import { BackButton, ConversationPane } from "./conversation-pane";
import { CARD_WORDS } from "./card-copy";
import { BUYER_INBOX, INBOX_COPY, notConnectedSentence, talkWith } from "./copy";
import { useAnyLostCard, useDrafts, useLeftDrafts, type Place as Written } from "./drafts";
import type { Problem } from "./inbox-api";
import { InvitableOwners } from "./invite";
import { LeftResults, LeftWords, WRITTEN } from "./left-words";
import { useLookups } from "./lookup";
import { tasksByUnit, useNextTasks, type TaskKind } from "./next-task";
import {
  conversationHref,
  inboxHref,
  placeHref,
  placeOf,
  taskKindOf,
  withPlace,
  withTask,
  type Named,
} from "./places";
import { KeptUnits } from "./units";
import { useInbox } from "./use-inbox";

const HOME = "/inbox";
/** What was open, kept to say how it was this person's once it no longer is. */
type Open = { at: string; id: string; was: "keeper" | "given" | "buyer" };
/**
 * A record beside the conversation takes the room of both columns, and what is said has to stay readable while a call is
 * written down (row hop-thu-canh-ho-so). They are out of sight and out of reach but keep their size, so that each is where it
 * was scrolled to once the record is closed.
 */
const AWAY_BESIDE_RECORD =
  "md:in-data-record-beside:invisible md:in-data-record-beside:absolute md:in-data-record-beside:inset-y-0";
/** Where the units have their own column (Tailwind `xl`). */
const WIDE = "(min-width: 80rem)";

/** With other drafts there is another person, another company, or nobody: nothing of the screen before stays. */
export function InboxScreen({
  me,
  units,
}: {
  me: string;
  /** The units this person keeps, whose records take a call beside the conversation; a sheet takes it without them. */
  units?: ListRecordUnits;
}) {
  // Around all of it: «Gửi», «Gửi lại», and what is pressed on the way to them (second-press.ts).
  return (
    <div className="contents" data-sends-out>
      <Inbox key={useDrafts().id} me={me} units={units} />
    </div>
  );
}

function Inbox({ me, units }: { me: string; units?: ListRecordUnits }) {
  const calls = useLastCalls();
  const contact = usePathname().split("/")[2] ?? null;
  const search = useSearchParams();
  const named = search.get("conversation");
  const mayAssign = usePermitted()("assignConversation");
  const place = mayAssign ? placeOf(search.get("place"), true) : null;
  const tasks = useNextTasks();
  const kind = tasks ? taskKindOf(search.get("task")) : null;
  const feed = useInbox(contact, named);
  const { inbox, conversation, problem } = feed;
  const lookups = useLookups(feed.find, feed.findHere, inbox?.owners);
  const now = useNow();
  const [unitsOpen, setUnitsOpen] = useState(true);
  /** The conversation whose units are open over it. */
  const [sheet, setSheet] = useState<string | null>(null);
  /** What the address opens: a contact, or by its own id a conversation with somebody unknown. */
  const at = contact ?? named;
  const { list, pane, open, back } = useAddress(at, place, kind);
  // What was being written is still there after the conversation is not.
  const [last, setLast] = useState<Open | null>(null);
  if (at && conversation) {
    const { id, inCharge } = conversation;
    const keeps = inCharge.some((person) => person.userId === me && person.how === "unit");
    const was = keeps ? "keeper" : isOfBuyer(conversation) ? "buyer" : "given";
    if (id !== last?.id || was !== last.was) setLast({ at, id, was });
  }

  const here = withTask(inboxHref(contact, named, place), kind);
  const listBy = (next: TaskKind | null) =>
    window.history.replaceState(null, "", withTask(inboxHref(contact, named, place), next));
  const unitTasks = tasksByUnit(tasks);
  useProblemBanner(problem, inbox !== null || problem === "offline", feed.refresh);

  if (problem === "forbidden") return <PageState kind="forbidden" />;
  if (problem === "signed-out") return <SignedOut here={here} />;
  if (!inbox && problem === "error")
    return <PageState kind="error" onRetry={() => void feed.refresh()} />;
  // Not connected and nothing was ever said: one sentence takes the whole screen.
  const nothingYet = inbox?.channel.state === "not-connected" && inbox.conversations.length === 0;
  const both = inbox !== null && !nothingYet;
  // One place for the title in every one of these, so that it is the same heading from the first answer on.

  const onlyBuyers = inbox?.buyers?.mine === "only";
  const showUnits = (on: boolean) => {
    if (window.matchMedia(WIDE).matches) setUnitsOpen(on);
    else setSheet(on && conversation ? conversation.id : null);
  };
  return (
    <InvitableOwners inbox={inbox}>
      <FillFrame covers={both && at !== null}>
        <ListingListRecord
          units={units}
          callsOnly
          fill
          ids={[]}
          calls={calls}
          onCallSaved={() => undefined}
          // Whoever opened it takes the focus back (reply-block.tsx).
          returnFocus={() => true}
        >
          <div className="relative flex min-h-0 flex-1 bg-background">
            <div
              ref={list}
              className={cn(
                "flex w-full min-w-0 flex-col",
                !nothingYet && "md:w-80 md:shrink-0 md:border-e",
                both && at !== null && ["max-md:hidden", AWAY_BESIDE_RECORD, "start-0"],
              )}
            >
              <Title />
              {!inbox ? (
                <PaneWaiting />
              ) : nothingYet ? (
                <PaneState icon={UnplugIcon} title={INBOX_COPY.notConnected}>
                  {notConnectedSentence(inbox.channel)} {INBOX_COPY.willShow}
                </PaneState>
              ) : (
                <ConversationList
                  inbox={inbox}
                  now={now}
                  active={conversation?.id ?? null}
                  place={place}
                  me={me}
                  onOpen={open}
                  lookups={lookups}
                  onSearch={feed.search}
                  todo={tasks && { tasks, kind, onKind: listBy }}
                  onRetry={() => void feed.refresh()}
                />
              )}
            </div>
            {both ? (
              <section
                ref={pane}
                tabIndex={-1}
                aria-label={
                  conversation ? talkWith(personName(conversation)) : LABELS.Conversation.pref
                }
                className={cn(
                  "flex min-w-0 flex-1 flex-col overflow-y-auto outline-none",
                  at === null && "max-md:hidden",
                )}
              >
                {conversation ? (
                  <ConversationPane
                    key={conversation.id}
                    me={me}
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
                  <PaneState
                    icon={MessagesSquareIcon}
                    title={onlyBuyers ? BUYER_INBOX.choose : INBOX_COPY.choose}
                  />
                ) : feed.gone && last?.at === at ? (
                  <NoLongerMine key={last.id} open={last} paused={feed.paused} onBack={back} />
                ) : feed.missing ? (
                  <PaneState
                    icon={MessagesSquareIcon}
                    title={
                      feed.paused
                        ? BUYER_COPY["assignment-paused"]
                        : onlyBuyers
                          ? FRAME_COPY.forbidden.title
                          : INBOX_COPY.noSuch
                    }
                    action={<ToList onBack={back} />}
                  >
                    {mayAssign || onlyBuyers || feed.paused ? null : INBOX_COPY.noSuchWhy}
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
            ) : null}
            {both &&
            conversation &&
            !conversation.sender &&
            !isOnlyBuyer(conversation) &&
            unitsOpen ? (
              <aside
                aria-label={INBOX_COPY.unitsTitle}
                className={cn(
                  "end-0 hidden w-80 shrink-0 flex-col gap-3 overflow-y-auto border-s p-3 xl:flex",
                  AWAY_BESIDE_RECORD,
                )}
              >
                <h2 className="text-sm font-medium">{INBOX_COPY.unitsTitle}</h2>
                <KeptUnits units={conversation.keptUnits} now={now} tasks={unitTasks} />
              </aside>
            ) : null}
          </div>
        </ListingListRecord>
        {both && conversation ? (
          <PaneSheet
            open={sheet === conversation.id}
            onOpenChange={showUnits}
            title={INBOX_COPY.unitsTitle}
            about={personName(conversation)}
          >
            <KeptUnits units={conversation.keptUnits} now={now} tasks={unitTasks} />
          </PaneSheet>
        ) : null}
      </FillFrame>
    </InvitableOwners>
  );
}

/** What the server sends while the page is on its way: the screen as it stands before its first answer. */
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

const LOST: Record<Open["was"], string> = {
  keeper: INBOX_COPY.noLongerMine,
  given: ASSIGN_COPY.noLongerMine,
  buyer: BUYER_COPY["no-longer-read"],
};
/** Nothing of the conversation stays but what this person was writing in it. */
function NoLongerMine({
  open,
  paused,
  onBack,
}: {
  open: Open;
  paused: boolean;
  onBack: () => void;
}) {
  const all = useLeftDrafts();
  const left = (place: Written, why: string) => {
    const one = all.find(({ key }) => key === `${place} ${open.id}`);
    return (
      <LeftWords
        name={WRITTEN[place]}
        why={one?.unsure ? INBOX_COPY.leftUnsure : why}
        text={one?.text ?? ""}
      />
    );
  };
  return (
    <div role="status" className="flex flex-1 flex-col justify-center">
      <PaneState
        icon={UnplugIcon}
        title={paused ? BUYER_COPY["assignment-paused"] : LOST[open.was]}
        action={
          <>
            {left("reply", INBOX_COPY.leftWords)}
            {left("note", INBOX_COPY.leftNote)}
            {left("greeting", INBOX_COPY.leftWords)}
            {left("sender-name", WRITTEN["sender-name"])}
            {left("sender-phone", WRITTEN["sender-phone"])}
            <LeftResults conversationId={open.id} />
            <ToList onBack={onBack} />
          </>
        }
      />
    </div>
  );
}

/** Nothing that was read stays: a person who was locked out of the company comes here too. Signing in loads the page anew, so
 * what was being written has to be copied first. */
function SignedOut({ here }: { here: string }) {
  const left = useLeftDrafts();
  const lost = useAnyLostCard();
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
      {lost ? <p className="px-6">{CARD_WORDS.lostSignedOut}</p> : null}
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
function useAddress(at: string | null, place: Place | null, kind: TaskKind | null) {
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
      const back =
        [...links].find(({ dataset }) =>
          row ? dataset.conversation === row : left === (dataset.contact ?? dataset.conversation),
        ) ??
        // Opened to invite them: they have no conversation in the list.
        [...(list.current?.querySelectorAll<HTMLElement>("[data-owner]") ?? [])]
          .find((owner) => owner.dataset.owner === left)
          ?.querySelector("button");
      back?.focus();
    } else if (list.current?.offsetParent === null) pane.current?.focus();
  }, [at]);
  return {
    list,
    pane,
    open: (row: Named) => {
      opened.current = { row: row.id, fromList: at === null };
      window.history.pushState(null, "", withTask(withPlace(conversationHref(row), place), kind));
    },
    back: () => {
      if (opened.current.fromList) window.history.back();
      else window.history.pushState(null, "", withTask(place ? placeHref(place) : HOME, kind));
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
