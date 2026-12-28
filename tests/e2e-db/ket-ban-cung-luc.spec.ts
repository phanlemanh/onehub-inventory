// Row ZL-4 (so-co-zalo-va-ket-ban, AC-4, eval E4), signed in, on the lane's Postgres, with the real service in front of the
// fake Zalo: two agents who keep a unit of the same owner press «Gửi lời mời» at the same moment, one on the inventory and one
// on the contacts, twenty times, each time for an owner of its own and on a day of its own. Zalo is asked once each time.
// Four times in a test, so that none of them is long.
import { expect, test, type Page } from "@playwright/test";

import { readFirst } from "../e2e/dung-yen";
import { signInWithCode } from "./dang-nhap-vai";
import { another } from "./hop-thu-san";
import {
  greeting,
  INVITE,
  inResult,
  lookUp,
  MARK,
  NOT_FRIEND,
  openContact,
  peopleWorld,
  result,
  SEND,
  SOON,
} from "./ket-ban-san";

const at = peopleWorld();
const IN_A_TEST = 4;
/** The whole line of the mark: the day and who did it. */
const markOn = async (screen: Page) =>
  /^Đã mời kết bạn .*$/m.exec(await result(screen).innerText())?.[0];

for (const first of [1, 5, 9, 13, 17])
  test(`both send at the same moment, times ${first} to ${first + IN_A_TEST - 1} of twenty: one invitation each time, and both screens read the same mark`, async ({
    page,
    browser,
  }) => {
    await signInWithCode(page, at.w.D.email);
    const colleague = await another(browser, page, at.w.E.email);
    const screens = [page, colleague];
    const invited: string[] = [];
    for (let time = first; time < first + IN_A_TEST; time += 1) {
      await test.step(`time ${time}`, async () => {
        if (invited.length) await at.later(24 * 60 * 60);
        const who = await at.person(10 + time);
        await at.w.unit(at.w.E, `MAU-05${10 + time}`, [who.contact]);
        await lookUp(page, who);
        await openContact(colleague, who.name);
        await expect(result(colleague)).toContainText(NOT_FRIEND);
        for (const screen of screens) {
          await inResult(screen, INVITE).click();
          await greeting(screen).fill("Chào chị, em xin kết bạn ạ.");
        }
        // «Gửi lời mời» may come up under the press on «Kết bạn»: any sooner is still that press. Then both press at once.
        await Promise.all(screens.map(readFirst));
        await Promise.all(screens.map((screen) => inResult(screen, SEND).click()));
        for (const screen of screens) {
          await expect(result(screen), `time ${time}: no mark`).toContainText(MARK, SOON);
          await expect(result(screen).getByRole("button")).toHaveCount(0);
          await expect(screen.locator("body"), `time ${time}: an error is read`).not.toContainText(
            /Chưa đi|Chưa mời được|Chưa rõ lời mời|Có lỗi|thử lại/,
          );
        }
        // The one who came second reads the name of the one who did it, not their own.
        const marks = await Promise.all(screens.map(markOn));
        expect(marks[0], `time ${time}: no day and name`).toMatch(/\d\d\/\d\d · \[Tên\] \S/);
        expect(marks[1], `time ${time}: the screens disagree`).toBe(marks[0]);
        invited.push(who.user);
        expect(
          at.asked("ask-friend").map((call) => call["to"]),
          "two invitations",
        ).toEqual(invited);
      });
    }
    // Nothing more goes out once the service has asked again.
    await at.w.asked(2);
    expect(at.asked("ask-friend"), "two invitations").toHaveLength(IN_A_TEST);
    await colleague.context().close();
  });
