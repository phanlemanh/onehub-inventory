// Record don-mot-khoi-mot-kieu (row NQ-C), AC-6, in a real browser on the sample company: the button that saves a call
// keeps its place while its words change («Lưu», «Đúng, lưu giá này», «Đang lưu…») and while the reason of a failed save
// shows. Told to look at the history and save again, a person presses the same spot twice: «Thôi», which drops what was
// typed, may never come to stand there. The sheet from Today and from the record at 360 and 414; the call mode, in the one
// record frame, at 1024 and 1440 (row hom-nay-dung-khung-chung). jsdom lays nothing out and cannot see this.
// The same places also take the real mouse, finger and keys: pressed twice at once, or held, a save that asks about a price
// far from the one before is not answered by that press, and one that fails at once is not sent again by it.
// What turns these red (tests/don-mot-kieu/call-press.test.tsx says the same in jsdom):
// - the price, on the sheet's button: the guard of own-press.ts taken away;
// - the price, with Enter in its box and everywhere in the call mode: a second layer stands there, only the button that
//   confirms ever confirms. Red once the guard is gone AND «Lưu» or Enter confirms what is being asked;
// - a double press on «Bỏ thay đổi?», which stands over the button: the rule of second-press.ts on what a closed box uncovers;
// - Enter held as a save fails: a button that saves is disabled and loses the focus. Red once the guard AND that are gone.
import { test, type Locator, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";

import { dungYen, readFirst } from "./dung-yen";
import { comesUp, expect, pacedFinger, pacedKey, pacedMouse, SLOW, slowed } from "./hai-cu";
import { pageReady, suaTrang } from "./sua-trang";

/** A sample listing on offer, kept by the viewer (ghi-cuoc-goi.spec.ts). */
const KEPT = "4d415500-0001-4000-8000-00000000001a";
/** Far under the sample price: the save asks about it first. */
const FAR_OFF = "1 tỷ";

interface Place {
  widths: readonly string[];
  open(page: Page): Promise<void>;
}

const openRecord = async (page: Page) => {
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
  await page.goto(`/inventory?role=ListAgent&record=${KEPT}`);
  await pageReady(page);
  await page.locator('[data-slot="record-call-open"]').click();
};
const SHEET = '[data-slot="sheet-content"] [data-slot="sheet-footer"]';
/** Where a call is saved: the call mode of the record frame on a computer, the sheet on a phone. */
const atRecordIsMode = (width: string) => width === "1024" || width === "1440";
const atRecord = (page: Page, width: string) => {
  const mode = atRecordIsMode(width);
  return {
    mode,
    place: page.locator(mode ? '[data-slot="call-mode"]' : '[data-slot="sheet-content"]'),
    save: mode
      ? page.locator('[data-slot="call-foot"] [data-slot="call-save"]')
      : page.locator(`${SHEET} button`).last(),
  };
};

/** Today on a computer: the call mode opens in the record frame, and its saves go over HTTP on the sample company too. */
const openToday = async (page: Page) => {
  await page.goto("/?role=ListAgent");
  await pageReady(page);
  await page
    .getByRole("button", { name: /^Ghi cuộc gọi · / })
    .first()
    .click();
};

const PLACES: Record<string, Place> = {
  "ngăn kết quả từ Hôm nay": {
    widths: ["360", "414"],
    open: async (page) => {
      // A tel: link would leave the page: the dial is caught.
      await page.addInitScript(() =>
        document.addEventListener(
          "click",
          (e) => {
            if ((e.target as Element | null)?.closest?.('a[href^="tel:"]')) e.preventDefault();
          },
          true,
        ),
      );
      await page.goto("/?role=ListAgent");
      await pageReady(page);
      await page
        .getByRole("button", { name: /^(Gọi|Chưa có số chủ nhà) · / })
        .first()
        .click();
    },
  },
  "ngăn kết quả từ hồ sơ": { widths: ["360", "414"], open: openRecord },
};

interface Box {
  slot: string | null;
  text: string;
  x: number;
  y: number;
  right: number;
  bottom: number;
}

const boxesOf = (page: Page, foot: string): Promise<Box[]> =>
  page.locator(`${foot} button`).evaluateAll((all) =>
    all.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        slot: el.getAttribute("data-slot"),
        text: el.textContent!,
        x: r.x,
        y: r.y,
        right: r.right,
        bottom: r.bottom,
      };
    }),
  );
/** «Thôi» stands on none of the spots where a save was pressed. */
function clear(when: string, leave: Box, pressed: readonly Box[]) {
  const under = pressed
    .filter(
      (b) => b.x < leave.right && leave.x < b.right && b.y < leave.bottom && leave.y < b.bottom,
    )
    .map((b) => b.text);
  expect(under, `${when}: «Thôi» stands where a save was pressed`).toEqual([]);
}
/**
 * What becomes of each save, one after another, and whether its far-off price is asked about first. Row mot-lan-luu-mot-dong:
 * pressed again after the network was lost it goes at once, the same call over the same price. A refusal keeps nothing, so the
 * press after it is a new one and is asked about again.
 */
const SAVES = [
  { kind: "lost", asks: true },
  { kind: "refused", asks: false },
  { kind: "refused", asks: true },
] as const;

test.describe("nut-luu-dung-cho", () => {
  test.beforeEach(({ page }, info) => slowed(page, info));
  for (const [name, place] of Object.entries(PLACES)) {
    test(name, async ({ page }, info) => {
      test.skip(
        !place.widths.includes(info.project.name),
        `measured at ${place.widths.join(", ")}`,
      );
      let answer: () => void = () => {};
      let lost = true;
      await page.route(/\/api\/v1\/listings\/[^/?]+$/, async (route) => {
        if (route.request().method() !== "PATCH") return route.fallback();
        await new Promise<void>((done) => (answer = done));
        if (lost) return route.abort("connectionreset");
        return route.fulfill({ status: 409, json: { error: "conflict" } });
      });
      await place.open(page);
      await page.getByRole("button", { name: /^Hạ giá/ }).click();
      await page.getByRole("textbox", { name: "Giá mới" }).fill(FAR_OFF);

      const pressed: Box[] = [];
      /** The words of the button that saves now, once «Thôi» is shown to stand clear of every spot pressed so far. */
      const look = async (when: string) => {
        await dungYen(page);
        const [leave, save, ...more] = await boxesOf(page, SHEET);
        expect(more, `${when}: «Thôi» and one button that saves`).toEqual([]);
        expect(leave!.text).toBe(CALL_COPY.cancel);
        expect(save!.bottom - save!.y, `${when}: lower than a finger needs`).toBeGreaterThanOrEqual(
          44,
        );
        pressed.push(save!);
        clear(when, leave!, pressed);
        return save!.text;
      };
      // A press right after something to read came up is not taken: this one is made after reading it.
      const press = async () => {
        await readFirst(page);
        await page.locator(`${SHEET} button`).last().click();
      };

      await look("before the first press");
      for (const { kind, asks } of SAVES) {
        lost = kind === "lost";
        await press();
        if (asks) {
          expect(await look("asked about the price")).toBe(CALL_COPY.confirmPrice);
          await press();
        }
        expect(await look("being saved")).toBe(CALL_COPY.busy);
        answer();
        await expect(page.locator("[data-slot=call-problem]")).toBeVisible();
        expect(await look(kind)).toBe(CALL_COPY.save);
      }
    });
  }

  type Ways = (page: Page, at: ReturnType<typeof atRecord>) => Record<string, () => Promise<void>>;
  const LONG = OWN_PRESS_MS + 200;
  /** Between the two presses of a quick double one. */
  const QUICK = 90;
  const twiceBy = async (page: Page, name: "Space" | "Enter", held = 0) => {
    const press = await pacedKey(page, name);
    await press();
    await press(QUICK, held);
  };
  const keyed = async (page: Page, name: string, held = 0) => {
    await page.keyboard.down(name);
    if (held > 0) await page.waitForTimeout(held);
    await page.keyboard.up(name);
  };
  /** A key held down goes down again and again, past the pause of a second press. */
  const holdEnter = async (page: Page, ms = LONG) => {
    for (let left = ms; left > 0; left -= 50) {
      await page.keyboard.down("Enter");
      await page.waitForTimeout(50);
    }
    await page.keyboard.up("Enter");
  };
  const priceBox = (page: Page) => page.getByRole("textbox", { name: "Giá mới" });
  const byHand: Ways = (page, { save, mode }) => ({
    "Space twice": () => twiceBy(page, "Space"),
    "Space again, held": () => twiceBy(page, "Space", LONG),
    "Enter twice": () => twiceBy(page, "Enter"),
    "Enter, held": () => holdEnter(page),
    // In a box of the call mode Enter alone does nothing: Ctrl and Enter save.
    "Enter in the price, held": async () => {
      await priceBox(page).focus();
      if (mode) await page.keyboard.down("Control");
      await holdEnter(page);
      if (mode) await page.keyboard.up("Control");
    },
    "a double click": async () => {
      const at = await middle(page, save);
      const press = await pacedMouse(page);
      await press(at);
      await press(at, QUICK);
    },
    "a click again, held": async () => {
      const at = await middle(page, save);
      const press = await pacedMouse(page);
      await press(at);
      await press(at, QUICK, LONG);
    },
  });
  /** The middle of the button, where a finger comes down. */
  const middle = async (page: Page, save: Locator) => {
    await dungYen(page);
    const box = (await save.boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const byFinger: Ways = (page, { save }) => ({
    "a double tap": async () => {
      const at = await middle(page, save);
      const press = await pacedFinger(page);
      await press(at);
      await press(at, QUICK);
    },
    "a tap again, held": async () => {
      const at = await middle(page, save);
      const press = await pacedFinger(page);
      await press(at);
      await press(at, QUICK, LONG);
    },
  });

  /** Counts the saves that leave the page; `broken`, each is answered at once with a fault. */
  async function counted(page: Page, broken = false, open = openRecord) {
    let saves = 0;
    await page.route(/\/api\/v1\/listings\/[^/?]+$/, async (route) => {
      if (route.request().method() !== "PATCH") return route.fallback();
      saves += 1;
      return broken ? route.fulfill({ status: 500, json: { error: "fault" } }) : route.fallback();
    });
    await open(page);
    return () => saves;
  }

  async function asksOnce(page: Page, width: string, ways: Ways) {
    const saves = await counted(page);
    const at = atRecord(page, width);
    await page.getByRole("button", { name: /^Hạ giá/ }).click();
    const asked = page.getByRole("button", { name: CALL_COPY.confirmPrice });
    let far = 1;
    for (const [way, go] of Object.entries(ways(page, at))) {
      // Another price takes the question of the one before away, and its pause with it: the next press is a new one.
      await priceBox(page).fill(`1,${far++} tỷ`);
      await expect(asked).toHaveCount(0);
      await at.save.focus();
      await go();
      // Time for a save to leave. The call mode of the sample company saves in the page: its place would be gone.
      await page.waitForTimeout(300);
      expect(saves(), `${way}: one press asked and answered`).toBe(0);
      await expect(at.place, `${way}: one press asked and answered`).toBeVisible();
      await expect(asked, `${way}: nothing was asked`).toBeVisible();
    }
    // Control: a press of its own, made after reading, is taken.
    await readFirst(page);
    await asked.focus();
    await keyed(page, "Space");
    const held = "a press of its own was held back";
    if (at.mode) await expect(at.place, held).toHaveCount(0);
    else await expect.poll(saves, { message: held }).toBe(1);
  }

  const problem = (page: Page) =>
    page.locator('[data-slot="call-problem"], [data-slot="call-failed"]');
  // On the sample company the call mode of the inventory saves in the page, where nothing fails; Today's goes over HTTP.
  const whereItFails = (width: string) =>
    atRecordIsMode(width) ? { open: openToday } : { open: openRecord };

  test("từ hồ sơ: bấm liền hai lần hay giữ phím không tự trả lời câu hỏi giá", async ({
    page,
  }, info) => {
    await asksOnce(page, info.project.name, byHand);
  });
  test("từ hồ sơ: giữ Enter thì lần lưu hỏng ngay không được gửi lại", async ({ page }, info) => {
    const saves = await counted(page, true, whereItFails(info.project.name).open);
    await page.locator('[data-call-choice="keep"]').click();
    await atRecord(page, info.project.name).save.focus();
    await holdEnter(page, 2 * LONG);
    await expect(problem(page)).toBeVisible();
    expect(saves(), "the key held down sent the call again").toBe(1);
  });
  test.describe("bằng ngón tay", () => {
    test.use({ hasTouch: true });
    test("từ hồ sơ: chạm liền hai lần không tự trả lời câu hỏi giá", async ({ page }, info) => {
      await asksOnce(page, info.project.name, byFinger);
    });
    test("từ hồ sơ: chạm lần nữa ngay khi lưu hỏng thì không gửi lại", async ({ page }, info) => {
      const saves = await counted(page, true, whereItFails(info.project.name).open);
      const { save } = atRecord(page, info.project.name);
      await page.locator('[data-call-choice="keep"]').click();
      const at = await middle(page, save);
      const failed = await comesUp(page, "[data-slot=call-problem], [data-slot=call-failed]");
      await (
        await pacedFinger(page)
      )(at);
      // Timed from when the failure came up, not from when the machine gets round to the second tap.
      await (
        await pacedFinger(page, await failed())
      )(at, QUICK);
      await page.waitForTimeout(300);
      expect(saves(), "a second tap sent the call again").toBe(1);
      await readFirst(page);
      await save.tap();
      await expect.poll(saves, { message: "a tap of its own was held back" }).toBe(2);
    });
  });

  // The question about typed words stands over the page: its backdrop, or «Ở lại», is pressed twice, and the second press
  // lands on what the first uncovered. The sheet at 360; the call mode at 1440, from Today and from the record.
  // `leaves`: the save leaves the page as a request. The call mode of the inventory saves in the page for the sample company.
  const UNDER_THE_QUESTION = {
    "ngăn kết quả, 360": { width: "360", open: openRecord, mode: false, leaves: true },
    "chế độ gọi từ Hôm nay, 1440": { width: "1440", open: openToday, mode: true, leaves: true },
    "chế độ gọi, 1440": { width: "1440", open: openRecord, mode: true, leaves: false },
  } as const;
  for (const [name, { width, open, mode, leaves }] of Object.entries(UNDER_THE_QUESTION))
    test(`${name}: bấm liền hai lần lên «Bỏ thay đổi?» không bấm «Lưu» ở dưới`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== width, width);
      test.setTimeout(60_000 * SLOW);
      let writes = 0;
      page.on("request", (r) => {
        const { pathname } = new URL(r.url());
        if (!["GET", "HEAD"].includes(r.method()) && pathname.startsWith("/api/v1/")) writes += 1;
      });
      await open(page);
      const { place, save } = atRecord(page, mode ? "1440" : "360");
      await expect(place).toBeVisible();
      await page.getByRole("button", { name: /^Hạ giá/ }).click();
      await priceBox(page).fill(FAR_OFF);
      await suaTrang(save, (el) =>
        el.addEventListener("click", () => {
          const w = window as unknown as { __pressed?: number };
          w.__pressed = (w.__pressed ?? 0) + 1;
        }),
      );
      const pressed = () =>
        page.evaluate(() => (window as unknown as { __pressed?: number }).__pressed ?? 0);
      const question = page.getByRole("alertdialog", {
        name: FRAME_COPY.discard.title,
        exact: true,
      });
      const stay = question.getByRole("button", { name: FRAME_COPY.discard.stay });

      // From a quick double click to a slow double tap.
      for (const gap of [90, 157, 250, 400])
        for (const on of ["«Lưu»", "«Ở lại»"] as const) {
          await priceBox(page).focus();
          await page.keyboard.press("Escape");
          await expect(question).toBeVisible();
          const { x, y } = await middle(page, on === "«Lưu»" ? save : stay);
          if (on === "«Lưu»")
            expect(
              await page.evaluate(
                ([x, y]) =>
                  document
                    .elementFromPoint(x!, y!)
                    ?.matches("[data-slot$=overlay], [data-slot$=backdrop]"),
                [x, y],
              ),
              "«Lưu» does not stand under the backdrop",
            ).toBe(true);
          const press = await pacedMouse(page);
          await press({ x, y });
          await page.waitForTimeout(gap);
          await press({ x, y }, gap);
          // Long enough for a save that left to be seen, and for the next press to be one of its own.
          await page.waitForTimeout(OWN_PRESS_MS + 100);
          expect(await pressed(), `«Lưu» pressed: on ${on}, ${gap} ms apart`).toBe(0);
          // Saved in the page, no request leaves: its place would be gone.
          await expect(place, `saved: on ${on}, ${gap} ms apart`).toBeVisible();
          if (leaves) expect(writes, `saved: on ${on}, ${gap} ms apart`).toBe(0);
          await expect(question).toHaveCount(0);
          await expect(priceBox(page)).toHaveValue(FAR_OFF);
        }

      const { x, y } = await middle(page, save);
      await page.mouse.click(x, y);
      expect(await pressed(), "a press of its own on «Lưu» is lost").toBe(1);
      const asked = page.getByRole("button", { name: CALL_COPY.confirmPrice });
      await expect(asked).toBeVisible();
      if (leaves) expect(writes).toBe(0);
      // Control: a call that is saved shows on what was watched above.
      await readFirst(page);
      await asked.click();
      const unseen = "a call that is saved is not seen";
      if (leaves) await expect.poll(() => writes, { message: unseen }).toBe(1);
      else await expect(place, unseen).toHaveCount(0);
    });

  // The call mode from Today: its saves leave the page, so the wait, the lost answer and the refusal are real ones. The button
  // that confirms a far-off price stands apart from «Lưu cuộc gọi»: its spot counts too.
  test("chế độ gọi từ Hôm nay", async ({ page }, info) => {
    test.skip(!atRecordIsMode(info.project.name), "the call mode opens on a computer");
    let answer: () => void = () => {};
    let lost = true;
    await page.route(/\/api\/v1\/listings\/[^/?]+$/, async (route) => {
      if (route.request().method() !== "PATCH") return route.fallback();
      await new Promise<void>((done) => (answer = done));
      if (lost) return route.abort("connectionreset");
      return route.fulfill({ status: 409, json: { error: "conflict" } });
    });
    await openToday(page);
    const foot = '[data-slot="call-foot"]';
    const save = page.locator(`${foot} [data-slot="call-save"]`);
    const confirm = page.locator(foot).getByRole("button", { name: CALL_COPY.confirmPrice });
    await page.getByRole("button", { name: /^Hạ giá/ }).click();
    await priceBox(page).fill(FAR_OFF);
    const pressed: Box[] = [];
    /** «Thôi» stands clear of every spot pressed so far, the one that saves now among them. */
    const look = async (when: string, by: "save" | "confirm" = "save") => {
      await dungYen(page);
      const all = await boxesOf(page, foot);
      const next = all.find((b) =>
        by === "save" ? b.slot === "call-save" : b.text === CALL_COPY.confirmPrice,
      );
      expect(next, `${when}: no button to press`).toBeDefined();
      pressed.push(next!);
      clear(
        when,
        all.find((b) => b.slot === "call-cancel")!,
        pressed,
      );
    };
    await look("before the first press");
    for (const { kind, asks } of SAVES) {
      lost = kind === "lost";
      await readFirst(page);
      await save.click();
      if (asks) {
        await expect(confirm).toBeVisible();
        await look("asked about the price", "confirm");
        await readFirst(page);
        await confirm.click();
      }
      await expect(save).toHaveText(CALL_COPY.busy);
      await look("being saved");
      answer();
      await expect(page.locator('[data-slot="call-failed"]')).toBeVisible();
      await look(kind);
      await expect(priceBox(page), `${kind}: what was typed is gone`).toHaveValue(FAR_OFF);
    }
  });

  test("chế độ gọi: nút lưu ở Hôm nay cao bằng nút ấy ở Bảng hàng", async ({ page }, info) => {
    test.skip(!atRecordIsMode(info.project.name), "the call mode opens on a computer");
    const heightAt = async (open: (page: Page) => Promise<void>) => {
      await open(page);
      const save = page.locator('[data-slot="call-foot"] [data-slot="call-save"]');
      await expect(save).toBeVisible();
      await dungYen(page);
      return (await save.boundingBox())!.height;
    };
    const today = await heightAt(openToday);
    // Decision 0051: 28 px in the record frame of a computer, 44 on a phone.
    expect(today, "lower than the frame's buttons").toBeGreaterThanOrEqual(28);
    expect(await heightAt(openRecord), "the two screens differ").toBe(today);
  });

  // The sample company saves at once, so the call mode never waits here: its button is given the words of the wait.
  test("chế độ gọi", async ({ page }, info) => {
    test.skip(
      info.project.name !== "1440",
      "the call mode of the inventory, one width: Today's is measured above",
    );
    await openRecord(page);
    const foot = '[data-slot="call-foot"]';
    await expect(page.locator(foot)).toBeVisible();
    await dungYen(page);
    const boxOf = async (slot: string): Promise<Box> => {
      await dungYen(page);
      const box = (await boxesOf(page, foot)).find((b) => b.slot === slot);
      if (!box) throw new Error(`no ${slot} at the foot`);
      return box;
    };
    const pressed: Box[] = [];
    /** «Thôi» stands clear of every spot pressed so far, the save button's of now among them. */
    const look = async (when: string) => {
      pressed.push(await boxOf("call-save"));
      clear(when, await boxOf("call-cancel"), pressed);
    };
    const press = () => page.locator(`${foot} [data-slot="call-save"]`).click();
    await look("before the first press");
    await page.getByRole("button", { name: /^Hạ giá/ }).click();
    await press();
    await expect(page.locator('[data-slot="call-problem"]')).toBeVisible();
    await look("told that the price is missing");
    await page.getByRole("textbox", { name: "Giá mới" }).fill(FAR_OFF);
    await press();
    const ask = page.locator(`${foot} [data-slot="call-ask"]`);
    await expect(ask).toBeVisible();
    await look("asked about the price");
    await suaTrang(
      page.locator(`${foot} [data-slot="call-save"]`),
      (el, busy) => {
        el.lastChild!.textContent = busy;
      },
      CALL_COPY.busy,
    );
    expect((await boxOf("call-save")).text).toBe(CALL_COPY.busy);
    await look("being saved");
  });
});
