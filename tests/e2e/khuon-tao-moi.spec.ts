// VP10-4 khuon-tao-moi-va-luat-truong (_acceptance/khuon-tao-moi-va-luat-truong, evals.yaml): the add-unit button at the
// inventory head (E1), «Nạp tệp» beside the company layer as far as the sample company shows it (E2, the signed-in part
// is tests/e2e-db/khuon-tao-moi.spec.ts), the draft of a new unit record (E3), closing it (E4), the unit code's
// suggestions (E9) and the field rules T1–T7, T9 on the draft (E8; the edit state's are in sua-ca-ho-so.spec.ts).
// The draft is drawn on the development showcase /proto/ho-so-can, whose stand-ins fill the four draft slots of row 12;
// the real /inventory kept «Nạp tệp» at its head until row 12 filled the save slot (Hỏi-2); it now holds «Thêm căn» by the
// showcase's rule. Every check is a verdict
// on what the page measured; its break case runs the same verdict on a broken copy and pins the message.
//   KHUON_ANH=1 also writes the after pictures (sau/bang-hang-*, sau/dau-trang-thu-*, sau/ban-nhap-*) at the four widths, light and dark (-toi).
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import {
  copyOf,
  measureFrame,
  measureRead,
  measureSuggestions,
  partsOf,
  t1,
  t2,
  t3,
  t4,
  t5,
  t6,
  t7,
  t9,
  type Frame,
} from "./khuon-do";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, suaTrang, themKieu } from "./sua-trang";
import { pressAnswer } from "./dung-yen";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const SHOWCASE = "/proto/ho-so-can";
const PRODUCT = "/inventory";
const PHONE = new Set(["360", "414"]);
/** A sample listing that is open and the newest of its unit (unit 1101): the read record the draft is held against. */
const READ_ID = "4d415500-0001-4000-8000-000000000002";
const ADD = label("CreateListing");
const IMPORT = label("ImportScreen");

const panel = (page: Page) => page.locator('[data-slot="record-panel"]');
const draftPanel = (page: Page) =>
  page.locator('[data-slot="record-panel"][data-record-mode="draft"]');
const leave = (page: Page) => page.locator('[data-slot="record-leave"]');

/** Opens `path` as `role` and waits until the page is the browser's. */
async function open(page: Page, path: string, role: Role): Promise<void> {
  await page.goto(`${path}${path.includes("?") ? "&" : "?"}role=${role}`);
  await regionReady(page);
  await pageReady(page);
  // The dev server's own indicator sits at the bottom right, over the panel's foot; a production build has none.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

/** Opens the showcase's draft by its address, as the add button does. */
async function openDraft(page: Page, role: Role = "ListAgent"): Promise<void> {
  await open(page, `${SHOWCASE}?them=1`, role);
  await expect(draftPanel(page)).toBeVisible();
  await pageReady(page, { el: page.locator("#draft-unit-code") });
}

async function proof(page: Page, name: string, size: string): Promise<void> {
  if (process.env["KHUON_ANH"] !== "1") return;
  const dir = join(ROOT, "_acceptance/khuon-tao-moi-va-luat-truong/evidence/sau");
  mkdirSync(dir, { recursive: true });
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForTimeout(300);
  await chupAnh(page, { path: join(dir, `${name}-${size}.png`) });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForTimeout(300);
  await chupAnh(page, { path: join(dir, `${name}-${size}-toi.png`) });
  await page.emulateMedia({ colorScheme: "light" });
}

// ---- E1 · «Thêm căn» at the head ------------------------------------------------------------------------------------

type Box = { x: number; y: number; w: number; h: number };
interface Head {
  width: number;
  head: Box;
  title: Box;
  /** The 44 px touch box around the head's button on a phone (row VP13); null where there is none. */
  target: Box | null;
  buttons: { text: string; solid: boolean; box: Box }[];
}

const readHead = (page: Page): Promise<Head> =>
  page.locator('[data-slot="page-header"]').evaluate((h) => {
    const box = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    };
    return {
      width: window.innerWidth,
      head: box(h),
      title: box(h.querySelector("h1")!),
      target: (() => {
        const t = h.querySelector('[data-slot="touch-target"]');
        return t ? box(t) : null;
      })(),
      buttons: [...h.querySelectorAll('button, a[role="button"], a[data-slot="button"]')]
        .filter((b) => b.getClientRects().length > 0)
        .map((b) => ({
          text: (b.textContent ?? "").trim(),
          solid: /(^|\s)bg-primary(\s|$)/.test(b.className),
          box: box(b),
        })),
    };
  });

/**
 * What is wrong with the inventory head for `role`: «Thêm căn» by the showcase's rule, which the real page follows since
 * row 12 filled the save slot (Hỏi-2); «real» names an empty real head as such.
 */
function headProblems(h: Head, role: Role, where: "showcase" | "real"): string[] {
  const adds = role === "ListAgent" || role === "TeamLead";
  if (!adds) {
    const seen = h.buttons.find((b) => b.text === ADD);
    return seen ? [`${role} sees «${ADD}»`] : [];
  }
  if (h.buttons.length === 0)
    return [`${where === "real" ? "real" : "showcase"} page head is empty for ${role}`];
  if (h.buttons.length > 1) return [`page head holds ${h.buttons.length} buttons, wants 1`];
  const [b] = h.buttons;
  const out: string[] = [];
  const want = where === "showcase" ? ADD : IMPORT;
  if (b!.text !== want) out.push(`page head shows «${b!.text}», wants «${want}»`);
  if (where === "showcase") {
    if (!b!.solid) out.push(`«${ADD}» is not the solid button`);
    const gap = h.head.x + h.head.w - (b!.box.x + b!.box.w);
    if (Math.abs(gap) > 1) out.push(`«${ADD}» ${Math.round(gap)} px from the head's right edge`);
    // One row is as tall as its tallest part: the button, the title, or the button's 44 px touch box on a phone.
    if (h.width < 768 && h.head.h > Math.max(b!.box.h, h.title.h, h.target?.h ?? 0, 32) + 1)
      out.push(`page head takes ${Math.round(h.head.h)} px at ${h.width}, more than one row`);
  }
  return out;
}

test.describe("Thêm căn ở đầu màn", () => {
  for (const role of ["ListAgent", "TeamLead", "CompanyAdmin", "BuyerAgent"] as const) {
    test(`showcase, ${role}, light and dark`, async ({ page }) => {
      await open(page, SHOWCASE, role);
      for (const scheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme: scheme });
        const h = await readHead(page);
        expect(headProblems(h, role, "showcase"), scheme).toEqual([]);
        expect(
          h.buttons.map((b) => b.text),
          `«${IMPORT}» in the showcase's head`,
        ).not.toContain(IMPORT);
      }
    });

    test(`real page (Hỏi-2: save slot filled by row 12), ${role}`, async ({ page }) => {
      await open(page, PRODUCT, role);
      const h = await readHead(page);
      expect(headProblems(h, role, "showcase")).toEqual([]);
      expect(h.buttons.map((b) => b.text)).not.toContain(IMPORT);
    });
  }

  test("chiều đỏ: «Nạp tệp» put back in the showcase's head", async ({ page }) => {
    await open(page, SHOWCASE, "ListAgent");
    await suaTrang(
      page.locator('[data-slot="page-header-action"]'),
      (el: Element, word: string) => {
        const add = el.querySelector("a,button")!;
        const back = add.cloneNode(true) as HTMLElement;
        back.textContent = word;
        back.className = back.className.replace(/(^|\s)bg-primary(\s|$)/, " ");
        el.prepend(back);
      },
      IMPORT,
    );
    expect(headProblems(await readHead(page), "ListAgent", "showcase")).toEqual([
      "page head holds 2 buttons, wants 1",
    ]);
  });

  test("chiều đỏ: a CompanyAdmin head without PermittedAction", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    await open(page, SHOWCASE, "ListAgent");
    // The head as it would be drawn for any role without the permission check: the team lead's head.
    expect(headProblems(await readHead(page), "CompanyAdmin", "showcase")).toEqual([
      "CompanyAdmin sees «Thêm căn»",
    ]);
  });

  test("chiều đỏ: the real head with nothing while the save slot is empty", async ({ page }) => {
    await open(page, PRODUCT, "ListAgent");
    await suaTrang(page.locator('[data-slot="page-header-action"]'), (el: Element) => {
      el.replaceChildren();
    });
    expect(headProblems(await readHead(page), "ListAgent", "real")).toEqual([
      "real page head is empty for ListAgent",
    ]);
  });

  test("after pictures: the real inventory head", async ({ page }, info) => {
    test.skip(process.env["KHUON_ANH"] !== "1", "pictures on demand");
    await open(page, PRODUCT, "ListAgent");
    await proof(page, "bang-hang", info.project.name);
  });

  test("after pictures: the showcase head with «Thêm căn»", async ({ page }, info) => {
    test.skip(process.env["KHUON_ANH"] !== "1", "pictures on demand");
    await open(page, SHOWCASE, "ListAgent");
    await proof(page, "dau-trang-thu", info.project.name);
  });
});

// ---- E2 · «Nạp tệp» where the sample company shows it --------------------------------------------------------------

test.describe("Nạp tệp ở Tuỳ chỉnh", () => {
  test("no rail entry points at /nhap-tep; the empty inventory still invites an import", async ({
    page,
  }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
    await open(page, `${PRODUCT}?state=empty`, "ListAgent");
    const rail = await page
      .locator('[data-slot="sidebar"] a[href^="/nhap-tep"]')
      .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
    expect(rail, "rail entry to /nhap-tep").toEqual([]);
    const invite = page.locator('[data-slot="data-region"] a[href="/nhap-tep"]');
    await expect(invite).toHaveCount(1);
    await expect(invite).toHaveText(IMPORT);
  });
});

// ---- E3 · the draft -------------------------------------------------------------------------------------------------

/** The draft slots of the template's table «Nháp» (design/patterns/ho-so-can.md), in its order. */
function draftTemplate(): string[] {
  const md = readFileSync(join(ROOT, "design/patterns/ho-so-can.md"), "utf8");
  const section = md.split("## Nháp")[1]?.split("\n## ")[0] ?? "";
  return section
    .split("\n")
    .filter((line) => /^\|\s*Phần|^\|\s*Đáy/.test(line))
    .map((line) => line.split("|")[2]?.match(/`([a-z-]+)`/)?.[1] ?? "");
}

interface Draft {
  width: number;
  height: number;
  title: string;
  badge: string;
  headButtons: string[];
  slots: string[];
  /** Each titled part of the body and whether a draft slot gave it rows. */
  parts: { part: string; filled: boolean }[];
  solids: string[];
  panel: Box;
  bottomBar: boolean;
}

const readDraft = (page: Page): Promise<Draft> =>
  draftPanel(page).evaluate((p) => {
    const drawn = (e: Element) => e.getClientRects().length > 0;
    const r = p.getBoundingClientRect();
    const head = p.querySelector('[data-slot="record-panel-header"]')!;
    const bar = document.querySelector('[data-slot="app-shell-bottom-bar"]');
    const badge = (p.querySelector('[data-slot="record-draft-badge"]')?.textContent ?? "").trim();
    // The badge stands inside the heading, after the title.
    const heading = (head.querySelector("h1,h2,h3")?.textContent ?? "").trim();
    return {
      width: window.innerWidth,
      height: window.innerHeight,
      title: badge && heading.endsWith(badge) ? heading.slice(0, -badge.length).trim() : heading,
      badge,
      headButtons: [...head.querySelectorAll("button")]
        .filter(drawn)
        .map((b) => b.getAttribute("aria-label") ?? (b.textContent ?? "").trim()),
      slots: [...p.querySelectorAll("[data-slot]")]
        .filter(drawn)
        .map((e) => e.getAttribute("data-slot") ?? "")
        .filter((s) => /^(draft-(unit|offer|save)|record-reuse)$/.test(s)),
      parts: [
        ...p.querySelectorAll('[data-slot="listing-record"] [data-slot="record-section-header"]'),
      ]
        .filter(drawn)
        .map((h) => {
          const part = h.closest("section,[data-slot]:not([data-slot=record-section-header])")!;
          return {
            part: part.getAttribute("data-slot") ?? "",
            filled:
              part.querySelector('[data-slot^="draft-"], [data-slot="record-reuse"]') !== null &&
              (part.textContent ?? "").trim() !== (h.textContent ?? "").trim(),
          };
        }),
      solids: [...document.querySelectorAll("button, a[role=button]")]
        .filter((b) => drawn(b) && p.contains(b) && /(^|\s)bg-primary(\s|$)/.test(b.className))
        .map(
          (b) => b.closest("[data-slot]:not([data-slot=button])")?.getAttribute("data-slot") ?? "",
        ),
      panel: { x: r.x, y: r.y, w: r.width, h: r.height },
      bottomBar: bar !== null && bar.checkVisibility() && bar.getBoundingClientRect().height > 0,
    };
  });

/** What is wrong with the draft as drawn (design/patterns/ho-so-can.md, «Nháp»). */
function draftProblems(d: Draft, template: readonly string[]): string[] {
  const out: string[] = [];
  if (d.title !== label("NewListing")) out.push(`draft head reads «${d.title}»`);
  if (d.badge !== label("DraftBadge")) out.push(`draft badge reads «${d.badge}»`);
  for (const b of d.headButtons)
    if (b.startsWith("Ghim")) out.push("draft head shows Ghim");
    else if (b !== "Đóng") out.push(`draft head shows ${b}`);
  if (!d.headButtons.includes("Đóng")) out.push("draft head has no Đóng");
  if (d.slots.join() !== template.join())
    out.push(`draft slots in another order: ${d.slots.join(", ")}`);
  for (const p of d.parts) if (!p.filled) out.push(`empty part leaves its title: ${p.part}`);
  if (d.solids.length !== 1) out.push(`${d.solids.length} solid buttons in the draft, wants 1`);
  else if (d.solids[0] !== "draft-save" && d.solids[0] !== "record-footer")
    out.push(`the draft's solid button is not at its foot: ${d.solids[0]}`);
  if (d.width < 768) {
    if (Math.abs(d.panel.w - d.width) > 1 || Math.abs(d.panel.h - d.height) > 1)
      out.push(`draft does not cover the screen at ${d.width}`);
    if (d.bottomBar) out.push(`bottom bar shows under the draft at ${d.width}`);
  }
  return out;
}

test.describe("bản nháp", () => {
  test("head, slots in the template's order, no empty part, one primary at the foot, full screen on a phone", async ({
    page,
  }, info) => {
    await openDraft(page);
    const template = draftTemplate();
    expect(template).toEqual(["draft-unit", "draft-offer", "record-reuse", "draft-save"]);
    expect(draftProblems(await readDraft(page), template)).toEqual([]);
    await proof(page, "ban-nhap", info.project.name);
  });

  test("the add button opens it on the same page", async ({ page }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
    await open(page, SHOWCASE, "ListAgent");
    await page.locator('[data-slot="create-listing"]').click();
    await expect(draftPanel(page)).toBeVisible();
    expect(new URL(page.url()).searchParams.get("them")).toBe("1");
  });

  test("chiều đỏ: Ghim at the draft's head", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    await openDraft(page);
    await suaTrang(page.locator('[data-slot="record-panel-actions"]'), (el: Element) => {
      const close = el.querySelector("button")!;
      const pin = close.cloneNode(true) as HTMLElement;
      pin.setAttribute("aria-label", "Ghim thành cột");
      el.prepend(pin);
    });
    expect(draftProblems(await readDraft(page), draftTemplate())).toEqual([
      "draft head shows Ghim",
    ]);
  });

  test("chiều đỏ: an empty slot that keeps its part's title", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    await openDraft(page);
    await suaTrang(page.locator('[data-slot="record-reuse"]'), (el: Element) => {
      el.replaceChildren();
    });
    expect(draftProblems(await readDraft(page), draftTemplate())).toEqual([
      "empty part leaves its title: listings-of-unit",
    ]);
  });
});

// ---- E4 · closing the draft -----------------------------------------------------------------------------------------

/** What closing a draft did: it asked first when something was typed, and only then. */
function closeProblems(c: {
  by: string;
  typed: boolean;
  asked: boolean;
  closed: boolean;
}): string[] {
  if (c.typed && !c.asked && c.closed) return ["typed draft closed without asking"];
  if (!c.typed && c.asked) return [`untyped draft asked before closing by ${c.by}`];
  if (!c.typed && !c.closed) return [`untyped draft stayed open after ${c.by}`];
  return [];
}

test.describe("đóng bản nháp", () => {
  test.beforeEach(({ browserName }, info) => {
    void browserName;
    test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
  });

  test("nothing typed: Đóng and Esc close at once, focus back on «Thêm căn»", async ({ page }) => {
    await open(page, SHOWCASE, "ListAgent");
    const add = page.locator('[data-slot="create-listing"]');
    for (const by of ["Đóng", "Esc"] as const) {
      await add.click();
      await expect(draftPanel(page)).toBeVisible();
      if (by === "Đóng") await page.locator('[data-slot="record-panel-close"]').click();
      else await page.keyboard.press("Escape");
      const closed = await draftPanel(page).isHidden();
      const asked = await leave(page).isVisible();
      expect(closeProblems({ by, typed: false, asked, closed })).toEqual([]);
      await expect(draftPanel(page)).toBeHidden();
      await expect(add, `focus after ${by}`).toBeFocused();
    }
  });

  test("typed in the unit code: Đóng asks; «Ở lại» keeps the text and the focus, «Bỏ bản nháp» closes", async ({
    page,
  }) => {
    await openDraft(page);
    const code = page.locator("#draft-unit-code");
    await code.fill("S1.05");
    // The suggestion list closes first, as Esc would; the draft stays.
    await page.keyboard.press("Escape");
    await page.locator('[data-slot="record-panel-close"]').click();
    await expect(leave(page)).toBeVisible();
    expect(
      closeProblems({
        by: "Đóng",
        typed: true,
        asked: await leave(page).isVisible(),
        closed: await draftPanel(page).isHidden(),
      }),
    ).toEqual([]);
    await expect(leave(page)).toContainText(label("DiscardDraftQuestion"));
    await expect(page.locator('[data-slot="record-leave-drop"]')).toHaveText(label("DiscardDraft"));
    await expect(page.locator('[data-slot="record-leave-stay"]')).toHaveText("Ở lại");
    await page.locator('[data-slot="record-leave-stay"]').click();
    await expect(leave(page)).toBeHidden();
    await expect(code).toHaveValue("S1.05");
    await expect(code).toBeFocused();
    await page.locator('[data-slot="record-panel-close"]').click();
    await pressAnswer(page.locator('[data-slot="record-leave-drop"]'));
    await expect(draftPanel(page)).toBeHidden();
  });

  test("typed in the price: Esc asks too", async ({ page }) => {
    await openDraft(page);
    const price = page.locator("#draft-list-price");
    await price.fill("4,65 tỷ");
    await page.keyboard.press("Escape");
    await expect(leave(page)).toBeVisible();
    await page.locator('[data-slot="record-leave-stay"]').click();
    await expect(price).toHaveValue("4,65 tỷ");
    await expect(price).toBeFocused();
  });

  test("chiều đỏ: a typed draft that closed without asking", ({ browserName }) => {
    void browserName;
    expect(closeProblems({ by: "Đóng", typed: true, asked: false, closed: true })).toEqual([
      "typed draft closed without asking",
    ]);
  });
});

// ---- E9 · the unit code's suggestions --------------------------------------------------------------------------------

test.describe("ô mã căn có gợi ý", () => {
  test("typing S1.05-1260 floats the list outside the panel body, under its group heading", async ({
    page,
  }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
    await openDraft(page);
    const s = await measureSuggestions(
      page,
      page.locator("#draft-unit-code"),
      page.locator('[data-slot="record-field"][data-field="Listing.buildingName"]'),
      "S1.05-1260",
    );
    expect(t5(s, label("IsThisTheUnit"))).toEqual([]);
    await expect(page.locator('[data-slot="autocomplete-item"]').first()).toHaveText("S1.05-1260");
  });
});

// ---- E8 · the field rules on the draft ------------------------------------------------------------------------------

/** The read record of unit 1101 on the showcase, then its draft, on the same width. */
async function readThenDraft(
  page: Page,
): Promise<{ read: Awaited<ReturnType<typeof measureRead>>; draft: Frame }> {
  await open(page, `${SHOWCASE}?record=${READ_ID}`, "ListAgent");
  await expect(panel(page).locator('[data-slot="listing-record"]')).toBeVisible();
  const read = await measureRead(page);
  await openDraft(page);
  return { read, draft: await measureFrame(page) };
}

test.describe("field rules on the draft", () => {
  test("T1 · nhãn trái thẳng cột", async ({ page }) => {
    const { read, draft } = await readThenDraft(page);
    expect(t1(draft, read)).toEqual([]);
  });

  test("T2 · ô rộng bằng cột giá trị", async ({ page }) => {
    const { read, draft } = await readThenDraft(page);
    expect(t2(draft, read)).toEqual([]);
  });

  test("T3 · ô cao bằng nhau", async ({ page }) => {
    await openDraft(page);
    expect(t3(await measureFrame(page))).toEqual([]);
  });

  test("T4 · trường chỉ đọc là chữ", async ({ page }) => {
    await openDraft(page);
    expect(t4(await measureFrame(page), label("Building"))).toEqual([]);
  });

  test("T5 · gợi ý là lớp nổi bám ô", async ({ page }) => {
    await openDraft(page);
    const s = await measureSuggestions(
      page,
      page.locator("#draft-unit-code"),
      page.locator('[data-slot="record-field"][data-field="Listing.buildingName"]'),
      "S1.05",
    );
    expect(t5(s, label("IsThisTheUnit"))).toEqual([]);
  });

  test("T5 · gợi ý là lớp nổi bám ô · chiều đỏ", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    await openDraft(page);
    const s = await measureSuggestions(
      page,
      page.locator("#draft-unit-code"),
      page.locator('[data-slot="record-field"][data-field="Listing.buildingName"]'),
      "S1.05",
    );
    const broken = copyOf(s);
    broken.inBody = true;
    expect(t5(broken, label("IsThisTheUnit"))).toEqual([
      "T5: suggestion list inside the panel body",
    ]);
  });

  test("T6 · thứ tự như hồ sơ đọc", async ({ page }) => {
    const { read, draft } = await readThenDraft(page);
    expect(
      t6({ parts: await partsOf(page), fields: draft.lines.map((l) => l.field) }, read),
    ).toEqual([]);
  });

  test("T7 · không bắt buộc không sao", async ({ page }) => {
    await openDraft(page);
    expect(t7(await measureFrame(page))).toEqual([]);
  });

  test("T9 · 360 giữ nhãn trái", async ({ page }, info) => {
    test.skip(!PHONE.has(info.project.name), "the phone rule; T1 measures from 768 px");
    await openDraft(page);
    expect(t9(await measureFrame(page))).toEqual([]);
  });
});
