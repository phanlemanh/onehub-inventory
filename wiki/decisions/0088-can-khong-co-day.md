---
type: decision
title: Căn thấp tầng không thuộc dãy nào vẫn vào danh mục, đứng ở phân khu hoặc dự án
links:
  [
    wiki/entities/unit.md,
    ontology/entities/Unit.yaml,
    db/migrations/068_can_khong_co_day.sql,
    src/modules/catalog/catalog-file.ts,
    src/modules/catalog/resolve.ts,
  ]
sources:
  [
    _acceptance/ma-can-khong-co-day/contract.md,
    _acceptance/ma-can-khong-co-day/design.md,
    docs/superpowers/plans/2026-12-22-ma-can-khong-co-day.md,
    "user, 2026-12-22 (Cổng Phạm vi «Duyệt DT-9 theo khuyến nghị», kế hoạch «Duyệt theo khuyến nghị»)",
  ]
---

# 0088 Căn thấp tầng không thuộc dãy nào vẫn vào danh mục, đứng ở phân khu hoặc dự án

## Status

Accepted, 2026-12-22. Chủ kho duyệt Cổng Phạm vi và kế hoạch thi công của hàng DT-9 (`ma-can-khong-co-day`) cùng ngày.

## Context

Từ hàng 7d mọi căn của danh mục phải thuộc một toà hay một dãy. Có dự án thấp tầng không chia dãy: mã căn là một chuỗi
trọn, không có phần nào là dãy. Căn của dự án ấy không vào được danh mục, nên không tra được bằng mã và căn chờ của sàn
không khớp được. Chủ kho hỏi thêm: phần lớn nhà phố ngoài thị trường cũng không có dãy, vậy có nên coi dãy là bắt buộc.

## Decision

- Dự án, phân khu, dãy là các cấp quy hoạch, có thì ghi. Căn thấp tầng hay đất được trống dãy và đứng ở cấp sâu nhất đã
  biết. Căn hộ luôn có toà. Danh mục trả lời «căn này có dãy không», không phải khuôn chữ của mã.
- Không sinh dãy ẩn và không thêm khuôn đọc mã. Mã của căn không dãy được so nguyên chữ, trong đúng một dự án.
- Khoá ngoại của căn trỏ thẳng tới dự án và tới phân khu của dự án ấy, vì khoá đi qua dãy không còn giữ được căn không dãy.
- Hàng này chỉ làm nhà trong dự án. Nhà ngoài dự án nhận biết bằng địa chỉ, là dữ liệu riêng của từng sàn và là một hàng
  riêng. Mã viết ở hàng này không được hỏng khi gặp căn chưa rõ dự án.

## Consequences

- Màn nào nhóm hay mở theo toà thì với căn không toà dùng phân khu, không có thì dự án.
- `buildingName` vắng ở căn danh mục không dãy; ở tin rao nó vẫn là chữ rỗng, như căn chờ chưa ghi toà.
- Muốn một dự án đã nạp không dãy chuyển sang có dãy thì phải có một lần nạp sửa riêng: lần nạp thường giữ nguyên căn đã có
  và báo là khác.

## Alternatives

- Sinh một dãy ẩn cho mỗi phân khu: cây nơi chốn, nhóm và bộ lọc sẽ hiện một dãy không có thật.
- Thêm khuôn đọc mã cho từng dự án: mã cũ có thể đọc ra kết quả khác, và mỗi dự án mới lại thêm một khuôn.
- Đưa mã thô vào cột tên dãy: hồ sơ và tin gửi khách sẽ hiện mã căn ở chỗ tên dãy.
