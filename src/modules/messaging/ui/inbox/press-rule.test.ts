// @vitest-environment jsdom
// Row ZL-7, the table «Giữ hay bỏ lần bấm» of _acceptance/the-can-va-anh-chu-gui/design.md, one case a line: an answer was lost, and
// the same is pressed again. The same id is the same message, and the owner gets one; another id is another message.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { EntryView } from "../../conversation";
import { ANOTHER_OWNER } from "../../tab-owner";
import { Drafts } from "./drafts";
import { settle } from "./press";
import type { ChosenCard } from "./unit-card";

const BOX = "reply t";
const WORDS = "Vâng ạ";
const unit = (n: number) => ({ listingId: `unit-${n}`, digest: `d-${n}` }) as unknown as ChosenCard;
const CARD = unit(1);

/** One browser tab: its page may be loaded again, and what is in its box is pressed. */
class Tab {
  page = new Drafts("person company");
  reload = () => void (this.page = new Drafts("person company"));
  write = (text: string) => this.page.write(BOX, text);
  choose = (card: ChosenCard | null) => this.page.choose("t", card);
  press = () =>
    this.page.press(
      "t",
      "reply",
      this.page.read(BOX),
      undefined,
      this.page.cardOf("t") ?? undefined,
    );
  seen = (press: string) =>
    this.page.seen([{ id: "e", seq: 2, kind: "out", press } as unknown as EntryView]);
}
let tab: Tab;
beforeEach(() => {
  vi.useFakeTimers();
  tab = new Tab();
});
afterEach(() => {
  sessionStorage.clear();
  vi.useRealTimers();
});
/** What stood in the box is pressed and its answer lost; then `meanwhile`; then the box holds it again and is pressed. */
const again = (fill: () => void, meanwhile: (id: string) => void) => {
  fill();
  const first = tab.press();
  first.lost();
  meanwhile(first.id);
  fill();
  return { first: first.id, second: tab.press().id };
};
const words = () => {
  if (tab.page.read(BOX) !== WORDS) tab.write(WORDS);
};
const card = () => {
  words();
  if (tab.page.cardOf("t")?.listingId !== CARD.listingId) tab.choose(CARD);
};
type Line = [name: string, meanwhile: (id: string) => void];

describe("words alone", () => {
  it.each<Line>([
    ["nothing happens in between", () => {}],
    ["they are changed and changed back", () => tab.write("Vâng ạ, mai")],
    [
      "they are changed, the message comes into the conversation, and they are changed back",
      (id) => {
        tab.write("Vâng ạ, mai");
        tab.seen(id);
      },
    ],
    [
      "the message comes into the conversation, they are changed and changed back",
      (id) => {
        tab.seen(id);
        tab.write("Vâng ạ, mai");
      },
    ],
    ["the page is loaded again", () => tab.reload()],
    [
      "the page is loaded again, they are written, and then the message comes into the conversation",
      (id) => {
        tab.reload();
        words();
        tab.seen(id);
      },
    ],
  ])("the same message: %s", (_, meanwhile) => {
    const { first, second } = again(words, meanwhile);
    expect(second, "one press made two messages").toBe(first);
  });

  it.each<Line>([
    ["the box was emptied", () => tab.write("")],
    [
      "the message came into the conversation, and the box was emptied",
      (id) => {
        tab.seen(id);
        tab.write("");
      },
    ],
    [
      "the page was loaded again, and the message was in the conversation before they were written",
      (id) => {
        tab.reload();
        tab.seen(id);
      },
    ],
    [
      "the page was loaded again, and the message came while the box held other words",
      (id) => {
        tab.reload();
        tab.write("Dạ");
        tab.seen(id);
      },
    ],
    [
      "the page was loaded again, they were written, and the box was emptied",
      () => {
        tab.reload();
        words();
        tab.write("");
      },
    ],
    [
      "the page was loaded again, they were written, the message came, and the box was emptied",
      (id) => {
        tab.reload();
        words();
        tab.seen(id);
        tab.write("");
      },
    ],
    [
      "half an hour went by, and the page was loaded again",
      () => {
        vi.advanceTimersByTime(31 * 60_000);
        tab.reload();
      },
    ],
  ])("another message: %s", (_, meanwhile) => {
    const { first, second } = again(words, meanwhile);
    expect(second, "a message sent on purpose was swallowed").not.toBe(first);
  });
});

it("another message: a card was put beside words that were lost, and that is said", () => {
  words();
  const first = tab.press();
  first.lost();
  expect(tab.page.lostPress("t")).toBe("same");
  tab.choose(CARD);
  expect(tab.page.lostPress("t"), "nothing says that the words may have gone").toBe("words");
  expect(tab.press().id).not.toBe(first.id);
});

describe("words with a card", () => {
  it.each<Line>([
    ["nothing happens in between", () => {}],
    [
      "the card is dropped and the box emptied, and nobody saw the message",
      () => {
        tab.choose(null);
        tab.write("");
      },
    ],
    [
      "the message comes into the conversation, and the words beside the card are changed and changed back",
      (id) => {
        tab.seen(id);
        tab.write("Vâng ạ, mai");
      },
    ],
    [
      "the words beside the card are changed, the message comes, and they are changed back",
      (id) => {
        tab.write("Vâng ạ, mai");
        tab.seen(id);
      },
    ],
    ["the page is loaded again", () => tab.reload()],
    [
      "the page is loaded again, the card is chosen, and then the message comes into the conversation",
      (id) => {
        tab.reload();
        card();
        tab.seen(id);
      },
    ],
  ])("the same message: %s", (_, meanwhile) => {
    const { first, second } = again(card, meanwhile);
    expect(second, "one press made two messages").toBe(first);
  });

  it.each<Line>([
    [
      "the message came into the conversation, and the card was dropped",
      (id) => {
        tab.seen(id);
        tab.choose(null);
      },
    ],
    [
      "the message came into the conversation, and another unit was chosen",
      (id) => {
        tab.seen(id);
        tab.choose(unit(2));
      },
    ],
    [
      "the card was dropped, and then the message came into the conversation",
      (id) => {
        tab.choose(null);
        tab.seen(id);
      },
    ],
    [
      "the page was loaded again, and the message was in the conversation before the card was chosen",
      (id) => {
        tab.reload();
        tab.seen(id);
      },
    ],
    [
      "the page was loaded again, the card was chosen, the message came, and the card was dropped",
      (id) => {
        tab.reload();
        card();
        tab.seen(id);
        tab.choose(null);
      },
    ],
  ])("another message: %s", (_, meanwhile) => {
    const { first, second } = again(card, meanwhile);
    expect(second, "a message sent on purpose was swallowed").not.toBe(first);
  });
});

describe("what the server said", () => {
  const ends = async (answer: object) => {
    words();
    const lost = tab.press();
    lost.lost();
    const press = tab.press();
    const said = await settle(press, async () => answer as never);
    return { first: lost.id, second: tab.press().id, said };
  };
  it.each([
    ["it went", { ok: true, body: {} }],
    ["it was refused, with the reason", { ok: false, why: "conflict", rule: "closed" }],
  ])("another message at once, with the words still in the box: %s", async (_, answer) => {
    const { first, second } = await ends(answer);
    expect(second, "a message sent on purpose was swallowed").not.toBe(first);
  });
  it("the same message: the tab is of another person now, which the server looks at before it looks for the message", async () => {
    const { first, second, said } = await ends({
      ok: false,
      why: "conflict",
      rule: ANOTHER_OWNER,
    });
    expect(second, "the refusal of the tab made it another message").toBe(first);
    expect(said).toMatchObject({ ok: false, why: ANOTHER_OWNER });
  });
});

// The question about a unit (row ZL-5) is not in a conversation when its answer is lost: a later reading says what became of it.
describe("what became of a question was read later", () => {
  const ask = () => tab.page.press("unit owner", "ask", WORDS);
  const heard = () => {
    const [lost] = tab.page.lost("ask", "unit ", 8);
    tab.page.learned(lost!.id);
    return lost!.id;
  };
  const loadedAgain = () => {
    tab.reload();
    tab.page.begin("unit owner", "ask", WORDS);
  };
  it.each<Line>([
    ["on the page it was pressed on", () => {}],
    ["after the page was loaded again", loadedAgain],
  ])("the same words are another message, also on the next page: %s", (_, meanwhile) => {
    const press = ask();
    press.lost();
    meanwhile(press.id);
    expect(heard(), "the reading asks about another press").toBe(press.id);
    loadedAgain();
    expect(ask().id, "the id of the message that is known came back").not.toBe(press.id);
  });
  it("until then they are the same message, also on the next page", () => {
    const press = ask();
    press.lost();
    loadedAgain();
    expect(ask().id).toBe(press.id);
  });
});
