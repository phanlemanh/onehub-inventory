// One press, one message, one owner (row ZL-5, E4, SP-3): counted where Zalo stands, whatever was pressed on Today and in its drawer.
import { randomUUID } from "node:crypto";

import { expect } from "@playwright/test";

import { into, type Scenes } from "./giao-san";
import {
  arrived,
  askBox,
  askDoor,
  askFor,
  drawer,
  enterToday,
  kinds,
  oneAsk,
  openAsk,
  openToday,
  ownerOf,
  QUESTION,
  questions,
  writeOn,
  wroteBefore,
} from "./nhan-chu-nha-san";
import { button, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

scene("E4 · một lần bấm một tin, tới đúng người", 420_000, async (page, w) => {
  const { D } = w;
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  const b = await ownerOf(w, "B", 2, "S2 03.11");
  w.startService();
  await w.connect();
  await wroteBefore(w, a);
  await wroteBefore(w, b);
  const quiet = w.zalo.calls.length;
  const sent = () => w.zalo.calls.slice(quiet);

  await enterToday(page, D.email);
  await openAsk(page, a);
  await button(page, "Đóng").click();
  await expect(drawer(page)).toHaveCount(0);
  await openAsk(page, a);
  await askBox(page).fill("Dòng một");
  await askBox(page).press("Enter");
  await askBox(page).pressSequentially("dòng hai");
  await w.asked(2);
  expect(sent(), "sent by Enter, or by opening").toEqual([]);

  await button(page, "Gửi").dblclick();
  await expect(drawer(page)).toHaveCount(0);
  await arrived(w, page, a);
  await w.asked(2);
  expect(sent(), "one press, one message").toHaveLength(1);
  expect(sent()[0]).toMatchObject({ kind: "send-text", to: a.user, text: "Dòng một\ndòng hai" });
  expect(await questions(w, a.listing)).toMatchObject([
    { text: "Dòng một\ndòng hai", contact: a.contactId, delivery: "delivered" },
  ]);
  expect(await questions(w, b.listing), "another unit was written about").toEqual([]);
  expect(JSON.stringify(sent()), "a name went to Zalo").not.toContain(D.name);

  // The same press told twice by a bad network is one message.
  const again = oneAsk(b.contactId);
  const [first, second] = [
    await askDoor(page, b.listing, again),
    await askDoor(page, b.listing, again),
  ];
  expect([first.status, second.status]).toEqual([200, 200]);
  expect(first.body.entry?.id, "the door names no message").toBeTruthy();
  expect([second.body.entry?.id, second.body.taskId], "one press, two messages").toEqual([
    first.body.entry?.id,
    first.body.taskId,
  ]);
  await until(() => sent().length === 2, "the question never left", 30_000);
  await w.asked(2);
  expect(sent().map((call) => call["to"])).toEqual([a.user, b.user]);

  // More than one receiver, more than one unit, and an owner of another unit.
  const count = async () =>
    (
      await w.rows<{ n: number }>(
        "select count(*)::int as n from conversation_entries e join conversations v on v.id = e.conversation_id where v.company_id = $1",
        [w.companyId],
      )
    )[0]!.n;
  const lines = await count();
  const both = [a.contactId, b.contactId];
  for (const [listing, body] of [
    [a.listing, { requestId: randomUUID(), contactId: both, text: QUESTION }],
    [a.listing, both.map((contactId) => oneAsk(contactId))],
    [`${a.listing},${b.listing}`, oneAsk(a.contactId)],
    [a.listing, { ...oneAsk(a.contactId), listings: [a.listing, b.listing] }],
  ] as const)
    expect([400, 404], JSON.stringify(body)).toContain((await askDoor(page, listing, body)).status);
  const other = await askDoor(page, a.listing, oneAsk(b.contactId));
  expect(other.status, "unit of another owner accepted").not.toBe(200);
  await w.asked(2);
  expect(sent(), "a refused question went out").toHaveLength(2);
  expect(await count(), "a refused question left a line").toBe(lines);
});

scene("E4 · mười phút để yên không gửi gì", 420_000, async (page, w) => {
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  w.startService();
  await w.connect();
  await wroteBefore(w, a);
  const quiet = w.zalo.calls.length;
  await page.clock.install();
  await enterToday(page, w.D.email);
  await openAsk(page, a);
  await askBox(page).fill("viết dở");
  // Ten minutes of the page's own clock, a minute at a time, while the service goes on asking.
  for (let minute = 0; minute < 10; minute++) await page.clock.runFor(60_000);
  await w.asked(2);
  expect(kinds(w, quiet), "sent while nobody pressed").toEqual([]);
  await expect(askBox(page)).toHaveValue("viết dở");
});

// How the owner is found is measured by what it does, not by how the code looks: a loop over several owners can be written in many
// ways, and each of them shows here as one press that reaches two people.
scene("E4 · bấm mọi nút: mỗi lần nhiều nhất một người", 420_000, async (page, w) => {
  const all = [
    await ownerOf(w, "A", 1, "SA5 12.08"),
    await ownerOf(w, "B", 2, "S2 03.11", { relation: "friend" }),
    await ownerOf(w, "C", 3, "S3 07.02", { status: "Hold" }),
    await ownerOf(w, "E1", 4, "S4 09.09"),
  ];
  w.startService();
  await w.connect();
  await wroteBefore(w, all[0]!);
  await wroteBefore(w, all[2]!);
  await enterToday(page, w.D.email);
  await expect(
    page.locator('[data-slot="fill-frame"], main').first().getByRole("checkbox"),
  ).toHaveCount(0);

  const tasks = async () => (await w.tasks()).length;
  /** Presses one button and says what it asked of Zalo: at most one thing, of one person. */
  const press = async (what: string, act: () => Promise<unknown>) => {
    const [calls, placed] = [w.zalo.calls.length, await tasks()];
    await act();
    await w.asked(2);
    expect(
      (await tasks()) - placed,
      `${what}: more than one task for one press`,
    ).toBeLessThanOrEqual(1);
    const made = w.zalo.calls.slice(calls);
    expect(made.length, `${what}: more than one call for one press`).toBeLessThanOrEqual(1);
    return made;
  };
  const names = (await page
    .locator("[data-listing]")
    .filter({ visible: true })
    .getByRole("button")
    .evaluateAll((found) => found.map((one) => one.getAttribute("aria-label")))) as string[];
  expect(
    names.filter((name) => name.startsWith("Nhắn")),
    "not every owner has a button",
  ).toHaveLength(all.length);
  for (const name of names)
    await press(name, async () => {
      await openToday(page);
      await page.getByRole("button", { name, exact: true }).click();
      await expect(drawer(page)).toBeVisible();
    });

  const reached: unknown[] = [];
  for (const of of all) {
    await openToday(page);
    await openAsk(page, of);
    const inside = (await drawer(page)
      .getByRole("button")
      // Nobody can press an inert button: the scroller's is one while the last words are in sight.
      .evaluateAll((found) =>
        found.filter((one) => !one.closest("[inert]")).map((one) => one.textContent?.trim()),
      )) as string[];
    for (const name of inside.filter((one) => one && one !== "Đóng" && one !== "Ghi cuộc gọi")) {
      await openToday(page);
      await openAsk(page, of);
      if (name.startsWith("Gửi")) await askBox(page).fill(`${QUESTION} ${of.code}`);
      const made = await press(`${name} for ${of.name}`, () =>
        drawer(page).getByRole("button", { name, exact: true }).click(),
      );
      for (const call of made) {
        const who = call["to"] ?? call["phone"];
        expect([of.user, of.phone], `${name} for ${of.name} reached somebody else`).toContain(who);
        reached.push(who);
      }
    }
  }
  // The same count says one for each owner somebody pressed for.
  expect(new Set(reached).size, "nothing was reached by any press").toBeGreaterThanOrEqual(
    all.length,
  );
});

scene("E4 · hai lần hỏi hai căn là hai tin", 300_000, async (page, w) => {
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  const b = await ownerOf(w, "B", 2, "S2 03.11");
  w.startService();
  await w.connect();
  await wroteBefore(w, a);
  await wroteBefore(w, b);
  const quiet = w.zalo.calls.length;
  await enterToday(page, w.D.email);
  await askFor(page, a, "câu cho A");
  await askFor(page, b, "câu cho B");
  await arrived(w, page, a);
  await arrived(w, page, b);
  expect(w.zalo.calls.slice(quiet).map((call) => [call["to"], call["text"]])).toEqual([
    [a.user, "câu cho A"],
    [b.user, "câu cho B"],
  ]);
  await expect(writeOn(page, a)).toBeVisible();
});
