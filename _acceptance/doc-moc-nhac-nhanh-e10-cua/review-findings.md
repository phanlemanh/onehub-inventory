# Review findings: doc-moc-nhac-nhanh-e10-cua (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Isolation whitelist does not say that migration 063 now sets 65 expressions; comments still point to the older migrations**
  Người dùng thấy gì: Không ảnh hưởng người dùng. Chỉ là người đọc bộ kiểm sau này có thể tìm nhầm chỗ khi muốn biết một luật quyền đến từ đâu.
  Căn cứ: Nhẹ: không làm đổi ai xem được gì, không mất hay lộ dữ liệu, chỉ gây khó hiểu cho người bảo trì và có thể ghi chú bổ sung sau với chi phí rất rẻ.
  file: `db/tests/cach-ly.sql`
  severity: low
  Đề xuất: known-limits

- **Gate 1 card no longer matches what was built: says 50 rules on 22 tables and that the Today read stays unchanged**
  Người dùng thấy gì: Không ảnh hưởng người dùng. Thẻ duyệt cũ ghi phạm vi hẹp hơn cái đã làm, nên người đối chiếu có thể hiểu sai phạm vi nếu không đọc ghi chú quyết định.
  Căn cứ: Nhẹ: chỉ lệch giữa các hồ sơ, không đổi hành vi hay dữ liệu của người dùng, và đã có quyết định ghi lại việc mở rộng phạm vi nên ghi chú là đủ.
  file: `_acceptance/doc-moc-nhac-nhanh-e10-cua/card-plain.json`
  severity: low
  Đề xuất: known-limits

- **Assert 'chuỗi có mặt' thay cho QUAN HỆ (hình 3): mot-lan đo kế hoạch của một BẢN CHÉP STATUS_EVENTS, không phải câu Hôm nay thật sự gửi**
  Người dùng thấy gì: Màn Hôm nay vẫn chạy đúng hiện nay. Rủi ro là về sau ai đó đổi câu đọc thật mà bài kiểm vẫn xanh, nên một lần chậm lại có thể lọt không bị báo.
  Căn cứ: Nhẹ: không có lỗi nào với người dùng hiện tại, chỉ là lưới an toàn cho tương lai hơi lỏng và bài kiểm khác đã che phần lớn rủi ro này.
  file: `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Fixture VIẾT TAY đúng khuôn bên đọc (hình 2): chiều đỏ 'bọc tương quan' của scanRules chỉ thử trên chuỗi pg_policies gõ tay**
  Người dùng thấy gì: Không ảnh hưởng người dùng. Bộ kiểm có thể bỏ sót một kiểu viết luật quyền sai nếu chuỗi PostgreSQL in ra khác với chuỗi gõ tay.
  Căn cứ: Nhẹ: không làm lộ hay mất dữ liệu, kiểu hỏng này chỉ xuất hiện nếu ai đó viết luật sai trong tương lai, và các bài quét khác vẫn canh chừng phần lớn.
  file: `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Gate 1 card still shows the scope before Hỏi-2 and before the recount (50 rules on 22 tables, OOS-2 forbids changing Today's read, no AC-7) (r1)**
  Người dùng thấy gì: Thẻ chủ kho đọc vẫn ghi phạm vi cũ (ít luật hơn, chưa có việc viết lại câu đọc trạng thái của Hôm nay). Người đọc có thể tưởng vòng làm vượt phạm vi, dù chủ kho đã duyệt phần đó.
  Căn cứ: Chỉ làm người đọc hiểu lệch, không ảnh hưởng ai được xem gì hay dữ liệu, và sửa lại thẻ thì rẻ.
  file: `_acceptance/doc-moc-nhac-nhanh-e10-cua/card-plain.json`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
