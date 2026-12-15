# Review findings: sua-tin-rao-cat-gia-1024 (round 1)

## Trong hợp đồng

- **Nhật ký trọn bộ e2e được dẫn làm bằng chứng thực ra ĐỎ, và hồ sơ không nói ra** — `_acceptance/sua-tin-rao-cat-gia-1024/evidence/e2e-tron-bo.txt:153` · medium · AC: AC-5
  Tệp kết thúc bằng «1 failed» (dòng 153) và «make: *** [e2e] Error 1» (dòng 159). Ca đỏ là [414] tests/e2e/anh-can.spec.ts:158 «E12 · sizes and hit areas»: strict mode violation, hai nút phone-filter-button. Trong khi đó plan.md dòng 17-18 tích [x] Việc 4 (AC-5) và dẫn đúng tệp này là «trọn bộ bài trình duyệt đã chạy trên Mac mini với đúng mã này». Dòng sổ d-20261215T210722Z-18 và E9 chỉ nhắc thời gian 29,3 phút. Tìm trong các tệp .md, .jsonl, .yaml của hồ sơ không thấy dòng nào nêu ca đỏ. AC-5 và E9 đòi «không ca nào đỏ», nên người đọc hồ sơ dễ hiểu nhầm là bộ đã xanh. Ca đỏ trông như trang chưa gắn xong (hydration), không thấy liên hệ với phần «Các lần chào», nhưng hồ sơ chưa chẩn đoán. Cần ghi rõ ca đỏ kèm chẩn đoán, hoặc thay bằng một lượt chạy xanh.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Ngưỡng viết bằng px, trong khi design.md đã duyệt ghi 23,5rem**
  Người dùng thấy gì: Người dùng tăng cỡ chữ gốc của trình duyệt có thể thấy các lần chào xuống dòng không đều nhau. Giá và ngày vẫn hiện đủ.
  Căn cứ: Chỉ lệch về hình thức cho số ít người chỉnh cỡ chữ, không mất hay cắt dữ liệu, và người dùng đặt lại cỡ chữ là hết.
  file: `src/modules/listings/ui/listing-record-full.tsx`
  severity: low
  Đề xuất: known-limits
- **Chú thích của shortDay còn ghi mốc 414 px đã bị thay**
  Người dùng thấy gì: Người dùng không thấy gì khác đi; chỉ người đọc mã gặp một chú thích nói sai mốc.
  Căn cứ: Không ảnh hưởng người dùng, không mất dữ liệu, và sửa chú thích có thể làm lúc khác khi chạm tới tệp này.
  file: `src/modules/listings/ui/short-day.ts`
  severity: low
  Đề xuất: wont-fix
- **Câu luật đổi sang 376 px nhưng phần ghi nguồn vẫn là quyết định cũ 360 → 414**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; tài liệu thiết kế còn ghi nguồn cũ cạnh mốc mới nên người đọc có thể hiểu nhầm lý do.
  Căn cứ: Chỉ là sai sót ghi chép nội bộ, không đụng sản phẩm, sửa sau rất rẻ.
  file: `design/behaviors.md`
  severity: low
  Đề xuất: wont-fix
- **chay.sh E5 để lại thư mục tạm khi phép so bài cũ đỏ**
  Người dùng thấy gì: Người dùng không thấy gì; máy chấm có thể còn sót một thư mục tạm khi phép so bài cũ đỏ.
  Căn cứ: Không liên quan sản phẩm, chỉ tốn chút ổ đĩa trên máy chấm khi có lần đỏ, và tự xoá được.
  file: `_acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh`
  severity: low
  Đề xuất: wont-fix
- **Bài LC-2 vẫn xanh khi trả lại đúng 10 px lề mà nó phải canh (silent pass)**
  Người dùng thấy gì: Nếu sau này ai đó trả lại phần lề đã bớt, bài kiểm trên máy Mac vẫn xanh, và lỗi giá bị cắt trên máy Linux chỉ lộ sau khi gộp.
  Căn cứ: Hiện giá và ngày hiển thị đúng; rủi ro chỉ là một lần hồi quy lọt qua và lộ muộn ở CI, sửa được khi đó.
  file: `tests/e2e/khung-luoi-3.spec.ts`
  severity: medium
  Đề xuất: known-limits
- **Mốc 376 px chỉ dư 0,6 px ở màn 1024: máy có thanh cuộn chiếm chỗ sẽ ra hai dòng, trái AC-1**
  Người dùng thấy gì: Trên máy có thanh cuộn luôn hiện, hồ sơ dài ở màn 1024 có thể hiện mỗi lần chào hai dòng thay vì một. Giá và ngày vẫn hiện đủ.
  Căn cứ: Chỉ khác số dòng, không cắt hay mất dữ liệu, và vẫn đúng luật theo bề ngang thực của hồ sơ.
  file: `src/modules/listings/ui/listing-record-full.tsx`
  severity: low
  Đề xuất: known-limits
- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): LC-2 ép dòng tới 372/382 px gõ tay, không đo 10 px lề đã bớt; trả lề lại thì E1 vẫn xanh trên Mac**
  Người dùng thấy gì: Phần lề đã bớt để vừa máy Linux không được bài kiểm trên Mac canh; nếu bị trả lại, lỗi chỉ lộ ở CI sau khi gộp.
  Căn cứ: Giao diện hiện tại đúng và đã đo thật trên Linux; rủi ro là hồi quy lộ muộn, không mất dữ liệu.
  file: `tests/e2e/khung-luoi-3.spec.ts`
  severity: medium
  Đề xuất: known-limits
- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): AC-5 kê sáu thứ giữ nguyên, «chữ gợi ý ngày đầy đủ» không có assert nào**
  Người dùng thấy gì: Nếu chữ gợi ý ngày đầy đủ bị mất hay đổi, không bài kiểm nào báo; hiện chưa có dấu hiệu nó đã đổi.
  Căn cứ: Chỉ là gợi ý khi rê chuột, nhẹ, không mất dữ liệu, và người dùng vẫn thấy ngày ngắn trên dòng.
  file: `_acceptance/sua-tin-rao-cat-gia-1024/evals.yaml`
  severity: medium
  Đề xuất: known-limits
- **Hình dạng 3 (assert chuỗi có mặt thay cho quan hệ): E5 hứa 10 ca cũ không bị sửa hay bớt, chay.sh chỉ đòi có chữ «N passed» với N từ 1 và không có dòng bị xoá**
  Người dùng thấy gì: Một bài kiểm bị bỏ qua lặng lẽ trong tương lai có thể không bị phát hiện; hiện chưa xảy ra.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, chỉ giảm độ tin của bộ kiểm về sau, và thêm kiểm tra khi cần là rẻ.
  file: `_acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 5/10 lỗi rơi vào file không bộ đo nào phủ (_acceptance/sua-tin-rao-cat-gia-1024/evidence/e2e-tron-bo.txt, design/behaviors.md, _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh, _acceptance/sua-tin-rao-cat-gia-1024/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
