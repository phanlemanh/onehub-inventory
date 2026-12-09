// Row 15 AC-9 (E9): the public photo data the customer page (row 17) is built from. The case table is written up front:
// a listing with three Public photos (one the cover), two Private and one removed. The rows the database hands over
// carry every internal field with a trace value; none of them may reach the output, whose photos have exactly four keys.
import { describe, expect, it } from "vitest";

import type { DbClient } from "../src/modules/identity/with-company";
import { publicPhotos } from "../src/modules/listings/public-photos";

const LISTING = "aaaaaaaa-0000-4000-8000-000000000001";
const TRACE = {
  company: "c0ffee00-dead-4bee-8f00-7ace00000001",
  addedBy: "c0ffee00-dead-4bee-8f00-7ace00000002",
  removedBy: "c0ffee00-dead-4bee-8f00-7ace00000003",
  mime: "image/x-trace",
};
const at = (day: number) => new Date(Date.UTC(2026, 11, day, 3, 0, 0));

type Row = {
  id: string;
  company_id: string;
  listing_id: string;
  permission: "Public" | "Private";
  is_cover: boolean;
  mime_type: string;
  width: number;
  height: number;
  thumb_width: number;
  thumb_height: number;
  added_by: string;
  added_at: Date;
  placed_at: Date;
  removed_by: string | null;
  removed_at: Date | null;
  purged_at: Date | null;
};

const row = (
  n: number,
  permission: Row["permission"],
  opts: { cover?: boolean; removed?: boolean } = {},
): Row => ({
  id: `00000000-0000-4000-8000-00000000000${n}`,
  company_id: TRACE.company,
  listing_id: LISTING,
  permission,
  is_cover: opts.cover ?? false,
  mime_type: TRACE.mime,
  width: 2000 + n,
  height: 1500 + n,
  thumb_width: 400 + n,
  thumb_height: 300 + n,
  added_by: TRACE.addedBy,
  added_at: at(n),
  placed_at: at(n),
  removed_by: opts.removed ? TRACE.removedBy : null,
  removed_at: opts.removed ? at(20) : null,
  purged_at: null,
});

/** A client that hands back the given rows for any query, whatever its filter, and records what was asked. */
function fakeClient(rows: Row[]) {
  const asked: { text: string; params: unknown[] }[] = [];
  const client: DbClient = {
    async query(text, params = []) {
      asked.push({ text, params });
      return { rows, rowCount: rows.length };
    },
    release() {},
  };
  return { client, asked };
}

const MIXED = [
  row(1, "Public"),
  row(2, "Private"),
  row(3, "Public", { cover: true }),
  row(4, "Public", { removed: true }),
  row(5, "Private"),
  row(6, "Public"),
];

describe("publicPhotos (AC-9)", () => {
  it("public photo order: only Public photos in use, the cover first, then by when they were added", async () => {
    const { client, asked } = fakeClient(MIXED);
    const out = await publicPhotos(client, LISTING);
    expect(out).toEqual([
      { order: 0, width: 2003, height: 1503, href: `/api/v1/listing-photos/${MIXED[2]!.id}/full` },
      { order: 1, width: 2001, height: 1501, href: `/api/v1/listing-photos/${MIXED[0]!.id}/full` },
      { order: 2, width: 2006, height: 1506, href: `/api/v1/listing-photos/${MIXED[5]!.id}/full` },
    ]);
    expect(asked).toHaveLength(1);
    expect(asked[0]!.params).toEqual([LISTING]);
  });

  it("public photo keys: each photo has exactly order, width, height and href", async () => {
    const out = await publicPhotos(fakeClient(MIXED).client, LISTING);
    expect(out.length).toBeGreaterThan(0);
    for (const photo of out)
      expect(Object.keys(photo).sort()).toEqual(["height", "href", "order", "width"]);
  });

  it("no internal value reaches the output: tab, who added, when, company, listing, type", async () => {
    const json = JSON.stringify(await publicPhotos(fakeClient(MIXED).client, LISTING));
    for (const trace of [
      TRACE.company,
      TRACE.addedBy,
      TRACE.removedBy,
      TRACE.mime,
      LISTING,
      "Private",
      "Public",
      "2026-12",
    ])
      expect(json, trace).not.toContain(trace);
  });

  it("internal photo reached public data: never, and a listing with only Private photos gives an empty list", async () => {
    const out = await publicPhotos(fakeClient(MIXED).client, LISTING);
    const privateIds = MIXED.filter((r) => r.permission === "Private").map((r) => r.id);
    for (const id of privateIds) expect(out.some((p) => p.href.includes(id))).toBe(false);
    const onlyPrivate = [row(1, "Private"), row(2, "Private")];
    expect(await publicPhotos(fakeClient(onlyPrivate).client, LISTING)).toEqual([]);
  });

  it("a removed cover is not shown and does not lead the list", async () => {
    const rows = [
      row(1, "Public", { cover: true, removed: true }),
      row(2, "Public", { cover: true }),
    ];
    const out = await publicPhotos(fakeClient(rows).client, LISTING);
    expect(out.map((p) => p.href)).toEqual([`/api/v1/listing-photos/${rows[1]!.id}/full`]);
  });
});
