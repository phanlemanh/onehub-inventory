// Row ZL-4 (so-co-zalo-va-ket-ban, eval E5), signed in, on the lane's Postgres, with the real service in front of the fake Zalo:
// how an invitation ends. The sentences are those of the state table, written by hand. An answer nobody can read is
// never told as «not gone», and never sent again before somebody has looked. Test data only: «[Tên]» and 0900 000 0xx.
import { randomUUID } from "node:crypto";

import { expect, test, type Page } from "@playwright/test";

import type { FakeAnswer } from "../support/fake-zalo-server";
import { signInWithCode } from "./dang-nhap-vai";
import { another, door } from "./hop-thu-san";
import {
  FRIEND,
  greet,
  greeting,
  INVITE,
  inResult,
  LOOK,
  lookUp,
  MARK,
  NOT_FRIEND,
  openUnit,
  peopleWorld,
  result,
  sendAsItIs,
  SOON,
} from "./ket-ban-san";
import { until } from "./zalo-san";

const REFUSED = "Chưa đi: Zalo từ chối lời mời này.";
const UNCLEAR = "Chưa rõ lời mời đã đi chưa. Tìm trên Zalo để biết trước khi mời lại.";
const GREETING = "Chào chị, em xin kết bạn ạ.";

const at = peopleWorld();

/** Found, greeted and sent, the invitation ending as `how`. */
async function invite(
  page: Page,
  who: { listing: string; zalo: string },
  how: FakeAnswer,
): Promise<void> {
  await lookUp(page, who);
  at.w.zalo.answerNext(how);
  await greet(page, GREETING);
}

/** The door itself, past the screen: no second invitation before somebody has looked again. */
async function doorRefuses(page: Page, who: { user: string }): Promise<void> {
  const before = at.asked("ask-friend").length;
  const [talk] = await at.w.rows<{ id: string }>(
    "select id from conversations where company_id = $1 and zalo_user = $2",
    [at.w.companyId, who.user],
  );
  const answer = await door(page, "POST", "/invitations", {
    ...{ requestId: randomUUID(), conversationId: talk!.id, greeting: GREETING },
  });
  expect(answer, "invited before anybody looked").toMatchObject({
    ...{ status: 409, body: { why: "look-first" } },
  });
  expect(at.asked("ask-friend")).toHaveLength(before);
}

test("Zalo's own numbers: 225 and 222 are friends already, 215 is a refusal that keeps the greeting, any other is unclear", async ({
  page,
}) => {
  await signInWithCode(page, at.w.D.email);
  for (const [n, code] of [
    [41, 225],
    [42, 222],
  ] as const) {
    const who = await at.person(n);
    await invite(page, who, { refuse: code });
    await expect(result(page), `${code}`).toContainText(FRIEND, { timeout: 15_000 });
    await expect(result(page).getByRole("button")).toHaveCount(0);
  }
  const blocked = await at.person(43);
  await invite(page, blocked, { refuse: 215 });
  await expect(result(page)).toContainText(REFUSED, { timeout: 15_000 });
  await expect(greeting(page)).toHaveValue(GREETING);

  const strange = await at.person(44);
  await invite(page, strange, { refuse: 999 });
  await expect(result(page), "unknown code reported as refused").toContainText(UNCLEAR, {
    timeout: 15_000,
  });
  await expect(result(page)).not.toContainText("Chưa đi");
  await doorRefuses(page, strange);
  expect(at.w.output(), "a code nobody knows is not in the log").toContain("999");
  expect(at.asked("ask-friend").map((c) => c["to"])).toEqual([
    "nguoi-41",
    "nguoi-42",
    "nguoi-43",
    "nguoi-44",
  ]);
});

test("no answer: unclear after a minute for everybody, invited again only after a colleague has looked", async ({
  page,
  browser,
}) => {
  const who = await at.person(45);
  // E keeps a unit of the same owner.
  const theirs = await at.w.unit(at.w.E, "MAU-0399", [who.contact]);
  await signInWithCode(page, at.w.D.email);
  await invite(page, who, "silence");
  await until(() => at.asked("ask-friend").length === 1, "the invitation never went out");
  await expect(inResult(page, "Đang gửi…")).toBeVisible();
  await at.w.pass(61);
  await expect(result(page), "unclear reported as not sent").toContainText(UNCLEAR, {
    timeout: 20_000,
  });
  await expect(inResult(page, INVITE)).toHaveCount(0);
  await doorRefuses(page, who);
  // Only the database's clock moved: the service still waits for that answer, and would for its own minute.
  await at.w.kill(at.w.services[0]!);
  at.w.startService();
  await at.w.asked(2);
  await at.w.ready();

  const colleague = await another(browser, page, at.w.E.email);
  await openUnit(colleague, theirs);
  await expect(result(colleague)).toContainText(UNCLEAR);
  await expect(inResult(colleague, INVITE)).toHaveCount(0);
  await inResult(colleague, LOOK).click();
  await expect(result(colleague)).toContainText(NOT_FRIEND, SOON);
  expect(at.asked("ask-friend"), "sent again by itself").toHaveLength(1);
  await inResult(colleague, INVITE).click();
  await sendAsItIs(result(colleague));
  await expect(result(colleague)).toContainText(MARK, { timeout: 15_000 });
  expect(at.asked("ask-friend")).toHaveLength(2);

  // D reads who invited, and may not invite a second time.
  await openUnit(page, who.listing);
  await expect(result(page)).toContainText(at.w.E.name);
  await expect(inResult(page, INVITE)).toHaveCount(0);
  await colleague.context().close();
});
