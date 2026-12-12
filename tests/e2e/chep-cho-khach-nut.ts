// Row 16a E11 (AC-9): the pure measure of the phone buttons of the «Gửi cho khách» panel, apart from the browser spec
// so a unit test can hold the measure itself (round 3 t11, G-1112-104).
import { COPY_COPY } from "../../src/modules/sharing/ui/copy-text";

/**
 * On a phone every «Gửi», «Chép» and «Chép tất cả» fits a finger. Round 3 t11: a list that found no button proves
 * nothing, so at least one unit box must be found and every one must have given a button of its own to measure.
 */
export function phoneButtonProblems(
  buttons: readonly { name: string; height: number }[],
  boxes: number,
): string[] {
  const perUnit = buttons.filter((b) => b.name !== COPY_COPY.copyAll).length;
  // A phone screen with units ticked draws at least one box: none found means the locator measured nothing.
  if (boxes === 0) return ["no unit box found to measure"];
  return [
    ...(perUnit < boxes ? [`phone buttons measured for ${perUnit} of ${boxes} unit boxes`] : []),
    ...buttons
      .filter((b) => b.height < 44)
      .map((b) => `phone button under 44 px: ${b.name} ${Math.round(b.height)}`),
  ];
}
