// @vitest-environment jsdom
// VP10-4 khuon-tao-moi-va-luat-truong, AC-8 (E8), decision:field-rules: RecordField holds the field rules T1–T4, T7,
// T8, T9 of design/behaviors.md «Trường» in one place. jsdom draws no layout, so the check reads what decides the
// layout: the line's direction at a width (its base and `md:` classes), the label column's width classes, whether the
// value column fills the line, where the error stands, and whether a star or an input is there. Each rule is measured
// on RecordField (green) and on a copy that breaks it (red, one pinned message). The measures in pixels at four widths
// are the browser cases «T<n> · …» of the round's browser checks.
import { cleanup, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { Field, FieldContent, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { LABELS } from "@/generated/labels";

import { RecordField } from "./record-field";

afterEach(() => cleanup());

const PRICE = LABELS.ListPrice.pref;
const BUILDING = LABELS.Building.pref;
const OPTIONAL = LABELS.OptionalField.pref;
const COLUMN = "w-24 md:w-28";

/** The flex direction of an element at a viewport width, from its base and `md:` (768 px) classes. */
function directionAt(el: Element, width: number): "row" | "column" {
  const pick = (prefix: string): "row" | "column" | null => {
    let out: "row" | "column" | null = null;
    for (const c of el.classList) {
      if (c === `${prefix}flex-col`) out = "column";
      if (c === `${prefix}flex-row`) out = "row";
    }
    return out;
  };
  return (width >= 768 ? pick("md:") : null) ?? pick("") ?? "row";
}

/** What is wrong with one rendered record line, by rule; empty when it keeps T1, T2, T4, T7, T8 and T9. */
function fieldProblems(line: Element): string[] {
  const out: string[] = [];
  const [labelEl, value] = [...line.children];
  if (!labelEl || !value) return ["the line has no label and value column"];
  if (directionAt(line, 1440) !== "row") out.push("T1: label above the input at 1440");
  if (!labelEl.classList.contains("w-24") || !labelEl.classList.contains("md:w-28"))
    out.push("T1: label column is not 96 px under 768 and 112 px from 768");
  if (directionAt(line, 360) !== "row") out.push("T9: label above the input at 360");
  const input = value.querySelector("input");
  if (input) {
    if (!value.classList.contains("flex-1") || !input.classList.contains("w-full"))
      out.push("T2: input narrower than the value column");
    const error = line.querySelector('[role="alert"]');
    if (error) {
      const holder = [...value.children].find((c) => c === input || c.contains(input));
      if (error.parentElement !== value || holder?.nextElementSibling !== error)
        out.push("T8: error not under its input");
    }
  }
  if (line.getAttribute("data-read-only") !== null && input)
    out.push(`T4: ${BUILDING} is an input`);
  if (/\*/.test(labelEl.textContent ?? "")) out.push("T7: required star shown");
  return out;
}

const lineOf = (container: HTMLElement): Element => {
  const line = container.querySelector('[data-slot="record-field"]');
  if (!line) throw new Error("no record field drawn");
  return line;
};

/** A copy of a record line made by hand from the kit's parts, to break one rule at a time. */
function Copy({ value, readOnly }: { value: ReactNode; readOnly?: boolean }) {
  return (
    <Field
      orientation="horizontal"
      data-slot="record-field"
      data-read-only={readOnly ? "" : undefined}
    >
      <label htmlFor="p" className={COLUMN}>
        {PRICE}
      </label>
      {value}
    </Field>
  );
}

describe("RecordField · one line for read, draft and edit", () => {
  it("keeps the rules in edit and draft with an error, and in read", () => {
    for (const mode of ["edit", "draft"] as const) {
      const { container } = render(
        <RecordField label={PRICE} mode={mode} htmlFor="p" error="x">
          <Input id="p" />
        </RecordField>,
      );
      const line = lineOf(container);
      expect(fieldProblems(line), mode).toEqual([]);
      expect(line.getAttribute("data-mode")).toBe(mode);
      expect(line.querySelector('[data-slot="record-field-error"]')?.textContent).toBe("x");
      expect(container.querySelector("label")?.getAttribute("for")).toBe("p");
      cleanup();
    }
    const { container } = render(
      <RecordField label={PRICE} mode="read">
        4,65
      </RecordField>,
    );
    expect(fieldProblems(lineOf(container))).toEqual([]);
    expect(container.querySelector("input")).toBeNull();
  });

  it("T1: the check fails on a copy that stacks the label above the input", () => {
    const { container } = render(
      <Field orientation="vertical" data-slot="record-field">
        <label htmlFor="p" className={COLUMN}>
          {PRICE}
        </label>
        <FieldContent>
          <Input id="p" />
        </FieldContent>
      </Field>,
    );
    // A copy that stacks at every width breaks T9 at 360 as well.
    expect(fieldProblems(lineOf(container))).toEqual([
      "T1: label above the input at 1440",
      "T9: label above the input at 360",
    ]);
  });

  it("T2: the check fails on a copy whose value column does not fill the line", () => {
    const { container } = render(
      <Copy
        value={
          <div className="w-40">
            <Input id="p" />
          </div>
        }
      />,
    );
    expect(fieldProblems(lineOf(container))).toEqual(["T2: input narrower than the value column"]);
  });

  it("T3: an input line raises every kind of input to one height, 44 px under 768 and 36 px from 768", () => {
    const { container } = render(
      <RecordField label={PRICE} mode="edit" htmlFor="p">
        <Input id="p" />
      </RecordField>,
    );
    const holder = container.querySelector('[data-slot="record-field-control"]');
    for (const slot of ["input", "select-trigger", "autocomplete-input"]) {
      expect(holder?.classList.contains(`[&_[data-slot=${slot}]]:min-h-11`), slot).toBe(true);
      expect(holder?.classList.contains(`md:[&_[data-slot=${slot}]]:min-h-9`), slot).toBe(true);
    }
  });

  it("T4: a read-only field in edit reads as text, and the check fails when it is an input", () => {
    const text = render(
      <RecordField label={BUILDING} mode="edit" readOnly>
        S1
      </RecordField>,
    );
    const line = lineOf(text.container);
    expect(fieldProblems(line)).toEqual([]);
    expect(line.querySelector("input")).toBeNull();
    expect(line.querySelector('[data-slot="record-field-text"]')?.textContent).toBe("S1");
    cleanup();
    const broken = render(
      <Copy
        readOnly
        value={
          <FieldContent>
            <Input defaultValue="S1" />
          </FieldContent>
        }
      />,
    );
    expect(fieldProblems(lineOf(broken.container))).toEqual([`T4: ${BUILDING} is an input`]);
  });

  it("T7: an optional field says so in a description line, and the check fails on a star", () => {
    const { container } = render(
      <RecordField label={PRICE} mode="draft" htmlFor="p" optional>
        <Input id="p" />
      </RecordField>,
    );
    expect(fieldProblems(lineOf(container))).toEqual([]);
    expect(container.querySelector('[data-slot="record-field-optional"]')?.textContent).toBe(
      OPTIONAL,
    );
    cleanup();
    const starred = render(
      <RecordField label={`${PRICE} *`} mode="draft" htmlFor="p">
        <Input id="p" />
      </RecordField>,
    );
    expect(fieldProblems(lineOf(starred.container))).toEqual(["T7: required star shown"]);
  });

  it("T8: the check fails on a copy that puts the error above its input", () => {
    const { container } = render(
      <Copy
        value={
          <FieldContent>
            <FieldError>x</FieldError>
            <Input id="p" />
          </FieldContent>
        }
      />,
    );
    expect(fieldProblems(lineOf(container))).toEqual(["T8: error not under its input"]);
  });

  it("T9: the check fails on a copy that stacks below 768 only", () => {
    const { container } = render(
      <div data-slot="record-field" className="flex flex-col md:flex-row">
        <label htmlFor="p" className={COLUMN}>
          {PRICE}
        </label>
        <FieldContent>
          <Input id="p" />
        </FieldContent>
      </div>,
    );
    expect(fieldProblems(lineOf(container))).toEqual(["T9: label above the input at 360"]);
  });
});
