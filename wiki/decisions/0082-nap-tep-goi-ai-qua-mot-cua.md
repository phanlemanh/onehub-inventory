---
type: decision
title: Nạp tệp gọi AI qua một cửa để đề xuất nghĩa cột
links:
  [
    wiki/decisions/0055-mo-dun-nhap-tep-dua-vao-bon-mo-dun.md,
    wiki/entities/import-template.md,
    src/modules/imports/suggest.ts,
    src/modules/imports/redact.ts,
    src/ai/column-meaning.ts,
    tests/db/nhap-excel.db.test.ts,
    tests/nap-tep-ai-ro-ri.test.ts,
  ]
sources:
  [
    "_acceptance/nap-tep-ai-de-xuat/contract.md",
    "docs/superpowers/specs/2026-12-14-nap-tep-ai-de-xuat-design.md",
    "_acceptance/nap-tep-ai-de-xuat/decisions.jsonl",
    "user, 2026-12-14 (Cổng Phạm vi của hàng NT-E «sửa» rồi «duyệt»; Gate 1.5 «Duyệt kế hoạch»)",
  ]
---

# 0082 Nạp tệp gọi AI qua một cửa để đề xuất nghĩa cột

## Status

Accepted, 2026-12-14. Chủ kho duyệt hợp đồng hàng NT-E `nap-tep-ai-de-xuat` ở Cổng Phạm vi và kế hoạch thi công ở Gate
1.5. Trang này thay câu «Không có lời gọi AI trên đường nhập» của
[0055](0055-mo-dun-nhap-tep-dua-vao-bon-mo-dun.md); luật «không AI» trong hồ sơ đã ký của hàng 11
(`_acceptance/nhap-excel/`) giữ nguyên làm sử liệu và nay được hàng NT-E thay.

## Context

Bước Ghép cột đoán nghĩa cột bằng ba tầng: mẫu nhập, từ điển tên cột, đọc giá trị. Tệp lạ (tên viết tắt, tiếng Anh, tên
rỗng) vẫn để lại nhiều cột người phải tự đoán, và nạp tệp là nút thắt của mọi việc sau nó. Quyết định G-0912-37 (09/12)
đưa AI vào MVP với điều kiện: người luôn bấm, dữ liệu người không rời máy, AI hỏng thì sản phẩm chạy như cũ.

## Decision

- Chỉ cột mà ba tầng để ngỏ được gửi (hoà hai trường, tên gần một trường, máy chưa biết, trường riêng đã ngừng, sắp thành
  trường riêng, phần đầu mã căn, vượt trần). Mỗi tệp một lời gọi, khi bước Ghép cột mở lần đầu với một cột như thế.
- Lời gửi chỉ mang tên cột, kết cục ba tầng và tối đa tám giá trị khác nhau mỗi cột. Tên cột và từng giá trị đều qua
  luật che `src/modules/imports/redact.ts` rồi cắt ở 60 ký tự: số điện thoại, dãy số tài khoản, thư, tên sau xưng hô hay
  mở đầu bằng họ Việt (viết hoa đầu chữ hay hoa cả, có dấu hay không dấu). Chọn nhầm hàng tiêu đề thì tên cột là một dòng
  dữ liệu, nên tên cột cũng phải che.
  Cột nói về người hay cách liên lạc chỉ gửi tên cột.
- Một cửa: trong `imports` và các route của nó, chỉ `src/modules/imports/suggest.ts` nhập `src/ai`, và chỉ qua
  `src/ai/column-meaning.ts` cùng lớp `llm`. Cửa `POST /api/v1/imports/suggest` dùng hành động quyền của nạp tệp, đọc cột
  và lớp riêng trong giao dịch của sàn, đóng giao dịch rồi mới gọi Claude.
- Đầu ra qua rào: trường chuẩn trong danh sách đóng trừ mã căn, không trùng cột khác; trường riêng qua `checkFieldDraft`
  (năm kiểu, 30 lựa chọn, trần 20 trường, tên trùng); hai đề xuất không cùng một trường; lý do phải có chữ, được che và
  cắt ở 160 ký tự vì màn vẽ nó; đề xuất trùng kết cục ba tầng không hiện. Trên màn, đề xuất trỏ trường mà cột khác đã
  nhận sau khi đề xuất tới thì ẩn.
- Từ chối, lỗi, quá 20 giây, sai khuôn hay máy chủ không có khoá: cửa trả danh sách rỗng, màn không báo gì. Mỗi lời gọi
  ghi đúng một dòng nhật ký gồm kết cục, số cột, số token và thời gian, không chữ nào của tệp.
- Người bấm «Đúng» thì đề xuất thành lựa chọn của người, và mẫu nhập học nó như mọi lựa chọn.

Lối đã bỏ: gửi cả bảng cho AI (lộ dữ liệu người, tốn token, và ba tầng đã chắc phần lớn cột); để AI tự áp mà không cần
người bấm (trái bất biến «người luôn bấm»); một bước xin đồng ý hay cảnh báo trước khi gửi (chủ kho bỏ ở Cổng Phạm vi).

## Consequences

- Bài «một cửa» trong `tests/db/nhap-excel.db.test.ts` thay bài «không bao giờ chạm `src/ai`»: một tệp thứ hai nhập lớp
  `llm` làm `make check` đỏ với thông điệp `second door: <tệp>`.
- `tests/nap-tep-ai-ro-ri.test.ts` dựng lời gửi từ mọi tệp thử và tệp mẫu của nạp tệp, rồi tìm mọi chuỗi dữ liệu người đã
  gieo trong `evals/nap-tep-ai/gieo.json`.
- `make eval` thêm phần nạp tệp (`evals/nap-tep-ai/run.ts`) trên bộ tệp thử bẩn, có đáp án viết tay và ngưỡng chủ kho ký.
- Giới hạn đã khai của luật che: tên chữ thường, hay tên sau xưng hô viết tắt không dấu chấm, không được che. Luật che
  dư hơn là thiếu: «Hồ Tây» hay «Lê Văn Lương» bị che như tên người.
- Chưa có: giới hạn số lần gọi theo người hay theo sàn ở máy chủ (màn chỉ hỏi một lần mỗi tệp), và trần số cột gửi
  trong một lời gọi. Hàng NT-K (PR #323) làm hai việc này; chủ kho chốt phải xong trước khi bật cho công ty khách thật.
- Biến `NAP_TEP_AI_GIA` (đường tới một tệp đề xuất giả) chỉ được đọc ngoài production, cho bài kiểm màn trên bản chạy thật.
