---
schema_version: 1
slug: bo-truong-theo-loai-hinh
feature: Đầu chủ thêm hay mở một căn và chỉ thấy các trường hợp với loại hình của căn ấy
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: DT-7
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng DT-7 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/dung-thu-1512.md#859d506e254f439774a61676481ba9d6ca1fbf88` — chưa có trang: mã LO1, mã LO2, mã LO3
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ thêm hay mở một căn và chỉ thấy các trường hợp với loại hình của căn ấy

Vì sao: Issue #327 mục 3, chủ kho nêu 15/12: mọi loại hình dùng chung một bộ trường, trong khi các hệ thống tin rao thường tách

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: màn Thêm căn và hồ sơ căn đọc cùng một bộ trường theo loại hình từ mô hình; căn hộ không hiện trường của thấp tầng và ngược lại; máy điền loại hình khi dự án hay dãy đã biết, người sửa được; đổi loại hình không làm mất giá trị đã nhập; căn chưa rõ loại hình vẫn thêm và mở được; mức đủ tính theo bộ trường của loại» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: màn Thêm căn và hồ sơ căn đọc cùng một bộ trường theo loại hình từ mô hình; căn hộ không hiện trường của thấp tầng và ngược lại; máy điền loại hình khi dự án hay dãy đã biết, người sửa được; đổi loại hình không làm mất giá trị đã nhập; căn chưa rõ loại hình vẫn thêm và mở được; mức đủ tính theo bộ trường của loại
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: màn Thêm căn và hồ sơ căn đọc cùng một bộ trường theo loại hình từ mô hình; căn hộ không hiện trường của thấp tầng và ngược lại; máy điền loại hình khi dự án hay dãy đã biết, người sửa được; đổi loại hình không làm mất giá trị đã nhập; căn chưa rõ loại hình vẫn thêm và mở được; mức đủ tính theo bộ trường của loại» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
