// Row DT-11 (danh-muc-du-an-vnre, AC-4): the words that tell two catalog projects of one name apart, for every way two
// projects differ, and whether a page shows them whole. Used by danh-muc-du-an-vnre.spec.ts.
import { expect, type Locator, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { LAYER_COPY, layerPartHref } from "../../src/modules/company-config/ui/copy";
import { IMPORT_COPY } from "../../src/modules/imports/ui/copy";

import { pageReady } from "../e2e/sua-trang";
import { xlsxOf } from "../fixtures/nhap-excel/xlsx-sinh";
import type { FakeProject } from "../fixtures/vnre/server";

const WARD = "[MAU] Phường Bến";
const BUILDER = "[MAU] Công ty Cổ phần Đầu tư và Phát triển Đô thị Ba";

/** The two axes, written ahead: how long the name is, and what tells the two projects of it apart. */
export const NAME_LENGTHS = { short: "[MAU] Bến", long: "[MAU] Khu Đô Thị Sinh Thái Ven Biển Bến" };
export type NameLength = keyof typeof NAME_LENGTHS;
type Differ = "ward" | "builder" | "buildings" | "code";
const LAST_WORD: Record<Differ, string> = {
  ward: "Lá",
  builder: "Hoa",
  buildings: "Sao",
  code: "Gạo",
};

export interface Twins {
  name: string;
  /** The two projects of the name: the catalog's key, and the words the list of linked projects tells it by. */
  two: { key: string; tell: string; project: FakeProject }[];
}

const told = (
  differ: Differ,
  id: number,
  nth: 0 | 1,
): Omit<FakeProject, "projectId" | "subdivisionName"> & { tell: string } => {
  const ordinal = ["Một", "Hai"][nth]!;
  switch (differ) {
    case "ward": {
      const city = `[MAU] Phường Ven Sông Phía Đông Mở Rộng ${ordinal}`;
      return { city, tell: city };
    }
    case "builder": {
      const builderName = `[MAU] Công ty Cổ phần Đầu tư và Phát triển Đô thị ${ordinal}`;
      return { city: WARD, builderName, tell: builderName };
    }
    case "buildings":
      return {
        city: WARD,
        builderName: BUILDER,
        buildingCount: 3 + nth,
        tell: `${3 + nth} toà`,
      };
    case "code":
      return { city: WARD, builderName: BUILDER, buildingCount: 5, tell: `mã VNRE ${id}` };
  }
};

/** Four pairs of one name for each length of the name. */
export const TWINS: Record<NameLength, Twins[]> = (() => {
  let id = 9600;
  const pairs = (length: NameLength): Twins[] =>
    (Object.keys(LAST_WORD) as Differ[]).map((differ) => {
      const name = `${NAME_LENGTHS[length]} ${LAST_WORD[differ]}`;
      const two = ([0, 1] as const).map((nth) => {
        id += 1;
        const { tell, ...fields } = told(differ, id, nth);
        return {
          key: `vnre-${id}`,
          tell,
          project: { projectId: id, subdivisionName: name, ...fields },
        };
      });
      return { name, two };
    });
  return { short: pairs("short"), long: pairs("long") };
})();

/**
 * The words inside `root` a person cannot read, each with why: wider than their own box, outside a box around them that
 * hides what leaves it, outside the window, or under something else (a pinned column). Empty when all of them show.
 */
async function unreadable(root: Locator): Promise<string[]> {
  return root.evaluate((top) => {
    top.scrollIntoView({ block: "center", inline: "nearest" });
    const bad: string[] = [];
    const walk = document.createTreeWalker(top, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      const [text, el] = [node.textContent!.trim(), node.parentElement!];
      if (!text || el.closest(".sr-only, [aria-hidden=true]")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = [...range.getClientRects()].filter((r) => r.width > 0);
      if (lines.length === 0) continue;
      const say = (why: string) => bad.push(`«${text}» ${why}`);
      const own = getComputedStyle(el);
      if (own.overflowX !== "visible" && el.scrollWidth > el.clientWidth && el.clientWidth > 0)
        say(`needs ${el.scrollWidth} px, shows ${el.clientWidth} px`);
      for (let a: Element | null = el; a && a !== document.body; a = a.parentElement) {
        const [style, box] = [getComputedStyle(a), a.getBoundingClientRect()];
        const wide = style.overflowX !== "visible";
        const high = style.overflowY === "hidden" || style.overflowY === "clip";
        if (
          lines.some(
            (r) =>
              (wide && (r.left < box.left - 1 || r.right > box.right + 1)) ||
              (high && (r.top < box.top - 1 || r.bottom > box.bottom + 1)),
          )
        ) {
          say(`leaves <${a.tagName.toLowerCase()} data-slot=${a.getAttribute("data-slot")}>`);
          break;
        }
      }
      if (lines.some((r) => r.left < 0 || r.right > window.innerWidth)) say("leaves the window");
      for (const r of lines) {
        const at = document.elementFromPoint(r.right - 2, r.top + r.height / 2);
        if (at && !el.contains(at) && !at.contains(el)) {
          say(
            `is under <${at.tagName.toLowerCase()} data-col-id=${at.getAttribute("data-col-id")}>`,
          );
          break;
        }
      }
    }
    return bad;
  });
}

/**
 * Every word inside `root` shows. A press that lays the page out again (full screen, a dialog, a saved link) needs a few
 * frames, so it is read until it holds over two reads a frame apart, and it is red when it has not after five seconds.
 */
export async function allRead(root: Locator, cut: string): Promise<void> {
  await expect(async () => {
    expect(await unreadable(root), cut).toEqual([]);
    await root.evaluate(() => new Promise((next) => requestAnimationFrame(() => next(null))));
    expect(await unreadable(root), cut).toEqual([]);
  }).toPass({ timeout: 5_000 });
}

/**
 * The heading of a dialog leaves the corner to the × button: neither the box of the title nor that of the sentence under it
 * meets the box of the button. Boxes, not words: where a line breaks depends on the fonts of the machine, a box does not.
 */
export async function clearOfClose(dialog: Locator): Promise<void> {
  const met = await dialog.evaluate((el) => {
    const close = el.querySelector('span > [data-slot="dialog-close"]')?.getBoundingClientRect();
    const parts = [
      ...el.querySelectorAll('[data-slot="dialog-title"], [data-slot="dialog-description"]'),
    ];
    if (!close?.width || parts.length < 2) return ["the dialog has no × button or no heading"];
    return parts.flatMap((part) => {
      const box = part.getBoundingClientRect();
      const apart =
        box.right <= close.left ||
        close.right <= box.left ||
        box.bottom <= close.top ||
        close.bottom <= box.top;
      const slot = part.getAttribute("data-slot");
      return apart ? [] : [`${slot} ends at ${box.right} px, the × starts at ${close.left} px`];
    });
  });
  expect(met, "the heading of the dialog runs under its × button").toEqual([]);
}

/** The two rows of one name, as a person sees them: they read apart, and nothing of either is hidden. */
export async function readApart(both: Locator, name: string): Promise<void> {
  await expect(both, `the two projects named ${name}`).toHaveCount(2);
  const said = await both.allInnerTexts();
  expect(new Set(said).size, `two rows read the same: ${said.join(" | ")}`).toBe(2);
  for (const nth of [0, 1])
    await allRead(both.nth(nth), "the words that tell two projects apart are cut");
}

/** Opens a file of one unit that names no project, and hands back the project field of the import screen. */
export async function importProject(page: Page, code: string): Promise<Locator> {
  await page.goto("/nhap-tep");
  await pageReady(page);
  const table = [
    [label("Unit"), label("ListPrice")],
    [code, "5,2 tỷ"],
  ];
  await page.getByLabel(IMPORT_COPY.drop).setInputFiles({
    name: "bang.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: Buffer.from(xlsxOf([{ name: "Trang tính1", rows: table }])),
  });
  const field = page
    .locator('[data-slot="tep-noi-ve-dau"] [data-line="project"]')
    .getByRole("combobox");
  await expect(field).toBeVisible({ timeout: 30_000 });
  return field;
}

/** «Gán dự án» in Settings, opened on one waiting unit. */
export async function openAssign(page: Page, code: string): Promise<Locator> {
  await page.goto(layerPartHref("pending-units"));
  await expect(page.locator('[data-part="pending-units"][data-state="ready"]')).toBeVisible();
  await page
    .locator('[data-slot="data-region"]')
    .first()
    .getByRole("checkbox", {
      name: LAYER_COPY.pickLabel(code, label("Unit").toLocaleLowerCase("vi")),
      exact: true,
    })
    .click();
  await page
    .locator('[data-slot="assign-strip"]')
    .getByRole("button", { name: LAYER_COPY.assign, exact: true })
    .click();
  return page.locator('[data-slot="assign-dialog"]');
}
