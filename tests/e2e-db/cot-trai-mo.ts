// Row BH-1 folds each project and complex of the second column, and keeps one project and one complex open at a time.
// These helpers reach a place the way a person does, by the arrows, for the older browser cases that read the column.
import { type Locator } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";

const ARROW = '[data-slot="place-fold"]';

/** The names (aria-labels) of the arrows that show folded now. */
async function foldedArrows(column: Locator): Promise<string[]> {
  return column
    .locator(`${ARROW}[aria-expanded="false"]:visible`)
    .evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? ""));
}

/**
 * Opens every project, and inside each every complex, one at a time, calling `visit` after each press. `visit`
 * returning true stops the walk there. The walk starts from a column with nothing open.
 */
export async function walkPlaces(column: Locator, visit: () => Promise<boolean>): Promise<void> {
  for (let press = 0; press < 20; press++) {
    const open = column.locator(`${ARROW}[aria-expanded="true"]:visible`);
    if ((await open.count()) === 0) break;
    await open.last().click();
  }
  if (await visit()) return;
  const projects = await foldedArrows(column);
  if (projects.length === 0) throw new Error("the second column shows no folded project to open");
  for (const project of projects) {
    await column.getByRole("button", { name: project, exact: true }).click();
    if (await visit()) return;
    const complexes = (await foldedArrows(column)).filter((name) => !projects.includes(name));
    for (const complex of complexes) {
      await column.getByRole("button", { name: complex, exact: true }).click();
      if (await visit()) return;
    }
  }
}

/** The place's link in the column once the arrows above it are open; throws when no walk shows it. */
export async function reachPlace(column: Locator, name: string): Promise<Locator> {
  const link = column.getByRole("link", { name, exact: true });
  let found = false;
  await walkPlaces(column, async () => (found = (await link.count()) > 0));
  if (!found) throw new Error(`no arrow of the second column opens a place named ${name}`);
  return link;
}

/** The place's link inside one named project, once that project and the complex holding the place are open. */
export async function reachPlaceIn(
  column: Locator,
  project: string,
  name: string,
): Promise<Locator> {
  const link = column.getByRole("link", { name, exact: true });
  const projectArrow = column.getByRole("button", {
    name: FRAME_COPY.secondColumn.openPlace(project),
    exact: true,
  });
  if ((await projectArrow.count()) > 0) await projectArrow.click();
  if ((await link.count()) > 0) return link;
  const before = await foldedArrows(column);
  for (const complex of before) {
    const arrow = column.getByRole("button", { name: complex, exact: true });
    // Only the complexes of the opened project: another project's arrow would close it.
    if (!(await arrow.evaluate((el) => !!el.closest('[data-sidebar="menu-sub"]')))) continue;
    await arrow.click();
    if ((await link.count()) > 0) return link;
  }
  throw new Error(`opening ${project} and its complexes shows no place named ${name}`);
}
