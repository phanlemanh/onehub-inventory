"use client";

// The two doors of a photo an owner sent, as the screen needs them (row ZL-7): reading one, and putting one into a unit. The
// inbox of the person lends them, so that whoever is shut out of a conversation loses its photos with it.
import { createContext, use } from "react";

import type { Answer, PictureAnswer } from "./inbox-api";

/** Why one photo cannot be shown, or cannot go into a unit. */
export type PhotoProblem = "gone" | "failed" | "bad" | "too-large";
/** Why no other photo can go into that unit either. */
export type AddStop = "full" | "not-mine";
/** «shut»: the person may not read this any more, or is somebody else; the inbox says so itself. */
export type PictureEnd = { ok: true; body: Blob } | { ok: false; why: PhotoProblem | "shut" };
export type AddEnd = { ok: true } | { ok: false; why: "failed" | AddStop | "shut" };

export type PhotoDoors = {
  picture: (entryId: string, size: "small" | "large") => Promise<PictureEnd>;
  /** Always into the tab that stays inside; `parts` are the two copies this browser drew. */
  add: (entryId: string, listingId: string, parts: { full: Blob; thumb: Blob }) => Promise<AddEnd>;
};

const SHUT = new Set(["signed-out", "forbidden"]);

export function pictureEnd(answer: PictureAnswer): PictureEnd {
  if (answer.ok) return answer;
  const { why } = answer;
  if (why === "gone" || why === "too-large" || why === "bad") return { ok: false, why };
  // The one conflict of this door is a tab of somebody else.
  return { ok: false, why: SHUT.has(why) || why === "conflict" ? "shut" : "failed" };
}

const STOPS: Partial<Record<string, AddStop | "shut">> = {
  "photo-too-many": "full",
  "not-kept": "not-mine",
  "another-owner": "shut",
};
export function addEnd(answer: Answer<unknown>): AddEnd {
  if (answer.ok) return { ok: true };
  if (SHUT.has(answer.why)) return { ok: false, why: "shut" };
  if (answer.why === "not-found") return { ok: false, why: "not-mine" };
  return { ok: false, why: (answer.rule && STOPS[answer.rule]) || "failed" };
}

export const PhotoDoorsContext = createContext<PhotoDoors | null>(null);

export function usePhotoDoors(): PhotoDoors {
  const doors = use(PhotoDoorsContext);
  if (!doors) throw new Error("photos are shown inside the inbox");
  return doors;
}
