// @vitest-environment jsdom
// Record man-ket-neu-dong-bi-bo, eval E2: the finish screen of the import and the paste dialog name each promised row that
// got no listing. The screens are the product's own; the server is a fake whose answers carry the type the real one
// exports, so a renamed field does not compile here. Every sentence is written out by hand, never taken from copy.ts.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const spies = vi.hoisted(() => ({
  notifyResult: vi.fn(),
  refresh: vi.fn(),
  /** A made-up permission table where nobody undoes an import; the product has none: who imports may undo. */
  isUndoRefused: false,
}));
vi.mock("@/modules/identity/permissions", async (original) => {
  const real = await original<typeof import("@/modules/identity/permissions")>();
  return {
    ...real,
    actionVisibility: (...[roles, action, mine]: Parameters<typeof real.actionVisibility>) =>
      spies.isUndoRefused && action === "undoImport"
        ? "hide"
        : real.actionVisibility(roles, action, mine),
  };
});
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: spies.refresh }) }));
vi.mock("@/components/templates/notify", () => ({
  notify: vi.fn(),
  notifyResult: spies.notifyResult,
}));

import { FormDialog } from "@/components/candidate/form-dialog";
import { Button } from "@/components/ui/button";
import { label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import type { BatchAnswer, LeftOutRow, LeftOutWhy } from "@/modules/imports/left-out";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";
import { ApplyBatches, LeftOutRows, type LeftOutShown } from "@/modules/imports/ui/import-wizard";
import { PasteAddDialog } from "@/modules/imports/ui/paste-add-dialog";

import { xlsxOf } from "./fixtures/nhap-excel/xlsx-sinh";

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
beforeEach(() => {
  spies.notifyResult.mockClear();
  spies.refresh.mockClear();
  spies.isUndoRefused = false;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const LEAD = (n: number) => `${n} dòng chưa thêm được, dù lúc xem trước máy báo sẽ thêm:`;
const LISTED = "Căn này đã có tin rao đang mở.";
const UPDATE = "Muốn cập nhật, bạn mở căn ấy trong Bảng hàng để sửa.";
const UNREAD =
  "Máy chưa đọc được đủ danh sách dòng chưa thêm. Bạn nạp lại tệp này để thấy dòng nào còn thiếu.";
const UNREAD_PASTE =
  "Máy chưa đọc được đủ danh sách dòng chưa thêm. Bạn dán lại khối này để thấy dòng nào còn thiếu.";
const REASONS: [LeftOutWhy, string][] = [
  [{ why: "same-file", takenBy: 0 }, "Căn này đã lấy ở dòng 1 của tệp."],
  [{ why: "listed" }, LISTED],
  [{ why: "many-units" }, "Mã này nay trỏ nhiều căn. Bạn gõ đủ mã toà rồi nạp lại dòng này."],
  [{ why: "other-project" }, "Mã này đang ở một dự án khác nên dòng này chưa thành căn mới."],
  [{ why: "unknown" }, "Máy chưa rõ vì sao. Bạn nạp lại riêng dòng này để xem lý do."],
];

type BatchSent = { batchNo: number; rowOffset: number; rows: string[][]; promised?: number[] };
type Reply = BatchAnswer | "lost" | "broken";
const wrote = (created: number, leftOut?: LeftOutRow[] | null): BatchAnswer => ({
  ok: true,
  created,
  done: true,
  learned: [],
  ...(leftOut === undefined ? {} : { leftOut }),
});

type PreviewSent = { headers: string[]; rows: string[][]; choices?: { skipRows?: number[] } };
/** The columns of a file without a column of codes: the code is composed from these three, on the last of them. */
const PARTS = ["Toà", "Tầng", "Căn"];
const PART_TARGETS = ["Unit.buildingName", "Unit.floor", "unitCode"];
/**
 * A preview of the rows sent: each code makes a waiting unit, one that starts with «CO» is on offer already, one said
 * twice is the first row's that is not left out.
 */
const previewOf = ({ headers, rows: sent, choices }: PreviewSent) => {
  const isComposed = headers.join() === PARTS.join();
  const rows = isComposed ? sent.map((r) => [r.join(".")]) : sent;
  const isListed = (r: string[]) => r[0]!.startsWith("CO");
  const taken = new Set<string>();
  const fates = rows.map((r, i) => {
    if (choices?.skipRows?.includes(i)) return "skipped";
    if (isListed(r)) return "listed";
    if (taken.has(r[0]!)) return "blocked";
    taken.add(r[0]!);
    return "create";
  });
  const create = fates.filter((f) => f === "create").length;
  return {
    columns: headers.map((header, index) => ({
      index,
      header,
      target: {
        standard: isComposed ? PART_TARGETS[index] : index === 0 ? "unitCode" : "Listing.listPrice",
      },
      mark: "fixed",
      why: isComposed && index === 2 ? "composed" : "header-dictionary",
      learnLabel: null,
      ...(isComposed && index === 2
        ? { composed: { tower: 0, floor: 1, stack: 2, joiner: "." } }
        : {}),
    })),
    cells: rows.map((r) =>
      headers.map((_, j) =>
        j === 0 && isListed(r)
          ? { mark: "ask", value: null, why: "already-listed" }
          : { mark: "keep", value: r[j], why: "pending" },
      ),
    ),
    rows: rows.map((r, i) => ({
      fate: fates[i],
      unit: fates[i] === "create" ? { newPending: r[0]! } : null,
    })),
    counts: { keep: create, fixed: 0, ask: 0, block: 0 },
    createCount: create,
    keptCount: 0,
    notCreatedCount: 0,
    canApply: create > 0,
    questions: [],
  };
};

type Previewed = ReturnType<typeof previewOf>;
/** The server: `reply` answers each batch sent, `seen` changes the n-th preview; the calls are kept in order. */
function server(
  reply: (b: BatchSent, sentBefore: number) => Reply | Promise<Reply>,
  seen: (preview: Previewed, n: number) => Previewed = (preview) => preview,
) {
  const batches: BatchSent[] = [];
  const undone: string[] = [];
  const previews: PreviewSent[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      const body: unknown = JSON.parse(String(init.body));
      if (url.endsWith("/preview")) {
        previews.push(body as PreviewSent);
        return Response.json(seen(previewOf(body as PreviewSent), previews.length));
      }
      if (url === "/api/v1/imports") return Response.json({ id: "run-1" }, { status: 201 });
      if (url.endsWith("/undo")) {
        undone.push(url);
        return Response.json({ removed: ["l1"], kept: [], keptCodes: [], retired: 0 });
      }
      const batch = body as BatchSent;
      const before = batches.filter((b) => b.batchNo === batch.batchNo).length;
      batches.push(batch);
      const answer = await reply(batch, before);
      if (answer === "lost") throw new TypeError("network");
      if (answer === "broken") return Response.json({ error: "server-error" }, { status: 500 });
      return Response.json(answer);
    }),
  );
  return { batches, undone, previews };
}

const codes = (n: number) => Array.from({ length: n }, (_, i) => `A-${i + 1}`);
const block = () => document.querySelector<HTMLElement>('[data-state="bi-bo"]');
const list = (): HTMLElement => {
  const found = block();
  if (!found) throw new Error("the screen names no row left out");
  return found;
};
const lines = () => within(within(list()).getByRole("region")).getAllByRole("listitem");
/** One line of the list says the row, the code and the reason, in that order and nothing between them but the marks. */
const says = (line: HTMLElement, row: number, code: string, why: string) =>
  expect(line.textContent.replace(/[\s·]+/g, " ").trim()).toBe(`Dòng ${row} ${code} ${why}`);

/** Shows the import screen and gives it this file. */
async function chooseFile(name: string, content: BlobPart) {
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  await act(async () => {
    fireEvent.change(screen.getByLabelText(C.drop), {
      target: { files: [new File([content], name)] },
    });
  });
}
/** Presses the steps on to the apply button, then presses it: the preview promises this many rows. */
async function pressOn(create: number) {
  const next = new RegExp(`^${C.next}`);
  await waitFor(() => expect(screen.getByRole("button", { name: next })).toBeTruthy());
  for (let i = 0; i < 3; i += 1)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: next })));
  await act(async () => fireEvent.click(screen.getByRole("button", { name: C.apply(create, 0) })));
}
/** Imports a file of one column of codes. */
async function importFile(list: readonly string[]) {
  await chooseFile("bang.csv", `Mã căn\n${list.join("\n")}\n`);
  await pressOn(new Set(list.filter((c) => c !== "" && !c.startsWith("CO"))).size);
}
const finished = (n: number) =>
  waitFor(() => expect(screen.getByText(`Đã thêm ${n} dòng`)).toBeTruthy());

describe("(1) the finish screen says each row, its code and its reason", () => {
  it.each(REASONS)("%o", async (why, sentence) => {
    server(() => wrote(4, [{ row: 3, ...why }]));
    await importFile(codes(5));
    await finished(4);
    const line = lines();
    expect(line).toHaveLength(1);
    says(line[0]!, 4, "A-4", sentence);
    expect(list().textContent).toContain(
      "Số dòng đếm từ dòng ngay dưới tiêu đề, không tính dòng trống. Các dòng này không đổi tin nào đang có.",
    );
  });

  it("an empty row of the file is not counted: the number is that of the rows with something in them", async () => {
    server(() => wrote(4, [{ row: 3, why: "listed" }]));
    const [a, b, ...others] = codes(5);
    await importFile([a!, "", b!, "", ...others]);
    await finished(4);
    says(lines()[0]!, 4, "A-4", LISTED);
  });

  it("a file with tower, floor and stack and no code: the row says the code composed from the three", async () => {
    server(() => wrote(2, [{ row: 1, why: "listed" }]));
    await chooseFile("toa.csv", "Toà,Tầng,Căn\nSA1,05,01\nSA1,05,02\nSA1,06,01\n");
    await pressOn(3);
    await finished(2);
    expect(lines()).toHaveLength(1);
    says(lines()[0]!, 2, "SA1.05.02", LISTED);
  });

  it("two sheets joined on the screen: the row is counted across them, and the screen says so", async () => {
    const { batches } = server(() => wrote(5, [{ row: 4, why: "listed" }]));
    const sheet = (name: string, own: string[]) => ({
      name,
      rows: [["Mã căn"], ...own.map((c) => [c])],
    });
    const file = xlsxOf([
      sheet("Khu A", ["A-1", "A-2", "A-3"]),
      sheet("Khu B", ["B-1", "B-2", "B-3"]),
    ]);
    await chooseFile("hai-trang.xlsx", file as BlobPart);
    const join = await screen.findByRole("button", { name: "Gộp 2 trang · 6 dòng" });
    await act(async () => fireEvent.click(join));
    await pressOn(6);
    await finished(5);
    expect(batches[0]!.rows.map((r) => r[0])).toEqual(["A-1", "A-2", "A-3", "B-1", "B-2", "B-3"]);
    says(lines()[0]!, 5, "B-2", LISTED);
    expect(list().textContent).toContain(
      "Số dòng đếm từ dòng ngay dưới tiêu đề qua các trang đã gộp, không tính dòng trống.",
    );
  });

  it("the count and the opening sentence are read out together, the rows are not", async () => {
    server(() => wrote(4, [{ row: 3, why: "listed" }]));
    await importFile(codes(5));
    await finished(4);
    const status = screen.getByText(LEAD(1)).closest('[role="status"]');
    expect(status, "a screen reader hears nothing of the rows left out").not.toBeNull();
    expect(within(status as HTMLElement).getByText("Đã thêm 4 dòng")).toBeTruthy();
    expect(within(status as HTMLElement).queryByRole("listitem")).toBeNull();
  });

  it("a file of joined sheets says the rows are counted across them; a paste says «khối dán»", () => {
    const rows: LeftOutShown[] = [{ row: 8, code: "LK09-01", why: "same-file", takenBy: 0 }];
    const { rerender } = render(<LeftOutRows rows={rows} unread={false} of="file" joined />);
    expect(list().textContent).toContain("qua các trang đã gộp");
    rerender(<LeftOutRows rows={rows} unread={false} of="file" />);
    expect(list().textContent).not.toContain("qua các trang đã gộp");
    rerender(<LeftOutRows rows={rows} unread={false} of="paste" />);
    says(lines()[0]!, 9, "LK09-01", "Căn này đã lấy ở dòng 1 của khối dán.");
  });

  it("the row that took the unit is said by its own number, not always the first", () => {
    const rows: LeftOutShown[] = [{ row: 401, code: "LK09-01", why: "same-file", takenBy: 202 }];
    const { rerender } = render(<LeftOutRows rows={rows} unread={false} of="file" />);
    says(lines()[0]!, 402, "LK09-01", "Căn này đã lấy ở dòng 203 của tệp.");
    rerender(<LeftOutRows rows={rows} unread={false} of="paste" />);
    says(lines()[0]!, 402, "LK09-01", "Căn này đã lấy ở dòng 203 của khối dán.");
  });
});

describe("(2) and (3) the batches of one import", () => {
  const LEFT = [
    [{ row: 1, why: "listed" }],
    [
      { row: 200, why: "same-file", takenBy: 0 },
      { row: 204, why: "unknown" },
    ],
  ] satisfies LeftOutRow[][];

  it("rows left out in both batches are listed in one list, as many as the sentence says", async () => {
    server(({ batchNo }) => wrote(batchNo === 0 ? 199 : 8, LEFT[batchNo]));
    await importFile(codes(210));
    await finished(207);
    expect(screen.getByText(LEAD(3))).toBeTruthy();
    const all = lines();
    expect(all).toHaveLength(3);
    says(all[0]!, 2, "A-2", LISTED);
    says(all[1]!, 201, "A-201", "Căn này đã lấy ở dòng 1 của tệp.");
  });

  it("the second batch's answer is lost and it is sent again: each row once", async () => {
    server(({ batchNo }, before) =>
      batchNo === 1 && before === 0 ? "lost" : wrote(batchNo === 0 ? 199 : 8, LEFT[batchNo]),
    );
    await importFile(codes(210));
    const retry = await screen.findByRole("button", { name: C.retry });
    await act(async () => fireEvent.click(retry));
    await finished(207);
    expect(lines().map((l) => /Dòng (\d+)/.exec(l.textContent)?.[1])).toEqual(["2", "201", "205"]);
  });

  it("a batch whose list could not be read is still told of after a later batch is sent again", async () => {
    server(({ batchNo }, before) =>
      batchNo === 0 ? wrote(199, null) : before === 0 ? "lost" : wrote(8, LEFT[1]),
    );
    await importFile(codes(210));
    const retry = await screen.findByRole("button", { name: C.retry });
    await act(async () => fireEvent.click(retry));
    await finished(207);
    expect(lines()).toHaveLength(2);
    expect(screen.getByText(UNREAD)).toBeTruthy();
  });
});

describe("(4) the promised rows sent", () => {
  it("each batch sends its own promised rows, as the preview shown says", async () => {
    const s = server(({ batchNo }) => wrote(batchNo === 0 ? 199 : 9, []));
    const file = codes(210);
    file[4] = "CO-1";
    file[207] = "CO-2";
    await importFile(file);
    await finished(208);
    const but = (from: number, to: number, out: number) =>
      Array.from({ length: to - from }, (_, i) => from + i).filter((r) => r !== out);
    expect(s.batches.map((b) => b.promised)).toEqual([but(0, 200, 4), but(200, 210, 207)]);
  });

  it("what the screen changes while the batches are written changes nothing of what is sent", async () => {
    let release = () => {};
    const held = new Promise<void>((done) => (release = done));
    const s = server(async ({ batchNo }) => {
      if (batchNo === 0) await held;
      return wrote(1, []);
    });
    // The last row says the code of the first: left out while the first stands, promised once the first is dropped. The import
    // screen changes nothing while it writes (row nap-tep-khoa-khi-dang-ghi), so the promise changes under the writer itself.
    const rows = [...codes(201), "A-1"].map((code) => [code]);
    const writer = (from: number, to: number) => (
      <ApplyBatches
        busy={false}
        blocked={false}
        onBlocked={() => {}}
        words="Áp"
        table={{ headers: ["Mã căn"], rows, sheet: null, otherSheets: [], fileName: "bang.csv" }}
        choices={{ columns: {}, values: {}, units: {} }}
        promised={rows.slice(from, to).map(([code], i) => ({ row: from + i, code: code! }))}
        newFieldColumns={[]}
        open={async () => "run-1"}
        onBusy={() => {}}
        onBanner={() => {}}
        onDone={() => {}}
      />
    );
    const shown = render(writer(0, 201));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Áp" })));
    await waitFor(() => expect(s.batches).toHaveLength(1));
    shown.rerender(writer(1, 202));
    await act(async () => release());
    await waitFor(() => expect(s.batches).toHaveLength(2));
    expect(s.batches[1]!.promised, "the rows sent follow the screen, not the press").toEqual([200]);
  });
});

describe("(5) nothing left out, and a list the server could not read", () => {
  it("the finish screen has no new block and no new role", async () => {
    server(() => wrote(5, []));
    await importFile(codes(5));
    await finished(5);
    expect(block()).toBeNull();
    expect(document.querySelector('[data-state="bi-bo-chua-doc"]')).toBeNull();
    expect(screen.getByText("Đã thêm 5 dòng").closest('[role="status"]')).toBeNull();
  });

  it("an unread list and no row named: the finish screen still says some may be missing", async () => {
    server(() => wrote(5, null));
    await importFile(codes(5));
    await finished(5);
    const said = screen.getByText(UNREAD);
    expect(within(said.closest<HTMLElement>('[role="status"]')!).getByText("Đã thêm 5 dòng"));
    expect(block()).toBeNull();
  });

  it.each([
    ["the last", [wrote(199, [{ row: 0, why: "listed" }]), wrote(9, null)]],
    ["the first", [wrote(199, null), wrote(9, [{ row: 200, why: "listed" }])]],
  ])("%s batch's list unread: said beside the row the other batch named", async (_, answers) => {
    server(({ batchNo }) => answers[batchNo]!);
    await importFile(codes(210));
    await finished(208);
    expect(document.querySelector('[data-state="bi-bo-chua-doc"]')?.textContent).toBe(UNREAD);
    expect(lines()).toHaveLength(1);
  });
});

describe("(6) the paste dialog", () => {
  const COLUMNS = [
    { field: "Listing.unitNumber", header: label("Unit") },
    { field: "Listing.listPrice", header: label("ListPrice") },
  ];
  const onApplied = vi.fn();
  const onClose = vi.fn();
  beforeEach(() => {
    onApplied.mockClear();
    onClose.mockClear();
  });
  /** The grid: a button that opens the paste, and the dialog, which goes once it reports the rows or is closed. */
  const SIX = codes(6).map((c) => [c, "5,2 tỷ"]);
  const Grid = ({ pasted }: { pasted: string[][] }) => {
    const [isOpen, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>dán</button>
        <PasteAddDialog
          open={isOpen}
          columns={COLUMNS}
          block={pasted}
          pickAgent={false}
          onApplied={(id, count) => {
            onApplied(id, count);
            setOpen(false);
          }}
          onClose={() => {
            onClose();
            setOpen(false);
          }}
        />
      </>
    );
  };
  /** Pastes this block, waits for the button that says `count` rows and presses it. */
  async function pasteBlock(s: ReturnType<typeof server>, pasted: string[][], count: number) {
    render(
      <SessionRoles roles={["ListAgent"]}>
        <Grid pasted={pasted} />
      </SessionRoles>,
    );
    const open = screen.getByRole("button", { name: "dán" });
    open.focus();
    await act(async () => fireEvent.click(open));
    const apply = await screen.findByRole("button", { name: C.apply(count, 0) });
    await act(async () => fireEvent.click(apply));
    return s;
  }
  const paste = (reply: BatchAnswer | Promise<BatchAnswer>) =>
    pasteBlock(
      server(() => reply),
      SIX,
      6,
    );
  const dialog = () => screen.getByRole("dialog");
  /** The button of the form: the × over the corner, outside it, is named «Đóng» as well. */
  const footerClose = () =>
    within(dialog().querySelector("form")!).getByRole("button", { name: "Đóng" });
  const WAYS: [string, () => void][] = [
    ["the button", () => fireEvent.click(footerClose())],
    ["Esc", () => fireEvent.keyDown(document.activeElement!, { key: "Escape" })],
    [
      "the ×",
      () => {
        const corner = [...dialog().querySelectorAll('[data-slot="dialog-close"]')].find(
          (b) => !b.closest("form"),
        );
        fireEvent.click(corner!);
      },
    ],
  ];

  it.each(WAYS)(
    "stays with the rows left out, then closes by %s and reports once",
    async (_, close) => {
      const s = await paste(wrote(5, [{ row: 2, why: "listed" }]));
      await waitFor(() =>
        expect(within(dialog()).getByRole("heading").textContent).toBe(
          `Đã thêm 5 ${label("Unit").toLowerCase()}`,
        ),
      );
      expect(within(dialog()).getByText(LEAD(1))).toBeTruthy();
      says(lines()[0]!, 3, "A-3", LISTED);
      expect(within(dialog()).queryByRole("button", { name: "Thôi" })).toBeNull();
      await waitFor(() =>
        expect(document.activeElement, "a person on the keyboard is out of the dialog").toBe(
          footerClose(),
        ),
      );
      expect(spies.notifyResult, "the notice hides behind the dialog").not.toHaveBeenCalled();
      expect(onApplied).not.toHaveBeenCalled();

      await act(async () => close());
      expect(onApplied.mock.calls).toEqual([["run-1", 5]]);
      expect(onClose).not.toHaveBeenCalled();
      expect(spies.notifyResult).toHaveBeenCalledTimes(1);
      expect(onApplied.mock.invocationCallOrder[0]!).toBeLessThan(
        spies.notifyResult.mock.invocationCallOrder[0]!,
      );
      const { undo } = spies.notifyResult.mock.calls[0]![0] as { undo?: () => void };
      await act(async () => undo!());
      expect(s.undone).toEqual(["/api/v1/imports/run-1/undo"]);
    },
  );

  it("what was added and what was not is read out, by a region that stood there before", async () => {
    let answerWith = (_: BatchAnswer) => {};
    await paste(new Promise<BatchAnswer>((done) => (answerWith = done)));
    const quiet = within(dialog())
      .getAllByRole("status")
      .filter((s) => s.textContent === "");
    expect(
      quiet,
      "nothing waits to be filled: a region put in with its words is not read",
    ).toHaveLength(1);
    await act(async () => answerWith(wrote(5, [{ row: 2, why: "listed" }])));
    await waitFor(() =>
      expect(quiet[0]!.textContent).toBe(`Đã thêm 5 ${label("Unit").toLowerCase()}. ${LEAD(1)}`),
    );
    expect(quiet[0]!.isConnected).toBe(true);
  });

  it("a row the preview said it would not add is not asked about, and rows count from the first one pasted", async () => {
    const s = await pasteBlock(
      server(() => wrote(1, [{ row: 2, why: "listed" }])),
      ["A-1", "CO-9", "A-2"].map((c) => [c, "5,2 tỷ"]),
      2,
    );
    await waitFor(() => expect(lines()).toHaveLength(1));
    expect(s.batches.map((b) => b.promised)).toEqual([[0, 2]]);
    says(lines()[0]!, 3, "A-2", LISTED);
    expect(list().textContent).toContain(
      `Số dòng đếm từ dòng dán đầu tiên. Các dòng này không đổi tin nào đang có. ${UPDATE}`,
    );
  });

  it("a unit taken between the two previews of one paste: the row the dialog says it will add is asked about", async () => {
    const s = await pasteBlock(
      server(
        ({ promised }) => wrote(1, promised?.includes(2) ? [{ row: 2, why: "listed" }] : []),
        (preview, n) =>
          n === 1
            ? preview
            : {
                ...preview,
                rows: preview.rows.map((r, i) => (i === 2 ? { fate: "listed", unit: null } : r)),
                counts: { ...preview.counts, keep: 1 },
                createCount: 1,
              },
      ),
      ["A-1", "CO-9", "A-2"].map((c) => [c, "5,2 tỷ"]),
      1,
    );
    expect(s.previews, "the block has a row left out, so it is read twice").toHaveLength(2);
    await waitFor(() => expect(s.batches).toHaveLength(1));
    expect(s.batches[0]!.promised, "a row shown as added is dropped in silence").toEqual([0, 2]);
    await waitFor(() => expect(lines()).toHaveLength(1));
    says(lines()[0]!, 3, "A-2", LISTED);
  });

  it("made-up permission table, a person who may not undo: closing still reports, with no «Hoàn tác»", async () => {
    spies.isUndoRefused = true;
    await paste(wrote(5, [{ row: 2, why: "listed" }]));
    await waitFor(() => expect(lines()).toHaveLength(1));
    await act(async () => fireEvent.click(footerClose()));
    expect(onApplied).toHaveBeenCalledTimes(1);
    expect(spies.notifyResult.mock.calls).toEqual([
      [{ message: `Đã thêm 5 ${label("Unit").toLowerCase()}` }],
    ]);
  });

  it("nothing left out: it closes by itself with the notice, as before", async () => {
    await paste(wrote(6, []));
    await waitFor(() => expect(onApplied).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(spies.notifyResult.mock.invocationCallOrder[0]!).toBeLessThan(
      onApplied.mock.invocationCallOrder[0]!,
    );
  });

  it("no row was added at all, or the list could not be read: it stays and says so", async () => {
    const all = codes(6).map((_, row): LeftOutRow => ({ row, why: "listed" }));
    await paste(wrote(0, all));
    await waitFor(() => expect(lines()).toHaveLength(6));
    cleanup();
    await paste(wrote(6, null));
    await waitFor(() => expect(within(dialog()).getByText(UNREAD_PASTE)).toBeTruthy());
    expect(onApplied).not.toHaveBeenCalled();
  });

  it("a list that could not be read for one batch says so beside the rows the other named", async () => {
    await pasteBlock(
      server(({ batchNo }) =>
        batchNo === 0 ? wrote(200, null) : wrote(4, [{ row: 204, why: "listed" }]),
      ),
      codes(205).map((c) => [c, "5,2 tỷ"]),
      205,
    );
    await waitFor(() => expect(lines()).toHaveLength(1));
    expect(within(dialog()).getByText(UNREAD_PASTE)).toBeTruthy();
  });
});

describe("(7) and (8) the list itself", () => {
  const shown = (n: number, why: LeftOutWhy): LeftOutShown[] =>
    Array.from({ length: n }, (_, row) => ({ row, code: `A-${row + 1}`, ...why }));

  it("400 rows left out are 400 lines, in a named region the keyboard reaches", () => {
    render(<LeftOutRows rows={shown(400, { why: "listed" })} unread={false} of="file" />);
    expect(lines()).toHaveLength(400);
    const region = within(list()).getByRole("region");
    expect(region.tabIndex).toBe(0);
    expect(region.getAttribute("aria-label")).toBeTruthy();
  });

  it.each(REASONS)("how to update a listing is said only where one stands: %o", (why) => {
    render(<LeftOutRows rows={shown(1, why)} unread={false} of="file" />);
    const stands = why.why === "same-file" || why.why === "listed";
    expect(list().textContent.includes(UPDATE)).toBe(stands);
  });

  it("nothing to say draws nothing", () => {
    const { container } = render(<LeftOutRows rows={[]} unread={false} of="file" />);
    expect(container.innerHTML).toBe("");
  });
});

describe("(9) the words of a form dialog's close button", () => {
  const Host = ({ words }: { words?: string }) => {
    const [isOpen, setOpen] = useState(false);
    return (
      <FormDialog
        trigger={{ render: <Button />, label: "mở" }}
        title="Việc"
        description="Mô tả"
        submitLabel="Gửi"
        busyLabel="Đang gửi"
        busy={false}
        open={isOpen}
        onOpenChange={setOpen}
        onSubmit={() => {}}
        {...(words ? { closeLabel: words } : {})}
      >
        <p>nội dung</p>
      </FormDialog>
    );
  };

  it("says «Thôi» when nothing is given, and Esc closes and gives the focus back", async () => {
    render(<Host />);
    const open = screen.getByRole("button", { name: "mở" });
    open.focus();
    await act(async () => fireEvent.click(open));
    const form = screen.getByRole("dialog").querySelector("form")!;
    expect(within(form).getByRole("button", { name: "Thôi" })).toBeTruthy();
    await act(async () => fireEvent.keyDown(document.activeElement!, { key: "Escape" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(open));
  });

  it("says the words given, and «Thôi» no more", async () => {
    render(<Host words="Đóng" />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "mở" })));
    const form = screen.getByRole("dialog").querySelector("form")!;
    expect(within(form).getByRole("button", { name: "Đóng" })).toBeTruthy();
    expect(within(form).queryByRole("button", { name: "Thôi" })).toBeNull();
  });
});
