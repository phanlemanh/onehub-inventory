---
schema_version: 1
slug: chep-cho-khach
feature: Đầu khách chọn căn rồi chép phần công khai của từng căn để gửi cho khách, hoặc trên điện thoại bấm gửi qua bảng chia sẻ kèm ảnh Gửi được; không còn tạo link
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-11T04:52:15Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 16a
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 16a của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e` · `wiki/chu-de/da-gui-va-trang-khach.md#68998889c1428b2780b0a9a47a5702ec7074bbae`
Mốc: Gửi căn cho khách: Đầu khách chép hoặc gửi phần công khai của căn cho khách — 18/12/2026.

Đầu khách chọn căn rồi chép phần công khai của từng căn để gửi cho khách, hoặc trên điện thoại bấm gửi qua bảng chia sẻ kèm ảnh Gửi được; không còn tạo link

Vì sao: Chủ kho 2026-12-11 tại phiên giám sát: «Mở phiên độc lập thảo luận về hướng 17 Trang Khách tôi muốn đổi hoàn toàn hướng chia sẻ link cho đầu khách hoặc nội bộ. Đối với chia sẻ cho khách chỉ có một đường còn lại đó là chia sẻ thông qua zalo hoặc copy để tránh làm phức tạp hoá hệ thống trong khi hiệu quả có thể không cao.»; cùng ngày tại phiên thảo luận, sau bản phân tích (bỏ hàng 17, bỏ lượt mở và tắt link của hàng 18, hàng 16 thành «Chép cho khách», trong sàn dùng chính Bảng hàng): «Phân tích 2 lựa chọn giữ link nội bộ với bỏ như hướng trên.» rồi «Chốt, nội bộ để chờ». Luật SP-3 (người luôn là người bấm gửi) và SP-4 (phần nội bộ không ra ngoài) vẫn đứng; quyết định 0078

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: ngăn «Gửi cho khách» thay «Tạo link» và «Chép link» bằng «Chép cho khách»; chữ chép ra dựng từ luật ẩn, chỉ có phần công khai (loại hình, phòng ngủ, toà, dự án, diện tích, hướng, nội thất, tầng chỉ ghi cao hay thấp, giá), và có bài kiểm đỏ khi một trường nội bộ lọt ra; ô link ẩn đi và không link mới nào được tạo; bảng lần gửi và migration 029 giữ nguyên; hàng này cũng đổi ô «gỡ» trong vòng đời của link chia sẻ (đang trỏ hàng 18) theo lời chốt ở Cổng Phạm vi về số phận các link đã gửi, rồi xoá hàng 18 khỏi lộ trình» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: ngăn «Gửi cho khách» thay «Tạo link» và «Chép link» bằng «Chép cho khách»; chữ chép ra dựng từ luật ẩn, chỉ có phần công khai (loại hình, phòng ngủ, toà, dự án, diện tích, hướng, nội thất, tầng chỉ ghi cao hay thấp, giá), và có bài kiểm đỏ khi một trường nội bộ lọt ra; ô link ẩn đi và không link mới nào được tạo; bảng lần gửi và migration 029 giữ nguyên; hàng này cũng đổi ô «gỡ» trong vòng đời của link chia sẻ (đang trỏ hàng 18) theo lời chốt ở Cổng Phạm vi về số phận các link đã gửi, rồi xoá hàng 18 khỏi lộ trình
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: ngăn «Gửi cho khách» thay «Tạo link» và «Chép link» bằng «Chép cho khách»; chữ chép ra dựng từ luật ẩn, chỉ có phần công khai (loại hình, phòng ngủ, toà, dự án, diện tích, hướng, nội thất, tầng chỉ ghi cao hay thấp, giá), và có bài kiểm đỏ khi một trường nội bộ lọt ra; ô link ẩn đi và không link mới nào được tạo; bảng lần gửi và migration 029 giữ nguyên; hàng này cũng đổi ô «gỡ» trong vòng đời của link chia sẻ (đang trỏ hàng 18) theo lời chốt ở Cổng Phạm vi về số phận các link đã gửi, rồi xoá hàng 18 khỏi lộ trình» khi hết timebox
- Timebox: [đề xuất] 2026-12-18 (mốc Gửi căn cho khách: Đầu khách chép hoặc gửi phần công khai của căn cho khách)
