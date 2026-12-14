---
type: decision
title: Khoá người đặt ở cửa vào sàn, không ở từng luật theo dòng
links:
  [
    wiki/entities/member.md,
    wiki/entities/member-handover.md,
    wiki/decisions/0016-permission-model.md,
    ontology/entities/Member.yaml,
    ontology/entities/MemberHandover.yaml,
    db/migrations/038_khoa_nguoi_ban_giao.sql,
    db/migrations/039_va_bao_mat_khoa_ban_giao.sql,
  ]
sources:
  [
    "_acceptance/khoa-nguoi-ban-giao/contract.md",
    "docs/superpowers/specs/2026-12-14-khoa-nguoi-ban-giao-design.md",
    "_acceptance/khoa-nguoi-ban-giao/decisions.jsonl (d-20261213T230037Z-33, d-20261214T012805Z-41, d-20261214T012805Z-43, d-20261214T022851Z-53)",
    "user, 2026-12-14 (Cổng 1.5 của hàng 18a «duyệt»; Hỏi-A, Hỏi-B, Hỏi-C «Giữ cả ba»; Hỏi-D, Hỏi-E giữ khuyến nghị)",
  ]
---

# 0083 Khoá người đặt ở cửa vào sàn, không ở từng luật theo dòng

## Status

Accepted, 2026-12-14. Chủ kho duyệt kế hoạch hàng 18a `khoa-nguoi-ban-giao` ở Cổng 1.5. Bản vá sau lượt rà bảo mật là
migration 039, đứng ngay sau 038.

## Context

Hàng 18a cho Quản trị sàn khoá một người đã nghỉ, và cho Trưởng nhóm bàn giao căn và khách người ấy đang giữ. Người bị
khoá phải mất mọi quyền ở sàn ấy ngay, kể cả phiên đang mở, nhưng vẫn làm được ở sàn khác mình thuộc về. Kho có hàng chục
luật theo dòng và hàm hẹp. Sửa từng chỗ thì dễ sót một chỗ, và mỗi bảng mới sau này lại phải nhớ thêm điều kiện khoá.

## Decision

- Khoá được kiểm ở hai chỗ chung của cơ sở dữ liệu:
  - `app.current_company_id()` trả trống khi người của phiên bị khoá ở sàn ấy. Mọi luật theo dòng và hàm hẹp đọc sàn qua
    hàm này nên cùng đóng theo.
  - `app.member_roles()` tự bỏ dòng đã khoá bằng chính câu đọc của nó, không gọi lồng hàm trên. Vì vậy `app.allowed()`
    trả sai cho mọi thao tác của người bị khoá.
- Không thêm luật thu hẹp riêng cho từng bảng. Phiên đang mở rơi khỏi sàn ở lần đọc phiên kế, như ca người bị xoá khỏi
  sàn của migration 002.
- Khoá theo từng sàn: người thuộc hai sàn bị khoá ở A vẫn làm ở B với đúng vai cũ.
- Migration 039 vá bốn điều lượt rà bảo mật của 038 tìm ra:
  - id người của phiên được đọc thành uuid trước khi so, nên viết hoa hay viết thường đều là cùng một người;
  - vai danh tính chỉ đọc những cột căn và khách nó cần. Cột số điện thoại của khách vẫn đọc được, vì các hàm tra số của
    022 và 028 dùng chúng;
  - các hàm khoá và bàn giao hỏi quyền trước và sau khi giữ khoá của sàn;
  - bàn giao đếm từ chính những dòng đã chuyển, trong một câu lệnh.
- Một lần bàn giao không bao giờ bị gỡ. Hoàn tác chỉ đánh dấu và giữ dòng làm lịch sử (Hỏi-D). Danh sách bàn giao xem ngay
  trên trang Bàn giao, chỉ đọc (Hỏi-E).

## Consequences

- Một bảng mới của sàn đọc sàn qua `app.current_company_id()` thì tự đóng với người bị khoá, không cần nhớ điều kiện riêng.
- Hàm nào đọc sàn bằng đường khác (không qua `current_company_id`) thì không được khoá che. Lượt rà của mỗi migration mới
  phải hỏi điều này.
- Hoàn tác vẫn trả căn và khách cho người cũ dù người ấy đã được mở khoá lại sau bàn giao. Đây là điều chủ ý: hoàn tác là
  sửa một lần bàn giao làm sai, không xét người cũ đang làm hay không. Muốn chặn thì thêm một mã từ chối ở
  `app.member_hand_over_undo`, không sửa luật khoá.
- `withCompany` là cửa duy nhất đặt `app.company_id` và `app.user_id`. Một phiên tự đặt hai giá trị ấy có thể dò xem ai bị
  khoá. Giới hạn này có từ trước 038 và ghi trong Known limits của hồ sơ.
- Số migration 039 giả định 18a gộp trước 18b. Thứ tự gộp đổi thì đánh số lại.
- Trang này mang số 0081 tới ngày 2026-12-14, khi số ấy đã được dùng ở nhánh chính cho một quyết định khác. Chú thích
  đầu tệp của ba migration đã commit (038, 039, 042) và dòng đầu của `src/modules/identity/handover.ts` còn ghi 0081;
  migration đã commit không sửa, còn tệp mã giữ nguyên để không làm cũ bằng chứng đã chấm. Đọc số ấy là trang này.
