// @vitest-environment jsdom
// Row nap-tep-khoa-khi-dang-ghi (AC-1 to AC-6, AC-9, and AC-8 without a browser): the real import screen over a fake server
// that marks with the real rules and whose every answer a case can keep back. While rows are written, a write stands half
// way or an import is undone, the screen stays on its step and says why; a second press writes and undoes nothing.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { SecondPress } from "@/components/candidate/second-press";
import type { Role } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { markTable, type Choices, type LayerView } from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";
import { ApplyBatches } from "@/modules/imports/ui/import-wizard";

import { pressesKeepTime } from "./event-clock";

pressesKeepTime();

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const OPEN = "/api/v1/imports";
const AGENTS = [{ userId: "u1", name: "[Tên] A" }];
/** Three batches of 200 rows. */
const LONG = 450;

type Body = { headers: string[]; rows: string[][]; choices: Choices; batchNo?: number };
type Call = { url: string; body: Body };
type Answer = Response | undefined | Promise<Response | undefined>;
let calls: Call[] = [];
/** What a case answers instead of the server; nothing means the plain answer. */
let instead: (call: Call) => Answer = () => undefined;

const json = (body: unknown, status = 200) => Response.json(body, { status });
const offline = () => Promise.reject<Response>(new TypeError("network"));
function plain({ url, body }: Call): Response {
  if (url.endsWith("/suggest")) return json({ suggestions: [] });
  if (url.endsWith("/preview"))
    return json(
      markTable(
        body,
        { layer: LAYER, today: "2026-12-26", units: new Map(), listed: new Set() },
        body.choices,
      ),
    );
  if (url === OPEN) return json({ id: `run-${opens().length}` }, 201);
  if (url.endsWith("/batches"))
    return json({ created: body.rows.length, learned: [], leftOut: [] });
  if (url.endsWith("/undo")) return json({ keptCodes: [] });
  return json({}, 404);
}

beforeEach(() => {
  calls = [];
  instead = () => undefined;
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if ((init?.method ?? "GET") === "GET") return json(url.endsWith("/list-agents") ? AGENTS : []);
    const call = { url, body: JSON.parse(String(init!.body)) as Body };
    calls.push(call);
    return (await instead(call)) ?? plain(call);
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const sent = (end: string) => calls.filter((c) => c.url.endsWith(end));
const opens = () => calls.filter((c) => c.url === OPEN);
const batches = () => sent("/batches").map((c) => c.body.batchNo);

/** Keeps back the answer of the first call that `which` picks; `release` gives the plain one, or another. */
function keep(which: (call: Call) => boolean) {
  let give: ((r: Response) => void) | null = null;
  let kept: Call | null = null;
  const before = instead;
  instead = (call) => {
    if (kept || !which(call)) return before(call);
    kept = call;
    return new Promise<Response>((done) => (give = done));
  };
  return {
    isAsked: () => kept !== null,
    release: async (answer?: Response) => {
      await act(async () => give!(answer ?? plain(kept!)));
      await settle();
    },
  };
}
const isBatch = (n: number) => (c: Call) => c.url.endsWith("/batches") && c.body.batchNo === n;
const wait = (ms: number) => act(() => new Promise<void>((done) => setTimeout(done, ms)));
const settle = () => wait(20);

const tabs = () => screen.getAllByRole("tab") as HTMLButtonElement[];
const tab = (step: number) => tabs()[step - 1]!;
const at = () => tabs().findIndex((t) => t.getAttribute("aria-selected") === "true") + 1;
const find = (name: string | RegExp) => screen.queryByRole("button", { name });
const next = () => find(new RegExp(`^${C.next}`))!;
const apply = () => find(/^Áp /);
const undo = () => find(C.undo);
const stopped = () => document.querySelector<HTMLElement>("[data-state=ghi-do-dang]");
const retry = () => within(stopped()!).getByRole("button");
const why = () => document.querySelector<HTMLElement>("[data-state=vi-sao-khoa]")!;
const foot = () => document.querySelector<HTMLElement>('[data-slot="frame-panel-footer"]')!;
/** The same sentence as `why`, for the eye, beside the button. */
const seen = () => foot().querySelector("p[aria-hidden=true]")?.textContent ?? "";
const bar = () => document.querySelector<HTMLElement>('[data-state^="banner-"]');
const skipRows = () => screen.queryAllByRole("button", { name: new RegExp(`^${C.skipRow} \\d`) });

/** A press by the mouse, at one place of the page. */
const down = (el: Element) => fireEvent.pointerDown(el, { clientX: 700, clientY: 500 });
const mouse = async (el: Element) => {
  await act(async () => {
    down(el);
    fireEvent.click(el, { detail: 1, clientX: 700, clientY: 500 });
  });
  await settle();
};
/** A press that no finger made: Enter, or a screen reader. */
const press = async (el: Element) => {
  await act(async () => {
    (el as HTMLElement).focus();
    fireEvent.click(el);
  });
  await settle();
};

const csv = (name: string, rows: number, code = "LK1") =>
  new File(
    [
      [
        `${label("Unit")},${label("ListPrice")}`,
        ...Array.from({ length: rows }, (_, i) => `${code}-${i + 1},5 tỷ`),
      ].join("\n"),
    ],
    name,
  );
const chooser = () => document.querySelector<HTMLInputElement>('input[type="file"]');
const choose = async (file: File) => {
  await act(async () => void fireEvent.change(chooser()!, { target: { files: [file] } }));
  await settle();
};
const mount = (role: Role = "ListAgent") =>
  render(
    <SessionRoles roles={[role]}>
      <SecondPress />
      <ImportWizard />
    </SessionRoles>,
  );
async function toStep(step: number) {
  for (let i = 0; i < 4 && at() < step; i += 1) await press(next());
  expect(at()).toBe(step);
}
/** File A on the last step before it is written. */
async function toApply({ rows = LONG, role = "ListAgent" as Role } = {}) {
  mount(role);
  await choose(csv("a.csv", rows));
  await toStep(4);
  await waitFor(() => expect(apply()).not.toBeNull());
}

/** Every way off the step there is: the mouse and the keys on each step, and whatever else the screen still shows. */
async function tryEveryWay() {
  for (const step of tabs()) {
    await act(async () => void fireEvent.click(step));
    for (const key of ["ArrowLeft", "ArrowRight", "Home", "End", "Enter", " "])
      await act(async () => void fireEvent.keyDown(step, { key }));
  }
  for (const el of [find(C.back), ...skipRows().slice(0, 2)])
    if (el) await act(async () => void fireEvent.click(el));
  if (bar()) for (const el of within(bar()!).queryAllByRole("button")) await press(el);
  await settle();
}
async function staysOn(step: number, message: string) {
  const previews = sent("/preview").length;
  const name = document.body.textContent!.includes("a.csv");
  await tryEveryWay();
  expect(at(), message).toBe(step);
  expect(chooser(), message).toBeNull();
  expect(sent("/preview").length, "the preview was read again while rows were being written").toBe(
    previews,
  );
  expect(name && document.body.textContent!.includes("a.csv"), message).toBe(true);
}

const WRITING = "the step moved while rows were being written";
const HALF = "a half-written import was left without a word";
const UNDOING = "the step moved while the import was being undone";
const FORGOTTEN = "an import that was opened is forgotten";
const HELD = "the screen stayed held after nothing was written";
const STAYS = "the file that was undone is still on the first step";
const LOST = "the keyboard lost its place";
const TAKEN = "the keyboard was taken from what the person went on to";
const MUTE = "nothing says why the steps are held";
const LATE = "the region a screen reader listens to was not there before its words";
const UNSEEN = "nothing beside the button shows why the steps are held";
const CROWDED = "the foot of the screen holds more than its buttons";

describe("AC-1: the screen stays where it is while a file is written", () => {
  it.each([
    ["the import is being opened", (c: Call) => c.url === OPEN],
    ["the first batch is on its way", isBatch(0)],
    ["a batch in the middle is on its way", isBatch(1)],
    ["the last batch is on its way", isBatch(2)],
  ])("%s", async (_, which) => {
    await toApply();
    const kept = keep(which);
    await press(apply()!);
    await waitFor(() => expect(kept.isAsked()).toBe(true));
    await staysOn(4, WRITING);
    expect(find(C.back), "«Quay lại» is still there").toBeNull();
    expect(skipRows().every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
    await kept.release();
    await waitFor(() => expect(at()).toBe(5));
    expect(screen.getByText(C.done(LONG))).toBeTruthy();
    expect([opens().length, batches()]).toEqual([1, [0, 1, 2]]);
  });

  it("the list agent the file is written for cannot be changed either", async () => {
    await toApply({ role: "TeamLead" });
    const picker = () => screen.getByRole("combobox", { name: C.pickAgent });
    await act(async () => void fireEvent.click(picker()));
    await act(async () => void fireEvent.click(await screen.findByRole("option")));
    await settle();
    expect(picker().hasAttribute("data-disabled")).toBe(false);
    const kept = keep(isBatch(0));
    await press(apply()!);
    await waitFor(() => expect(kept.isAsked()).toBe(true));
    expect(picker().hasAttribute("data-disabled")).toBe(true);
    await kept.release();
  });

  it("a preview still on its way when the writing starts does not land over it", async () => {
    await toApply({ rows: 3 });
    instead = (c) => (c.url === OPEN ? json({ error: "changed" }, 409) : undefined);
    const late = keep((c) => c.url.endsWith("/preview"));
    await press(apply()!);
    expect(late.isAsked()).toBe(true);
    instead = () => undefined;
    const kept = keep(isBatch(0));
    await press(apply()!);
    await waitFor(() => expect(kept.isAsked()).toBe(true));
    await late.release();
    expect(bar(), "a notice of the press before came over the writing").toBeNull();
    await kept.release();
    await waitFor(() => expect(at()).toBe(5));
  });
});

describe("AC-2: a file written half way", () => {
  const isSecond = isBatch(1);
  it.each<[string, () => Answer]>([
    ["a server error", () => json({}, 500)],
    ["no network", offline],
    ["another import of the company", () => json({ error: "matches-busy" }, 503)],
    ["the session is over", () => json({}, 401)],
    ["the right is gone", () => json({}, 403)],
    // The answer has no list where one is promised: the screen throws as it reads it.
    ["an error nobody foresaw", () => json({ created: 1, learned: [], leftOut: 5 })],
  ])("%s: it is said, held, and gone on with", async (_, answer) => {
    await toApply();
    let isBroken = true;
    instead = (c) => (isBroken && isSecond(c) ? answer() : undefined);
    await press(apply()!);
    await waitFor(() => expect(stopped(), FORGOTTEN).not.toBeNull());
    const said = stopped()!.textContent;
    expect(said).toContain(`200/${LONG}`);
    expect(said).toContain(C.stoppedHolds);
    await staysOn(4, HALF);
    expect(stopped()?.textContent, HALF).toBe(said);
    isBroken = false;
    await press(retry());
    await waitFor(() => expect(at()).toBe(5));
    expect(opens().length, "the import was opened twice").toBe(1);
    expect(batches()).toEqual([0, 1, 1, 2]);
  });

  it("an import that cannot be gone on with is held too, with the words of today and no «Thử lại»", async () => {
    await toApply();
    instead = (c) => (isSecond(c) ? json({ error: "table-changed" }, 409) : undefined);
    await press(apply()!);
    const words = () => document.querySelector("[data-state=mo-lai-lan-nap]");
    await waitFor(() => expect(words()?.textContent).toBe(C.reopen(200, LONG)));
    await staysOn(4, HALF);
    expect(words(), HALF).not.toBeNull();
    expect(find(C.retry)).toBeNull();
  });
});

describe("AC-3: while an import is undone", () => {
  it("the screen stays on «Xong», and goes to the first step when the answer comes", async () => {
    await toApply({ rows: 3 });
    await press(apply()!);
    await waitFor(() => expect(at()).toBe(5));
    const kept = keep((c) => c.url.endsWith("/undo"));
    await press(undo()!);
    await staysOn(5, UNDOING);
    await kept.release();
    expect(at()).toBe(1);
    expect(document.body.textContent).toContain(C.undone);
    expect(document.body.textContent).not.toContain("3 dòng");
    // No file is left, by its name neither: the step asks for one, and the next one goes all the way.
    expect(document.body.textContent, STAYS).not.toContain("a.csv");
    await press(next());
    expect(at()).toBe(1);
    expect(document.body.textContent).toContain(C.chooseFileFirst);
    await choose(csv("b.csv", 5, "MX9"));
    expect(document.body.textContent).not.toContain(C.chooseFileFirst);
    await toStep(4);
    expect(apply()?.textContent).toBe(C.apply(5, 0));
  });
});

describe("AC-4: what is said, and where the keyboard is", () => {
  /** The words the owner approved, out of the record: the second quoted cell of the row that starts so. */
  const approved = (start: string) => {
    const file = join(import.meta.dirname, "../_acceptance/nap-tep-khoa-khi-dang-ghi/contract.md");
    const line = readFileSync(file, "utf8")
      .split("\n")
      .find((l) => l.startsWith(`| ${start} |`))!;
    return /«([^«»]*)»\s*\|$/.exec(line)![1]!;
  };
  it("the words are those of the record", () => {
    expect([C.writing, C.writingHolds, C.undoingHolds, C.stoppedHolds]).toEqual([
      approved("Đang ghi, trên nút"),
      approved("Đang ghi, cạnh nút"),
      approved("Đang hoàn tác, cạnh nút"),
      approved("Ghi dở"),
    ]);
  });

  /** Focused, and still able to be: a button that is turned off for good loses the focus in a browser, though not here. */
  const hasKeyboard = (el: HTMLElement) =>
    document.activeElement === el && !(el as HTMLButtonElement).disabled;

  /** The regions that are read out and have other words than before. */
  const statuses = () => new Map(screen.queryAllByRole("status").map((el) => [el, el.textContent]));
  const changed = (before: ReturnType<typeof statuses>) =>
    [...statuses()].filter(([el, words]) => (before.get(el) ?? "") !== words).map(([el]) => el);

  it("writing, stopped, writing again and done: the button says it, one sentence says why, the focus follows", async () => {
    await toApply();
    // A region that comes together with its words is passed over by many screen readers.
    const region = why();
    expect(region?.textContent, LATE).toBe("");
    const before = statuses();
    const first = keep(isBatch(0));
    const button = apply()!;
    // Its words change with every «Bỏ dòng»: read out as they do, they would speak over the person (AC-6).
    expect(button.querySelector("[aria-live]"), "the button is read out by itself").toBeNull();
    await press(button);
    await waitFor(() => expect(first.isAsked()).toBe(true));
    expect(button.textContent).toBe(C.writing);
    expect(hasKeyboard(button), LOST).toBe(true);
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(why().textContent, MUTE).toBe(C.writingHolds);
    expect(seen(), UNSEEN).toBe(C.writingHolds);
    expect(why(), LATE).toBe(region);
    expect(changed(before), "more than one region is read out").toEqual([why()]);

    instead = (c) => (isBatch(1)(c) ? json({}, 500) : undefined);
    await first.release();
    await waitFor(() => expect(stopped()).not.toBeNull());
    expect(why().textContent).toBe("");
    expect(hasKeyboard(retry()), LOST).toBe(true);

    instead = () => undefined;
    const again = keep(isBatch(1));
    await press(retry());
    await waitFor(() => expect(again.isAsked()).toBe(true));
    expect(stopped(), "the sentence of the stop still stands while it goes on").toBeNull();
    expect(hasKeyboard(find(C.writing)!), LOST).toBe(true);
    expect(why().textContent, MUTE).toBe(C.writingHolds);
    expect(seen(), UNSEEN).toBe(C.writingHolds);

    await again.release();
    await waitFor(() => expect(at()).toBe(5));
    expect(document.activeElement, LOST).toBe(screen.getByText(C.done(LONG)));
    expect(why().textContent).toBe("");
  });

  it("whoever went on to something else while the rows were written is left there", async () => {
    // The search of the page opens over the screen, which holds only the import: any box outside it stands for one.
    const search = document.body.appendChild(document.createElement("input"));
    try {
      await toApply({ rows: 3 });
      const kept = keep(isBatch(0));
      await press(apply()!);
      await waitFor(() => expect(kept.isAsked()).toBe(true));
      act(() => search.focus());
      await kept.release();
      await waitFor(() => expect(at()).toBe(5));
      expect(document.activeElement, TAKEN).toBe(search);
    } finally {
      search.remove();
    }
  });

  // What tests/e2e-db/nhap-excel.spec.ts asks of the foot for the ledger row form-field-layout, read here without a server.
  it("at rest the foot holds only its buttons, before the writing and after", async () => {
    const others = () =>
      [...foot().querySelectorAll("*")].filter(
        (el) =>
          !el.closest("button") &&
          !el.querySelector("button") &&
          el.getAttribute("data-slot") !== "permitted-action",
      );
    await toApply({ rows: 3 });
    expect(others(), CROWDED).toEqual([]);
    await press(apply()!);
    await waitFor(() => expect(at()).toBe(5));
    expect(others(), CROWDED).toEqual([]);
  });

  it("undoing: the same, and the focus stays on the button", async () => {
    await toApply({ rows: 3 });
    await press(apply()!);
    await waitFor(() => expect(at()).toBe(5));
    const kept = keep((c) => c.url.endsWith("/undo"));
    const button = undo()!;
    const before = statuses();
    await press(button);
    expect(button.textContent).toBe(C.undoing);
    expect(hasKeyboard(button), LOST).toBe(true);
    expect(why().textContent, MUTE).toBe(C.undoingHolds);
    expect(seen(), UNSEEN).toBe(C.undoingHolds);
    expect(changed(before), "more than one region is read out").toEqual([why()]);
    await kept.release();
    expect(why().textContent).toBe("");
  });

  it("the notice of the press before is gone as the writing starts", async () => {
    await toApply({ rows: 3 });
    instead = (c) => (c.url === OPEN ? offline() : undefined);
    await press(apply()!);
    expect(bar()?.textContent).toContain(C.offline);
    instead = () => undefined;
    const kept = keep((c) => c.url === OPEN);
    await press(apply()!);
    expect(bar(), "the notice of the press before still stands").toBeNull();
    await kept.release();
  });
});

describe("AC-5: nothing was written, nothing is held", () => {
  it.each<[string, () => Answer, string]>([
    ["the data changed", () => json({ error: "changed" }, 409), C.changed],
    ["the project is gone", () => json({ error: "project-refused" }, 409), C.projectRefused],
    ["another import runs", () => json({ error: "matches-busy" }, 503), C.busy],
    ["no network", offline, C.offline],
    ["a server error", () => json({}, 500), C.failed],
  ])("opening the import: %s", async (_, answer, words) => {
    await toApply({ rows: 3 });
    instead = (c) => (c.url === OPEN ? answer() : undefined);
    await press(apply()!);
    expect(bar()?.textContent).toContain(words);
    expect(why().textContent).toBe("");
    await press(tab(3));
    expect(at(), HELD).toBe(3);
  });

  it("opening the import: an error thrown before it has its id", async () => {
    await toApply({ rows: 3 });
    const write = JSON.stringify;
    vi.spyOn(JSON, "stringify").mockImplementation(((value: unknown, ...more: never[]) => {
      if (typeof value === "object" && value !== null && "expected" in value) throw new Error("no");
      return write(value, ...more);
    }) as typeof JSON.stringify);
    await press(apply()!);
    expect(opens()).toEqual([]);
    expect(bar()?.textContent).toContain(C.failed);
    await press(tab(3));
    expect(at(), HELD).toBe(3);
  });

  it.each<[string, () => Answer, string]>([
    ["another import runs", () => json({ error: "matches-busy" }, 503), C.undoBusy],
    ["no network", offline, C.undoOffline],
    ["a server error", () => json({}, 500), C.undoFailed],
  ])("undoing: %s", async (_, answer, words) => {
    await toApply({ rows: 3 });
    await press(apply()!);
    await waitFor(() => expect(at()).toBe(5));
    instead = (c) => (c.url.endsWith("/undo") ? answer() : undefined);
    await press(undo()!);
    expect(document.querySelector("[data-state=hoan-tac-loi]")?.textContent).toContain(words);
    await press(tab(1));
    expect(at(), HELD).toBe(1);
  });
});

describe("AC-6: everything else is as it was", () => {
  it("another file is chosen while the one before is still being read", async () => {
    mount();
    const first = keep((c) => c.url.endsWith("/preview"));
    await choose(csv("a.csv", 2));
    expect(first.isAsked()).toBe(true);
    await choose(csv("b.csv", 5, "MX9"));
    await first.release();
    await toStep(4);
    const message = "another file could not be chosen while one was being read";
    expect(document.body.textContent, message).toContain("b.csv");
    expect(apply()?.textContent, message).toBe(C.apply(5, 0));
  });

  it("before «Áp» every step opens, by the bar and by «Quay lại», and a row is left out", async () => {
    await toApply({ rows: 3 });
    await press(skipRows()[0]!);
    expect(apply()?.textContent).toBe(C.apply(2, 0));
    await press(find(C.back)!);
    expect(at()).toBe(3);
    for (const step of [2, 4, 1]) {
      await press(tab(step));
      expect(at()).toBe(step);
    }
  });

  it("a preview that could not be read is read again by «Thử lại»", async () => {
    await toApply({ rows: 3 });
    instead = (c) => (c.url.endsWith("/preview") ? json({}, 500) : undefined);
    await press(skipRows()[0]!);
    expect(bar()?.textContent).toContain(C.failed);
    instead = () => undefined;
    const again = within(bar()!).queryByRole("button", { name: C.retry });
    expect(again, "nothing reads the preview again").not.toBeNull();
    await press(again!);
    expect(bar()).toBeNull();
    expect(apply()?.textContent).toBe(C.apply(2, 0));
  });

  it("the button that says how many places are blocked goes to the columns", async () => {
    await toApply({ rows: 3 });
    instead = async (c) => {
      if (!c.url.endsWith("/preview")) return undefined;
      const read = (await plain(c).json()) as { counts: Record<string, number> };
      return json({ ...read, counts: { ...read.counts, block: 2 } });
    };
    await press(skipRows()[0]!);
    const blocked = find(C.blocked(2));
    expect(blocked, "nothing leads to what is blocked").not.toBeNull();
    await press(blocked!);
    expect(at()).toBe(2);
  });

  // The paste dialog of the grid writes with the same button and holds itself (paste-add-dialog.tsx): it gives no `onHeld`.
  it("where the button is used without a screen to hold, its first press writes at once", async () => {
    const onDone = vi.fn();
    render(
      <ApplyBatches
        busy={false}
        blocked={false}
        onBlocked={() => {}}
        words="Áp"
        table={{ headers: ["Mã căn"], rows: [["A-1"]], sheet: null, otherSheets: [], fileName: "" }}
        choices={{ columns: {}, values: {}, units: {} }}
        promised={[]}
        newFieldColumns={[]}
        open={async () => "run-1"}
        onBusy={() => {}}
        onBanner={() => {}}
        onDone={onDone}
      />,
    );
    await mouse(screen.getByRole("button", { name: "Áp" }));
    expect(
      onDone,
      "the locks of the import screen reached the paste dialog",
    ).toHaveBeenCalledOnce();
    expect(document.querySelector("[data-sends-out]")).toBeNull();
  });
});

describe("AC-8: a second press writes nothing and undoes nothing", () => {
  const WROTE = "a second press wrote the file";
  const UNDID = "a second press undid the import";
  const noBatch = () => expect(opens().length, WROTE).toBe(0);
  const noUndo = () => expect(sent("/undo").length, UNDID).toBe(0);

  it("«Tiếp» pressed twice stops at the preview; a press meant for «Áp» writes", async () => {
    mount();
    await choose(csv("a.csv", 3));
    await toStep(3);
    await mouse(next());
    expect(at()).toBe(4);
    await mouse(apply()!);
    noBatch();
    await wait(OWN_PRESS_MS + 100);
    await mouse(apply()!);
    await waitFor(() => expect(at()).toBe(5));
  });

  it("«Áp» pressed twice leaves the import; a press meant for «Hoàn tác» undoes it", async () => {
    await toApply({ rows: 3 });
    await wait(OWN_PRESS_MS + 100);
    await mouse(apply()!);
    await waitFor(() => expect(at()).toBe(5));
    await mouse(undo()!);
    noUndo();
    await wait(OWN_PRESS_MS + 100);
    await mouse(undo()!);
    expect(at()).toBe(1);
    expect(sent("/undo").length).toBe(1);
  });

  it("the button came up under a press made long after the first one, the server being slow", async () => {
    await toApply({ rows: 3 });
    await wait(OWN_PRESS_MS + 100);
    const kept = keep(isBatch(0));
    await mouse(apply()!);
    await wait(OWN_PRESS_MS + 300);
    await kept.release();
    await waitFor(() => expect(at()).toBe(5));
    await wait(200);
    await mouse(undo()!);
    noUndo();
  });

  it("whoever keeps pressing while the server is slow does not press «Hoàn tác» in the end", async () => {
    await toApply({ rows: 3 });
    await wait(OWN_PRESS_MS + 100);
    const kept = keep(isBatch(0));
    const button = apply()!;
    await mouse(button);
    for (let i = 0; i < 2; i += 1) {
      await wait(350);
      await mouse(button);
    }
    await kept.release();
    await waitFor(() => expect(at()).toBe(5));
    // The last of these comes later than own-press.ts counts: only the chain of second-press.ts still knows it.
    for (let i = 0; i < 3; i += 1) {
      await wait(300);
      await mouse(undo()!);
      noUndo();
    }
  });

  it("Enter held down writes once and undoes nothing", async () => {
    await toApply({ rows: 3 });
    await wait(OWN_PRESS_MS + 100);
    await press(apply()!);
    await waitFor(() => expect(at()).toBe(5));
    // The focus is on the words, so the key that is still down has no button; brought to «Hoàn tác», it is dropped.
    expect(document.activeElement).toBe(screen.getByText(C.done(3)));
    undo()!.focus();
    const goesOn = fireEvent.keyDown(undo()!, { key: "Enter", repeat: true });
    expect(goesOn, UNDID).toBe(false);
  });

  it("«Thử lại» that came up under the finger waits for a press of its own", async () => {
    await toApply();
    await wait(OWN_PRESS_MS + 100);
    instead = (c) => (isBatch(1)(c) ? json({}, 500) : undefined);
    await mouse(apply()!);
    await waitFor(() => expect(stopped()).not.toBeNull());
    await mouse(retry());
    expect(batches(), WROTE).toEqual([0, 1]);
    instead = () => undefined;
    await wait(OWN_PRESS_MS + 100);
    await mouse(retry());
    await waitFor(() => expect(at()).toBe(5));
  });

  it("«Thử lại» pressed twice leaves the import; a press meant for «Hoàn tác» undoes it", async () => {
    await toApply();
    await wait(OWN_PRESS_MS + 100);
    instead = (c) => (isBatch(1)(c) ? json({}, 500) : undefined);
    await mouse(apply()!);
    await waitFor(() => expect(stopped()).not.toBeNull());
    instead = () => undefined;
    await wait(OWN_PRESS_MS + 100);
    await mouse(retry());
    await waitFor(() => expect(at()).toBe(5));
    await mouse(undo()!);
    noUndo();
    await wait(OWN_PRESS_MS + 100);
    await mouse(undo()!);
    expect(sent("/undo").length).toBe(1);
  });
});

describe("AC-9: on «Xong» only the first step opens", () => {
  const AGAIN = "a file already written can be applied again";
  it("no step goes back to the preview that was written; the first one asks for another file", async () => {
    await toApply({ rows: 3 });
    await press(apply()!);
    await waitFor(() => expect(at()).toBe(5));
    expect(
      tabs().map((t) => t.disabled),
      AGAIN,
    ).toEqual([false, true, true, true, false]);
    for (const step of [2, 3, 4]) {
      await act(async () => void fireEvent.click(tab(step)));
      await act(async () => void fireEvent.keyDown(tab(step), { key: "Enter" }));
      await settle();
      expect(apply(), AGAIN).toBeNull();
      expect(at(), AGAIN).toBe(5);
    }
    expect(undo()).not.toBeNull();
    await press(tab(1));
    expect(at()).toBe(1);
    expect(chooser()).not.toBeNull();
    for (let i = 0; i < 3; i += 1) await press(next());
    expect(apply(), AGAIN).toBeNull();
    await choose(csv("b.csv", 5, "MX9"));
    await toStep(4);
    expect(apply()?.textContent).toBe(C.apply(5, 0));
  });
});
