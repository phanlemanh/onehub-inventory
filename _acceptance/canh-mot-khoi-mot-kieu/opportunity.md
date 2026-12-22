---
schema_version: 1
slug: canh-mot-khoi-mot-kieu
feature: Máy tự báo khi một màn dùng khối chung theo kiểu riêng mà không khai lý do, để lỗi lệch kiểu không lọt tới người dùng
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NQ-B
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NQ-B của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/phat-sinh-1612.md#903c339b0d28c3f9432af4b4549837f25564524f`
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Máy tự báo khi một màn dùng khối chung theo kiểu riêng mà không khai lý do, để lỗi lệch kiểu không lọt tới người dùng

Vì sao: Soát nhất quán giao diện 19/12/2026. Chủ kho trả lời báo cáo: «Nhận cả ba». Các phép canh hôm nay chỉ xét một danh sách nút viết tay, nên màn mới lệch kiểu mà bộ kiểm vẫn xanh

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: nguyên tắc «một khối, một kiểu» nằm trong sổ thiết kế; cổng minh chứng màn đỏ khi hàng chạm khối chung mà thiếu mục «Màn cùng khối»; ba phép canh: so nút giữa các màn, so hai chiều mọi thiết lập của khối chung (khoảng 11 dòng phải khai), quét cả kho thay danh sách viết tay cho hai luật hỏi trước khi bỏ chữ và nút gửi không mờ; lượt quét đầu sửa luôn ngăn sửa nhanh giá trên điện thoại, nơi gõ giá rồi đóng thì mất chữ mà không hỏi» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: nguyên tắc «một khối, một kiểu» nằm trong sổ thiết kế; cổng minh chứng màn đỏ khi hàng chạm khối chung mà thiếu mục «Màn cùng khối»; ba phép canh: so nút giữa các màn, so hai chiều mọi thiết lập của khối chung (khoảng 11 dòng phải khai), quét cả kho thay danh sách viết tay cho hai luật hỏi trước khi bỏ chữ và nút gửi không mờ; lượt quét đầu sửa luôn ngăn sửa nhanh giá trên điện thoại, nơi gõ giá rồi đóng thì mất chữ mà không hỏi
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: nguyên tắc «một khối, một kiểu» nằm trong sổ thiết kế; cổng minh chứng màn đỏ khi hàng chạm khối chung mà thiếu mục «Màn cùng khối»; ba phép canh: so nút giữa các màn, so hai chiều mọi thiết lập của khối chung (khoảng 11 dòng phải khai), quét cả kho thay danh sách viết tay cho hai luật hỏi trước khi bỏ chữ và nút gửi không mờ; lượt quét đầu sửa luôn ngăn sửa nhanh giá trên điện thoại, nơi gõ giá rồi đóng thì mất chữ mà không hỏi» khi hết timebox
- Timebox: [đề xuất] 2026-12-27 (mốc Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức)

## Cổng Đáng

Máy hỏi trong phiên sắp mốc lộ trình của Mac Studio (`local_e0d5d6d8-9fad-4581-b85b-b7f235e21fe3`): «Anh cho ghi «build» cả 30 việc, hay chỉ 7 việc của hai mốc «Bản thử» và «Đưa hàng vào» trước?», kèm bảng 30 việc có NQ-B. Chủ kho trả lời lúc 2026-12-22T01:30:23Z: «Build cả 30».
