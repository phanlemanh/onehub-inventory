// Erased with the person (row ZL-7, E8, SP-1 and the law on personal data): the lines, the addresses and the photos nobody uses. What
// customers may get in a unit still in use stays, until that unit is removed too. The box in Contacts that names those photos first:
// the-can-anh-hop-xoa.ts.
import { expect, type Page } from "@playwright/test";

import { addPhoto } from "./anh-can-the-gioi";
import { into, openTalk, writes, type Crew, type Scenes } from "./giao-san";
import { another, door, PHONE } from "./hop-thu-san";
import {
  bytesAt,
  changes,
  photosIn,
  photosOf,
  productLog,
  puts,
  refused,
  sendsPhotos,
  told,
  versionOf,
  type Row,
} from "./the-can-anh-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

const yesterday = () => new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
async function erase(page: Page, w: Crew, contact: string): Promise<void> {
  const answer = await page.request.post(`/api/v1/contacts/${contact}/erase`, {
    data: { version: await versionOf(w, "contacts", contact), requestedOn: yesterday() },
  });
  expect(answer.status(), await answer.text()).toBe(200);
}
async function removeUnit(page: Page, w: Crew, listing: string): Promise<void> {
  const answer = await page.request.delete(`/api/v1/listings/${listing}`, {
    data: { version: await versionOf(w, "listings", listing) },
  });
  expect(answer.status(), await answer.text()).toBeLessThan(300);
}
const read = async (page: Page, id: string) =>
  (await page.request.get(`/api/v1/listing-photos/${id}/full`)).status();

type Table = {
  id: string;
  lines: string[];
  one: string;
  /** Erased with the person. */
  gone: Record<"Private" | "removed" | "in the removed unit", string>;
  /** Stay while the unit is used: the person's own that customers may get, and those of others. */
  stays: string;
  others: Record<"added by hand" | "of another owner", string>;
};
/** The five photos of the approved table, and one of another owner, in one unit of both. */
export async function sixPhotos(page: Page, w: Crew): Promise<Table & { contact: string }> {
  const { a, id, one, two } = await told(page, w);
  const b = await w.known("B", 2, "S5 05.05");
  await w.own(one, b.contactId);
  await writes(w, b.user, "chuoi-cua-B");
  sendsPhotos(w, a.user, [{ caption: "chuoi-loi-kem" }, {}, {}, {}, {}]);
  sendsPhotos(w, b.user, [{}]);
  const lines = await photosIn(w, a, 5);
  const [ofB] = await photosIn(w, b, 1);
  expect([await photosOf(w, one), await photosOf(w, two)], "seen, and kept").toEqual([[], []]);
  // Of this brokerage alone: every scene leaves its own in the same database.
  const bytes = await w.rows("select photo_id from photo_bytes where company_id = $1", [
    w.companyId,
  ]);
  expect(bytes, "bytes nobody asked to keep").toEqual([]);
  const add = async (entry: string, listing: string) => {
    const before = (await photosOf(w, listing)).map((row) => row.id);
    const said = await puts(page, entry, listing);
    expect(said.status, said.text).toBe(200);
    return (await photosOf(w, listing)).find((row) => !before.includes(row.id))!.id;
  };
  const inside = await add(lines[0]!, one);
  const removed = await add(lines[1]!, one);
  const elsewhere = await add(lines[2]!, two);
  const stays = await add(lines[3]!, one);
  const other = await add(ofB!, one);
  for (const photo of [elsewhere, stays, other])
    expect((await changes(page, photo, { action: "move", tab: "Public" })).status).toBe(200);
  expect((await changes(page, removed, { action: "remove" })).status).toBe(200);
  const byHand = await addPhoto(page, one, "Public");
  await removeUnit(page, w, two);
  return {
    contact: a.contactId,
    id,
    lines,
    one,
    gone: { Private: inside, removed, "in the removed unit": elsewhere },
    stays,
    others: { "added by hand": byHand, "of another owner": other },
  };
}

export async function erasedWell(
  page: Page,
  lead: Page,
  w: Crew,
  t: Table,
  before: Row[],
): Promise<void> {
  for (const theirs of [page, lead])
    for (const [which, id] of Object.entries(t.gone)) {
      expect(await read(theirs, id), `erased photo still readable: ${which}`).toBe(404);
      const back = await changes(theirs, id, { action: "restore" });
      refused(back.status, `erased photo still readable: undo, ${which}`);
    }
  const bytes = await w.rows<{ photo_id: string }>(
    "select photo_id from photo_bytes where photo_id = any($1)",
    [Object.values(t.gone)],
  );
  expect(bytes, "bytes of an erased photo").toEqual([]);
  for (const id of [t.stays, ...Object.values(t.others)]) expect(await read(page, id)).toBe(200);
  const now = await photosOf(w, t.one);
  for (const id of Object.values(t.others))
    expect(now.find((row) => row.id === id)).toEqual(before.find((row) => row.id === id));

  // The conversation, its lines, their addresses and their marks.
  for (const theirs of [page, lead]) {
    refused((await door(theirs, "GET", `/conversations/${t.id}`)).status, "the conversation");
    for (const entry of t.lines)
      refused((await bytesAt(theirs, entry)).status, "erased photo still readable: in the talk");
  }
  const left = await w.rows(
    `select 1 from conversation_entries where id = any($1)
     union all select 1 from conversation_photos where entry_id = any($1)`,
    [t.lines],
  );
  expect(left, "a line or a mark of an erased person").toEqual([]);
  for (const log of [w.output(), productLog()])
    for (const word of ["chuoi-loi-kem", "/picture/"]) expect(log).not.toContain(word);
}

scene(
  "E8 · xoá chủ nhà: ảnh không ai dùng đi theo, ảnh gửi được đi khi căn bị xoá",
  420_000,
  async (page, w, browser) => {
    const t = await sixPhotos(page, w);
    const lead = await another(browser, page, w.G.email);
    const before = await photosOf(w, t.one);
    await erase(lead, w, t.contact);
    await erasedWell(page, lead, w, t, before);
    await openTalk(page, t.id);
    await expect(page.locator('[data-kind="photos"]')).toHaveCount(0);

    const kept = await photosOf(w, t.one);
    await removeUnit(page, w, t.one);
    for (const theirs of [page, lead])
      expect(await read(theirs, t.stays), "photo of a removed unit survived").toBe(404);
    const stood = (await photosOf(w, t.one)).find((row) => row.id === t.stays);
    expect(stood, "photo of a removed unit survived").toMatchObject({ erased: true });
    // Its bytes go with the next purge of whoever may change it: the list agent who removed the unit no longer reaches it.
    await addPhoto(lead, await w.unit(w.D, "S7 07.07", [await w.contact("chủ khác", [PHONE(34)])]));
    const after = await photosOf(w, t.one);
    expect(
      after.find((row) => row.id === t.stays)!.bytes,
      "photo of a removed unit survived: bytes",
    ).toBe(0);
    for (const id of Object.values(t.others))
      expect(after.find((row) => row.id === id)).toEqual(kept.find((row) => row.id === id));
  },
);

scene("E8 · gộp hồ sơ rồi mới xoá: cũng như vậy", 420_000, async (page, w, browser) => {
  const t = await sixPhotos(page, w);
  const lead = await another(browser, page, w.G.email);
  const person = await w.contact("chủ nhà ghi hai lần", [PHONE(33)]);
  const merged = await lead.request.post(`/api/v1/contacts/${person}/merge`, {
    data: { from: t.contact, version: await versionOf(w, "contacts", person) },
  });
  expect(merged.status(), await merged.text()).toBe(200);
  for (const id of [t.gone.Private, t.stays]) expect(await read(page, id)).toBe(200);
  const before = await photosOf(w, t.one);
  await erase(lead, w, person);
  await erasedWell(page, lead, w, t, before);
});
