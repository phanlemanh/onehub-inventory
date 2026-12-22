# Review findings: cho-ngan-mo-xong-that — round 1

## Trong hợp đồng

- **The old-wait control cases carry @cho, so the signed repeat measure kiem_chung_lap now includes cases known to go red at random** — `tests/e2e/settle.spec.ts:216` · high · AC: AC-6
  Five control cases («…: ham cu …», lines 216, 236, 255, 345, 382) are tagged @cho and listed in CHO_TESTS (tools/e2e_templates/settle.ts:200-212). By the repo's convention (settle.ts:148-152) the @cho tag means «kiem_chung_lap repeats exactly these on a slowed CPU». That command is in _acceptance/config.yaml:72: `E2E_CPU_THROTTLE=4 npx playwright test --grep @cho --project=360 --project=1024 --repeat-each=20`. Its measure is E9 of the signed-off record bo-kiem-chung-khi-dang-nhap, which requires 0 failed and 0 flaky.  This branch's own evidence says the controls do not hold under that throttle. rang/tai.sh:11-12 says a slowed CPU fools the old wait «78 times in 80, not 80», and decision d-20261222T001022Z-19 says keeping them in the load run makes E6 red «theo may rủi của hàm cũ». The branch excludes them only in its own bench (`--grep-invert "ham cu"`), not in the shared measure. E9 of the other record can therefore go red at random because of this change.  The controls pass only when the old wait loses a timing race, and they also run in every `make e2e`, which this change is meant to make less flaky. They call openSheetCu/shownCu, not the shared waits, so they do not belong in the list of tests that wait through settle.ts.
- **The E6 bench measures less than the signed criterion: it drops the @cho controls while AC-6 and evals.yaml still say every @cho case** — `_acceptance/cho-ngan-mo-xong-that/rang/tai.sh:13` · medium · AC: AC-6
  AC-6 says that under load no @cho case of tests/e2e/settle.spec.ts goes red. The `expected` of E6 in evals.yaml spells out the command `--grep @cho --repeat-each=20 --workers=8` with 0 red. The bench runs `--grep @cho --grep-invert "ham cu"`, which removes 5 of the 18 tagged cases after they went red in a load run (1357/1360).  The change is recorded only as a machine `fix` line (d-20261222T001022Z-19). evals.yaml was not updated, and the later line d-20261222T022323Z-25 says the measure and its expected text are unchanged. A green E6 therefore does not prove the text that was approved. Either untag the controls, so that «every @cho case» is true again, or bring the narrowed measure to the approver.
- **Năm ca đối chứng «ham cu» mang thẻ @cho, nên lệnh kiem_chung_lap có sẵn (CPU chậm 4 lần, lặp 20) giờ chạy cả ca đã biết là chập chờn** — `tests/e2e/settle.spec.ts:216` · high · AC: AC-6
  Các ca ở dòng 216, 236, 255, 345, 382 («…: ham cu …») khẳng định HÀM CŨ phải trả về sớm hoặc bấm hai lần. Đây là phép canh giờ: ví dụ dòng 223 chỉ xanh khi bài đọc được opacity trong khoảng 700 ms sau khi ngăn gắn vào. Cả năm ca mang `tag: "@cho"` và nằm trong CHO_TESTS (settle.ts:200-212). `_acceptance/config.yaml:72` định nghĩa kiem_chung_lap là `E2E_CPU_THROTTLE=4 npx playwright test --grep @cho --project=360 --project=1024 --repeat-each=20`, không có --grep-invert, và playwright.config.ts không đặt retries. Chính nhánh này đã đo các ca đó không ổn định dưới đúng mức bóp ấy: rang/tai.sh:11-13 ghi «a slowed CPU fools 78 times in 80, not 80», và dòng fix d-20261222T001022Z-19 ghi hai lượt đỏ của E6 là ca đối chứng hàm cũ không bị lừa. tai.sh tự tránh bằng `--grep-invert "ham cu"`, còn kiem_chung_lap (E9 của bo-kiem-chung-khi-dang-nhap) không được sửa. Kết quả: lệnh ấy có thêm 5 ca x 2 khổ x 20 = 200 lượt đối chứng và dễ đỏ oan dù openSheet/shown đúng, tức là đưa lại loại đỏ oan mà hàng này định bỏ. Các ca này cũng chạy trong `make e2e` thường, không có lần thử lại. Hướng sửa: bỏ @cho và mục CHO_TESTS của các ca «ham cu», hoặc loại chúng trong kiem_chung_lap.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The `paths` of E8 leave out the record's rang/** folder, so a change to the E8 bench does not mark its evidence stale**
  Người dùng thấy gì: Nếu sau này ai nới lỏng cách chấm của phép đo chạy trọn bộ, kết quả đạt cũ vẫn được coi là còn hiệu lực và không ai bị nhắc chạy lại.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm và không lộ dữ liệu; chỉ là rủi ro về độ tin của bằng chứng ở lần sửa sau.
  file: `_acceptance/cho-ngan-mo-xong-that/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **The expected text of several evals no longer matches the bench (old function in rang/, 42 callers, make e2e)**
  Người dùng thấy gì: Người đọc hồ sơ nghiệm thu so kết quả với mô tả sẽ thấy không khớp và khó biết phép đo đã chạy đúng điều được duyệt hay chưa.
  Căn cứ: Chỉ là chữ mô tả trong hồ sơ, không đụng người dùng hay dữ liệu; ghi rõ chỗ lệch là đủ.
  file: `_acceptance/cho-ngan-mo-xong-that/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **pha.sh says a lot passes only when every aimed case is red, but it accepts a single red case**
  Người dùng thấy gì: Bước thử phá có thể báo đạt dù một phần các ca đáng lẽ phải đỏ vẫn xanh, nên người đội phát triển tin bài kiểm bắt lỗi tốt hơn thực tế.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm; chỉ là công cụ kiểm tra nội bộ, có thể đọc tay kết quả để bù.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/pha.sh`
  severity: medium
  Đề xuất: known-limits

- **openSheet does not reset its frame counter, so a second call on an open sheet can return after one frame**
  Người dùng thấy gì: Khi một bài kiểm mở lại ngăn đang mở sẵn, phép chờ kém chắc hơn một chút và về lý thuyết bài có thể đỏ oan.
  Căn cứ: Chỉ ảnh hưởng bài kiểm nội bộ, chưa thấy ca đỏ nào vì nó, và sửa sau rẻ.
  file: `tools/e2e_templates/settle.ts`
  severity: low
  Đề xuất: known-limits

- **`shown` pins one element handle, so an element that is replaced during the wait times out as «chua dung»**
  Người dùng thấy gì: Nếu màn hình vẽ lại một phần tử đúng lúc bài kiểm đang chờ, bài sẽ đỏ oan sau khoảng 20 giây với lời báo dễ gây hiểu nhầm.
  Căn cứ: Chỉ ảnh hưởng bài kiểm, không đụng người dùng hay dữ liệu; hiện chưa bài nào gặp và chạy lại hay sửa sau đều rẻ.
  file: `tools/e2e_templates/settle.ts`
  severity: low
  Đề xuất: known-limits

- **The `opacity` option of `shown` has no caller**
  Người dùng thấy gì: Người dùng không thấy gì khác; bộ bài kiểm chỉ mang thêm một tuỳ chọn chưa ai dùng.
  Căn cứ: Không có hậu quả với người dùng hay dữ liệu, không đáng mở việc riêng.
  file: `tools/e2e_templates/settle.ts`
  severity: low
  Đề xuất: wont-fix

- **The doc comment of SLIDE_LATE sits above LATE_FRAMES**
  Người dùng thấy gì: Người dùng không thấy gì; người đọc bài kiểm có thể hiểu nhầm lời giải thích thuộc về phần nào.
  Căn cứ: Chỉ là chú thích trong bài kiểm, không đổi hành vi.
  file: `tests/e2e/settle.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **pha.sh báo lô phá thử ĐẠT khi chỉ một ca đỏ, trong khi chú thích nói mọi ca nhắm phải đỏ với thông điệp ghim**
  Người dùng thấy gì: Bước thử phá có thể báo đạt dù có ca vẫn xanh khi đáng lẽ phải đỏ, nên một lớp bảo vệ bị mất mà không ai hay.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm hay dữ liệu; là công cụ nội bộ và kết quả còn đọc tay được.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/pha.sh`
  severity: medium
  Đề xuất: known-limits

- **shown() giữ một ElementHandle cố định: phần tử bị thay trong lúc chờ thì kẹt đủ 20 giây rồi báo sai «chua dung»**
  Người dùng thấy gì: Nếu màn hình vẽ lại phần tử trong lúc bài kiểm chờ, bài đỏ oan sau khoảng 20 giây và người đọc tưởng hiệu ứng chuyển động không dừng.
  Căn cứ: Chỉ ảnh hưởng bài kiểm nội bộ, chưa xảy ra ở bài nào, không đụng dữ liệu và sửa sau rẻ.
  file: `tools/e2e_templates/settle.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính không đối chứng dương): E8 cho mọi bài bị bỏ qua của nơi gọi lọt, không so với gốc**
  Người dùng thấy gì: Phép đo chạy trọn bộ có thể báo đạt dù một số bài bị bỏ qua không chạy, nên không chắc mọi màn hình liên quan đã được kiểm.
  Căn cứ: Không làm hỏng gì cho người dùng; việc so bài bỏ qua đã được làm tay một lần trong bằng chứng, rủi ro nằm ở các lần sau.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/doi-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính thiếu đối chứng đúng điều kiện): đối chứng của E6 chạy với khung trễ 150 ms, không phải cấu hình tải của lượt đo**
  Người dùng thấy gì: Phép đo dưới tải không tự chứng được rằng tải đủ nặng để lộ lỗi cũ, nên kết quả xanh đảm bảo ít hơn mô tả.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; lệch đã được ghi sổ và lỗi cũ vẫn được tái hiện bằng cách làm trễ có chủ ý.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/tai.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): khẳng định lớp phủ đã xong vẫn xanh khi lớp phủ không tồn tại**
  Người dùng thấy gì: Nếu lớp nền mờ phía sau ngăn biến mất hoặc đổi tên, bài kiểm vẫn báo xanh và không ai được cảnh báo.
  Căn cứ: Hiện chưa có lỗi nào với người dùng, chỉ là bài kiểm chưa canh đủ; bổ sung sau rẻ.
  file: `tests/e2e/settle.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ đo tổng): pha.sh báo lô đạt khi chỉ một ca đỏ, dù hứa mọi ca nhắm đều đỏ**
  Người dùng thấy gì: Bước thử phá có thể báo đạt chỉ nhờ một ca đỏ, che mất việc các ca khác không bắt được lỗi.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm hay dữ liệu; con số hiện tại đã được đọc tay, rủi ro ở lần chạy sau.
  file: `_acceptance/cho-ngan-mo-xong-that/rang/pha.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): toast của AC-5 là HTML tự viết, không phải toast sonner thật**
  Người dùng thấy gì: Nếu sau này thư viện thông báo nổi đổi cách hiện, bài kiểm có thể vẫn xanh trong khi phép chờ đã hỏng với thông báo thật.
  Căn cứ: Hiện chưa sai, không đụng người dùng hay dữ liệu; chỉ là rủi ro khi nâng cấp thư viện.
  file: `tests/e2e/settle.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp, thiếu ca): AC-5 hứa giữ hai thông điệp của shown nhưng «<tên>: chua dung» không có ca nào**
  Người dùng thấy gì: Nếu sau này phép chờ cho qua một phần tử không bao giờ đứng yên, hoặc đổi lời báo lỗi, không bài nào phát hiện.
  Căn cứ: Hành vi hiện tại đúng như cam kết, chỉ thiếu bài canh; thêm sau rẻ.
  file: `tests/e2e/settle.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo bản khác với vật được giao): E7 không đọc bảng quet-lop.md mà tiêu chí và expected nêu tên**
  Người dùng thấy gì: Bảng liệt kê các chỗ tự chờ hiệu ứng có thể lệch dần với thực tế mà không ai được báo, khiến người làm hàng sau dựa vào số liệu sai.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; chỗ mới phát sinh vẫn bị bài canh bắt, phần lệch chỉ ở tài liệu.
  file: `tools/e2e_templates/e2e-templates.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/19 lỗi rơi vào file không bộ đo nào phủ (_acceptance/cho-ngan-mo-xong-that/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
