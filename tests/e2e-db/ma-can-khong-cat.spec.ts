// Row BH-6, AC-8 «không chữ bị cắt»: in a company whose unit codes are all short, the grid shows every code whole — the
// letters that tell one unit from the next are its last ones. The code's column is as wide as its longest code, and the
// link used to take 20 px of it for a button's side padding. `khong-cat` measures the letters against the room they
// have, on sets of codes of one length; its red twin gives the link that padding back and must see a code cut.
import { expect, test, type Page, type TestInfo } from "@playwright/test";

import { chupAnh, themKieu } from "../e2e/sua-trang";
import { OLD_PADDING, checkNotCut, codeCells } from "../e2e/ma-can-khong-cat-do";
import {
  closeOwner,
  openInventory,
  openListing,
  pendingUnit,
  rows,
  signedIn,
  type World,
} from "./them-can-san";

test.afterAll(closeOwner);

/** Codes as companies write them, each set of one length, and one set of three lengths. */
const SETS: Record<string, readonly string[]> = {
  "bảy chữ": ["SH02-07", "LK05-12", "Q9-0310", "M1-0801"],
  "sáu chữ": ["B2-07A", "M1-801", "A12-08"],
  "tám chữ": ["LK05-12A", "BT12-108", "M10-0812"],
  "mười chữ": ["S1.02-0905", "SH-MG02-08", "GEMA-12A08"],
  "mười bốn chữ": ["MAU-HM01-LK128", "HOANGMAI-BT108"],
  "trộn độ dài": ["S1.02-0905", "LK05-12", "B2-07"],
};
/** A set whose codes were cut on both a Mac and Linux with the padding on. */
const CUT_BEFORE = "sáu chữ";

/**
 * The set the pictures show. With BANG_HANG_NGUOI_GIU_ANH set, the grid's corner before and after, outside the records (the
 * suite is red when a run writes into one); rang/chay.sh anh copies them.
 */
const PICTURED = "bảy chữ";
const PICTURES =
  process.env["BANG_HANG_NGUOI_GIU_ANH"] && ".acceptance-runs/bang-hang-loc-nguoi-giu/anh";
const OLD_LOOK = `${OLD_PADDING} [data-slot="record-code"] { border-inline-width: 1px !important; }`;

async function picture(page: Page, width: string, when: "truoc" | "sau"): Promise<void> {
  if (!PICTURES) return;
  const grid = (await page.locator('[data-slot="data-region-body"]').boundingBox())!;
  await chupAnh(page, {
    path: `${PICTURES}/ma-can-${width}-${when}.png`,
    clip: { x: grid.x, y: grid.y, width: 560, height: Math.min(grid.height, 260) },
  });
}

/** A company with nothing but listings on waiting units of these codes. */
async function companyOf(info: TestInfo, codes: readonly string[], n: number): Promise<World> {
  const stamp = `ma-ngan-${info.project.name}-${n}-${Date.now().toString(36)}`;
  const name = `[Sàn ${stamp}]`;
  const email = `${stamp}@example.test`;
  const [company] = await rows<{ id: string }>(
    "insert into companies (name) values ($1) returning id",
    [name],
  );
  const [user] = await rows<{ id: string }>(
    "insert into identity.users (email, name) values ($1, '[Tên]') returning id",
    [email],
  );
  const companyId = company!.id;
  const userId = user!.id;
  await rows(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', $3)",
    [companyId, userId, ["ListAgent"]],
  );
  const world: World = {
    companyId,
    name,
    people: { ListAgent: { userId, email, name: "[Tên]" } },
    idOf: () => "",
    stamp,
  };
  for (const code of codes)
    await openListing(world, { pendingUnitId: await pendingUnit(world, code) }, 9_000_000_000);
  return world;
}

test("khong-cat: in a company of short codes every unit code shows whole", async ({
  browser,
}, info) => {
  test.skip(!["1024", "1440"].includes(info.project.name), "the table's two widths");
  test.setTimeout(300_000);
  const failures: string[] = [];
  let twin = 0;
  let n = 0;
  for (const [name, codes] of Object.entries(SETS)) {
    const world = await companyOf(info, codes, (n += 1));
    const { context, page } = await signedIn(browser, info, world, "ListAgent");
    await openInventory(page);
    await expect(page.locator('[data-slot="record-code"]')).toHaveCount(codes.length);
    const cells = await codeCells(page);
    expect(cells.map((c) => c.code).sort(), name).toEqual([...codes].sort());
    console.log(
      `${info.project.name} · ${name}: ${cells.map((c) => `${c.code} ${c.text.toFixed(1)}/${c.box.toFixed(1)}`).join(", ")}`,
    );
    try {
      checkNotCut(cells);
    } catch (error) {
      failures.push(`${name}: ${(error as Error).message}`);
    }
    if (name === PICTURED && PICTURES) {
      await picture(page, info.project.name, "sau");
      await themKieu(page, { content: OLD_LOOK });
      await picture(page, info.project.name, "truoc");
    }
    if (name === CUT_BEFORE) {
      await themKieu(page, { content: OLD_PADDING });
      const before = await codeCells(page);
      expect(() => checkNotCut(before)).toThrow(/unit code .* is cut/);
      twin += 1;
    }
    await context.close();
  }
  expect(twin, "red twin").toBe(1);
  expect(failures, failures.join("\n")).toEqual([]);
});
