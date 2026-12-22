# Review findings: nap-tep-boi-canh-va-bo-sung — round 2

## Trong hợp đồng

- **Cột «Quy cách hoàn thiện» / «Quy cách bàn giao» bị coi là cột hỏi ngày, nên số tầng không bao giờ được hỏi** — `src/modules/imports/supplement.ts:63` · low · AC: AC-7
  ASKS_WHEN là bản sửa của vòng 1 để bỏ cột «Ngày bàn giao». Nó loại mọi tiêu đề có chữ « quy » (ý là «quý»), nhưng sau khi bỏ dấu thì «Quy cách», «Quy chuẩn» cũng khớp.  Đã chạy finishColumnOf với bảng [«Mã căn», tiêu đề]: «Quy cách hoàn thiện», «Quy cách bàn giao» và «Quy chuẩn bàn giao» đều trả -1, còn «Hoàn thiện» và «Hiện trạng hoàn thiện» trả 1.  Khi hàm trả -1 thì rowCellsOf không đọc ô nào. Tệp ghi «xây thô 5 tầng» trong cột ấy sẽ không có câu hỏi «Lấy» số tầng (AC-7, AC-9), và không có dấu hiệu nào báo cho người dùng. Trước bản sửa, các tiêu đề này được nhận, nên đây là hồi quy do chính bản sửa.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hoàn tác lần nạp A xoá luôn dự án và lần khớp do lần nạp B cho căn, trái luật pending-unit-matches-once**
  Người dùng thấy gì: Hoàn tác một lần nạp cũ có thể xoá luôn dự án, phân khu và lần khớp mà một lần nạp sau, vẫn còn hiệu lực, đã ghi cho cùng căn. Màn hình không báo gì.
  Căn cứ: Hậu quả nặng vì mất dữ liệu âm thầm và người dùng phải tự phát hiện rồi gán lại; luật chấm của kho coi lỗi mất dữ liệu là loại chặn vòng, nên người quyết cần cân nhắc trước khi ship dù không tiêu chí nào phủ ca này.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: new-contract

- **Module imports tự gỡ dự án và lần khớp của PendingUnit bằng SQL thẳng vào bảng của company-config; vòng này mở rộng thêm sang unit_key và matched_at**
  Người dùng thấy gì: Người dùng chưa thấy khác gì. Rủi ro là lần sau đổi luật gỡ dự án thì dễ sửa sót phần hoàn tác.
  Căn cứ: Không tự làm mất hay lộ dữ liệu; đây là nợ bảo trì, có thể dọn sau.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: known-limits

- **Hoàn tác lần nạp cũ xoá dự án, phân khu và lần khớp mà một lần nạp khác còn sống đã ghi**
  Người dùng thấy gì: Đầu chủ hoàn tác một lần nạp cũ thì căn có thể mất dự án, phân khu và lần khớp do một lần nạp khác còn hiệu lực đã ghi. Không có thông báo nào.
  Căn cứ: Mất dữ liệu âm thầm, đã được người tìm lỗi chạy lại được, chỉ gỡ bằng cách tự phát hiện và gán lại; luật chấm của kho coi loại này là chặn vòng, nên cần người quyết xem xét trước khi ship.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là QUAN HỆ): ca «every pair of places is answered…» xanh dù cả 8 cặp trỏ vào một ca không có xung đột nào**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào. Nếu sau này máy đoán sai khi hai chỗ trong tệp nói khác nhau, bài kiểm tổng hợp có thể không phát hiện.
  Căn cứ: Không mất hay lộ dữ liệu; từng ca đoán vẫn được chấm riêng, chỉ lời tuyên phủ đủ mọi cặp là chưa được bảo đảm.
  file: `tests/nap-tep-boi-canh.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): `pairs` nói «every pair of places» nhưng thiếu cặp cùng tầm «tên trang trái dòng trên tiêu đề của chính trang ấy»**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào. Trường hợp tên trang và dòng đầu trang nói hai dự án, trong đó có dự án sàn tự tạo, chưa được kiểm.
  Căn cứ: Đã có ca đo cho dự án trong danh mục, không mất dữ liệu, và bổ sung ca sau này rẻ.
  file: `tests/fixtures/nhap-excel/boi-canh/dap-an.json`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, bộ lọc bỏ sót phần tử): bai-cu.sh nói «every import and project test that was on BASE» nhưng không chạy bài trình duyệt cũ nào**
  Người dùng thấy gì: Nếu hàng này làm hỏng một thao tác cũ trên màn nạp tệp, lượt nghiệm thu có thể không phát hiện và người dùng là người gặp trước.
  Căn cứ: Chưa thấy lỗi thật nào, nhưng lời hứa «các bài cũ vẫn xanh» mới được kiểm một phần nên người ký cần biết khoảng trống này.
  file: `_acceptance/nap-tep-boi-canh-va-bo-sung/rang/bai-cu.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): ca «follows the catalog's kind…» chỉ kiểm ô KHÔNG có loại hình máy bổ sung, không kiểm ô có loại hình của danh mục**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào. Nếu sau này ô loại hình ở hồ sơ căn hiện trống hoặc sai khi theo danh mục, bài kiểm này không báo.
  Căn cứ: Không mất hay lộ dữ liệu, và siết bài kiểm sau này rẻ.
  file: `tests/nap-tep-boi-canh-ho-so.test.tsx`
  severity: low
  Đề xuất: known-limits

- **«Hoàn tác» đổi dự án làm mất phân khu và nguồn mà lần nạp đã ghi (r1 · tệp đã đổi)**
  Người dùng thấy gì: Đổi dự án của một căn chờ rồi bấm «Hoàn tác» thì dự án trở lại nhưng phân khu do lần nạp ghi bị mất, và nguồn hiện thành sàn tự gõ.
  Căn cứ: Mất dữ liệu phân khu trên từng căn khi người dùng đổi rồi hoàn tác, không lộ dữ liệu ra ngoài, nhưng người dùng khó tự khôi phục nên cần ghi rõ để người ký cân nhắc.
  file: `src/modules/listings/save-door.ts`
  severity: medium
  Đề xuất: known-limits

- **Module imports ghi thẳng vào bảng của company-config để gỡ dự án và phân khu (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa thấy khác biệt gì; rủi ro là sau này sửa luật dự án và phân khu ở một nơi mà quên nơi kia.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, không lộ dữ liệu, chỉ làm việc bảo trì về sau tốn hơn.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: known-limits

- **Hai tệp vượt trần 800 dòng vì diff này, ba tệp đã vượt thì dài thêm (r1)**
  Người dùng thấy gì: Người dùng không thấy gì; chỉ người bảo trì đọc và sửa các phần này khó hơn.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, tách lúc này tốn công và có rủi ro hơn lợi ích.
  file: `src/modules/imports/table.ts`
  severity: low
  Đề xuất: wont-fix

- **Hoàn tác lần nạp không trả lại căn chờ đã khớp danh mục nhờ dự án của chính lần nạp ấy (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nạp nhầm dự án rồi hoàn tác thì căn chờ đã khớp danh mục vẫn giữ dự án sai, và nạp lại đúng dự án thì dòng ấy bị chặn là thuộc dự án khác.
  Căn cứ: Dữ liệu dự án sai có thể ở lại và người dùng không tự gỡ được, không lộ ra ngoài; hôm nay danh mục chưa có căn thấp tầng nhưng người ký nên cân nhắc kỹ.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): ma trận bổ sung E8 thiếu 6 trên 16 ô (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một số tình huống trả lời về loại hình chưa được thử tự động, nên nếu chúng sai sau này thì người dùng gặp trước khi ai phát hiện.
  Căn cứ: Chưa có lỗi nào được chỉ ra trên sản phẩm, chỉ thiếu bằng chứng đo; bổ sung sau rẻ.
  file: `tests/nap-tep-boi-canh-bo-sung.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): các cặp của bảng «Đoán» không được nhân với dự án sàn tự tạo, và thiếu cặp cùng tầm (r1 · tệp đã đổi)**
  Người dùng thấy gì: Vài tổ hợp bằng chứng trái nhau, nhất là với dự án sàn tự tạo, chưa được thử tự động nên máy đoán sai ở đó sẽ không bị phát hiện sớm.
  Căn cứ: Chưa có lỗi nào được chỉ ra, người dùng vẫn được hỏi và chốt trước khi ghi; bổ sung ca thử sau rẻ.
  file: `tests/nap-tep-boi-canh.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bộ đo hai chiều nói «every red sentence evals.yaml pins is seen once» nhưng bỏ cả hai câu đỏ của E16 (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì; phần kiểm giữ các bài cũ chưa được chứng minh là sẽ báo đỏ khi có người sửa bài cũ ngoài danh sách.
  Căn cứ: Không ảnh hưởng dữ liệu hay màn hình, chỉ làm niềm tin vào một phép kiểm nội bộ yếu hơn; bổ sung sau rẻ.
  file: `_acceptance/nap-tep-boi-canh-va-bo-sung/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): ca «marked as before this row, byte for byte» chỉ kiểm vắng khoá, không so với kết quả cũ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Lời hứa «để trống cả bốn thì tệp vào y như hôm nay» chưa được so trực tiếp với kết quả cũ, nên một thay đổi ngoài ý ở lối này có thể lọt.
  Căn cứ: Chưa có lỗi nào được chỉ ra, nhưng phép đo yếu ở đúng lời hứa không đổi hành vi; thêm đáp án ghi sẵn sau rẻ.
  file: `tests/nap-tep-boi-canh-bang.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): «the customer's page holds no source of any value» không có đối chứng dương (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì; một bài thử phụ về việc không lộ nguồn ra trang khách có thể xanh một cách vô nghĩa, nhưng bài khác đã đo cùng điều đó.
  Căn cứ: Không có lộ dữ liệu và đã có phép đo khác che cùng lời hứa, nên sửa thêm không đáng.
  file: `tests/nap-tep-boi-canh-nguon.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
