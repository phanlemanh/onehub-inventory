## Trong hợp đồng

- **The /bin/bash (3.2) test still checks the old limit of 3 parts at once, though the default is now 2** — `tests/ci-db-chia-phan.test.ts:353` · medium · AC: AC-2
  Commit ddf14fd8 lowered the default of CHIA_PHAN_CUNG_LUC to 2. E2 now says that under the machine's /bin/bash the default must reach exactly 2 parts at once at some moment and never more than 2. Only one test in the 1Z-2 block runs /bin/bash: `run(d, { SLEEP: "0.2" }, [], "/bin/bash")` followed by `expect(checkPool(calls(r.calls), 3)).toBeNull()`. That assertion passes even if three parts run at once under the default, and it does not check that 2 is ever reached (no `mostAtOnce` assertion). The other default-pool tests call plain `bash`. On this machine `which -a bash` shows `bash` as a shell function, and the bash it calls (`command bash`) is /opt/homebrew/bin/bash (bash 5). So the new default bound is only checked under bash 5. Under bash 3.2, the shell the script header names as its target (no `wait -n`, polling with `kill -0`), it is not checked at all. That is the shell the scheduler was written to survive. This looks like a leftover from when the default was 3: the limit should be `checkPool(cs, 2)` plus `mostAtOnce(cs) === 2`. Lines 350-354 hold this test.
- **Assert «chuỗi có mặt» thay cho QUAN HỆ: kiểm decisions.jsonl có lý do hạ mặc định thì lúc nào cũng xanh** — `_acceptance/ci-db-chia-phan-tren-may/rang/so-tung-bai.mjs:244` · medium · AC: AC-8
  E8 hứa: khi mặc định được hạ xuống 2 thì decisions.jsonl phải có dòng nêu lý do hạ. Code dòng 242-245 chỉ kiểm `/CHIA_PHAN_CUNG_LUC/.test(so)` trên toàn tệp. Dòng 6 của decisions.jsonl là quyết định S1 «mặc định 3», tức quyết định ngược lại, nhưng đã chứa chuỗi CHIA_PHAN_CUNG_LUC. Vì vậy nhánh lỗi «default lowered to 2 without a line in decisions.jsonl» không bao giờ đỏ được với hồ sơ này, kể cả khi bỏ dòng 28 hay dòng 31. Phép kiểm không ràng được quan hệ giữa dòng quyết định và việc hạ từ 3 xuống 2, chẳng hạn type fix/revisit nêu mức 2 hoặc lý do đỏ ở mức 3. rang/hai-chieu.sh E8 cũng không có lượt --pha nào cho nhánh này, nên không có đối chứng cho thấy nó bắt được lỗi.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The second Postgres container uses the lane-container prefix onehub-inventory-db-*, so psql.sh counts it as a lane**
  Người dùng thấy gì: Trong lúc lệnh chia phần chạy (khoảng 30 phút), các lệnh khác trên cùng máy dùng cơ sở dữ liệu của làn có thể dừng với thông báo cần chọn làn. Một làn tên trùng đuôi -bai còn có thể bị lệnh này gỡ nhầm.
  Căn cứ: Hậu quả vừa phải và chỉ xảy ra trên máy kho khi chạy song song, người dùng chạy lại được; sửa rẻ nhưng phải đổi tên đã chốt trong hợp đồng nên cần một hợp đồng riêng.
  file: `db/scripts/ci-db-chia-phan.sh`
  severity: medium
  Đề xuất: new-contract

- **so-tung-bai.mjs skips a report it cannot read or decompress instead of exiting 2**
  Người dùng thấy gì: Nếu một báo cáo bị hỏng, bước so sánh hai lượt có thể báo sai nguyên nhân hoặc báo xanh trên một tập bài nhỏ hơn thực tế. Người chấm có thể tin nhầm là đủ bài.
  Căn cứ: Chỉ xảy ra khi tệp báo cáo bị hỏng khi sao chép, hiếm và lượt đo chạy một lần nên người chấm kiểm lại được; không làm lộ hay mất dữ liệu sản phẩm.
  file: `_acceptance/ci-db-chia-phan-tren-may/rang/so-tung-bai.mjs`
  severity: low
  Đề xuất: known-limits

- **Đo CHỈ DẪN thay vì ĐẦU RA: khối 1Z-1 chỉ so bản kế hoạch `--in` với ci.yml, không so các lần gọi thật**
  Người dùng thấy gì: Nếu sau này kế hoạch in ra và lệnh chạy thật lệch nhau, bài thử vẫn xanh và lượt chạy trên máy có thể khác CI mà không ai hay.
  Căn cứ: Chỉ là lỗ hổng của bài thử, hiện mã chạy đúng; lỗi chỉ lộ khi có người sửa sau này và lượt đo kết quả từng bài vẫn bắt được phần lớn khác biệt.
  file: `tests/ci-db-chia-phan.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Fixture VIẾT TAY đúng khuôn bên đọc: dau.txt của lượt nối đuôi do giàn đo tự viết, có sẵn `cay sach`**
  Người dùng thấy gì: Cờ cây sạch của lượt nối đuôi do giàn đo tự ghi, nên nếu cây bẩn ở lượt đó thì việc so hai lượt vẫn có thể báo xanh.
  Căn cứ: Rủi ro chỉ ở độ tin của số đo một lần, không ảnh hưởng người dùng sản phẩm, và người chấm có thể kiểm commit bằng tay.
  file: `_acceptance/ci-db-chia-phan-tren-may/rang/do-hai-cach.sh`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình: «the command names no test file» không có đối chứng dương**
  Người dùng thấy gì: Bài thử có thể không bắt được trường hợp lệnh tự liệt tên tệp bài theo một cách viết khác, nên bộ chạy có thể lặng lẽ chọn bài thay CI.
  Căn cứ: Mức nhẹ, chỉ là độ chặt của bài thử, mã hiện đúng và chi phí thêm bài phá không đáng so với hậu quả.
  file: `tests/ci-db-chia-phan.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
