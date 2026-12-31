// @vitest-environment jsdom
// E3 of row NT-E (nap-tep-ai-de-xuat): the machine's guess on the real import screen. The reader is real; the server is
// a fake whose preview is the real markTable and whose /suggest answers what each case sets. One call per file, the
// mark and its two presses, a press that becomes the person's choice, every failure drawn as no guess at all, a guess
// that never covers a choice already made, a guess dropped with the shape it was made for, the tie row's order, a soft
// guess on a column the tiers already keep, and the custom fold that opens by itself.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import {
  isHeld,
  markTable,
  matchColumns,
  NO_CHOICES,
  TARGET_CONCEPT,
  type Choices,
  type LayerView,
  type Suggestion,
} from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { HELD_COPY as H, IMPORT_COPY as C, MAPPING_COPY as M } from "@/modules/imports/ui/copy";

import { keepHeld } from "./cot-cho";
import { keepEveryColumn } from "./cot-cho-man";
import { xlsxOf } from "./fixtures/nhap-excel/xlsx-sinh";

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
// 0 unit code, 1 price, 2 a header hint (one candidate), 3 a new number field, 4 a header hint, 5 a new text field.
const CSV = [
  "Mã căn,Giá chào,Hướng BC,Phí QL,Sổ,Ghi chú",
  'A1-01,"4,65 tỷ",Đông,15000,Đã có,gọi trước',
  'A1-02,"3,9 tỷ",Tây,12000,Chờ sổ,',
].join("\n");
// The three tiers settle every column of this one: nothing to ask.
const SETTLED = ["Mã căn,Giá chào", 'A1-01,"4,65 tỷ"'].join("\n");

const HINT: Suggestion = {
  index: 2,
  meaning: { standard: "Unit.directionFaces" },
  reason: "Đông, Tây là hướng.",
};
const FEE: Suggestion = {
  index: 3,
  meaning: { custom: { name: "Phí quản lý", kind: "number", options: [] } },
  reason: "Số tiền mỗi tháng.",
};
const PAPERS: Suggestion = {
  index: 4,
  meaning: { standard: "Listing.legalStatus" },
  reason: "Tình trạng sổ.",
};
const NOTE: Suggestion = {
  index: 5,
  meaning: { standard: "Listing.occupantType" },
  reason: "Câu về người ở.",
};
const ALL = [HINT, FEE, PAPERS, NOTE];

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

type Body = { headers: string[]; rows: string[][]; choices: Choices };
type Reply = (body: Body) => Promise<Response>;

/** The fake server. `reply` answers /suggest; by default every guess of ALL. */
function server(
  reply: Reply = async () => Response.json({ suggestions: ALL }),
  preview?: () => Response | undefined,
) {
  const previews: Body[] = [];
  const asks: Body[] = [];
  const opens: Body[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      const body = JSON.parse(String(init.body)) as Body;
      if (url.endsWith("/preview")) {
        previews.push(body);
        const set = preview?.();
        if (set) return set;
        return Response.json(
          markTable(
            { headers: body.headers, rows: body.rows },
            { layer: LAYER, today: "2026-12-14", units: new Map(), listed: new Set() },
            body.choices,
          ),
        );
      }
      if (url.endsWith("/suggest")) {
        asks.push(body);
        return reply(body);
      }
      if (url === "/api/v1/imports") {
        opens.push(body);
        return Response.json({ id: "run-1" }, { status: 201 });
      }
      if (url.endsWith("/batches"))
        return Response.json({ created: body.rows.length, done: true, learned: [] });
      return Response.json({}, { status: 404 });
    }),
  );
  return { previews, asks, opens };
}

const mount = () =>
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );

async function choose(file: File) {
  const input = screen.getByLabelText(C.drop) as HTMLInputElement;
  await act(async () => {
    fireEvent.change(input, { target: { files: [file] } });
  });
}
const pickFile = (name: string, text: BlobPart) => choose(new File([text], name));
/** A file whose read waits until `release`, as a large one does. */
function slowFile(name: string, text: string) {
  let release: () => void = () => {};
  const read = new Promise<void>((r) => (release = r));
  const file = new File([text], name);
  const bytes = file.arrayBuffer.bind(file);
  Object.defineProperty(file, "arrayBuffer", { value: () => read.then(bytes) });
  return { file, release: () => act(async () => release()) };
}
const tab = (step: number) => screen.getAllByRole("tab")[step - 1]!;
const nextButton = () => screen.getByRole("button", { name: new RegExp(`^${C.next}`) });
const stepTwo = () =>
  waitFor(() => {
    const s = document.querySelector('[data-slot="ghep-cot-chuan"]');
    if (!s) throw new Error("no column step");
    return s as HTMLElement;
  });

async function openStep(s: ReturnType<typeof server>, text: BlobPart = CSV, name = "hang.csv") {
  await pickFile(name, text);
  await waitFor(() => expect(s.previews.length).toBeGreaterThan(0));
  fireEvent.click(nextButton());
  return stepTwo();
}
const marks = () => [...document.querySelectorAll<HTMLElement>('[data-source="may-doan"]')];
const markOf = (index: number) =>
  document.querySelector<HTMLElement>(`[data-col="${index}"] [data-source="may-doan"]`);
const rowOf = (index: number) => document.querySelector<HTMLElement>(`[data-col="${index}"]`)!;
const asksLeft = (step: HTMLElement) =>
  Number(/\d+/.exec(step.querySelector('[data-slot="con-cau"]')!.textContent ?? "")?.[0] ?? 0);
const folds = () => [...document.querySelectorAll<HTMLButtonElement>('[data-slot="goi-cot"]')];
const fold = (head: string) => folds().find((b) => b.textContent?.includes(head))!;
/** Every notice of the wizard, wherever it stands: its banner is a status outside the step, not an alert inside it. */
const notices = () =>
  [...document.querySelectorAll('[data-state^="banner-"], [role="alert"]')].map(
    (n) => n.getAttribute("data-state") ?? n.textContent,
  );
const flush = () => act(async () => new Promise((r) => setTimeout(r, 0)));

describe("nap-tep-ai-man (E3)", () => {
  it("(1) one call per file: a choice and a new header row ask nothing more; a new file asks again; a settled file never asks", async () => {
    const s = server();
    mount();
    await pickFile("hang.csv", CSV);
    await waitFor(() => expect(s.previews).toHaveLength(1));
    await flush();
    expect(s.asks).toHaveLength(0);
    fireEvent.click(nextButton());
    const step = await stepTwo();
    await waitFor(() => expect(marks().length).toBeGreaterThan(0));
    // The table and the person's choices, the same body the preview read: no list of columns goes up (AC-1). What the
    // file is about goes with the preview alone, never with the guess (row NT-D, AC-9).
    const { about, ...table } = s.previews[0] as Record<string, unknown>;
    expect(about).toBeDefined();
    expect(s.asks[0]).not.toHaveProperty("about");
    expect(s.asks).toEqual([table]);
    expect(Object.keys(s.asks[0]!).sort()).toEqual(["choices", "headers", "rows"]);
    expect(s.asks[0]!.headers).toEqual(CSV.split("\n")[0]!.split(","));
    await act(async () => fireEvent.click(within(rowOf(4)).getByRole("button", { name: M.yes })));
    await waitFor(() => expect(s.previews.length).toBeGreaterThan(1));
    fireEvent.click(screen.getByRole("button", { name: C.back }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.pickHeader(2) })));
    fireEvent.click(nextButton());
    await stepTwo();
    await flush();
    expect(s.asks).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: C.back }));
    await openStep(s, CSV, "hang-2.csv");
    await waitFor(() => expect(s.asks).toHaveLength(2));
    fireEvent.click(screen.getByRole("button", { name: C.back }));
    await openStep(s, SETTLED, "gon.csv");
    await flush();
    expect(s.asks).toHaveLength(2);
    expect(step).toBeTruthy();
  });

  it("(2) each guess carries the mark, the field it names, its reason and its presses", async () => {
    const s = server();
    mount();
    await openStep(s);
    await waitFor(() => expect(marks()).toHaveLength(ALL.length));
    for (const g of ALL) {
      const m = markOf(g.index)!;
      expect(m.textContent).toContain(M.guessTag);
      expect(m.textContent).toContain(g.reason);
    }
    expect(markOf(3)!.textContent).toContain(M.guessCustom("Phí quản lý", M.kinds.number));
    expect(markOf(2)!.textContent).toContain(label(TARGET_CONCEPT["Unit.directionFaces"]));
    for (const i of [3, 5]) {
      const presses = within(markOf(i)!)
        .getAllByRole("button")
        .map((b) => b.textContent);
      expect(presses).toEqual([M.guessYes, M.guessNo]);
    }
  });

  it("(3) «yes» becomes the person's choice; «no» drops the mark and changes nothing; no press sends nothing", async () => {
    const s = server();
    mount();
    const step = await openStep(s);
    await waitFor(() => expect(marks()).toHaveLength(ALL.length));
    const before = asksLeft(step);
    expect(s.previews.at(-1)!.choices.columns).toEqual({});
    await act(async () => fireEvent.click(within(rowOf(4)).getAllByRole("button")[0]!));
    await waitFor(() => expect(asksLeft(step)).toBe(before - 1));
    expect(s.previews.at(-1)!.choices.columns[4]).toEqual({
      target: { standard: "Listing.legalStatus" },
    });
    await act(async () =>
      fireEvent.click(within(markOf(3)!).getByRole("button", { name: M.guessYes })),
    );
    await waitFor(() =>
      expect(s.previews.at(-1)!.choices.columns[3]).toEqual({
        target: { newField: { name: "Phí quản lý", kind: "number", options: [] } },
      }),
    );
    expect(markOf(3)).toBeNull();
    const sent = s.previews.length;
    await act(async () =>
      fireEvent.click(within(markOf(5)!).getByRole("button", { name: M.guessNo })),
    );
    expect(markOf(5)).toBeNull();
    expect(s.previews).toHaveLength(sent);
    expect(s.previews.at(-1)!.choices.columns[5]).toBeUndefined();
    expect(markOf(2)).not.toBeNull();
    expect(s.previews.at(-1)!.choices.columns[2]).toBeUndefined();
  });

  it("(4) an empty answer, a server error, no network and a hang each leave the step as the three tiers drew it", async () => {
    const replies: Reply[] = [
      async () => Response.json({ suggestions: [] }),
      async () => Response.json({ error: "server-error" }, { status: 500 }),
      // A body that looks right under a status that is not, and bodies of another shape under a status that is.
      async () => Response.json({ suggestions: ALL }, { status: 500 }),
      async () => Response.json({ suggestions: "ALL" }),
      async () => Response.json(null),
      async () => new Response("<html>"),
      async () => {
        throw new TypeError("Failed to fetch");
      },
      () => new Promise<Response>(() => {}),
    ];
    for (const reply of replies) {
      const s = server(reply);
      mount();
      await openStep(s);
      await waitFor(() => expect(s.asks).toHaveLength(1));
      await flush();
      expect(marks()).toHaveLength(0);
      expect(notices()).toEqual([]);
      expect(document.querySelectorAll('[role="alertdialog"], [role="dialog"]')).toHaveLength(0);
      expect((nextButton() as HTMLButtonElement).disabled).toBe(false);
      cleanup();
      vi.unstubAllGlobals();
    }
    // Control: the same reading names a notice when there is one, here a preview the server fails.
    let broken = false;
    const s = server(undefined, () => (broken ? Response.json({}, { status: 500 }) : undefined));
    mount();
    await openStep(s);
    await waitFor(() => expect(marks()).toHaveLength(ALL.length));
    expect(notices()).toEqual([]);
    broken = true;
    await act(async () => fireEvent.click(within(rowOf(4)).getByRole("button", { name: M.yes })));
    await waitFor(() => expect(notices()).toEqual(["banner-failed"]));
  });

  it("(5) a guess that comes after the person chose that column is not shown", async () => {
    let release: (r: Response) => void = () => {};
    const s = server(() => new Promise<Response>((r) => (release = r)));
    mount();
    await openStep(s);
    await waitFor(() => expect(s.asks).toHaveLength(1));
    await act(async () => fireEvent.click(within(rowOf(4)).getByRole("button", { name: M.yes })));
    await waitFor(() => expect(s.previews.at(-1)!.choices.columns[4]).toBeDefined());
    await act(async () => release(Response.json({ suggestions: ALL })));
    await waitFor(() => expect(marks().length).toBe(ALL.length - 1));
    expect(markOf(4)).toBeNull();
  });

  it("(6) a new header row drops the guesses and asks nothing more; going back without a change keeps them", async () => {
    const s = server();
    mount();
    await openStep(s);
    await waitFor(() => expect(marks()).toHaveLength(ALL.length));
    fireEvent.click(screen.getByRole("button", { name: C.back }));
    fireEvent.click(nextButton());
    await stepTwo();
    expect(marks()).toHaveLength(ALL.length);
    fireEvent.click(screen.getByRole("button", { name: C.back }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.pickHeader(2) })));
    fireEvent.click(nextButton());
    await stepTwo();
    await flush();
    expect([marks().length, s.asks.length]).toEqual([0, 1]);
  });

  it("(6) another sheet of the same file drops the guesses and asks nothing more", async () => {
    const rows = CSV.split("\n").map((l) =>
      l.replaceAll(/"([^"]*)"/g, (_m, v) => v.replace(",", ".")).split(","),
    );
    const other = [
      ["Mã căn", "Hướng BC", "Phí QL", "Sổ"],
      ["B1-01", "Nam", "9000", "Đã có"],
    ];
    const book = xlsxOf([
      { name: "Trang A", rows },
      { name: "Trang B", rows: other },
    ]);
    const s = server();
    mount();
    await openStep(s, book as BlobPart, "hai-trang.xlsx");
    await waitFor(() => expect(marks()).toHaveLength(ALL.length));
    fireEvent.click(screen.getByRole("button", { name: C.back }));
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: C.sheetButton("Trang B", 1) })),
    );
    await waitFor(() => expect(s.previews.at(-1)!.headers).toEqual(other[0]));
    fireEvent.click(nextButton());
    await stepTwo();
    await flush();
    expect([marks().length, s.asks.length]).toEqual([0, 1]);
  });

  it("(7) on a tie row the tier's words stay and the press of the guessed field stands first", async () => {
    const other: Suggestion = {
      index: 2,
      meaning: { standard: "Unit.floor" },
      reason: "Thử một trường khác.",
    };
    const s = server(async () => Response.json({ suggestions: [other] }));
    mount();
    await openStep(s);
    await waitFor(() => expect(markOf(2)).not.toBeNull());
    const row = rowOf(2);
    const hinted = label(TARGET_CONCEPT["Unit.directionFaces"]);
    expect(row.textContent).toContain(M.why["header-hint"](hinted));
    const presses = within(row)
      .getAllByRole("button")
      .map((b) => b.textContent);
    expect(presses).toEqual([
      M.otherIs(label(TARGET_CONCEPT["Unit.floor"])),
      M.otherIs(hinted),
      M.notThis,
    ]);
    // A guess of a custom field stands first too, under the name it would be kept with, and is sent whole.
    cleanup();
    vi.unstubAllGlobals();
    const own = {
      name: "Hướng ban công",
      kind: "single_select" as const,
      options: ["Đông", "Tây"],
    };
    const u = server(async () =>
      Response.json({ suggestions: [{ ...other, meaning: { custom: own } }] }),
    );
    mount();
    await openStep(u);
    await waitFor(() => expect(markOf(2)).not.toBeNull());
    const first = within(rowOf(2)).getAllByRole("button")[0]!;
    expect(first.textContent).toBe(M.keepNamed(own.name));
    await act(async () => fireEvent.click(first));
    await waitFor(() =>
      expect(u.previews.at(-1)!.choices.columns[2]).toEqual({ target: { newField: own } }),
    );
    // Control: a guess that agrees with the tier keeps the tier's own order.
    cleanup();
    vi.unstubAllGlobals();
    const t = server(async () => Response.json({ suggestions: [HINT] }));
    mount();
    await openStep(t);
    await waitFor(() => expect(markOf(2)).not.toBeNull());
    expect(
      within(rowOf(2))
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual([M.yes, M.notThis]);
  });

  it("(7) on a value tie the value tier's question stays and the press of the guessed field stands first", async () => {
    // Decimals from 20 to 60 read as a price in billions and as an area alike; the tier names the price first.
    const tie = ["Mã căn,Cột 2", 'A1-01,"45,5"', 'A1-02,"52,3"', 'B2-05,"38,7"'].join("\n");
    const area: Suggestion = {
      index: 1,
      meaning: { standard: "Unit.livingArea" },
      reason: "Số từ 38 đến 52.",
    };
    const s = server(async () => Response.json({ suggestions: [area] }));
    mount();
    const step = await openStep(s, tie);
    await waitFor(() => expect(markOf(1)).not.toBeNull());
    const [price, living] = [
      label(TARGET_CONCEPT["Listing.listPrice"]),
      label(TARGET_CONCEPT["Unit.livingArea"]),
    ];
    const row = rowOf(1);
    expect(row.textContent).toContain(M.why["value-tie"](price, living));
    expect(markOf(1)!.textContent).toContain(area.reason);
    expect(
      within(row)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual([M.otherIs(living), M.otherIs(price)]);
    const before = asksLeft(step);
    await act(async () => fireEvent.click(within(row).getAllByRole("button")[0]!));
    await waitFor(() => expect(asksLeft(step)).toBe(before - 1));
    expect(s.previews.at(-1)!.choices.columns[1]).toEqual({
      target: { standard: "Unit.livingArea" },
    });
    // Control: a guess that names the field the tier asks about leaves the presses of that question as they were.
    cleanup();
    vi.unstubAllGlobals();
    const agrees: Suggestion = { ...area, meaning: { standard: "Listing.listPrice" } };
    const t = server(async () => Response.json({ suggestions: [agrees] }));
    mount();
    await openStep(t, tie);
    await waitFor(() => expect(markOf(1)).not.toBeNull());
    expect(
      within(rowOf(1))
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual([M.yes, M.otherIs(living)]);
  });

  it("(8) a standard guess on a column kept as a custom field asks nothing more and sends nothing unless pressed", async () => {
    const base = server(async () => Response.json({ suggestions: [] }));
    mount();
    const plain = await openStep(base);
    await waitFor(() => expect(base.asks).toHaveLength(1));
    const n = asksLeft(plain);
    cleanup();
    vi.unstubAllGlobals();
    const s = server(async () => Response.json({ suggestions: [NOTE] }));
    mount();
    const step = await openStep(s);
    await waitFor(() => expect(markOf(5)).not.toBeNull());
    expect(asksLeft(step)).toBe(n);
    expect((nextButton() as HTMLButtonElement).disabled).toBe(false);
    expect(s.previews.at(-1)!.choices.columns[5]).toBeUndefined();
    await act(async () =>
      fireEvent.click(within(markOf(5)!).getByRole("button", { name: M.guessYes })),
    );
    await waitFor(() =>
      expect(s.previews.at(-1)!.choices.columns[5]).toEqual({
        target: { standard: "Listing.occupantType" },
      }),
    );
  });

  it("(9) the custom fold opens by itself when a pressed guess goes into it; the other folds stay closed", async () => {
    const s = server(async () => Response.json({ suggestions: [FEE] }));
    mount();
    // A seventh column with a header and no value, so the fold of the empty columns is on the step too.
    const withEmpty = CSV.split("\n")
      .map((line, i) => `${line},${i === 0 ? "Cột dự phòng" : ""}`)
      .join("\n");
    await openStep(s, withEmpty);
    // The column waits outside the folds (row nap-tep-cot-la-cho-bam-giu), so its guess is seen with every fold closed.
    await waitFor(() => expect(markOf(3)).not.toBeNull());
    expect(folds().map((b) => b.getAttribute("aria-expanded"))).not.toContain("true");
    await act(async () =>
      fireEvent.click(within(markOf(3)!).getByRole("button", { name: M.guessYes })),
    );
    await waitFor(() => expect(fold(M.customHint).getAttribute("aria-expanded")).toBe("true"));
    const custom = fold(M.customHint);
    expect(fold(M.ownerHead(0, 0, 1))).toBeTruthy();
    for (const other of folds().filter((b) => b !== custom))
      expect(other.getAttribute("aria-expanded")).toBe("false");
    // It opened by itself, and the person can still shut it.
    fireEvent.click(custom);
    expect(fold(M.customHint).getAttribute("aria-expanded")).toBe("false");
    // Control: a guess on a column outside it, or no guess at all, leaves it closed.
    cleanup();
    vi.unstubAllGlobals();
    const outside = server(async () => Response.json({ suggestions: [PAPERS] }));
    mount();
    await openStep(outside);
    await waitFor(() => expect(markOf(4)).not.toBeNull());
    expect(fold(M.customHint).getAttribute("aria-expanded")).toBe("false");
    cleanup();
    vi.unstubAllGlobals();
    const t = server(async () => Response.json({ error: "server-error" }, { status: 500 }));
    mount();
    await openStep(t);
    await waitFor(() => expect(t.asks).toHaveLength(1));
    await flush();
    expect(fold(M.customHint).getAttribute("aria-expanded")).toBe("false");
  });

  it("(10) the person reaches Áp without a press on a guess, and the import carries no guess, whether the guess came or the door failed", async () => {
    const replies: [Reply, number][] = [
      [async () => Response.json({ suggestions: ALL }), ALL.length],
      [async () => Response.json({ error: "server-error" }, { status: 500 }), 0],
    ];
    for (const [reply, shown] of replies) {
      const s = server(reply);
      mount();
      await openStep(s);
      await waitFor(() => expect(s.asks).toHaveLength(1));
      await waitFor(() => expect(marks()).toHaveLength(shown));
      // The waiting columns are answered as they stand (row nap-tep-cot-la-cho-bam-giu): the guesses stay unpressed.
      // Until then a guess shown and not pressed is no answer: the column still waits and nothing is chosen (AC-8).
      expect(s.previews.at(-1)!.choices.columns).toEqual({});
      await keepEveryColumn();
      for (let i = 0; i < 2; i += 1) fireEvent.click(nextButton());
      const apply = screen.getByRole("button", { name: /^Áp/ });
      await act(async () => fireEvent.click(apply));
      await waitFor(() => expect(s.opens).toHaveLength(1));
      const { headers, rows, choices } = s.opens[0]!;
      const untouched = matchColumns(headers, LAYER, NO_CHOICES, rows);
      expect(untouched.some(isHeld)).toBe(true);
      expect(choices.columns).toEqual(keepHeld(untouched).columns);
      cleanup();
      vi.unstubAllGlobals();
    }
  });

  it("an answer for the first file that comes after a second file was chosen is never drawn on the second", async () => {
    let releaseFirst: (r: Response) => void = () => {};
    let n = 0;
    const s = server(() =>
      ++n === 1
        ? new Promise<Response>((r) => (releaseFirst = r))
        : Promise.resolve(Response.json({ suggestions: [] })),
    );
    mount();
    await openStep(s);
    await waitFor(() => expect(s.asks).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: C.back }));
    await openStep(s, CSV, "hang-b.csv");
    await waitFor(() => expect(s.asks).toHaveLength(2));
    await act(async () => releaseFirst(Response.json({ suggestions: ALL })));
    await flush();
    expect(marks()).toHaveLength(0);
  });

  // S4-r7: the wizard kept the first file on the screen while it read the second, so the column step could be opened
  // between the two: the first file was asked about again and its guesses stood on the second file's columns.
  const SECOND = ["Mã căn,Giá chào,Sổ,Hướng BC,Phí", 'B1-01,"5,1 tỷ",Đã có,Nam,9000'].join("\n");
  const headersOf = (csv: string) => csv.split("\n")[0]!.split(",");
  const echo: Reply = async (body) =>
    Response.json({
      suggestions: body.headers[2] === "Hướng BC" ? ALL : [{ ...PAPERS, index: 2 }],
    });

  it("the column step cannot open on the first file while a second one is read, and the second is asked about once", async () => {
    const s = server(echo);
    mount();
    await openStep(s);
    await waitFor(() => expect(marks()).toHaveLength(ALL.length));
    fireEvent.click(screen.getByRole("button", { name: C.back }));
    const second = slowFile("hang-b.csv", SECOND);
    await choose(second.file);
    await act(async () => fireEvent.click(tab(2)));
    await flush();
    expect(document.querySelector('[data-slot="ghep-cot-chuan"]')).toBeNull();
    expect(s.asks).toHaveLength(1);
    await second.release();
    await waitFor(() => expect(s.previews.at(-1)!.headers).toEqual(headersOf(SECOND)));
    await act(async () => fireEvent.click(tab(2)));
    await stepTwo();
    await waitFor(() => expect(marks()).toHaveLength(1));
    expect(s.asks.map((a) => a.headers)).toEqual([headersOf(CSV), headersOf(SECOND)]);
    expect(markOf(2)!.textContent).toContain(PAPERS.reason);
  });

  it("a first file whose read ends after the second one's never takes the screen back", async () => {
    const s = server(echo);
    mount();
    const first = slowFile("hang-a.csv", CSV);
    await choose(first.file);
    await openStep(s, SECOND, "hang-b.csv");
    await waitFor(() => expect(marks()).toHaveLength(1));
    const sent = s.previews.length;
    await first.release();
    await flush();
    expect(screen.queryByText(/hang-a\.csv/)).toBeNull();
    expect(screen.getByText(/hang-b\.csv/)).toBeTruthy();
    expect([s.previews.length, s.asks.length, marks().length]).toEqual([sent, 1, 1]);
  });

  // Every other way an answer can come late for the table it was asked about.
  it("an answer that comes after another header row, or while a second file is read, is never drawn", async () => {
    let release: (r: Response) => void = () => {};
    const held: Reply = () => new Promise<Response>((r) => (release = r));
    const s = server(held);
    mount();
    await openStep(s);
    await waitFor(() => expect(s.asks).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: C.back }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.pickHeader(2) })));
    await act(async () => release(Response.json({ suggestions: ALL })));
    fireEvent.click(nextButton());
    await stepTwo();
    await flush();
    expect([marks().length, s.asks.length]).toEqual([0, 1]);
    cleanup();
    vi.unstubAllGlobals();
    let n = 0;
    const t = server((body) =>
      ++n === 1 ? held(body) : Promise.resolve(Response.json({ suggestions: [] })),
    );
    mount();
    await openStep(t);
    await waitFor(() => expect(t.asks).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: C.back }));
    const second = slowFile("hang-b.csv", CSV);
    await choose(second.file);
    await act(async () => release(Response.json({ suggestions: ALL })));
    await second.release();
    await waitFor(() => expect((nextButton() as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(nextButton());
    await stepTwo();
    await waitFor(() => expect(t.asks).toHaveLength(2));
    await flush();
    expect(marks()).toHaveLength(0);
  });

  it("an answer that comes while the person is back on the file step is there when the column step opens again", async () => {
    let release: (r: Response) => void = () => {};
    const s = server(() => new Promise<Response>((r) => (release = r)));
    mount();
    await openStep(s);
    await waitFor(() => expect(s.asks).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: C.back }));
    await act(async () => release(Response.json({ suggestions: ALL })));
    fireEvent.click(nextButton());
    await stepTwo();
    expect([marks().length, s.asks.length]).toEqual([ALL.length, 1]);
  });

  it("each «Không phải» stays with its file: both stay answered, and a new file shows its guesses again", async () => {
    const s = server();
    mount();
    await openStep(s);
    await waitFor(() => expect(marks()).toHaveLength(ALL.length));
    for (const i of [3, 5])
      await act(async () =>
        fireEvent.click(within(markOf(i)!).getByRole("button", { name: M.guessNo })),
      );
    expect([markOf(3), markOf(5)]).toEqual([null, null]);
    fireEvent.click(screen.getByRole("button", { name: C.back }));
    await openStep(s, CSV, "hang-2.csv");
    await waitFor(() => expect(marks()).toHaveLength(ALL.length));
  });

  it("the keyboard stays on the column's row after either press (design §4)", async () => {
    for (const press of [M.guessYes, M.guessNo]) {
      server();
      mount();
      await pickFile("hang.csv", CSV);
      await waitFor(() => expect((nextButton() as HTMLButtonElement).disabled).toBe(false));
      fireEvent.click(nextButton());
      await stepTwo();
      for (const i of [3, 5]) {
        await waitFor(() => expect(markOf(i)).not.toBeNull());
        await act(async () =>
          fireEvent.click(within(markOf(i)!).getByRole("button", { name: press })),
        );
        await waitFor(() => expect(markOf(i)).toBeNull());
        await flush();
        expect(
          document.activeElement?.closest("[data-col]")?.getAttribute("data-col"),
          `${press} on column ${i}`,
        ).toBe(String(i));
      }
      cleanup();
      vi.unstubAllGlobals();
    }
  });

  it("a guess that only changes the kind of the new field is shown on its column", async () => {
    const text: Suggestion = {
      index: 3,
      meaning: { custom: { name: "Phí QL", kind: "text", options: [] } },
      reason: "Có ô ghi chữ.",
    };
    const s = server(async () => Response.json({ suggestions: [text] }));
    mount();
    await openStep(s);
    await waitFor(() =>
      expect(markOf(3)?.textContent).toContain(M.guessCustom("Phí QL", M.kinds.text)),
    );
  });

  it("a part of the code and a column nothing reads carry the mark and its two presses too", async () => {
    // Column 1 holds the head of every unit code; 2-4 share one name, so each waits under a name of its own.
    const csv = [
      "Mã căn,Nhóm,Lạ,Lạ,Lạ",
      "A1-01,A1,x y,x y,x y",
      "A2-02,A2,z t,z t,z t",
      "A1-03,A1,u v,u v,u v",
    ].join("\n");
    const guesses: Suggestion[] = [
      { index: 1, meaning: { standard: "Unit.buildingName" }, reason: "Đầu mã căn." },
      { index: 4, meaning: { standard: "Unit.floor" }, reason: "Thử một trường." },
    ];
    const s = server(async () => Response.json({ suggestions: guesses }));
    mount();
    await openStep(s, csv);
    await waitFor(() => expect(marks()).toHaveLength(guesses.length));
    expect(rowOf(1).textContent).toContain(H.codePart);
    expect(rowOf(4).textContent).toContain(H.into("Lạ (tệp 2)", false));
    for (const g of guesses) {
      expect(markOf(g.index)!.textContent).toContain(g.reason);
      expect(
        within(markOf(g.index)!)
          .getAllByRole("button")
          .map((b) => b.textContent),
      ).toEqual([M.guessYes, M.guessNo]);
    }
  });

  it("a guess whose standard field another column took since it came is no longer shown", async () => {
    const twin: Suggestion = {
      index: 5,
      meaning: { standard: "Unit.directionFaces" },
      reason: "Cũng là hướng.",
    };
    const s = server(async () => Response.json({ suggestions: [HINT, twin] }));
    mount();
    const step = await openStep(s);
    await waitFor(() => expect(markOf(5)).not.toBeNull());
    await act(async () => fireEvent.click(within(rowOf(2)).getAllByRole("button")[0]!));
    await waitFor(() => expect(s.previews.at(-1)!.choices.columns[2]).toBeDefined());
    await waitFor(() => expect(markOf(5)).toBeNull());
    expect(s.previews.at(-1)!.choices.columns[5]).toBeUndefined();
    expect(step.textContent).not.toContain(M.why["same-target"]);
  });
});
