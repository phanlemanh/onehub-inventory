---
schema_version: 1
feature: Bài đo tốc độ nạp tệp đỏ khi luật che dữ liệu cá nhân thôi chạy, và có một ca chứng ô mang số điện thoại không bị gộp nhóm
slug: do-che-du-lieu-khi-nap
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [api]
status: signed-off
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

- Ngoài-1 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Người dùng sản phẩm không gặp gì. Người chấm đọc hồ sơ sẽ thấy một bước tự kiểm được mô tả nhưng không chạy được như đã viết, và có thể tưởng việc bỏ qua ca đã được thử là đỏ. — `_acceptance/do-che-du-lieu-khi-nap/evals.yaml`
- Ngoài-2 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Khi phần đọc tệp hay che dữ liệu cá nhân được sửa sau này, hai phép kiểm của hồ sơ này có thể vẫn hiện kết quả đạt cũ mà không chạy lại. — `_acceptance/do-che-du-lieu-khi-nap/evals.yaml`
- Ngoài-3 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Người dùng sản phẩm không gặp gì. Người trong nhóm sẽ không thấy việc này trong sổ ghi chép của kho, trừ khi nó được ghi ở một lượt thay đổi khác. — `_acceptance/do-che-du-lieu-khi-nap/rang/vung.mjs`
- Ngoài-4 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Người dùng sản phẩm không gặp gì. Người chấm làm theo mô tả sẽ gặp lỗi hoặc tin rằng một đường kiểm đã được thử trong khi chưa. — `_acceptance/do-che-du-lieu-khi-nap/evals.yaml`
- Ngoài-5 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Nếu sau này có ai dời một tệp của sản phẩm vào thư mục hồ sơ, phép kiểm giới hạn phạm vi có thể không báo. Lần thay đổi này không có việc dời nào như vậy. — `_acceptance/do-che-du-lieu-khi-nap/rang/chay.sh`
- Ngoài-6 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Nếu phần đếm kết quả sau này hỏng và tính cả ca bị bỏ qua là đạt, bước tự kiểm sẽ không phát hiện. Người dùng sản phẩm không thấy khác gì. — `_acceptance/do-che-du-lieu-khi-nap/rang/chay.sh`
- Ngoài-7 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Phép kiểm tốc độ về cách viết riêng của công ty có thể vẫn báo đạt dù phần đó không còn được đo. Nếu nạp tệp chậm đi vì chỗ này, sẽ không có cảnh báo. — `tests/nhap-tep-gia-tri-nhom-toc-do.test.ts`
- Ngoài-8 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Người dùng sản phẩm không gặp gì. Một số tình huống như thừa ca hay ca bị bỏ qua chưa được thử riêng, nên nếu phần đếm bị sửa hỏng ở đó thì không ai được báo. — `_acceptance/do-che-du-lieu-khi-nap/rang/chay.sh`
- Ngoài-9 (máy định tuyến 2026-12-22, đề xuất S4 known-limits): Người dùng sản phẩm không gặp gì. Cảnh báo dành cho máy chấm dùng bản nhánh chính đã cũ mới được thử một phần, nên nếu nó hỏng thì có thể không ai biết. — `_acceptance/do-che-du-lieu-khi-nap/rang/chay.sh`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-23:
  - Ngoài-1: Người dùng sản phẩm không gặp gì. Người chấm đọc hồ sơ sẽ thấy một bước tự kiểm được mô tả nhưng không chạy được như đã viết, và có thể tưởng việc bỏ qua ca đã được thử là đỏ.
  - Ngoài-2: Khi phần đọc tệp hay che dữ liệu cá nhân được sửa sau này, hai phép kiểm của hồ sơ này có thể vẫn hiện kết quả đạt cũ mà không chạy lại.
  - Ngoài-3: Người dùng sản phẩm không gặp gì. Người trong nhóm sẽ không thấy việc này trong sổ ghi chép của kho, trừ khi nó được ghi ở một lượt thay đổi khác.
  - Ngoài-4: Người dùng sản phẩm không gặp gì. Người chấm làm theo mô tả sẽ gặp lỗi hoặc tin rằng một đường kiểm đã được thử trong khi chưa.
  - Ngoài-5: Nếu sau này có ai dời một tệp của sản phẩm vào thư mục hồ sơ, phép kiểm giới hạn phạm vi có thể không báo. Lần thay đổi này không có việc dời nào như vậy.
  - Ngoài-6: Nếu phần đếm kết quả sau này hỏng và tính cả ca bị bỏ qua là đạt, bước tự kiểm sẽ không phát hiện. Người dùng sản phẩm không thấy khác gì.
  - Ngoài-7: Phép kiểm tốc độ về cách viết riêng của công ty có thể vẫn báo đạt dù phần đó không còn được đo. Nếu nạp tệp chậm đi vì chỗ này, sẽ không có cảnh báo.
  - Ngoài-8: Người dùng sản phẩm không gặp gì. Một số tình huống như thừa ca hay ca bị bỏ qua chưa được thử riêng, nên nếu phần đếm bị sửa hỏng ở đó thì không ai được báo.
  - Ngoài-9: Người dùng sản phẩm không gặp gì. Cảnh báo dành cho máy chấm dùng bản nhánh chính đã cũ mới được thử một phần, nên nếu nó hỏng thì có thể không ai biết.
