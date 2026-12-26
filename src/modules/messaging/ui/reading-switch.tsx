"use client";

import { useRef, useState } from "react";

import { SettingsGroup, SettingsRow } from "@/components/candidate/settings-row";
import { TouchTarget } from "@/components/candidate/touch-target";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { Switch } from "@/components/ui/switch";
import { writeFailure, writeFetch } from "@/lib/write-failure";

import type { ReadingView } from "../reply/view";
import { READING_COPY as COPY, readingLine } from "./copy";

export const READING_API = "/api/v1/messaging/reading";

/**
 * Whether the owners' replies are read by a machine (row ZL-6, AC-7), under the channel they come through: a company admin
 * turns it on and off, and what leaves the company is said in full before the first press. While the server is not
 * allowed to read, a brokerage that has it off sees why in the place of a switch that would do nothing; one that has it on
 * keeps the switch, because turning it off always works.
 */
export function ReadingSwitch({ initial }: { initial: ReadingView }) {
  const [view, setView] = useState(initial);
  /** The side the switch was just moved to, until the server answers. */
  const [asked, setAsked] = useState<boolean | null>(null);
  const busy = useRef(false);

  const turn = async (on: boolean) => {
    if (busy.current) return;
    busy.current = true;
    setAsked(on);
    try {
      const answer = await writeFetch(READING_API, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ on }),
      });
      setView((await answer.json()) as ReadingView);
    } catch (error) {
      const why = writeFailure(error);
      // With any other end it may be turned all the same, or the server was shut meanwhile: the server says which.
      const now = why === "refused" || why === "expired" ? view : await readAgain();
      if (now?.on !== on)
        notifyResult({
          message:
            why === "refused" ? FRAME_COPY.refusedAction : now ? COPY.failed(on) : COPY.unsure(on),
        });
    } finally {
      busy.current = false;
      setAsked(null);
    }
  };

  const readAgain = async (): Promise<ReadingView | null> => {
    try {
      const answer = await fetch(READING_API, { cache: "no-store" });
      if (!answer.ok) return null;
      const now = (await answer.json()) as ReadingView;
      setView(now);
      return now;
    } catch {
      return null;
    }
  };

  const state = view.shut ? "unavailable" : !view.on ? "off" : view.spent ? "spent" : "on";
  return (
    <div className="flex flex-col gap-4" data-slot="reading-switch" data-state={state}>
      <SettingsGroup label={COPY.name}>
        <SettingsRow row="reading" title={COPY.name} description={readingLine(view)}>
          {view.shut && !view.on ? null : (
            <TouchTarget phoneOnly>
              <Switch
                checked={asked ?? view.on}
                aria-label={COPY.name}
                onCheckedChange={(on) => void turn(on)}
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
