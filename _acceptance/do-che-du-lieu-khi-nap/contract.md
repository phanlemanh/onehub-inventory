---
schema_version: 1
feature: Bài đo tốc độ nạp tệp đỏ khi luật che dữ liệu cá nhân thôi chạy, và có một ca chứng ô mang số điện thoại không bị gộp nhóm
slug: do-che-du-lieu-khi-nap
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [api]
status: implemented
approved_by: Phan Le Manh
approved_at: 2026-12-22
design_doc: _acceptance/do-che-du-lieu-khi-nap/design.md
---

# Acceptance Contract: do-che-du-lieu-khi-nap

## Context

Mục Ngoài-6 của hàng 18d (`nhan-can-va-doi-nguoi-giu`), chủ kho chọn «mở hợp đồng mới» ở Cổng Bằng chứng ngày
21/12. Ca «the redaction rule runs once per spelling a question looks up, not once per cell» của
`tests/nhap-tep-gia-tri-nhom-toc-do.test.ts` chỉ so hai số đếm với nhau, nên vẫn xanh khi bước đọc tệp thôi gọi luật
che (0 = 0). Hàng này chỉ sửa tệp bài kiểm; luật che và bước đọc tệp không đổi.

Câu của mục Ngoài-6, nguyên văn (`_acceptance/nhan-can-va-doi-nguoi-giu/review-findings.md`): «Bài kiểm tốc độ khi nạp
tệp có thể vẫn xanh dù việc che dữ liệu cá nhân đã ngừng chạy. Nếu có lỗi như vậy, thông tin người có thể lộ ra mà bài
kiểm không báo.» Lời hứa của hàng là bài kiểm đỏ khi luật che thôi chạy. Ở bước đọc tệp, luật che quyết ô nào có thể
mang dữ liệu cá nhân, và ô ấy không vào nhóm nào; chữ gốc vẫn hiện cho người nạp, vì đó là tệp của chính họ. Dấu che
`[SĐT]` chỉ áp khi dữ liệu rời máy. Vì vậy ca dương đo việc ô không bị gộp, không đo dấu che.

## Criteria

- AC-1: Given bước đọc tệp đọc một tệp 500 dòng và một tệp 2000 dòng cùng khuôn, When luật che không chạy lần nào ở cả
  hai tệp, Then ca đếm của tệp bài kiểm đỏ với lời ghim «redaction never ran»; và khi luật che chạy cùng số lần ở hai
  tệp, nhiều hơn 0 lần, ca đếm xanh. Lời ghim cũ «redaction runs on every cell of the file» giữ nguyên cho trường hợp số
  lần tăng theo số dòng.
- AC-2: Given một tệp 500 dòng và một tệp 2000 dòng có một ô loại căn ghi `0900 000 012`, When bước đọc tệp đọc từng
  tệp, Then ở cả hai cỡ ô ấy có câu hỏi riêng, không vào nhóm cách viết nào và không có nút trả lời chung; và số lần
  gọi luật che bằng nhau ở hai cỡ, nhiều hơn 0.
- AC-3: Given chính bộ dựng tệp của AC-1 và AC-2, When luật che bị tắt (bản giả trả nguyên chữ và không đếm), Then phép
  kiểm của AC-1 báo đúng «redaction never ran» và phép kiểm của AC-2 báo đúng «personal cell grouped»; với số lần gọi
  tăng theo số dòng, phép kiểm của AC-1 báo đúng «redaction runs on every cell of the file»; với bảng không có câu hỏi
  cho ô số điện thoại, phép kiểm của AC-2 báo đúng «personal cell not asked». Mỗi lời ghim có chiều đỏ trên cùng bộ
  dựng, trong cùng tệp, và mỗi phép kiểm trả «không lỗi» khi công tắc tắt lại.
- AC-4: Given bộ đo của hồ sơ chạy tệp bài kiểm, When tệp có ít hơn hay nhiều hơn sáu ca đạt, hay một trong sáu tên đã
  ghim không có ca đạt (bị đổi tên, bị bỏ qua, bị xoá), Then bộ đo đỏ và nêu tên thiếu.
- AC-5: Given nhánh của hàng so với nhánh chính, When liệt kê các tệp đổi, Then chỉ có
  `tests/nhap-tep-gia-tri-nhom-toc-do.test.ts` và tệp trong `_acceptance/do-che-du-lieu-khi-nap/`; `src/` không đổi
  dòng nào. Khi nhánh đã gộp một commit của nhánh chính mà bản `origin/main` của máy chấm chưa có, bộ đo đỏ với lời
  riêng «DO vung: origin/main cũ hơn nhánh» thay vì kể tệp của nhánh chính.

## Coverage

Bỏ quét không gian tiêu chí: bài toán một chiều (một ca đo thiếu đối chứng, cách sửa đã nêu trong mục Ngoài-6), xem
dòng «bỏ coverage-scan» trong sổ quyết định.

## Out of scope

- Không sửa luật che (`src/modules/imports/redact.ts`) hay bước đọc tệp (`src/modules/imports/table.ts`).
- Không thêm bài đo dấu che `[SĐT]` khi dữ liệu rời máy: đã có bài kiểm rò rỉ riêng (`tests/nap-tep-ai-ro-ri.test.ts`).
- Không sửa hai ca E3 «không được nhớ» thiếu đối chứng (Ngoài-7 của 18d, chủ kho đã chọn ghi Known limits).
- Không sửa các mục Ngoài-13, Ngoài-15, Ngoài-16 của 18d: mỗi mục một hàng riêng của dãy U.

## Notes
