// Row ZL-4 (so-co-zalo-va-ket-ban, eval E12), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: owners looked up and invited one after another from a filtered list, and what the column says of sixty contacts.
import { expect, test, type Page } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import {
  cell,
  filterZalo,
  greet,
  LOOK,
  lookUp,
  MARK,
  openContacts,
  panel,
  peopleWorld,
  result,
  SOON,
} from "./ket-ban-san";

const at = peopleWorld();

test("«Chưa tìm» filtered, then five owners in a row with «Sau»: the record stays open and nobody is skipped", async ({
  page,
}) => {
  const people: Awaited<ReturnType<typeof at.person>>[] = [];
  for (const n of [71, 72, 73, 75, 76]) people.push(await at.person(n));
  // Somebody already invited is not in the filtered list.
  const before = await at.person(74);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, before);
  await greet(page);
  await expect(result(page)).toContainText(MARK, SOON);

  await openContacts(page);
  await filterZalo(page, "Chưa tìm");
  await expect(cell(page, "Chưa tìm")).toHaveCount(5);
  await expect(cell(page, "Đã mời")).toHaveCount(0);

  // The order is the grid's own; each of the five must come up once.
  const names = people.map((who) => who.name);
  const order = (
    await page
      .getByRole("row")
      .filter({ hasText: /\[Tên\] Chủ 7[12356]/ })
      .allInnerTexts()
  ).map((row) => names.find((name) => row.includes(name))!);
  expect([...order].sort()).toEqual(names);
  await page.getByText(order[0]!, { exact: true }).first().click();
  for (const [index, name] of order.entries()) {
    await expect(panel(page)).toContainText(name);
    const who = people.find((one) => one.name === name)!;
    // Zalo takes two seconds: meanwhile the column keeps its word, and once the answer is on the screen it follows at once.
    at.w.zalo.answerNext({ lateMs: 2_000 });
    await panel(page).getByRole("button", { name: LOOK, exact: true }).click();
    await expect(result(page)).toContainText("Đang tìm…");
    await expect(cell(page, "Chưa tìm")).toHaveCount(order.length - index);
    await expect(result(page)).toContainText(who.zalo, SOON);
    await expect(cell(page, "Chưa tìm"), "the column follows within a second").toHaveCount(
      order.length - index - 1,
      { timeout: 1_000 },
    );
    await greet(page);
    await expect(result(page)).toContainText(MARK, SOON);
    // The row has left the filtered list, and the record is still this owner's.
    await expect(panel(page), "the record closed with its row").toContainText(name);
    if (index < order.length - 1) await panel(page).locator('[aria-label="Sau"]').first().click();
  }
  await expect(cell(page, "Chưa tìm")).toHaveCount(0);
  await expect(panel(page).locator('[aria-label="Sau"]').first()).toBeDisabled();
  // One look-up and one invitation each, beside those of the owner invited beforehand.
  expect(
    at
      .asked("find-user")
      .map((c) => c["phone"])
      .slice(1),
  ).toEqual(order.map((name) => people.find((one) => one.name === name)!.phone));
  expect(
    at
      .asked("ask-friend")
      .map((c) => c["to"])
      .slice(1),
  ).toEqual(order.map((name) => people.find((one) => one.name === name)!.user));
});

/** Every word of the column, with the names of the eight owners it stands beside; the dash with those D may not look up. */
const SIXTY: Record<string, readonly number[]> = {
  "Chưa tìm": [1, 2, 3, 4, 5, 6, 7, 8],
  "Chưa kết bạn": [11, 12, 13, 14, 15, 16, 17, 18],
  "Đã mời": [21, 22, 23, 24, 25, 26, 27, 28],
  "Đã là bạn": [31, 32, 33, 34, 35, 36, 37, 38],
  "Không thấy Zalo": [41, 42, 43, 44, 45, 46, 47, 48],
  "Chưa rõ đã mời": [51, 52, 53, 54, 55, 56, 57, 58],
  // Three buyers, three who own nothing yet, three who owned a unit of D, three who own a unit of E.
  "—": [61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72],
};

/**
 * What stands under «Zalo» beside each name, the table gone through once from top to bottom. A machine that draws slowly may
 * miss rows in one go, so whoever asks compares with `expect.poll`; what it asked the server for is counted outside of that.
 */
async function column(page: Page): Promise<Record<string, string>> {
  const header = page.getByRole("columnheader", { name: /Zalo/ });
  return header.evaluate(async (th) => {
    const place = [...th.parentElement!.children].indexOf(th);
    let box: Element | null = th.closest("table");
    while (
      box &&
      !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)
    )
      box = box.parentElement;
    box ??= document.scrollingElement!;
    const drawn = () =>
      new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const said: Record<string, string> = {};
    box.scrollTop = 0;
    for (let at = -1; at !== box.scrollTop; box.scrollTop += box.clientHeight / 2) {
      at = box.scrollTop;
      await drawn();
      for (const row of th.closest("table")!.querySelectorAll("tbody tr")) {
        const name = /\[Tên\] Hàng (\d\d)/.exec(row.textContent!)?.[1];
        if (name) said[name] = row.children[place]!.textContent!.trim();
      }
    }
    return said;
  });
}

test("sixty contacts: each says the word written down for it, twelve a dash, with one reading of the list and none for a row", async ({
  page,
}) => {
  const { w } = at;
  const [channel] = await w.rows<{ id: string; account: string }>(
    "select id, account from messaging_channels where company_id = $1",
    [w.companyId],
  );
  /** How each word comes to be: a person found with this relation, nobody found, or an invitation nobody can answer for. */
  const known = async (word: string, contact: string, n: number) => {
    if (word === "Không thấy Zalo")
      return w.rows(
        `insert into messaging_relations (company_id, contact_id, account, result, looked_at, looked_by)
         values ($1, $2, $3, 'not-found', now(), $4)`,
        [w.companyId, contact, channel!.account, w.D.id],
      );
    const relation = { "Đã mời": "asked", "Đã là bạn": "friend" }[word] ?? "none";
    const [talk] = await w.rows<{ id: string }>(
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
       values ($1, $2, $3, $4, $5) returning id`,
      [w.companyId, channel!.id, channel!.account, `hang-${n}`, contact],
    );
    const ended = word === "Chưa rõ đã mời";
    const [task] = !ended
      ? []
      : await w.rows<{ id: string }>(
          `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id,
                                        zalo_user, state, ended_at)
           values ($1, $2, $3, 'ask-friend', $4, gen_random_uuid(), $5, $6, 'unclear', now()) returning id`,
          [w.companyId, channel!.id, channel!.account, w.D.id, contact, `hang-${n}`],
        );
    await w.rows(
      `insert into messaging_relations (company_id, conversation_id, relation, found_at, looked_at, looked_by,
                                        invited_at, invited_by, invite_task)
       values ($1, $2, $3, now() - interval '1 hour', now() - interval '1 hour', $4,
               case when $5::uuid is not null then now() end, case when $5::uuid is not null then $4::uuid end, $5)`,
      [w.companyId, talk!.id, relation, w.D.id, task?.id ?? null],
    );
  };
  const buyer = async (name: string, phones: string[]) =>
    (
      await w.rows<{ id: string }>(
        `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
         values ($1, $2, '{Buyer}', $3, $3, $4, 'Referral') returning id`,
        [w.companyId, `[Tên] ${name}`, phones[0], w.people.CompanyAdmin.id],
      )
    )[0]!.id;
  const want: Record<string, string> = {};
  for (const [word, numbers] of Object.entries(SIXTY))
    for (const n of numbers) {
      const name = String(n).padStart(2, "0");
      want[name] = word;
      const buys = n > 60 && n <= 63;
      const contact = await (buys ? buyer : w.contact)(`Hàng ${name}`, [`09000001${name}`]);
      if (word !== "—") {
        await w.unit(w.D, `MAU-04${name}`, [contact]);
        if (word !== "Chưa tìm") await known(word, contact, n);
      } else if (n > 66) {
        const listing = await w.unit(n > 69 ? w.E : w.D, `MAU-04${name}`, [contact]);
        if (n <= 69) await w.disown(listing, contact);
      }
    }
  expect(Object.keys(want)).toHaveLength(60);

  await signInWithCode(page, w.D.email);
  const asked: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname === "/contacts" || /^\/api\/v1\/(contacts|messaging)/.test(pathname))
      asked.push(`${request.method()} ${pathname}`);
  });
  await openContacts(page);
  await expect.poll(() => column(page), { timeout: 20_000 }).toEqual(want);
  // The page brings the list and the column with it; going through the sixty rows asked for nothing more.
  expect(asked, "more than one reading of the list, or one for a row").toEqual(["GET /contacts"]);
  expect(at.asked("find-user"), "opening the table looked somebody up").toEqual([]);

  await filterZalo(page, "Chưa tìm");
  await expect
    .poll(async () => Object.keys(await column(page)).sort(), { timeout: 20_000 })
    .toEqual(SIXTY["Chưa tìm"]!.map((n) => String(n).padStart(2, "0")));
});
