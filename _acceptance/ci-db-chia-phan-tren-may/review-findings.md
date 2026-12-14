# Review findings: ci-db-chia-phan-tren-may (round 3)

## Trong hợp đồng

- **1Z-7 commit check misses a measured file moved out of the read set: git diff without a pathspec reports a rename only under its new path** — `_acceptance/ci-db-chia-phan-tren-may/rang/so-tung-bai.mjs:196` · medium · AC: AC-7
  This round dropped the `-- ...READ` pathspec from `git diff --name-only <C> HEAD` and moved the filtering into JS with `.filter(isRead)`. Without a pathspec, git's default rename detection (diff.renames is on by default and is not set to false in this repo) lists a moved file only under its destination. With the old pathspec form, the same move showed up as a deletion of the old path inside READ. I checked this with git 2.50.1 in a scratch repo. After `git mv tests/e2e-db/a.spec.ts other/a.spec.ts`, `git diff --name-only HEAD~1 HEAD` prints only `other/a.spec.ts`, while `git diff --name-only HEAD~1 HEAD -- tests/e2e-db` prints `tests/e2e-db/a.spec.ts`. As a result, if a test or support file is moved between the measured commit C and HEAD from tests/e2e-db, tests/db, tests/e2e, src, db/migrations or tests/support to a path outside READ, isRead never sees it. HEAD then no longer runs that file, but 1Z-7 still prints `1Z-7 ok`. Both runs were measured at C, so the missing/extra comparison cannot catch the move either. That is exactly the stale-measurement case this round's change set out to close. Fix: pass `--no-renames` to the git diff, or put the pathspec back and keep isRead as a second filter.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **1Z-7 checks that the measured commit matches HEAD, but its file list misses the screen register that decides which browser tests exist**
  Người dùng thấy gì: If someone adds or removes a screen after the timing runs, the comparison could still say the two runs match even though HEAD would run a different set of browser tests. Today nothing besides the evidence folder changed since the measured commit, so this round's result is not affected.
  Căn cứ: The risk only appears on a future change to the screen list after measuring, it does not touch this round's result, and a person re-measuring would see it; it can be noted as a known limit.
  file: `_acceptance/ci-db-chia-phan-tren-may/rang/so-tung-bai.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a class sweep but tests one case): 1Z-7's 'every file the measured runs read' list is hand-picked, and its only break covers 1 of 12 roots**
  Người dùng thấy gì: The check that the measured commit equals the current one covers a hand-picked set of files and only one deliberate failure case proves it. A version upgrade of the test tools after measuring could go unnoticed.
  Căn cứ: The gap affects only the strength of the evidence check on a future upgrade, nothing the user sees, and re-measuring fixes it; recording it as a known limit is cheap and safe.
  file: `_acceptance/ci-db-chia-phan-tren-may/rang/so-tung-bai.mjs`
  severity: medium
  Đề xuất: known-limits

- **E8 still passes when the decision that actually lowers the default is removed: the round-1 t5 defect shape is back (r2 · tệp đã đổi)**
  Người dùng thấy gì: Lệnh chạy trọn bộ kiểm vẫn hoạt động đúng và dòng ghi lý do hạ mức chạy cùng lúc từ 3 xuống 2 vẫn còn trong sổ. Chỉ là phép kiểm tra hồ sơ sẽ không báo đỏ nếu sau này ai đó xoá mất dòng ấy.
  Căn cứ: Không ảnh hưởng người dùng lệnh: dòng quyết định hiện có đủ và phép kiểm chỉ yếu ở chỗ bắt lỗi xoá dòng về sau; sửa sau rẻ và không mất dữ liệu.
  file: `_acceptance/ci-db-chia-phan-tren-may/rang/so-tung-bai.mjs`
  severity: medium
  Đề xuất: known-limits

- **1Z-7's commit check leaves out src/, next.config.ts and db/migrations, which the measured runs depend on, so a stale measurement can pass (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm xem số đo còn đúng với bản hiện tại chưa sẽ không nhận ra nếu chỉ mã ứng dụng hoặc cấu trúc cơ sở dữ liệu đổi. Khi đó số phút đo cũ vẫn có thể được coi là còn giá trị.
  Căn cứ: Ở bản hiện tại không có sai lệch nào và chỉ là số liệu hồ sơ, không chạm dữ liệu người dùng; chỉ cần nhớ đo lại khi ứng dụng đổi nhiều, sửa sau rẻ.
  file: `_acceptance/ci-db-chia-phan-tren-may/rang/so-tung-bai.mjs`
  severity: medium
  Đề xuất: known-limits

- **Assert «chuỗi có mặt» thay cho QUAN HỆ (lặp lại hình dạng của vòng 1): `lowers()` được dòng sổ mô tả chính thước đo thoả, không phải dòng quyết định hạ mặc định (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm tra hồ sơ coi một dòng chỉ nhắc tới việc hạ mức như thể là dòng quyết định thật, nên có thể không báo đỏ khi dòng quyết định thật bị mất. Lệnh chạy bộ kiểm không bị ảnh hưởng.
  Căn cứ: Chỉ làm yếu một phép kiểm hồ sơ, người dùng không gặp gì và dòng quyết định thật hiện vẫn có; sửa sau không tốn kém.
  file: `_acceptance/ci-db-chia-phan-tren-may/rang/so-tung-bai.mjs`
  severity: medium
  Đề xuất: known-limits

- **Assert «chuỗi có mặt» thay cho QUAN HỆ: E8 hứa so phút «trên cùng commit» nhưng e8() không so commit nào (r2 · tệp đã đổi)**
  Người dùng thấy gì: Khi chạy riêng, phép so số phút của hai lượt đo không tự kiểm hai lượt có cùng bản mã hay không. Hiện hai lượt đo vẫn cùng một bản và kết quả giống nhau.
  Căn cứ: Số liệu hiện đúng và phép kiểm khác đã bắt lệch bản mã; chỉ là một lớp kiểm thừa còn thiếu, người dùng không thấy gì và sửa sau rẻ.
  file: `_acceptance/ci-db-chia-phan-tren-may/rang/so-tung-bai.mjs`
  severity: low
  Đề xuất: known-limits

- **The second Postgres container uses the lane-container prefix onehub-inventory-db-*, so psql.sh counts it as a lane (r1)**
  Người dùng thấy gì: Trong lúc lệnh chia phần chạy (khoảng 30 phút), các lệnh khác trên cùng máy dùng cơ sở dữ liệu của làn có thể dừng với thông báo cần chọn làn. Một làn tên trùng đuôi -bai còn có thể bị lệnh này gỡ nhầm.
  Căn cứ: Hậu quả vừa phải và chỉ xảy ra trên máy kho khi chạy song song, người dùng chạy lại được; sửa rẻ nhưng phải đổi tên đã chốt trong hợp đồng nên cần một hợp đồng riêng.
  file: `db/scripts/ci-db-chia-phan.sh`
  severity: medium
  Đề xuất: new-contract

- **so-tung-bai.mjs skips a report it cannot read or decompress instead of exiting 2 (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu một báo cáo bị hỏng, bước so sánh hai lượt có thể báo sai nguyên nhân hoặc báo xanh trên một tập bài nhỏ hơn thực tế. Người chấm có thể tin nhầm là đủ bài.
  Căn cứ: Chỉ xảy ra khi tệp báo cáo bị hỏng khi sao chép, hiếm và lượt đo chạy một lần nên người chấm kiểm lại được; không làm lộ hay mất dữ liệu sản phẩm.
  file: `_acceptance/ci-db-chia-phan-tren-may/rang/so-tung-bai.mjs`
  severity: low
  Đề xuất: known-limits

- **Đo CHỈ DẪN thay vì ĐẦU RA: khối 1Z-1 chỉ so bản kế hoạch `--in` với ci.yml, không so các lần gọi thật (r1)**
  Người dùng thấy gì: Nếu sau này kế hoạch in ra và lệnh chạy thật lệch nhau, bài thử vẫn xanh và lượt chạy trên máy có thể khác CI mà không ai hay.
  Căn cứ: Chỉ là lỗ hổng của bài thử, hiện mã chạy đúng; lỗi chỉ lộ khi có người sửa sau này và lượt đo kết quả từng bài vẫn bắt được phần lớn khác biệt.
  file: `tests/ci-db-chia-phan.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Fixture VIẾT TAY đúng khuôn bên đọc: dau.txt của lượt nối đuôi do giàn đo tự viết, có sẵn `cay sach` (r1)**
  Người dùng thấy gì: Cờ cây sạch của lượt nối đuôi do giàn đo tự ghi, nên nếu cây bẩn ở lượt đó thì việc so hai lượt vẫn có thể báo xanh.
  Căn cứ: Rủi ro chỉ ở độ tin của số đo một lần, không ảnh hưởng người dùng sản phẩm, và người chấm có thể kiểm commit bằng tay.
  file: `_acceptance/ci-db-chia-phan-tren-may/rang/do-hai-cach.sh`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình: «the command names no test file» không có đối chứng dương (r1)**
  Người dùng thấy gì: Bài thử có thể không bắt được trường hợp lệnh tự liệt tên tệp bài theo một cách viết khác, nên bộ chạy có thể lặng lẽ chọn bài thay CI.
  Căn cứ: Mức nhẹ, chỉ là độ chặt của bài thử, mã hiện đúng và chi phí thêm bài phá không đáng so với hậu quả.
  file: `tests/ci-db-chia-phan.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
