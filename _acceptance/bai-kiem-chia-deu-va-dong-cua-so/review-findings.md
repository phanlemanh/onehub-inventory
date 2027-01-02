# Review findings: bai-kiem-chia-deu-va-dong-cua-so (round 1)

## Trong hợp đồng

- **E12 (khong-noi.mjs) không thấy `test.setTimeout(...)` và `test.slow()`: nới hạn giờ bài Playwright vẫn ra xanh** — `_acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang/khong-noi.mjs:147` · medium · AC: AC-12
  AC-12 hứa không nới hạn giờ nào ngoài năm dòng đã cho phép, và E12 kết luận «nothing loosened but the 5 agreed lines». Nhưng LIMITS chỉ bắt `timeout-minutes:`, `...Timeout = / :`, cờ `--timeout` và `}, N);`. LOOSE không có `slow`. Lời gọi `test.setTimeout(N)` không có `=` hay `:` sau chữ Timeout nên lọt, dù đây là cách đặt hạn phổ biến nhất trong kho: `test.setTimeout(`/`test.slow(` có 334 dòng ở tests/e2e và tests/e2e-db.  Đã chạy thử: gọi chính `problems(broken(change, ...))` của tệp này trên HEAD so với 96f796218, mỗi lần thêm một dòng. Cả bốn lần đều trả `[]` (xanh): - `test.setTimeout(600_000);` vào tests/e2e/cho-khung-cho-bien-mat.spec.ts - `test.slow();` vào cùng tệp ấy - `test.setTimeout(scene.ms * 4);` vào tests/e2e-db/giao-san.ts - `test.setTimeout(900_000);` vào tests/e2e-db/giao-san.ts  Đối chứng `vi.setConfig({ testTimeout: 900_000 })` thì bị bắt đúng. LOCKED chỉ che `tests/e2e-db/*.spec.ts` và `tests/db/`; `tests/e2e/*.spec.ts` và các tệp dùng chung như giao-san.ts (nơi đặt hạn cho mọi cảnh bằng `test.setTimeout(scene.ms)`) chỉ qua SCANNED, nên không có lớp nào khác chặn. CONTROLS và SAMPLES cũng không có ca nào cho hai lời gọi này nên phép tự kiểm không lộ ra.  Không thấy dòng nào của diff hiện tại lợi dụng lỗ này; lỗi nằm ở phép đo, nó báo xanh cho điều nó không kiểm.
- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): E12 hứa «không nới hạn giờ nào» nhưng không thấy `test.setTimeout(...)`, `test.slow()` hay hạn viết cùng dòng** — `_acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang/khong-noi.mjs:147` · medium · AC: AC-12
  AC-12 hứa không nới hạn giờ nào và «Mọi dòng khác vẫn bị chặn». LIMITS (dòng 147-152) chỉ có bốn khuôn: `timeout-minutes:`, tên kết thúc bằng timeout/TIMEOUT/DEADLINE theo sau bởi `:` hoặc `=`, cờ `--timeout`, và dòng `}, N);`. LOOSE (dòng 138-146) không có `slow`. Vì vậy `test.setTimeout(900_000)`, `test.slow()` và `it("x", f, 900_000);` viết trên một dòng đều lọt. `test.setTimeout` là cách kho này đang dùng thật, ví dụ `test.setTimeout(scene.ms)` trong `runAll` của `tests/e2e-db/giao-san.ts`.  Ma trận SAMPLES (dòng 266-274) chỉ có mẫu cho bỏ qua và chạy lại, không có mẫu nào cho hạn giờ, nên lớp «nới hạn» chưa từng được liệt kê trước.  Đã chạy thật trên bản clone trong scratchpad: thêm `test.beforeEach(() => { test.setTimeout(900_000); test.slow(); });` vào `tests/e2e/cho-khung-cho-bien-mat.spec.ts` rồi commit. E12 vẫn exit 0 với «nothing loosened but the 5 agreed lines».

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hai chỗ trong tests/ci-db-chia-phan.test.ts vẫn ghi «eleven browser parts», trong khi hàng này đã nâng lên mười hai**
  Người dùng thấy gì: Người dùng sản phẩm không thấy gì đổi. Người đọc nhật ký bài kiểm sẽ thấy ghi mười một phần trình duyệt trong khi thực tế là mười hai.
  Căn cứ: Chỉ sai chữ mô tả, không đụng dữ liệu và không đổi kết quả kiểm, sửa sau rất rẻ.
  file: `tests/ci-db-chia-phan.test.ts`
  severity: low
  Đề xuất: known-limits

- **Dòng hướng dẫn của do-bo-nho.py gọi tên tệp không có trong kho (do2.py)**
  Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Người muốn đo lại bộ nhớ theo dòng hướng dẫn sẽ tìm một tệp không tồn tại.
  Căn cứ: Hậu quả rất nhẹ, người đo tự tìm ra tệp đúng, không đụng dữ liệu và số đo.
  file: `_acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang/do-bo-nho.py`
  severity: low
  Đề xuất: known-limits

- **do-bo-nho.sh nuốt lỗi của bộ đo bộ nhớ: bộ đo chết giữa chừng vẫn ra một đỉnh «thấp hơn» hợp lệ**
  Người dùng thấy gì: Nếu công cụ đo bộ nhớ hỏng giữa chừng, kết quả vẫn có thể báo bộ nhớ đã giảm mà người đọc không biết phép đo bị cắt. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ ảnh hưởng độ tin của một phép đo nội bộ, không đụng dữ liệu, chưa có dấu hiệu hai lượt đã lưu bị cụt và có thể đo lại.
  file: `_acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang/do-bo-nho.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): E12 hứa «không mất ca, không bớt phép so» nhưng chỉ đếm ca và expect ở 6 tệp kê tay**
  Người dùng thấy gì: Hiện không bài kiểm nào bị mất. Nhưng phép canh vẫn báo ổn nếu ai xoá bài kiểm ở những tệp nó không kê, nên lời báo ổn của nó yếu hơn điều đã hứa.
  Căn cứ: Người dùng sản phẩm không bị ảnh hưởng và không lộ dữ liệu, thay đổi hiện tại không xoá bài nào, nhưng người ký nên biết phép canh chỉ phủ một phần.
  file: `_acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang/khong-noi.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture VIẾT TAY đúng khuôn bên đọc): E7 đo phép chờ khung chờ trên trang HTML tự viết, không lấy từ khung chờ thật**
  Người dùng thấy gì: Phép chờ màn tải được thử trên trang mô phỏng. Nếu sau này màn tải thật đổi dấu hiệu nhận biết, bộ thử này vẫn báo ổn dù phép chờ không còn tác dụng.
  Căn cứ: Người dùng sản phẩm không thấy gì, không đụng dữ liệu, và một bài kiểm khác trên trang thật sẽ báo đỏ nếu dấu hiệu của màn tải đổi tên.
  file: `tests/e2e/cho-khung-cho-bien-mat.spec.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 5/7 lỗi rơi vào file không bộ đo nào phủ (_acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang/do-bo-nho.py, _acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang/khong-noi.mjs, _acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang/do-bo-nho.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
