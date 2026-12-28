# Review findings: hom-nay-dung-khung-chung (round 2)

## Trong hợp đồng

Không có phát hiện nào ở vòng này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Danh sách `paths` của năm phép đo thiếu chính tệp sản phẩm mà cách phá của chúng sửa; dáng lỗi này đã vá từng chỗ hai lần mà chưa quét cả lớp (quyết định 0056, luật L3)**
  Người dùng thấy gì: Người dùng chưa gặp gì ngay lúc này. Rủi ro là sau một lần sửa sau, vài phần về ghi cuộc gọi và giá được coi là đã kiểm trong khi thật ra chưa kiểm lại.
  Căn cứ: Không mất hay lộ dữ liệu ngay, hậu quả chỉ đến nếu một thay đổi sau làm hỏng mà không ai kiểm lại; ghi thành hạn chế đã biết để người ký thấy, và vì đây là lỗi lặp lại theo luật chấm của kho nên người ký có thể đảo đề xuất.
  file: `_acceptance/hom-nay-dung-khung-chung/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Đổi sàn thất bại mà không báo gì, trong khi chữ đang gõ đã bị bỏ trước khi gọi máy chủ**
  Người dùng thấy gì: Đang gõ dở mà đổi sàn, chọn «Bỏ thay đổi» rồi việc đổi sàn bị hỏng (mất mạng, lỗi máy chủ, hết phiên), thì chữ đã mất, sàn vẫn như cũ và không có câu nào cho biết vì sao.
  Căn cứ: Người dùng đã tự chọn bỏ chữ và có thể đổi sàn lại, không lộ dữ liệu, chỉ gặp khi việc đổi sàn hỏng; việc không báo lỗi đã có từ trước, nay nặng hơn vì chữ mất trước, nên cần ghi rõ cho người ký.
  file: `src/app/(app)/company-switch.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, không ghim thông điệp): left-while-saving xanh cả khi lần lưu HỎNG được báo là ĐÃ LƯU**
  Người dùng thấy gì: Hiện người dùng chưa gặp gì từ điểm này. Nếu sau này lần lưu hỏng bị báo nhầm là đã lưu khi người dùng đã đóng hộp, bộ kiểm có thể không phát hiện ra.
  Căn cứ: Đây là lỗ trong lớp bảo vệ chứ chưa phải lỗi người dùng thấy, nhưng nếu lỗi ấy xảy ra thì người dùng tin việc đã lưu trong khi chưa, nên phải ghi lại cho người ký biết.
  file: `tests/hom-nay-dung-khung-chung/left-while-saving.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): chốt BY_HAND đếm số dòng của pha-trinh-duyet.md, không đo chiều đỏ trong trình duyệt**
  Người dùng thấy gì: Người dùng không thấy gì trực tiếp. Một phần kiểm trên trình duyệt chỉ được thử làm hỏng bằng tay một lần, nên về sau nó có thể không còn bắt được lỗi mà không ai biết.
  Căn cứ: Mức nhẹ, không đụng dữ liệu người dùng, hồ sơ đã nói rõ là chạy tay một lần; ghi thành hạn chế đã biết là đủ.
  file: `_acceptance/hom-nay-dung-khung-chung/rang/chay.mjs`
  severity: low
  Đề xuất: known-limits

- **Mô-đun listings nay có hai hook khác nhau cùng tên `useRecordEdit`, và hai kiểu cùng tên `RecordEdit` (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Rủi ro chỉ ở người sửa sản phẩm sau này: hai phần khác việc mang cùng một tên nên dễ lấy nhầm.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ là nợ dọn dẹp rẻ có thể làm sau, nên ghi lại là đủ.
  file: `src/modules/listings/ui/use-record-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **rowAfter bỏ qua mọi dòng còn lại của khung khi căn vừa gọi đã rời danh sách từ trước (r1)**
  Người dùng thấy gì: Khi căn đang mở đã rời danh sách từ trước rồi mới ghi cuộc gọi, lưu xong con trỏ có thể nhảy sang khung việc kia hoặc lên đầu trang, dù khung cũ còn dòng cần gọi.
  Căn cứ: Ca hiếm, cuộc gọi vẫn được lưu và không mất dữ liệu, người dùng chỉ cần bấm lại vào dòng muốn làm tiếp.
  file: `src/modules/workspace/ui/today-state.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): «Bỏ thay đổi» ở ô tìm, Ctrl+K, phím / và Lùi chỉ đo thứ biến mất, không đo nơi tới (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Nhưng nếu sau này chọn «Bỏ thay đổi» chỉ đóng khung mà không đi tới nơi đã bấm, bộ kiểm tự động có thể không phát hiện.
  Căn cứ: Hiện không mất dữ liệu và người dùng bấm lại là đi được; bổ sung phép đo sau này rẻ.
  file: `tests/e2e/roi-trang-hoi-truoc.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, thiếu đối chứng dương): `parts()` có thể rỗng mà cả hai vế về phần của căn vẫn xanh (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Bài kiểm trên trình duyệt có thể báo đạt mà chưa thật sự xem các phần hồ sơ của căn còn hay đã mất khi trang đọc lại.
  Căn cứ: Chỉ là độ chắc của phép đo, đã có một bài kiểm cặp đôi giữ cùng điều ấy, và bổ sung sau rất rẻ.
  file: `tests/e2e-db/hom-nay-doc-lai.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
