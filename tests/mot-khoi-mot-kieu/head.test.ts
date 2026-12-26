// Row NQ-B, AC-7, the half that needs no browser: the screens measured are the screens with a button at their head, and
// the comparison of what was measured goes red in each direction. The measuring is in
// tests/e2e-db/mot-khoi-mot-kieu.spec.ts.
import { describe, expect, it } from "vitest";

import { LAYER_PARTS_SHOWN } from "@/modules/company-config/ui/copy";

import { brokenCopy, ROOT } from "./copy-of-src";
import { debtsOf, HEAD, SKIP } from "./declared";
import { REPAID } from "./repaid";
import {
  HEAD_HEIGHT,
  HEAD_SCREENS,
  headProblems,
  NO_HEAD_BUTTON,
  unmeasured,
  type HeadRead,
} from "./head-rule";
import { filesWithHeadButton, readTree } from "./reader";

/** The two buttons that were 32 px until row NQ-C, as samples of a debt. */
const DEBTS = REPAID.filter((d) => d.check === "head");
const filesOf = (root: Parameters<typeof readTree>[0]) =>
  filesWithHeadButton(readTree(root, SKIP), HEAD);

describe("the screens with a button at their head", () => {
  it("are the ones the browser test measures, and every place of Tuỳ chỉnh sàn is in one list", () => {
    const files = filesOf(ROOT);
    console.info(files.join("\n"));
    expect(files).toHaveLength(6);
    expect(unmeasured(files, HEAD_SCREENS)).toEqual([]);
    const places = [...HEAD_SCREENS, ...NO_HEAD_BUTTON].map((s) => s.path);
    for (const part of LAYER_PARTS_SHOWN)
      expect(places.filter((p) => p === `/settings/${part}`)).toHaveLength(1);
  });

  it("a new screen with one is red, whatever name the head is imported by", () => {
    const file = "src/app/(app)/new/page.tsx";
    const text = `import { PageHeader as Head } from "@/components/templates/page-header";
export default function Page() { return <Head title="x" action={<button>y</button>} />; }
`;
    expect(unmeasured(filesOf(brokenCopy({ [file]: () => text })), HEAD_SCREENS)).toEqual([
      `screen not measured: ${file}`,
    ]);
    const without = text.replace(" action={<button>y</button>}", "");
    expect(unmeasured(filesOf(brokenCopy({ [file]: () => without })), HEAD_SCREENS)).toEqual([]);
  });

  it("a screen left in the list after its button went is red", () => {
    const gone = { ...HEAD_SCREENS[0]!, file: "src/a.tsx" };
    expect(unmeasured(filesOf(ROOT), [...HEAD_SCREENS, gone])).toEqual([
      "no button at the head any more: src/a.tsx",
    ]);
  });
});

describe("what a button at a screen's head is", () => {
  const owed = (file: string) => DEBTS.some((d) => d.file === file);
  const reads = (change: (read: HeadRead) => HeadRead = (r) => r): HeadRead[] =>
    HEAD_SCREENS.map((screen) =>
      change({
        screen,
        buttons: [{ height: owed(screen.file) ? 32 : HEAD_HEIGHT, icon: false }],
      }),
    );
  const only = (name: string, buttons: HeadRead["buttons"]) =>
    headProblems(
      reads((r) => (r.screen.name === name ? { ...r, buttons } : r)),
      DEBTS,
    );

  it("four screens at 28 and the two debts at 32 are green", () => {
    expect(headProblems(reads(), DEBTS)).toEqual([]);
  });

  it("every screen is held to 28 now: the two debts are repaid, and one back at 32 is red", () => {
    expect(debtsOf("head")).toEqual([]);
    const all = reads((r) => ({ ...r, buttons: [{ height: HEAD_HEIGHT, icon: false }] }));
    expect(headProblems(all, debtsOf("head"))).toEqual([]);
    expect(headProblems(reads(), debtsOf("head"))).toEqual([
      "Thành viên: header button 32, expected 28",
      "Thuế phí: header button 32, expected 28",
    ]);
  });

  it.each([
    ["another height", "Liên hệ", [{ height: 32, icon: false }], "header button 32, expected 28"],
    ["an icon", "Đã gửi", [{ height: 28, icon: true }], "icon in header button"],
    ["no button at all", "Bảng hàng", [], "no header button found"],
    ["a debt repaid", "Thành viên", [{ height: 28, icon: false }], "debt already paid"],
    ["a debt grown", "Thuế phí", [{ height: 36, icon: false }], "header button 36, expected 28"],
  ])("%s is red", (_what, name, buttons, says) => {
    expect(only(name, buttons)).toEqual([`${name}: ${says}`]);
  });
});
