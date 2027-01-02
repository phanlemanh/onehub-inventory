// @vitest-environment jsdom
// Row NT-D (nap-tep-boi-canh-va-bo-sung), E2 and the screen's half of E8: the two blocks on the real import screen. The
// server is a fake that keeps every call and answers a preview with what the real rules make of it.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { label, searchProjectNames, type ProjectOption } from "@/modules/company-config";
import { ProjectField } from "@/modules/company-config/ui";
import { SessionRoles } from "@/modules/identity/ui";
import {
  aboutOf,
  markTable,
  matchColumns,
  type Choices,
  type ContextNames,
  type FileAbout,
  type LayerView,
  type MarkedTable,
} from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";

import { heldRows, keepEveryColumn } from "./cot-cho-man";

// The project field of the screen must be the company's own: the spy is the real component, counted.
vi.mock("@/modules/company-config/ui", { spy: true });

const SONG = "Khu đô thị Sông Mẫu";
const DOI = "Khu đô thị Đồi Mẫu";
const KNOWN: ProjectOption[] = [
  { source: "catalog", subdivisionKey: "song-mau", name: SONG },
  { source: "catalog", subdivisionKey: "doi-mau", name: DOI },
];
const NAMES: ContextNames = {
  projects: KNOWN,
  complexes: [{ subdivisionKey: "song-mau", name: "Khu Bến Thuyền" }],
  areas: [],
};
const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const [UNIT, PRICE, KIND] = [label("Unit"), label("ListPrice"), label("PropertySubType")];
/** The file: one group row, then five units; the company wrote its own kind on two of them, one the same, one not. */
const ROWS = [
  "DÃY 1 · KHU BẾN THUYỀN,,,",
  'LK1-01,"5,2 tỷ",Biệt thự,Thô 5 tầng',
  'LK1-02,"5,3 tỷ",,Thô 5 tầng',
  'LK1-03,"5,4 tỷ",Nhà phố,',
  'LK1-04,"5,5 tỷ",#REF!,Thô',
  'LK1-05,"5,6 tỷ",,hoàn thiện 4 tầng',
];
const CSV = [`${UNIT},${PRICE},${KIND},Hoàn thiện`, ...ROWS].join("\n");
const FILE = "Hàng SM liền kề T12.csv";

type Body = { headers: string[]; rows: string[][]; choices: Choices; about?: FileAbout };
let calls: { url: string; method: string; body?: Body }[] = [];
let refuse: string | null = null;
/** The end of the one address that answers, once, that another import of the company holds the units. */
let busyAt: string | null = null;
/** The step of the import that answers so instead, once. */
let busyBatch: number | null = null;

function mark(b: Body): MarkedTable {
  const base = { layer: LAYER, today: "2026-12-22", units: new Map(), listed: new Set<string>() };
  const columns = matchColumns(b.headers, LAYER, b.choices, b.rows);
  const about =
    b.about && aboutOf(b.about, { columns, rows: b.rows, units: base.units, names: NAMES });
  return markTable(b, { ...base, ...(about ? { about } : {}) }, b.choices);
}

beforeEach(() => {
  calls = [];
  refuse = null;
  busyAt = null;
  busyBatch = null;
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
    const method = init?.method ?? "GET";
    if (method === "GET") {
      const name = new URL(url, "http://x").searchParams.get("name");
      return Response.json(name === null ? [] : searchProjectNames(name, KNOWN));
    }
    const body = JSON.parse(String(init!.body)) as Body;
    calls.push({ url, method, body });
    const step = (body as { batchNo?: number }).batchNo;
    if ((busyAt && url.endsWith(busyAt)) || (busyBatch !== null && step === busyBatch)) {
      busyAt = busyBatch = null;
      return Response.json({ error: "matches-busy" }, { status: 503 });
    }
    if (url.endsWith("/preview")) return Response.json(mark(body));
    if (url.endsWith("/suggest")) return Response.json({ suggestions: [] });
    if (url === "/api/v1/imports")
      return refuse
        ? Response.json({ error: refuse }, { status: 409 })
        : Response.json({ id: "run-1" }, { status: 201 });
    if (url.endsWith("/undo")) return Response.json({ keptCodes: [] });
    return Response.json({ created: 5, done: true, learned: [] });
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const previews = () => calls.filter((c) => c.url.endsWith("/preview")).map((c) => c.body!);
const writes = () => calls.filter((c) => !/\/(preview|suggest)$/.test(c.url));
const block = () => document.querySelector<HTMLElement>("[data-slot=tep-noi-ve-dau]")!;
const row = (id: string, root = block()) => root.querySelector<HTMLElement>(`[data-line="${id}"]`)!;
const input = () => row("project").querySelector("input")!;
const asks = (root = block()) => root.querySelector("[data-slot=con-cau]")!.textContent;
const press = (el: HTMLElement) => act(async () => void fireEvent.click(el));
const button = (el: HTMLElement, name: string) => within(el).getByRole("button", { name });
const next = () => screen.getByRole("button", { name: new RegExp(`^${C.next}`) });
const supply = () => document.querySelector<HTMLElement>("[data-slot=may-bo-sung]");
/** The project a request says for the whole file, settled or not; undefined when it says none. */
const projectOf = (b: Body) => b.about?.contexts?.find((c) => c.scope === "file" && c.project);

async function choose(name = FILE, content = CSV) {
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  const field = screen.getByLabelText(C.drop) as HTMLInputElement;
  await act(async () => {
    fireEvent.change(field, { target: { files: [new File([content], name)] } });
  });
  await waitFor(() => expect(block()).not.toBeNull());
}
/** «Tiếp» past the first step; what the company does with a column nobody knows is not this row's, so it is kept. */
async function goOn() {
  await press(next());
  await waitFor(() => expect(block()).toBeNull());
  if (heldRows().length > 0) {
    const n = previews().length;
    await keepEveryColumn();
    await waitFor(() => expect(previews().length).toBeGreaterThan(n));
  }
}
async function pickProject(words: string, name: string) {
  await act(async () => {
    input().focus();
    fireEvent.input(input(), { target: { value: words }, inputType: "insertText" });
  });
  await press(
    await waitFor(() => {
      const o = screen.queryAllByRole("option").find((x) => x.textContent!.startsWith(name));
      if (!o) throw new Error(`no option ${name}`);
      return o;
    }),
  );
}

describe("what is this file about", () => {
  it("stands right under the file row, above the table read from the file, with four lines in order", async () => {
    await choose();
    const lines = within(block()).getAllByRole("row").slice(1);
    expect(lines.map((l) => l.dataset.line)).toEqual(["project", "complex", "kind", "priceUnit"]);
    for (const l of lines) expect(l.querySelectorAll("[data-slot=badge]")).toHaveLength(1);
    expect(input().value).toBe(SONG);
    expect(row("project").textContent).toContain(FILE);
    expect(row("project").textContent).toContain("nguồn: tên tệp");
    expect(row("kind").textContent).toContain(label("SubTypeTownhouse"));
    expect(block().textContent).toContain("1 dòng tiêu đề nhóm");
    const preview = document.querySelector("[data-slot=doc-tu-tep]")!;
    const under = Node.DOCUMENT_POSITION_FOLLOWING;
    const file = document.querySelector("[data-slot=file-pick]")!;
    expect(file.compareDocumentPosition(block()) & under).toBe(under);
    expect(block().compareDocumentPosition(preview) & under).toBe(under);
  });

  it("the project field is the shared one", async () => {
    await choose();
    expect(ProjectField, "project row is not the shared project field").toHaveBeenCalled();
    expect(input().getAttribute("role")).toBe("combobox");
  });

  it("a guess nobody answered is not sent as settled, and does not stop «Tiếp»", async () => {
    await choose();
    expect(asks()).toBe("Còn 1 câu");
    expect(previews()[0]!.about, "preview call carries no context").toMatchObject({
      origin: { fileName: FILE },
    });
    expect(previews()[0]!.about).not.toHaveProperty("contexts");
    await goOn();
    const sent = previews().at(-1)!;
    expect(sent.about?.contexts, "preview call carries no context").toBeDefined();
    expect(projectOf(sent), "unanswered guess was sent as settled").toBeUndefined();
    // What nobody has to answer goes along.
    expect(sent.about!.contexts).toContainEqual(
      expect.objectContaining({ propertySubType: "Townhouse" }),
    );
  });

  it("«Đúng» takes the question away and «Tiếp» sends the project", async () => {
    await choose();
    await press(button(row("project"), "Đúng"));
    expect(asks()).toBe("Không còn câu nào");
    expect(previews()).toHaveLength(1);
    await goOn();
    expect(projectOf(previews().at(-1)!)?.project?.name).toBe(SONG);
  });

  it("«Dự án khác» empties the field and keeps the cursor in it", async () => {
    await choose();
    await press(button(row("project"), `${label("Subdivision")} khác`));
    await waitFor(() => expect(document.activeElement).toBe(input()));
    expect(input().value).toBe("");
  });

  // The block makes the first step taller than a 1024 screen: «Tiếp» is pressed at its bottom, and a step opened there
  // moved under the reader when a late guess made it longer.
  it("a step opens at its start, forward and back", async () => {
    await choose();
    const page = document.documentElement;
    page.scrollTop = 184;
    await goOn();
    expect(page.scrollTop, "the next step opened where the last one was left").toBe(0);
    page.scrollTop = 120;
    await press(screen.getByRole("button", { name: C.back }));
    expect(page.scrollTop, "the step before opened where this one was left").toBe(0);
  });

  it("another project on the way back is the one the next preview reads", async () => {
    await choose();
    await press(button(row("project"), "Đúng"));
    await goOn();
    await press(screen.getByRole("button", { name: C.back }));
    expect(input().value).toBe(SONG);
    await pickProject("Đồi", DOI);
    // The machine guesses again under the project just named.
    await waitFor(() => expect(previews().at(-1)!.about!.project?.name).toBe(DOI));
    await waitFor(() => expect((next() as HTMLButtonElement).disabled).toBe(false));
    expect(input().value).toBe(DOI);
    await goOn();
    expect(projectOf(previews().at(-1)!)?.project?.name).toBe(DOI);
  });

  it("another header row drops the answers and guesses again", async () => {
    await choose();
    await press(button(row("project"), "Đúng"));
    const before = previews().length;
    await press(screen.getByRole("button", { name: C.pickHeader(3) }));
    await waitFor(() => expect(previews().length).toBeGreaterThan(before));
    await waitFor(() => expect(block()).not.toBeNull());
    expect(asks()).toBe("Còn 1 câu");
    expect(previews().at(-1)!.about).not.toHaveProperty("contexts");
  });

  it("nothing is written before «Áp», and every write says the same thing about the file", async () => {
    await choose();
    await press(button(row("project"), "Đúng"));
    await goOn();
    await press(next());
    await press(next());
    expect(writes().length, `${writes().length} write before apply, expected 0`).toBe(0);
    await press(screen.getByRole("button", { name: /^Áp/ }));
    await waitFor(() => expect(writes()).toHaveLength(2));
    const settled = previews().at(-1)!.about;
    expect(settled?.contexts).toBeDefined();
    for (const w of writes()) expect(w.body!.about, w.url).toEqual(settled);
  });

  it("a project gone since the preview is said in words, and nothing is written", async () => {
    refuse = "project-refused";
    await choose();
    await press(button(row("project"), "Đúng"));
    await goOn();
    await press(next());
    await press(next());
    await press(screen.getByRole("button", { name: /^Áp/ }));
    await waitFor(() => expect(screen.getByText(C.projectRefused)).toBeTruthy());
    expect(writes()).toHaveLength(1);
  });

  it("another import of the company at work is said in words where rows are written or taken back, and pressing again goes on", async () => {
    const again = () => press(screen.getByRole("button", { name: C.retry }));
    const wrong = "a busy company reads as a fault of the server";
    await choose();
    await press(button(row("project"), "Đúng"));
    await goOn();
    await press(next());
    await press(next());
    const apply = () => press(screen.getByRole("button", { name: /^Áp/ }));
    busyAt = "/api/v1/imports";
    await apply();
    await waitFor(() => expect(screen.getByText(C.busy), wrong).toBeTruthy());
    expect(writes()).toHaveLength(1);
    // Pressing «Áp» again is the way on; a «Thử lại» beside these words would only read the preview again.
    expect(screen.queryByRole("button", { name: C.retry })).toBeNull();
    busyAt = "/batches";
    await apply();
    const rows = ROWS.length;
    await waitFor(() =>
      expect(screen.getByText(C.batchStopped(0, rows, false, true)), wrong).toBeTruthy(),
    );
    await press(
      within(document.querySelector<HTMLElement>("[data-state=ghi-do-dang]")!).getByRole("button"),
    );
    await waitFor(() => expect(screen.getByRole("button", { name: C.undo })).toBeTruthy());
    busyAt = "/undo";
    await press(screen.getByRole("button", { name: C.undo }));
    await waitFor(() => expect(screen.getByText(C.undoBusy), wrong).toBeTruthy());
    await again();
    await waitFor(() => expect(screen.getByText(C.undone)).toBeTruthy());
  });

  it("a step refused part way keeps what is written, and goes on from that very step of the same import", async () => {
    const many = Array.from({ length: 450 }, (_, i) => `LK9-${i + 100},"5,2 tỷ",,`);
    await choose(FILE, [CSV.split("\n")[0], ...many].join("\n"));
    await press(button(row("project"), "Đúng"));
    await goOn();
    await press(next());
    await press(next());
    busyBatch = 1;
    await press(screen.getByRole("button", { name: /^Áp/ }));
    await waitFor(() =>
      expect(screen.getByText(C.batchStopped(200, 450, false, true))).toBeTruthy(),
    );
    await press(
      within(document.querySelector<HTMLElement>("[data-state=ghi-do-dang]")!).getByRole("button"),
    );
    await waitFor(() => expect(screen.getByRole("button", { name: C.undo })).toBeTruthy());
    const steps = writes().map((c) => [c.url, (c.body as { batchNo?: number }).batchNo]);
    const at = (n: number) => ["/api/v1/imports/run-1/batches", n];
    expect(steps, "a step was skipped, or the import opened twice").toEqual([
      ["/api/v1/imports", undefined],
      at(0),
      at(1),
      at(1),
      at(2),
    ]);
  });

  it("the answer about the rows of words goes with the rest", async () => {
    await choose(FILE, `${CSV}\nGhi chú: chưa gồm thuế,,,`);
    await press(button(row("notes"), "Vẫn là dòng hàng"));
    await goOn();
    expect(previews().at(-1)!.about!.notes).toBe("rows");
  });
});

describe("supplement rules", () => {
  const lineWith = (words: string) =>
    within(supply()!)
      .getAllByRole("row")
      .find((r) => r.textContent!.includes(words))!;
  const start = async () => {
    await choose();
    await press(button(row("project"), "Đúng"));
    await goOn();
    await waitFor(() => expect(supply()).not.toBeNull());
  };

  it("the block of the column step says how many cells each thing fills, and what it asks", async () => {
    await start();
    expect(lineWith(SONG).textContent).toContain("5 ô trống");
    expect(lineWith("Khu Bến Thuyền").textContent).toContain("5 ô trống");
    expect(lineWith("2 ô trống").textContent).toContain(label("SubTypeTownhouse"));
    expect(lineWith("1 ô ghi «Biệt thự»")).toBeTruthy();
    expect(lineWith("4 · 5").textContent).toContain("3 ô trống");
    expect(asks(supply()!)).toBe("Còn 2 câu");
  });

  it("an answer is shown at once, sent with the next preview, and seen on the preview step", async () => {
    await start();
    await press(button(lineWith("4 · 5"), "Lấy"));
    await press(button(lineWith("1 ô ghi «Biệt thự»"), `Đổi thành ${label("SubTypeTownhouse")}`));
    expect(asks(supply()!)).toBe("Không còn câu nào");
    await waitFor(() =>
      expect(previews().at(-1)!.about!.supplement).toEqual({
        stories: "take",
        kinds: { "Townhouse|biet thu": "change" },
      }),
    );
    await press(next());
    await press(next());
    const items = await waitFor(() => screen.getAllByRole("listitem"));
    expect(items[0]!.textContent, "the group row is drawn as a unit").toBe(
      "DÃY 1 · KHU BẾN THUYỀN",
    );
    const ours = (i: number) =>
      [...items[i]!.querySelectorAll("[data-bo-sung]")].map((e) => e.textContent);
    expect(ours(1)).toEqual([label("SubTypeTownhouse"), SONG, "Khu Bến Thuyền", "5"]);
    expect(ours(2)).toEqual([label("SubTypeTownhouse"), SONG, "Khu Bến Thuyền", "5"]);
    expect(ours(3)).toEqual([SONG, "Khu Bến Thuyền", ""]);
    // A formula's error is not an empty cell: the machine leaves it alone.
    expect(ours(4)).toEqual([SONG, "Khu Bến Thuyền", ""]);
    expect(ours(5)).toEqual([label("SubTypeTownhouse"), SONG, "Khu Bến Thuyền", "4"]);
  });
});
