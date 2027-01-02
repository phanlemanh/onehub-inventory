# Kế hoạch: giữ phím ở phần Chủ nhà chỉ tính một lần

Hợp đồng: `_acceptance/giu-phim-chi-tinh-mot-lan/contract.md`. Hạng T2, duyệt phạm vi ngày 2/1/2027, lối A.

## Việc

- [x] `owner-keys.ts`: Enter trên nút hay danh sách của ô đi qua phép «một lần tới khi thả», nhịp đầu vẫn để trình duyệt bấm nút.
- [x] `owner-keys.ts`: `pressOnce` cho chỗ không có «Lưu» và «Thôi» (dòng chủ nhà, menu, câu hỏi gỡ, «Thử lại», «Ghi chủ nhà»).
      Chỉ nhận nút và mục menu, nên ô lời chào dưới một chủ nhà vẫn xuống dòng.
- [x] `owner-keys.ts`: `useQuestionPressOnce` nghe ở cửa sổ khi ô còn mở, vì câu hỏi «Bỏ thay đổi?» do khung hồ sơ vẽ. Nó nhận phím lúc
      bấm, không gọi trong việc đóng ô: Esc cũng đóng ô, và phép giữ Esc không được mất.
- [x] `owner-part.tsx`: nối ba chỗ trên. Không sửa khối menu chung, không sửa khung hồ sơ.
- [x] Ca đơn vị xanh, ca cũ không đổi. Phá từng chỗ nối thì có ca đỏ.
- [x] Ca trình duyệt: đỏ trên mã chưa sửa (cây riêng `giu-phim-do`, 12 trên 12 ca), xanh trên mã sửa (12 trên 12 ca).
- [x] Ghép bản NQ-F đã ghép NQ-E của dãy B, rồi bản NQ-F đã lấy `main` chiều 2/1, đổi BASE của E4, `make check`, rồi xin lượt chấm.

## Không đẩy khi chưa có bản sửa

Hồ sơ và ca đỏ nằm ở máy này cho tới khi bản sửa đi cùng.
