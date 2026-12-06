// The bottom bar's rule as a list of names (record ap-quyet-dinh-thiet-ke-0312, AC-7, ledger row navigation-in-frame):
// shared by the browser spec and the unit test, so the red direction runs on the same function as the page check.
import { label } from "../../src/modules/company-config";

/** What breaks the bar's rule in a list of names, in words. */
export function barProblems(names: readonly string[], wanted: readonly string[]): string[] {
  const out: string[] = [];
  if (names.includes(label("ImportScreen"))) out.push(`bottom bar lists ${label("ImportScreen")}`);
  if (names.length > 5) out.push(`bottom bar has ${names.length} entries, at most 5`);
  if (JSON.stringify(names) !== JSON.stringify(wanted))
    out.push(`bottom bar reads ${JSON.stringify(names)}, not ${JSON.stringify(wanted)}`);
  return out;
}
