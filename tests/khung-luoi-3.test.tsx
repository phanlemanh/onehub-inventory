// @vitest-environment jsdom
// Row VP10-3 (record _acceptance/khung-luoi-va-ngan-chi-tiet-3): the guards that need no browser.
// «busy words» — rule (e) (owner, 27/11): a save button reads exactly «Đang lưu…» while it writes, so no string in src/
// is the old busy words. String literals only (read by the TypeScript parser), so a comment quoting the old words is
// not a finding.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, posix, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { cleanup, render } from "@testing-library/react";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { GridRow } from "@/components/candidate/data-region";
import { PhoneList } from "@/components/candidate/phone-list";
import { sampleUnits, subdivisionNameOf } from "@/modules/catalog";
import { label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { SAMPLE_COMPANY, buildSampleListings } from "@/modules/listings";
import type { SavedView } from "@/modules/listings/saved-view";
import { ListingCard, inventoryRows, listingView } from "@/modules/listings/ui";
import { SaveViewButtons } from "@/modules/listings/ui/save-view-buttons";
import { savedViewCopy } from "@/modules/listings/ui/saved-view-copy";

import { readScrollEdge } from "@/components/candidate/scroll-edge";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Busy words no save button may read any more: without the ellipsis, three dots, or the cell's old «Đang đổi». */
const OLD_BUSY_WORDS: readonly string[] = ["Đang lưu", "Đang lưu...", "Đang đổi"];

/** Vendor folders installed by the CLI, never edited (rules/ui.md). */
const VENDOR = ["src/components/ui/", "src/components/reui/"];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

/** Every string literal of a source that is exactly one of the old busy words. */
export function oldBusyWords(source: string, file: string): string[] {
  const found: string[] = [];
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const visit = (node: ts.Node) => {
    if (
      (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
      OLD_BUSY_WORDS.includes(node.text)
    ) {
      found.push(node.text);
    }
    if (ts.isJsxText(node) && OLD_BUSY_WORDS.includes(node.text.trim()))
      found.push(node.text.trim());
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind));
  return found;
}

describe("busy words", () => {
  it("finds the old words in a literal and not in a comment or the new words (same fixture, both ways)", () => {
    const fixture = (busy: string) =>
      `// was «Đang lưu»\nexport const COPY = { busy: "${busy}" };\n`;
    expect(oldBusyWords(fixture("Đang lưu"), "copy.ts")).toEqual(["Đang lưu"]);
    expect(oldBusyWords(fixture("Đang lưu..."), "copy.ts")).toEqual(["Đang lưu..."]);
    expect(oldBusyWords(fixture("Đang đổi"), "copy.ts")).toEqual(["Đang đổi"]);
    expect(oldBusyWords(fixture("Đang lưu…"), "copy.ts")).toEqual([]);
    expect(oldBusyWords("export const B = () => <b>Đang lưu</b>;", "b.tsx")).toEqual(["Đang lưu"]);
  });

  it("no source under src/ holds an old busy word", () => {
    const files = sourceFiles(join(ROOT, "src"))
      .map((path) => relative(ROOT, path).split(sep).join(posix.sep))
      .filter((path) => !VENDOR.some((vendor) => path.startsWith(vendor)));
    expect(files.length).toBeGreaterThan(100);
    const findings = files.flatMap((path) =>
      oldBusyWords(readFileSync(join(ROOT, path), "utf8"), path).map(
        (word) => `${path}: «${word}»`,
      ),
    );
    expect(findings).toEqual([]);
  });
});

// «behaviors rows» — AC-9: the ledger says what row VP10-3 built, in the owner's words of 2026-11-27, and the button
// keeper of row VP12 gains no exception line for the inventory screen.

/** The owner's words of 2026-11-27 the D1, D2, D4 line must quote. */
const OWNER_WORDS = ["một lớp khung thay vì hai", "rãnh riêng 12px", "vừa 320"] as const;
/** Items of «Mười luật nút» this row built. */
const BUILT_ITEMS = [5, 8, 9] as const;
/** The keeper's exceptions of the inventory screen on main f1a80b3e: none may be added. */
const MAIN_EXCEPTIONS = ["Khác danh mục: *", "Lấy lại danh mục", "Lần *"] as const;

/** What `design/behaviors.md` still lacks, one sentence each; empty when the ledger is right. */
export function behaviorsFindings(text: string): string[] {
  const findings: string[] = [];
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line.includes("**Mười luật nút**"));
  if (start < 0) return ["behaviors.md has no «Mười luật nút»"];
  for (const n of BUILT_ITEMS) {
    const item = lines.slice(start).find((line) => line.trimStart().startsWith(`${n}. `)) ?? "";
    if (!item.includes("đã dựng ở lát 3")) findings.push(`item ${n} is not «đã dựng ở lát 3»`);
    if (item.replaceAll("đã dựng ở lát 3", "").includes("dựng ở lát 3"))
      findings.push(`item ${n} still says plain «dựng ở lát 3»`);
  }
  const paragraphs = text.split(/\n(?=- )/);
  const dLine = paragraphs.find(
    (p) => ["D1", "D2", "D4", "2026-11-27"].every((w) => p.includes(w)) && p.includes("vừa 320"),
  );
  if (!dLine) findings.push("behaviors.md has no line for D1, D2, D4 of 2026-11-27");
  for (const words of OWNER_WORDS) {
    if (!dLine?.includes(words)) findings.push(`behaviors.md lacks the owner words «${words}»`);
  }
  return findings;
}

/** The `nut` of every exception line of a screen file of the button keeper. */
export function keeperExceptions(yamlText: string): string[] {
  const block = yamlText.split(/^nut_ngoai_le:\s*$/m)[1]?.split(/^\S/m)[0] ?? "";
  return [...block.matchAll(/^ {2}- nut: "?(.*?)"?\s*$/gm)].map((match) => match[1] ?? "");
}

describe("behaviors rows", () => {
  const ledger = readFileSync(join(ROOT, "design/behaviors.md"), "utf8");

  it("design/behaviors.md records what row VP10-3 built", () => {
    expect(behaviorsFindings(ledger)).toEqual([]);
  });

  it("turns red on a copy of the ledger without the owner's words (same fixture)", () => {
    expect(behaviorsFindings(ledger.replace("rãnh riêng 12px", "rãnh riêng"))).toContain(
      "behaviors.md lacks the owner words «rãnh riêng 12px»",
    );
    expect(
      behaviorsFindings(ledger.replace("đã dựng ở lát 3, hàng VP10-3)", "dựng ở lát 3)")),
    ).not.toEqual([]);
  });

  it("the inventory screen keeps main's three exception lines of the button keeper", () => {
    const screen = readFileSync(join(ROOT, "design/screens/inventory.yaml"), "utf8");
    expect(keeperExceptions(screen)).toEqual([...MAIN_EXCEPTIONS]);
    expect(
      keeperExceptions(
        `${screen}\n`.replace(/^nut_ngoai_le:\s*$/m, 'nut_ngoai_le:\n  - nut: "Toàn màn hình"'),
      ),
    ).toHaveLength(4);
  });
});

// «scroll edge» — D2 (owner, BH session 27/11): the right edge fades while columns remain to its right, never at the end
// of the scroll, and the fade sits left of the columns pinned at the end. Pure reads of a viewport, both ways.
describe("scroll edge", () => {
  const wide = { clientWidth: 600, scrollWidth: 1800 };
  const insets = { right: 132, bottom: 12 };

  it("fades while columns remain to the right, and not at the end of the scroll (same viewport)", () => {
    expect(readScrollEdge({ ...wide, scrollLeft: 0 }, insets)).toEqual({
      overflow: true,
      fade: true,
      ...insets,
    });
    expect(readScrollEdge({ ...wide, scrollLeft: 1200 }, insets)).toEqual({
      overflow: true,
      fade: false,
      right: 0,
      bottom: 0,
    });
  });

  it("neither track room nor fade when the rows fit", () => {
    expect(readScrollEdge({ clientWidth: 900, scrollWidth: 900, scrollLeft: 0 }, insets)).toEqual({
      overflow: false,
      fade: false,
      right: 0,
      bottom: 0,
    });
  });
});

// «save view row» — Hỏi-9 (owner 27/11): on a phone, a changed view's two save buttons leave the toolbar for the row
// under it, with their words; an unchanged view keeps the one «add» button in the toolbar. Same list, both ways.
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {}, push: () => {} }) }));

describe("save view row", () => {
  afterEach(cleanup);
  const copy = savedViewCopy({
    view: label("SavedView"),
    add: label("AddSavedView"),
    save: label("SaveView"),
    saveChanges: label("SaveViewChanges"),
    saveAsNew: label("SaveAsNewView"),
    rename: label("RenameView"),
    remove: label("RemoveView"),
    unit: label("Unit"),
    inventory: label("Inventory"),
  });
  const openView = {
    id: "v1",
    screen: "inventory",
    name: "[Tên]",
    view: {},
  } as unknown as SavedView;
  const list = (changed: boolean) => (
    <SessionRoles roles={["ListAgent"]}>
      <PhoneList
        list={{ label: () => "", card: () => null }}
        data={[]}
        columns={[]}
        column={() => undefined}
        options={new Map()}
        strip={null}
        filterCount={0}
        count="0 dòng"
        more={
          <SaveViewButtons
            current={null}
            open={openView}
            changed={changed}
            taken={[]}
            copy={copy}
          />
        }
        noMatch={null}
      />
    </SessionRoles>
  );

  it("a changed view: both buttons with their words in the row, none in the toolbar", () => {
    render(list(true));
    const row = document.querySelector('[data-slot="save-view-row"]');
    expect(row?.closest('[data-slot="phone-toolbar-row"]')).not.toBeNull();
    expect(row?.textContent).toContain(label("SaveViewChanges"));
    expect(row?.textContent).toContain(label("SaveAsNewView"));
    const toolbar = document.querySelector('[data-slot="phone-toolbar"]')!;
    expect(toolbar.querySelector('[data-slot="save-view-changes"]')).toBeNull();
    expect(toolbar.querySelector('[data-slot="save-view-as-new"]')).toBeNull();
  });

  it("an unchanged view: no row, and «add» stays in the toolbar", () => {
    render(list(false));
    expect(document.querySelector('[data-slot="save-view-row"]')).toBeNull();
    const toolbar = document.querySelector('[data-slot="phone-toolbar"]')!;
    expect(toolbar.querySelector('[data-slot="save-view"]')).not.toBeNull();
  });
});

/**
 * AC-4, the case «căn có ảnh» (supervisor's way (a), 2026-12-13): no unit of the inventory page carries a photo, so the
 * browser measure of E4 cannot reach this branch. It is held here on the card itself: a row card given a photo shows it
 * as its image, and never the muted building tile D4 took away.
 */
function photoCardProblems(card: Element | null, photo: string): string[] {
  if (!card) return ["no row card"];
  const out: string[] = [];
  const images = [...card.querySelectorAll("img")];
  if (images.length !== 1) out.push(`card with a photo shows ${images.length} images, wanted 1`);
  else if (!images[0]!.getAttribute("src")?.includes(photo))
    out.push(`card image is «${images[0]!.getAttribute("src")}», wanted the unit's photo`);
  if (card.querySelector('[data-slot="building-tile"]'))
    out.push("card still shows the building tile");
  return out;
}

describe("phone card with a photo", () => {
  afterEach(cleanup);
  const units = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));
  const sample = buildSampleListings({ companyId: SAMPLE_COMPANY.id, units });
  const row = (
    inventoryRows({
      listings: sample.listings,
      listingUnits: sample.listingUnits,
      units,
    }) as GridRow[]
  )[0]!;
  const HEADERS = {
    "Listing.unitNumber": "Mã",
    "Listing.buildingName": "Toà",
    "Listing.subdivisionName": "Dự án",
    "Listing.standardStatus": "Trạng thái",
    "Listing.listPrice": "Giá",
    "Unit.livingArea": "Diện tích",
    "Unit.bedroomsTotal": "Phòng ngủ",
    "Listing.lastConfirmedAt": "Xác nhận",
  } as const;
  const PHOTO = "/mau/can-co-anh.jpg";
  const card = (photo?: string) =>
    render(
      <ListingCard layout="row" view={listingView(row, HEADERS)} priceLabel="Giá" photo={photo} />,
    ).container.querySelector('[data-slot="listing-card"][data-layout="row"]');

  it("a unit with a photo keeps it as the card's image, with no building tile", () => {
    expect(photoCardProblems(card(PHOTO), PHOTO)).toEqual([]);
  });

  it("turns red on a card that drops the photo or brings the tile back (same measure)", () => {
    expect(photoCardProblems(card(), PHOTO)).toContain(
      "card with a photo shows 0 images, wanted 1",
    );
    cleanup();
    const withTile = card(PHOTO)!;
    const tile = document.createElement("span");
    tile.dataset.slot = "building-tile";
    withTile.prepend(tile);
    expect(photoCardProblems(withTile, PHOTO)).toContain("card still shows the building tile");
  });
});
