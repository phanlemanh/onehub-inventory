// @vitest-environment jsdom
// Row 19 (thue-phi), the fee part without a server: fetch is replaced, so these cases pin what the part owns —
// the rows and their order, the source lines, the example line as the person types, what Lưu sends and when it is
// locked, and the buttons each role sees. The same part on a real database is tests/e2e-db/thue-phi.spec.ts.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";

import type { FeeScheduleView } from "../fee-store";
import { label } from "../index";

import { CONFLICT_COPY } from "./copy";
import { FEE_COPY as C, FEE_PROBLEM_COPY as P } from "./fee-copy";
import { FeePart } from "./fee-part";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
const notified = vi.hoisted(() => [] as string[]);
vi.mock("@/components/templates/notify", () => ({
  notifyResult: ({ message }: { message: string }) => notified.push(message),
}));

const AT = "2026-11-14T03:00:00.000Z";
const defaults = (rate: number, name: string) => ({ rateBasisPoints: rate, included: true, name });
const VIEW: FeeScheduleView = {
  versions: [],
  items: [
    {
      code: "pit",
      kind: "Law",
      name: label("PersonalIncomeTax"),
      rateBasisPoints: 200,
      included: true,
      defaults: defaults(200, label("PersonalIncomeTax")),
      source: { kind: "default" },
    },
    {
      code: "registration",
      kind: "Law",
      name: label("RegistrationFee"),
      rateBasisPoints: 50,
      included: true,
      defaults: defaults(50, label("RegistrationFee")),
      source: { kind: "default" },
    },
    {
      code: "brokerage",
      kind: "Own",
      name: label("BrokerageFee"),
      rateBasisPoints: 150,
      included: true,
      defaults: defaults(100, label("BrokerageFee")),
      source: { kind: "changed", by: "[Tên]", at: AT },
    },
    {
      code: "k1",
      kind: "Own",
      name: "Phí dịch vụ hồ sơ",
      rateBasisPoints: 30,
      included: true,
      defaults: null,
      source: { kind: "added", by: "[Tên]", at: AT },
    },
  ],
};
const DEFAULT_VIEW: FeeScheduleView = {
  versions: [],
  items: VIEW.items.slice(0, 3).map((i) => ({
    ...i,
    rateBasisPoints: i.defaults!.rateBasisPoints,
    source: { kind: "default" },
  })),
};

type Call = { method: string; body: unknown };
let calls: Call[] = [];
function serve(view: FeeScheduleView, answer?: { status: number; body: unknown }) {
  calls = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      calls.push({ method, body: init?.body ? JSON.parse(String(init.body)) : undefined });
      const r =
        method === "GET" ? { status: 200, body: view } : (answer ?? { status: 200, body: view });
      return new Response(JSON.stringify(r.body), { status: r.status });
    }),
  );
}

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function show(role: Role, view: FeeScheduleView = VIEW) {
  serve(view);
  render(
    <SessionRoles roles={[role]}>
      <FeePart screenTitle={label("CompanyLayer")} />
    </SessionRoles>,
  );
  await waitFor(() => expect(document.querySelector('[data-state="ready"]')).not.toBeNull());
}
// The items frame only: row 19b adds «Các mức đã áp» below it, a second list on the page.
const rows = () =>
  within(document.querySelector('[data-slot="fee-frame"]') as HTMLElement).getAllByRole("listitem");
const rowOf = (code: string) => document.querySelector(`[data-fee="${code}"]`) as HTMLElement;
const example = () => document.querySelector('[data-slot="fee-example"]')?.textContent;
const save = () => document.querySelector('[data-slot="fee-save"]') as HTMLButtonElement | null;
const rate = (code: string) =>
  within(rowOf(code)).queryByRole("textbox") as HTMLInputElement | null;
const toggle = (code: string) => within(rowOf(code)).getByRole("switch");

describe("ba-dong-dung-thu-tu", () => {
  it("law items first, then own items in the order they were added", async () => {
    await show("CompanyAdmin");
    // Names first, so a swapped order fails naming the item a person sees on that row.
    expect(rows()[0]!.textContent, "ba-dong-dung-thu-tu").toContain(label("PersonalIncomeTax"));
    expect(rows()[1]!.textContent, "ba-dong-dung-thu-tu").toContain(label("RegistrationFee"));
    expect(rows()[2]!.textContent, "ba-dong-dung-thu-tu").toContain(label("BrokerageFee"));
    expect(rows().map((r) => r.getAttribute("data-fee"))).toEqual([
      "pit",
      "registration",
      "brokerage",
      "k1",
    ]);
  });
});

describe("theo-luat-khong-o-sua", () => {
  it("a law item says it is set by law, shows its rate as text, and has no rate field and no «…»", async () => {
    await show("CompanyAdmin");
    for (const code of ["pit", "registration"]) {
      expect(rowOf(code).textContent).toContain(C.byLaw);
      expect(rate(code), code).toBeNull();
      expect(within(rowOf(code)).queryByRole("button", { name: /^Việc với / }), code).toBeNull();
    }
    expect(rowOf("pit").textContent).toContain("2%");
    expect(rowOf("registration").textContent).toContain("0,5%");
  });
});

describe("nguon-da-doi", () => {
  it("each row names where its value comes from", async () => {
    await show("CompanyAdmin");
    expect(rowOf("pit").textContent).toContain(C.sourceDefault);
    expect(rowOf("brokerage").textContent).toContain(C.sourceChanged("[Tên]", "14/11/2026"));
    expect(rowOf("k1").textContent).toContain(C.sourceAdded("[Tên]", "14/11/2026"));
  });
});

describe("vi-du-theo-muc-dang-go", () => {
  it("the example line follows what is typed, before saving", async () => {
    await show("CompanyAdmin", DEFAULT_VIEW);
    expect(example()).toBe(C.example("2,895 tỷ"));
    fireEvent.change(rate("brokerage")!, { target: { value: "2" } });
    fireEvent.click(toggle("registration"));
    expect(example()).toBe(C.example("2,88 tỷ"));
    expect(calls.filter((c) => c.method === "PUT")).toHaveLength(0);
  });
});

describe("luu-khoa-khi-sai", () => {
  for (const [name, act, problem, at] of [
    [
      "6",
      () => fireEvent.change(rate("brokerage")!, { target: { value: "6" } }),
      "rate-above-max",
      "brokerage",
    ],
    [
      "1,25",
      () => fireEvent.change(rate("brokerage")!, { target: { value: "1,25" } }),
      "rate-step",
      "brokerage",
    ],
    [
      "tắt cả ba",
      () => ["pit", "registration", "brokerage"].forEach((c) => fireEvent.click(toggle(c))),
      "nothing-included",
      null,
    ],
  ] as const) {
    it(name, async () => {
      await show("CompanyAdmin", DEFAULT_VIEW);
      act();
      // Ledger row submit-not-disabled (owner, 03/12): Lưu stays pressable; a press sends nothing and says why.
      expect(save()!.disabled, `luu-khoa-khi-sai: ${name}`).toBe(false);
      fireEvent.click(save()!);
      expect(
        calls.filter((c) => c.method === "PUT"),
        `luu-khoa-khi-sai: ${name}`,
      ).toHaveLength(0);
      expect(screen.getByRole("alert").textContent, `luu-khoa-khi-sai: ${name}`).toBe(
        C.fixBeforeSave,
      );
      const where = at ? rowOf(at) : document.querySelector('[data-slot="fee-frame"]')!;
      expect(where.textContent, `luu-khoa-khi-sai: ${name}`).toContain(P[problem]);
    });
  }
});

describe("tu-choi-khong-ly-do", () => {
  it("a refusal that names no item shows the general failure, it does not pass silently", async () => {
    await show("CompanyAdmin", DEFAULT_VIEW);
    serve(DEFAULT_VIEW, { status: 400, body: { error: "bad-request" } });
    notified.length = 0;
    fireEvent.change(rate("brokerage")!, { target: { value: "1,5" } });
    fireEvent.click(save()!);
    await waitFor(() => expect(notified).toEqual([C.failed]));
  });
});

describe("doc-so-kieu-viet", () => {
  it("«1,5» is 150 basis points, sent in one PUT", async () => {
    await show("CompanyAdmin", DEFAULT_VIEW);
    fireEvent.change(rate("brokerage")!, { target: { value: "1,5" } });
    expect(save()!.disabled, "doc-so-kieu-viet: 1,5").toBe(false);
    fireEvent.click(save()!);
    await waitFor(() => expect(calls.filter((c) => c.method === "PUT")).toHaveLength(1));
    const put = calls.find((c) => c.method === "PUT")!.body as {
      items: { code?: string; rateBasisPoints: number }[];
    };
    expect(
      put.items.find((i) => i.code === "brokerage")?.rateBasisPoints,
      "doc-so-kieu-viet: 1,5",
    ).toBe(150);
  });
});

describe("tra-ve-mac-dinh", () => {
  it("a changed default item goes back to its default from «…»", async () => {
    await show("CompanyAdmin");
    fireEvent.click(
      within(rowOf("brokerage")).getByRole("button", { name: C.more(label("BrokerageFee")) }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: label("ResetFeeItem") }));
    expect(rate("brokerage")!.value).toBe("1");
  });
  it("a renamed default item sends its default name when reset, so the save brings the name back", async () => {
    const renamed: FeeScheduleView = {
      versions: [],
      items: VIEW.items.map((i) => (i.code === "brokerage" ? { ...i, name: "Hoa hồng" } : i)),
    };
    await show("CompanyAdmin", renamed);
    fireEvent.click(within(rowOf("brokerage")).getByRole("button", { name: C.more("Hoa hồng") }));
    fireEvent.click(await screen.findByRole("menuitem", { name: label("ResetFeeItem") }));
    fireEvent.click(save()!);
    await waitFor(() => expect(calls.some((c) => c.method === "PUT")).toBe(true));
    const put = calls.find((c) => c.method === "PUT")!.body as {
      items: { code?: string; name?: string }[];
    };
    expect(put.items.find((i) => i.code === "brokerage")?.name).toBe(label("BrokerageFee"));
  });
});

// The reset cells of the name table (ruling G N-1511-2), at the screen: whatever name the default item
// had, a reset then Lưu sends the default name, the default rate and the default switch.
describe("ten-qua-mot-lan-luu-tren-man", () => {
  for (const [start, shown] of [
    ["ten-mac-dinh", label("BrokerageFee")],
    ["ten-tu-dat", "Hoa hồng"],
  ] as const) {
    it(`${start} · tra-ve-mac-dinh`, async () => {
      const view: FeeScheduleView = {
        versions: [],
        items: VIEW.items.map((i) =>
          i.code === "brokerage"
            ? {
                ...i,
                name: shown,
                rateBasisPoints: 250,
                included: false,
                source: { kind: "changed", by: "[Tên]", at: AT },
              }
            : i,
        ),
      };
      await show("CompanyAdmin", view);
      fireEvent.click(within(rowOf("brokerage")).getByRole("button", { name: C.more(shown) }));
      fireEvent.click(await screen.findByRole("menuitem", { name: label("ResetFeeItem") }));
      fireEvent.click(save()!);
      await waitFor(() => expect(calls.some((c) => c.method === "PUT")).toBe(true));
      const put = calls.find((c) => c.method === "PUT")!.body as {
        items: { code?: string; name?: string; rateBasisPoints: number; included: boolean }[];
      };
      expect(put.items.find((i) => i.code === "brokerage")).toEqual({
        code: "brokerage",
        name: label("BrokerageFee"),
        rateBasisPoints: 100,
        included: true,
      });
    });
  }
});

describe("chi-doc-khi-khong-quyen", () => {
  for (const role of ["ListAgent", "BuyerAgent", "TeamLead"] as const) {
    it(role, async () => {
      await show(role);
      expect(screen.queryAllByRole("textbox"), role).toHaveLength(0);
      expect(save(), role).toBeNull();
      expect(document.querySelector('[data-slot="fee-read-only"]')?.textContent, role).toBe(
        C.readOnly,
      );
    });
  }
});

// The button table of the contract («Bộ nút theo vai»), written by hand: four roles × five things.
const ROLES = ["CompanyAdmin", "ListAgent", "BuyerAgent", "TeamLead"] as const;
const THINGS = [
  "Ô số",
  "Công tắc bật được",
  label("ResetFeeItem"),
  "Lưu",
  label("AddFeeItem"),
] as const;
const TABLE: Record<(typeof ROLES)[number], boolean> = {
  CompanyAdmin: true,
  ListAgent: false,
  BuyerAgent: false,
  TeamLead: false,
};

describe("bo-nut-theo-vai", () => {
  it("every role × every button of the table", async () => {
    let cells = 0;
    for (const role of ROLES) {
      await show(role);
      const seen: Record<(typeof THINGS)[number], boolean> = {
        "Ô số": rate("brokerage") !== null,
        "Công tắc bật được": !toggle("brokerage").hasAttribute("data-disabled"),
        [label("ResetFeeItem")]: await (async () => {
          const more = within(rowOf("brokerage")).queryByRole("button", {
            name: C.more(label("BrokerageFee")),
          });
          if (!more) return false;
          fireEvent.click(more);
          const item = await screen
            .findByRole("menuitem", { name: label("ResetFeeItem") })
            .catch(() => null);
          fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
          return item !== null;
        })(),
        Lưu: save() !== null,
        [label("AddFeeItem")]: document.querySelector('[data-slot="fee-add"]') !== null,
      } as Record<(typeof THINGS)[number], boolean>;
      for (const thing of THINGS) {
        expect(seen[thing], `bo-nut-theo-vai: ${role} · ${thing}`).toBe(TABLE[role]);
        cells += 1;
      }
      cleanup();
    }
    console.log(`bo-nut-theo-vai: ${cells} ô`);
    expect(cells).toBe(20);
  });
});

describe("someone else saved the fees first", () => {
  const BY = "[Tên] P";
  const version = (id: number, validFrom: string) => ({
    id,
    validFrom,
    items: [],
    changedByName: BY,
  });
  const OPENED: FeeScheduleView = { ...VIEW, versions: [version(4, AT)] };
  /** The other person took out both own items and added one of their own. */
  const THEIRS: FeeScheduleView = {
    versions: [version(5, "2026-11-14T09:05:00.000Z"), version(4, AT)],
    items: [
      ...VIEW.items.slice(0, 2),
      { ...VIEW.items[3]!, code: "k2", name: "Phí công chứng", rateBasisPoints: 20 },
    ],
  };
  const note = () => document.querySelector('[data-slot="conflict-note"]');
  const puts = () =>
    calls.filter((c) => c.method === "PUT").map((c) => c.body) as {
      seenVersion: number | null;
      items: { code?: string; name?: string; rateBasisPoints: number }[];
    }[];
  const press = async () => {
    const sent = puts().length;
    // Inside act, so what the answer sets off has all run before the case goes on: on a busy machine the note could still
    // be waiting to start its quiet time, and the next press would be left alone.
    await act(async () => void fireEvent.click(save()!));
    await waitFor(() => expect(puts()).toHaveLength(sent + 1));
    await waitFor(() => expect(save()!.textContent).toBe(C.save));
  };
  /** Presses one of the two as a person does who has read the note: a moment after it opened. */
  const choose = (name: string) => {
    const clock = vi.spyOn(performance, "now").mockReturnValue(performance.now() + 1000);
    fireEvent.click(screen.getByRole("button", { name }));
    clock.mockRestore();
  };
  async function refused() {
    await show("CompanyAdmin", OPENED);
    serve(OPENED, { status: 409, body: { error: "changed", schedule: THEIRS } });
    fireEvent.change(rate("brokerage")!, { target: { value: "2" } });
    await press();
  }

  it("a save says the version it was made from; none yet is said as null", async () => {
    await show("CompanyAdmin", OPENED);
    fireEvent.change(rate("brokerage")!, { target: { value: "2" } });
    await press();
    expect(puts()[0]!.seenVersion).toBe(4);
    cleanup();
    await show("CompanyAdmin", DEFAULT_VIEW);
    fireEvent.change(rate("brokerage")!, { target: { value: "2" } });
    await press();
    expect(puts()[0]!.seenVersion).toBeNull();
  });

  it("says who and when, keeps what is typed, and the next save without a choice says the old version again", async () => {
    await refused();
    expect(note()?.textContent).toContain(C.changed(BY, "16:05 14/11/2026"));
    expect(rate("brokerage")!.value).toBe("2");
    await press();
    expect(puts().map((p) => p.seenVersion)).toEqual([4, 4]);
    expect(note()).not.toBeNull();
  });

  it("«Giữ bản của tôi» sends mine over theirs; items they took out go in again by name, the broker fee as itself", async () => {
    await refused();
    choose(CONFLICT_COPY.keepMine);
    expect(note()).toBeNull();
    expect(rate("brokerage")!.value).toBe("2");
    await press();
    expect(puts().at(-1), "the broker fee goes in under another code").toEqual({
      seenVersion: 5,
      items: [
        { code: "pit", rateBasisPoints: 200, included: true },
        { code: "registration", rateBasisPoints: 50, included: true },
        { code: "brokerage", name: label("BrokerageFee"), rateBasisPoints: 200, included: true },
        { name: "Phí dịch vụ hồ sơ", rateBasisPoints: 30, included: true },
      ],
    });
    // Saved by yet another person meanwhile: refused again.
    expect(note()).not.toBeNull();
  });

  it("«Dùng bản mới» shows theirs and drops what was typed", async () => {
    await refused();
    choose(CONFLICT_COPY.useTheirs);
    expect(note()).toBeNull();
    expect(rows().map((r) => r.getAttribute("data-fee"))).toEqual(["pit", "registration", "k2"]);
    fireEvent.change(rate("k2")!, { target: { value: "0,4" } });
    await press();
    expect(puts().at(-1)!.seenVersion).toBe(5);
    expect(puts().at(-1)!.items.at(-1)).toMatchObject({ code: "k2", rateBasisPoints: 40 });
  });

  it.each([CONFLICT_COPY.keepMine, CONFLICT_COPY.useTheirs])(
    "«%s» takes no press that was meant for the save button, and takes one that comes later",
    async (name) => {
      const clock = vi.spyOn(performance, "now").mockReturnValue(5000);
      await refused();
      const pressAt = (at: number) => {
        clock.mockReturnValue(at);
        fireEvent.click(screen.getByRole("button", { name }));
      };
      // A hurried hand goes on: each press it did not take starts the wait again.
      for (const at of [5000, 5590, 6100, 6690]) pressAt(at);
      expect(note()).not.toBeNull();
      expect(rate("brokerage")!.value).toBe("2");
      expect(puts()).toHaveLength(1);
      pressAt(7300);
      expect(note()).toBeNull();
      clock.mockRestore();
    },
  );

  it("comes into sight by itself, and closes in a browser that answers the scroll with a promise", async () => {
    // jsdom has no such function, so without this stand-in no case here would run the line.
    const scrolled = vi.fn(() => Promise.resolve());
    const had = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: scrolled,
    });
    try {
      await refused();
      expect(scrolled.mock.contexts).toContain(note());
      choose(CONFLICT_COPY.keepMine);
      expect(note()).toBeNull();
      expect(save()).not.toBeNull();
    } finally {
      if (had) Object.defineProperty(Element.prototype, "scrollIntoView", had);
      else Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    }
  });

  it.each([CONFLICT_COPY.keepMine, CONFLICT_COPY.useTheirs])(
    "«%s» leaves the focus on the save button, not at the top of the page",
    async (name) => {
      await refused();
      screen.getByRole("button", { name }).focus();
      choose(name);
      expect(note()).toBeNull();
      expect(document.activeElement).toBe(save());
    },
  );
});

describe("khung-tu-khoi-chung", () => {
  it("the part fills the shared framed list and draws no frame of its own", () => {
    const src = readFileSync(join(__dirname, "fee-part.tsx"), "utf8");
    expect(src).toContain('from "@/components/candidate/framed-list"');
    expect(src).not.toMatch(/from "@\/components\/(reui\/frame|ui\/item|ui\/card)"/);
    for (const banned of ["border", "rounded-", "bg-card", "bg-muted", "divide-y"]) {
      expect(src.includes(banned), `khung-tu-khoi-chung: ${banned}`).toBe(false);
    }
  });
});

describe("them-khoan", () => {
  it("adds an own item with its name and rate, sent in the one PUT", async () => {
    await show("CompanyAdmin");
    fireEvent.click(document.querySelector('[data-slot="fee-add"]')!);
    const name = screen.getByRole("textbox", { name: C.nameField });
    fireEvent.change(name, { target: { value: "Phí hồ sơ" } });
    const added = rows().at(-1)!;
    fireEvent.change(within(added).getAllByRole("textbox")[1]!, { target: { value: "0,3" } });
    expect(example()).toBe(C.example("2,862 tỷ"));
    fireEvent.click(save()!);
    await waitFor(() => expect(calls.filter((c) => c.method === "PUT")).toHaveLength(1));
    const put = calls.find((c) => c.method === "PUT")!.body as {
      items: { code?: string; name?: string; rateBasisPoints: number }[];
    };
    expect(put.items.at(-1)).toEqual({ name: "Phí hồ sơ", rateBasisPoints: 30, included: true });
  });
});

// Row VP13, AC-3 (E3): a new row shows no error before «Lưu»; after it the error sits under the row and the name field
// points at it. decision:errors-after-input
describe("them-khoan-loi-sau-khi-luu", () => {
  it("a new row has no red field and no error until «Lưu»; then the error is tied to the name field", async () => {
    await show("CompanyAdmin");
    fireEvent.click(document.querySelector('[data-slot="fee-add"]')!);
    const part = document.querySelector('[data-part="fee-schedule"]')!;
    expect(
      part.querySelectorAll('[aria-invalid="true"]').length,
      "a new fee row shows an error before Lưu",
    ).toBe(0);
    expect(
      part.querySelectorAll('[data-part="note"]').length,
      "a new fee row shows an error before Lưu",
    ).toBe(0);

    fireEvent.click(save()!);
    const name = screen.getByRole("textbox", { name: C.nameField });
    const note = await waitFor(() => {
      const n = rows().at(-1)!.querySelector<HTMLElement>('[data-part="note"]');
      if (!n) throw new Error("no note yet");
      return n;
    });
    expect(note.textContent).toBe(P["name-empty"]);
    expect(name.getAttribute("aria-invalid")).toBe("true");
    expect(note.id, "the note under the row has no id").not.toBe("");
    expect(
      name.getAttribute("aria-describedby"),
      "the name field does not point at its error",
    ).toBe(note.id);
    expect(document.activeElement, "focus does not go to the field marked wrong").toBe(name);
    expect(
      calls.filter((c) => c.method === "PUT"),
      "a schedule with an empty name was sent",
    ).toHaveLength(0);

    fireEvent.change(name, { target: { value: "Phí hồ sơ" } });
    expect(
      rows().at(-1)!.querySelector('[data-part="note"]'),
      "the error stays after the name is typed",
    ).toBeNull();
    expect(name.getAttribute("aria-invalid")).toBeNull();
  });
});
