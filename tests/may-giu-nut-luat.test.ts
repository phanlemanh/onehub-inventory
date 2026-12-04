// Row VP12 (may-giu-nut), AC-3 to AC-7: the rule core on a real reading. tests/e2e/may-giu-nut.mau.json is written by
// the browser suite (`VP12_GHI_MAU=1`, tests/e2e/may-giu-nut.spec.ts), never by hand: the file carries who wrote it and
// equals, byte for byte, what the core's writer gives for the same reading. Each rule: the sound reading has no finding
// outside the exceptions and the list of known drifts, and a break on a copy of the reading gives the pinned message.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  docMau,
  duoi44,
  ghiMau,
  khacCoKieu,
  moTrungGui,
  ngoaiCho,
  phanXu,
  SINH_BOI,
  tenNut,
  xetLuat,
  type Loi,
  type Luat,
  type NutDo,
} from "./e2e/nut-cho-luat";
import { docLech, docNgoaiLe, ROOT, TEP_MAU, trangThaiHang } from "./e2e/nut-cho-so";

const TEXT = readFileSync(join(ROOT, TEP_MAU), "utf8");
const MAU = docMau(TEXT);
const NUTS = MAU.nut;

/** The findings of `rules` on the sound reading that no exception or drift covers. */
function doNgoaiDanhSach(found: Loi[], rules: readonly Luat[]): string[] {
  const di = new Set(NUTS.map((n) => `${n.man}|${n.vai}|${n.kho}`));
  const result = phanXu(found, docNgoaiLe(), docLech(), trangThaiHang(), {
    lan: "khong-phien",
    di,
  });
  return result.do.filter((l) => rules.includes(l.luat)).map((l) => l.thong_diep);
}

/** A copy of one real button of the reading, changed. */
function sua(pick: (n: NutDo) => boolean, change: Partial<NutDo>): NutDo {
  const found = NUTS.find(pick);
  if (!found) throw new Error("so do mau thieu nut can cho ca pha");
  return { ...structuredClone(found), ...change };
}

describe("AC-3 AC-4 AC-5 AC-6 AC-7 so do mau", () => {
  it("is written by the browser suite and is exactly the writer's output", () => {
    expect(MAU.sinh_boi).toBe(SINH_BOI);
    expect(ghiMau(NUTS)).toBe(TEXT);
    expect(NUTS.length).toBeGreaterThan(50);
    expect(new Set(NUTS.map((n) => n.kho))).toEqual(new Set(["360", "414", "1024", "1440"]));
    expect(NUTS.some((n) => n.trang_thai === "ho-so")).toBe(true);
    expect(NUTS.some((n) => n.trang_thai.startsWith("hop:"))).toBe(true);
  });
});

describe("AC-3 ngoai cho", () => {
  it("the sound reading has no button outside every place but the listed ones", () => {
    expect(doNgoaiDanhSach(ngoaiCho(NUTS), ["ngoai cho"])).toEqual([]);
  });
  it("break: a button moved out of every container", () => {
    const moved = sua((n) => n.cho === "thanh-cong-cu-vung", { cho: null });
    expect(ngoaiCho([moved]).map((l) => l.thong_diep)).toEqual([
      `ngoai cho: ${moved.man} ${moved.vai} ${moved.kho} ${moved.ten}`,
    ]);
  });
});

describe("AC-4 khac co, khac kieu, hai nut chinh", () => {
  it("the sound reading agrees with itself in every place", () => {
    expect(doNgoaiDanhSach(khacCoKieu(NUTS), ["khac co", "khac kieu", "hai nut chinh"])).toEqual(
      [],
    );
  });
  const base = sua((n) => n.cho === "thanh-cong-cu-vung" && n.to === "vien", {});
  it("break: two secondary buttons of one place, 28 and 32 px high", () => {
    const pair = [
      { ...base, ten: "A", cao: 28 },
      { ...base, ten: "B", cao: 28 },
      { ...base, ten: "C", cao: 32 },
    ];
    expect(khacCoKieu(pair).map((l) => l.luat)).toEqual(["khac co"]);
  });
  it("break: one outlined button between two borderless ones", () => {
    const row = [
      { ...base, ten: "A", to: "khong-vien" as const },
      { ...base, ten: "B", to: "vien" as const },
      { ...base, ten: "C", to: "khong-vien" as const },
    ];
    expect(khacCoKieu(row).map((l) => `${l.luat}:${l.ten}`)).toEqual(["khac kieu:B"]);
  });
  it("break: two solid buttons in one view", () => {
    const view = [
      { ...base, ten: "A", to: "dac" as const },
      { ...base, ten: "B", cho: "dau-man", to: "dac" as const },
    ];
    expect(khacCoKieu(view).map((l) => l.thong_diep)).toEqual(["hai nut chinh: A + B"]);
  });
  it("control: a dialog footer with an outlined cancel and a solid save is not red", () => {
    const footer = [
      { ...base, khung: "hop", cho: "chan-hop-thoai", ten: "Huỷ", chu: "Huỷ", to: "vien" as const },
      { ...base, khung: "hop", cho: "chan-hop-thoai", ten: "Lưu", chu: "Lưu", to: "dac" as const },
    ];
    expect(khacCoKieu(footer)).toEqual([]);
  });
});

describe("AC-5 duoi 44 px", () => {
  /** Written before the map was read: eight places × the two phone widths. */
  const CASES: readonly [string, string, number, number][] = [
    ["dau-muc", "Đầu mục", 40, 40],
    ["nut-trinh-don", "Nút trình đơn ở thanh trên", 36, 44],
    ["nut-tim", "Nút tìm ở thanh trên", 44, 40],
    ["dau-man", "Đầu màn", 70, 32],
    ["day-ho-so", "Đáy hồ sơ", 300, 40],
    ["hang-cong-cu-dien-thoai", "Hàng công cụ điện thoại", 36, 44],
    ["thanh-duoi", "Thanh dưới", 80, 40],
    ["dau-ho-so", "Đầu hồ sơ", 30, 30],
  ];
  it("the sound reading has no small button but the listed ones", () => {
    expect(doNgoaiDanhSach(duoi44(NUTS), ["duoi 44 px"])).toEqual([]);
  });
  it("break: each of the eight places at 360 and at 414", () => {
    let count = 0;
    for (const kho of ["360", "414"])
      for (const [cho, ten, w, h] of CASES) {
        const n = sua(() => true, { kho, cho, ten: "Nút", rong_cham: w, cao_cham: h });
        expect(
          duoi44([n]).map((l) => l.thong_diep),
          `${cho}@${kho}`,
        ).toEqual([`duoi 44 px: ${ten} Nút ${w}x${h}`]);
        count++;
      }
    expect(count).toBe(16);
  });
  it("control: the same button 28 px at 1440 is not red", () => {
    expect(
      duoi44([sua(() => true, { kho: "1440", cho: "dau-muc", rong_cham: 28, cao_cham: 28 })]),
    ).toEqual([]);
  });
});

describe("AC-6 ten nut", () => {
  it("the sound reading has no name finding but the listed ones", () => {
    expect(
      doNgoaiDanhSach(tenNut(NUTS), [
        "ten rong",
        "chu tieng Anh",
        "thieu chu goi y",
        "ten «…» sai",
      ]),
    ).toEqual([]);
  });
  const icon = sua((n) => n.kho === "1440" && n.chu === "" && n.goi_y !== null, {});
  it("break: an empty name", () => {
    expect(tenNut([{ ...icon, ten: "" }]).map((l) => l.luat)).toEqual(["ten rong"]);
  });
  it("break: the name 'Close'", () => {
    expect(tenNut([{ ...icon, ten: "Close", goi_y: "Close" }]).map((l) => l.thong_diep)).toEqual([
      "chu tieng Anh: Close",
    ]);
  });
  it("break: an icon-only button with no hint at 1440", () => {
    expect(tenNut([{ ...icon, goi_y: null }]).map((l) => l.luat)).toEqual(["thieu chu goi y"]);
  });
  it("break: a «…» named 'Việc khác — X'", () => {
    const more = {
      ...icon,
      ten: "Việc khác — X",
      goi_y: "Việc khác — X",
      ba_cham: { ten_ban_ghi: "X" },
    };
    expect(tenNut([more]).map((l) => l.thong_diep)).toEqual(["ten «…» sai: Việc khác — X"]);
  });
  it("control: 'Ghim', 'Sau', 'Lọc (2)' are not English", () => {
    const names = ["Ghim", "Sau", "Lọc (2)"].map((ten) => ({ ...icon, ten, chu: ten }));
    expect(tenNut(names).filter((l) => l.luat === "chu tieng Anh")).toEqual([]);
  });
});

describe("AC-7 nut mo trung chu nut gui", () => {
  it("the sound reading has no opener sharing its first word with its dialog's submit", () => {
    expect(doNgoaiDanhSach(moTrungGui(NUTS), ["nut mo trung chu nut gui"])).toEqual([]);
  });
  const base = sua(() => true, {});
  it("break: «Mời người» opening a dialog whose submit is «Mời»", () => {
    const opener = { ...base, ten: "Mời người", chu: "Mời người", mo_hop: { gui: "Mời" } };
    expect(moTrungGui([opener]).map((l) => l.thong_diep)).toEqual([
      "nut mo trung chu nut gui: Mời (Mời người / Mời)",
    ]);
  });
  it("control: «Thêm căn» opening a dialog whose submit is «Lưu căn»", () => {
    expect(
      moTrungGui([{ ...base, ten: "Thêm căn", chu: "Thêm căn", mo_hop: { gui: "Lưu căn" } }]),
    ).toEqual([]);
  });
});

describe("tat ca luat", () => {
  it("every rule ran over the reading", () => {
    expect(xetLuat(NUTS).every((l) => l.thong_diep.startsWith(l.luat))).toBe(true);
  });
});
