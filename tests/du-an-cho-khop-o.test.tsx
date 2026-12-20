// @vitest-environment jsdom
// Row DT-5 (du-an-cho-khop), eval E4 «ask before creating»: the project field as a person uses it. The search door is
// answered by the product's own rule (searchProjectNames); every other request is counted as a write, and choosing a row
// makes none. The parts of the list are those of the unit-code field (T5). Pinned messages name the red side.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { searchProjectNames, type ProjectOption } from "@/modules/company-config";
import {
  NO_PROJECT,
  ProjectField,
  projectToSend,
  type ProjectDraft,
} from "@/modules/company-config/ui";

import { UnitCodeField } from "../src/modules/listings/ui/record-parts/draft-unit-code";

const KNOWN: ProjectOption[] = [
  { source: "catalog", subdivisionKey: "dong-mau", name: "Đồng Mẫu" },
  { source: "catalog", subdivisionKey: "sinh-a", name: "Song Sinh Mẫu", hint: "sinh-a" },
  { source: "catalog", subdivisionKey: "sinh-b", name: "Song Sinh Mẫu", hint: "sinh-b" },
  { source: "company", pendingSubdivisionId: "s-rach", name: "Khu Rạch Mẫu" },
];

let calls: { method: string; name: string }[] = [];
let known: ProjectOption[] = KNOWN;
/** How the door answers one typed text: at once unless a test says otherwise. */
let door: (name: string) => Promise<Response>;
const json = (body: unknown, ok = true) =>
  ({ ok, json: () => Promise.resolve(body) }) as unknown as Response;

beforeEach(() => {
  vi.useFakeTimers();
  calls = [];
  draft = NO_PROJECT;
  known = KNOWN;
  door = (name) => Promise.resolve(json(searchProjectNames(name, known)));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.getAnimations ??= () => [];
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    const name = new URL(url, "http://x").searchParams.get("name") ?? "";
    calls.push({ method: init?.method ?? "GET", name });
    return door(name);
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const writes = () => calls.filter((c) => c.method !== "GET").length;
const wait = (ms = 400) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

let draft: ProjectDraft;
function Form() {
  const [value, setValue] = useState<ProjectDraft>(NO_PROJECT);
  const keep = (d: ProjectDraft) => {
    draft = d;
    setValue(d);
  };
  return (
    <>
      <label htmlFor="du-an">Dự án</label>
      <ProjectField id="du-an" draft={value} onChange={keep} />
    </>
  );
}
// By id: while the list is open Base UI hides everything else, the label too, from the accessibility tree.
const input = () => document.getElementById("du-an") as HTMLInputElement;
/** The line at the top of the list; Base UI adds an unseen character so a screen reader speaks it. */
const status = () =>
  document
    .querySelector("[data-slot=autocomplete-status]")
    ?.textContent.replace(/[^\p{L}\p{N}\p{P} …]/gu, "")
    .trim();
const rows = () => screen.queryAllByRole("option").map((o) => o.textContent);
async function type(text: string) {
  fireEvent.focus(input());
  // inputType: a person's key press. Without it the list takes the text for a browser's autofill and stays closed.
  fireEvent.input(input(), { target: { value: text }, inputType: "insertText" });
  await wait();
}
async function press(...keys: string[]) {
  for (const key of keys) {
    fireEvent.keyDown(input(), { key });
    await wait(50);
  }
}

describe("ask before creating", () => {
  it("opens on what is there, the catalog first, one line for a row", async () => {
    render(<Form />);
    expect(calls).toEqual([]);
    fireEvent.mouseDown(input());
    fireEvent.click(input());
    await wait();
    expect(rows()).toEqual([
      "Đồng Mẫu · Trong danh mục",
      "Song Sinh Mẫu · Trong danh mục · sinh-a",
      "Song Sinh Mẫu · Trong danh mục · sinh-b",
      "Khu Rạch Mẫu · Sàn tự tạo",
    ]);
  });

  it("a near name is asked about, and creating is the last row", async () => {
    render(<Form />);
    await type("đonf mẫu");
    expect(
      screen.queryByText("Có phải dự án này?"),
      "near names shown without the question",
    ).not.toBeNull();
    expect(rows()).toEqual(["Đồng Mẫu · Trong danh mục", "Không phải — tạo dự án «đonf mẫu»"]);
  });

  it("a name nobody has says so and offers to create it", async () => {
    render(<Form />);
    await type("Hoàn Toàn Lạ");
    expect(status()).toBe("Chưa có dự án «Hoàn Toàn Lạ»");
    expect(rows()).toEqual(["Tạo dự án «Hoàn Toàn Lạ»"]);
  });

  it("a name that is there offers no new one, and is sent as that project without a press", async () => {
    render(<Form />);
    await type("dong mau");
    expect(rows()).toEqual(["Đồng Mẫu · Trong danh mục"]);
    expect(projectToSend(draft)).toEqual({ ok: true, choice: { subdivisionKey: "dong-mau" } });
  });

  it("a space at the end of the same words loses neither the project found nor the row chosen", async () => {
    render(<Form />);
    await type("dong mau");
    await type("dong mau ");
    expect(projectToSend(draft), "a space refused a project that is there").toEqual({
      ok: true,
      choice: { subdivisionKey: "dong-mau" },
    });
    await type("khu la");
    await act(async () => fireEvent.click(screen.getAllByRole("option").at(-1)!));
    await type("khu la ");
    expect(projectToSend(draft), "a space lost the row chosen").toEqual({
      ok: true,
      choice: { newSubdivisionName: "khu la" },
    });
  });

  it("choosing «Tạo dự án» writes nothing: the name waits for the save, and goes away with the draft", async () => {
    const { unmount } = render(<Form />);
    await type("Khu Lạ");
    fireEvent.click(screen.getByRole("option", { name: "Tạo dự án «Khu Lạ»" }));
    await wait();
    expect(writes(), `${writes()} write before save, expected 0`).toBe(0);
    expect(input().value).toBe("Khu Lạ");
    expect(draft.pick).toEqual({ kind: "new", name: "Khu Lạ" });
    expect(projectToSend(draft)).toEqual({ ok: true, choice: { newSubdivisionName: "Khu Lạ" } });
    unmount();
    await wait();
    expect(writes()).toBe(0);
  });

  it("the keyboard alone chooses a project, a near one and a new one; Enter with no row marked creates nothing", async () => {
    render(<Form />);
    await type("khu rach");
    await press("ArrowDown", "Enter");
    expect(draft.pick).toEqual({
      kind: "company",
      pendingSubdivisionId: "s-rach",
      name: "Khu Rạch Mẫu",
    });
    expect(input().value).toBe("Khu Rạch Mẫu");
    await type("đonf mẫu");
    expect(draft.pick).toBeNull();
    await press("ArrowDown", "Enter");
    expect(draft.pick).toMatchObject({ kind: "catalog", subdivisionKey: "dong-mau" });
    await type("Khu Mới");
    await press("Enter");
    expect(draft.pick).toBeNull();
    // That Enter closed the list: the first arrow opens it again, the second marks the row.
    await press("ArrowDown", "ArrowDown", "Enter");
    expect(draft.pick).toEqual({ kind: "new", name: "Khu Mới" });
  });

  it("the answer of an older text never shows after a newer one", async () => {
    let late!: (r: Response) => void;
    door = (name) =>
      name === "khu"
        ? new Promise((done) => (late = done))
        : Promise.resolve(json(searchProjectNames(name, known)));
    render(<Form />);
    await type("khu");
    await type("dong mau");
    late(json(searchProjectNames("khu", known)));
    await wait();
    expect(rows()).toEqual(["Đồng Mẫu · Trong danh mục"]);
    expect(draft.exact).toHaveLength(1);
  });

  it("a failed search says so, keeps the text and tries again; a blank field still saves", async () => {
    door = () => Promise.resolve(json({}, false));
    render(<Form />);
    await type("dong mau");
    expect(status()).toBe("Chưa tìm được");
    expect(rows()).toEqual(["Thử lại"]);
    expect(input().value).toBe("dong mau");
    door = (name) => Promise.resolve(json(searchProjectNames(name, known)));
    fireEvent.click(screen.getByRole("option", { name: "Thử lại" }));
    await wait();
    expect(draft.exact).toHaveLength(1);
    await type("");
    expect(projectToSend(draft)).toEqual({ ok: true });
  });

  it("a name too long is not searched and says why", async () => {
    render(<Form />);
    await type("x".repeat(121));
    expect(calls).toEqual([]);
    expect(status()).toBe("Tên dự án dài nhất 120 ký tự");
  });

  it("text that is no project and no choice is not sent, nor is a name two projects share", async () => {
    const refused = {
      ok: false,
      message: "Chọn một dòng trong danh sách, hoặc để trống ô này",
    };
    expect(projectToSend({ typed: "Khu Lạ", pick: null, exact: [] })).toEqual(refused);
    render(<Form />);
    await type("song sinh mau");
    expect(rows()).toHaveLength(2);
    expect(projectToSend(draft)).toEqual(refused);
  });

  it("is drawn as the unit-code field is: the same input and the same list, one line for a row", async () => {
    /** The elements of one open field as drawn: each with its place, its part and its look; text and ids left out. */
    const drawn = (popup: string) => {
      const shape = (el: Element): unknown => ({
        tag: el.tagName,
        part: el.getAttribute("data-slot"),
        look: el.getAttribute("class"),
        // Repeated rows are one shape: the two searches answer with a different number of them.
        holds: [...el.children].map(shape).filter((s, i, all) => {
          const before = JSON.stringify(all[i - 1]);
          return i === 0 || JSON.stringify(s) !== before;
        }),
      });
      const list = document.querySelector(`[data-slot="${popup}"]`);
      expect(list, `no open list ${popup}`).not.toBeNull();
      expect(screen.getAllByRole("option").length).toBeGreaterThan(1);
      const field = input();
      return {
        input: [field.getAttribute("data-slot"), field.className, field.parentElement!.className],
        list: { ...(shape(list!) as Record<string, unknown>), part: "suggestions" },
      };
    };
    render(<Form />);
    await type("đonf mẫu");
    const project = drawn("project-suggestions");
    cleanup();

    const near = { kind: "pending", pendingId: "p-1", rawCode: "S1.05-1260", code: "S1.05-1260" };
    door = () => Promise.resolve(json({ code: "S1.05-126", units: [], near: [near] }));
    function Code() {
      const [code, setCode] = useState("");
      return (
        <UnitCodeField
          id="du-an"
          label="Mã căn"
          code={code}
          onType={setCode}
          onChoose={() => {}}
          chosen={false}
          onByHand={() => {}}
        />
      );
    }
    render(<Code />);
    await type("S1.05-126");
    expect(drawn("unit-code-suggestions"), "the two fields are drawn differently").toEqual(project);
  });
});
