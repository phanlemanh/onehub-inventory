# Kế hoạch thi công: tham khảo cho loại màn Hồ sơ căn

Hồ sơ `_acceptance/tham-khao-ho-so-can/` (T2, Cổng Phạm vi duyệt 2026-12-12). Phần sản phẩm đã làm xong trước khi mở hồ sơ
(PR #304); kế hoạch này chỉ dựng phép đo và bài thử mà hợp đồng hứa.

| Người dùng thấy gì khác                                                                   | Đụng đâu                                    | Phục vụ tiêu chí          |
| ----------------------------------------------------------------------------------------- | ------------------------------------------- | ------------------------- |
| Bản gom tham khảo được đo lại mỗi lần chấm, với ca đỏ khi gom hẹp hay câu trích lệch dòng | `rang/do.mjs refs`, `rang/two-way.mjs`      | AC-2 (bản gom đọc được)   |
| Hai câu hỏi và tám ảnh được đo có đủ và đúng chỗ                                          | `rang/do.mjs questions`                     | AC-3 (ảnh câu hỏi)        |
| Ảnh giữ lại chỉ của nguồn công khai, không có dữ liệu cá nhân                             | `rang/do.mjs privacy`                       | AC-4 (riêng tư)           |
| Không câu nào bị trả lời thay chủ kho                                                     | `rang/do.mjs owner`                         | AC-5 (không trả lời thay) |
| Nhánh chỉ đổi tệp đã kê                                                                   | `rang/do.mjs changes`                       | AC-9 (phạm vi tệp)        |
| Hồ sơ thật y như trước với bốn vai; hai trang thử chạy đúng                               | `tests/e2e/thu-tham-khao-ho-so-can.spec.ts` | AC-6, AC-7, AC-8          |

## Bước

1. Viết `rang/lib.mjs` (ma trận viết trước) và `rang/do.mjs` (năm phép đo, mỗi phép in một dòng ghim).
2. Viết `rang/two-way.mjs`: mỗi phép đo một ca xanh và các ca đỏ trên bản sao tạm của kho, thông điệp ghim như `evals.yaml`.
3. Viết bài thử trình duyệt; chạy ở bốn cỡ màn khi giám sát máy báo máy rảnh (luật máy 40).
4. `make check`, đặt hợp đồng `implemented`, đẩy lên #304.
