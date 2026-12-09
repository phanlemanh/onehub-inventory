// VP10-4 khuon-tao-moi-va-luat-truong: what the field rules T1–T10 (design/behaviors.md, «Trường») read on a drawn
// record — the draft on /proto/ho-so-can?them=1 and the edit state on /inventory — and the verdict of each rule. The
// browser specs (khuon-tao-moi.spec.ts, sua-ca-ho-so.spec.ts) measure the page once with `measureFrame`, give the
// measurement to the rule's verdict, and run the same verdict on a copy broken in one way: each break yields exactly the
// rule's pinned message (evals.yaml, E8). A verdict returns its problems, none when the rule holds.
import type { Locator, Page } from "@playwright/test";

import { dungYen } from "./dung-yen";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** One label–value line of the record (RecordField), as drawn. */
export interface Line {
  field: string;
  label: string;
  labelBox: Box;
  /** The value column: the kit's FieldContent. */
  content: Box;
  /** The visible inputs of the line: text inputs, choice triggers, the suggestion input. */
  inputs: Box[];
  readOnly: boolean;
  /** The line's value text when it is read text. */
  text: string;
  /** Its «Không bắt buộc» line (T7). */
  optional: boolean;
  /** Its error line (T8). */
  error: Box | null;
}

export interface Frame {
  /** The viewport's width. */
  width: number;
  lines: Line[];
}

/** The record's rows in the read state, in order: their field and the left edge of label and value. */
export interface ReadRows {
  fields: string[];
  labelX: number;
  valueX: number;
  /** The record's parts in order (data-slot of each part that shows). */
  parts: string[];
}

/** The rows of the record body in the panel, with their boxes, once the panel stands still (its entry slides 8 px). */
export async function measureFrame(page: Page): Promise<Frame> {
  await dungYen(page);
  const lines = await page
    .locator(
      '[data-slot="record-panel"] [data-slot="record-panel-body"] [data-slot="record-field"]',
    )
    .evaluateAll((els) => {
      const box = (e: Element | null) => {
        if (!e) return null;
        const r = e.getBoundingClientRect();
        return { x: r.x, y: r.y, w: r.width, h: r.height };
      };
      const shown = (e: Element) =>
        e.getClientRects().length > 0 && (e as HTMLElement).checkVisibility() !== false;
      return els.filter(shown).map((el) => {
        const inputs = [
          ...el.querySelectorAll(
            'input:not([type="hidden"]), [data-slot="select-trigger"], textarea',
          ),
        ]
          .filter((e) => shown(e) && e.getBoundingClientRect().height > 8)
          .map((e) => box(e)!);
        const text = el.querySelector('[data-slot="record-field-text"]');
        const error = el.querySelector('[data-slot="record-field-error"]');
        return {
          field: el.getAttribute("data-field") ?? "",
          label: (el.querySelector('[data-slot="record-field-label"]')?.textContent ?? "").trim(),
          labelBox: box(el.querySelector('[data-slot="record-field-label"]'))!,
          content: box(el.querySelector('[data-slot="field-content"]'))!,
          inputs,
          readOnly: el.hasAttribute("data-read-only"),
          text: (text?.textContent ?? "").trim(),
          optional: el.querySelector('[data-slot="record-field-optional"]') !== null,
          error: error && shown(error) ? box(error) : null,
        };
      });
    });
  return { width: page.viewportSize()!.width, lines };
}

/** The read record's rows (`[data-field]` with a label and a value) and parts, in order, once the panel stands still. */
export async function measureRead(page: Page): Promise<ReadRows> {
  await dungYen(page);
  return page
    .locator('[data-slot="record-panel"] [data-slot="listing-record"]')
    .evaluate((root) => {
      const shown = (e: Element) => e.getClientRects().length > 0;
      const rows = [...root.querySelectorAll("[data-field]")].filter(
        (e) => shown(e) && e.querySelector("dt") && e.querySelector("dd"),
      );
      const first = rows[0];
      return {
        fields: rows.map((e) => e.getAttribute("data-field") ?? ""),
        labelX: first ? first.querySelector("dt")!.getBoundingClientRect().x : NaN,
        valueX: first ? first.querySelector("dd")!.getBoundingClientRect().x : NaN,
        parts: [...root.children]
          .filter(shown)
          .map(
            (e) =>
              e.getAttribute("data-slot") ??
              e.querySelector("[data-slot]")?.getAttribute("data-slot") ??
              "",
          )
          .filter((s) => /^(listing-(unit|offer)|listings-of-unit)$/.test(s)),
      };
    });
}

/** The parts of a draft or edit body in order, among the three that hold rows. */
export async function partsOf(page: Page): Promise<string[]> {
  return page.locator('[data-slot="record-panel"] [data-slot="listing-record"]').evaluate((root) =>
    [...root.querySelectorAll("[data-slot]")]
      .filter((e) => e.getClientRects().length > 0)
      .map((e) => e.getAttribute("data-slot") ?? "")
      .filter((s) => /^(listing-(unit|offer)|listings-of-unit)$/.test(s)),
  );
}

const withInputs = (f: Frame) => f.lines.filter((l) => l.inputs.length > 0);
const bottom = (b: Box) => b.y + b.h;
const unique = (out: string[]) => [...new Set(out)];

/** T1: the label stands left of its input, in a column of 96 px below 768 px and 112 px from 768 px, the read record's. */
export function t1(f: Frame, read?: ReadRows): string[] {
  const want = f.width < 768 ? 96 : 112;
  const out: string[] = [];
  if (withInputs(f).length === 0) out.push(`T1: no input at ${f.width}`);
  for (const l of withInputs(f)) {
    if (bottom(l.labelBox) <= l.inputs[0]!.y + 1)
      out.push(`T1: label above the input at ${f.width}`);
    if (Math.abs(l.labelBox.w - want) > 1)
      out.push(`T1: label column ${Math.round(l.labelBox.w)} px at ${f.width}, wants ${want}`);
  }
  if (read)
    for (const l of f.lines)
      if (Math.abs(l.labelBox.x - read.labelX) > 1)
        out.push(`T1: label column off the read record's at ${f.width}`);
  return unique(out);
}

/** T2: every input is as wide as the value column; the value column starts where the read record's does. */
export function t2(f: Frame, read?: ReadRows): string[] {
  const out: string[] = [];
  if (withInputs(f).length === 0) out.push(`T2: no input at ${f.width}`);
  // The value column's right edge is the one most inputs end at: an input that ends past it (a choice trigger that
  // grows with its longest item) is wider than the column, though its own field content grows with it.
  const rights = withInputs(f)
    .flatMap((l) => l.inputs.map((i) => i.x + i.w))
    .sort((a, b) => a - b);
  const columnRight = rights[Math.floor(rights.length / 2)] ?? 0;
  for (const l of withInputs(f))
    for (const i of l.inputs) {
      if (i.w < l.content.w - 1) out.push("T2: input narrower than the value column");
      if (i.x + i.w > columnRight + 1) out.push("T2: input wider than the value column");
      if (Math.abs(i.x - l.content.x) > 1) out.push("T2: input off the value column's left edge");
    }
  if (read)
    for (const l of f.lines)
      if (Math.abs(l.content.x - read.valueX) > 1)
        out.push(`T2: value column off the read record's at ${f.width}`);
  return unique(out);
}

/** T3: every input of the frame has one height: 44 px below 768 px, 36 px from 768 px. */
export function t3(f: Frame): string[] {
  const heights = withInputs(f).flatMap((l) => l.inputs.map((i) => i.h));
  if (heights.length === 0) return [`T3: no input at ${f.width}`];
  if (Math.max(...heights) - Math.min(...heights) > 1) return ["T3: inputs of unequal height"];
  const want = f.width < 768 ? 44 : 36;
  return Math.abs(heights[0]! - want) > 1
    ? [`T3: inputs ${Math.round(heights[0]!)} px high at ${f.width}, wants ${want}`]
    : [];
}

/**
 * T4: a field the person cannot change reads as text, with no input. Positive control: the frame has the Toà line as a
 * read-only line with a value text.
 */
export function t4(f: Frame, building: string): string[] {
  const out: string[] = [];
  const ro = f.lines.filter((l) => l.readOnly);
  if (!ro.some((l) => l.label === building)) out.push(`T4: no read-only ${building} line`);
  for (const l of ro) {
    if (l.inputs.length > 0) out.push(`T4: ${l.label} is an input`);
    else if (l.text === "") out.push(`T4: ${l.label} reads empty`);
  }
  return unique(out);
}

/** What T5 reads with a suggestion list open. */
export interface Suggestions {
  inBody: boolean;
  list: Box | null;
  input: Box;
  /** The line under the suggestion input, before and after the list opened. */
  belowBefore: Box;
  belowAfter: Box;
  groupLabels: string[];
}

/** Opens the suggestions of `input` by typing `text`, and reads where the list floats. */
export async function measureSuggestions(
  page: Page,
  input: Locator,
  below: Locator,
  text: string,
): Promise<Suggestions> {
  const at = async (l: Locator) => {
    const b = (await l.boundingBox())!;
    return { x: b.x, y: b.y, w: b.width, h: b.height };
  };
  // Before: once the panel stands still, so «before» is where the line rests, not a frame of the panel's entry.
  await dungYen(page);
  const belowBefore = await at(below);
  await input.fill(text);
  const popup = page.locator('[data-slot="autocomplete-popup"]');
  await popup.waitFor();
  await page.waitForTimeout(250);
  const inBody = await popup.evaluate((e) => e.closest('[data-slot="record-panel-body"]') !== null);
  return {
    inBody,
    list: await at(popup),
    input: await at(input),
    belowBefore,
    belowAfter: await at(below),
    groupLabels: await page
      .locator('[data-slot="autocomplete-group-label"]')
      .evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim())),
  };
}

/** T5: the list is a floating layer outside the panel body, right under its input, that pushes no row down. */
export function t5(s: Suggestions, heading: string): string[] {
  const out: string[] = [];
  if (s.inBody) out.push("T5: suggestion list inside the panel body");
  if (!s.list) return [...out, "T5: no suggestion list"];
  const gap = s.list.y - bottom(s.input);
  if (gap < -1 || gap > 12) out.push("T5: suggestion list not anchored under the input");
  if (Math.abs(s.list.x - s.input.x) > 1)
    out.push("T5: suggestion list not anchored under the input");
  if (Math.abs(s.belowAfter.y - s.belowBefore.y) > 1)
    out.push("T5: suggestion list pushes the rows below");
  if (!s.groupLabels.includes(heading)) out.push(`T5: no group heading «${heading}»`);
  return unique(out);
}

/** T6: the frame's rows keep the read record's order: its parts, and the fields both show, in the same order. */
export function t6(
  shown: { parts: string[]; fields: string[] },
  read: { parts: string[]; fields: string[] },
): string[] {
  const parts = shown.parts.filter((p) => read.parts.includes(p));
  const readParts = read.parts.filter((p) => shown.parts.includes(p));
  const fields = shown.fields.filter((f) => read.fields.includes(f));
  const readFields = read.fields.filter((f) => shown.fields.includes(f));
  if (parts.length === 0 || fields.length === 0) return ["T6: nothing shared with the read record"];
  return parts.join() === readParts.join() && fields.join() === readFields.join()
    ? []
    : ["T6: row order differs from the read record"];
}

/** T7: no star on any label; an optional input says «Không bắt buộc» in a line under it. */
export function t7(f: Frame): string[] {
  const out: string[] = [];
  if (f.lines.some((l) => l.label.includes("*"))) out.push("T7: required star shown");
  if (!withInputs(f).some((l) => l.optional)) out.push("T7: no «Không bắt buộc» line");
  return out;
}

/** T8: an error stands right under its input, on the value column's left edge. */
export function t8(f: Frame): string[] {
  const wrong = f.lines.filter((l) => l.error && l.inputs.length > 0);
  if (wrong.length === 0) return ["T8: no error shown"];
  for (const l of wrong) {
    const input = l.inputs[0]!;
    const gap = l.error!.y - bottom(input);
    if (gap < -1 || gap > 12 || Math.abs(l.error!.x - l.content.x) > 1)
      return ["T8: error not under its input"];
  }
  return [];
}

/** T9: below 768 px the label stays left of its input, in the 96 px column. */
export function t9(f: Frame): string[] {
  if (f.width >= 768) return [`T9: measured at ${f.width}, a phone width is needed`];
  const out: string[] = [];
  if (withInputs(f).length === 0) out.push(`T9: no input at ${f.width}`);
  for (const l of withInputs(f)) {
    if (bottom(l.labelBox) <= l.inputs[0]!.y + 1)
      out.push(`T9: label above the input at ${f.width}`);
    if (Math.abs(l.labelBox.w - 96) > 1)
      out.push(`T9: label column ${Math.round(l.labelBox.w)} px at ${f.width}, wants 96`);
  }
  return unique(out);
}

/** T10: numbers read in vi-VN, decimal comma, in read text and in inputs alike; `want` is one of them. */
export function t10(texts: readonly string[], want: string): string[] {
  const out: string[] = [];
  for (const t of texts) {
    const dot = /\d+\.\d+/.exec(t);
    if (dot) out.push(`T10: ${dot[0]} is not vi-VN`);
  }
  if (out.length === 0 && !texts.some((t) => t.includes(want)))
    out.push(`T10: «${want}» not shown`);
  return unique(out);
}

// ---- E6 · one «Lưu» -------------------------------------------------------------------------------------------------

/** One «Lưu» (or one «Hoàn tác») is one request to the save door, a `record` change. */
export function oneRequestProblems(
  changes: readonly { field?: string }[],
  what = "save",
): string[] {
  if (changes.length !== 1) return [`${what} sent ${changes.length} requests, wants 1`];
  return changes[0]!.field === "record"
    ? []
    : [`${what} sent a ${changes[0]!.field} change, wants record`];
}

/** A part the server refused says so right under that part's input, on its left edge (T8 for a server answer). */
export function refusedUnderProblems(error: Box | null, input: Box): string[] {
  if (!error) return ["attribute error not shown"];
  const gap = error.y - (input.y + input.h);
  return gap < -1 || gap > 12 || Math.abs(error.x - input.x) > 1
    ? ["attribute error not under its input"]
    : [];
}

/** A save that did not go through says why on one line right above the foot's buttons. */
export function footLineProblems(line: Box | null, buttons: Box): string[] {
  if (!line) return ["save failure not shown"];
  const gap = buttons.y - (line.y + line.h);
  return gap < 0 || gap > 16 ? ["save failure not right above the foot's buttons"] : [];
}

/** Leaving the edit state: with a change it asks first, without one it leaves at once. */
export function leaveProblems(l: {
  by: string;
  changed: boolean;
  asked: boolean;
  left: boolean;
}): string[] {
  if (l.changed && !l.asked && l.left) return [`left with changes by «${l.by}» without asking`];
  if (!l.changed && l.asked) return [`asked with no change by «${l.by}»`];
  if (!l.changed && !l.left) return [`stayed with no change after «${l.by}»`];
  return [];
}

/** A Box from Playwright's bounding box. */
export const boxOf = (
  b: { x: number; y: number; width: number; height: number } | null,
): Box | null => (b ? { x: b.x, y: b.y, w: b.width, h: b.height } : null);

/** A deep copy of a measurement, to break one thing on. */
export const copyOf = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
