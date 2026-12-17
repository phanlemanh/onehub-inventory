# Issue #326: Đề xuất: khép vòng gọi chủ nhà — ghi cuộc gọi ở mọi trạng thái, có lối về «Đang bán», nhắc căn Đã cọc và Tạm ngừng

Chép nguyên văn từ <https://github.com/phanlemanh/onehub-inventory/issues/326>, tạo lúc 2026-12-15T11:00:47Z (giờ UTC), chép ngày 17/12/2026.

---

Chủ kho nêu ngày 15/12: ghi cuộc gọi chỉ là ghi thông tin, nên trạng thái nào của căn cũng phải ghi được; vòng gọi hiện đang đứt.

## Hiện trạng

Hiện chỉ Đầu chủ đang giữ căn «Đang bán» mới ghi được cuộc gọi. Luật này kế thừa từ hàng 14 «Gọi chỉnh giá» (`_acceptance/hom-nay/contract.md` AC-8; hàng 14a giữ nguyên, `wiki/entities/owner-call.md`; cơ sở dữ liệu kiểm lại ở `db/migrations/034_cuoc_goi_chu_nha.sql`). Không có tài liệu nào nêu lý do loại các trạng thái khác.

Đối chiếu vòng đời của căn (`STATUS_NEXT`, `src/modules/listings/edit-rules.ts`) với sáu kết quả cuộc gọi (`src/modules/listings/owner-call.ts`):

| Từ | Bước được phép | Cuộc gọi lo được |
|---|---|---|
| Chưa đủ để rao | → Đang bán · Tạm ngừng · Ngừng hẳn | không bước nào |
| Đang bán | → Đã cọc · Đã bán · Tạm ngừng · Ngừng hẳn | Đã cọc, Đã bán, Ngừng hẳn (chủ bán nơi khác); thiếu Tạm ngừng |
| Đã cọc | → Đang bán (cọc bể) · Đã bán · Ngừng hẳn | không bước nào |
| Tạm ngừng | → Đang bán · Ngừng hẳn | không bước nào |
| Đã bán / Ngừng hẳn | nấc cuối; bán lại là một lần chào mới | không bước nào |

Vòng đứt ở hai chỗ:
1. **Không lối về.** Mọi bước quay lại «Đang bán» (cọc bể, chủ bán lại, đã bổ sung đủ thông tin) đều không đi qua cuộc gọi. Đầu chủ phải tự nhớ ra Bảng hàng sửa trạng thái, và cuộc gọi ấy không được ghi.
2. **Không ai nhắc.** Hôm nay chỉ nhắc căn «Đang bán» giữ giá quá lâu (`src/modules/listings/today-queue.ts`). Căn «Đã cọc» hay «Tạm ngừng» không quay lại danh sách của ai, nên dễ bị bỏ quên.

## Đề xuất: mỗi bước được phép của căn đều có một kết quả cuộc gọi tương ứng, và mỗi trạng thái chưa phải nấc cuối đều có lời nhắc

- Ghi cuộc gọi ở mọi trạng thái. «Đã nói chuyện» và «Không nghe máy» dùng được ở mọi trạng thái, chỉ ghi mà không đổi căn.
- Kết quả theo trạng thái:
  - Chưa đủ để rao: Đã bổ sung thông tin · Chủ tạm ngừng · Chủ không bán nữa
  - Đang bán: giữ sáu kết quả hiện nay, thêm «Chủ tạm ngừng»
  - Đã cọc: Đã bán · Cọc bể, bán lại
  - Tạm ngừng: Chủ bán lại (xác nhận giá luôn) · Vẫn ngừng · Không bán nữa
  - Đã bán / Ngừng hẳn: «Chủ muốn bán lại» thì mở một lần chào mới
- Kết quả làm đổi căn chỉ hiện ở trạng thái hợp với nó, để không thể «Hạ giá» một căn đã bán.
- Hôm nay thêm hai danh sách nhắc: «Đã cọc quá N ngày» và «Tạm ngừng quá N ngày». Số ngày N do chủ kho chốt.
- Vẫn chỉ Đầu chủ đang giữ căn mới gọi và ghi được: ghi chú có thể nêu thế thương lượng của chủ nhà, và số chủ nhà chỉ dành cho người giữ căn.

## Phạm vi khi cắt thành hàng

Thêm kết quả cuộc gọi vào `ontology/` (`OwnerCallOutcome`) và tên hiển thị vào `ontology/labels.yaml`; thêm một migration mới bỏ điều kiện «Đang bán» trong luật của bảng cuộc gọi; sửa bảng quyền `recordOwnerCall`; nút ở chân hồ sơ và bộ kết quả theo trạng thái; thêm hai danh sách ở Hôm nay. Vì đổi mô hình dữ liệu nên cần người duyệt trước khi gộp.

## Chờ chủ kho chốt

- Tên hiển thị của các kết quả mới.
- Số ngày N của hai danh sách nhắc.
- «Chủ muốn bán lại» ở căn đã bán hay đã ngừng hẳn thì tự mở lần chào mới, hay chỉ ghi lại để Đầu chủ tự mở.

Liên quan: #325 (lỗi nút «Ghi cuộc gọi» không hiện ngay sau khi đưa căn lên «Đang bán»).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
