// Row ZL-3 (hop-thu-giao-va-quyen, eval E4), migration 074 on this lane's Postgres: the 30 days a stranger's words are kept do not
// hold for one who was saved as a contact, even when the words come late. The file stands alone and names no function of the
// database, so that row ZL-7 runs it again after its own migration writes the storing of a message anew.
import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type World } from "./bang-quyen-world";
import { age, DAY, saveAs, stranger } from "./giao-world";
import { as, bring, contact, inbox, message, pass, poll, rows } from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const SAVED = "0900000032";
const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
/** A stranger who wrote today, on a channel connected 40 days ago: what comes after an outage may be that old. */
async function make(suffix: string) {
  const w = await inbox(`giao_tin_cu_${suffix}`);
  worlds.push(w);
  await pass(w, 40 * DAY);
  return { w, conversation: await stranger(w, "u-la", "tin mới") };
}
const old = (w: World) => message(w, "u-la", "tin cũ", { agoMs: 31 * DAY * 1000 });
const read = async (w: World) =>
  (
    (await as(w, "TL", (c) => c.query("select text from conversation_entries order by seq"))) as {
      rows: { text: string }[];
    }
  ).rows.map((r) => r.text);

describe("tin cu cua nguoi la", () => {
  it("saved as a contact: what they wrote 31 days ago is kept, read, and still there a month later", async () => {
    const { w, conversation } = await make("da_luu");
    await saveAs(w, conversation, await contact(w, [SAVED]), SAVED);
    const late = await old(w);
    expect((await bring(w, late)).received).toEqual([late.messageRef]);
    expect(await read(w), "old message of a saved stranger dropped").toEqual(["tin mới", "tin cũ"]);
    await age(w, 31 * DAY);
    await poll(w);
    expect(await read(w)).toEqual(["tin mới", "tin cũ"]);
  });

  it("nobody saved them: the same message is dropped, and saving them later does not bring it back", async () => {
    const { w, conversation } = await make("chua_luu");
    const late = await old(w);
    expect((await bring(w, late)).received).toEqual([late.messageRef]);
    expect(await rows(w, "select text from conversation_entries")).toEqual([{ text: "tin mới" }]);
    await saveAs(w, conversation, await contact(w, [SAVED]), SAVED);
    await poll(w);
    expect(await read(w)).toEqual(["tin mới"]);
  });

  it("a saved conversation without a line is not taken away; one nobody saved is", async () => {
    const { w, conversation } = await make("trong");
    await saveAs(w, conversation, await contact(w, [SAVED]), SAVED);
    await stranger(w, "u-khac");
    await w.db.owner.query("delete from conversation_entries");
    await poll(w);
    expect(await rows(w, "select zalo_user from conversations")).toEqual([{ zalo_user: "u-la" }]);
  });
});
