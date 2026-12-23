# Kế hoạch: bộ bài sinh từ sổ màn chạy song song (CM-2)

Trình ở Cổng Kế hoạch, sau khi phạm vi được duyệt ngày 23/12. Hạng T3 vì chạm `tools/**`. Không đổi mã sản phẩm.

| Người dùng thấy gì khác | Đụng đâu | Phục vụ tiêu chí |
|---|---|---|
| Người dùng sản phẩm không thấy gì khác. Người làm trên kho chờ bộ kiểm trình duyệt ngắn hơn | `tools/e2e_templates/suite.ts` (một dòng thêm, hai dòng sửa) | AC-1 (mỗi màn một nhóm), AC-2 (chạy cùng lúc), AC-6 (không nới) |
| Ai làm hai màn dính vào nhau hoặc xé một màn thì `make check` báo đỏ, gọi tên màn | `tests/bo-man-song-song.test.ts` (tệp mới) | AC-1 |
| Người ký có số giây trước và sau, đọc lại được từ nhật ký | `_acceptance/bai-man-sinh-chay-song-song/rang/` và `so-do/` | AC-1 tới AC-6 |

## Các bước

1. **Lượt thử trên mini M6-01.** Bản nháp ba dòng, một lượt `make e2e` trọn bộ, khoảng 45 phút khe. Files: không commit gì vào nhánh, chỉ ghi số vào hồ sơ.
   Có bài đỏ hoặc quá 24 phút: dừng ở đây, báo chủ kho. Verify: nhật ký có đủ số bài như `--list`. Evals: không (đây không phải lượt chấm).
   independent: true.
   **Đã chạy 23/12: 22 phút 27 giây, 0 đỏ, tập bài không đổi** (`so-do/thu-m601.md`).
2. **Bài gác, đỏ trước.** Files: `tests/bo-man-song-song.test.ts`. Verify: trên `suite.ts` hiện nay bài đỏ với «một nhóm chứa nhiều màn».
   Evals: E1. independent: false.
3. **Ba dòng cấu hình.** Files: `tools/e2e_templates/suite.ts`. Verify: bài ở bước 2 xanh; `npx vitest run tools/e2e_templates` xanh; danh sách bài
   không đổi. Evals: E1, E2, E6. independent: false (cần bước 2).
4. **Bàn chấm.** Files: `rang/chay.sh`, bộ bấm giờ, bộ đọc nhật ký, bộ đọc phiếu, bộ soi thay đổi. Verify: từng phép E1 tới E6 chạy cả chiều xanh lẫn mọi
   chiều đỏ, trên nhật ký thật của bước 1. Evals: E1 tới E6. independent: false.
5. **Bốn lượt bấm giờ trên Studio yên.** Files: `so-do/`. Một lượt cách cũ rồi ba lượt cách mới, khoảng hai giờ khe, xếp sau vòng 4 của
   `nap-tep-boi-canh-va-bo-sung`. Có lượt quá 24 phút hoặc có bài đỏ: dừng, báo chủ kho. Evals: E3, E4, E5. independent: false.
6. **Trước khi chấm.** Gộp main, `make check`, một mảnh nhật ký wiki, rồi xin khe chấm. Mở PR theo thứ tự giám sát đợt xếp. Verify: `make check` xanh;
   ba bước của việc `gate` xanh trên máy.

Bước 2, 3 và 4 không cần khe máy, nên làm trong lúc chờ khe của bước 1.

## Rủi ro

- **Mức 24 phút trên Studio vẫn có thể trượt.** Sau lượt thử, ước lúc máy yên là 22,7 tới 24,3 phút.
- **Bài «hãm CPU» đỏ thất thường** vì chạy lúc máy bận nhất. Đỏ thì dừng; không nới hạn giờ, không giảm mức hãm, không thêm thử lại.
- **Khe máy.** Các hàng của mốc 25/12 được đi trước, nên bước 1 và bước 5 có thể phải chờ.
- **Quay lại:** bỏ ba dòng cấu hình và bài gác; không gì khác phụ thuộc vào chúng.
