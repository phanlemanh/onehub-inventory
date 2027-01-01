"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import { SettingsGroup, SettingsRow } from "@/components/candidate/settings-row";
import { TouchTarget } from "@/components/candidate/touch-target";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Switch } from "@/components/ui/switch";

import type { ReadingView } from "../reply/view";
import { useAskDoor } from "./ask/door";
import { READING_COPY as COPY, readingLine } from "./copy";
import { useTell } from "./inbox/drafts";

const READING = "/reading";

/** What the server had read for a page that was drawn before: the browser's «back» draws that page again, as it was then. */
const drawnBefore = new WeakSet<ReadingView>();
/** `asking`: the server is being asked, and what the page came with may be old. `unknown`: it did not answer. */
type Shown = ReadingView | "asking" | "unknown";

/**
 * Whether the owners' replies are read by a machine (row ZL-6, AC-7), under the channel they come through: a company admin
 * turns it on and off, and what leaves the company is said in full before the first press. While the server is not
 * allowed to read, a brokerage that has it off sees why in the place of a switch that would do nothing; one that has it on
 * keeps the switch, because turning it off always works. The page gives it a `key` of the person and the company, whose memory
 * it is; and every call says for whom the page was drawn, so a tab left behind in another company turns nothing.
 * Somebody relies on «off» to know that nothing leaves the company, so the side is read again when the switch comes up, when the
 * tab is looked at again and when the network is back; while nobody can say which side it is on, no side is drawn.
 */
export function ReadingSwitch({ initial }: { initial: ReadingView }) {
  const door = useAskDoor();
  const tell = useTell();
  const [view, setView] = useState<Shown>(() => (drawnBefore.has(initial) ? "asking" : initial));
  /** The side the switch was just moved to, until the server answers. */
  const [asked, setAsked] = useState<boolean | null>(null);
  const busy = useRef(false);
  /** The last time the server was asked: an answer to one before it says nothing any more. */
  const reads = useRef(0);

  const read = async (from: NonNullable<typeof door>): Promise<ReadingView | null> => {
    const ticket = (reads.current += 1);
    const answer = await from<ReadingView>(READING);
    const now = answer.ok ? answer.body : null;
    if (ticket === reads.current) setView(now ?? "unknown");
    return now;
  };
  // A press says itself what came of it.
  const readSide = useEffectEvent(() => {
    if (door && !busy.current && document.visibilityState !== "hidden") void read(door);
  });
  useEffect(() => {
    const seen = () => readSide();
    seen();
    drawnBefore.add(initial);
    document.addEventListener("visibilitychange", seen);
    window.addEventListener("online", seen);
    return () => {
      document.removeEventListener("visibilitychange", seen);
      window.removeEventListener("online", seen);
    };
  }, [initial]);

  const turn = async (on: boolean, before: ReadingView) => {
    if (busy.current || !door) return;
    busy.current = true;
    reads.current += 1;
    setAsked(on);
    const answer = await door<ReadingView>(READING, "PUT", { on });
    if (answer.ok) setView(answer.body);
    // Of another session the door asks nothing more and loads the page anew, and `tell` says nothing.
    else {
      const refused = answer.why === "forbidden";
      // With any other end it may be turned all the same, or the server was shut meanwhile: the server says which.
      const now = refused || answer.why === "signed-out" ? before : await read(door);
      if (now?.on !== on)
        tell({
          message: refused ? FRAME_COPY.refusedAction : now ? COPY.failed(on) : COPY.unsure(on),
        });
    }
    busy.current = false;
    setAsked(null);
  };

  const known = typeof view === "string" ? null : view;
  const state = typeof view === "string" ? view : sideOf(view);
  return (
    <div className="flex flex-col gap-4" data-slot="reading-switch" data-state={state}>
      <SettingsGroup label={COPY.name}>
        <SettingsRow
          row="reading"
          title={COPY.name}
          description={known ? readingLine(known) : view === "unknown" ? COPY.unknown : null}
        >
          {!known || (known.shut && !known.on) ? null : (
            <TouchTarget phoneOnly>
              <Switch
                checked={asked ?? known.on}
                aria-label={COPY.name}
                onCheckedChange={(on) => void turn(on, known)}
              />
            </TouchTarget>
          )}
        </SettingsRow>
      </SettingsGroup>
      <ul className="flex flex-col list-disc gap-1 pl-5 text-sm text-muted-foreground">
        {COPY.facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
    </div>
  );
}

const sideOf = ({ shut, on, spent }: ReadingView) =>
  shut ? "unavailable" : !on ? "off" : spent ? "spent" : "on";
