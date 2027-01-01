// Row chep-1-o-gui-khach, AC-1, AC-4: the card of a unit in the inbox, signed in, at the four widths: a unit whose building holds a phone.
// The card says what it leaves out, and Zalo gets the card that was shown.
import { expect } from "@playwright/test";

import { AREA, note, RAW, SAID, typeArea, typeBuilding, TYPED, wellPlaced } from "./chep-1-san";
import { into, runAll, type Scenes } from "./giao-san";
import { attach, cardOnBox, cardText, ONE, SEEN, sentTo, told } from "./the-can-anh-san";
import { button, until } from "./zalo-san";

const SCENES: Scenes = {};
into(SCENES)(
  "a phone in the building: said on the card, and never sent",
  240_000,
  async (page, w) => {
    const { a, one } = await told(page, w);
    expect(await typeBuilding(w.rows, one, TYPED), "the scene: no unit to type in").toHaveLength(1);
    expect(await typeArea(w.rows, one), "the scene: no unit to type in").toHaveLength(1);
    await attach(page, ONE);
    await expect(note(cardOnBox(page)), "the sender is not told").toHaveText([`${SAID}${AREA}`]);
    const shown = (await cardText(page).textContent()) ?? "";
    expect(await cardOnBox(page).textContent(), "the card shows what was left out").not.toMatch(
      RAW,
    );
    await wellPlaced(page, "the", {
      text: cardText(page),
      of: note(cardOnBox(page)),
      button: button(page, "Gửi"),
    });
    await button(page, "Gửi").click();
    await until(() => sentTo(w, a.user).length === 1, "nothing was sent", SEEN.timeout);
    expect(String(sentTo(w, a.user)[0]!["text"]), "Zalo got another text than the card").toBe(
      shown,
    );
  },
);
runAll(SCENES);
