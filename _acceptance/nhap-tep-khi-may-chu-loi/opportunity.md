---
schema_version: 1
slug: nhap-tep-khi-may-chu-loi
feature: Trưởng nhóm nhập tệp và được báo rõ khi máy chủ lỗi hay mất mạng lúc tải danh sách đầu chủ, màn nhập tệp không sập và thử lại được
owner: phanlemanh@gmail.com
stage: discovery              # discovery | decided | archived
decision:         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 11a
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 11a của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`

Trưởng nhóm nhập tệp và được báo rõ khi máy chủ lỗi hay mất mạng lúc tải danh sách đầu chủ, màn nhập tệp không sập và thử lại được

Vì sao: Chủ kho 2026-11-29 ở Cổng Bằng chứng của hàng 3h «Tin rao giữ giá trị riêng» chọn «mở hợp đồng mới» cho mục Ngoài-16 (`_acceptance/tin-rao-giu-gia-tri-rieng/decisions.jsonl` d-20261129T074333Z-71, Manh Phan): «Wizard crashes when the list-agents request fails: the error body is set as the agent list». Khi máy chủ lỗi lúc tải danh sách đầu chủ, màn nhập tệp có thể sập ở bước cuối; mất mạng thì danh sách trống mà không báo gì. Không mất dữ liệu vì chưa nhập xong. Tách khỏi Ngoài-17 vì khác cửa: đây là lời gọi máy chủ, Ngoài-17 là phần đọc tệp ở trình duyệt (hàng 11b)

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Tải danh sách đầu chủ trả lỗi máy chủ thì màn nhập tệp báo lỗi ngay tại bước ấy kèm Thử lại, không sập; mất mạng thì báo cần mạng, không hiện danh sách trống; thử lại thành công thì đi tiếp mà không mất các bước đã làm» chưa?
- Kết quả nào là SỐNG: [đề xuất] Tải danh sách đầu chủ trả lỗi máy chủ thì màn nhập tệp báo lỗi ngay tại bước ấy kèm Thử lại, không sập; mất mạng thì báo cần mạng, không hiện danh sách trống; thử lại thành công thì đi tiếp mà không mất các bước đã làm
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Tải danh sách đầu chủ trả lỗi máy chủ thì màn nhập tệp báo lỗi ngay tại bước ấy kèm Thử lại, không sập; mất mạng thì báo cần mạng, không hiện danh sách trống; thử lại thành công thì đi tiếp mà không mất các bước đã làm» khi hết timebox
- Timebox: …
