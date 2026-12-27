# Review findings: hop-hoi-mot-cach-tra-loi (round 1)

## Trong hợp đồng

- **Đổi người giữ: căn vừa bị để «không ai giữ» thì hộp «Mở lại» không bao giờ lưu được** — `src/modules/listings/ui/record-parts/keeper-change.tsx:320` · medium · AC: AC-1
  Khi rời hộp lúc đang lưu và máy chủ trả 409 `changed`, mã đọc lại người giữ hiện tại để `from` của bản nháp là người mới. Chú thích ngay trên đó nói rõ lý do: «the keeper read first would be refused for ever». Phép so là `now?.keeper?.name === outcome.name`, và nó luôn sai khi người khác vừa đổi căn sang KHÔNG AI GIỮ.  Trường hợp ấy, `app.change_list_agent` trả `keeper_name` null, và `answer()` trong src/modules/listings/keeper.ts đổi thành `keeper: { name: "" }`, nên `outcome.name === ""`. Còn GET list-agent trả `{ keeper: null }`, nên `now?.keeper?.name` là `undefined`. `undefined === ""` là false, `told` = false, và nháp giữ `from: ready.keeper` là người giữ cũ.  Cách gặp: căn do A giữ; quản lý mở hộp đổi sang B, bấm lưu rồi đóng hộp; trong lúc ấy người khác đã để căn không ai giữ. Lời báo có «Mở lại» hiện ra. Bấm «Mở lại» rồi lưu thì gửi `from: A`, máy chủ lại trả `changed`. `asLeft()` luôn ép `keeper: from` nên lần đọc lại khi mở hộp cũng không cứu được. Rời hộp lần nữa thì cùng phép so lại sai, nên vòng này lặp mãi. Hộp mở lại còn đánh dấu A là «đang giữ» dù căn không ai giữ.  Bài kiểm ở tests/hop-hoi/bang-hang.test.tsx («the way back saves from there») chỉ thử khi có người giữ mới tên «[Tên] B», không thử ca `keeper: null`.  Hướng sửa: coi `now !== null && (now.keeper?.name ?? "") === outcome.name` là đã báo, và dùng `now.keeper` (có thể null) làm `from`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hộp «Lưu người gửi» và «Sửa số» còn mất chữ khi lần lưu bị từ chối, nhưng chỉ được hoãn trong tệp bài kiểm, không có dòng nào trong hợp đồng hay sổ quyết định**
  Người dùng thấy gì: Ở hộp «Lưu người gửi» và «Sửa số», nếu đóng hộp lúc đang lưu rồi lần lưu bị từ chối, tên và số điện thoại vừa gõ mất hẳn, chỉ còn lời báo lỗi và không có «Mở lại».
  Căn cứ: Người dùng mất chữ đã gõ và phải gõ lại, không lộ dữ liệu; việc hoãn này chưa được chủ kho quyết nên cần thành một việc riêng có người định.
  file: `tests/hop-hoi/declared.ts`
  severity: medium
  Đề xuất: new-contract

- **Danh sách tệp canh (`paths`) của các phép đo bỏ sót hai tệp giữ luật «không ghi đè người khác» của hộp Gắn sang căn khác**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Sau này một thay đổi ở chỗ ghi của Bảng hàng có thể làm hỏng việc chặn ghi đè người khác mà kết quả đo cũ vẫn được coi là còn đúng.
  Căn cứ: Không mất hay lộ dữ liệu ở bản này; rủi ro chỉ nằm ở lần sửa sau và bổ sung sau thì rẻ.
  file: `_acceptance/hop-hoi-mot-cach-tra-loi/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): ca «đổi phiên hay đổi sàn thì dải mất» vẫn xanh khi dropWaysBack không làm gì**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này dải «Mở lại» của Đổi vai còn sót lại sau khi đăng xuất hay đổi sàn thì bộ kiểm không phát hiện.
  Căn cứ: Chưa thấy lỗi sản phẩm, nhưng đây là lưới giữ việc chữ phải mất khi đổi phiên hay đổi sàn; bổ sung sau thì rẻ.
  file: `tests/hop-hoi/doi-vai.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, đối chứng chỉ phủ một nơi): phép dò «không địa chỉ nào có chữ» không thể thấy chữ trong địa chỉ**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này chữ đã gõ bị đưa vào địa chỉ trang, phần lớn các hộp không có bài nào bắt được.
  Căn cứ: Chưa có dữ liệu nào bị lộ, nhưng chữ có thể là dữ liệu cá nhân nên nên ghi lại chỗ mù này; sửa sau rẻ.
  file: `tests/hop-hoi/way-back.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bài đọc «mọi tệp trình duyệt» bỏ sót dblclick() và mọi thư mục con**
  Người dùng thấy gì: Người dùng không gặp gì. Một số bài kiểm trên trình duyệt vẫn có thể bấm nhanh như máy mà không bị nhắc, nên về sau có thể đỏ xanh thất thường.
  Căn cứ: Chỉ ảnh hưởng độ tin của bộ kiểm, không mất hay lộ dữ liệu, sửa sau rẻ.
  file: `tests/hop-hoi/hai-cu.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay theo khuôn bên đọc): plainReach chỉ được đo trên DOM sonner tự gõ, các ca xếp chồng không có vòng rút từ thư viện thật**
  Người dùng thấy gì: Hôm nay chưa thấy gì sai. Nếu thư viện lời báo được nâng cấp và đổi cách dựng, lời báo thường có thể đè lên lời báo có «Mở lại» mà bộ kiểm vẫn xanh.
  Căn cứ: Hậu quả nhẹ, chỉ là che nhau trên màn và gạt đi được, chỉ xảy ra khi nâng thư viện.
  file: `tests/hop-hoi/notice-regions.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay, không rút từ cửa API): hai câu trả lời «không còn» mang mã 409 mà máy chủ không bao giờ gửi**
  Người dùng thấy gì: Người dùng không gặp gì hôm nay. Hai ca «bản ghi không còn» đang được thử với câu trả lời khác câu máy chủ thật gửi.
  Căn cứ: Chưa che lỗi nào, không đụng dữ liệu, sửa sau rất rẻ.
  file: `tests/hop-hoi/boxes.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
