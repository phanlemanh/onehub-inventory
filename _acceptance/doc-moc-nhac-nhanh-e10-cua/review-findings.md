## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The fix that adds the run script to E3's paths was made in one place only: E1, E2, E4, E5, E6, E7 and E8 also run chay.sh but do not list it in their paths**
  Người dùng thấy gì: Không ảnh hưởng gì tới người dùng cuối. Chỉ là về sau, nếu ai sửa tệp chạy chung của các bài kiểm tra, vài bài có thể bị bỏ qua không chạy lại và lỗi có thể lọt qua một vòng.
  Căn cứ: Hậu quả nhẹ và chỉ có thể xảy ra ở một lần sửa tương lai, không mất hay lộ dữ liệu của ai; bài kiểm tra vẫn chạy lại được khi cần và sửa sau rất rẻ.
  file: `_acceptance/doc-moc-nhac-nhanh-e10-cua/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **The fix that lists chay.sh under E3's paths was applied to E3 only. E1, E2, E4, E5, E6, E7 and E8 run the same script but do not list it, so a later edit to their groups would carry them over without a rerun.**
  Người dùng thấy gì: Không ảnh hưởng gì tới người dùng cuối. Chỉ là về sau một lần sửa tệp chạy chung có thể khiến vài bài kiểm tra không được chạy lại.
  Căn cứ: Hậu quả nhẹ, chỉ ở công cụ kiểm tra nội bộ và chỉ khi có sửa đổi sau này; không đụng dữ liệu người dùng và ghi vào hạn chế đã biết là đủ.
  file: `_acceptance/doc-moc-nhac-nhanh-e10-cua/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Isolation whitelist does not say that migration 063 now sets 65 expressions; comments still point to the older migrations (r1)**
  Người dùng thấy gì: Không ảnh hưởng người dùng. Chỉ là người đọc bộ kiểm sau này có thể tìm nhầm chỗ khi muốn biết một luật quyền đến từ đâu.
  Căn cứ: Nhẹ: không làm đổi ai xem được gì, không mất hay lộ dữ liệu, chỉ gây khó hiểu cho người bảo trì và có thể ghi chú bổ sung sau với chi phí rất rẻ.
  file: `db/tests/cach-ly.sql`
  severity: low
  Đề xuất: known-limits

- **Gate 1 card no longer matches what was built: says 50 rules on 22 tables and that the Today read stays unchanged (r1)**
  Người dùng thấy gì: Không ảnh hưởng người dùng. Thẻ duyệt cũ ghi phạm vi hẹp hơn cái đã làm, nên người đối chiếu có thể hiểu sai phạm vi nếu không đọc ghi chú quyết định.
  Căn cứ: Nhẹ: chỉ lệch giữa các hồ sơ, không đổi hành vi hay dữ liệu của người dùng, và đã có quyết định ghi lại việc mở rộng phạm vi nên ghi chú là đủ.
  file: `_acceptance/doc-moc-nhac-nhanh-e10-cua/card-plain.json`
  severity: low
  Đề xuất: known-limits

- **Assert 'chuỗi có mặt' thay cho QUAN HỆ (hình 3): mot-lan đo kế hoạch của một BẢN CHÉP STATUS_EVENTS, không phải câu Hôm nay thật sự gửi (r1)**
  Người dùng thấy gì: Màn Hôm nay vẫn chạy đúng hiện nay. Rủi ro là về sau ai đó đổi câu đọc thật mà bài kiểm vẫn xanh, nên một lần chậm lại có thể lọt không bị báo.
  Căn cứ: Nhẹ: không có lỗi nào với người dùng hiện tại, chỉ là lưới an toàn cho tương lai hơi lỏng và bài kiểm khác đã che phần lớn rủi ro này.
  file: `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Fixture VIẾT TAY đúng khuôn bên đọc (hình 2): chiều đỏ 'bọc tương quan' của scanRules chỉ thử trên chuỗi pg_policies gõ tay (r1)**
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

⚠ Cụm ngoài vùng phủ: 2/2 lỗi rơi vào file không bộ đo nào phủ (_acceptance/doc-moc-nhac-nhanh-e10-cua/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
