# Review findings: migrate-doc-so-duoi-tai (round 2)

## Trong hợp đồng

Không có finding nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The E8 ledger-read test hardcodes the lane container and skips the PSQL/pgClient pattern, so it fails under `make ci-db`**
  Người dùng thấy gì: Phép kiểm chống áp lại migration có thể báo đỏ sai khi chạy trên máy chủ kiểm tự động, nên bảo vệ này chưa thực sự canh gác ở nơi cần nhất.
  Căn cứ: Không mất dữ liệu của người dùng, chỉ làm bước kiểm tự động đỏ sai nên người làm thử lại hoặc sửa được, nhưng nên sửa trong một hàng riêng vì phải đụng cách kiểm chạy trên CI.
  file: `tests/db/migrate-so-thieu.db.test.ts`
  severity: high
  Đề xuất: new-contract

- **The so-phien-khong-doc-duoc case in cach-ly-hai-luot also hardcodes the lane container in its psql wrapper**
  Người dùng thấy gì: Một ca kiểm về việc không đọc được số phiên có thể đỏ hoặc xanh vì lý do sai khi chạy trên máy chủ kiểm tự động, không ảnh hưởng người dùng cuối.
  Căn cứ: Chỉ ảnh hưởng độ tin cậy của một phép kiểm nội bộ, không chạm dữ liệu hay màn hình người dùng, và có thể ghi nhận rồi sửa sau với chi phí thấp.
  file: `tests/db/cach-ly-hai-luot.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **The new DB tests default to the author's lane (c/5581), not the shared defaults, and migrate-so-thieu mixes two clusters**
  Người dùng thấy gì: Nếu người chạy quên đặt dãy và cổng, một phép kiểm có thể nói chuyện với hai cơ sở dữ liệu khác nhau và cho kết quả khó hiểu.
  Căn cứ: Chỉ gặp khi chạy tay thiếu cấu hình, không ảnh hưởng người dùng cuối, và người chạy tự khắc phục được bằng cách đặt biến rồi chạy lại.
  file: `tests/db/migrate-so-thieu.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (full matrix written in advance, assert count = element count, P105): the counts `rows` (E2) and `passed` (E3) can never fail**
  Người dùng thấy gì: Hai con số đếm trong phép kiểm trông như bằng chứng nhưng không bao giờ đỏ, nên chúng không chứng minh thêm điều gì cho người dùng.
  Căn cứ: Các khẳng định thật bên cạnh vẫn bắt lỗi, nên rủi ro cho người dùng gần như không có và công sửa không đáng so với lợi ích.
  file: `tests/db/cach-ly-hai-luot.db.test.ts`
  severity: medium
  Đề xuất: wont-fix

- **Shape 4 (negative-only assertion, no positive control): AC-5 checks that the literal here-string `<<<"$done_list"` is absent, with no planted case**
  Người dùng thấy gì: Phép kiểm phạm vi chỉ bắt đúng một cách viết cũ, nên một cách viết tương đương có thể lọt qua mà không bị phát hiện.
  Căn cứ: Rủi ro nhỏ và chỉ xảy ra nếu ai đó cố viết lại theo cách khác; ghi nhận làm hạn chế đã biết là đủ, không mất dữ liệu.
  file: `_acceptance/migrate-doc-so-duoi-tai/rang/pham-vi.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a sweep over a class but tests one point): the output claims four guarded blocks, but the planted control covers only CA_SQL**
  Người dùng thấy gì: Phép kiểm chỉ chứng minh đã bắt được thay đổi ở một trong bốn vùng được bảo vệ, nên lời khẳng định bảo vệ cả bốn vùng chưa được chứng minh đủ.
  Căn cứ: Hậu quả nhẹ, chỉ là độ chắc của một phép kiểm phạm vi nội bộ, người dùng không gặp gì và có thể bổ sung sau.
  file: `_acceptance/migrate-doc-so-duoi-tai/rang/pham-vi.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (fixture hand-written to fit the reader): the fake psql in deploy.test.ts re-creates the '#het N' reply by hand to match migrate.sh's doc_tron**
  Người dùng thấy gì: Phép kiểm triển khai dùng một câu trả lời giả viết tay, nên nếu câu hỏi thật đổi định dạng thì phép kiểm này không tự phát hiện.
  Căn cứ: Các phép kiểm chạy trên cơ sở dữ liệu thật đã bắt trường hợp này, nên rủi ro cho người dùng thấp và sửa thêm không đáng công.
  file: `tools/deploy/deploy.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
