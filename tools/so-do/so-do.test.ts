// Roadmap row 20 (so-do-dot-bo-sheet): the pure parts of `make so-do` — the period in Vietnam dates (AC-5), the
// rates and the lines without a number (AC-6), and the usage and cannot-connect lines that never carry the connection
// string (AC-7). The database part is tests/db/so-do-dot-bo-sheet.db.test.ts. Case names are the ones rang/chay.sh calls.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";

// @ts-expect-error — a plain ESM tool without types, like tools/deploy
import * as soDo from "./so-do.mjs";

type Period = {
  tu: string;
  den: string;
  tuanHai: { tu: string; den: string };
  homNay: boolean;
  endBefore: Date;
  weekTwoFrom: Date;
  confirmFrom: Date;
};
const period = soDo.period as (a: { tu?: string; den?: string; now?: Date }) => Period;
const rate = soDo.rate as (n: number, d: number) => number | null;
type Cwv = Record<
  string,
  { p75: number | null; so_lan: number; theo_kho: Record<string, unknown> }
>;
const cwvOf = soDo.cwvOf as (rows: unknown[], id: string) => Cwv;
const cwvText = soDo.cwvText as (key: string, v: { p75: number | null; so_lan: number }) => string;
const render = soDo.render as (m: unknown[], p: Period, json: boolean) => string;
const main = soDo.main as (
  env: Record<string, string>,
  out: { write(s: string): void },
  err: { write(s: string): void },
  now?: Date,
) => Promise<number>;

/** 2026-12-17 10:00 in Vietnam. */
const NOW = new Date("2026-12-17T03:00:00.000Z");

const sink = () => {
  let text = "";
  return {
    write: (s: string) => void (text += s),
    get text() {
      return text;
    },
  };
};

describe("AC-5", () => {
  it("an empty period is the 14 days ending today in Vietnam; «tuần hai» is the last 7", () => {
    const p = period({ now: NOW });
    expect([p.tu, p.den, p.tuanHai.tu, p.tuanHai.den, p.homNay]).toEqual([
      "2026-12-04",
      "2026-12-17",
      "2026-12-11",
      "2026-12-17",
      true,
    ]);
  });

  it("today is the Vietnam date: 23:30 UTC on the 16th is already the 17th", () => {
    const p = period({ now: new Date("2026-12-16T17:30:00.000Z") });
    expect(p.den, "cat ngay khong theo gio Viet Nam").toBe("2026-12-17");
  });

  it("the period ends at midnight Vietnam time, so 23:30 of DEN counts and 00:30 of the next day does not", () => {
    const p = period({ tu: "2026-12-01", den: "2026-12-14", now: NOW });
    const inside = new Date("2026-12-14T16:30:00.000Z"); // 23:30 on the 14th in Vietnam
    const after = new Date("2026-12-14T17:30:00.000Z"); // 00:30 on the 15th in Vietnam
    expect(inside < p.endBefore && after >= p.endBefore, "cat ngay khong theo gio Viet Nam").toBe(
      true,
    );
    expect(p.weekTwoFrom.toISOString()).toBe("2026-12-07T17:00:00.000Z");
    expect(p.homNay).toBe(false);
  });

  it("a short period keeps «tuần hai» inside it", () => {
    const p = period({ tu: "2026-12-15", den: "2026-12-17", now: NOW });
    expect(p.tuanHai).toEqual({ tu: "2026-12-15", den: "2026-12-17" });
  });

  it.each([
    [{ tu: "2026-12-18", den: "2026-12-17" }],
    [{ den: "17/12/2026" }],
    [{ tu: "2026-02-30" }],
  ])("a wrong period %j exits 2 with 'ky do sai' before any connection", async (bad) => {
    const out = sink();
    const err = sink();
    const env = {
      DB: "khong_co_ai",
      DB_PORT: "1",
      ...(bad.tu ? { TU: bad.tu } : {}),
      ...(bad.den ? { DEN: bad.den } : {}),
    };
    expect(await main(env, out, err, NOW)).toBe(2);
    expect(err.text).toMatch(/^so-do: ky do sai: /);
    expect(err.text).not.toMatch(/khong noi duoc/);
    expect(out.text).toBe("");
  });

  it("a past DEN adds the note line under the confirmed units; today's DEN does not", () => {
    const m = {
      ten: "[MAU] Sàn",
      can: { dang_ban: 2, da_xac_nhan: 1, ti_le: 50 },
      nguoi: { thanh_vien: 1, co_viec: 0, ti_le: 0 },
      cwv: cwvOf([], "x"),
    };
    expect(render([m], period({ den: "2026-12-10", now: NOW }), false)).toContain(
      "mẫu số là căn đang bán hôm nay",
    );
    expect(render([m], period({ now: NOW }), false)).not.toContain(
      "mẫu số là căn đang bán hôm nay",
    );
  });
});

describe("AC-6", () => {
  it("a zero denominator prints «—», never «0 %» or NaN; the three lines the machine does not read carry no number", () => {
    expect(rate(0, 0), "mau so 0 in thanh so").toBeNull();
    expect(rate(1, 3)).toBe(33);
    const empty = {
      ten: "[MAU] Sàn rỗng",
      can: { dang_ban: 0, da_xac_nhan: 0, ti_le: rate(0, 0) },
      nguoi: { thanh_vien: 0, co_viec: 0, ti_le: rate(0, 0) },
      cwv: cwvOf([], "x"),
    };
    const p = period({ now: NOW });
    const text = render([empty], p, false);
    expect(text, "mau so 0 in thanh so").not.toMatch(/0 %|NaN/);
    expect(text).toContain("0 / 0 (—)");
    expect(text).toMatch(/Sheet không sửa +đo ngoài máy/);
    expect(text).toMatch(/Khách hỏi → gửi +đo ngoài máy/);
    expect(text).toMatch(/Link gửi và đã mở +chưa ghi trong máy — chờ ZL-8/);
    const json = JSON.parse(render([empty], p, true)) as {
      san: Record<string, { gia_tri: unknown; ly_do: string }>[];
    };
    const san = json.san[0]!;
    expect(san["sheet_khong_sua"]).toEqual({
      gia_tri: null,
      ly_do: "đo ngoài máy — chủ sàn đếm ngày",
    });
    expect(san["khach_hoi_gui"]?.gia_tri).toBeNull();
    expect(san["link_gui_da_mo"]).toEqual({
      gia_tri: null,
      ly_do: "chưa ghi trong máy — chờ ZL-8",
    });
    expect(JSON.stringify(json)).not.toMatch(/NaN/);
  });
});

describe("AC-7", () => {
  const SECRET = `mat-khau-${randomUUID()}`;
  const HOST = "may-chu-nhan-dien.invalid";

  it("no DB and no MIGRATE_DATABASE_URL exits 2 with 'cach dung'", async () => {
    const out = sink();
    const err = sink();
    expect(await main({}, out, err, NOW)).toBe(2);
    expect(err.text).toMatch(/^so-do: cach dung/);
  });

  it("both DB and MIGRATE_DATABASE_URL exit 2 and print neither string", async () => {
    const err = sink();
    const url = `postgres://ai:${SECRET}@${HOST}:5432/kho`;
    expect(await main({ DB: "kho", MIGRATE_DATABASE_URL: url }, sink(), err, NOW)).toBe(2);
    expect(err.text).toMatch(/cach dung/);
    expect(err.text, "lo chuoi noi").not.toContain(SECRET);
    expect(err.text, "lo chuoi noi").not.toContain(HOST);
  });

  it("a database that cannot be reached exits 1 with 'khong noi duoc' and no part of the string", async () => {
    const out = sink();
    const err = sink();
    const url = `postgres://ai:${SECRET}@127.0.0.1:1/kho_${HOST.replace(/\W/g, "_")}`;
    expect(await main({ MIGRATE_DATABASE_URL: url }, out, err, NOW)).toBe(1);
    expect(err.text).toMatch(/khong noi duoc/);
    for (const part of [SECRET, "127.0.0.1", "kho_", url])
      expect(err.text + out.text, "lo chuoi noi").not.toContain(part);
  });
});

// Row 20a (cwv-nguoi-dung-that): the speed lines, pure parts. The database part is tests/db/cwv-nguoi-dung-that.db.test.ts.
describe("AC-6 cwv", () => {
  it("prints «2 340 ms · 125 lần đo», «0,04 · 130 lần đo», and «— · 0 lần đo» when there is no sample", () => {
    expect(cwvText("lcp", { p75: 2340, so_lan: 125 })).toBe("2 340 ms · 125 lần đo");
    expect(cwvText("inp", { p75: 180, so_lan: 98 })).toBe("180 ms · 98 lần đo");
    expect(cwvText("cls", { p75: 0.04, so_lan: 130 })).toBe("0,04 · 130 lần đo");
    expect(cwvText("lcp", { p75: 12345.6, so_lan: 1 })).toBe("12 346 ms · 1 lần đo");
    expect(cwvText("cls", { p75: null, so_lan: 0 })).toBe("— · 0 lần đo");
  });

  it("each speed line has the three device widths under it, and a company with no sample prints no number", () => {
    const rows = [
      { id: "a", metric: "LCP", form_factor: null, p75: "2340", so_lan: 3 },
      { id: "a", metric: "LCP", form_factor: "phone", p75: "2900", so_lan: 2 },
      { id: "b", metric: "LCP", form_factor: null, p75: "1", so_lan: 1 },
    ];
    const cwv = cwvOf(rows, "a");
    expect(cwv["lcp"]).toEqual({
      p75: 2340,
      so_lan: 3,
      theo_kho: {
        phone: { p75: 2900, so_lan: 2 },
        tablet: { p75: null, so_lan: 0 },
        desktop: { p75: null, so_lan: 0 },
      },
    });
    expect(cwv["inp"]?.p75).toBeNull();
    const m = {
      ten: "[MAU] Sàn",
      can: { dang_ban: 0, da_xac_nhan: 0, ti_le: null },
      nguoi: { thanh_vien: 0, co_viec: 0, ti_le: null },
      cwv,
    };
    const text = render([m], period({ now: NOW }), false);
    expect(text).toMatch(
      /\n {2}LCP p75 \(người dùng thật\) +2 340 ms · 3 lần đo\n {4}điện thoại +2 900 ms · 2 lần đo\n {4}máy tính bảng +— · 0 lần đo\n {4}máy tính +— · 0 lần đo/,
    );
    expect(text).toMatch(/\n {2}INP p75 \(người dùng thật\) +— · 0 lần đo/);
    const json = JSON.parse(render([m], period({ now: NOW }), true)) as { san: { cwv: Cwv }[] };
    expect(json.san[0]!.cwv["cls"]).toEqual(cwvOf([], "x")["cls"]);
  });
});
