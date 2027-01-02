# Review findings: hop-da-ban-tranh-cho-vua-cham (round 1)

## Trong hợp đồng

- **Hình dạng 5 (tuyên quét LỚP nhưng không có ma trận toàn phần): «mọi dòng đang bán» trên lưới chỉ được canh bằng `measured > 3`, dòng bị bỏ qua không để lại dấu** — `tests/e2e/hop-da-ban-tranh-cho-vua-cham.spec.ts:212` · medium · AC: AC-3
  Lời hứa là cả lớp. AC-3 ghi «mọi dòng «Đang bán» và «Đang giao dịch» đang thấy»; `expected` của E1 ghi «mọi dòng đang thấy còn bán được, bấm rồi bấm lại, 0 lần ghi»; tên ca là «every row on offer clicked». Phép đo không so số dòng đã đo với số dòng phải đo.  - Dòng 192: `if (!cell || cell.y < 0 || cell.y + cell.height > high) continue;` bỏ dòng mà không đếm. - Dòng 193-197: `gridSteps` trả `null` thì ca bấm Escape rồi `continue`. Ở dòng 120, `null` đến từ `sold(page).isVisible()`, đọc một lần và không chờ. Vì vậy «dòng này không được bán», «danh sách mở chậm» và «danh sách không mở được» đều thành bỏ qua, không in, không đỏ. Bộ lọc `rows` (dòng 46-51) đã chỉ lấy Active và Pending, nên một dòng đang thấy mà không có «Đã bán» là điều cần báo. - Dòng 212: chốt duy nhất là `expect(measured, "không đo được dòng nào").toBeGreaterThan(3)`. Đo 4 dòng rồi bỏ hết phần còn lại thì ca vẫn xanh. - Không có assert nào đòi ít nhất một dòng `Pending` («Đang giao dịch») đã được đo, dù AC-3 gọi tên trạng thái ấy. Nếu mọi dòng Pending rơi vào nhánh `continue` thì E1 vẫn xanh.  Các phép phá trong rang/pha.mjs không bù được: chúng chỉ đòi ca đỏ khi có một dòng đo được bị hỏng, không đòi đủ dòng. Số assert không bằng số phần tử của lớp đã tuyên. Thiếu danh sách dòng phải đo viết trước (id các dòng nằm trọn trong cửa sổ, kèm trạng thái) để so bằng đúng với tập đã đo.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Khoảng 24 điểm của một ngón tay bị chép tay lần hai thay vì dùng chung hằng số**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này chỉ đổi một trong hai chỗ, cách hộp tránh ngón tay và cách chặn bấm đúp có thể lệch nhau mà không ai hay.
  Căn cứ: Chưa gây hậu quả cho người dùng, không mất hay lộ dữ liệu, và gộp lại sau này rất rẻ.
  file: `src/components/candidate/away-from-press.ts`
  severity: low
  Đề xuất: known-limits

- **Sổ hành vi hứa «luôn trọn trong màn», trái với mã và giới hạn đã khai**
  Người dùng thấy gì: Người dùng không thấy khác gì: khi màn quá thấp hoặc đang phóng to, hộp vẫn có thể không trọn trong màn như đã khai. Chỉ tài liệu thiết kế hứa rộng hơn thực tế.
  Căn cứ: Chỉ là một câu tài liệu thiếu điều kiện, giới hạn thật đã được ghi trong hợp đồng, và thêm điều kiện sau này rất rẻ.
  file: `design/behaviors.md`
  severity: low
  Đề xuất: known-limits

- **Chú thích ngay trên `irreversible` đã sai sau thay đổi này**
  Người dùng thấy gì: Người dùng không gặp gì. Người sửa sản phẩm sau này có thể hiểu sai vì sao còn giữ lớp chặn bấm nhanh khi bán.
  Căn cứ: Không đổi hành vi, không đụng dữ liệu, và viết lại ghi chú sau này gần như không tốn gì.
  file: `src/modules/listings/ui/listing-cell-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **Nhánh gộp thêm một việc không liên quan: sửa bài kiểm ngày mời kết bạn của màn khách**
  Người dùng thấy gì: Người dùng không gặp gì vì đây chỉ là sửa bài kiểm tra. Người ký cần biết lần giao này kèm thêm một việc không thuộc hộp «Đã bán» và chưa được khai trong hồ sơ.
  Căn cứ: Không đụng sản phẩm hay dữ liệu; chỉ cần ghi vết cho người ký biết, chi phí rất thấp.
  file: `tests/e2e/khach.spec.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/5 lỗi rơi vào file không bộ đo nào phủ (design/behaviors.md, tests/e2e/khach.spec.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
