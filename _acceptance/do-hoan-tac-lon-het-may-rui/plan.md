# Kế hoạch: hoàn tác tệp lớn nhanh khi sàn đã nhiều tin

Trình ở Cổng Kế hoạch, sau khi phạm vi được duyệt. Hạng T3 vì chạm `db/**`.

| Người dùng thấy gì khác | Đụng đâu | Phục vụ tiêu chí |
|---|---|---|
| Hoàn tác tệp lớn xong dưới một giây ở các mức đã đo, dù sàn đang có nhiều tin | `db/migrations/071_chi_muc_can_cho_cua_tin.sql` | AC-1 (không đọc tin của lần nhập khác), AC-5 (chỉ thêm một chỉ mục) |
| Không thấy gì khác: kết quả hoàn tác y như trước | không sửa mã; chạy lại các ca có sẵn | AC-2 (kết quả không đổi) |
| Không thấy gì khác: bài kiểm thôi đỏ oan và bắt lại được lỗi gỡ từng căn | `tests/db/hoan-tac-lan-nhap-lon.db.test.ts` (chỉ thêm dòng) | AC-3 (đếm câu lệnh), AC-4 (làm mới thống kê, giữ mọi mức) |
| Không thấy gì khác: người ký có bằng chứng hai chiều cho từng tiêu chí | `_acceptance/do-hoan-tac-lon-het-may-rui/rang/` | AC-1 tới AC-6 |

## Các bước

1. **Bài đỏ trước.** Files: bài đo hoàn tác. Thêm ca đếm dòng đọc, đếm câu lệnh, làm mới thống kê trước mỗi mốc giờ. Verify: ca «reads no pending
   listing» đỏ khi chưa có 071, với số dòng từ 80.000. Evals: E1, E3, E4. independent: false.
2. **Migration 071.** Files: một tệp SQL, một câu `create index if not exists`. Verify: ca ở bước 1 xanh; `migrate.sh` lần hai áp 0 tệp.
   Evals: E1, E5. independent: false (cần bài đỏ ở bước 1).
3. **Bàn chấm.** Files: `rang/chay.sh`, `rang/danh-muc.sql`, `rang/kiem-diff.mjs`. Verify: từng nhánh E1 tới E7 chạy thử trên máy phụ, chiều xanh
   và mọi ca phá. Evals: E1 tới E7. independent: false.
4. **Trước khi chấm.** Gộp main, `make check`, trang nhật ký wiki, rồi xin khe `s4`. Chạy cả `tests/db`, vì hàng chạm lược đồ.
5. **Đẩy PR** theo thứ tự giám sát đợt xếp; hồ sơ `nap-tep-ai-siet-bai-canh` được ghim lại ở hàng nào vào sau.

## Rủi ro

- **Khoá lúc tạo chỉ mục.** `create index` thường chặn ghi vào bảng tới khi xong. Trình áp chạy mỗi tệp trong một giao dịch nên không dùng được
  `concurrently`. Bảng còn nhỏ, ước lượng dưới một giây; chưa đo trên bản chính thức.
- **Quay lại.** Một migration mới bỏ chỉ mục. Không dữ liệu nào đổi nên không mất gì.
- **Bài đếm dòng phụ thuộc cách Postgres ghi kế hoạch truy vấn.** Đổi phiên bản lớn của Postgres có thể phải sửa cách đọc.
