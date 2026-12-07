// After a refused save of the new-unit draft (roadmap row 12, A-7, 07/12): the foot button is never turned off, so a
// press that cannot be sent puts the cursor on the first line whose sentence says why — the line the frame marks
// data-invalid (src/components/candidate/record-field.tsx). Only that line is tried: the cursor never skips to a later
// line, whose sentence is not the first thing the person has to read.

const FOCUSABLE =
  'input:not([disabled]), button:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Focuses the control of the first invalid record line under `root`; false when there is none to focus. */
export function focusFirstInvalid(root: ParentNode): boolean {
  const line = root.querySelector('[data-slot="record-field"][data-invalid]');
  const control = line
    ?.querySelector('[data-slot="record-field-control"]')
    ?.querySelector<HTMLElement>(FOCUSABLE);
  if (!control) return false;
  control.focus();
  return true;
}
