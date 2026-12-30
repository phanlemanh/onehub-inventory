---
schema_version: 1
slug: so-co-zalo-va-ket-ban
feature: Đầu chủ ghi số chủ nhà thì thấy số ấy có Zalo không, và tự bấm gửi lời mời kết bạn từ Zalo của sàn
owner: phanlemanh@gmail.com
stage: decided
decision: build
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: ZL-4
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng ZL-4 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/zalo-1.md#981cc36aede0037559182937b75f55ccfe89015f` — chưa có trang: mã Z3
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Đầu chủ ghi số chủ nhà thì thấy số ấy có Zalo không, và tự bấm gửi lời mời kết bạn từ Zalo của sàn

Vì sao: Cơ hội Z3 ở docs/zalo-inbox/co-hoi.md: chủ nhà mới chưa là bạn của số sàn thì chưa nhắn được trọn vẹn; biết ngay số có Zalo đỡ một lần hỏi. Đề xuất của máy, chủ kho chưa chốt riêng mục này

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Ở chỗ ghi số chủ nhà, số có Zalo thì hiện tên và ảnh Zalo để đối chiếu, số không có thì nói rõ; tên và ảnh ấy chỉ hiện tại chỗ, không lưu; chưa là bạn thì có «Kết bạn» kèm lời chào người soạn, mỗi lời mời một lần bấm; đã mời thì thấy «đã mời», không mời lại được ngay; chưa nối Zalo thì chỗ ấy không hiện gì thừa; không có lối tra hàng loạt nhiều số một lần» chưa?
- Kết quả nào là SỐNG: [đề xuất] Ở chỗ ghi số chủ nhà, số có Zalo thì hiện tên và ảnh Zalo để đối chiếu, số không có thì nói rõ; tên và ảnh ấy chỉ hiện tại chỗ, không lưu; chưa là bạn thì có «Kết bạn» kèm lời chào người soạn, mỗi lời mời một lần bấm; đã mời thì thấy «đã mời», không mời lại được ngay; chưa nối Zalo thì chỗ ấy không hiện gì thừa; không có lối tra hàng loạt nhiều số một lần
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Ở chỗ ghi số chủ nhà, số có Zalo thì hiện tên và ảnh Zalo để đối chiếu, số không có thì nói rõ; tên và ảnh ấy chỉ hiện tại chỗ, không lưu; chưa là bạn thì có «Kết bạn» kèm lời chào người soạn, mỗi lời mời một lần bấm; đã mời thì thấy «đã mời», không mời lại được ngay; chưa nối Zalo thì chỗ ấy không hiện gì thừa; không có lối tra hàng loạt nhiều số một lần» khi hết timebox
- Timebox: [đề xuất] 2026-12-27 (mốc Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức)

## Cổng Đáng

Lời chủ kho ở phiên sắp mốc lộ trình của Mac Studio lúc 2026-12-22T01:30:23Z: «Build cả 30». Câu máy hỏi có nguyên văn ở
`_acceptance/danh-muc-du-an-vnre/opportunity.md` (hàng cùng lô). Đây là dẫn lại: đọc qua tin chuyển lời lúc 2026-12-22T01:33:16Z,
https://github.com/phanlemanh/onehub-inventory/issues/243#issuecomment-7933153363, tin nêu tên ZL-1 tới ZL-8; bản ghi gốc của phiên ấy chưa đọc. Ngày 2026-12-24 chủ kho cho mở hàng này ở phiên giám sát: «Mở cả hai» (ZL-2, ZL-4).
Lời này chỉ là Cổng Đáng; Cổng Phạm vi vẫn hỏi riêng.
