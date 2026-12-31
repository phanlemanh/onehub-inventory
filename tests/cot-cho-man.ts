// The block «N cột chưa vào sàn» of the column step, pressed as a person presses it (row nap-tep-cot-la-cho-bam-giu). The
// screen tests written before that row measure what comes after the columns are in, so they answer the block first.
import { act, fireEvent } from "@testing-library/react";

/** The columns that wait, one line each. */
export const heldRows = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-slot="cot-cho"]'),
];
export const heldRow = (name: string): HTMLElement | undefined =>
  heldRows().find((r) => r.firstElementChild?.textContent === name);

const block = () => document.querySelector<HTMLElement>('[data-slot="cot-chua-vao"]');
const click = (button: Element) => act(async () => void fireEvent.click(button));

/** «Giữ cả N cột», or «Bỏ cả N cột»: the one press for every column not asked by itself. */
export async function pressTogether(what: "giu-ca" | "bo-ca"): Promise<void> {
  const button = block()?.querySelector(`[data-nut="${what}"]`);
  if (!button) throw new Error(`no button ${what} on the step`);
  await click(button);
}

/** «Giữ» on every waiting column: the ones asked by themselves first, then the others together. */
export async function keepEveryColumn(): Promise<void> {
  if (!block()) throw new Error("no column waits on the step");
  for (;;) {
    const alone = block()?.querySelector('[data-nhom="nguoi"] button');
    if (!alone) break;
    await click(alone);
  }
  if (block()?.querySelector('[data-nut="giu-ca"]')) await pressTogether("giu-ca");
}

/** On a wizard just opened: the column step, and «Giữ» on what waits there, when something does. */
export async function keepOnTheWay(): Promise<void> {
  await click(document.querySelectorAll('[role="tab"]')[1]!);
  if (block()) await keepEveryColumn();
}
