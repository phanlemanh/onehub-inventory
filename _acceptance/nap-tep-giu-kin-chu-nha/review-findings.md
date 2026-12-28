# Review findings: nap-tep-giu-kin-chu-nha (round 5)

## Trong hợp đồng

Vòng này không có mục nào. Mục còn mở của bốn vòng trước do người ghi sổ của dãy C đối chiếu lại bằng tay trên cùng commit, xem mục cuối tệp.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật owner-column-never-imported (ontology và wiki) vẫn khai «HSĐT» bị bỏ khi tên cột có chữ chỉ chủ ở bất cứ đâu, trái với mã**
  Người dùng thấy gì: Tài liệu luật nói cột như «HSĐT của chủ» bị bỏ khi nạp tệp, nhưng thực tế cột ấy vẫn vào sàn và mọi người trong sàn đọc được. Người tin vào tài liệu sẽ tưởng đã được che.
  Căn cứ: Sản phẩm chạy đúng phạm vi đã hứa và chỗ sai nằm ở lời mô tả, sửa rẻ; nhưng nên ghi rõ vì nó liên quan thông tin chủ nhà và dễ gây yên tâm nhầm.
  file: `ontology/entities/ImportRun.yaml`
  severity: medium
  Đề xuất: known-limits

- **Ontology và wiki nói tên cột thường dưới ô gộp phải viết đúng dấu, còn mã nhận cả tên không dấu**
  Người dùng thấy gì: Người dùng không thấy khác gì. Người đọc tài liệu luật sẽ không biết rằng tên cột thường viết không dấu dưới ô gộp cũng được cho vào sàn.
  Căn cứ: Không mất hay lộ dữ liệu ngoài điều đã hứa, chỉ tài liệu thiếu một ngoại lệ; sửa rẻ khi có dịp.
  file: `ontology/entities/ImportRun.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): tên cột thường viết không dấu chỉ đo 10 trên 35 tên, gỡ 25 tên còn lại khỏi luật bài vẫn xanh**
  Người dùng thấy gì: Hiện người dùng không gặp gì. Nếu sau này một thay đổi làm cột thường viết không dấu như «Tai chinh» bị bỏ oan khi nạp tệp, sẽ không có kiểm tra nào báo.
  Căn cứ: Rủi ro chỉ ở lần sửa sau và theo hướng mất cột, không lộ dữ liệu; ghi lại để bổ sung khi đụng tới phần này.
  file: `tests/nap-tep-giu-kin-chu-nha-o-gop.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): danh sách đóng đơn vị đo chỉ đo chiều «đủ», thêm đơn vị lạ vào luật bài vẫn xanh**
  Người dùng thấy gì: Hiện người dùng không gặp gì. Nếu sau này ai đó nới danh sách đơn vị đo, cột số điện thoại chủ nhà có thể lọt vào sàn mà không kiểm tra nào báo.
  Căn cứ: Chưa lộ dữ liệu hôm nay, nhưng hướng hỏng về sau là lộ thông tin chủ nhà nên đáng ghi vào hạn chế đã biết.
  file: `tests/nap-tep-giu-kin-chu-nha-o-gop.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): các dạng đơn vị hợp đồng kê đích danh không được đo, gỡ khỏi luật bài vẫn xanh**
  Người dùng thấy gì: Hiện người dùng không gặp gì. Nếu sau này một thay đổi làm cột giá hay phí kèm đơn vị bị bỏ oan, có thể không kiểm tra nào báo.
  Căn cứ: Hậu quả nhẹ, chỉ xảy ra nếu có sửa sai về sau và không lộ dữ liệu; đo cho đủ mọi dạng không đáng công.
  file: `tests/nap-tep-giu-kin-chu-nha-o-gop.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét LỚP, thiếu ma trận viết trước): lượt quét chữ chỉ người «không dấu» lấy chính luật đang đo làm đáp án, chữ nào luật cho lọt thì ca bỏ qua**
  Người dùng thấy gì: Hiện người dùng không thấy gì khác. Nếu sau này máy thôi nhận một chữ chỉ người viết không dấu, cột chủ nhà có thể vào sàn hoặc gửi vài ô mẫu cho Claude mà không kiểm tra nào báo.
  Căn cứ: Chưa lộ dữ liệu hôm nay nhưng hướng hỏng về sau là lộ thông tin chủ nhà, nên cần ghi lại rõ để người sửa sau biết.
  file: `tests/nap-tep-giu-kin-chu-nha-dinh.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): phép so «no word more and no word less» bỏ sót danh sách đóng thứ ba, thêm tên lạ vào TWO_WAYS bài vẫn xanh**
  Người dùng thấy gì: Hiện người dùng không gặp gì. Nếu sau này có người thêm một tên kết thúc bằng «tel» vào nhóm được cho qua, cột ấy sẽ vào sàn mà không kiểm tra nào báo.
  Căn cứ: Chỉ rủi ro khi có người sửa danh sách sau này, nhưng theo hướng mở cửa cho dữ liệu nên nên ghi lại.
  file: `tests/nap-tep-giu-kin-chu-nha-dai.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): danh sách đóng «không tính là người» còn địa danh không có ca nào, gỡ «Ông Đốc», «Ông Lãnh» khỏi luật bài vẫn xanh**
  Người dùng thấy gì: Hiện người dùng không gặp gì. Nếu sau này luật làm rơi hai địa danh «Ông Đốc», «Ông Lãnh», một cột thường mang tên ấy có thể bị bỏ oan mà không kiểm tra nào báo.
  Căn cứ: Trường hợp rất hiếm, hỏng thì chỉ mất một cột và không lộ dữ liệu; không đáng mở việc riêng.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm-tính-một-mình): `phoneToo` = [] dùng bộ lọc không nhận cách viết không dấu, nên mù với 2 trong 5 kiểu gõ mà chính ca ấy sinh ra (r3)**
  Người dùng thấy gì: Hôm nay các cột số điện thoại viết không dấu vẫn bị bỏ đúng. Nhưng nếu lần sửa sau lỡ mở cho chúng vào, bài kiểm tự động có thể không phát hiện.
  Căn cứ: Không có dữ liệu nào đang lộ và điểm yếu chỉ nằm ở khả năng phát hiện lỗi về sau, nên ghi nhận là hạn chế đã biết.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/8 lỗi rơi vào file không bộ đo nào phủ (ontology/entities/ImportRun.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.

## Mục của bốn vòng trước, đối chiếu lại tại 16e8eaa32

Bốn vòng trước nêu 22 mục ngoài hợp đồng, không tính mục lặp. Đọc lại mã và bài kiểm từng mục:

- 17 mục đã sửa. Vòng 1: cả sáu (luật có trong từ vựng; bài bỏ mọi khoảng trắng, 3.392 cách, và hỏi đủ chừng ấy ở lối gửi Claude; trường và mẫu cũ dựng bằng chính hàm ghi; so cả đích, dấu và lý do; phép tìm số có đối chứng dương). Vòng 2: cả tám («DT chuẩn», «Stella · Giá bán», «Giá USDT» vào sàn đúng; lời luật nói tên cột vẫn lưu và kể ngoại lệ; quét sau «Ten», «So», «DT»; ký tự vô hình ở mọi chỗ). Vòng 3: ba mục đầu (lời luật kể đủ ba danh sách; mọi chữ chỉ người của hợp đồng đều được đo; hai danh sách từ thường so bằng nhau hai chiều).
- 4 mục của vòng 4 lặp lại ở vòng này, ở trên: «HSĐT của chủ», lượt quét không dấu, danh sách «không tính là người», danh sách đóng thứ ba.
- 1 mục còn mở, vòng này không nêu lại: `phoneToo` của vòng 3, đã đưa vào mục Ngoài hợp đồng ở trên với nhãn (r3).
