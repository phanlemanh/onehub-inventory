// @vitest-environment jsdom
// Row ZL-8 (gui-can-qua-zalo-cua-san, E6): a person who walks about the send drawer at random, with a fixed seed. Three repairs in a row each
// broke a way nobody had written down, so the laws are held here over walks, and the ways that were found stand in gui-can-zalo-ngan.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { useRowPick } from "@/components/candidate/row-pick";
import { SessionRoles } from "@/modules/identity/ui";
import type { RelationView } from "@/modules/messaging/relation";
import { SendToCustomers } from "@/modules/messaging/ui";
import { InboxDrafts } from "@/modules/messaging/ui/inbox/drafts";
import { doors, OFFER, view, type Answers } from "@/modules/messaging/ui/person/fixture";
import { ZaloPeople } from "@/modules/messaging/ui/person/people";
import { SEND_COPY } from "@/modules/sharing/ui";

import { pressesKeepTime } from "./event-clock";
import { pageSend, sendListing } from "./support/send-units";
import { digestsMade } from "./support/gui-can-zalo-ma-bam";

pressesKeepTime();
vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

const CODES = ["0703", "1304", "0601"] as const;
const PAGE = {
  ...pageSend(CODES.map((code, n) => sendListing(`u${n + 1}`, code, "[Tòa A]"))),
  unitWord: "căn",
  live: false,
};
const idOf = (code: string) => `u${CODES.indexOf(code as (typeof CODES)[number]) + 1}`;
const FRIEND = { ...view({ relation: "friend" }), buyer: true } as RelationView;
const BUYERS = {
  m: { name: "[Tên] M", talk: "talk-x" },
  m2: { name: "[Tên] M2", talk: "talk-y" },
} as const;
type Buyer = keyof typeof BUYERS;

/** What the server makes of a message. `lost`: it has it, and no answer comes back until it is asked again. */
const ENDS = ["sent", "sent", "sent", "unclear", "not-sent", "refused", "lost"] as const;
type End = (typeof ENDS)[number];
type Message = {
  to: Buyer;
  ids: string[];
  words: string;
  end: End;
  /** What the page was told, as far as it goes. */
  known: End | null;
  /** The opening its end came in, and the one it was first read in. */
  cameIn: number | null;
  readIn: number | null;
};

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
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/");
});

function Grid() {
  const pick = useRowPick();
  if (!pick) return null;
  return (
    <>
      {Object.values(PAGE.units).map(({ id, code }) => (
        <input
          key={id}
          type="checkbox"
          aria-label={pick.label(code)}
          checked={pick.ticked(id)}
          onChange={() => pick.toggle(id)}
        />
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
function App({ here }: { here: boolean }) {
  return (
    <InboxDrafts owner="me">
      <SessionRoles roles={["BuyerAgent"]}>
        {here ? (
          <ZaloPeople people={{ offer: OFFER, relations: {} }}>
            <SendToCustomers {...PAGE}>
              <Grid />
            </SendToCustomers>
          </ZaloPeople>
        ) : null}
      </SessionRoles>
    </InboxDrafts>
  );
}

const pass = async (ms = 400) => {
  for (let n = 0; n < 4; n += 1)
    await act(async () => {
      await digestsMade();
      await vi.advanceTimersByTimeAsync(ms / 4);
    });
};
const panel = () => document.querySelector<HTMLElement>('[data-slot="panel"]');
const foot = () => panel()?.querySelector("footer")?.textContent ?? "";
const offer = () =>
  [...(panel()?.querySelectorAll<HTMLElement>("footer button") ?? [])].find((one) =>
    /^Gửi \d+ căn cho/.test(one.textContent ?? ""),
  );
const typed = () => panel()?.querySelector("textarea")?.value ?? "";

/** The same numbers for the same seed, on every machine. */
const dice = (seed: number) => {
  let at = seed;
  return (n: number) => ((at = (at * 1103515245 + 12345) & 0x7fffffff) >> 8) % n;
};
const SAYS: Record<Exclude<End, "lost">, string> = {
  sent: "Đã chuyển",
  unclear: "Chưa rõ",
  "not-sent": "Chưa đi",
  refused: "Chưa nhắn được",
};

/** One walk of `steps` steps. Throws with the way it went as soon as a law is broken. */
async function walk(seed: number, steps: number, asks: Record<string, number>) {
  const roll = dice(seed);
  const messages = new Map<string, Message>();
  /** Answers on their way, each let go by hand. */
  let waiting: (() => void)[] = [];
  const answers: Answers = {
    "POST /buyers": {
      buyers: Object.entries(BUYERS).map(([contactId, { name }], n) => ({
        contactId,
        name,
        tails: [`02${n}`],
      })),
    },
  };
  for (const [id, { talk }] of Object.entries(BUYERS)) {
    const to = id as Buyer;
    const door = `POST /conversations/${talk}/listings`;
    answers[`GET /relations/${id}`] = {
      offer: OFFER,
      relation: { ...FRIEND, conversationId: talk },
    };
    answers[door] = (() => {
      const { requestId, listingIds, words } = asked.to(door).at(-1)!.body as {
        requestId: string;
        listingIds: string[];
        words: string;
      };
      const before = messages.get(requestId);
      const one: Message = before ?? {
        ...{
          to,
          ids: listingIds,
          words,
          end: ENDS[roll(ENDS.length)]!,
          known: null,
          cameIn: null,
          readIn: null,
        },
      };
      messages.set(requestId, one);
      // Asked again after the page gave it up: it went, and now somebody says so.
      if (one.known === "lost") one.end = "sent";
      answers[`GET /tasks/${requestId}`] = {
        state: { sent: "done", unclear: "unclear", "not-sent": "not-done" }[one.end as string],
        why: "refused",
      } as Answers[string];
      const answer =
        one.end === "lost"
          ? "broken"
          : one.end === "refused"
            ? { httpStatus: 409, why: "locked" }
            : { httpStatus: 201, taskId: requestId, entryId: "e" };
      return new Promise((done) => waiting.push(() => done(answer)));
    }) as unknown as Answers[string];
  }
  const asked = doors(answers);

  const app = render(<App here />);
  let [opening, zalo, buyer]: [number, boolean, Buyer | null] = [0, true, null];
  let ticked: string[] = [];
  const way: string[] = [];
  const law = (kept: boolean, broken: string) => {
    asks[broken] = (asks[broken] ?? 0) + 1;
    if (!kept) expect.fail(`${broken} [seed ${seed}: ${way.join(" · ")}] «${foot()}»`);
  };
  const isSame = (one: Message) =>
    one.to === buyer && one.words === typed() && one.ids.join() === ticked.map(idOf).join();
  /** How often the button that sends was pressed; twice in one breath is once. */
  let presses = 0;
  const press = async (what: HTMLElement) => {
    fireEvent.pointerDown(what);
    fireEvent.click(what);
    await pass();
  };
  /** Every answer on its way comes; a lost one is given up by the page. */
  const come = async () => {
    // The page asks again for one that is lost, so this goes on until nothing is asked any more.
    for (let n = 0; n < 12 && (n === 0 || waiting.length > 0); n += 1) {
      const now = waiting;
      waiting = [];
      for (const go of now) go();
      await pass(4_000);
    }
    for (const one of messages.values()) {
      if (one.known !== one.end) one.cameIn = opening;
      one.known = one.end;
    }
  };
  const tick = async (code: string) => {
    await press(screen.getByRole("checkbox", { name: SEND_COPY.pickLabel(code, "căn") }));
    ticked = ticked.includes(code) ? ticked.filter((one) => one !== code) : [...ticked, code];
  };
  const open = async () => {
    const strip = document.querySelector<HTMLElement>('[data-place="strip"]')!;
    await press(
      within(strip).getByRole("button", { name: SEND_COPY.sendToCustomer(ticked.length) }),
    );
    [opening, zalo] = [opening + 1, true];
  };
  const lane = async (name: string) => press(screen.getByRole("tab", { name }));

  const moves: Record<string, { may: () => boolean; go: () => Promise<void> }> = {
    tick: {
      may: () => panel() === null,
      go: async () => {
        const code = CODES[roll(CODES.length)]!;
        if (ticked.length === 1 && ticked[0] === code) return;
        way.push(`tick ${code}`);
        await tick(code);
      },
    },
    open: { may: () => panel() === null && ticked.length > 0, go: open },
    close: {
      may: () => panel() !== null,
      go: async () => {
        act(() => window.history.back());
        await pass(1_000);
      },
    },
    lane: {
      may: () => panel() !== null,
      go: async () => {
        zalo = !zalo;
        await lane(zalo ? "Zalo của sàn" : "Chép hoặc chia sẻ");
      },
    },
    choose: {
      may: () => panel() !== null && zalo && !foot().includes("Đang gửi"),
      go: async () => {
        // Mostly the same buyer: what may come twice, comes twice to one person.
        const next: Buyer = roll(5) === 0 ? "m2" : "m";
        way.push(next);
        const input = screen.getByRole<HTMLInputElement>("combobox");
        if (input.value) fireEvent.change(input, { target: { value: "" } });
        fireEvent.mouseDown(input);
        fireEvent.click(input);
        await pass();
        const at = screen
          .getAllByRole("option")
          .find((one) => one.textContent?.startsWith(BUYERS[next].name + " "));
        await press(at!);
        buyer = next;
      },
    },
    write: {
      may: () => panel() !== null && zalo && buyer !== null,
      go: async () => {
        // Often the very words of a message on its way: only those make the same press again.
        const theirs = [...messages.values()].find((one) => one.to === buyer && one.known === null);
        const value =
          theirs?.words && roll(3) > 0 ? theirs.words : ["Chị xem ạ", "Chị xem thêm"][roll(2)];
        fireEvent.change(panel()!.querySelector("textarea")!, { target: { value } });
        await pass();
      },
    },
    leave: {
      may: () => true,
      go: async () => {
        app.rerender(<App here={false} />);
        await pass();
        window.history.replaceState(null, "", "/");
        app.rerender(<App here />);
        await pass();
        const again = ticked;
        [ticked, buyer] = [[], null];
        for (const code of again) await tick(code);
        if (again.length > 0) {
          await open();
          await moves["choose"]!.go();
          // They write what they wrote before: exactly the message that is on its way still.
          if (waiting.length > 0 && moves["write"]!.may() && roll(2) === 0) {
            way.push("write");
            await moves["write"]!.go();
          }
        }
      },
    },
    /** The drawer stands open for a unit that was in none of it, and then for the same units again. */
    aside: {
      may: () => panel() === null && ticked.length > 0 && ticked.length < CODES.length,
      go: async () => {
        const again = ticked;
        const other = CODES.find((code) => !again.includes(code))!;
        for (const code of [other, ...again]) await tick(code);
        await open();
        act(() => window.history.back());
        await pass(1_000);
        for (const code of [...again, other]) await tick(code);
        await open();
      },
    },
    come: { may: () => waiting.length > 0, go: come },
    press: {
      may: () => offer() !== undefined,
      go: async () => {
        const at = offer()!;
        const [before, how] = [messages.size, ["once", "twice", "slowly", "slowly"][roll(4)]!];
        way.push(how);
        /** Nobody told the page what became of exactly this: pressed now, it is still that message. */
        const isStill = [...messages.values()].some(
          (one) => isSame(one) && (one.known === null || one.known === "lost"),
        );
        fireEvent.pointerDown(at);
        // The finger is down, and the answer to an earlier press comes in.
        if (how === "slowly") await come();
        if (at.isConnected) {
          presses += 1;
          fireEvent.click(at);
        }
        if (how === "twice" && at.isConnected) fireEvent.click(at);
        await pass();
        law(messages.size <= before + 1, "one press became two messages");
        if (isStill)
          law(messages.size === before, "a press meant for the message before became a new one");
      },
    },
  };
  const holds = () => {
    // Whenever the second one leaves: right at the press, or once the answer to it is there.
    law(messages.size <= presses, "one press became two messages");
    if (panel() === null || !zalo || buyer === null) return;
    const said = foot();
    const here = ticked.map(idOf);
    const theirs = [...messages.values()].filter(
      ({ to, ids }) => to === buyer && ids.some((id) => here.includes(id)),
    );
    if (offer()) {
      const went = theirs.filter(({ known }) => known === "sent");
      if (went.length > 0) law(said.includes(SAYS.sent), "a unit comes twice, and nobody says so");
      // That a unit went says more than that it may have, but only where it was told no earlier: what came last may be on its way twice.
      const isMaybe = theirs.some(
        ({ known, ids, cameIn }) =>
          (known === "unclear" || known === "lost") &&
          ids.some(
            (id) =>
              here.includes(id) &&
              !went.some((sent) => sent.ids.includes(id) && sent.cameIn! >= cameIn!),
          ),
      );
      if (isMaybe) law(said.includes(SAYS.unclear), "a unit may come twice, and nobody says so");
    }
    if (said.includes("Đang gửi")) return;
    // One whose answer is lost has its button all the time: a press is still that message.
    const told = theirs.filter(
      ({ known, ids }) => known !== null && known !== "lost" && ids.join() === here.join(),
    );
    // What came in this very opening, or is read in it for the first time, may stand where the button was: as long as it does stand there.
    const isNews = told.some(
      ({ known, cameIn, readIn }) =>
        (cameIn === opening || readIn === null || readIn === opening) &&
        said.includes(SAYS[known as keyof typeof SAYS]),
    );
    if (told.some(isSame) && !isNews)
      law(offer() !== undefined, "what was read once keeps the button away");
    for (const one of told)
      if (one.known !== null && one.known !== "lost" && said.includes(SAYS[one.known]))
        one.readIn ??= opening;
  };

  await pass();
  for (const code of CODES.slice(0, 2)) await tick(code);
  await open();
  await moves["choose"]!.go();
  for (let n = 0; n < steps; n += 1) {
    const may = Object.entries(moves).filter(([, step]) => step.may());
    // What the laws are about comes up more often than the rest: a press, an answer, and a screen left with a message on its way.
    const often = ([name]: (typeof may)[number]) =>
      /press|come/.test(name) || (/leave|write/.test(name) && waiting.length > 0) ? 4 : 1;
    const weighed = may.flatMap((one) => Array.from({ length: often(one) }, () => one));
    const [name, step] = weighed[roll(weighed.length)]!;
    way.push(name);
    await step.go();
    holds();
  }
  return messages.size;
}

const [WALKS, STEPS] = [8, 24];
/** How often each law was put to the test, over all the walks. */
const asks: Record<string, number> = {};
it.each(Array.from({ length: 12 }, (_, n) => n))(
  "walks %i: a press is one message at most, never a second one of a message still on its way; what went is said; what was read gives the button back",
  async (n) => {
    let made = 0;
    for (let one = 0; one < WALKS; one += 1) {
      made += await walk(20261230 + n * WALKS + one, STEPS, asks);
      cleanup();
      sessionStorage.clear();
      window.history.replaceState(null, "", "/");
    }
    expect(made, "the scene: hardly anything was sent").toBeGreaterThan(WALKS);
  },
  // A slow machine needs a few times the two seconds of a quick one.
  60_000,
);

it("every law was put to the test often enough to say anything", () => {
  expect(Object.keys(asks)).toHaveLength(5);
  for (const [law, times] of Object.entries(asks)) expect(times, law).toBeGreaterThan(20);
});
