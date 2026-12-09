// Row loi-dua-ban-noi-dung-loi-goc: the table «Đỏ thì làm gì» of docs/van-hanh/dua-ban-len.md read as rules — each red
// line matches exactly one row, and only the row of «không nối được cơ sở dữ liệu» tells the operator to wait, run again
// or rotate. The red lines make deploy really prints are matched in deploy.test.ts; this file holds the rows themselves
// and the reader.
import { describe, expect, it } from "vitest";

import { cauDan, hangKhop, hangSoTay } from "./so-tay.mjs";

const rows = hangSoTay();
const VAI_DANG_NHAP =
  "deploy production: vai-dang-nhap ĐỎ — đã đặt mật khẩu mà vai đăng nhập vẫn chưa đăng nhập được sau 225 giây — lỗi cuối: ";

describe("loi-dua-ban-noi-dung-loi-goc · sổ tay đọc như luật", () => {
  it("E5 · hàng sổ tay vai-dang-nhap có hai ca: 28P01 giữ lời dặn, lỗi khác đọc lý do và không dặn xoay", () => {
    for (const lyDo of [
      "mật khẩu chưa khớp (28P01)",
      "từ chối nối (ECONNREFUSED)",
      "hết giờ",
      "XX000: ***",
    ]) {
      expect(hangKhop(VAI_DANG_NHAP + lyDo, rows), lyDo).toHaveLength(1);
    }
    const viec = hangKhop(VAI_DANG_NHAP + "hết giờ", rows)[0]!.viec;
    const [matKhau, khac] = viec.split("**Lỗi cuối khác**");
    expect(matKhau).toContain("**Lỗi cuối `mật khẩu chưa khớp (28P01)`:**");
    expect(cauDan(matKhau!).length).toBeGreaterThan(0);
    expect(matKhau).toContain("xoay mật khẩu một lần");
    expect(khac, "ca lỗi khác").toBeDefined();
    expect(khac!.toLowerCase()).not.toContain("xoay");
    expect(khac).toContain("MIGRATE_DATABASE_URL");
    expect(khac).toContain("password authentication");
    // The line without the suffix of this row no longer matches: the runbook follows the command.
    expect(hangKhop(VAI_DANG_NHAP.replace(/ — lỗi cuối: $/, ""), rows)).toHaveLength(0);
  });

  it("E1 · dòng của cửa cách ly khớp đúng hàng SP-1, không hàng nào khác của kiem-nhanh", () => {
    const line =
      "deploy staging: kiem-nhanh ĐỎ — sức khoẻ ok khác true (vai: cửa từ chối vai nối postgres: về được vai chủ postgres — nối bằng quy_hang_login)";
    const match = hangKhop(line, rows);
    expect(match).toHaveLength(1);
    expect(match[0]!.viec).toContain("SP-1");
    expect(cauDan(match[0]!.viec)).toEqual([]);
  });

  it("E2 · câu dặn đo theo mệnh đề: «không đợi» không phải câu dặn, «Đợi» và «đợi» đều là", () => {
    expect(cauDan("Đợi năm phút rồi chạy lại.")).toEqual(["đợi năm phút rồi chạy lại"]);
    expect(cauDan("Lệnh đỏ ngay; đợi năm phút.")).toEqual(["đợi năm phút"]);
    expect(cauDan("Không đợi, không xoay; báo người giữ kho mã.")).toEqual([]);
    expect(cauDan("Vẫn đỏ thì báo, xoay mật khẩu một lần.")).toEqual(["xoay mật khẩu một lần"]);
  });
});
