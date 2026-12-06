// @vitest-environment jsdom
// decision:paste-login-code (WCAG 3.3.8): a sign-in code can be pasted into the code field, spaces and dashes from the
// mail included, and the field keeps only the digits. The field also tells the browser it takes a one-time code on a
// number pad, so the code the phone reads from the mail can be filled in.
// The same behaviour is proved in a real browser by tests/e2e-db/login.spec.ts («mot-san-vao-thang»), which a hash
// pins (tests/dang-nhap-giu-loi.test.ts), so the decision is named here, in a test of its own.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LoginForm } from "@/app/login/login-form";
import { label } from "@/modules/company-config";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const LENGTH = 6;
const codeField = () => document.getElementById("login-code") as HTMLInputElement | null;

/** Opens the sign-in screen and asks for a code; the API answers 200, so the code step opens. */
async function codeStep(): Promise<HTMLInputElement> {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("{}", { status: 200 })),
  );
  render(
    <LoginForm
      next="/"
      codeLength={LENGTH}
      labels={{ signIn: label("SignIn"), signOut: label("SignOut"), code: "Mã" }}
      initialCompanies={null}
    />,
  );
  fireEvent.change(document.getElementById("login-email")!, {
    target: { value: "ten@example.test" },
  });
  fireEvent.click(document.querySelector('button[type="submit"]') as HTMLButtonElement);
  await vi.waitFor(() => expect(codeField(), "dan-ma: the code step did not open").not.toBeNull());
  return codeField()!;
}

/** Pastes `text` the way a browser does: a paste event carrying the clipboard's text. */
function paste(field: HTMLInputElement, text: string) {
  fireEvent.paste(field, {
    clipboardData: { getData: (kind: string) => (kind === "text" ? text : "") },
  });
}

describe("dan-ma-dang-nhap", () => {
  for (const pasted of ["123 456", "123-456"]) {
    it(`a pasted «${pasted}» reads 123456`, async () => {
      const field = await codeStep();
      paste(field, pasted);
      expect(field.value, `dan-ma: «${pasted}» pasted into the code field`).toBe("123456");
    });
  }

  it("the code field takes a one-time code on a number pad", async () => {
    const field = await codeStep();
    expect(field.getAttribute("autocomplete"), "dan-ma: autocomplete").toBe("one-time-code");
    expect(field.getAttribute("inputmode"), "dan-ma: inputmode").toBe("numeric");
  });
});
