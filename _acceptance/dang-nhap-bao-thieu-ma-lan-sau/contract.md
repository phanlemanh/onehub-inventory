---
schema_version: 1
feature: Màn đăng nhập — câu báo mã thiếu số không theo sang bước nhập mã mới
slug: dang-nhap-bao-thieu-ma-lan-sau
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: machine-cleared
design_doc: docs/superpowers/specs/2026-12-03-dang-nhap-bao-thieu-ma-lan-sau-design.md
veto_state: mo
veto_opened_at: 2026-12-03
approved_by:
approved_at:
---

# Acceptance Contract: dang-nhap-bao-thieu-ma-lan-sau

## Context

Mục Ngoài-3 của hồ sơ `ap-quyet-dinh-thiet-ke-0312` (PR #168): sau khi bấm «Đăng nhập» với mã chưa đủ số rồi xin mã
mới, bước nhập mã mới hiện sẵn câu đỏ «Mã gồm 6 chữ số…» dù chưa gõ gì, và gợi ý nhập mã bị che. Chủ kho chọn «mở hợp
đồng mới» ở Cổng Bằng chứng ngày 03/12/2026. Lỗi chỉ có trên nhánh của PR #168, nên PR của vòng này nhắm vào nhánh ấy.

Source input: prompt — phiên giám sát giao việc ngày 03/12/2026, trích mục Ngoài-3 của
`_acceptance/ap-quyet-dinh-thiet-ke-0312/review-findings.md`.

## Criteria

- AC-1: Given người ở bước nhập mã đã bấm «Đăng nhập» với mã chưa đủ số và câu đỏ đang hiện, When người bấm «Gửi mã mới» và mã mới gửi được, Then bước nhập mã hiện ô trống, gợi ý «Gõ hoặc dán 6 chữ số trong thư.», không câu đỏ nào, ô không bị đánh dấu sai; người đăng nhập được bằng mã mới. (cross-layer)
- AC-2: Given người ở bước nhập mã đã bấm «Đăng nhập» với mã chưa đủ số và câu đỏ đang hiện, When người bấm «Dùng email khác» rồi gửi mã lại, Then bước nhập mã mới hiện như AC-1; người đăng nhập được bằng mã mới. (cross-layer)
- AC-3: Given bước nhập mã mới sau AC-1, When người bấm «Đăng nhập» với mã chưa đủ số, Then câu đỏ «Mã gồm 6 chữ số…» hiện lại và không gửi gì (luật của PR #168 giữ nguyên); và «Gửi mã mới» mà lỗi — máy chủ lỗi hay quá số lần — thì giữ số đã gõ cùng câu đỏ.
- AC-4: Given người đã bấm «Đăng nhập» với mã thiếu, rồi gõ đủ mã và vào màn «chưa thuộc sàn», When người bấm «Dùng email khác» rồi gửi mã lại, Then bước nhập mã mới hiện như AC-1.

## Vai × Màn

Hợp đồng không khai màn sản phẩm: vòng chỉ trả bước nhập mã của màn đăng nhập (`sign-in`) về hình đã duyệt ở PR #168,
không đổi họ, hướng hay khối của màn nào, nên không có tệp chứng minh màn để dựng lại. Vòng không đổi vai nào vào màn
nào: đăng nhập mở cho mọi người chưa vào, như hôm nay.

## Coverage

Bỏ quét không gian tiêu chí: lỗi một chiều (cờ không tắt), ba lối dẫn tới bước nhập mã mới đã kể đủ từ mã — xem dòng
`descope` «bỏ coverage-scan» trong `decisions.jsonl` và dòng thay nó. Trục kiểm: lối tới bước mới {Gửi mã mới · Dùng
email khác ở bước mã · Dùng email khác ở màn «chưa thuộc sàn»} × kết quả gửi {thành công · máy chủ lỗi · quá số lần}.
Khổ {360 · 414 · 1024 · 1440} chỉ đo ở lối thành công của hai lối đầu (E2); các ô lỗi và lối «chưa thuộc sàn» đo ở
lớp mã (E1) — dòng `descope` «ô lỗi chỉ ở lớp mã» trong sổ.

## Out of scope

- Đổi chữ của câu đỏ, gợi ý hay các nút.
- Luật «nút gửi luôn bấm được» ở năm nút gửi khác của PR #168.
- Mã của `src/modules/identity/` (vùng T3).

## Notes

- Ba mục Ngoài khác của PR #168 đã ghi Known limits ở hồ sơ ấy, không thuộc vòng này.
- Ngoài-1 (máy định tuyến 2026-12-03, đề xuất S4 known-limits): Người dùng không gặp gì ở màn đăng nhập. Chỉ là bản ghi chứng minh lỗi từng tồn tại trước khi sửa có kèm một dòng báo lỗi của khâu kiểm, nên người đọc hồ sơ phải tự giải thích. — `_acceptance/dang-nhap-bao-thieu-ma-lan-sau/evidence/e2e-do-truoc-khi-sua.txt`
- Ngoài-2 (máy định tuyến 2026-12-03, đề xuất S4 known-limits): Người đăng nhập không bị ảnh hưởng. Chỉ là ảnh trong hồ sơ nghiệm thu không còn đúng là ảnh đã dùng để cho đạt, nên người soát lại có thể thấy hình hơi khác. — `_acceptance/dang-nhap-bao-thieu-ma-lan-sau/evals.yaml` Đã sửa trước lượt 3 (commit 827c0333 và 9d171d48); lượt 3 chấm trên bản đã sửa, mục mang sang theo lệ của bộ chấm.
- Ngoài-3 (máy định tuyến 2026-12-03, đề xuất S4 known-limits): Người đăng nhập không bị ảnh hưởng. Hồ sơ nói bài kiểm tra đã đỏ trước khi sửa, nhưng bản ghi là của bản nháp cũ và chỉ chạy một khổ màn hình, nên chưa chứng minh trọn vẹn. — `_acceptance/dang-nhap-bao-thieu-ma-lan-sau/evals.yaml` Đã sửa trước lượt 3 (commit 827c0333 và 9d171d48); lượt 3 chấm trên bản đã sửa, mục mang sang theo lệ của bộ chấm.
