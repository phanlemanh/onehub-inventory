// Row 16 (gui-link) on the sample company, at the four widths. E7 «trang thai»: the five states of Sent in the words of
// the design doc's state table (docs/superpowers/specs/2026-12-08-gui-link-design.md §3), each with no serious axe
// violation in light and in dark. With GUI_LINK_CHUP set, the run also writes one picture per state at 360 and 1440 into
// that folder (the record's evidence); without it nothing lands in _acceptance/. The inventory and send panel states, and
// E2 «khong gui ra ngoai», join this file when the grid can tick rows (Phase B).
// decision:wcag-aa
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { label } from "../../src/modules/company-config";
import { SEND_COPY } from "../../src/modules/sharing/ui/send-copy";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady } from "./sua-trang";

const UNIT = label("Unit").toLocaleLowerCase("vi");
const CHUP = process.env["GUI_LINK_CHUP"];
const CHUP_AT = new Set(["360", "1440"]);

const region = (page: Page) => page.locator('[data-slot="data-region"]:visible');
const stateBlock = (page: Page, kind: string) =>
  region(page).locator(`[data-slot="region-state"][data-kind="${kind}"]`);

interface SentState {
  /** The row of the state table. */
  id: string;
  open(page: Page): Promise<void>;
  /** What the state shows, as the state table words it. */
  shown(page: Page): Locator[];
}

/** Opens a Sent address as the sample company's buyer agent (its stand-in role, ?role=, as on Inventory). */
async function openAt(page: Page, href: string): Promise<void> {
  await page.goto(`${href}${href.includes("?") ? "&" : "?"}role=BuyerAgent`);
  await pageReady(page);
  await expect(page.locator("h1")).toBeVisible();
}

const SENT_STATES: SentState[] = [
  {
    id: "ST-sent-loading",
    open: (page) => openAt(page, "/sent?state=loading"),
    shown: (page) => [region(page).locator('[data-slot="region-loading"]')],
  },
  {
    id: "ST-sent-empty",
    open: (page) => openAt(page, "/sent?state=empty"),
    shown: (page) => [
      stateBlock(page, "empty").getByText("Bạn chưa gửi link nào cho khách"),
      // The store's Button drawn as a link keeps the button role (Base UI, nativeButton={false}).
      stateBlock(page, "empty").getByRole("button", { name: SEND_COPY.title(UNIT) }),
    ],
  },
  {
    id: "ST-sent-error",
    open: (page) => openAt(page, "/sent?state=error"),
    shown: (page) => [stateBlock(page, "error")],
  },
  {
    id: "ST-sent-no-results",
    open: async (page) => {
      await openAt(page, "/sent");
      await regionReady(page);
      await region(page)
        .getByRole("textbox", { name: `Lọc cột ${label("RecipientName")}` })
        .fill("không có người nhận nào như thế");
    },
    shown: (page) => [stateBlock(page, "no-match").getByText(GRID_COPY.noMatch.title)],
  },
  {
    id: "ST-sent-denied",
    open: (page) => openAt(page, "/sent?state=forbidden"),
    shown: (page) => [stateBlock(page, "forbidden")],
  },
];

async function seriousViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => v.id);
}

test.describe("gui-link · states on the sample company", () => {
  test("trang thai", { tag: "@cho" }, async ({ page }, info) => {
    test.setTimeout(180_000);
    const size = info.project.name;
    const found: Record<string, string[]> = {};
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      for (const state of SENT_STATES) {
        await state.open(page);
        for (const part of state.shown(page)) await expect(part, state.id).toBeVisible();
        const ids = await seriousViolations(page);
        if (ids.length > 0) found[`${state.id} ${colorScheme}`] = ids;
        if (CHUP && CHUP_AT.has(size) && colorScheme === "light") {
          const name = `e7-sent-${state.id.replace("ST-sent-", "")}-${size}.png`;
          await chupAnh(page, { path: join(CHUP, name), fullPage: false });
        }
      }
    }
    expect(found).toEqual({});
  });
});
