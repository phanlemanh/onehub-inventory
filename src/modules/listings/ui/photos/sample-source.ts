"use client";
// The sample photos (row 15): what the record shows on the sample company, where no database is configured (development
// and the browser checks without a database, like the sample listings of row 1). Drawn rooms, never real photos (AC: no
// real personal data). Kept in this page's memory only, and gone with it; the rules follow the photo server's
// (photos-server.ts): the first shareable photo of a listing without a cover becomes it, a cover moved or removed hands it to
// the oldest shareable photo left, a photo moved back goes last, an internal photo is never the cover.
import { PHOTO_LIMITS } from "../../photos";
import type { PhotoRow } from "../../public-photo-order";
import { SAMPLE_ID_PREFIX } from "../../sample";

import type { PhotoChange, PhotoSource, PhotoTab, PhotoView, UploadOutcome } from "./source";

interface Kept extends PhotoView {
  listingId: string;
  /** Where it stands in its tab: smaller first. */
  placed: number;
  removed: boolean;
}

/** Wall, floor, sofa: eight rooms, in the muted colours of the scope gate's figures. */
const ROOMS: readonly [string, string, string][] = [
  ["#dde5ee", "#b9a588", "#7d97b4"],
  ["#d3e1ee", "#a9b0b8", "#5f9269"],
  ["#efe4d9", "#a68a6c", "#c9845d"],
  ["#e1e5dc", "#9fa49a", "#6f7f68"],
  ["#e6e0f0", "#b39f86", "#8f7bb0"],
  ["#d9e9ea", "#c4ccd0", "#5b9aa0"],
  ["#eee7dc", "#a89577", "#94805d"],
  ["#d6e2ee", "#93a2b4", "#4f7aa5"],
];

const svg = (body: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">${body}</svg>`,
  )}`;

/** A drawn room: a wall, a window, a floor and a sofa. */
function room(i: number): string {
  const [wall, floor, sofa] = ROOMS[i % ROOMS.length]!;
  const x = 40 + ((i * 53) % 180);
  return svg(
    `<rect width="400" height="300" fill="${wall}"/>` +
      `<rect x="${x}" y="40" width="110" height="120" fill="#f7f9fb" stroke="${sofa}" stroke-width="6"/>` +
      `<line x1="${x + 55}" y1="40" x2="${x + 55}" y2="160" stroke="${sofa}" stroke-width="5"/>` +
      `<rect y="210" width="400" height="90" fill="${floor}"/>` +
      `<rect x="${250 - (i % 3) * 60}" y="170" width="150" height="60" rx="10" fill="${sofa}"/>` +
      `<rect x="${262 - (i % 3) * 60}" y="150" width="126" height="34" rx="8" fill="${sofa}" opacity="0.8"/>`,
  );
}

/** A drawn document page, for the internal tab. */
function paper(i: number): string {
  const lines = Array.from(
    { length: 8 },
    (_, k) =>
      `<rect x="110" y="${50 + k * 26}" width="${k % 3 === 2 ? 120 : 180}" height="6" fill="#d6cfbd"/>`,
  ).join("");
  return svg(
    `<rect width="400" height="300" fill="#efeae0"/>` +
      `<rect x="80" y="20" width="240" height="280" fill="#fffdf6" stroke="#d9d2c0" stroke-width="3"/>` +
      lines +
      `<circle cx="${250 + (i % 2) * 10}" cy="260" r="22" fill="none" stroke="#b4382f" stroke-width="4"/>`,
  );
}

const sampleNumber = (listingId: string): number | null => {
  if (!listingId.startsWith(SAMPLE_ID_PREFIX)) return null;
  const n = Number.parseInt(listingId.slice(-12), 16);
  return Number.isNaN(n) ? null : n;
};

/**
 * The photos a sample listing starts with: the third sample listing (unit 1202, the scope gate's figures) has eight
 * shareable and two internal; every third listing after it three shareable; the others none, so the empty part shows too.
 * Unit 0703 (listing 18), which may go to a customer, also keeps two internal pages: row 16a's pictures show that they
 * never join the photos sent with it.
 */
function seed(listingId: string): { tab: PhotoTab; href: string }[] {
  const n = sampleNumber(listingId);
  if (n === null || n % 3 !== 0) return [];
  if (n === 3)
    return [
      ...Array.from({ length: 8 }, (_, i) => ({ tab: "Public" as const, href: room(i) })),
      ...Array.from({ length: 2 }, (_, i) => ({ tab: "Private" as const, href: paper(i) })),
    ];
  const rooms = Array.from({ length: 3 }, (_, i) => ({
    tab: "Public" as const,
    href: room(n + i),
  }));
  if (n === 18)
    return [
      ...rooms,
      ...Array.from({ length: 2 }, (_, i) => ({ tab: "Private" as const, href: paper(i) })),
    ];
  return rooms;
}

const DAY = "2026-11-20T09:00:00.000Z";

/**
 * Every photo a sample listing starts with, both tabs, as the table would hold them, and their drawn bytes: what the
 * photos sent with a unit (row 16a) read on the sample company, through the same public photo rule as the server.
 */
export function samplePhotoRows(listingId: string): {
  rows: PhotoRow[];
  href(photoId: string): string;
} {
  const drawn = seed(listingId);
  const rows = drawn.map((s, i) => ({
    id: `sample-share-${listingId}-${i + 1}`,
    permission: s.tab,
    is_cover: s.tab === "Public" && i === 0,
    width: PHOTO_LIMITS.fullEdge,
    height: (PHOTO_LIMITS.fullEdge * 3) / 4,
    placed_at: i,
    removed_at: null,
  }));
  const hrefs = new Map(rows.map((r, i) => [r.id, drawn[i]!.href]));
  return { rows, href: (photoId) => hrefs.get(photoId) ?? "" };
}

/** A source over this page's memory; each call makes a fresh one, so two pages never share it. */
export function samplePhotoSource(): PhotoSource {
  const kept = new Map<string, Kept>();
  const hrefs = new Map<string, string>();
  const seeded = new Set<string>();
  let next = 1;
  let placed = 1;

  const ofListing = (listingId: string) => {
    if (!seeded.has(listingId)) {
      seeded.add(listingId);
      for (const [i, s] of seed(listingId).entries()) {
        const id = `sample-photo-${next++}`;
        hrefs.set(id, s.href);
        kept.set(id, {
          id,
          listingId,
          permission: s.tab,
          isCover: s.tab === "Public" && i === 0,
          width: PHOTO_LIMITS.fullEdge,
          height: (PHOTO_LIMITS.fullEdge * 3) / 4,
          thumbWidth: PHOTO_LIMITS.thumbEdge,
          thumbHeight: (PHOTO_LIMITS.thumbEdge * 3) / 4,
          addedAt: DAY,
          placed: placed++,
          removed: false,
        });
      }
    }
    return [...kept.values()].filter((p) => p.listingId === listingId && !p.removed);
  };

  const view = ({ listingId: _l, placed: _p, removed: _r, ...photo }: Kept): PhotoView => photo;
  const ordered = (listingId: string): PhotoView[] =>
    ofListing(listingId)
      .sort(
        (a, b) =>
          Number(b.isCover && b.permission === "Public") -
            Number(a.isCover && a.permission === "Public") || a.placed - b.placed,
      )
      .map(view);
  /** A listing without a cover gives it to its oldest shareable photo. */
  const settleCover = (listingId: string) => {
    const live = ofListing(listingId);
    if (live.some((p) => p.isCover)) return;
    const first = live
      .filter((p) => p.permission === "Public")
      .sort((a, b) => a.placed - b.placed)[0];
    if (first) first.isCover = true;
  };

  return {
    async list(listingId) {
      return ordered(listingId);
    },
    href: (photoId) => hrefs.get(photoId) ?? "",
    async upload(listingId, tab, parts, progress): Promise<UploadOutcome> {
      const count = ofListing(listingId).filter((p) => p.permission === tab).length;
      const max = tab === "Public" ? PHOTO_LIMITS.maxPublic : PHOTO_LIMITS.maxPrivate;
      if (count >= max) return { kind: "rejected", reason: "too-many" };
      if (parts.full.size > PHOTO_LIMITS.maxStoredBytes)
        return { kind: "rejected", reason: "too-large-stored" };
      for (const share of [0.3, 0.7, 1]) {
        await new Promise((r) => setTimeout(r, 120));
        progress(share);
      }
      const id = `sample-photo-${next++}`;
      // The page's own memory only: the address lives as long as this page.
      hrefs.set(id, URL.createObjectURL(parts.full));
      kept.set(id, {
        id,
        listingId,
        permission: tab,
        isCover: false,
        width: PHOTO_LIMITS.fullEdge,
        height: (PHOTO_LIMITS.fullEdge * 3) / 4,
        thumbWidth: PHOTO_LIMITS.thumbEdge,
        thumbHeight: (PHOTO_LIMITS.thumbEdge * 3) / 4,
        addedAt: new Date().toISOString(),
        placed: placed++,
        removed: false,
      });
      settleCover(listingId);
      return { kind: "added" };
    },
    async change(photoId, change: PhotoChange) {
      const photo = kept.get(photoId);
      if (!photo) return { outcome: "conflict" };
      const listingId = photo.listingId;
      if (change.action === "cover") {
        if (photo.permission !== "Public" || photo.removed) return { outcome: "fault" };
        for (const p of ofListing(listingId)) p.isCover = p.id === photoId;
      } else if (change.action === "move") {
        if (photo.permission !== change.tab) {
          photo.permission = change.tab;
          photo.isCover = false;
          photo.placed = placed++;
        }
      } else if (change.action === "remove") {
        photo.removed = true;
        photo.isCover = false;
      } else {
        photo.removed = false;
      }
      settleCover(listingId);
      return { outcome: "saved", photos: ordered(listingId) };
    },
  };
}
