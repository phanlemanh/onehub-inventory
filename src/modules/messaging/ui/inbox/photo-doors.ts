"use client";

// The two doors of a photo an owner sent, as the screen needs them (row ZL-7): reading one, and putting one into a unit. The
// inbox of the person lends them, so that whoever is shut out of a conversation loses its photos with it.
import { createContext, use } from "react";

import type { Answer, PictureAnswer } from "./inbox-api";
import { nobodyKnows } from "./press";

/** Why one photo cannot be shown, or cannot go into a unit. */
export type PhotoProblem = "gone" | "failed" | "bad" | "too-large";
/** The same of an add, or its answer was lost: the photo may be in. */
export type AddProblem = PhotoProblem | "unsure";
/** Why no other photo can go into that unit either. */
export type AddStop = "full" | "not-mine";
/** «shut»: the person may not read this any more, or is somebody else; the inbox says so itself. */
export type PictureEnd = { ok: true; body: Blob } | { ok: false; why: PhotoProblem | "shut" };
export type AddEnd = { ok: true } | { ok: false; why: "failed" | "unsure" | AddStop | "shut" };

/**
 * The adds that were sent and whose answer was lost, or has not come yet: that photo may be in that unit. It outlives the
 * press, the large photo and the group, so that whoever adds it next is not told that it is not in.
 */
export class AddsNotHeard {
  private readonly open = new Map<string, number>();
  private of = (id: string, listing: string) => this.open.get(`${id} ${listing}`) ?? 0;
  private set(id: string, listing: string, n: number) {
    if (n > 0) this.open.set(`${id} ${listing}`, n);
    else this.open.delete(`${id} ${listing}`);
  }
  sent(id: string, listing: string) {
    this.set(id, listing, this.of(id, listing) + 1);
  }
  /** A refusal ends its own add only; what looked at this very photo in this very unit ends the ones before it too. */
  heard(id: string, listing: string, end: "in" | AddProblem | AddStop | "shut") {
    if (end === "in" || end === "full") this.set(id, listing, 0);
    else if (end !== "unsure") this.set(id, listing, this.of(id, listing) - 1);
    else if (!this.has(id, listing)) this.sent(id, listing);
  }
  has(id: string, listing: string) {
    return this.of(id, listing) > 0;
  }
}

export type PhotoDoors = {
  picture: (entryId: string, size: "small" | "large") => Promise<PictureEnd>;
  /** Always into the tab that stays inside; `parts` are the two copies this browser drew. */
  add: (entryId: string, listingId: string, parts: { full: Blob; thumb: Blob }) => Promise<AddEnd>;
  /** For as long as the page, as the doors are. */
  notHeard: AddsNotHeard;
};

const SHUT = new Set(["signed-out", "forbidden"]);

export function pictureEnd(answer: PictureAnswer): PictureEnd {
  if (answer.ok) return answer;
  const { why } = answer;
  if (why === "gone" || why === "too-large" || why === "bad") return { ok: false, why };
  // The one conflict of this door is a tab of somebody else.
  return { ok: false, why: SHUT.has(why) || why === "conflict" ? "shut" : "failed" };
}

const REFUSED: Partial<Record<string, AddStop | "shut" | "failed">> = {
  "photo-too-many": "full",
  "not-kept": "not-mine",
  "another-owner": "shut",
  "bad-request": "failed",
};
export function addEnd(answer: Answer<unknown>): AddEnd {
  if (answer.ok) return { ok: true };
  if (SHUT.has(answer.why)) return { ok: false, why: "shut" };
  if (answer.why === "not-found") return { ok: false, why: "not-mine" };
  return {
    ok: false,
    why: (answer.rule && REFUSED[answer.rule]) || (nobodyKnows(answer) ? "unsure" : "failed"),
  };
}

export const PhotoDoorsContext = createContext<PhotoDoors | null>(null);

export function usePhotoDoors(): PhotoDoors {
  const doors = use(PhotoDoorsContext);
  if (!doors) throw new Error("photos are shown inside the inbox");
  return doors;
}
