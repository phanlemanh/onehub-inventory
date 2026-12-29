// Row NQ-B, AC-7: which screens have a button at their head, and what every such button is. Plain functions over plain
// readings, so the browser test (tests/e2e-db/mot-khoi-mot-kieu.spec.ts) measures with them and head.test.ts sees them go
// red without a browser.
import type { Role } from "@/generated/ontology";

import type { Debt } from "./declared";

/** The height of a button at a screen's head: size `sm` of the shared button. */
export const HEAD_HEIGHT = 28;

export interface HeadScreen {
  name: string;
  path: string;
  /** The file that hands the head its button. */
  file: string;
  role: Role;
}

const LAYER = "src/modules/company-config/ui/layer-screen.tsx";
const layer = (part: string): HeadScreen => ({
  name: `Tuỳ chỉnh sàn · ${part}`,
  path: `/settings/${part}`,
  file: LAYER,
  role: "CompanyAdmin",
});

/** The six screens of AC-7; Tuỳ chỉnh sàn on each of its places that has a button. */
export const HEAD_SCREENS: readonly HeadScreen[] = [
  {
    name: "Bảng hàng",
    path: "/inventory",
    file: "src/app/(app)/inventory/page.tsx",
    role: "ListAgent",
  },
  {
    name: "Liên hệ",
    path: "/contacts",
    file: "src/modules/contacts/ui/contacts-grid.tsx",
    role: "ListAgent",
  },
  { name: "Đã gửi", path: "/sent", file: "src/app/(app)/sent/page.tsx", role: "BuyerAgent" },
  layer("labels"),
  layer("fields"),
  layer("aliases"),
  layer("pending-units"),
  {
    name: "Thành viên",
    path: "/settings/members",
    file: "src/app/(app)/settings/members/members-screen.tsx",
    role: "CompanyAdmin",
  },
  {
    name: "Thuế phí",
    path: "/settings/fee-schedule",
    file: "src/modules/company-config/ui/fee-part.tsx",
    role: "CompanyAdmin",
  },
];

/** The places of Tuỳ chỉnh sàn whose head has no button: the browser test holds that too. */
export const NO_HEAD_BUTTON: readonly HeadScreen[] = [
  layer("pending-projects"),
  layer("templates"),
];

/** The files with a button at their head against the list measured, both ways. */
export function unmeasured(files: readonly string[], screens: readonly HeadScreen[]): string[] {
  const measured = new Set(screens.map((s) => s.file));
  return [
    ...files.filter((f) => !measured.has(f)).map((f) => `screen not measured: ${f}`),
    ...[...measured]
      .filter((f) => !files.includes(f))
      .map((f) => `no button at the head any more: ${f}`),
  ];
}

export interface HeadRead {
  screen: HeadScreen;
  buttons: readonly { height: number; icon: boolean }[];
}

/** What is wrong with the buttons read; a debt excuses its own height and nothing else. */
export function headProblems(reads: readonly HeadRead[], debts: readonly Debt[]): string[] {
  return reads.flatMap(({ screen, buttons }) => {
    if (buttons.length === 0) return [`${screen.name}: no header button found`];
    const owed = debts.find((d) => d.file === screen.file);
    const problems = buttons.flatMap(({ height, icon }) => [
      ...(height === HEAD_HEIGHT || String(height) === owed?.what
        ? []
        : [`${screen.name}: header button ${height}, expected ${HEAD_HEIGHT}`]),
      ...(icon ? [`${screen.name}: icon in header button`] : []),
    ]);
    if (owed && buttons.every((b) => b.height === HEAD_HEIGHT))
      problems.push(`${screen.name}: debt already paid`);
    return problems;
  });
}
