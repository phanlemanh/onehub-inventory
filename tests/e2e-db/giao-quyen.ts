// Each work of the inbox belongs to the roles the owner chose (row ZL-3, E2): at the doors, on the screen, and as far as the
// fake Zalo. The table is tests/support/giao-bang-quyen.ts. A reply counts as open only when Zalo was called once.
import { randomUUID } from "node:crypto";

import { expect, type Browser, type Page, type Locator } from "@playwright/test";

import { findPerson, nowhereElse, typeKeys } from "../e2e/ban-phim";
import {
  besideOf,
  CELLS,
  may,
  PEOPLE,
  TALKS,
  type Talk,
  type Who,
} from "../support/giao-bang-quyen";
import {
  assignmentOf,
  charge,
  type Crew,
  give as giveTo,
  hidden,
  into,
  letGo,
  openTalk,
  pagesOf,
  type Scenes,
  SEEN_MS,
  writes,
  written,
} from "./giao-san";
import { box, door, entryOf, honest, openInbox, PHONE, send, tab, unitsOf } from "./hop-thu-san";
import { button, until } from "./zalo-san";

const NO_SUCH = "Không có cuộc trò chuyện này";
const TALK_NAMES = Object.keys(TALKS) as Talk[];

export const SCENES: Scenes = {};
const scene = into(SCENES);

type Owner = { user: string; phone: string; contactId: string; id: string; said: string };
type Stage = { w: Crew; owners: Record<Talk, Owner>; pages: Record<Who, Page>; F: string };

/** Four owners who wrote, six people signed in, and one conversation given to F by the team lead through the door. */
async function stage(w: Crew, page: Page, browser: Browser): Promise<Stage> {
  const keeper = { kept: w.D, given: w.D, nobody: w.D, theirs: w.E };
  const owners = {} as Record<Talk, Owner>;
  for (const [n, talk] of TALK_NAMES.entries()) {
    const known = await w.known(talk, n + 1, TALKS[talk][0], keeper[talk]);
    owners[talk] = { ...known, id: "", said: `chuoi-cua-${talk}` };
    if (talk === "nobody") await letGo(w, known.listing);
  }
  await letGo(w, await w.unit(w.D, TALKS.given[1], [owners.given.contactId]));
  w.startService();
  await w.connect();
  for (const { user, said } of Object.values(owners)) w.zalo.message({ from: user, text: said });
  for (const of of Object.values(owners)) {
    await until(async () => (await w.entries(of.contactId)).length === 1, "message lost", SEEN_MS);
    const [row] = await w.rows<{ id: string }>(
      "select id from conversations where contact_id = $1",
      [of.contactId],
    );
    of.id = row!.id;
  }

  const { D, E, F, K, G, Q } = w;
  const pages: Record<Who, Page> = await pagesOf(browser, page, { D, E, F, K, G, Q });
  await give({ w, owners, pages, F: F.id }, "G", "given", F.id);
  return { w, owners, pages, F: F.id };
}

const give = ({ w, owners, pages }: Stage, who: Who, talk: Talk, to: string | null) =>
  giveTo(pages[who], w, owners[talk].id, to);

const runs = (name: string, ms: number, run: (s: Stage) => Promise<void>) =>
  scene(name, ms, async (page, w, browser) => {
    const s = await stage(w, page, browser);
    await run(s);
    for (const who of PEOPLE) if (who !== "D") await s.pages[who].context().close();
  });

runs("E2 · mỗi việc ở cửa đúng bảng", 420_000, async (s) => {
  const { w, owners, pages } = s;
  // The number of the last line: lines are numbered over the whole database, never from one in each conversation.
  const seqOf = async (talk: Talk) => Number((await w.entries(owners[talk].contactId)).at(-1)!.seq);
  let ran = 0;
  const texts: string[] = [];

  // The refused ones first, so that nothing the open ones write hides a write of theirs.
  const inOrder = [...CELLS].sort(
    (a, b) => Number(may(a.who, a.work, a.talk)) - Number(may(b.who, b.work, b.talk)),
  );
  for (const { who, work, talk } of inOrder) {
    const open = may(who, work, talk);
    const cell = `${who} ${work} ${talk}`;
    const { id, contactId, said } = owners[talk];
    const at = `/conversations/${id}`;
    const words = `${work}-${who}-${talk}-${randomUUID().slice(0, 8)}`;
    const before = open ? null : await written(w);
    ran += 1;
    // Whoever may do nothing in the inbox is refused as such; whoever may, but not here, is not told that it exists.
    const refused = (status: number) =>
      expect(who === "K" ? [403] : [403, 404], `${cell} went through`).toContain(status);
    switch (work) {
      case "view": {
        const [one, list] = [
          await door(pages[who], "GET", `/inbox/${contactId}`),
          await door(pages[who], "GET", "/inbox"),
        ];
        if (open) {
          expect(one.status, cell).toBe(200);
          expect([...(one.body["units"] as string[])].sort(), `${cell}: units beside it`).toEqual(
            [...besideOf(who, talk)].sort(),
          );
          expect(list.text, cell).toContain(said);
          for (const seen of [one.text, list.text])
            expect(seen, `${cell}: a phone number`).not.toContain(owners[talk].phone.slice(1));
        } else {
          refused(one.status);
          for (const seen of [one.text, list.text]) expect(seen, cell).not.toContain(said);
        }
        break;
      }
      case "reply": {
        const body = { requestId: randomUUID(), text: words };
        const { status } = await door(pages[who], "POST", `${at}/messages`, body);
        if (!open) refused(status);
        else {
          expect(status, cell).toBe(200);
          texts.push(words);
        }
        break;
      }
      case "note": {
        const body = { requestId: randomUUID(), text: words };
        const { status } = await door(pages[who], "POST", `${at}/notes`, body);
        if (!open) refused(status);
        else {
          expect(status, cell).toBe(200);
          const note = (await w.entries(contactId)).find((e) => e.text === words);
          expect(note, cell).toMatchObject({ kind: "note" });
        }
        break;
      }
      case "done": {
        for (const status of ["done", "open"] as const) {
          const body = { status, seenSeq: await seqOf(talk) };
          const said = await door(pages[who], "PATCH", at, body);
          if (!open) refused(said.status);
          else {
            expect(said.status, `${cell}: ${said.text}`).toBe(200);
            const [now] = await w.rows("select status from conversations where id = $1", [id]);
            expect(now, cell).toEqual({ status });
          }
        }
        break;
      }
      case "assign": {
        if (open) {
          await give(s, who, talk, w.E.id);
          await give(s, who, talk, talk === "given" ? s.F : null);
        } else {
          const body = { requestId: randomUUID(), to: w.E.id, seen: await assignmentOf(w, id) };
          refused((await door(pages[who], "POST", `${at}/assignment`, body)).status);
          refused((await door(pages[who], "GET", "/conversations/assignees")).status);
        }
        break;
      }
      case "find": {
        const body = { requestId: randomUUID(), contactId, phone: 0 };
        const said = await door(pages[who], "POST", "/find", body);
        if (open) expect(said, cell).toMatchObject({ status: 200, body: { found: true } });
        else refused(said.status);
        break;
      }
    }
    if (before) expect(await written(w), `${cell} wrote something`).toEqual(before);
  }
  expect(ran).toBe(6 * 4 * PEOPLE.length);

  await until(
    async () => w.calls("send-text").length >= texts.length,
    "accepted message never left",
    180_000,
  );
  const sent = w.calls("send-text").map((call) => call["text"]);
  expect([...sent].sort(), "accepted message never left").toEqual([...texts].sort());
  expect(w.calls("find-user"), "found once is enough").toHaveLength(0);
});

runs("E2 · mỗi vai trên màn đúng bảng", 420_000, async ({ owners, pages }) => {
  for (const who of PEOPLE)
    for (const talk of TALK_NAMES) {
      const page = pages[who];
      const cell = `${who} ${talk}`;
      const { contactId, said } = owners[talk];
      if (who === "K") {
        await page.goto(`/inbox/${contactId}`);
        await expect(page.getByText("Không đủ quyền").first(), cell).toBeVisible({
          timeout: SEEN_MS,
        });
      } else await openInbox(page, owners[talk]);

      const chooser = charge(page);
      const works = [
        box(page),
        button(page, "Gửi"),
        tab(page, "Ghi chú nội bộ"),
        button(page, "Xong"),
      ];
      if (!may(who, "view", talk)) {
        if (who !== "K")
          await expect(page.getByText(NO_SUCH).first(), cell).toBeVisible({ timeout: SEEN_MS });
        for (const work of [...works, chooser, entryOf(page, said)])
          await expect(work, `${cell}: something to press or read`).toHaveCount(0);
        continue;
      }
      await expect(entryOf(page, said), cell).toBeVisible();
      for (const work of works) await expect(work, `${cell}: no way to do it`).toBeVisible();
      await expect(chooser, `${cell}: who may give it`).toHaveCount(
        may(who, "assign", talk) ? 1 : 0,
      );
      const beside = unitsOf(page).getByRole("listitem");
      await expect(beside, `${cell}: units beside it`).toHaveCount(besideOf(who, talk).length);
      for (const code of besideOf(who, talk))
        await expect(beside.filter({ hasText: code }), `${cell}: ${code}`).toHaveCount(1);
    }
});

runs("E2 · số đã đổi: ai tìm lại được, ai phải nhờ", 300_000, async ({ w, owners, pages }) => {
  const { given } = owners;
  const phone = PHONE(41);
  await w.renumber(given.contactId, phone);
  w.zalo.addPerson({ user: given.user, phone, shows: phone });
  for (const who of ["F", "Q"] as const) {
    await openInbox(pages[who], given);
    await expect(
      pages[who].getByText("Số của chủ nhà đã đổi. Nhờ Trưởng nhóm tìm lại.").first(),
      `${who} is not told whom to ask`,
    ).toBeVisible();
    await expect(button(pages[who], "Tìm trên Zalo"), "assignee can invite").toHaveCount(0);
    await expect(button(pages[who], "Gửi")).toHaveCount(0);
  }
  await openInbox(pages.G, given);
  await expect(
    pages.G.getByText("Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi gửi.").first(),
  ).toBeVisible();
  await expect(button(pages.G, "Gửi")).toHaveCount(0);
  await button(pages.G, "Tìm trên Zalo").click();
  // The box to write in is there while the conversation is locked, too: only «Gửi» says that it is open again.
  await expect(button(pages.G, "Gửi"), "lead refused by the still-allowed check").toBeVisible({
    timeout: SEEN_MS,
  });
  expect(w.calls("find-user"), "one press, one lookup").toHaveLength(1);
  for (const who of ["F", "Q"] as const) {
    await openInbox(pages[who], given);
    await expect(button(pages[who], "Gửi"), `${who} is still locked out`).toBeVisible();
  }
});

runs("E2 · người gửi thấy kết cục của tin mình", 420_000, async ({ w, owners, pages }) => {
  const ends = [
    ["accept", null, "Đã chuyển"],
    ["refuse", { refuse: 221 }, "Chưa đi: Zalo từ chối tin này."],
    [
      "silence",
      "silence",
      "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.",
    ],
  ] as const;
  // The team lead writes to somebody nobody knows yet, who has no contact and no number of theirs to show.
  const x = hidden(w, "zalo-x", PHONE(42));
  const unknown = await writes(w, x.user, "chuoi-cua-X");
  const people = [
    { who: "Q", id: owners.kept.id, contactId: owners.kept.contactId, phone: owners.kept.phone },
    { who: "F", id: owners.given.id, contactId: owners.given.contactId, phone: owners.given.phone },
    { who: "G", id: unknown, contactId: undefined, phone: x.phone },
  ] as const;
  for (const { who, id, contactId, phone } of people) {
    const page = pages[who];
    const open = () => (contactId ? openInbox(page, { contactId }) : openTalk(page, id));
    await open();
    for (const [name, how, said] of ends) {
      if (how) w.zalo.answerNext(how);
      const text = `ket-cuc-${who}-${name}`;
      await send(page, text);
      await expect(entryOf(page, text), `${who}: ${name}`).toContainText(said, { timeout: 60_000 });
      expect(w.calls("send-text").filter((c) => c["text"] === text)).toHaveLength(1);
    }
    if (contactId) await honest(w, contactId);
    await open();
    for (const [name, , said] of ends)
      await expect(
        entryOf(page, `ket-cuc-${who}-${name}`),
        "outcome lost after reload",
      ).toContainText(said);
    for (const seen of [
      (await door(page, "GET", contactId ? `/inbox/${contactId}` : `/conversations/${id}`)).text,
      await page.locator('[data-slot="fill-frame"]').innerText(),
    ])
      expect(seen, `${who}: a phone number`).not.toContain(phone.slice(1));
  }
});

runs("E2 · người được giao gửi được, tin tới Zalo", 240_000, async ({ w, owners, pages }) => {
  await openInbox(pages.F, owners.given);
  await send(pages.F, "tra-loi-cua-F");
  await expect(entryOf(pages.F, "tra-loi-cua-F"), "accepted message never left").toContainText(
    "Đã chuyển",
    { timeout: SEEN_MS },
  );
  expect(w.calls("send-text").map((call) => call["text"])).toEqual(["tra-loi-cua-F"]);
});

/** What the keyboard of a phone covers at the most, of a screen 800 high. */
const PHONE_KEYBOARD = 336;
scene("E2 · gõ tên thì không giao cho ai", 300_000, async (page, w, browser) => {
  const a = await w.known("A", 1, "SA5 12.08");
  w.startService();
  await w.connect();
  const id = await writes(w, a.user, "chuoi-cua-A");
  const { G } = await pagesOf(browser, page, { G: w.G });
  await giveTo(G, w, id, w.F.id);
  const given = await assignmentOf(w, id);
  const pressed: string[] = [];
  G.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith("/assignment"))
      pressed.push(request.postData() ?? "");
  });
  const search = findPerson(G);
  const nobody = G.getByRole("option", { name: "Không giao cho ai" });
  /** Opens the list, and waits until the letters and the names are there: a letter typed sooner is lost. */
  const openNames = async (at: string) => {
    await charge(G).click();
    await expect(search, at).toBeFocused();
    await expect(nobody, at).toBeVisible();
  };

  for (const [width, height] of [
    [1440, 900],
    [360, 800],
  ] as const) {
    await G.setViewportSize({ width, height });
    await openTalk(G, id);
    // Somebody who is there, then three nobody is called: «Kho» begins «Không giao cho ai», the other two have marks and spaces.
    for (const name of [w.E.name, "Khoa B", "Đỗ Ân B", "[Tên] Ẩn Danh"]) {
      const at = `${width}, «${name}»`;
      await openNames(at);
      await typeKeys(G, name);
      await expect(search, `${at}: letters are lost`).toHaveValue(name);
      await nowhereElse(G);
      expect(pressed, `${at}: given by typing`).toEqual([]);
      if (name === w.E.name) {
        const row = G.getByRole("option", { name });
        const list = (await G.locator('[data-slot="combobox-content"]').boundingBox())!;
        expect(list.x, `${at}: the list leaves the screen`).toBeGreaterThanOrEqual(0);
        expect(list.x + list.width, `${at}: the list leaves the screen`).toBeLessThanOrEqual(width);
        await expect(row, at).toHaveAttribute("data-highlighted", "");
        if (width === 360)
          for (const seen of [search, row]) {
            const { y, height: tall } = (await seen.boundingBox())!;
            expect(y + tall, `${at}: under the keyboard of the phone`).toBeLessThanOrEqual(
              height - PHONE_KEYBOARD,
            );
          }
        await G.keyboard.press("Escape");
      } else await G.keyboard.press("Enter");
      await expect(search, `${at}: the list is still open`).toHaveCount(0);
      expect(pressed, `${at}: given by Enter with nobody in the list`).toEqual([]);
    }
    // Enter right after it opened, and with several left: nobody was gone to, so nobody is given it.
    await openNames(`${width}`);
    await G.keyboard.press("Enter");
    await expect(search, `${width}: the list is still open`).toHaveCount(0);
    expect(pressed, `${width}: given by Enter right after the list opened`).toEqual([]);
    await openNames(`${width}`);
    await typeKeys(G, "[Tên]");
    await expect(nobody).toHaveCount(0);
    expect(await G.getByRole("option").count(), `${width}: several are left`).toBeGreaterThan(1);

    // The mouse lies still over the list, and the names move under it as they are fewer.
    const lit = G.locator('[role="option"][data-highlighted]');
    await search.fill("");
    const second = (await G.getByRole("option").nth(1).boundingBox())!;
    await G.mouse.move(second.x + 20, second.y + second.height / 2, { steps: 3 });
    await expect(lit, `${width}: a mouse that moves there lights a name`).toHaveCount(1);
    await typeKeys(G, "[Tên]");
    await expect(nobody).toHaveCount(0);
    await G.waitForTimeout(300);
    await expect(lit, `${width}: lit by a mouse that lies still`).toHaveCount(0);

    // The letters are marked with the mouse, which is let go over a name; then pressed on one name and let go on another.
    const middle = async (of: Locator) => {
      const { x, y, width: wide, height: tall } = (await of.boundingBox())!;
      return [x + wide / 2, y + tall / 2] as const;
    };
    const rowOf = (name: string) => G.getByRole("option", { name });
    for (const from of [search, rowOf(w.F.name)]) {
      await G.mouse.move(...(await middle(from)));
      await G.mouse.down();
      const [x, y] = await middle(rowOf(w.E.name));
      await G.mouse.move(x, y, { steps: 6 });
      // Pressed on a name, the browser tells of no moving until it is let go, so only a mouse pressed elsewhere lights the way.
      if (from === search) await expect(rowOf(w.E.name)).toHaveAttribute("data-highlighted", "");
      await G.mouse.up();
      expect(pressed, `${width}: given by letting go of the mouse`).toEqual([]);
      await expect(search, `${width}: letting go closed the list`).toBeVisible();
      await G.mouse.move(x + 6, y, { steps: 3 });
      await expect(rowOf(w.E.name), `${width}: a mouse that goes to a name`).toHaveAttribute(
        "data-highlighted",
        "",
      );
      expect(pressed, `${width}: given by going there`).toEqual([]);
    }
    await G.keyboard.press("Escape");
    await expect(search).toHaveCount(0);

    // What the browser fills into a box nobody sees.
    await charge(G).focus();
    const filled = await G.evaluate((name) => {
      const boxes = [...document.querySelectorAll<HTMLInputElement>('input[aria-hidden="true"]')];
      const put = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
      for (const box of boxes) {
        put.call(box, name);
        for (const kind of ["input", "change"])
          box.dispatchEvent(new Event(kind, { bubbles: true }));
      }
      return boxes.length;
    }, w.E.name);
    expect(filled, "no box the browser could fill").toBeGreaterThan(0);
    expect(pressed, `${width}: given by the browser`).toEqual([]);

    await openNames(`${width}`);
    await typeKeys(G, "Khoa B");
    await expect(G.getByText("Không có ai tên như vậy."), `${width}`).toBeVisible();
    await expect(G.getByRole("option"), `${width}`).toHaveCount(0);
    await G.keyboard.press("Escape");
    await expect(search).toHaveCount(0);

    // A window so low that the names have to be scrolled: the mouse lights the first, then only its wheel turns.
    await G.setViewportSize({ width, height: 320 });
    await openNames(`${width}, a low window`);
    const names = G.locator('[data-slot="combobox-list"]');
    const away = await names.evaluate((el) => el.scrollHeight - el.clientHeight);
    const first = G.getByRole("option").first();
    const at = (await first.boundingBox())!;
    expect(away, `${width}: the names do not have to be scrolled`).toBeGreaterThan(at.height);
    await G.mouse.move(at.x + 20, at.y + at.height / 2, { steps: 3 });
    await expect(first, `${width}: a mouse that moves there lights a name`).toHaveAttribute(
      "data-highlighted",
      "",
    );
    await G.mouse.wheel(0, away);
    await expect.poll(() => names.evaluate((el) => el.scrollTop)).toBeGreaterThan(at.height);
    await expect(
      first,
      `${width}: the light stays on a name that is wheeled away`,
    ).not.toHaveAttribute("data-highlighted", "");
    expect(pressed, `${width}: given by the wheel`).toEqual([]);
    await G.keyboard.press("Escape");
    await expect(search).toHaveCount(0);
  }
  expect(await assignmentOf(w, id), "given without a word on the screen").toBe(given);
});
