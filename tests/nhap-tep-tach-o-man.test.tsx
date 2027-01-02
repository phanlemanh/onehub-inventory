// @vitest-environment jsdom
// E3 and E4 of NT-C3 (nap-tep-tach-o-nhieu-nghia; AC-3, AC-4, AC-7), written before the screen: on the step of values
// each group of split cells says which part goes to which field and which to the note; the sale proposal is one question
// with its row count, the «cần người» mark and two buttons; a row whose status column says otherwise shows both; nothing
// changes until a person says yes, and the answer travels in the choices of the next preview and of the batch, never among
// the answers the dictionary learns. The reader, markTable and ImportWizard are real; the server is a fake that answers
// each preview with markTable's own table and records every call.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { SessionRoles } from "@/modules/identity/ui";
import { fold, label } from "@/modules/company-config";
import { handGroups, type HandCell } from "./support/nhom-tay-tach-o";
import { markTable, type Choices, type LayerView, type MarkedTable } from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";

import { keepOnTheWay } from "./cot-cho-man";

/** The company has its note field (Task 5, route d′), so a sheet with no note column still splits its cells. */
const NOTE_LAYER: LayerView = {
  labels: [],
  fields: [{ code: "ghi_chu", name: NOTE_HEADER, kind: "text", options: [] }],
  aliases: [],
  templates: [],
};
const BARE: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const SOLD = { standardStatus: "Withdrawn", withdrawnReason: "sold_elsewhere" };

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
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
/** Every unit code of the file is one unit of the catalog, so every row the file does not repeat makes a listing. */
const ctxOf = (rows: readonly (readonly string[])[], layer: LayerView) => ({
  layer,
  today: "2026-12-20",
  units: new Map(
    rows.map((r) => [
      fold(r[0] ?? ""),
      { kind: "catalog" as const, via: "catalog" as const, unitKeys: [`k-${fold(r[0] ?? "")}`] },
    ]),
  ),
  listed: new Set<string>(),
});

function server(layer: LayerView) {
  const calls: { url: string; body: Body }[] = [];
  const tables: MarkedTable[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      const body = JSON.parse(String(init.body)) as Body;
      calls.push({ url, body });
      if (url.endsWith("/preview")) {
        const t = markTable(body, ctxOf(body.rows, layer), body.choices);
        tables.push(t);
        return Response.json(t);
      }
      if (url === "/api/v1/imports") return Response.json({ id: "run-1" }, { status: 201 });
      if (url.endsWith("/batches")) return Response.json({ created: 1, done: true, learned: [] });
      return Response.json({}, { status: 404 });
    }),
  );
  return {
    tables,
    previews: () => calls.filter((c) => c.url.endsWith("/preview")).map((c) => c.body),
    batches: () => calls.filter((c) => c.url.endsWith("/batches")).map((c) => c.body),
  };
}

const csv = (rows: readonly (readonly string[])[]) =>
  rows.map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(",")).join("\n");

/** Opens the screen on a file and goes to one of its steps, counted from 1. */
async function open(file: File, step: number, layer: LayerView = NOTE_LAYER) {
  const s = server(layer);
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  await act(async () => {
    fireEvent.change(screen.getByLabelText(C.drop), { target: { files: [file] } });
  });
  await waitFor(() => expect(s.previews()).toHaveLength(1));
  await keepOnTheWay();
  await goTo(step);
  return s;
}
const openRows = (rows: readonly (readonly string[])[], step = 3) =>
  open(new File([csv(rows)], "tep.csv"), step);
async function goTo(step: number) {
  await act(async () => {
    fireEvent.click(screen.getAllByRole("tab")[step - 1]!);
  });
}
async function press(name: string) {
  await act(async () => {
    fireEvent.click(within(proposalBox()).getByRole("button", { name }));
  });
}
async function apply(s: ReturnType<typeof server>) {
  await goTo(4);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /^Áp \d+ dòng/ }));
  });
  await waitFor(() => expect(s.batches().length).toBeGreaterThan(0));
}

const proposalBoxes = () => [...document.querySelectorAll<HTMLElement>('[data-slot="de-xuat"]')];
const proposalBox = () => {
  const [box, ...more] = proposalBoxes();
  if (!box || more.length > 0) throw new Error(`${proposalBoxes().length} proposal questions`);
  return box;
};
/** The group of split cells whose heading names this cell as written. */
const groupOf = (raw: string) => {
  const found = [...document.querySelectorAll<HTMLElement>('[data-slot="nhom-tach"]')].filter((g) =>
    g.querySelector("[data-slot='o-goc']")?.textContent?.includes(`«${raw}»`),
  );
  if (found.length !== 1) throw new Error(`${found.length} groups for ${raw}`);
  return found[0]!;
};
const partsOf = (group: HTMLElement) =>
  within(group)
    .getAllByRole("listitem")
    .map((li) => li.textContent);
const allParts = () =>
  [...document.querySelectorAll<HTMLElement>('[data-slot="nhom-tach"] li')].map(
    (li) => li.textContent,
  );

const LEGAL = label("LegalStatus");
const HEADERS = ["Mã căn", "Pháp lý", "Trạng thái"];
/** Two rows split the same way, one row against its status column, a deposit, and two cells read whole. */
const FILE = [
  HEADERS,
  ["TO-1", "Sổ hồng, chủ k nghe máy, đã bán", ""],
  ["TO-2", "Sổ hồng, chủ k nghe máy, đã bán", ""],
  ["TO-3", "HĐMB - đã bán", "Đang bán"],
  ["TO-4", "Sổ hồng", "Đang bán"],
  ["TO-5", "HĐMB, đã cọc", ""],
  ["TO-6", "HĐMB", ""],
];
/** The same file with its sale words taken out by hand: what a row reads when nobody says yes. */
const PLAIN = [
  HEADERS,
  ["TO-1", "Sổ hồng, chủ k nghe máy", ""],
  ["TO-2", "Sổ hồng, chủ k nghe máy", ""],
  ["TO-3", "HĐMB", "Đang bán"],
  ...FILE.slice(4),
];
const STATUS_AT = 2;

describe("each group of split cells says where each part goes (AC-7)", () => {
  it("a group shows its cell, its cells counted, and the place of every part", async () => {
    await openRows(FILE);
    const twice = groupOf("Sổ hồng, chủ k nghe máy, đã bán");
    expect(twice.querySelector("[data-slot='o-goc']")!.textContent).toBe(
      C.inColumn("Sổ hồng, chủ k nghe máy, đã bán", "Pháp lý", 2),
    );
    expect(partsOf(twice)).toEqual([
      C.partTo("Sổ hồng", LEGAL),
      C.partTo("chủ k nghe máy", C.toNote),
      C.partTo("đã bán", C.toProposal),
    ]);
    expect(partsOf(groupOf("HĐMB - đã bán"))).toEqual([
      C.partTo("HĐMB", LEGAL),
      C.partTo("đã bán", C.toProposal),
    ]);
  });

  it("a deposit part goes to the note as written and is counted, never proposed", async () => {
    await openRows(FILE);
    expect(partsOf(groupOf("HĐMB, đã cọc"))).toEqual([
      C.partTo("HĐMB", LEGAL),
      C.partTo("đã cọc", C.toNote),
    ]);
    expect(screen.getByText(C.depositCells(1))).toBeTruthy();
    expect(proposalBox().querySelector("legend")!.textContent, "deposit proposed").toBe(
      C.proposalAsk(3),
    );
  });

  it("a file whose only extra words are deposits asks no proposal", async () => {
    await openRows([
      ["Mã căn", "Pháp lý"],
      ["TO-1", "Sổ hồng, đã cọc"],
      ["TO-2", "HĐMB - cọc rồi"],
      ["TO-3", "Sổ hồng"],
      ["TO-4", "HĐMB"],
    ]);
    expect(proposalBoxes(), "deposit proposed").toHaveLength(0);
    expect(screen.getByText(C.depositCells(2))).toBeTruthy();
    expect(allParts()).toEqual([
      C.partTo("Sổ hồng", LEGAL),
      C.partTo("đã cọc", C.toNote),
      C.partTo("HĐMB", LEGAL),
      C.partTo("cọc rồi", C.toNote),
    ]);
  });

  it("a cell that does not split shows no group", async () => {
    await openRows([
      ["Mã căn", "Pháp lý"],
      ["TO-1", "Sổ hồng"],
      ["TO-2", "HĐMB"],
    ]);
    expect(document.querySelectorAll('[data-slot="nhom-tach"]')).toHaveLength(0);
    expect(screen.queryByText(C.splitTitle)).toBeNull();
  });

  it("positive control: a file with a split cell shows the split title", async () => {
    await openRows(FILE);
    expect(screen.getAllByText(C.splitTitle)).toHaveLength(1);
  });
});

describe("the sale proposal waits for a person (AC-3, AC-4)", () => {
  it("one question for every row that says it, with the row count, the mark and two buttons", async () => {
    await openRows(FILE);
    const box = proposalBox();
    expect(box.querySelector("legend")!.textContent).toBe(C.proposalAsk(3));
    expect(within(box).getByText(C.needsPerson)).toBeTruthy();
    const buttons = within(box).getAllByRole("button");
    expect(buttons.map((b) => [b.textContent, b.getAttribute("aria-pressed")])).toEqual([
      [C.acceptProposal, "false"],
      [C.refuseProposal, "false"],
    ]);
  });

  it("a row whose status column says otherwise shows both, and neither is chosen", async () => {
    await openRows(FILE);
    expect(within(proposalBox()).getByText(C.againstRow(2, "Trạng thái", "Đang bán"))).toBeTruthy();
  });

  it("nothing changes before a person answers", async () => {
    const s = await openRows(FILE);
    const plain = markTable(
      { headers: HEADERS, rows: PLAIN.slice(1) },
      ctxOf(PLAIN.slice(1), NOTE_LAYER),
      { ...s.previews().at(-1)!.choices },
    );
    const shown = s.tables.at(-1)!;
    expect(
      shown.rows.map((r) => r.statusTaken ?? null),
      "status changed without a person",
    ).toEqual(shown.rows.map(() => null));
    expect(
      shown.cells.map((r) => r[STATUS_AT]),
      "status changed without a person",
    ).toEqual(plain.cells.map((r) => r[STATUS_AT]));
    expect(s.previews().map((p) => p.choices.proposals ?? null)).toEqual(
      s.previews().map(() => null),
    );
    await apply(s);
    expect(s.batches().map((b) => b.choices.proposals ?? null)).toEqual(
      s.batches().map(() => null),
    );
  });

  it("a yes travels in the next preview and in the batch, and teaches the dictionary nothing", async () => {
    const s = await openRows(FILE);
    const before = s.previews().at(-1)!.choices.values;
    await press(C.acceptProposal);
    await waitFor(() => expect(s.previews().length).toBeGreaterThan(1));
    const sent = s.previews().at(-1)!.choices;
    expect(sent.proposals).toEqual({ sold: true });
    expect(sent.values, "proposal remembered").toEqual(before);
    const taken = s.tables.at(-1)!.rows.map((r) => r.statusTaken ?? null);
    expect(taken).toEqual([SOLD, SOLD, null, null, null, null]);
    await waitFor(() =>
      expect(
        within(proposalBox())
          .getByRole("button", { name: C.acceptProposal })
          .getAttribute("aria-pressed"),
      ).toBe("true"),
    );
    // The question stays with its count after the yes, so the person sees what they said.
    expect(proposalBox().querySelector("legend")!.textContent).toBe(C.proposalAsk(3));
    await apply(s);
    for (const b of s.batches()) {
      expect(b.choices.proposals).toEqual({ sold: true });
      expect(b.choices.values, "proposal remembered").toEqual(before);
    }
  });

  it("a no travels too and changes no status", async () => {
    const s = await openRows(FILE);
    await press(C.refuseProposal);
    await waitFor(() => expect(s.previews().length).toBeGreaterThan(1));
    expect(s.previews().at(-1)!.choices.proposals).toEqual({ sold: false });
    expect(
      s.tables.at(-1)!.rows.map((r) => r.statusTaken ?? null),
      "status changed without a person",
    ).toEqual(FILE.slice(1).map(() => null));
    await waitFor(() =>
      expect(
        within(proposalBox())
          .getByRole("button", { name: C.refuseProposal })
          .getAttribute("aria-pressed"),
      ).toBe("true"),
    );
  });

  it("after a yes the contested status cell shows both sides and offers no typed answer", async () => {
    const s = await openRows(FILE);
    await press(C.acceptProposal);
    await waitFor(() => expect(s.previews().length).toBeGreaterThan(1));
    const contested = await waitFor(() => {
      const box = [...document.querySelectorAll("fieldset")].find((f) =>
        f.querySelector("legend")?.textContent?.includes("«Đang bán»"),
      );
      if (!box) throw new Error("no question about the contested status cell");
      return box;
    });
    // A typed answer here would go to every cell spelled «Đang bán» and to the dictionary.
    expect(within(contested).queryAllByRole("textbox"), "typed answer box").toHaveLength(0);
    expect(within(contested).queryAllByRole("button"), "answer buttons").toHaveLength(0);
    expect(within(contested).getByText(C.againstCell)).toBeTruthy();
  });

  it("positive control: a status cell asked for its spelling offers answer buttons", async () => {
    await openRows([
      ["Mã căn", "Trạng thái"],
      ["TO-1", "Đang bán"],
      ["TO-2", "abc"],
    ]);
    const asked = [...document.querySelectorAll("fieldset")].find((f) =>
      f.querySelector("legend")?.textContent?.includes("«abc»"),
    );
    if (!asked) throw new Error("no question about the status cell «abc»");
    expect(within(asked).queryAllByRole("button").length, "answer buttons").toBeGreaterThan(0);
  });
});

/**
 * Q11 (rule 56 sweep): a question one row asks names its row, and its typed answer travels for that row alone in
 * `choices.cells` — never among the answers the dictionary may learn, never onto another row spelled the same.
 */
describe("a question one row asks is answered for that row (Q11)", () => {
  const WITHDRAWN = [
    ["Mã căn", "Trạng thái"],
    ["TO-1", "Ngừng hẳn"],
    ["TO-2", "Ngừng hẳn"],
  ];
  const boxOf = (row: number) => {
    const found = [...document.querySelectorAll("fieldset")].filter((f) =>
      f.querySelector("legend")?.textContent?.startsWith(C.rowNumber(row)),
    );
    if (found.length !== 1) throw new Error(`${found.length} questions for ${C.rowNumber(row)}`);
    return found[0]!;
  };

  it("each row is its own question, named by its row", async () => {
    await openRows(WITHDRAWN);
    expect(within(boxOf(0)).getByRole("textbox")).toBeTruthy();
    expect(within(boxOf(1)).getByRole("textbox")).toBeTruthy();
  });

  it("a typed answer goes to that row alone and is never remembered", async () => {
    const s = await openRows(WITHDRAWN);
    await act(async () => {
      const box = within(boxOf(1)).getByRole("textbox");
      fireEvent.change(box, { target: { value: "Đang bán" } });
      fireEvent.blur(box);
    });
    await waitFor(() => expect(s.previews().length).toBeGreaterThan(1));
    const sent = s.previews().at(-1)!.choices;
    expect(sent.cells).toEqual({ "1:1": { value: "Đang bán" } });
    expect(sent.values, "a row answer reached the dictionary's answers").toEqual({});
    const t = s.tables.at(-1)!;
    expect([t.cells[1]![1]!.value, t.cells[1]![1]!.why]).toEqual(["Active", "chosen"]);
    expect(t.cells[0]![1]!.mark, "the answer landed on another row").toBe("ask");
  });

  it("positive control: an answer to a spelling's own question does reach the dictionary's answers", async () => {
    const s = await openRows([
      ["Mã căn", "Trạng thái"],
      ["TO-1", "Đang bán"],
      ["TO-2", "abc"],
    ]);
    const asked = [...document.querySelectorAll("fieldset")].find((f) =>
      f.querySelector("legend")?.textContent?.includes("«abc»"),
    );
    if (!asked) throw new Error("no question about the status cell «abc»");
    await act(async () => {
      fireEvent.click(
        within(asked as HTMLElement).getAllByRole("button", { name: "Đang bán" })[0]!,
      );
    });
    await waitFor(() => expect(s.previews().length).toBeGreaterThan(1));
    expect(Object.keys(s.previews().at(-1)!.choices.values), "a value answer sent").toHaveLength(1);
  });

  it("after a yes each contested row names its row", async () => {
    const s = await openRows(FILE);
    await press(C.acceptProposal);
    await waitFor(() => expect(s.previews().length).toBeGreaterThan(1));
    await waitFor(() => expect(within(boxOf(2)).getByText(C.againstCell)).toBeTruthy());
  });
});

/**
 * The sale words of Hỏi-2, written here apart from the rule in split-cell.ts: each one proposes, and the words beside
 * them do not. Both lists are checked on the screen, so a word dropped from the rule or one it gains is named.
 */
const SALE_WORDS = [
  "đã bán",
  "Đã Bán",
  "da ban",
  "bán rồi",
  "ban roi",
  "sold",
  "SOLD",
  "đã bán.",
  "đã bán T11",
  "đã bán tháng 5",
  "đã bán T11/2024",
];
const NOT_SALE_WORDS = [
  "đã cọc",
  "cọc rồi",
  "bán",
  "đang bán",
  "chưa bán",
  "sắp bán",
  "cần bán gấp",
  "đã bán T13",
  "bán lại",
];

/** The sale words of Hỏi-2 and the writings the rule accepts for each, written apart from split-cell.ts. */
const SCREEN_SALE_FORMS = [
  "đã bán",
  "bán rồi",
  "đã bán T11",
  "đã bán tháng 5",
  "đã bán T11/2024",
  "sold",
];
const withoutMarks = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
const SCREEN_WRITINGS: { name: string; write: (s: string) => string }[] = [
  { name: "as written", write: (s) => s },
  { name: "upper", write: (s) => s.toUpperCase() },
  { name: "title", write: (s) => s.replace(/(^|\s)\p{L}/gu, (m) => m.toUpperCase()) },
  { name: "no marks", write: withoutMarks },
  { name: "no marks upper", write: (s) => withoutMarks(s).toUpperCase() },
  { name: "extra spaces", write: (s) => ` ${s.split(" ").join("   ")}  ` },
];

describe("the sale words, written apart from the rule, both ways (AC-3)", () => {
  it("every sale word proposes", async () => {
    for (const word of SALE_WORDS) {
      await openRows([
        ["Mã căn", "Pháp lý"],
        ["TO-1", `Sổ hồng, ${word}`],
        ["TO-2", "Sổ hồng"],
      ]);
      expect(proposalBoxes(), `sale word ${word}`).toHaveLength(1);
      expect(proposalBox().querySelector("legend")!.textContent, `sale word ${word}`).toBe(
        C.proposalAsk(1),
      );
      cleanup();
      vi.unstubAllGlobals();
    }
  });

  // Shape 5 (S4 round 4): Hỏi-2 names the sale words «cùng cách viết hoa thường, có dấu hay không». The list above is a
  // sample; here every sale word meets every writing the rule accepts, one screen and one assert per writing.
  it.each(
    SCREEN_SALE_FORMS.flatMap((word) =>
      SCREEN_WRITINGS.map((w) => ({ name: `${word} × ${w.name}`, written: w.write(word) })),
    ),
  )("every writing proposes: $name", async ({ written }) => {
    await openRows([
      ["Mã căn", "Pháp lý"],
      ["TO-1", `Sổ hồng, ${written}`],
      ["TO-2", "Sổ hồng"],
    ]);
    expect(
      proposalBoxes().map((box) => box.querySelector("legend")!.textContent),
      `sale word ${JSON.stringify(written)}`,
    ).toEqual([C.proposalAsk(1)]);
  });

  it("no other word proposes", async () => {
    for (const word of NOT_SALE_WORDS) {
      await openRows([
        ["Mã căn", "Pháp lý"],
        ["TO-1", `Sổ hồng, ${word}`],
        ["TO-2", "Sổ hồng"],
      ]);
      expect(
        proposalBoxes(),
        word.includes("cọc") ? "deposit proposed" : `not a sale word ${word}`,
      ).toHaveLength(0);
      cleanup();
      vi.unstubAllGlobals();
    }
  });
});

describe("the fixture shows its hand answers (E3)", () => {
  type Hand = { cells: HandCell[]; rows: { row: number; code: string; proposal: string | null }[] };
  const DIR = join(import.meta.dirname, "fixtures", "nhap-excel", "o-nhieu-nghia");
  const NAME = "o-nhieu-nghia.xlsx";
  const hand = JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as Hand;
  const xlsx = () => new File([readFileSync(join(DIR, NAME))], NAME);
  /** A row the file repeats a code on is left out (row 24): it makes no listing, so it shows nothing. */
  const repeated = (rows: readonly (readonly string[])[]) => {
    const seen = new Set<string>();
    return new Set(
      rows.flatMap((r, i) => {
        const code = fold(r[0] ?? "");
        if (seen.has(code)) return [i + 1];
        seen.add(code);
        return [];
      }),
    );
  };

  it("the proposal's row count, the deposit count and every part's place match the hand answers", async () => {
    const s = await open(xlsx(), 3, BARE);
    const left = repeated(s.previews()[0]!.rows);
    const kept = (row: number) => !left.has(row);
    const sold = hand.rows.filter((r) => r.proposal === "sold" && kept(r.row));
    expect(proposalBox().querySelector("legend")!.textContent, "proposal rows").toBe(
      C.proposalAsk(sold.length),
    );
    const deposits = hand.cells.filter(
      (c) => kept(c.row) && (c.deposit === true || (c.parts ?? []).some((p) => p.deposit)),
    ).length;
    expect(screen.getByText(C.depositCells(deposits)), "deposit count").toBeTruthy();
    // Group by group (S4 round 2, t4): each group of the hand answers — a column and the parts of its cells, each with
    // its place, as often as a cell has them — is one group on the screen with exactly those parts, and no other shows.
    const want = handGroups(hand.cells, kept);
    const shown = [...document.querySelectorAll<HTMLElement>('[data-slot="nhom-tach"]')].map((g) =>
      JSON.stringify(partsOf(g).sort()),
    );
    expect(shown.sort(), "the groups the screen shows, each with its parts").toEqual(want);
  });
});
