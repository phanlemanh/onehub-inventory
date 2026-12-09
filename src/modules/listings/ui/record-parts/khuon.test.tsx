// @vitest-environment jsdom
// The unit record template (VP10 slice 2, _acceptance/khung-luoi-va-ngan-chi-tiet-2): the order list matches the table
// of design/patterns/ho-so-can.md (E1, E2), each row fills one slot file of its own and the frame imports slot files only
// through the order list (E4), and a slot's button is always drawn as an outline button (E7). Each check is a function
// run on the real files; its break case runs the same function on a broken copy and pins the message.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ActionPermissionProvider } from "@/components/candidate/action-permission";
import { buttonVariants } from "@/components/ui/button";

import { RecordSlotAction } from "../record-slot-action";

import { RECORD_DRAFT_PARTS, RECORD_DRAFT_SAVE, RECORD_PARTS } from "./order";
import type { RecordAction, RecordPartProps } from "./types";

afterEach(cleanup);

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../../../..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

// ---- E1, E2 · the order list is the template's table ---------------------------------------------------------------

/** The first `data-slot` of each row of the table «Thứ tự phần», top to bottom. */
function templateOrder(markdown: string): string[] {
  const section = markdown.split("## Thứ tự phần")[1]?.split("\n## ")[0] ?? "";
  return section
    .split("\n")
    .filter((line) => /^\|\s*\d+\s*\|/.test(line))
    .map((line) => line.split("|")[3]?.match(/`([a-z-]+)`/)?.[1] ?? "");
}

/** Says where the code's order leaves the template's, or nothing when they agree. */
function orderDiffers(template: readonly string[], code: readonly string[]): string | null {
  if (template.length !== 10) return `order table: ${template.length} parts, the template has ten`;
  for (const slot of template) if (!code.includes(slot)) return `order table: missing part ${slot}`;
  for (let i = 0; i < template.length; i++) {
    if (template[i] !== code[i]) return `part order differs: ${code[i]} before ${template[i]}`;
  }
  return null;
}

describe("E1, E2 · the order of the unit record", () => {
  const template = templateOrder(read("design/patterns/ho-so-can.md"));
  const code = RECORD_PARTS.map((part) => part.slot);

  it("the order list is the template's table, part by part", () => {
    expect(orderDiffers(template, code)).toBeNull();
  });

  it("break: two parts swapped in the code are named", () => {
    const swapped = [...code];
    const unit = swapped.indexOf("listing-unit");
    const net = swapped.indexOf("record-net");
    [swapped[unit], swapped[net]] = [swapped[net]!, swapped[unit]!];
    expect(orderDiffers(template, swapped)).toBe(
      "part order differs: listing-unit before record-net",
    );
  });

  it("break: a part missing from the table is named", () => {
    expect(orderDiffers(template.slice(0, 9), code)).toBe(
      "order table: 9 parts, the template has ten",
    );
    expect(
      orderDiffers(
        template.map((s) => (s === "listing-history" ? "x" : s)),
        code,
      ),
    ).toBe("order table: missing part x");
  });

  it("the template's slot rules keep the one-primary rule and the phone rule", () => {
    const md = read("design/patterns/ho-so-can.md");
    expect(md).toContain("mỗi khung nhìn một nút chính, ngăn là khung nhìn riêng");
    expect(md).toContain("luật đếm số nút");
  });
});

// ---- E4 · one slot file per row, the frame reads slots only through the order list --------------------------------

const SLOT_DIR = "src/modules/listings/ui/record-parts";
const FRAME_FILES = [
  "src/modules/listings/ui/listing-record-full.tsx",
  "src/modules/listings/ui/listing-record.tsx",
  "src/modules/listings/ui/record-slot-action.tsx",
  "src/modules/listings/ui/listing-record-draft.tsx",
];
/** Every slot the template names a row for, with the file that row fills. */
const SLOT_FILES: Record<string, { file: string; row: string }> = {
  "record-photos": { file: "photos.tsx", row: "15" },
  "record-net": { file: "net.tsx", row: "19b" },
  "record-ready": { file: "ready.tsx", row: "15" },
  "record-confirm": { file: "confirm.tsx", row: "3c" },
  "record-photo-manager": { file: "photo-manager.tsx", row: "15" },
  "record-owner": { file: "owner.tsx", row: "13" },
  "listing-history": { file: "history.tsx", row: "3c" },
  "record-more": { file: "more.tsx", row: "12" },
  "record-quick-edit": { file: "quick-edit.tsx", row: "3d" },
};

/** Says which slot files are shared or do not name their row, or nothing when each row has a file of its own. */
function slotFilesWrong(
  slots: Record<string, { file: string; row: string }>,
  text: (file: string) => string,
): string | null {
  const seen = new Map<string, string>();
  for (const [slot, { file, row }] of Object.entries(slots)) {
    const other = seen.get(file);
    if (other) return `two slots share ${SLOT_DIR.split("/").pop()}/${file}: ${other}, ${slot}`;
    seen.set(file, slot);
    if (!text(file).includes(`Filled by row ${row} `))
      return `${file} does not say row ${row} fills it`;
  }
  return null;
}

/** Says which frame file imports a slot file directly, or nothing when the frame goes through order.ts. */
function frameReachesPast(sources: Record<string, string>): string | null {
  for (const [file, source] of Object.entries(sources)) {
    for (const match of source.matchAll(/from "\.\/record-parts\/([a-z-]+)"/g)) {
      const target = match[1]!;
      if (target !== "order" && target !== "types" && target !== "stand-ins")
        return `frame imports a slot outside order.ts: ${target} (${file.split("/").pop()})`;
    }
  }
  return null;
}

describe("E4 · one slot file per row", () => {
  const slotText = (file: string) => read(`${SLOT_DIR}/${file}`);
  const frames = Object.fromEntries(FRAME_FILES.map((f) => [f, read(f)]));

  it("each of rows 15, 19b, 3c, 12, 13 and 3d has a slot file of its own that names it", () => {
    expect(slotFilesWrong(SLOT_FILES, slotText)).toBeNull();
    expect(Object.keys(SLOT_FILES)).toHaveLength(9);
  });

  it("break: two slots on one file are named", () => {
    const shared = { ...SLOT_FILES, "record-net": { file: "photos.tsx", row: "15" } };
    expect(slotFilesWrong(shared, slotText)).toBe(
      "two slots share record-parts/photos.tsx: record-photos, record-net",
    );
  });

  it("the frame reads slot files only through order.ts", () => {
    expect(frameReachesPast(frames)).toBeNull();
  });

  it("break: a frame file importing a slot file directly is named", () => {
    const broken = {
      ...frames,
      [FRAME_FILES[0]!]: `${frames[FRAME_FILES[0]!]}\nimport { RecordHistory } from "./record-parts/history";`,
    };
    expect(frameReachesPast(broken)).toBe(
      "frame imports a slot outside order.ts: history (listing-record-full.tsx)",
    );
  });

  it("every slot part of the order list is one of the slot files", () => {
    const slotParts = RECORD_PARTS.filter((p) => p.owner === "slot").map((p) => p.slot);
    for (const slot of slotParts) expect(SLOT_FILES[slot], slot).toBeDefined();
  });
});

// ---- E7 · a slot's button is an outline button, whatever the slot asks ---------------------------------------------

const PROPS = {} as RecordPartProps;
const SOLID = buttonVariants({ variant: "default", size: "sm" });
/** The classes only the outline variant adds (against the ghost one, which shares its size and base). */
const OUTLINE_ONLY = buttonVariants({ variant: "outline", size: "sm" })
  .split(" ")
  .filter((c) => !buttonVariants({ variant: "ghost", size: "sm" }).split(" ").includes(c));

/** Says how a drawn slot button breaks the one-primary rule, or nothing when it is an outline button. */
function drawnSolid(button: HTMLElement | null, slot: string): string | null {
  if (!button) return `section button missing: ${slot}`;
  if (button.className.includes("bg-primary") || button.className === SOLID)
    return `section button drawn solid: ${slot}`;
  const classes = button.className.split(" ");
  if (!OUTLINE_ONLY.every((c) => classes.includes(c)))
    return `section button not the outline button: ${slot}`;
  return null;
}

function drawSlot(action: RecordAction | (RecordAction & { variant: string })) {
  render(
    <ActionPermissionProvider permitted={() => true}>
      <RecordSlotAction slot="record-ready" use={() => action} props={PROPS} />
    </ActionPermissionProvider>,
  );
  return document.querySelector<HTMLElement>('[data-slot="record-ready"]');
}

describe("E7 · the frame draws slot buttons as outline buttons", () => {
  const ready: RecordAction = {
    key: "ready",
    label: "Ready",
    permission: "activateListing",
    onSelect: () => {},
  };

  it("a slot's button is the outline button", () => {
    expect(OUTLINE_ONLY.length).toBeGreaterThan(0);
    expect(drawnSolid(drawSlot(ready), "ready")).toBeNull();
  });

  it("a slot that asks for a solid button still gets the outline button", () => {
    expect(drawnSolid(drawSlot({ ...ready, variant: "default" }), "ready")).toBeNull();
  });

  it("break: a solid button is named", () => {
    const solid = document.createElement("button");
    solid.className = SOLID;
    expect(drawnSolid(solid, "ready")).toBe("section button drawn solid: ready");
    expect(drawnSolid(null, "ready")).toBe("section button missing: ready");
    const ghost = document.createElement("button");
    ghost.className = buttonVariants({ variant: "ghost", size: "sm" });
    expect(drawnSolid(ghost, "ready")).toBe("section button not the outline button: ready");
  });

  it("while the action runs the button is off and reads «Đang lưu…» (question e)", () => {
    const button = drawSlot({ ...ready, busy: true });
    expect(button?.textContent).toBe("Đang lưu…");
    expect(button?.hasAttribute("disabled")).toBe(true);
  });

  it("without the permission the slot draws nothing", () => {
    render(
      <ActionPermissionProvider permitted={() => false}>
        <RecordSlotAction slot="record-ready" use={() => ready} props={PROPS} />
      </ActionPermissionProvider>,
    );
    expect(document.querySelector('[data-slot="record-ready"]')).toBeNull();
  });
});

// ---- E16 · a part built outside its slot ---------------------------------------------------------------------------

/** Says which part a frame file builds outside the template's table, or nothing when every part is a listed one. */
function partOutsideSlot(
  sources: Record<string, string>,
  template: readonly string[],
): string | null {
  for (const source of Object.values(sources)) {
    for (const match of source.matchAll(/<(?:Section\s+slot|section\s+data-slot)="([a-z-]+)"/g)) {
      if (!template.includes(match[1]!)) return `part outside its slot: ${match[1]}`;
    }
  }
  return null;
}

describe("E16 · the frame builds no part outside the template", () => {
  const template = templateOrder(read("design/patterns/ho-so-can.md"));
  const frames = Object.fromEntries(FRAME_FILES.map((f) => [f, read(f)]));

  it("every part the frame builds is a row of the template's table", () => {
    const built =
      Object.values(frames)
        .join("\n")
        .match(/<Section\s+slot="([a-z-]+)"/g) ?? [];
    expect(built.length).toBeGreaterThanOrEqual(3);
    expect(partOutsideSlot(frames, template)).toBeNull();
  });

  it("break: a part added straight into the frame file is named", () => {
    const broken = {
      ...frames,
      [FRAME_FILES[0]!]: `${frames[FRAME_FILES[0]!]}\n<Section slot="record-ngoai-khe" title="x">x</Section>`,
    };
    expect(partOutsideSlot(broken, template)).toBe("part outside its slot: record-ngoai-khe");
  });
});

// ---- E15 · stand-ins never reach the product ----------------------------------------------------------------------

/** Says how stand-ins could reach the product, or nothing when only the proto route provides them. */
function standInsLeak(protoPage: string, productSources: Record<string, string>): string | null {
  const guard = protoPage.indexOf('process.env.NODE_ENV === "production"');
  const showcase = protoPage.indexOf("<RecordShowcase");
  if (guard < 0 || showcase < 0 || guard > showcase)
    return "proto ho-so-can reachable in production";
  for (const [file, source] of Object.entries(productSources))
    if (/record-showcase|RecordStandInProvider|STAND_INS/.test(source))
      return `stand-in imported by product code: ${file.split("/").pop()}`;
  return null;
}

describe("E15 · the showcase's stand-ins stay out of the product", () => {
  const proto = read("src/app/(app)/proto/[slug]/page.tsx");
  const product = Object.fromEntries(
    [...FRAME_FILES, ...Object.values(SLOT_FILES).map((s) => `${SLOT_DIR}/${s.file}`)].map((f) => [
      f,
      read(f),
    ]),
  );

  it("the proto route answers not found in production before the showcase; no product file provides stand-ins", () => {
    expect(standInsLeak(proto, product)).toBeNull();
  });

  it("break: a guard after the showcase, or a slot file providing stand-ins, is named", () => {
    expect(
      standInsLeak(proto.replace('process.env.NODE_ENV === "production"', "false"), product),
    ).toBe("proto ho-so-can reachable in production");
    const leaky = {
      ...product,
      [`${SLOT_DIR}/more.tsx`]: `import { RecordStandInProvider } from "./stand-ins";`,
    };
    expect(standInsLeak(proto, leaky)).toBe("stand-in imported by product code: more.tsx");
  });
});

// ---- E3 (VP10-4) · the draft state: four draft slots, one file each, read through order.ts (its head: tests/khuon-tao-moi-ban-nhap.test.tsx)

/** Each draft slot the template declares, with the file row 12 fills. */
const DRAFT_SLOTS: Record<string, string> = {
  "draft-unit": "draft-unit.tsx",
  "draft-offer": "draft-offer.tsx",
  "record-reuse": "reuse.tsx",
  "draft-save": "draft-save.tsx",
};

/** Says how the template, the slot files or the order list leave the draft state, or nothing when they agree. */
function draftSlotsWrong(
  template: string,
  slots: Record<string, string>,
  text: (file: string) => string,
  order: string,
): string | null {
  const section = template.split("## Nháp")[1]?.split("\n## ")[0];
  if (!section) return "template declares no draft state";
  for (const [slot, file] of Object.entries(slots)) {
    if (!section.includes(`\`${slot}\``)) return `template does not declare draft slot ${slot}`;
    const source = text(file);
    if (!source.includes("hàng 12") || !source.includes("Filled by row 12 "))
      return `${file} does not say row 12 fills it`;
    if (!order.includes(`from "./${file.replace(/\.tsx$/, "")}"`))
      return `order.ts does not read ${file}`;
  }
  return null;
}

describe("E3 · khe nháp", () => {
  const template = read("design/patterns/ho-so-can.md");
  const order = read(`${SLOT_DIR}/order.ts`);
  const slotText = (file: string) => read(`${SLOT_DIR}/${file}`);

  it("the template declares the draft state and its four slots; each is one file of row 12, read through order.ts", () => {
    expect(draftSlotsWrong(template, DRAFT_SLOTS, slotText, order)).toBeNull();
    expect([...RECORD_DRAFT_PARTS.map((p) => p.slot), RECORD_DRAFT_SAVE.slot].sort()).toEqual(
      Object.keys(DRAFT_SLOTS).sort(),
    );
    // Each draft slot gives its rows inside a part of the template's table.
    const parts = templateOrder(template);
    for (const p of RECORD_DRAFT_PARTS) expect(parts, p.slot).toContain(p.part);
  });

  it("break: a template without a draft slot, or a slot file that does not name row 12, is named", () => {
    expect(
      draftSlotsWrong(template.replaceAll("`draft-offer`", "`x`"), DRAFT_SLOTS, slotText, order),
    ).toBe("template does not declare draft slot draft-offer");
    expect(
      draftSlotsWrong(template, DRAFT_SLOTS, (f) => (f === "reuse.tsx" ? "" : slotText(f)), order),
    ).toBe("reuse.tsx does not say row 12 fills it");
    expect(draftSlotsWrong("# x", DRAFT_SLOTS, slotText, order)).toBe(
      "template declares no draft state",
    );
  });

  it("break: the frame importing a draft slot outside order.ts is named", () => {
    const frames = Object.fromEntries(FRAME_FILES.map((f) => [f, read(f)]));
    expect(frameReachesPast(frames)).toBeNull();
    const broken = {
      ...frames,
      [FRAME_FILES[0]!]: `${frames[FRAME_FILES[0]!]}\nimport { DraftOffer } from "./record-parts/draft-offer";`,
    };
    expect(frameReachesPast(broken)).toBe(
      "frame imports a slot outside order.ts: draft-offer (listing-record-full.tsx)",
    );
  });
});
