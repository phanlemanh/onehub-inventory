# Review findings: cach-ly-chia-ba (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E2, E3, E4 khai `paths` thiếu tệp mà chính bài đo chạy; hẹp hơn eval đã ký gọi cùng lệnh**
  Người dùng thấy gì: Về sau, nếu phần nền mà bài kiểm cách ly dựa vào bị đổi, kết quả đạt cũ vẫn có thể được coi là còn đúng mà không ai bị đòi chạy lại. Người dùng sản phẩm không thấy gì ngay.
  Căn cứ: Không mất hay lộ dữ liệu; rủi ro chỉ là tin vào bằng chứng đã cũ ở những lần đổi sau này, và bổ sung sau thì rẻ.
  file: `_acceptance/cach-ly-chia-ba/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **E5 không khai src/lib/format, nơi quyết định chữ ngày mà nó đo**
  Người dùng thấy gì: Nếu sau này cách viết ngày hoặc múi giờ của sản phẩm đổi, kết quả đạt cũ về chữ «đã mời kết bạn» không tự bị coi là hết hiệu lực.
  Căn cứ: Hậu quả nhẹ, không đụng dữ liệu, lượt chạy trọn bộ về sau vẫn có dịp phát hiện, và bổ sung sau thì rẻ.
  file: `_acceptance/cach-ly-chia-ba/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Một nhánh gộp hai việc không liên quan, trái luật «one concern per PR»**
  Người dùng thấy gì: Một đề nghị gộp mã chứa hai việc khác nhau, nên người ký phải quyết cả hai cùng lúc, trong đó phần chữ ngày sang năm mới chưa được chủ kho duyệt. Người dùng sản phẩm không thấy gì đổi.
  Căn cứ: Hồ sơ đã nói rõ và phần thêm gỡ riêng được; không ảnh hưởng người dùng hay dữ liệu.
  file: `tests/e2e/khach-trang-thai.ts`
  severity: low
  Đề xuất: known-limits

- **E1's "another file changed" check cannot see a commit that does not touch the record folder**
  Người dùng thấy gì: Phép kiểm «không đổi thêm gì ngoài hồ sơ» có thể báo đạt dù trên nhánh còn thay đổi khác vào sản phẩm hay bài kiểm, nên người ký không nên dựa riêng vào nó mà cần xem danh sách thay đổi của cả nhánh.
  Căn cứ: Hiện thay đổi nằm ngoài đã được hợp đồng nói rõ và chưa thấy gì bị giấu, nhưng lời báo đạt rộng hơn điều thật sự được kiểm.
  file: `_acceptance/cach-ly-chia-ba/rang/khong-bot.mjs`
  severity: medium
  Đề xuất: known-limits

- **The effective limit of each new case is 280 s, not the 480 s that E2 prints and the contract reasons from**
  Người dùng thấy gì: Trên máy chậm, bài kiểm cách ly vẫn có thể đỏ oan sớm hơn hồ sơ nói: dư địa thật khoảng gần ba lần, không phải năm lần.
  Căn cứ: Không đụng sản phẩm hay dữ liệu, chạy lại được, nhưng người ký cần biết nguy cơ đỏ oan bị nói nhẹ đi.
  file: `_acceptance/cach-ly-chia-ba/rang/ca.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (đếm tổng thay cho QUAN HỆ): E1 không kiểm «mỗi ca một lượt chạy, câu kiểm nằm đúng ca»**
  Người dùng thấy gì: Bản tách hiện nay đúng, nhưng phép kiểm không phát hiện nếu hai lượt chạy lại bị dồn vào một ca, khi đó bài kiểm có thể đỏ oan trở lại.
  Căn cứ: Chỉ ảnh hưởng độ tin của bài kiểm nội bộ, không đụng người dùng hay dữ liệu, và siết thêm sau được.
  file: `_acceptance/cach-ly-chia-ba/rang/khong-bot.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): E1 tuyên «no case skips, retries, returns early, runs alone or side by side» nhưng control chỉ có ba dạng, và lớp có lỗ thật**
  Người dùng thấy gì: Phép kiểm có thể vẫn báo đạt dù ai đó làm một câu kiểm cách ly không còn chạy trên máy chung, hoặc cho các ca chạy song song.
  Căn cứ: Bản hiện tại không có chỗ nới lỏng nào và không lộ dữ liệu; đây là lỗ của công cụ soát một lần, người đọc thay đổi vẫn thấy được.
  file: `_acceptance/cach-ly-chia-ba/rang/khong-bot.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên hai trạng thái, chiều đỏ chỉ chứng minh một): lỗi cài của E5 không bao giờ chạm «invited by somebody else»**
  Người dùng thấy gì: Với trạng thái «người khác đã mời kết bạn», chưa có lần nào cho thấy bài kiểm thật sự bắt được chữ ngày sai; mới chứng minh cho trạng thái kia.
  Căn cứ: Kết luận mới từ đọc mã, không đụng dữ liệu, màn hình người dùng không đổi, và bổ sung chứng minh sau thì rẻ.
  file: `_acceptance/cach-ly-chia-ba/rang/nam-moi.mjs`
  severity: low
  Đề xuất: known-limits

## Chi tiết kỹ thuật (theo thứ tự các mục trên)

### 1. `_acceptance/cach-ly-chia-ba/evals.yaml:39` (nguồn: conventions)

E4 chạy đúng lệnh `bash _acceptance/cach-ly-khong-do-oan/bai.sh E6`. Eval E6 đã ký của hồ sơ ấy khai cho lệnh này `db/scripts/migrate.sh`, `db/scripts/psql.sh`, `tests/db/rieng-cum.ts`, `tests/support/**`, `vitest.db.config.ts`, `tests/fixtures/cach-ly-83d1764.sh`. E4 bỏ cả sáu. E3 (dòng 29) bỏ migrate.sh, psql.sh, tests/support, vitest.db.config.ts. E2 (dòng 19) thiếu tests/support, vitest.db.config.ts và fixture. Các tệp này được dùng thật (cach-ly.sh nạp psql.sh và gọi migrate.sh; tệp bài import tests/support và rieng-cum, đọc fixture). Đổi chúng thì bằng chứng cũ của E3/E4 không bị đòi chạy lại.

### 2. `_acceptance/cach-ly-chia-ba/evals.yaml:48` (nguồn: conventions)

`dayOf` (`src/modules/messaging/ui/person/copy.ts:83-85`) lấy ngày và năm từ `formatDate` trong `src/lib/format/index.ts` (vi-VN, Asia/Ho_Chi_Minh) rồi cắt chuỗi theo vị trí. `paths` của E5 không khai `src/lib/format`, cũng không khai các tệp trợ giúp bài import (`tests/e2e/hop-thu-du-lieu.ts`, `sua-trang.ts`, `playwright.config.ts`).

### 3. `tests/e2e/khach-trang-thai.ts:141` (nguồn: conventions)

AGENTS.md yêu cầu một mối quan tâm cho mỗi PR. Hàng này tách ca cách ly (AC-1 tới AC-4), còn commit 70f678328 và ee994131d sửa chữ ngày của hộp thư khách (AC-5). contract.md nói rõ đây là phần thêm, do phiên giám sát giao, chủ kho chưa duyệt, nằm ở commit riêng nên gỡ được. Đây là điểm để người ký quyết.

### 4. `_acceptance/cach-ly-chia-ba/rang/khong-bot.mjs:97` (nguồn: bugs)

Danh sách tệp lấy từ `git log ... BASE..HEAD -- _acceptance/cach-ly-chia-ba/`, nên chỉ đọc commit có chạm thư mục hồ sơ. Ở HEAD, commit 70f678328 đổi `tests/e2e/khach-trang-thai.ts` và `tests/e2e/khach.spec.ts` mà E1 vẫn đạt và in «18 files», không nhắc hai tệp đó. Một commit riêng nới `db/scripts/cach-ly.sh` hay `src/**` cũng sẽ lọt. Không control nào trong 11 control phủ phép kiểm này. Hướng sửa: liệt kê mọi commit không phải merge của nhánh, cho phép đích danh hai tệp AC-5, thêm một control.

### 5. `_acceptance/cach-ly-chia-ba/rang/ca.mjs:49` (nguồn: bugs)

`runRunner` gửi SIGTERM khi quá `RUN_DEADLINE` 280 000 ms (`tests/db/cach-ly-ban-mau.db.test.ts:159-163`), và mỗi ca mới gọi nó đúng một lần. Lượt chậm bị cắt ở 280 giây, trước hạn ca 480 giây mà `ca.mjs` in ra. Với khoảng 96 giây mỗi lượt trên GitHub, dư địa khoảng 2,9 lần, không phải 5 lần như Notes của hợp đồng. Log E3 của hồ sơ đã có một lượt 176 giây.

### 6. `_acceptance/cach-ly-chia-ba/rang/khong-bot.mjs:71` (nguồn: measurement)

`problems()` chỉ đếm trên cả khối (năm câu kiểm, ba `it(`, ba lượt chạy), không gắn lượt chạy hay câu kiểm với ca chứa nó. Thử trên bản chép, dời trọn thân ca «the role is named» sang ca khác thì hàm vẫn trả rỗng. E3 sẽ bắt riêng trường hợp ca bị làm rỗng; bản tách hiện tại đúng.

### 7. `_acceptance/cach-ly-chia-ba/rang/khong-bot.mjs:32` (nguồn: measurement)

Control chỉ có `return;` trần, `{ retry: 2 }` và `it.skip(`. Thử trên bản chép, ba dạng lọt: `if (process.env.CI) return;` trước câu kiểm; `if (!process.env.CI) expect(...)`; `describe.concurrent(` bọc ngoài khối khi đọc HEAD. Hai dạng đầu vô hiệu câu kiểm trên CI mà E1 vẫn báo «the same after».

### 8. `_acceptance/cach-ly-chia-ba/rang/nam-moi.mjs:29` (nguồn: measurement)

Các câu ghim trong `FAULTS` về chữ trên màn đều là «(invited): ...». `khach.spec.ts` chạy «invited» trước với `expect` cứng, nên mọi lỗi cài dừng ở trạng thái thứ nhất. Câu kiểm của «invited by somebody else» chưa từng được thấy đỏ; nó chỉ phân biệt «24/12» với «24/12/2026» nhờ ký tự xuống dòng. Kết luận từ đọc mã, chưa chạy trình duyệt.

⚠ Cụm ngoài vùng phủ: 2/8 lỗi rơi vào file không bộ đo nào phủ (_acceptance/cach-ly-chia-ba/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
