"use client";

// The list of what was sent, reading one message at our own door when its row is opened (row ZL-8).
import { useCallback, type ReactNode } from "react";

import type { RegionStatus } from "@/components/candidate/data-region";

import type { SentRecord, SentRow } from "../../sent";
import { useAskDoor } from "../ask/door";
import type { ReadSent } from "./sent-record";
import { SentUnits } from "./sent-units";

export function SentScreen({
  rows,
  sample,
  asked = "ready",
  headAction,
}: {
  /** Null: the list could not be read. */
  rows: readonly SentRow[] | null;
  /** The state `?state=` asks for off production. */
  asked?: RegionStatus;
  /** The sample company's messages, which no door has. */
  sample?: readonly SentRecord[];
  headAction?: ReactNode;
}) {
  const ask = useAskDoor();
  const read = useCallback<ReadSent>(
    async (entryId) => {
      if (sample) return sample.find((message) => message.entryId === entryId) ?? "gone";
      const answer = await ask?.<SentRecord>(`/sent/${entryId}`);
      if (answer?.ok) return answer.body;
      return answer?.why === "not-found" || answer?.why === "forbidden" ? "gone" : null;
    },
    [ask, sample],
  );
  return <SentUnits rows={rows} read={read} asked={asked} headAction={headAction} />;
}
