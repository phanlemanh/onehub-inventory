---
type: decision
title: Số đo tốc độ của người dùng thật nằm ở module riêng, ứng dụng chỉ ghi, lệnh số đo đọc bằng quyền chủ
links:
  [
    wiki/entities/web-vital-sample.md,
    ontology/entities/WebVitalSample.yaml,
    db/migrations/051_so_do_toc_do.sql,
  ]
sources:
  [
    "_acceptance/cwv-nguoi-dung-that/design.md",
    "_acceptance/cwv-nguoi-dung-that/decisions.jsonl (Hỏi-1 d-20261217T111506Z-9, Hỏi-2 d-20261217T111506Z-10, Hỏi-3 d-20261217T111744Z-23)",
    "user, 2026-12-17 (Cổng Phạm vi hàng 20a «duyệt» — theo bốn khuyến nghị; Cổng 1.5 «duyệt kế hoạch»)",
  ]
---

# 0086 Số đo tốc độ của người dùng thật nằm ở module riêng, ứng dụng chỉ ghi, lệnh số đo đọc bằng quyền chủ

## Status

Accepted, 2026-12-17. Chủ kho duyệt Cổng Phạm vi và Cổng 1.5 của hàng 20a `cwv-nguoi-dung-that`. Số trang chọn lúc làm
(0084 đang được giữ ở nhánh khác); gộp sau một trang cùng số thì đánh số lại.

## Context

Bản ra mắt cần số tốc độ (LCP, INP, CLS ở p75) đến từ người dùng thật của từng sàn (mã R2, `docs/design-standard-proposal.md`).
Số phải đi theo sàn, không mang người, và lệnh số đo của đợt (`make so-do`, hàng 20) phải đọc được. Chưa module nào giữ
loại dữ liệu vận hành này.

## Decision

- Module mới `metrics` giữ `WebVitalSample`, chỉ phụ thuộc `identity` (cửa thao tác và `withCompany`). Không đặt vào
  `workspace`: module ấy là hàng đợi Hôm nay và điều hướng (Hỏi-1).
- Thao tác `recordWebVitals` cho cả bốn vai, phạm vi sàn. Bảng `web_vital_samples` có luật theo dòng ép buộc như mọi bảng
  của sàn; vai API chỉ được `insert`, khi `app.allowed('recordWebVitals')` có ô. Không cấp quyền đọc, sửa, xoá.
- Mỗi số mang mã màn và khổ máy từ danh sách đóng (Hỏi-2); không người, không đường dẫn, không chữ của màn.
- Lệnh số đo đọc p75 (`percentile_disc(0.75)`, Hỏi-4) và số lần đo theo sàn bằng quyền chủ cơ sở dữ liệu trong giao dịch
  chỉ đọc, như hàng 20 đọc các bảng của nó (Hỏi-3, chạm SP-1, chủ kho chọn). Ứng dụng vẫn đi một cửa.
- Trình duyệt gửi mỗi lần tải trang nhiều nhất một lô, khi trang ẩn lần đầu; gửi hỏng thì bỏ, màn không đổi.

## Consequences

- Trang vận hành đọc số (mã L9) sau này cần một thao tác đọc mới và luật đọc riêng; hôm nay ứng dụng không đọc bảng này.
- Không xoá mẫu cũ và không giới hạn số lần gửi: bảng lớn dần, và một người gửi dồn chỉ lệch số của chính sàn mình.
- Người thuộc hai sàn đổi sàn ở thẻ khác trước khi thẻ cũ ẩn thì lô của thẻ cũ ghi vào sàn mới (ngoài phạm vi, đã ghi).
- Thêm một bảng mà lệnh số đo đọc bằng quyền chủ là một lời mở SP-1 riêng, phải qua chủ kho như Hỏi-3.
