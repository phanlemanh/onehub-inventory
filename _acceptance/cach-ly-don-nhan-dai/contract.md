---
schema_version: 1
feature: Bài cách ly hai lượt chỉ dọn và chỉ kiểm cơ sở nháp của chính nó — nhãn dài mang dấu tiến trình, mọi cơ sở bài tạo được xoá kể cả khi bộ chạy không từ chối nhãn dài và không tự dọn, cơ sở của lượt khác không bị đụng
slug: cach-ly-don-nhan-dai
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tests]
status: signed-off
veto_state: mo
veto_opened_at: 2026-12-14T14:58:00Z
approved_by:
approved_at:
design_doc: _acceptance/cach-ly-don-nhan-dai/design.md
---

# Acceptance Contract: cach-ly-don-nhan-dai

## Context

Ngày 08/12 một cơ sở nháp `cach_ly_` + 55 chữ `a` sót trên Postgres làn C. Nó làm lượt ghim lại của hồ sơ
`migrate-doc-so-duoi-tai` đỏ ở E2 (sổ `migrate-doc-so-duoi-tai#d-20261208T122038Z-36`) và giám sát phải xoá tay. Cơ sở
ấy do ca nhãn dài của `tests/db/cach-ly-hai-luot.db.test.ts` tạo khi chạy với bộ chạy cách ly của commit gốc (chưa từ
chối nhãn dài, Postgres cắt tên còn 63 ký tự): ca dùng nhãn cố định và không dọn cơ sở mang nhãn ấy. Ca `nhan-vua-dai`
cùng dáng. Bước `afterAll` lọc bằng `LIKE 'cach_ly_t<pid>%'`, nên còn khớp cả cơ sở của tiến trình có pid dài hơn.

Source input: phiên giám sát «Resume dispatch» giao hàng `cach-ly-don-nhan-dai` cho dãy C; yêu cầu C-20, duyệt
2026-12-14T14:22Z: dọn trong `finally` của hai ca, `afterAll` dọn theo tiền tố nhãn dài, có ca chiều đỏ, vùng chỉ tệp
bài và hồ sơ này.

## Acceptance Criteria

- **AC-1** — Given trên làn đã có sẵn một cơ sở `cach_ly_` + 55 chữ `a` do một lượt khác để lại, When chạy ca
  `ten-co-so-nhap` với bộ chạy cách ly hiện tại, Then ca xanh (nhãn dài mang dấu `t<pid>` nên phép kiểm «còn cơ sở mang
  nhãn dài» không khớp cơ sở của lượt khác) và cơ sở đặt sẵn vẫn còn sau ca — bài không xoá cơ sở không phải của nó.
- **AC-2** — Given một bộ chạy cách ly không từ chối tên quá 63 ký tự và không tự dọn khi thoát hay bị dừng, When chạy
  ca `ten-co-so-nhap` và ca `nhan-vua-dai` với bộ chạy ấy, Then sau lượt vitest không còn cơ sở `cach_ly_*` nào mà lượt ấy
  tạo (danh sách `cach_ly_%` trên làn sau bằng trước) — gồm cơ sở nhãn dài bị cắt tên, cơ sở nhãn 25 chữ `b` và cơ sở
  của bước không nhãn bị dừng.
- **AC-3** — Given hàm chọn tên cần xoá mà mọi lần dọn của tệp đi qua, với dấu `t123` và lượt không nhãn pid `456`,
  When xét ma trận 11 tên viết trước, Then nhận đúng bốn tên (`cach_ly_t123_lanh`, `cach_ly_t123` + chữ `a` tới 63 ký tự,
  `cach_ly_t123d_lanh`, `cach_ly_p456_lanh`) và từ chối bảy tên (`cach_ly_t1234_lanh`, `cach_ly_t12_lanh`,
  `cach_ly_p4567_lanh`, `cach_ly_p45_lanh`, `cach_ly_lanh`, `cach_ly_` + 55 chữ `a`, `cachxlyxt123_lanh`); ma trận khai
  đúng 11 dòng.
- **AC-4** — Given bộ chạy cách ly hiện tại, When chạy cả tệp bài theo chiều xanh, Then thoát 0 với đủ các ca như trước
  (E1–E4, `co-so-sot-khong-phien`, `nhan-vua-dai`, `so-phien-khong-doc-duoc`) và ca mới `ten-cua-minh`; và với bộ chạy
  không từ chối tên dài, ca `ten-co-so-nhap` đỏ với lời `ten-co-so-nhap: tên quá 63 ký tự không bị từ chối` — bài vẫn phân biệt được
  bộ chạy hỏng.

## Coverage

Bỏ quét bằng skill (sổ: «bỏ coverage-scan»); không gian kê thẳng, ba trục:

| Trục | Giá trị | AC |
|---|---|---|
| Cơ sở thuộc về ai | của tệp, có nhãn `t<pid>…` · của tệp, lượt không nhãn `p<pid con>_` · của tiến trình khác pid dài hơn · sót của lượt trước, tên cũ cố định · tên khớp `LIKE` mà không khớp chữ | AC-2, AC-3 · AC-2, AC-3 · AC-3 · AC-1, AC-3 · AC-3 |
| Bộ chạy cách ly | hiện tại (từ chối, tự dọn) · không từ chối, không tự dọn | AC-1, AC-4 · AC-2, AC-4 |
| Ca tạo cơ sở nhãn dài | `ten-co-so-nhap` bước 3 (60 ký tự) · `nhan-vua-dai` (25 ký tự) | AC-1, AC-2 · AC-2 |

## Out of scope

- `db/scripts/cach-ly.sh`: bộ chạy hiện tại đã từ chối tên quá 63 ký tự và tự dọn; vòng này không sửa nó.
- Cơ sở nháp sót của lượt khác hay của các lượt trước trên các làn (gồm `cach_ly_lanh` của bộ chạy đời cũ): bài không xoá
  cơ sở không phải của nó; dọn chúng là việc tay hoặc một hàng riêng.
- Chiều đỏ của `_acceptance/migrate-doc-so-duoi-tai/rang/chay.sh` nay chép bộ chạy của gốc đã có bản sửa nên không còn
  đỏ; câu `expected` của E2 ở hồ sơ ấy vẫn ghi «nhãn 60 chữ 'a'» trong khi nhãn nay mang dấu `t<pid>` — hồ sơ đã ký,
  không thuộc vùng hàng này.
- Tiến trình vitest bị giết cứng (SIGKILL) trước `afterAll`: cơ sở của bước không nhãn bị dừng còn lại; dọn trong ca chỉ
  thu hẹp cửa ấy.

## Notes

- Dọn trong ca (`finally`) và lưới cuối tệp (`afterAll`) không đo tách: bản sao chỉ bỏ dọn trong ca vẫn xanh ở AC-2 vì
  lưới bắt được — đúng thiết kế lưới; AC-2 đỏ khi bỏ cả hai.
- Postgres đo: mỗi eval một Postgres dùng-rồi-bỏ của riêng nó (Docker), không trên làn đang dùng của dãy nào.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-15:
  - Ngoài-1: Công cụ chấm của hồ sơ có thể gỡ khoá của một lượt chấm khác khi nó thoát sớm mà chưa giữ khoá.
  - Ngoài-2: Một chiều đỏ của phép kiểm thứ nhất vẫn báo đạt khi cơ sở dữ liệu thử chết giữa chừng.
  - Ngoài-3: Một lượt chấm bị dừng cứng để lại khoá và cơ sở dữ liệu thử tới 30 phút, có thể làm lượt sau chờ quá hạn.
  - Ngoài-4: Chiều xanh của phép kiểm thứ hai có thể đạt khi bài thử hỏng trước lúc tạo cơ sở nào.
  - Ngoài-5: Trên máy quá tải, bài thử có thể báo sai lý do khi chỉ hết 60 giây chờ.
  - Ngoài-6: Chiều xanh của phép kiểm thứ tư chỉ thấy tên các ca, không thấy từng ca đã qua.
  - Ngoài-7: Chiều xanh của phép kiểm thứ hai chỉ khẳng định không có tên mới, thiếu đối chứng trong cùng lượt.
