// Row ZL-4 (so-co-zalo-va-ket-ban, evals E1 and E9), signed in, on the lane's Postgres, with the real service in front of the
// fake Zalo: many lookups at once wait for their turn, and one press is one person (SP-3): after an invitation the next
// owner is neither looked up nor greeted by itself.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { door } from "./hop-thu-san";
import {
  cell,
  greet,
  greeting,
  lookUp,
  MARK,
  openContacts,
  openUnit,
  panel,
  peopleWorld,
  result,
  SOON,
} from "./ket-ban-san";

const at = peopleWorld();

test("five lookups asked at the same moment: each answered once, the last within fifteen seconds", async ({
  page,
}) => {
  const people = [];
  for (const n of [94, 95, 96, 97, 98]) people.push(await at.person(n));
  await signInWithCode(page, at.w.D.email);
  await openUnit(page, people[0]!.listing);
  const from = Date.now();
  const tasks = await Promise.all(
    people.map((who) =>
      door(page, "POST", "/lookups/contact", {
        requestId: crypto.randomUUID(),
        contactId: who.contact,
      }),
    ),
  );
  for (const task of tasks) expect(task.body["taskId"], task.text).toBeTruthy();
  await expect
    .poll(
      async () => (await at.w.tasks("find-user")).filter((task) => task.state === "done").length,
      { timeout: 15_000, message: "the last one waited too long" },
    )
    .toBe(5);
  expect(Date.now() - from).toBeLessThan(15_000);
  expect(
    at
      .asked("find-user")
      .map((c) => c["phone"])
      .sort(),
    "one press, one lookup",
  ).toEqual(people.map((who) => who.phone));
});

test("one invited: nobody else is looked up or greeted by itself, and the contacts have no way to pick many", async ({
  page,
}) => {
  const first = await at.person(94);
  const next = await at.person(95);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, first);
  await greet(page);
  await expect(result(page)).toContainText(MARK, SOON);
  await openUnit(page, next.listing);
  await expect(greeting(page), "a greeting box opened for the next person").toHaveCount(0);
  await openContacts(page);
  await expect(page.getByRole("gridcell").getByRole("checkbox")).toHaveCount(0);
  await at.w.asked(2);
  expect(at.asked("find-user"), "a lookup when a record opens").toHaveLength(1);
  expect(at.asked("ask-friend")).toHaveLength(1);
});

test("sixty contacts opened, sorted, filtered and walked through ten times: one reading of the list, and nobody is looked up", async ({
  page,
}) => {
  for (let n = 10; n < 70; n += 1) await at.person(n);
  const before = await at.w.rows<{ n: number }>(
    "select count(*)::int as n from messaging_tasks where company_id = $1",
    [at.w.companyId],
  );
  await signInWithCode(page, at.w.D.email);
  const doors: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/api/v1/messaging/")) doors.push(`${request.method()} ${pathname}`);
  });
  await openContacts(page);
  const head = page.getByRole("columnheader", { name: /Zalo/ });
  await head.getByRole("button", { name: /Zalo/ }).first().click();
  await page.getByRole("menuitem", { name: "Tăng dần" }).click();
  await expect(head).toHaveAttribute("aria-sort", "ascending");
  await head.locator('[data-slot="popover-trigger"]').click();
  await page.getByRole("option", { name: "Chưa tìm", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(cell(page, "Chưa tìm").first()).toBeVisible();
  await page
    .getByText(/^\[Tên\] Chủ \d\d$/)
    .first()
    .click();
  const seen = new Set<string>();
  const name = async () => (await panel(page).innerText()).match(/\[Tên\] Chủ \d\d/)![0];
  seen.add(await name());
  for (let step = 1; step <= 10; step += 1) {
    await panel(page).locator('[aria-label="Sau"]').first().click();
    await expect.poll(async () => seen.has(await name()), `step ${step}`).toBe(false);
    seen.add(await name());
  }
  expect(seen.size).toBe(11);
  await at.w.asked(2);
  expect(
    doors.filter((door) => /lookups|invitations|relations|tasks/.test(door)),
    "one read per row, or a lookup without a press",
  ).toEqual([]);
  const after = await at.w.rows<{ n: number }>(
    "select count(*)::int as n from messaging_tasks where company_id = $1",
    [at.w.companyId],
  );
  expect(after, "a task nobody pressed for").toEqual(before);
  expect(at.asked("find-user")).toEqual([]);
  expect(at.asked("ask-friend")).toEqual([]);
});
