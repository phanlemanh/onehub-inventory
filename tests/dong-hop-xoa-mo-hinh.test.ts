// Row 18f (dong-hop-xoa-ca-lop, AC-1–AC-5, AC-7, AC-8; E7): the model of closing the erase dialog. The table is written
// before the code (wiki/decisions/0056-luat-cham-bai-do.md L3): way of closing × fate of the send × whether the server
// could be asked, counted before it runs, each impossible cell with its reason. Every running cell states, from design
// D3 and not from the code, what the screen must do; closeOutcome must agree. The screen's own table, over the real grid,
// is src/modules/contacts/ui/dong-hop-xoa.test.tsx.
import { describe, expect, it } from "vitest";

import type { ContactRow } from "@/modules/contacts/contacts";
import { CONTACTS_COPY as C } from "@/modules/contacts/ui/contacts-copy";
import {
  closeOutcome,
  firstStep,
  type CloseOutcome,
  type Fate,
} from "@/modules/contacts/ui/erase-steps";

/** When the dialog closes: on its own or after its answer, while the send is on its way, while it asks the server. */
const MOMENTS = ["sau câu trả lời", "lúc còn treo", "lúc đang hỏi"] as const;
const CLOSES = ["Thôi", "Esc", "Đóng", "bấm ra ngoài"] as const;
type Moment = (typeof MOMENTS)[number] | "chờ trong hộp" | "trước khi gửi";
interface Way {
  name: string;
  moment: Moment;
}
export const WAYS: readonly Way[] = [
  { name: "chờ trong hộp", moment: "chờ trong hộp" },
  ...MOMENTS.flatMap((moment) => CLOSES.map((c) => ({ name: `${c} ${moment}`, moment }))),
];
/** Closing before anything is sent: one fate only, nothing sent. */
export const BEFORE: readonly Way[] = CLOSES.map((c) => ({
  name: `${c} trước khi gửi`,
  moment: "trước khi gửi" as const,
}));

/** What became of the send. `asks`: the answer was lost or failed, so the dialog asks the server (design D1). */
export const FATES = [
  { key: "xoá xong · hết người", erased: true, asks: false },
  { key: "xoá xong · còn người", erased: true, asks: false },
  { key: "xoá xong · chạm trần", erased: true, asks: false },
  { key: "xoá xong · câu trả lời không đọc được", erased: true, asks: false },
  { key: "mất · đã xoá · hết người", erased: true, asks: true },
  { key: "mất · đã xoá · còn người", erased: true, asks: true },
  { key: "mất trên đường đi · chưa xoá", erased: false, asks: true },
  { key: "lỗi máy chủ · chưa xoá", erased: false, asks: true },
  { key: "bản mới", erased: false, asks: false },
  { key: "đã xoá từ trước", erased: false, asks: false },
  { key: "hết phiên", erased: false, asks: false },
  { key: "không quyền", erased: false, asks: false },
  { key: "mất mạng trước khi gửi", erased: false, asks: false },
] as const;
type FateKey = (typeof FATES)[number]["key"];
const CHECKS = ["phép hỏi trả lời", "phép hỏi không trả lời"] as const;
type Check = (typeof CHECKS)[number] | undefined;

interface Cell {
  name: string;
  way: Way;
  fate: FateKey;
  check: Check;
  /** Why the cell cannot happen, or undefined. */
  impossible?: string;
}

function reasonImpossible(way: Way, f: (typeof FATES)[number], check: Check): string | undefined {
  if (way.moment === "sau câu trả lời" && f.erased && !f.asks)
    return "hộp đã tự đóng khi lần xoá xong";
  if (way.moment === "sau câu trả lời" && f.erased && f.asks && check === "phép hỏi trả lời")
    return "phép hỏi nói đã xoá thì hộp tự đóng";
  // Counted at S3 (the contract's Coverage line said «[CE chưa kiểm chứng] — chốt ở S3»): the answer «erased before»
  // closes the box and the grid says it (18b), so no way of closing comes after it.
  if (way.moment === "sau câu trả lời" && f.key === "đã xoá từ trước")
    return "câu «đã xoá từ trước» đóng hộp và lưới tự nói (18b)";
  if (way.moment === "lúc còn treo" && f.key === "mất mạng trước khi gửi")
    return "không có lần gửi nào đang đi";
  if (way.moment === "lúc đang hỏi" && !f.asks) return "kết cục này không có phép hỏi";
  return undefined;
}

export function cells(): Cell[] {
  const out: Cell[] = [];
  for (const way of WAYS)
    for (const f of FATES)
      for (const check of f.asks ? CHECKS : [undefined]) {
        const impossible = reasonImpossible(way, f, check);
        out.push({
          name: [way.name, f.key, check].filter(Boolean).join(" · "),
          way,
          fate: f.key,
          check,
          ...(impossible ? { impossible } : {}),
        });
      }
  for (const way of BEFORE)
    out.push({
      name: `${way.name} · chưa gửi`,
      way,
      fate: "mất mạng trước khi gửi",
      check: undefined,
    });
  return out;
}

/**
 * The spec, from design D3 — not from the code: what the dialog knows when it closes (the fate it hands over) and what
 * the screen then does. The dialog showed why only when it was still open for the answer.
 */
function spec(c: Cell): { fate: Fate; outcome: CloseOutcome["say"] } {
  const f = FATES.find((x) => x.key === c.fate)!;
  const open = c.way.moment === "chờ trong hộp" || c.way.moment === "sau câu trả lời";
  if (c.way.moment === "trước khi gửi") return { fate: { kind: "none" }, outcome: "held" };
  if (f.asks) {
    if (c.check === "phép hỏi không trả lời")
      return { fate: { kind: "unknown" }, outcome: "unknown" };
    if (f.erased) return { fate: { kind: "erased" }, outcome: "done-or-left" };
    return open
      ? { fate: { kind: "refused", shown: true }, outcome: "held" }
      : { fate: { kind: "refused", shown: false }, outcome: "not-erased" };
  }
  if (f.erased) return { fate: { kind: "erased" }, outcome: "done-or-left" };
  if (f.key === "đã xoá từ trước") return { fate: { kind: "already" }, outcome: "already" };
  return open
    ? { fate: { kind: "refused", shown: true }, outcome: "held" }
    : { fate: { kind: "refused", shown: false }, outcome: "not-erased" };
}

const ROW: ContactRow = {
  id: "11111111-1111-4111-8111-111111111111",
  fullName: "[Tên] Chủ 01",
  contactTypes: ["Seller"],
  phoneTail: "011",
  phoneCount: 1,
  version: 3,
} as unknown as ContactRow;

describe("bảng đóng hộp — mô hình", () => {
  const all = cells();
  const impossible = all.filter((c) => c.impossible);
  const running = all.filter((c) => !c.impossible);

  it(`bảng đóng hộp — mô hình: ${all.length} ô, ${impossible.length} không thể, ${running.length} chạy`, () => {
    expect(WAYS).toHaveLength(13);
    expect(FATES).toHaveLength(13);
    expect(all).toHaveLength(225);
    expect(impossible).toHaveLength(68);
    expect(running).toHaveLength(157);
    expect(new Set(all.map((c) => c.name)).size, "every cell has its own name").toBe(225);
  });

  it("bảng đóng hộp — mô hình: every running cell does what design D3 says", () => {
    const wrong = running
      .map((c) => {
        const { fate, outcome } = spec(c);
        const got = closeOutcome(fate, firstStep(ROW));
        return got.say === outcome && (outcome === "held" || got.reread)
          ? null
          : `${c.name}: ${got.say}`;
      })
      .filter(Boolean);
    expect(wrong).toEqual([]);
  });

  it("bảng đóng hộp — mô hình: ô gốc · mất · đã xoá · hết người → «done» after a reread, never «not erased»", () => {
    const family = running.filter(
      (c) => c.fate === "mất · đã xoá · hết người" && c.check !== "phép hỏi không trả lời",
    );
    expect(family.map((c) => c.way.name)).toEqual([
      "chờ trong hộp",
      ...CLOSES.map((x) => `${x} lúc còn treo`),
      ...CLOSES.map((x) => `${x} lúc đang hỏi`),
    ]);
    for (const c of family)
      expect(closeOutcome(spec(c).fate, firstStep(ROW)), c.name).toEqual({
        reread: true,
        say: "done-or-left",
      });
  });

  it("bảng đóng hộp — mô hình: unknown is never merged into erased or not erased", () => {
    for (const c of running.filter((x) => x.check === "phép hỏi không trả lời"))
      expect(closeOutcome(spec(c).fate, firstStep(ROW)).say, c.name).toBe("unknown");
  });

  it("bảng đóng hộp — mô hình: closing with nothing sent reads nothing when the screen knows who is due (18b)", () => {
    expect(closeOutcome({ kind: "none" }, firstStep(ROW))).toEqual({ reread: false, say: "held" });
    expect(closeOutcome({ kind: "refused", shown: true }, firstStep(ROW))).toEqual({
      reread: false,
      say: "held",
    });
    expect(closeOutcome({ kind: "none" }, { ...firstStep(ROW), more: true }).reread).toBe(true);
  });

  it("bảng đóng hộp — mô hình: the owner's words (Hỏi-2, Hỏi-3)", () => {
    expect(C.erase.notErased()).toBe("Chưa xoá tên và số của liên hệ này.");
    expect(C.erase.unknown).toBe(
      "Chưa rõ đã xoá chưa vì máy chủ không trả lời. Tải lại trang: dòng còn trên danh sách là chưa xoá.",
    );
  });
});
