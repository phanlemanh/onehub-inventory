---
type: decision
title: Thấp tầng vào MVP (thay phần «MVP chỉ làm căn hộ» của 0020)
links:
  [
    wiki/decisions/0020-linked-sample-data-ocean-park.md,
    docs/plan/lo-trinh.json,
    docs/plan/pham-vi-nap-tep-1.md,
  ]
sources:
  [
    "user, 2026-12-09 (qua phiên thảo luận Nạp tệp, sổ đợt G-0912-38)",
    "docs/tri-thuc/raw/2026-12-09-nap-tep/loi-chu-kho.md",
  ]
---

# 0076 Thấp tầng vào MVP

## Status

Accepted, 2026-12-09. Chủ kho ký ở phiên giám sát đợt studio, nguyên văn: «ký quyết định 0076». Người quyết: Phan Le Manh · Ngày: 2026-12-09

Trang này thay phần «MVP vẫn chỉ làm căn hộ […] thấp tầng chờ điều kiện mở của mục H6» trong Consequences của 0020. Trang
0020 giữ nguyên; các phần khác của nó vẫn đứng.

## Context

0020 dựng dữ liệu mẫu trên các toà căn hộ và để thấp tầng chờ mục hoãn H6, mở lại «khi có sàn cần bán thấp tầng trong đợt
đang mở».

Ngày 09/12/2026 chủ kho nạp thử bảng hàng thật đầu tiên của một sàn. Tệp có khoảng 1.500 căn, tất cả là thấp tầng (liền kề,
shophouse, song lập, tứ lập). Không có thấp tầng thì sàn ấy nạp được tệp nhưng mọi căn thành căn chờ khớp, và Bảng hàng
không lọc được theo dãy hay phân khu của thấp tầng. Điều kiện mở lại của H6 đã đủ.

Lời chủ kho, nguyên văn theo phiên thảo luận: «Mở thấp tầng trong MVP».

## Decision

- Thấp tầng vào MVP. Mục hoãn H6 mở lại thành hai hàng của đợt `nap-tep-1`: NT-F (khái niệm) và NT-G (danh mục và Bảng
  hàng).
- Các khái niệm thấp tầng vào lõi, không thành trường riêng của sàn: số tầng (RESO `StoriesTotal`), hoàn thiện, vị trí lô,
  loại hình liền kề, song lập, tứ lập, shophouse (đối chiếu RESO `PropertySubType`). Khái niệm RESO không có thì glossary
  ghi là của ta. Không mượn tên RESO sai nghĩa: hoàn thiện không phải `Furnished`.
- Danh mục dùng chung có dãy và căn thấp tầng. Mã căn thấp tầng có dạng dãy-số, không có tầng.
- Phạm vi chi tiết của NT-G do Cổng Phạm vi của hàng ấy định.

## Consequences

- Hàng NT-F đổi ontology nên chủ kho soi trước khi gộp.
- Dữ liệu mẫu theo 0020 có thể thêm thấp tầng của các dự án công khai, vẫn mang nhãn MAU. Việc này do Cổng Phạm vi của NT-G
  quyết.
- Hàng NT-C và NT-D của Nạp tệp dùng kết quả của NT-G khi có, nhưng không chờ nó.
- Mục hoãn H6 trên lộ trình chỉ còn giữ mã L6 cho bảng phủ của đợt `mvp-dot-1`.
