// @vitest-environment jsdom
// Row chep-1-o-gui-khach, AC-4 and AC-5: a field left out of the text for a customer is told to the sender, by name, under that text and
// before the buttons that send it: in the copy, in the message of many units and on the card of a chat. The units come through the door of
// the page, so what the page is handed is measured as well.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useRowPick } from "@/components/candidate/row-pick";
import { SessionRoles } from "@/modules/identity/ui";
import type { RelationView } from "@/modules/messaging/relation";
import { SendToCustomers } from "@/modules/messaging/ui";
import { InboxDrafts } from "@/modules/messaging/ui/inbox/drafts";
import { CardOnBox } from "@/modules/messaging/ui/inbox/unit-card";
import { doors, OFFER, view, type Answers } from "@/modules/messaging/ui/person/fixture";
import { ZaloPeople } from "@/modules/messaging/ui/person/people";
import { SEND_COPY } from "@/modules/sharing/ui";
import { heldBackSentences } from "@/modules/sharing/ui/copy-text";

import { pressesKeepTime } from "./event-clock";
import { digestsMade } from "./support/gui-can-zalo-ma-bam";
import { pageSend, ruleText, sendListing } from "./support/send-units";

pressesKeepTime();
vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));
vi.mock("next/navigation", async (actual) => ({
  ...(await actual<object>()),
  useSearchParams: () => null,
}));

const TYPED = "S1, chị Mẫu 0900 000 012";
const BUILDING = "Không gửi Toà của căn này: ô ấy có số điện thoại, email hoặc dãy số dài.";
const AREA = "Không gửi Diện tích của căn này: số quá lớn.";
/** What stood in a field left out, as typed or as the text would write it. */
const HELD = /Mẫu|0900|900[. ]?000[. ]?012/;
const LISTINGS = [
  sendListing("u1", "0703", TYPED, { bedroomsTotal: 2, livingArea: 70 }),
  sendListing("u2", "1304", "[Tòa B]", { bedroomsTotal: 1, livingArea: 48 }),
  sendListing("u3", "0601", "[Tòa A]", { livingArea: 900_000_012 }),
];
const PAGE = { ...pageSend(LISTINGS), unitWord: "căn", live: false };
const SEND = "POST /conversations/talk-x/listings";
const FRIEND = { ...view({ relation: "friend" }), buyer: true } as RelationView;

let answers: Answers;
let copied: string[];
beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      "setTimeout",
      "clearTimeout",
      "performance",
      "requestAnimationFrame",
      "cancelAnimationFrame",
    ],
  });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.getAnimations ??= () => [];
  copied = [];
  vi.stubGlobal("navigator", {
    ...navigator,
    clipboard: { writeText: async (text: string) => void copied.push(text) },
    share: undefined,
    canShare: undefined,
  });
  answers = {
    "POST /buyers": { buyers: [{ contactId: "m", name: "[Tên] M", tails: ["021"] }] },
    "GET /relations/m": { offer: OFFER, relation: FRIEND },
  };
  doors(answers);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

function Grid() {
  const pick = useRowPick()!;
  return (
    <>
      {Object.values(PAGE.units).map(({ id, code }) => (
        <button key={id} onClick={() => pick.toggle(id)}>{`tích ${code}`}</button>
      ))}
      {pick.strip}
      {pick.draft ? (
        <section data-slot="panel">
          {pick.draft.body}
          <footer>{pick.draft.footer}</footer>
        </section>
      ) : null}
    </>
  );
}
const pass = async () => {
  // The digest is made outside the clock of the test.
  for (let n = 0; n < 4; n += 1)
    await act(async () => {
      await digestsMade();
      await vi.advanceTimersByTimeAsync(300);
    });
};
const click = async (what: HTMLElement) => {
  fireEvent.pointerDown(what);
  fireEvent.click(what);
  await pass();
};
async function open(codes: string[], zalo: boolean) {
  render(
    <InboxDrafts owner="me">
      <SessionRoles roles={["BuyerAgent"]}>
        <ZaloPeople people={zalo ? { offer: OFFER, relations: {} } : null}>
          <SendToCustomers {...PAGE}>
            <Grid />
          </SendToCustomers>
        </ZaloPeople>
      </SessionRoles>
    </InboxDrafts>,
  );
  await pass();
  for (const code of codes) await click(screen.getByRole("button", { name: `tích ${code}` }));
  const strip = within(document.querySelector<HTMLElement>('[data-place="strip"]')!);
  await click(strip.getByRole("button", { name: SEND_COPY.sendToCustomer(codes.length) }));
}
const notes = (of: ParentNode = document) =>
  [...of.querySelectorAll('[data-slot="held-back"] p')].map((p) => p.textContent);
/** `a` is read before `b`. */
const isBefore = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("the sentence, word for word as approved", () => {
  it.each([
    [["building"], [BUILDING]],
    [["project"], [BUILDING.replace("Toà", "Dự án")]],
    [["directionFaces"], [BUILDING.replace("Toà", "Hướng")]],
    [
      ["building", "project"],
      ["Không gửi Toà và Dự án của căn này: hai ô ấy có số điện thoại, email hoặc dãy số dài."],
    ],
    [
      ["building", "project", "directionFaces"],
      [
        "Không gửi Toà, Dự án và Hướng của căn này: ba ô ấy có số điện thoại, email hoặc dãy số dài.",
      ],
    ],
    [["livingArea"], [AREA]],
    [["bedrooms", "livingArea"], ["Không gửi Phòng ngủ và Diện tích của căn này: số quá lớn."]],
    [
      ["building", "livingArea"],
      [BUILDING, AREA],
    ],
    [[], []],
  ] as const)("%j", (fields, said) => {
    expect(heldBackSentences(fields)).toEqual(said);
  });
});

describe("what the page is handed", () => {
  it("names the field, and holds nothing of what stood in it", () => {
    const { u1, u2, u3 } = PAGE.units;
    expect(u1?.heldBack, "the page is not told which field").toEqual(["building"]);
    expect(u3?.heldBack).toEqual(["livingArea"]);
    expect(u2).not.toHaveProperty("heldBack");
    expect(u2?.building).toBe("[Tòa B]");
    expect(JSON.stringify(PAGE), "the page was handed what the field held").not.toMatch(HELD);
  });
});

describe("where the sender reads it", () => {
  it("the copy: under the text of its own unit and before its buttons; it is not copied", async () => {
    await open(["0703", "1304", "0601"], false);
    const cards = [...document.querySelectorAll('[data-slot="copy-unit"]')];
    expect(cards.map(notes), "the sender is not told in the copy").toEqual([
      [BUILDING],
      [],
      [AREA],
    ]);
    const [first] = cards;
    const note = first!.querySelector('[data-slot="held-back"]')!;
    expect(isBefore(first!.querySelector('[data-slot="copy-unit-text"]')!, note)).toBe(true);
    const copy = within(first as HTMLElement).getByRole("button", { name: "Chép chữ" });
    expect(isBefore(note, copy), "the note stands after the button").toBe(true);
    await click(copy);
    expect(copied).toEqual([ruleText(LISTINGS[0]!)]);
    await click(screen.getByRole("button", { name: "Chép tất cả" }));
    for (const listing of LISTINGS)
      expect(copied[1], "a unit is missing from the copy of all").toContain(ruleText(listing));
    expect(copied[1]).not.toMatch(HELD);
    expect(copied[1]).not.toContain("Không gửi");
  });

  it("the message of many units: under it, with the code of each unit, before «Gửi»", async () => {
    await open(["0703", "1304", "0601"], true);
    expect(notes(), "the sender is not told in the message").toEqual([
      `0703. ${BUILDING}`,
      `0601. ${AREA}`,
    ]);
    const message = document.querySelector('[data-slot="units-message"]')!;
    expect(message.textContent).not.toMatch(HELD);
    expect(message.textContent).not.toContain("Không gửi");
    const note = document.querySelector('[data-slot="held-back"]')!;
    expect(isBefore(message, note)).toBe(true);
    expect(isBefore(note, document.querySelector("footer")!)).toBe(true);
  });

  it("a unit without a code cannot be sent, so a note of many units always names its own", () => {
    const { notSendable } = pageSend([sendListing("u4", "", TYPED)]);
    expect(notSendable["u4"]?.why).toBe("not-ready");
  });

  it("the message of one unit needs no code", async () => {
    await open(["0703"], true);
    expect(notes()).toEqual([BUILDING]);
  });

  it("a unit that changed before the press: the new text comes with what is left out of it", async () => {
    await open(["1304"], true);
    expect(notes()).toEqual([]);
    const now = { copyText: "Căn hộ · 1 phòng ngủ", heldBack: ["project"] };
    answers[SEND] = {
      ...{ httpStatus: 409, error: "conflict", why: "units-moved" },
      units: [{ listingId: "u2", ...now }],
    };
    const input = screen.getByRole("combobox");
    fireEvent.mouseDown(input);
    await click(input);
    await click(screen.getByRole("option", { name: /\[Tên\] M ·/ }));
    await click(screen.getByRole("button", { name: "Gửi 1 căn cho [Tên] M" }));
    expect(document.querySelector('[data-slot="units-message"]')!.textContent).toContain(
      now.copyText,
    );
    expect(notes(), "the newer text came without its note").toEqual([
      BUILDING.replace("Toà", "Dự án"),
    ]);
  });

  it("the card in a chat: under its text; a clean card says nothing", () => {
    const card = { listingId: "1", code: "0703", text: "Giá chào 4,2 tỷ", digest: "d" };
    const { container, rerender } = render(
      <CardOnBox card={{ ...card, heldBack: ["building"] }} onDrop={() => {}} />,
    );
    expect(notes(container), "the sender is not told on the card").toEqual([BUILDING]);
    expect(
      isBefore(screen.getByText(card.text), container.querySelector('[data-slot="held-back"]')!),
    ).toBe(true);
    // The text scrolls in a box of its own; the note stands outside it, or a long text would hide it while «Gửi» can be pressed.
    expect(
      container.querySelector('[data-slot="held-back"]')!.closest(".overflow-y-auto"),
      "the note scrolls away with the text",
    ).toBeNull();
    expect(screen.getByText(card.text).closest(".overflow-y-auto")).not.toBeNull();
    rerender(<CardOnBox card={card} onDrop={() => {}} />);
    expect(notes(container)).toEqual([]);
  });
});
