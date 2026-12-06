// @vitest-environment jsdom
// Record dang-nhap-bao-thieu-ma-lan-sau (Ngoài-3 of ap-quyet-dinh-thiet-ke-0312): the «code too short» line belongs to
// one press on one code step. Once the person asks for a new code, or goes back to change the email and gets a code
// again, the new code step opens clean: the hint shows, no red line, the field is not marked invalid.
//   AC-1 and AC-2: the two ways to a new code step, each after a short press.
//   AC-3 (control): the rule of PR #168 still holds on the new step, and a failed resend keeps the line.
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LOGIN_COPY } from "@/app/login/copy";
import { LoginForm } from "@/app/login/login-form";
import { label } from "@/modules/company-config";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const LENGTH = 6;
const submitButton = () => document.querySelector('button[type="submit"]') as HTMLButtonElement;
const codeField = () => document.getElementById("login-code") as HTMLInputElement;
const button = (name: string) => screen.getByRole("button", { name });
const codeCalls = (spy: ReturnType<typeof vi.fn>) =>
  spy.mock.calls.filter(([url]) => String(url).endsWith("/code")).length;

/** The answers of the sign-in API: /code answers `codeStatus` (200 unless a case says otherwise). */
function api(
  codeStatus: () => number = () => 200,
  session: () => Response = () => new Response('{"company":null,"companies":[]}', { status: 200 }),
) {
  return vi.fn(async (url: string) => {
    if (String(url).endsWith("/code")) {
      const status = codeStatus();
      const body =
        status === 200 ? "{}" : status === 429 ? '{"error":"rate-limited"}' : '{"error":"server"}';
      return new Response(body, { status });
    }
    return session();
  });
}

async function emailToCodeStep(spy: ReturnType<typeof vi.fn>) {
  vi.stubGlobal("fetch", spy);
  render(
    <LoginForm
      next="/"
      codeLength={LENGTH}
      labels={{ signIn: label("SignIn"), signOut: label("SignOut"), code: "Mã" }}
      initialCompanies={null}
    />,
  );
  await sendFromEmailStep();
}

async function sendFromEmailStep() {
  fireEvent.change(document.getElementById("login-email")!, {
    target: { value: "ten@example.test" },
  });
  fireEvent.click(submitButton());
  await waitFor(() => expect(codeField()).not.toBeNull());
}

/** Types three digits and presses the sign-in button: the short line shows (PR #168's rule). */
function pressShort() {
  fireEvent.change(codeField(), { target: { value: "123" } });
  fireEvent.click(submitButton());
  expect(screen.getByRole("alert").textContent).toBe(LOGIN_COPY.codeShort(LENGTH));
}

/** The code step as it opens: empty field, hint shown and read by the field, no red line, not invalid. */
function expectCleanCodeStep(way: string) {
  expect(codeField().value, `${way}: field not emptied`).toBe("");
  expect(
    screen.queryByRole("alert"),
    `${way}: short line still shown on a fresh code step`,
  ).toBeNull();
  expect(document.getElementById("login-code-hint")?.textContent, `${way}: hint hidden`).toBe(
    LOGIN_COPY.codeHint,
  );
  expect(codeField().getAttribute("aria-describedby"), `${way}: field reads the error`).toBe(
    "login-code-hint",
  );
  expect(codeField().getAttribute("aria-invalid"), `${way}: field marked invalid`).toBeNull();
}

describe("a new code step opens clean after a short press", () => {
  it("AC-1: «Gửi mã mới» that succeeds clears the short line", async () => {
    const spy = api();
    await emailToCodeStep(spy);
    pressShort();
    fireEvent.click(button(LOGIN_COPY.resend));
    await waitFor(() => expect(codeCalls(spy)).toBe(2));
    await waitFor(() => expect(submitButton().disabled).toBe(false));
    expectCleanCodeStep("resend");
  });

  it("AC-2: «Dùng email khác», then a new code, clears the short line", async () => {
    const spy = api();
    await emailToCodeStep(spy);
    pressShort();
    fireEvent.click(button(LOGIN_COPY.otherEmail));
    expect(document.getElementById("login-email")).not.toBeNull();
    await sendFromEmailStep();
    expect(codeCalls(spy)).toBe(2);
    expectCleanCodeStep("back to email");
  });
});

describe("AC-4: the no-company screen's «Dùng email khác»", () => {
  it("after a short press, then a full code into «chưa thuộc sàn», a new code step opens clean", async () => {
    const spy = api(
      () => 200,
      () => new Response('{"error":"no-company"}', { status: 403 }),
    );
    await emailToCodeStep(spy);
    pressShort();
    fireEvent.change(codeField(), { target: { value: "123456" } });
    fireEvent.click(submitButton());
    await waitFor(() => expect(document.querySelector('[data-state="no-company"]')).not.toBeNull());
    fireEvent.click(button(LOGIN_COPY.otherEmail));
    await sendFromEmailStep();
    expectCleanCodeStep("no-company, then other email");
  });
});

describe("AC-3 control: the short-press rule still holds", () => {
  it("on the new code step a short press shows the line again and sends nothing", async () => {
    const spy = api();
    await emailToCodeStep(spy);
    pressShort();
    fireEvent.click(button(LOGIN_COPY.resend));
    await waitFor(() => expect(codeCalls(spy)).toBe(2));
    await waitFor(() => expect(submitButton().disabled).toBe(false));
    fireEvent.change(codeField(), { target: { value: "12" } });
    fireEvent.click(submitButton());
    expect(screen.getByRole("alert").textContent).toBe(LOGIN_COPY.codeShort(LENGTH));
    expect(spy.mock.calls.filter(([url]) => String(url).endsWith("/session"))).toHaveLength(0);
  });

  it.each([
    ["fails on the server", 500],
    ["is refused for too many tries", 429],
  ])("a resend that %s keeps the typed digits and the short line", async (_what, failure) => {
    let status = 200;
    const spy = api(() => status);
    await emailToCodeStep(spy);
    pressShort();
    status = failure;
    fireEvent.click(button(LOGIN_COPY.resend));
    await waitFor(() => expect(codeCalls(spy)).toBe(2));
    await waitFor(() => expect(submitButton().disabled).toBe(false));
    expect(codeField().value).toBe("123");
    expect(screen.getAllByRole("alert").map((a) => a.textContent)).toContain(
      LOGIN_COPY.codeShort(LENGTH),
    );
  });
});
