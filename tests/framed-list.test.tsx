// @vitest-environment jsdom
// The shared framed list of the «danh sách khung» family (row 9c): every slot the family file names renders where it
// belongs, and an empty slot leaves nothing behind. Each check is paired with the broken case it must catch.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { FramedList, ListFace, initialsOf } from "../src/components/candidate/framed-list";

afterEach(cleanup);

/** The parts of one row, in order, by their data-part. */
function partsOf(row: Element): string[] {
  return [...row.querySelectorAll("[data-part]")].map((e) => e.getAttribute("data-part")!);
}

/** Throws the pinned message when a row's parts are not the family's spine. */
function assertSpine(parts: string[], expected: string[]): void {
  if (parts.join() !== expected.join())
    throw new Error(`framed list row out of spine: ${parts.join(",")}`);
}

describe("FramedList (row 9c)", () => {
  it("renders the head, every row slot and the footer", () => {
    render(
      <FramedList
        title="Khung"
        count="2 mục"
        headAction={<button>Đầu khung</button>}
        rows={[
          {
            id: "a",
            data: { "data-x": "a" },
            main: <ListFace name="[Tên] Một" sub="mot@example.test" />,
            secondary: "phụ",
            tags: <span>nhãn</span>,
            control: <button>Chỉnh</button>,
          },
          { id: "b", main: "Hai" },
        ]}
        footer={{ note: "Ghi chú", action: <button>Lưu</button> }}
      />,
    );
    expect(screen.getByText("Khung")).toBeTruthy();
    expect(screen.getByText("2 mục")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Đầu khung" })).toBeTruthy();
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]!.getAttribute("data-x")).toBe("a");
    expect(() =>
      assertSpine(partsOf(rows[0]!), ["main", "secondary", "tags", "control"]),
    ).not.toThrow();
    // An empty slot leaves no part behind.
    expect(partsOf(rows[1]!)).toEqual(["main"]);
    expect(screen.getByText("Ghi chú")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Lưu" })).toBeTruthy();
    expect(screen.getByRole("list", { name: "Khung" })).toBeTruthy();
  });

  it("has no footer and no count when none is given", () => {
    const { container } = render(<FramedList title="Khung" rows={[{ id: "a", main: "Một" }]} />);
    expect(container.querySelector("footer")).toBeNull();
    expect(screen.queryByText("2 mục")).toBeNull();
  });

  it("initials skip a bracketed placeholder", () => {
    expect(initialsOf("[Tên] Đầu chủ 3")).toBe("Đ3");
    expect(initialsOf("[Tên] Quản trị")).toBe("QT");
  });

  it("pha thu: a row whose parts are out of order is caught", () => {
    expect(() => assertSpine(["main", "control", "tags"], ["main", "tags", "control"])).toThrow(
      "framed list row out of spine: main,control,tags",
    );
  });
});

describe("FramedList options added for row 19 (thue-phi)", () => {
  const ROW = { id: "a", main: <ListFace name="[Tên] Một" />, control: <button>Chỉnh</button> };

  it("by default the end column is the fixed 6rem one, every face has initials, and no row has a note", () => {
    render(<FramedList title="Khung" rows={[ROW]} />);
    const control = document.querySelector('[data-part="control"]')!;
    expect(control.className).toContain("@2xl:w-24");
    expect(document.querySelector('[data-slot="avatar"]')).not.toBeNull();
    expect(document.querySelector('[data-part="note"]')).toBeNull();
  });

  it("asked for, the end column fits what it holds, a face drops its initials, and a row shows its note", () => {
    render(
      <FramedList
        title="Khung"
        controlWidth="fit"
        rows={[
          { ...ROW, main: <ListFace name="Khoản" avatar={false} />, note: "Tỉ lệ tối đa 5%." },
        ]}
      />,
    );
    const control = document.querySelector('[data-part="control"]')!;
    expect(control.className).not.toContain("@2xl:w-24");
    expect(document.querySelector('[data-slot="avatar"]')).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("Tỉ lệ tối đa 5%.");
    expect(partsOf(screen.getByRole("listitem"))).toEqual(["main", "control", "note"]);
  });
});

// Row 14 (hom-nay, G-0912-50): two optional states, so a screen of the family never draws its own waiting rows or empty
// words. Without them the list is drawn as before.
describe("FramedList waiting and empty (row 14)", () => {
  const ROW = { id: "a", main: "Một", control: <button>Ghi</button> };

  it("cho-dong-xam: waiting draws that many grey rows in the same spine, busy, and none of the real rows", () => {
    render(<FramedList title="Khung" rows={[ROW]} waiting={3} />);
    const list = screen.getByRole("list", { name: "Khung" });
    expect(list.getAttribute("aria-busy"), "cho-dong-xam: không báo bận").toBe("true");
    const rows = screen.getAllByRole("listitem");
    expect(rows, "cho-dong-xam: sai số dòng xám").toHaveLength(3);
    for (const row of rows) {
      expect(row.getAttribute("data-part")).toBe("waiting");
      assertSpine(partsOf(row), ["main", "control"]);
    }
    expect(screen.queryByRole("button", { name: "Ghi" })).toBeNull();
  });

  it("trong-co-loi: an empty list with words says them inside the frame, and the empty list is hidden", () => {
    render(
      <FramedList
        title="Khung"
        rows={[]}
        empty={{ title: "Không còn việc", why: <a href="/inventory">Mở</a> }}
      />,
    );
    const empty = document.querySelector('[data-slot="framed-list-empty"]');
    expect(empty?.textContent, "trong-co-loi: thiếu lời trống").toContain("Không còn việc");
    expect(screen.getByRole("link", { name: "Mở" }).getAttribute("href")).toBe("/inventory");
    expect(screen.queryByRole("list", { name: "Khung" })).toBeNull();
  });

  it("mac-dinh-nhu-cu: without the new props nothing changes, and rows win over the empty words", () => {
    render(<FramedList title="Khung" rows={[]} />);
    expect(screen.getByRole("list", { name: "Khung" }).getAttribute("aria-busy")).toBeNull();
    expect(document.querySelector('[data-slot="framed-list-empty"]')).toBeNull();
    cleanup();
    render(<FramedList title="Khung" rows={[ROW]} empty={{ title: "Trống", why: "x" }} />);
    expect(document.querySelector('[data-slot="framed-list-empty"]')).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  // Row 18c (G-1712-44): the new placement is off by default, so the other lists of the family keep every class they
  // had; when a list asks for it, the control stays on the main part's line and the tags take the next line.
  it("keeps the old classes when controlBesideName is not asked (row 18c)", () => {
    render(
      <FramedList
        title="Khung"
        rows={[{ id: "a", main: "Một", tags: <span>nhãn</span>, control: <button>Chỉnh</button> }]}
      />,
    );
    const row = screen.getByRole("listitem");
    const cls = (part: string) => row.querySelector(`[data-part="${part}"]`)!.className;
    expect(cls("main")).toBe("min-w-0 basis-full @2xl:basis-0 @2xl:flex-1");
    expect(cls("tags")).toBe("me-auto flex min-w-0 shrink-0 flex-wrap gap-1 @2xl:me-0 @2xl:w-72");
    expect(cls("control")).toBe("flex shrink-0 justify-end @2xl:w-24");
  });

  it("puts the control beside the main part and the tags on the next line when asked (row 18c)", () => {
    render(
      <FramedList
        title="Khung"
        controlBesideName
        rows={[{ id: "a", main: "Một", tags: <span>nhãn</span>, control: <button>Chỉnh</button> }]}
      />,
    );
    const row = screen.getByRole("listitem");
    const cls = (part: string) => row.querySelector(`[data-part="${part}"]`)!.className.split(" ");
    // A main part that takes the whole line would push the control under it.
    expect(cls("main")).not.toContain("basis-full");
    expect(cls("main")).toContain("flex-1");
    expect(cls("tags")).toEqual(
      expect.arrayContaining(["order-last", "basis-full", "@2xl:order-none"]),
    );
    expect(cls("control")).toEqual(
      expect.arrayContaining([
        "[&_[data-slot=row-actions]]:size-11",
        "@2xl:[&_[data-slot=row-actions]]:size-7",
      ]),
    );
  });
});
