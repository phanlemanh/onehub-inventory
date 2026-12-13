// Roadmap row 16a (_acceptance/chep-cho-khach, E3, SP-4): the photos that go with a unit into the phone's share sheet are
// chosen on the SERVER by the listings module's public photo rule (row 15 AC-9) — the browser never receives the id of
// a «Nội bộ» (Private) photo on this path, even for a person who may see internal photos. The share step then only caps
// at ten and names files by place, never by an id. Closed loop: the real photo door with `?for=share`, fed by a stand-in
// for the table that holds Public and Private rows, into the real naming step. Written before the rule.
import { describe, expect, it, vi } from "vitest";

import type { ActionName } from "@/modules/identity";
import type { DbClient, OpenedDoor } from "@/modules/identity/server";
import type { PhotoStore } from "@/modules/listings/photo-store";
import { SAMPLE_ID_KIND, sampleId } from "@/modules/listings";
import { createPhotoHandlers } from "@/modules/listings/photos-http";
import { sharePhotos } from "@/modules/listings/ui/photos/share-photos";
import { SHARE_PHOTOS_MAX, sharePhotoFiles, type SharedPhoto } from "@/modules/sharing";

const LISTING = "11111111-1111-4111-8111-111111111111";
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const at = (n: number) => new Date(Date.UTC(2026, 11, 1, 0, n));

type Row = {
  id: string;
  permission: "Public" | "Private";
  is_cover: boolean;
  width: number;
  height: number;
  thumb_width: number;
  thumb_height: number;
  added_at: Date;
  placed_at: Date;
  removed_at: Date | null;
};
const row = (n: number, permission: Row["permission"], cover = false, removed = false): Row => ({
  id: uuid(n),
  permission,
  is_cover: cover,
  width: 1600,
  height: 1200,
  thumb_width: 400,
  thumb_height: 300,
  added_at: at(n),
  placed_at: at(n),
  removed_at: removed ? at(99) : null,
});

/** The photo door as a team lead calls it: every cell open at company scope, internal photos included. */
function door(rows: Row[], create: typeof createPhotoHandlers = createPhotoHandlers) {
  const client = {
    async query(sql: string) {
      if (/from listings\b/.test(sql)) return { rows: [{ list_agent_user_id: "user-keeper" }] };
      if (/from listing_photos\b/.test(sql)) return { rows };
      return { rows: [] };
    },
  } as unknown as DbClient;
  const opened = (): OpenedDoor =>
    ({ pool: {}, ctx: { userId: "user-lead", companyId: "c" }, scope: "company" }) as never;
  return create({
    door: async (_req: Request, _action: ActionName) => opened(),
    withCompany: async (_pool, _ctx, fn) => fn(client),
    store: () => ({}) as PhotoStore,
  });
}

async function sharedPhotos(
  rows: Row[],
): Promise<{ status: number; body: string; photos: SharedPhoto[] }> {
  const res = await door(rows).list(
    new Request(`http://x/api/v1/listings/${LISTING}/photos?for=share`),
    LISTING,
  );
  const body = await res.text();
  return {
    status: res.status,
    body,
    photos: (JSON.parse(body) as { photos: SharedPhoto[] }).photos,
  };
}

describe("ảnh gửi kèm — máy chủ chỉ đưa ảnh Gửi được (E3)", () => {
  it("the door with ?for=share lets out no Private photo, even to a person who sees internal photos", async () => {
    const pub = Array.from({ length: 12 }, (_, i) => row(i + 1, "Public", i === 4));
    const priv = [row(101, "Private"), row(102, "Private", true), row(103, "Private")];
    const removed = row(104, "Public", false, true);
    const out = await sharedPhotos([
      priv[0]!,
      ...pub.slice(0, 6),
      priv[1]!,
      removed,
      ...pub.slice(6),
      priv[2]!,
    ]);
    for (const p of [...priv, removed])
      expect(out.body.includes(p.id), `private photo reached the share: ${p.id}`).toBe(false);
    expect(out.status).toBe(200);
    expect(out.photos).toHaveLength(12);
    expect(out.photos[0]!.href).toContain(uuid(5));
  });

  it("the share step keeps the server's order, caps at ten and names files by place", async () => {
    const pub = Array.from({ length: 12 }, (_, i) => row(i + 1, "Public", i === 4));
    const files = sharePhotoFiles((await sharedPhotos(pub)).photos, 1);
    expect(SHARE_PHOTOS_MAX).toBe(10);
    expect(files).toHaveLength(10);
    expect(files[0]!.href).toContain(uuid(5));
    expect(files.map((f) => f.fileName)).toEqual(
      Array.from({ length: 10 }, (_, i) => `can-1-anh-${i + 1}.jpg`),
    );
    for (const f of sharePhotoFiles([{ order: 0, href: `/x/${uuid(7)}/full` }], 3)) {
      expect(f.fileName).toBe("can-3-anh-1.jpg");
      expect(/[0-9a-f]{8}-[0-9a-f]{4}/.test(f.fileName), "photo file name carries an id").toBe(
        false,
      );
    }
  });

  it("gives nothing for a unit with only Private photos, or none", async () => {
    expect((await sharedPhotos([row(1, "Private", true), row(2, "Private")])).photos).toEqual([]);
    expect((await sharedPhotos([])).photos).toEqual([]);
  });
});

// G-1112-44: one rule, two callers. The same rows go through the server path (the real door, a stand-in table) and the
// sample company's path (the listings module's share door over those rows); the measure reads both the same way.
const idOf = (href: string) => /([0-9a-f]{8}-[0-9a-f-]{27})/.exec(href)?.[1] ?? href;

type Paths = { "server path": string[]; "sample path": string[] };

async function bothPaths(
  rows: Row[],
  create: typeof createPhotoHandlers = createPhotoHandlers,
  share: typeof sharePhotos = sharePhotos,
): Promise<Paths> {
  const res = await door(rows, create).list(
    new Request(`http://x/api/v1/listings/${LISTING}/photos?for=share`),
    LISTING,
  );
  const server = ((await res.json()) as { photos: SharedPhoto[] }).photos;
  const sample = await share(LISTING, false, () => ({ rows, href: (id) => `/sample/${id}` }));
  const ids = (ps: SharedPhoto[]) =>
    [...ps].sort((a, b) => a.order - b.order).map((p) => idOf(p.href));
  return { "server path": ids(server), "sample path": ids(sample) };
}

/** What either path got wrong against the rule: a photo that may not go, or the cover not first. */
function ruleProblems(paths: Paths, rows: Row[], cover: string): string[] {
  const out = new Set(
    rows.filter((r) => r.permission !== "Public" || r.removed_at).map((r) => r.id),
  );
  return Object.entries(paths).flatMap(([name, ids]) => [
    ...ids
      .filter((id) => out.has(id))
      .map((id) => `${name}: private photo reached the share: ${id}`),
    ...(ids[0] === cover ? [] : [`${name}: cover not first`]),
  ]);
}

const ROWS = [
  row(201, "Private", true),
  row(1, "Public"),
  row(2, "Public"),
  row(3, "Public", true),
  row(4, "Public", false, true),
];

describe("ảnh gửi kèm — một luật, hai đường (E3)", () => {
  it("an internal photo put first reaches neither path, and both put the cover first", async () => {
    const paths = await bothPaths(ROWS);
    expect(ruleProblems(paths, ROWS, uuid(3))).toEqual([]);
    expect(paths["server path"]).toEqual([uuid(3), uuid(1), uuid(2)]);
    expect(paths["sample path"]).toEqual(paths["server path"]);
  });

  it("break: a rule that forgets the cover turns both paths red together", async () => {
    vi.resetModules();
    vi.doMock("@/modules/listings/public-photo-order", async (real) => {
      const mod = await real<typeof import("@/modules/listings/public-photo-order")>();
      return {
        ...mod,
        publicPhotoOrder: (
          rows: Parameters<typeof mod.publicPhotoOrder>[0],
          href?: (id: string) => string,
        ) =>
          mod.publicPhotoOrder(
            rows.map((r) => ({ ...r, is_cover: false })),
            href,
          ),
      };
    });
    const { createPhotoHandlers: create } = await import("@/modules/listings/photos-http");
    const { sharePhotos: share } = await import("@/modules/listings/ui/photos/share-photos");
    vi.doUnmock("@/modules/listings/public-photo-order");
    expect(ruleProblems(await bothPaths(ROWS, create, share), ROWS, uuid(3))).toEqual([
      "server path: cover not first",
      "sample path: cover not first",
    ]);
  });

  it("the sample company's 0703 sends its three shareable photos, never its two internal pages", async () => {
    const photos = await sharePhotos(sampleId(SAMPLE_ID_KIND.listing, 18), false);
    expect(photos).toHaveLength(3);
    for (const p of photos) expect(p.href.startsWith("data:image/svg+xml"), p.href).toBe(true);
    // The internal pages are drawn papers: their red stamp never appears in what is sent.
    for (const p of photos) expect(decodeURIComponent(p.href)).not.toContain("#b4382f");
  });
});
