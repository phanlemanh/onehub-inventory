## Trong hợp đồng

- **guardSuggestions counts a column twice against the 20-field limit, so valid custom-field guesses are silently dropped** — `src/modules/imports/suggest.ts:132` · medium · AC: AC-4
  In customOf, `others = [...newFieldsBesides(ctx.columns, index), ...keptNames]`. When an earlier column already has a kept custom suggestion, newFieldsBesides still returns the old name the three tiers gave that column, and keptNames adds its suggested new name. That one column then takes two places in `liveFields`. It can only ever create one field: the old one if the person declines, the new one if the person accepts. Once (company fields + other new-field columns + guesses already kept) reaches FIELD_LIMIT = 20, checkFieldDraft returns `field-limit` and every later custom guess in the file is dropped. No log line or screen message says why; only the `kept` count is lower.  I reproduced this by running matchColumns, columnsToAsk and guardSuggestions on files whose open columns are all `new-field`, with one valid renamed custom guess per column: - Company with 0 fields, 12 open columns: 9 of 12 guesses kept. - Company with 8 fields, 8 open columns: 5 of 8 kept. - Company with 10 fields, 8 open columns: 3 of 8 kept. - Control, 0 fields and 10 open columns: 10 of 10 kept.  In each case I then passed all the guesses, including the dropped ones, to matchColumns as the person's choices. It refused 0 columns, so the import itself accepts the full set within the limit. The guard is therefore stricter than the AC-4 rule (drop only when the 20-field limit is really exceeded), and it removes valid guesses because of other columns' valid guesses. Which guesses are lost depends on the order of the answer: the later ones go.  Fix: keep both names for the name-taken check, but count each column once for the limit. For example, leave columns that already have a kept suggestion out of the newFieldsBesides part of the count.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Two new import business rules live only in code: what may leave the machine for Claude, and when a named number column may become price or area**
  Người dùng thấy gì: Hai luật quan trọng (cái gì được gửi ra ngoài cho AI, và khi nào cột số được coi là giá hay diện tích) chưa được ghi vào tài liệu nghiệp vụ. Người dùng không thấy khác biệt, nhưng người sau đọc tài liệu sẽ không biết các luật này.
  Căn cứ: Chỉ là thiếu ghi chép, không ảnh hưởng dữ liệu hay thao tác của người dùng, và bổ sung sau rất rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: medium
  Đề xuất: known-limits

- **No deploy path can supply ANTHROPIC_API_KEY, so the guess is silently off on staging and production, and the record names a command that cannot set the key**
  Người dùng thấy gì: Trên bản thử và bản chính thức, tính năng máy đoán sẽ chưa hiện vì chưa có chìa khoá AI; người dùng vẫn nạp tệp bình thường bằng ba tầng cũ. Ghi chú vận hành đang nói sai lệnh nào cài chìa khoá.
  Căn cứ: Không mất dữ liệu và màn vẫn dùng được, chỉ là tính năng mới chưa bật, và chủ kho đã định bật ở hàng sau.
  file: `src/modules/imports/suggest.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): vế «tên trùng» ở E4 (f) xanh nhờ trần 20 trường, không nhờ luật tên trùng**
  Người dùng thấy gì: Một bài kiểm tra tưởng đang bảo vệ việc từ chối tên trường trùng, nhưng thực ra có thể vẫn xanh nếu luật ấy hỏng. Người dùng chưa gặp lỗi nào.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, luật vẫn được kiểm ở chỗ khác, và thêm ca đối chứng sau là việc nhỏ.
  file: `tests/db/nap-tep-ai-de-xuat.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, thiếu ma trận toàn phần): ma trận CHỌN CỘT bỏ sót 3 trong 20 kết cục của ba tầng**
  Người dùng thấy gì: Bài kiểm tra việc chọn cột gửi cho AI chưa phủ ba loại kết cục; nếu sau này ai vô tình cho gửi thêm loại cột đó ra ngoài, bài kiểm tra sẽ không báo.
  Căn cứ: Hiện chưa có cột nào bị gửi sai, rủi ro chỉ xuất hiện khi mã bị sửa sau này, và bổ sung ca kiểm rất rẻ.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (mẫu viết tay theo khuôn bên đọc, không round-trip): «ràng buộc của bảng company_fields» ở (b15) là một hàm JS chép tay**
  Người dùng thấy gì: Bài thử ngẫu nhiên kiểm tên trường theo bản chép tay của luật cơ sở dữ liệu chứ không ghi thật; nếu hai bên lệch nhau, bài vẫn xanh trong khi một tên trường lạ có thể bị cơ sở dữ liệu từ chối lúc áp.
  Căn cứ: Chưa có lỗi thật nào được chỉ ra, người dùng chỉ thấy khi gặp tên lạ hiếm, và có thể thử lại hoặc đổi tên.
  file: `tests/nap-tep-ai-ngau-nhien.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ phủ một phần): (b7) «every word of the dictionary» bỏ qua NUMBER_FIELD_WORDS, và bộ đọc độc lập của E2 (c) lại lấy chính danh sách ấy làm chuẩn**
  Người dùng thấy gì: Danh sách từ chỉ trường số (như «Tầng», «DT») chưa có bài kiểm tra xác nhận từng từ đều có nguồn; nếu ai thêm nhầm một từ, từ ấy sẽ được gửi nguyên chữ ra ngoài máy mà không bị phát hiện.
  Căn cứ: Hiện không có từ sai nào, từ trong danh sách là từ chỉ trường nên rủi ro lộ dữ liệu người thấp, và bổ sung kiểm sau là việc nhỏ.
  file: `tests/nap-tep-ai-cho-qua.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): ca «cua loi» đếm 0 dải báo trước khi trả lời lỗi chắc chắn về tới màn**
  Người dùng thấy gì: Bài kiểm tra trình duyệt về lúc AI lỗi có thể xanh dù một dải báo hiện trễ một nhịp. Nếu lỗi ấy có thật, người dùng sẽ thấy dải báo mà hợp đồng bảo là không hiện.
  Căn cứ: Chưa có bằng chứng dải báo thật sự hiện, bài jsdom khác đã đo phần này chắc hơn, và người dùng không mất dữ liệu.
  file: `tests/e2e-db/nap-tep-ai.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo chữ của mã nguồn thay vì đầu ra): E5 chứng minh «chỉ đọc trả lời sau checked()» bằng vị trí chuỗi trong tệp**
  Người dùng thấy gì: Một bài kiểm tra chỉ nhìn thứ tự chữ trong tệp mã chứ không chạy thật, nên có thể xanh sai. Người dùng không bị ảnh hưởng vì bài khác đã kiểm hành vi thật.
  Căn cứ: Hành vi thật đã được kiểm ở chỗ khác nên hậu quả gần như không có, sửa tốn công hơn lợi ích.
  file: `tests/nap-tep-ai-mot-cua.test.ts`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
