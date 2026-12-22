# Review findings: cho-ngan-mo-xong-that — round 3

## Trong hợp đồng

Không có finding nào của vòng này map vào một AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **openSheet does not reset its frame counter, so a second call on an open sheet can return after one frame (r1)**
  Người dùng thấy gì: Đã sửa ngoài thứ tự, trước khi anh định tuyến. Lần mở lại ngăn đang mở sẵn nay đếm lại từ đầu, không dùng số đếm cũ. Trước đó: Khi một bài kiểm mở lại ngăn đang mở sẵn, phép chờ kém chắc hơn một chút và về lý thuyết bài có thể đỏ oan.
  Căn cứ: Khuyên giữ bản sửa: E1, E2, E3, E6, E8 đã chạy trên bản này và xanh. Muốn gỡ: bỏ đoạn xoá số đếm trong hàm mở ngăn rồi chạy lại đúng năm phép đo ấy.
  file: `tools/e2e_templates/settle.ts`
  severity: low
  Đề xuất: wont-fix

- **The `opacity` option of `shown` has no caller (r1)**
  Người dùng thấy gì: Đã sửa ngoài thứ tự, trước khi anh định tuyến. Tuỳ chọn không ai dùng đã bỏ. Trước đó: Người dùng không thấy gì khác; bộ bài kiểm chỉ mang thêm một tuỳ chọn chưa ai dùng.
  Căn cứ: Khuyên giữ bản sửa: E5, E6, E8 đã chạy trên bản này và xanh. Muốn gỡ: thêm lại tuỳ chọn rồi chạy lại đúng ba phép đo ấy.
  file: `tools/e2e_templates/settle.ts`
  severity: low
  Đề xuất: wont-fix

- **HAND_WAITS pins absolute line numbers, so any unrelated line shift in 30 test files turns make check red with a wrong message (r2)**
  Người dùng thấy gì: Người làm việc khác chỉ cần thêm một dòng vào tệp bài kiểm là lượt kiểm chung có thể đỏ, kèm lời báo sai rằng có phép chờ mới. Người dùng sản phẩm không thấy gì.
  Căn cứ: Không đụng người dùng hay dữ liệu, chỉ tốn công đội làm, và cách ghi theo dòng là điều người duyệt đã chốt trong tiêu chí.
  file: `tools/e2e_templates/e2e-templates.test.ts`
  severity: medium
  Đề xuất: known-limits

- **E4: the approved command does not check that the two old cases are unchanged, and the red direction has no recorded run (r2)**
  Người dùng thấy gì: Hành vi hiện đúng, nhưng bằng chứng lưu lại chưa tự chứng được rằng hai ca báo lỗi cũ giữ nguyên, và chưa có lượt thử phá nào được ghi cho chúng.
  Căn cứ: Người dùng không bị ảnh hưởng; đây là lỗ hổng về bằng chứng, đọc tay đã xác nhận hai ca không đổi.
  file: `_acceptance/cho-ngan-mo-xong-that/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **The comment above the control rows of HAND_WAITS now labels an ordinary wait from main as an «old wait kept as the control» (r2)**
  Người dùng thấy gì: Người làm hàng sau đọc ghi chú trong bảng có thể bỏ sót một phép chờ cần đổi vì tưởng nó được cố ý giữ lại. Người dùng sản phẩm không thấy gì.
  Căn cứ: Chỉ là ghi chú nội bộ sai, không đụng dữ liệu, sửa rất rẻ khi làm hàng sau.
  file: `tools/e2e_templates/e2e-templates.test.ts`
  severity: low
  Đề xuất: known-limits

- **The doc comment of `shown` leaves out its strictest condition: every ancestor must also be settled at opacity 1 (r2)**
  Người dùng thấy gì: Người viết bài kiểm mới có thể gặp báo lỗi chưa dừng sau một lúc chờ mà mô tả của hàm không giải thích vì sao. Người dùng sản phẩm không thấy gì.
  Căn cứ: Chỉ là tài liệu thiếu cho đội làm, không ảnh hưởng người dùng, bổ sung rẻ.
  file: `tools/e2e_templates/settle.ts`
  severity: low
  Đề xuất: known-limits

- **The E6 control accepts a second message, so it can pass without the pinned one in evals.yaml (r2)**
  Người dùng thấy gì: Phép thử đối chứng dưới tải có thể được tính đạt dù không in đúng lời báo lỗi mà hồ sơ đã hứa. Nó vẫn phân biệt được cách chờ cũ với cách chờ mới.
  Căn cứ: Không ảnh hưởng người dùng; là chỗ lời hồ sơ và phép đo chưa khớp, sửa rẻ.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/tai.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bàn E1–E5 xanh khi chỉ MỘT ca qua, nên ca đối chứng «ham cu» hay ca của AC-4 mất đi mà không ai hay (r2)**
  Người dùng thấy gì: Nếu sau này một ca kiểm hay ca đối chứng bị đổi tên, xoá hoặc bỏ qua, lượt nghiệm thu vẫn có thể báo đạt mà không ai hay.
  Căn cứ: Hiện chưa ca nào mất và người dùng không bị ảnh hưởng; rủi ro chỉ ở độ tin của bằng chứng, siết thêm là việc nhỏ.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp, chỉ kiểm một điểm mỗi tệp): E8 hứa «mọi bài của 25 tệp ở bốn khổ có trong báo cáo» nhưng doi-chieu.mjs chỉ đòi mỗi tệp có ít nhất một bài qua (r2)**
  Người dùng thấy gì: Lượt đối chiếu toàn bộ có thể báo đạt dù thiếu bài hoặc thiếu cả một cỡ màn hình trong báo cáo. Lượt chạy thật vẫn có đủ số lượt.
  Căn cứ: Người dùng không bị ảnh hưởng; chỉ là phép đo lỏng hơn lời hứa, người ký có thể muốn siết vì việc này rẻ.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/doi-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): E6 đọc «0 ca đỏ» từ mã thoát, số lượt qua chỉ được in ra chứ không được khẳng định (r2)**
  Người dùng thấy gì: Phép thử dưới tải có thể báo đạt cả khi phần lớn ca bị bỏ qua và không hề chạy.
  Căn cứ: Người dùng không bị ảnh hưởng và chưa thấy ca nào bị bỏ qua; siết số lượt là việc nhỏ nếu người ký muốn chắc hơn.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/tai.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính không chứng được điều kiện): «đối chứng dương» của ca «ngan truoc hydrate» xanh cả khi phép đọc hỏng, và không chỗ nào chứng rằng script của trang thật sự bị giữ (r2)**
  Người dùng thấy gì: Bài kiểm cho tình huống bấm khi trang chưa sẵn sàng có thể vẫn báo đạt dù tình huống đó không còn được dựng lên thật.
  Căn cứ: Người dùng không bị ảnh hưởng; là độ tin của một bài kiểm, từng xanh rỗng một lần nên người ký nên biết.
  file: `tests/e2e/settle.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (hứa một quan hệ với gốc, chỉ kiểm chuỗi có mặt): E4 tuyên hai ca có sẵn «không sửa một chữ (diff rỗng so với gốc nhánh)» nhưng lệnh của E4 không so gì với gốc (r2)**
  Người dùng thấy gì: Hồ sơ hứa hai ca báo lỗi cũ không sửa một chữ, nhưng không có phép đo nào tự kiểm điều đó. Đọc tay thì chúng đúng là không đổi.
  Căn cứ: Người dùng không bị ảnh hưởng, hành vi đúng; chỉ thiếu bằng chứng tự động.
  file: `_acceptance/cho-ngan-mo-xong-that/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): toast của AC-5 vẫn là HTML tự viết với đúng thuộc tính mà shown() đọc (r2)**
  Người dùng thấy gì: Nếu thư viện thông báo nổi đổi cách hiển thị, bài kiểm vẫn báo đạt trong khi phép chờ trên thông báo thật có thể không còn đúng.
  Căn cứ: Chỉ xảy ra khi nâng cấp thư viện, không lộ hay mất dữ liệu, và đã được đề xuất ghi hạn chế ở vòng trước.
  file: `tests/e2e/settle.spec.ts`
  severity: low
  Đề xuất: known-limits

- **The `paths` of E8 leave out the record's rang/** folder, so a change to the E8 bench does not mark its evidence stale (r1)**
  Người dùng thấy gì: Đã sửa trước vòng 2: sửa bàn đo của E8 thì bằng chứng của nó tự hết hiệu lực. Trước đó: Nếu sau này ai nới lỏng cách chấm của phép đo chạy trọn bộ, kết quả đạt cũ vẫn được coi là còn hiệu lực và không ai bị nhắc chạy lại.
  Căn cứ: Không còn việc phải làm; đã kiểm bằng cách đọc mã ở bản được chấm.
  file: `_acceptance/cho-ngan-mo-xong-that/evals.yaml`
  severity: medium
  Đề xuất: wont-fix

- **The expected text of several evals no longer matches the bench (old function in rang/, 42 callers, make e2e) (r1)**
  Người dùng thấy gì: Đã sửa trước vòng 2: câu mô tả của các phép đo khớp với thứ chúng chạy. Trước đó: Người đọc hồ sơ nghiệm thu so kết quả với mô tả sẽ thấy không khớp và khó biết phép đo đã chạy đúng điều được duyệt hay chưa.
  Căn cứ: Không còn việc phải làm; đã kiểm bằng cách đọc mã ở bản được chấm.
  file: `_acceptance/cho-ngan-mo-xong-that/evals.yaml`
  severity: low
  Đề xuất: wont-fix

- **pha.sh says a lot passes only when every aimed case is red, but it accepts a single red case (r1)**
  Người dùng thấy gì: Đã sửa trước vòng 2: bước thử phá chỉ đạt khi mọi ca nhắm tới đều đỏ với đúng lời báo của ca ấy. Trước đó: Bước thử phá có thể báo đạt dù một phần các ca đáng lẽ phải đỏ vẫn xanh, nên người đội phát triển tin bài kiểm bắt lỗi tốt hơn thực tế.
  Căn cứ: Không còn việc phải làm; đã kiểm bằng cách đọc mã ở bản được chấm.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/pha.sh`
  severity: medium
  Đề xuất: wont-fix

- **`shown` pins one element handle, so an element that is replaced during the wait times out as «chua dung» (r1)**
  Người dùng thấy gì: Đã sửa trước vòng 2: phần tử bị vẽ lại giữa lúc chờ thì phép chờ tìm phần tử mới. Trước đó: Nếu màn hình vẽ lại một phần tử đúng lúc bài kiểm đang chờ, bài sẽ đỏ oan sau khoảng 20 giây với lời báo dễ gây hiểu nhầm.
  Căn cứ: Không còn việc phải làm; đã kiểm bằng cách đọc mã ở bản được chấm.
  file: `tools/e2e_templates/settle.ts`
  severity: low
  Đề xuất: wont-fix

- **The doc comment of SLIDE_LATE sits above LATE_FRAMES (r1)**
  Người dùng thấy gì: Đã sửa trước vòng 2: lời giải thích nằm đúng chỗ. Trước đó: Người dùng không thấy gì; người đọc bài kiểm có thể hiểu nhầm lời giải thích thuộc về phần nào.
  Căn cứ: Không còn việc phải làm; đã kiểm bằng cách đọc mã ở bản được chấm.
  file: `tests/e2e/settle.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **pha.sh báo lô phá thử ĐẠT khi chỉ một ca đỏ, trong khi chú thích nói mọi ca nhắm phải đỏ với thông điệp ghim (r1)**
  Người dùng thấy gì: Đã sửa trước vòng 2, cùng chỗ với mục bước thử phá ở trên. Trước đó: Bước thử phá có thể báo đạt dù có ca vẫn xanh khi đáng lẽ phải đỏ, nên một lớp bảo vệ bị mất mà không ai hay.
  Căn cứ: Không còn việc phải làm; đã kiểm bằng cách đọc mã ở bản được chấm.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/pha.sh`
  severity: medium
  Đề xuất: wont-fix

- **shown() giữ một ElementHandle cố định: phần tử bị thay trong lúc chờ thì kẹt đủ 20 giây rồi báo sai «chua dung» (r1)**
  Người dùng thấy gì: Đã sửa trước vòng 2, cùng chỗ với mục phần tử bị vẽ lại ở trên. Trước đó: Nếu màn hình vẽ lại phần tử trong lúc bài kiểm chờ, bài đỏ oan sau khoảng 20 giây và người đọc tưởng hiệu ứng chuyển động không dừng.
  Căn cứ: Không còn việc phải làm; đã kiểm bằng cách đọc mã ở bản được chấm.
  file: `tools/e2e_templates/settle.ts`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 4 (âm tính không đối chứng dương): E8 cho mọi bài bị bỏ qua của nơi gọi lọt, không so với gốc (r1)**
  Người dùng thấy gì: Đã sửa trước vòng 2: bài bị bỏ qua chỉ được nhận khi bản gốc cũng bỏ qua đúng bài ấy. Trước đó: Phép đo chạy trọn bộ có thể báo đạt dù một số bài bị bỏ qua không chạy, nên không chắc mọi màn hình liên quan đã được kiểm.
  Căn cứ: Không còn việc phải làm; đã kiểm bằng cách đọc mã ở bản được chấm.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/doi-chieu.mjs`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 4 (âm tính thiếu đối chứng đúng điều kiện): đối chứng của E6 chạy với khung trễ 150 ms, không phải cấu hình tải của lượt đo (r1)**
  Người dùng thấy gì: Phép đo dưới tải không tự chứng được rằng tải đủ nặng để lộ lỗi cũ, nên kết quả xanh đảm bảo ít hơn mô tả.
  Căn cứ: Anh đã chọn giữ khung hình trễ ở lượt đối chứng ngày 22/12 (sổ, dòng 40); ghi lại thành giới hạn cho người đọc sau.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/tai.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): khẳng định lớp phủ đã xong vẫn xanh khi lớp phủ không tồn tại (r1)**
  Người dùng thấy gì: Đã sửa trước vòng 2: bài kiểm đòi lớp nền mờ có mặt trước đã. Trước đó: Nếu lớp nền mờ phía sau ngăn biến mất hoặc đổi tên, bài kiểm vẫn báo xanh và không ai được cảnh báo.
  Căn cứ: Không còn việc phải làm; đã kiểm bằng cách đọc mã ở bản được chấm.
  file: `tests/e2e/settle.spec.ts`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét lớp, chỉ đo tổng): pha.sh báo lô đạt khi chỉ một ca đỏ, dù hứa mọi ca nhắm đều đỏ (r1)**
  Người dùng thấy gì: Đã sửa trước vòng 2, cùng chỗ với mục bước thử phá ở trên. Trước đó: Bước thử phá có thể báo đạt chỉ nhờ một ca đỏ, che mất việc các ca khác không bắt được lỗi.
  Căn cứ: Không còn việc phải làm; đã kiểm bằng cách đọc mã ở bản được chấm.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/pha.sh`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): toast của AC-5 là HTML tự viết, không phải toast sonner thật (r1)**
  Người dùng thấy gì: Nếu sau này thư viện thông báo nổi đổi cách hiện, bài kiểm có thể vẫn xanh trong khi phép chờ đã hỏng với thông báo thật.
  Căn cứ: Hiện chưa sai, không đụng người dùng hay dữ liệu; chỉ là rủi ro khi nâng cấp thư viện.
  file: `tests/e2e/settle.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp, thiếu ca): AC-5 hứa giữ hai thông điệp của shown nhưng «<tên>: chua dung» không có ca nào (r1)**
  Người dùng thấy gì: Đã sửa trước vòng 2: có ca canh lời báo «chưa dừng». Trước đó: Nếu sau này phép chờ cho qua một phần tử không bao giờ đứng yên, hoặc đổi lời báo lỗi, không bài nào phát hiện.
  Căn cứ: Không còn việc phải làm; đã kiểm bằng cách đọc mã ở bản được chấm.
  file: `tests/e2e/settle.spec.ts`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 1 (đo bản khác với vật được giao): E7 không đọc bảng quet-lop.md mà tiêu chí và expected nêu tên (r1)**
  Người dùng thấy gì: Bảng liệt kê các chỗ tự chờ hiệu ứng có thể lệch dần với thực tế mà không ai được báo, khiến người làm hàng sau dựa vào số liệu sai.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; chỗ mới phát sinh vẫn bị bài canh bắt, phần lệch chỉ ở tài liệu.
  file: `tools/e2e_templates/e2e-templates.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
