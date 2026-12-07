// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { focusFirstInvalid } from "./draft-focus";

/** One record line as the frame draws it (record-field.tsx): its field, its control and, when invalid, its error. */
const line = (field: string, control: string, invalid: boolean): string =>
  `<div data-slot="record-field" data-field="${field}"${invalid ? ' data-invalid="true"' : ""}>` +
  `<div data-slot="record-field-control">${control}</div>` +
  (invalid ? `<div data-slot="record-field-error">x</div>` : "") +
  `</div>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("focusFirstInvalid — a refused save puts the cursor on the sentence that says why (A-7)", () => {
  it("focuses the control of the first invalid line, in reading order", () => {
    document.body.innerHTML =
      `<div data-slot="record-panel" data-record-mode="draft">` +
      line("Listing.unitNumber", `<input id="code" />`, false) +
      line("Listing.listAgent", `<button id="keeper" type="button">x</button>`, true) +
      line("Listing.listPrice", `<input id="price" />`, true) +
      `</div>`;

    expect(focusFirstInvalid(document)).toBe(true);

    expect(document.activeElement?.id).toBe("keeper");
  });

  it("does nothing when no line is invalid", () => {
    document.body.innerHTML = line("Listing.unitNumber", `<input id="code" />`, false);

    expect(focusFirstInvalid(document)).toBe(false);

    expect(document.activeElement).toBe(document.body);
  });

  it("skips a control that cannot take the cursor and stops at the line", () => {
    document.body.innerHTML =
      line("Listing.unitNumber", `<input id="code" disabled />`, true) +
      line("Listing.listPrice", `<input id="price" />`, true);

    expect(focusFirstInvalid(document)).toBe(false);

    expect(document.activeElement).toBe(document.body);
  });
});
