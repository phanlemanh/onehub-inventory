// What the machine suggests of an owner's last words, and one person's presses on it (row ZL-6, AC-4 to AC-6), for one
// conversation. It asks when the conversation opens, when the owner writes, when the server says to ask again and when the
// tab is looked at again. Nothing it fails at is said, except of a press; an answer that comes after the conversation was
// left changes nothing.
import type { OwnerCallOutcome } from "@/generated/ontology";
import { formatDate } from "@/lib/format";
import type { CallDoor, CallTyped } from "@/modules/listings/ui";

import type {
  NotRecorded,
  Pressed,
  RecordedLine,
  ReplyAnswer,
  SuggestionView,
  ShownOffer,
} from "../../reply/view";
import type { ResultWords } from "../inbox/drafts";
import type { SetAside } from "../inbox/set-aside";
import { settle, type Ask } from "../inbox/press";

const OFFLINE_MS = 5_000;

type Change = Parameters<CallDoor["save"]>[0]["change"];
type Outcome = Awaited<ReturnType<CallDoor["save"]>>;
type CallOf = Extract<Change, { field: "call" }>;
type Body = { requestId: string; suggestionId: string; listingId: string; version: number } & (
  | { as: "offered"; outcome: ShownOffer["outcome"]; price: number | null }
  | { as: "edited"; change: CallOf }
);

/** One press, from the moment it is pressed until it is known what became of it. The very same one goes again. */
type Press = {
  state: "saving" | "unsure" | "failed";
  offer: ShownOffer;
  under: number;
  body: Body;
  /** What the person had written of it in the panel when it was sent. */
  words?: ResultWords;
  /** An answer to it was lost once: until the server names an end, it may be recorded already. */
  doubt?: boolean;
};

/** What a press sends, for the card that offers to send it again: never what was offered before it was edited. */
export function sentBy({ offer, body }: Pick<Press, "offer" | "body">): Pick<
  ShownOffer,
  "unitCode" | "transaction" | "from" | "to"
> & {
  outcome: OwnerCallOutcome;
} {
  const { unitCode, transaction, from } = offer;
  return body.as === "offered"
    ? { unitCode, transaction, from, outcome: body.outcome, to: body.price }
    : {
        unitCode,
        transaction,
        from,
        outcome: body.change.outcome,
        to: body.change.listPrice ?? null,
      };
}

export type ReplyState = {
  suggestion: SuggestionView | null;
  press: Press | null;
  /** The last press was not recorded, and why. */
  refused: { why: NotRecorded; under: number; of: string } | null;
  /** Something else had been recorded before what was edited here. */
  before: RecordedLine | null;
  /** Recorded here a moment ago: shown before the conversation is read again. */
  mine: RecordedLine[];
  /** The result panel, with the offer it was opened on; it keeps that one whatever comes meanwhile. */
  editing: { offer: ShownOffer; suggestion: SuggestionView; open: boolean; n: number } | null;
};
const NOTHING: ReplyState = {
  suggestion: null,
  press: null,
  refused: null,
  before: null,
  mine: [],
  editing: null,
};

const offersIn = ({ offers }: SuggestionView): ShownOffer[] =>
  offers.kind === "one" ? [offers.offer] : offers.offers;
/** What is left of a suggestion once one of its units was recorded. */
function without(suggestion: SuggestionView | null, id: string, listingId: string) {
  if (suggestion?.id !== id) return suggestion;
  const offers = offersIn(suggestion).filter((offer) => offer.listingId !== listingId);
  return offers.length > 0 ? { ...suggestion, offers: { kind: "pick" as const, offers } } : null;
}

export const lineKey = (line: Pick<RecordedLine, "under" | "listingId">) =>
  `${line.under}:${line.listingId}`;

export class ReplyFeed {
  private shown = NOTHING;
  private listeners = new Set<() => void>();
  private live = false;
  private asked = 0;
  /** The panel starts anew each time it is opened. */
  private opened = 0;
  /** What the person writes in it, which outlives this. */
  private words: ResultWords | null = null;
  /** What was edited in it was sent: closing it lets nothing go. */
  private sent = false;
  private onChanged = () => {};
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** The place of the owner's last words; null while they wrote nothing. */
  private last: number | null = null;
  /** The units this person keeps of the owner: a unit just taken may have something to suggest. */
  private kept = "";

  constructor(
    private readonly of: {
      ask: Ask;
      conversationId: string;
      /** The unit the person came here about. */
      about: string | null;
      /** Set aside by this person, which outlives this: an answer asked for before it was written does not bring one back. */
      aside: SetAside;
      /** Setting a suggestion aside did not go through. */
      onNotDismissed: () => void;
      wordsOf: (offer: ShownOffer) => ResultWords;
    },
  ) {}

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  snapshot = () => this.shown;
  private show(change: Partial<ReplyState>) {
    if (!this.live) return;
    this.shown = { ...this.shown, ...change };
    for (const listener of this.listeners) listener();
  }
  private get path() {
    return `/conversations/${this.of.conversationId}/reply`;
  }

  /** `onChanged`: something was recorded, or the conversation is not what it was: it is worth reading again. */
  start = (onChanged: () => void) => {
    this.live = true;
    this.onChanged = onChanged;
    const seen = () => void this.read();
    document.addEventListener("visibilitychange", seen);
    const stop = this.of.aside.onBack(seen);
    void this.read();
    return () => {
      document.removeEventListener("visibilitychange", seen);
      stop();
      this.live = false;
      clearTimeout(this.timer);
    };
  };

  /** The owner's last words stand at `seq`, and this person keeps `kept` of their units. */
  heard = (seq: number | null, kept: string) => {
    if (seq === this.last && kept === this.kept) return;
    this.last = seq;
    this.kept = kept;
    void this.read();
  };

  private async read() {
    clearTimeout(this.timer);
    if (!this.live || this.last === null || document.visibilityState === "hidden") return;
    // Only who keeps a unit is offered anything: whoever just reads the conversation has nothing to ask for.
    if (this.kept === "") {
      this.asked += 1;
      if (this.shown.suggestion) this.show({ suggestion: null });
      return;
    }
    const ticket = (this.asked += 1);
    const answer = await this.of.ask<ReplyAnswer>(this.path, "POST", { about: this.of.about });
    if (!this.live || ticket !== this.asked) return;
    if (!answer.ok) {
      // With no answer the last one stands: a press on it is judged by the server anyway.
      if (answer.why === "offline") this.readIn(OFFLINE_MS);
      else this.show({ suggestion: null });
      return;
    }
    const { suggestion, again } = answer.body;
    const next = suggestion && !this.of.aside.has(suggestion.id) ? suggestion : null;
    const { refused } = this.shown;
    this.show({
      suggestion: next,
      ...(next && refused?.of !== next.id && { refused: null }),
    });
    if (again !== undefined) this.readIn(again);
  }
  private readIn(ms: number) {
    this.timer = setTimeout(() => void this.read(), ms);
  }

  /** One press on one unit: what is offered is recorded, or opened in the result panel to be looked at first. */
  press = (offer: ShownOffer) => {
    const { suggestion, press } = this.shown;
    if (!suggestion || press) return;
    if (offer.press === "review") return this.edit(offer);
    void this.recordOutright({
      offer,
      under: suggestion.under,
      body: {
        ...this.bodyOf(suggestion, offer),
        as: "offered",
        outcome: offer.outcome,
        price: offer.to,
      },
    });
  };
  /** The same press once more: it cannot record twice. */
  again = () => {
    const { press } = this.shown;
    if (press && press.state !== "saving") void this.recordOutright(press);
  };
  /** With no panel open to say what is missing, the unit is to be looked at again. */
  private async recordOutright(press: Omit<Press, "state">) {
    const end = await this.record(press);
    if (end.kind === "invalid") this.refuse("changed", press.under, press.body.suggestionId);
  }
  private bodyOf = (suggestion: SuggestionView, offer: ShownOffer) => ({
    requestId: crypto.randomUUID(),
    suggestionId: suggestion.id,
    listingId: offer.listingId,
    version: offer.version,
  });

  edit = (offer: ShownOffer) => {
    const { suggestion, press } = this.shown;
    if (!suggestion || press) return;
    this.sent = false;
    this.words = this.of.wordsOf(offer);
    this.show({ editing: { offer, suggestion, open: true, n: (this.opened += 1) } });
  };
  typed = ({ price, closePrice, closeDate, note = "", floor = "" }: CallTyped) =>
    this.words?.type({
      "result-price": price,
      "result-close-price": closePrice,
      "result-close-date": closeDate && formatDate(closeDate),
      "result-note": note,
      "result-floor": floor,
    });
  /** `drop`: the person let go of what was typed; else it stays, to be copied. */
  closePanel = (drop = true) => {
    const { editing } = this.shown;
    if (!editing) return;
    if (drop && !this.sent) this.words?.letGo();
    this.show({ editing: { ...editing, open: false } });
  };
  /** Where the panel saves: here, as an edited press. It keeps what was typed only when the change itself is at fault. */
  readonly door: CallDoor = {
    save: async ({ change }) => {
      const { editing, press } = this.shown;
      if (!editing || press || change.field !== "call") return { kind: "told" };
      const { offer, suggestion } = editing;
      const body = { ...this.bodyOf(suggestion, offer), as: "edited" as const, change };
      this.sent = true;
      const words = this.words?.taken();
      const end = await this.record({ offer, under: suggestion.under, body, words });
      this.sent = end.kind === "told";
      return end;
    },
  };

  private async record({
    offer,
    under,
    body,
    words,
    ...before
  }: Omit<Press, "state">): Promise<Outcome> {
    let doubt = before.doubt ?? false;
    const pressed = (state: Press["state"]) =>
      this.show({ press: { state, offer, under, body, words, doubt } });
    this.show({ refused: null, before: null });
    pressed("saving");
    words?.sent();
    const end = await settle<Pressed>({ again: doubt, over: () => {} }, async () => {
      const answer = await this.of.ask<Pressed>(`${this.path}/record`, "POST", body);
      // Our server names its own fault; an answer with no name may have been lost after the press was stored.
      if (!answer.ok && !answer.rule && (answer.why === "offline" || answer.why === "error"))
        doubt = true;
      return answer;
    });
    // Known even after the conversation left the screen: what was written may stand somewhere else by then.
    if (end.ok || !(doubt || end.why === "signed-out-unsure"))
      words?.over(end.ok && "recorded" in end.body);
    if (!this.live) return { kind: "told" };
    if (!end.ok) {
      const why = REFUSED[end.why];
      if (why) this.refuse(why, under, body.suggestionId);
      else if (end.why === "signed-out") {
        // Nothing was recorded, and the inbox itself says that the person is signed out.
        this.show({ press: null });
        this.onChanged();
        return { kind: "expired" };
      } else pressed(doubt || end.why === "signed-out-unsure" ? "unsure" : "failed");
      return { kind: "told" };
    }
    const said = end.body;
    if ("notRecorded" in said) this.refuse(said.notRecorded, under, body.suggestionId);
    else if ("notReady" in said) {
      this.show({ press: null });
      return { kind: "invalid", why: { rule: "not-ready", missing: said.notReady } };
    } else if ("invalid" in said) {
      this.show({ press: null });
      return { kind: "invalid", why: { rule: "call" } };
    } else {
      const line = "recorded" in said ? said.recorded : said.recordedBefore;
      const others = this.shown.mine.filter((one) => lineKey(one) !== lineKey(line));
      this.show({
        press: null,
        before: "recordedBefore" in said ? line : null,
        mine: [...others, line],
        suggestion: without(this.shown.suggestion, body.suggestionId, body.listingId),
      });
      this.changed();
    }
    return { kind: "told" };
  }
  private refuse(why: NotRecorded, under: number, of: string) {
    this.show({ press: null, suggestion: null, refused: { why, under, of } });
    this.changed();
  }
  private changed() {
    this.onChanged();
    void this.read();
  }

  dismiss = async () => {
    const { suggestion, press } = this.shown;
    if (!suggestion || press) return;
    this.of.aside.add(suggestion.id);
    this.show({ suggestion: null, refused: null, before: null });
    // It is gone from the screen at once, so a person may well leave before the answer: the request goes on without the page.
    const about = { suggestionId: suggestion.id };
    const answer = await this.of.ask(`${this.path}/dismiss`, "POST", about, true);
    if (answer.ok) return;
    // Said wherever the person is by now; every block that is open reads again.
    this.of.aside.back(suggestion.id);
    this.of.onNotDismissed();
  };
}

/** Answers that are no failure of ours: the role or the conversation is not theirs any more, or was erased. */
const REFUSED: Partial<Record<string, NotRecorded>> = {
  forbidden: "not-keeper",
  "not-found": "changed",
};
