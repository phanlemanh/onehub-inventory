# Review findings: hop-hoi-mot-cach-tra-loi (round 3)

Hai mục đầu dưới «Ngoài hợp đồng» là cùng một vấn đề do hai bước tìm lỗi cùng báo: phép đo E4 của hồ sơ cham-hai-lan-khong-doi-gia không chạy được trên bản ghép.

## Trong hợp đồng

Không có phát hiện nào trong hợp đồng ở vòng này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Sau khi ghép hai hàng, phép đo E4 của cham-hai-lan-khong-doi-gia luôn đỏ: base.txt còn trỏ bản trước khi hàng hộp hỏi sửa hai bài đã ký**
  Người dùng thấy gì: Người dùng không thấy gì khác. Nhưng một phép kiểm đã ký của hàng chống chạm hai lần sẽ báo đỏ trên bản ghép và dừng trước khi kiểm lại được gì.
  Căn cứ: Không mất hay lộ dữ liệu vì chỉ là phép kiểm nội bộ, nhưng người giữ hồ sơ kia nên biết và quyết trước khi gộp, vì để nguyên thì phần kiểm lại ấy không chạy.
  file: `_acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **After merging row 462 into this branch, measure E4 of cham-hai-lan-khong-doi-gia always exits 1 before running any test**
  Người dùng thấy gì: Người dùng không thấy gì khác. Phần kiểm lại các bài đã ký của những hàng trước sẽ không chạy trên bản đang chấm, và lời báo đỏ đổ nhầm cho hàng khác.
  Căn cứ: Không đụng tới sản phẩm hay dữ liệu, nhưng nếu gộp nguyên trạng thì phép kiểm ấy đỏ tiếp trên nhánh chính, nên người quyết cần biết trước khi gộp.
  file: `_acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình, bộ dò không thấy thứ cần dò): ba ca E5 «chu-l», «nhom-toan-chu», «nhom-toan-chu-kem-chu» không thấy được chính ô số máy nếu nó đi nguyên**
  Người dùng thấy gì: Hiện số máy gõ lẫn chữ vẫn được che đúng. Nếu về sau việc che hỏng ở dạng số này, bài kiểm có thể không báo và số điện thoại có thể bị gửi đi nguyên.
  Căn cứ: Hôm nay chưa lộ dữ liệu nào, đây chỉ là chỗ hở trong việc canh, bổ sung sau rẻ, nhưng vì liên quan số điện thoại nên đáng ghi lại.
  file: `tests/nap-tep-che-so-ngan.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): ca «the answer says nobody keeps it now» tự gõ câu trả lời 409 với tên trống, không bài nào rút câu ấy từ cửa máy chủ**
  Người dùng thấy gì: Hiện mở lại hộp đổi người giữ khi căn không còn ai giữ vẫn lưu được. Nếu về sau câu trả lời của hệ thống đổi, lỗi bị từ chối mãi có thể quay lại mà bài kiểm không báo.
  Căn cứ: Người dùng chưa gặp lỗi và không mất dữ liệu, đây là chỗ hở trong việc canh và bổ sung sau rẻ.
  file: `tests/hop-hoi/bang-hang.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hộp «Lưu người gửi» và «Sửa số» còn mất chữ khi lần lưu bị từ chối, nhưng chỉ được hoãn trong tệp bài kiểm, không có dòng nào trong hợp đồng hay sổ quyết định (r1)**
  Người dùng thấy gì: Ở hộp «Lưu người gửi» và «Sửa số», nếu đóng hộp lúc đang lưu rồi lần lưu bị từ chối, tên và số điện thoại vừa gõ mất hẳn, chỉ còn lời báo lỗi và không có «Mở lại».
  Căn cứ: Người dùng mất chữ đã gõ và phải gõ lại, không lộ dữ liệu; việc hoãn này chưa được chủ kho quyết nên cần thành một việc riêng có người định.
  file: `tests/hop-hoi/declared.ts`
  severity: medium
  Đề xuất: new-contract

- **Danh sách tệp canh (`paths`) của các phép đo bỏ sót hai tệp giữ luật «không ghi đè người khác» của hộp Gắn sang căn khác (r1)**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Sau này một thay đổi ở chỗ ghi của Bảng hàng có thể làm hỏng việc chặn ghi đè người khác mà kết quả đo cũ vẫn được coi là còn đúng.
  Căn cứ: Không mất hay lộ dữ liệu ở bản này; rủi ro chỉ nằm ở lần sửa sau và bổ sung sau thì rẻ.
  file: `_acceptance/hop-hoi-mot-cach-tra-loi/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): ca «đổi phiên hay đổi sàn thì dải mất» vẫn xanh khi dropWaysBack không làm gì (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này dải «Mở lại» của Đổi vai còn sót lại sau khi đăng xuất hay đổi sàn thì bộ kiểm không phát hiện.
  Căn cứ: Chưa thấy lỗi sản phẩm, nhưng đây là lưới giữ việc chữ phải mất khi đổi phiên hay đổi sàn; bổ sung sau thì rẻ.
  file: `tests/hop-hoi/doi-vai.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, đối chứng chỉ phủ một nơi): phép dò «không địa chỉ nào có chữ» không thể thấy chữ trong địa chỉ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này chữ đã gõ bị đưa vào địa chỉ trang, phần lớn các hộp không có bài nào bắt được.
  Căn cứ: Chưa có dữ liệu nào bị lộ, nhưng chữ có thể là dữ liệu cá nhân nên nên ghi lại chỗ mù này; sửa sau rẻ.
  file: `tests/hop-hoi/way-back.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bài đọc «mọi tệp trình duyệt» bỏ sót dblclick() và mọi thư mục con (r1)**
  Người dùng thấy gì: Người dùng không gặp gì. Một số bài kiểm trên trình duyệt vẫn có thể bấm nhanh như máy mà không bị nhắc, nên về sau có thể đỏ xanh thất thường.
  Căn cứ: Chỉ ảnh hưởng độ tin của bộ kiểm, không mất hay lộ dữ liệu, sửa sau rẻ.
  file: `tests/hop-hoi/hai-cu.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay theo khuôn bên đọc): plainReach chỉ được đo trên DOM sonner tự gõ, các ca xếp chồng không có vòng rút từ thư viện thật (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay chưa thấy gì sai. Nếu thư viện lời báo được nâng cấp và đổi cách dựng, lời báo thường có thể đè lên lời báo có «Mở lại» mà bộ kiểm vẫn xanh.
  Căn cứ: Hậu quả nhẹ, chỉ là che nhau trên màn và gạt đi được, chỉ xảy ra khi nâng thư viện.
  file: `tests/hop-hoi/notice-regions.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay, không rút từ cửa API): hai câu trả lời «không còn» mang mã 409 mà máy chủ không bao giờ gửi (r1)**
  Người dùng thấy gì: Người dùng không gặp gì hôm nay. Hai ca «bản ghi không còn» đang được thử với câu trả lời khác câu máy chủ thật gửi.
  Căn cứ: Chưa che lỗi nào, không đụng dữ liệu, sửa sau rất rẻ.
  file: `tests/hop-hoi/boxes.tsx`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/4 lỗi rơi vào file không bộ đo nào phủ (_acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
