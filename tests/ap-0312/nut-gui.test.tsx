// @vitest-environment jsdom
// Record ap-quyet-dinh-thiet-ke-0312, AC-2 (E2), ledger row decision:submit-not-disabled: a submit button is disabled only
// while sending. Pressed while something is missing it sends nothing, says what is missing under the place, and puts
// focus on the first missing field (or keeps it on the button when there is no field).
//   (a) code scan: the eight submit buttons (the call result panel's two since row NQ-A), each found by an anchor, and the `disabled` expression of each reads only
//       a busy name;
//   (b) rendered: five missing cases and five complete cases, each counting the sends.
import { readFileSync } from "node:fs";

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { FieldMissing, FormDialog, type Missing } from "@/components/candidate/form-dialog";
import { PastePreview } from "@/components/candidate/paste-preview";
import { PASTE_COPY } from "@/components/candidate/paste-copy";
import { LOGIN_COPY } from "@/app/login/copy";
import { LoginForm } from "@/app/login/login-form";
import { label } from "@/modules/company-config";
import type { FeeScheduleView } from "@/modules/company-config/fee-store";
import { FEE_COPY } from "@/modules/company-config/ui/fee-copy";
import { FeePart } from "@/modules/company-config/ui/fee-part";
import { SessionRoles } from "@/modules/identity/ui";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {}, push: () => {} }) }));
vi.mock("@/components/templates/notify", () => ({ notifyResult: () => {} }));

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

// ---------------------------------------------------------------------------------------------------------------- (a)

/** Names a submit button's `disabled` may read: something is being sent. */
const BUSY_NAMES = new Set(["busy", "saving", "writing"]);

/** The eight submit buttons, each by a string that sits right after its `disabled` attribute. */
const SUBMITS = [
  { name: "login code", file: "src/app/login/login-form.tsx", anchor: "COPY.signingIn" },
  {
    name: "form-dialog submit",
    file: "src/components/candidate/form-dialog.tsx",
    anchor: "busyLabel : formError",
  },
  {
    name: "import Tiếp",
    file: "src/modules/imports/ui/import-wizard.tsx",
    anchor: "setNextPressed(true)",
  },
  {
    name: "import Áp",
    file: "src/modules/imports/ui/import-wizard.tsx",
    anchor: "blocked={agentMissing",
  },
  {
    name: "import Áp button",
    file: "src/modules/imports/ui/import-wizard.tsx",
    anchor: "props.blocked ?",
  },
  {
    name: "fee Lưu",
    file: "src/modules/company-config/ui/fee-part.tsx",
    anchor: 'data-slot="fee-save"',
  },
  {
    name: "call result confirm price",
    file: "src/modules/listings/ui/record-parts/call-result.tsx",
    anchor: "C.busy : C.confirmPrice",
  },
  {
    name: "call result Lưu",
    file: "src/modules/listings/ui/record-parts/call-result.tsx",
    anchor: "C.busy : C.save}",
  },
] as const;

/** The expression of the last `disabled={…}` (or `busy={…}` handed to a button) within 400 characters before the anchor. */
export function disabledExpression(source: string, anchor: string): string | null {
  const at = source.indexOf(anchor);
  if (at < 0) return null;
  const window = source.slice(Math.max(0, at - 400), at);
  const starts = [...window.matchAll(/\b(?:disabled|busy)=\{/g)];
  const last = starts.at(-1);
  if (last?.index === undefined) return null;
  let depth = 0;
  const from = last.index + last[0].length;
  for (let i = from; i < window.length; i++) {
    const c = window[i];
    if (c === "{") depth++;
    if (c === "}") {
      if (depth === 0) return window.slice(from, i).trim();
      depth--;
    }
  }
  return null;
}

/** Problems of the eight buttons in the given sources: missing anchors and expressions that read more than busy. */
export function submitProblems(read: (file: string) => string): string[] {
  const out: string[] = [];
  let found = 0;
  for (const s of SUBMITS) {
    const expr = disabledExpression(read(s.file), s.anchor);
    if (expr === null) continue;
    found++;
    const names = expr.replace(/props\./g, "").match(/[A-Za-z_][\w.]*/g) ?? [];
    const extra = names.filter((n) => !BUSY_NAMES.has(n));
    if (extra.length) out.push(`${s.name} disabled by input, not by busy: ${expr}`);
  }
  if (found !== SUBMITS.length) out.push(`found ${found} of ${SUBMITS.length} submit buttons`);
  return out;
}

const fromDisk = (file: string) => readFileSync(file, "utf8");

describe("(a) the eight submit buttons read only a busy name", () => {
  it("finds all eight, and each `disabled` reads busy, saving or writing only", () => {
    expect(SUBMITS).toHaveLength(8);
    expect(submitProblems(fromDisk)).toEqual([]);
  });

  it("red: the old form-dialog guard is caught", () => {
    const fake = (file: string) =>
      file.endsWith("form-dialog.tsx")
        ? fromDisk(file).replace("disabled={busy}>", "disabled={busy || !canSubmit}>")
        : fromDisk(file);
    expect(submitProblems(fake)[0]).toMatch(/^form-dialog submit disabled by input, not by busy/);
  });

  it("red: a button gone from the code is counted", () => {
    const fake = (file: string) =>
      file.endsWith("fee-part.tsx")
        ? fromDisk(file).replace('data-slot="fee-save"', "")
        : fromDisk(file);
    expect(submitProblems(fake)).toContain("found 7 of 8 submit buttons");
  });

  // Row NQ-A (ngan-goi-hoi-truoc-khi-bo, AC-9): either button of the call result panel locked by the choice again.
  for (const [name, was, locked] of [
    ["call result Lưu", "onClick={() => void save()}", "busy || !choice"],
    ["call result confirm price", "onClick={() => void save(true)}", "busy || !choice"],
  ] as const)
    it(`red: ${name} locked by the choice is caught`, () => {
      const fake = (file: string) =>
        file.endsWith("call-result.tsx")
          ? fromDisk(file).replace(`disabled={busy} ${was}`, `disabled={${locked}} ${was}`)
          : fromDisk(file);
      expect(submitProblems(fake)).toEqual([`${name} disabled by input, not by busy: ${locked}`]);
    });
});

// ---------------------------------------------------------------------------------------------------------------- (b)

type Case = { place: string; missing: boolean; run: () => Promise<void> };

/** A form dialog with one required field, as a screen builds it. */
function RequiredDialog({ onSubmit, busy = false }: { onSubmit: () => void; busy?: boolean }) {
  const [name, setName] = useState("");
  const missing = (): Missing[] =>
    name.trim() ? [] : [{ field: "f-name", message: "Chưa có tên" }];
  return (
    <FormDialog
      title="Thêm"
      description="Một câu."
      submitLabel="Lưu"
      busyLabel="Đang lưu"
      busy={busy}
      open
      onOpenChange={() => undefined}
      onSubmit={onSubmit}
      missing={missing}
    >
      <label htmlFor="f-name">Tên</label>
      <input id="f-name" value={name} onChange={(e) => setName(e.target.value)} />
      <FieldMissing field="f-name" />
    </FormDialog>
  );
}

const submitButton = () => document.querySelector('button[type="submit"]') as HTMLButtonElement;

async function loginToCodeStep(fetchSpy: ReturnType<typeof vi.fn>) {
  vi.stubGlobal("fetch", fetchSpy);
  render(
    <LoginForm
      next="/"
      codeLength={6}
      labels={{ signIn: label("SignIn"), signOut: label("SignOut"), code: "Mã" }}
      initialCompanies={null}
    />,
  );
  fireEvent.change(document.getElementById("login-email")!, {
    target: { value: "ten@example.test" },
  });
  fireEvent.click(submitButton());
  await waitFor(() => expect(document.getElementById("login-code")).not.toBeNull());
}
const sessionCalls = (spy: ReturnType<typeof vi.fn>) =>
  spy.mock.calls.filter(([url]) => String(url).endsWith("/session")).length;

const feeItem = (code: string, kind: "Law" | "Own", name: string, rate: number) => ({
  code,
  kind,
  name,
  rateBasisPoints: rate,
  included: true,
  defaults: { rateBasisPoints: rate, included: true, name },
  source: { kind: "default" as const },
});
/** The schedule a new company starts with (as tests of the fee part do): two law items and the brokerage fee. */
const FEE_VIEW: FeeScheduleView = {
  items: [
    feeItem("pit", "Law", label("PersonalIncomeTax"), 200),
    feeItem("registration", "Law", label("RegistrationFee"), 50),
    feeItem("brokerage", "Own", label("BrokerageFee"), 100),
  ],
};
async function showFee(puts: { n: number }) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init?: RequestInit) => {
      if ((init?.method ?? "GET") === "PUT") puts.n++;
      return new Response(JSON.stringify(FEE_VIEW), { status: 200 });
    }),
  );
  render(
    <SessionRoles roles={["CompanyAdmin"]}>
      <FeePart screenTitle={label("CompanyLayer")} />
    </SessionRoles>,
  );
  await waitFor(() => expect(document.querySelector('[data-state="ready"]')).not.toBeNull());
}
const feeSave = () => document.querySelector('[data-slot="fee-save"]') as HTMLButtonElement;
const feeRate = () =>
  within(document.querySelector('[data-fee="brokerage"]') as HTMLElement).getByRole(
    "textbox",
  ) as HTMLInputElement;

const CHANGE = { id: "c1", where: "0905", field: "Giá", from: "1", to: "2" };

const CASES: Case[] = [
  {
    place: "login code",
    missing: true,
    run: async () => {
      const spy = vi.fn(
        async () => new Response('{"company":null,"companies":[]}', { status: 200 }),
      );
      await loginToCodeStep(spy);
      fireEvent.change(document.getElementById("login-code")!, { target: { value: "123" } });
      expect(submitButton().disabled).toBe(false);
      fireEvent.click(submitButton());
      expect(sessionCalls(spy)).toBe(0);
      expect(screen.getByRole("alert").textContent).toBe(LOGIN_COPY.codeShort(6));
      expect(document.activeElement?.id).toBe("login-code");
    },
  },
  {
    place: "login code",
    missing: false,
    run: async () => {
      const spy = vi.fn(
        async () => new Response('{"company":null,"companies":[]}', { status: 200 }),
      );
      await loginToCodeStep(spy);
      fireEvent.change(document.getElementById("login-code")!, { target: { value: "123456" } });
      fireEvent.click(submitButton());
      await waitFor(() => expect(sessionCalls(spy)).toBe(1));
    },
  },
  {
    place: "form-dialog required field",
    missing: true,
    run: async () => {
      const send = vi.fn();
      render(<RequiredDialog onSubmit={send} />);
      expect(submitButton().disabled).toBe(false);
      fireEvent.click(submitButton());
      expect(
        send,
        "pressing submit with an empty required field said nothing",
      ).toHaveBeenCalledTimes(0);
      expect(screen.getByRole("alert").textContent).toBe("Chưa có tên");
      expect(document.activeElement?.id).toBe("f-name");
    },
  },
  {
    place: "form-dialog required field",
    missing: false,
    run: async () => {
      const send = vi.fn();
      const { rerender } = render(<RequiredDialog onSubmit={send} />);
      fireEvent.change(document.getElementById("f-name")!, { target: { value: "[Tên]" } });
      fireEvent.click(submitButton());
      expect(send).toHaveBeenCalledTimes(1);
      rerender(<RequiredDialog onSubmit={send} busy />);
      expect(submitButton().disabled, "disabled while sending").toBe(true);
    },
  },
  {
    place: "paste preview Áp",
    missing: true,
    run: async () => {
      const apply = vi.fn();
      render(
        <PastePreview
          open
          title="Dán"
          changes={[{ ...CHANGE, held: true }]}
          skipped={[]}
          wrong={[]}
          same={0}
          busy={false}
          onApply={apply}
          onClose={() => undefined}
        />,
      );
      fireEvent.click(submitButton());
      expect(apply).toHaveBeenCalledTimes(0);
      expect(screen.getByRole("alert").textContent).toBe(PASTE_COPY.nothingPicked);
      expect(document.activeElement).toBe(submitButton());
    },
  },
  {
    place: "paste preview Áp",
    missing: false,
    run: async () => {
      const apply = vi.fn();
      render(
        <PastePreview
          open
          title="Dán"
          changes={[CHANGE]}
          skipped={[]}
          wrong={[]}
          same={0}
          busy={false}
          onApply={apply}
          onClose={() => undefined}
        />,
      );
      fireEvent.click(submitButton());
      expect(apply).toHaveBeenCalledTimes(1);
    },
  },
  {
    place: "fee Lưu, nothing changed",
    missing: true,
    run: async () => {
      const puts = { n: 0 };
      await showFee(puts);
      expect(feeSave().disabled).toBe(false);
      fireEvent.click(feeSave());
      await act(async () => {});
      expect(puts.n).toBe(0);
      expect(screen.getByRole("alert").textContent).toBe("Chưa có gì thay đổi để lưu");
      expect(FEE_COPY.nothingToSave).toBe("Chưa có gì thay đổi để lưu");
    },
  },
  {
    place: "fee Lưu, nothing changed",
    missing: false,
    run: async () => {
      const puts = { n: 0 };
      await showFee(puts);
      fireEvent.change(feeRate(), { target: { value: "1,5" } });
      fireEvent.click(feeSave());
      await waitFor(() => expect(puts.n).toBe(1));
    },
  },
  {
    place: "fee Lưu, an item wrong",
    missing: true,
    run: async () => {
      const puts = { n: 0 };
      await showFee(puts);
      fireEvent.change(feeRate(), { target: { value: "6" } });
      fireEvent.click(feeSave());
      await act(async () => {});
      expect(puts.n).toBe(0);
      expect(screen.getByRole("alert").textContent).toBe(FEE_COPY.fixBeforeSave);
      expect(document.activeElement).toBe(feeRate());
    },
  },
  {
    place: "fee Lưu, an item wrong",
    missing: false,
    run: async () => {
      const puts = { n: 0 };
      await showFee(puts);
      fireEvent.change(feeRate(), { target: { value: "2" } });
      fireEvent.click(feeSave());
      await waitFor(() => expect(puts.n).toBe(1));
    },
  },
];

describe("(b) pressing submit: missing sends nothing and says what, complete sends once", () => {
  it("the matrix has five missing and five complete cases", () => {
    expect(CASES).toHaveLength(10);
    expect(CASES.filter((c) => c.missing)).toHaveLength(5);
  });
  for (const c of CASES) {
    it(`${c.place} — ${c.missing ? "missing" : "complete"}`, c.run);
  }
});
