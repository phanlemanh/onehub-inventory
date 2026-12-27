// Nothing goes to Zalo but by a press of «Gửi» or «Tìm trên Zalo» (row ZL-3, E9, SP-3): the calls of the fake Zalo are counted
// after each work that is neither. That no door of these reaches a task is read from the code in tests/zalo-khong-gui.test.ts.
import { randomUUID } from "node:crypto";

import { expect } from "@playwright/test";

import {
  allOver,
  give,
  hidden,
  into,
  listOf,
  openTalk,
  pagesOf,
  type Scenes,
  SEEN_MS,
  writes,
} from "./giao-san";
import { box, door, entryOf, openInbox, PHONE, search } from "./hop-thu-san";
import { button, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

scene("E9 · chín việc không gửi gì, một lần bấm một lời gọi", 420_000, async (page, w, browser) => {
  const { D, E, F, G, Q } = w;
  const L = await w.person("ListAgent", "L");
  const a = await w.known("A", 1, "SA5 12.08");
  await w.known("B", 2, "S2 03.11", L);
  const x = hidden(w, "zalo-x", PHONE(9));
  w.startService();
  await w.connect();
  const id = await writes(w, a.user, "chuoi-cua-A");
  const stranger = await writes(w, x.user, "chuoi-cua-X");
  const pages = await pagesOf(browser, page, { D, G, Q });
  // What recognising the two who wrote took was before anybody pressed anything.
  const quiet = w.zalo.calls.length;
  const asked = async (what: string, act: () => Promise<unknown>) => {
    await act();
    await w.asked(2);
    expect(w.zalo.calls.slice(quiet), `message sent by ${what}`).toEqual([]);
  };
  const ok = async (method: "POST" | "PATCH", path: string, body: object, as = pages.G) => {
    const said = await door(as, method, path, body);
    expect(said.status, `${path}: ${said.text}`).toBe(200);
    return said;
  };
  const at = `/conversations/${id}`;
  const seenSeq = async () => Number((await w.entries(a.contactId)).at(-1)!.seq);

  await asked("an assignment", () => give(pages.G, w, id, F.id));
  await asked("an assignment", () => give(pages.G, w, id, E.id));
  await asked("taking it back", () => give(pages.G, w, id, null));
  await asked("opening it", () => openTalk(pages.G, id));
  await asked("saying it is done", async () =>
    ok("PATCH", at, { status: "done", seenSeq: await seenSeq() }),
  );
  await asked("a note", () => ok("POST", `${at}/notes`, { requestId: randomUUID(), text: "ghi" }));
  await asked("saving somebody", () =>
    ok("POST", `/conversations/${stranger}/contact`, {
      requestId: randomUUID(),
      name: "[Tên] X",
      phone: x.phone,
      contactType: "Seller",
    }),
  );
  await asked("locking somebody", async () => {
    const said = await pages.Q.request.post(`/api/v1/members/${L.id}/lock`);
    expect(said.status(), await said.text()).toBe(200);
  });
  await asked("a handover", async () => {
    const said = await pages.G.request.post("/api/v1/handovers", {
      data: { from: L.id, listingsTo: D.id, contactsTo: G.id },
    });
    expect(said.status(), await said.text()).toBe(200);
  });

  await openTalk(pages.G, stranger);
  await button(pages.G, "Tìm trên Zalo").click();
  await until(() => w.zalo.calls.length > quiet, "a press looked nobody up", SEEN_MS);
  await w.asked(2);
  expect(
    w.zalo.calls.slice(quiet).map(({ kind }) => kind),
    "one press, one lookup",
  ).toEqual(["find-user"]);

  // The same counter says one for one press.
  await openTalk(pages.G, id);
  await box(pages.G).fill("tin-mot-lan");
  await button(pages.G, "Gửi").click();
  await expect(entryOf(pages.G, "tin-mot-lan")).toContainText("Đã chuyển", { timeout: SEEN_MS });
  await w.asked(2);
  expect(
    w.zalo.calls.slice(quiet).map(({ kind }) => kind),
    "one press, one message",
  ).toEqual(["find-user", "send-text"]);

  // Both press at the same moment: two messages, each in the name of whoever pressed, and no name goes out.
  await openInbox(page, a);
  await openTalk(pages.G, id);
  await box(page).fill("tin-cua-D");
  await box(pages.G).fill("tin-cua-G");
  await Promise.all([button(page, "Gửi").click(), button(pages.G, "Gửi").click()]);
  for (const text of ["tin-cua-D", "tin-cua-G"])
    await expect(entryOf(page, text)).toContainText("Đã chuyển", { timeout: SEEN_MS });
  await allOver(w);
  const sent = w.calls("send-text").slice(1);
  expect(sent.map((call) => call["text"]).sort()).toEqual(["tin-cua-D", "tin-cua-G"]);
  for (const name of [D.name, G.name])
    expect(JSON.stringify(sent), "a name went to Zalo").not.toContain(name);
  const out = (await w.entries(a.contactId)).filter((entry) => entry.kind === "out").slice(1);
  expect(Object.fromEntries(out.map((entry) => [entry.text, entry.author_name]))).toEqual({
    "tin-cua-D": D.name,
    "tin-cua-G": G.name,
  });

  // There is no way to several at once: not at the door, not on the screen.
  const calls = w.zalo.calls.length;
  const both = [id, stranger];
  for (const [path, body] of [
    [`/conversations/${both.join(",")}/messages`, { requestId: randomUUID(), text: "chào" }],
    [`${at}/messages`, { requestId: randomUUID(), text: "chào", conversations: both }],
    [`${at}/messages`, both.map(() => ({ requestId: randomUUID(), text: "chào" }))],
    ["/find", { requestId: randomUUID(), conversationId: both }],
  ] as const)
    expect([400, 404], path).toContain((await door(pages.G, "POST", path, body)).status);
  await pages.G.goto("/inbox?place=all");
  await expect(search(pages.G)).toBeVisible();
  expect((await listOf(pages.G)).length).toBeGreaterThan(1);
  await expect(pages.G.locator('[data-slot="fill-frame"]').getByRole("checkbox")).toHaveCount(0);
  await w.asked(2);
  expect(w.zalo.calls, "a list went out").toHaveLength(calls);
});
