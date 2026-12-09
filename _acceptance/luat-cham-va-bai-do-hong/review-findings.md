## Trong hợp đồng

- **C5 class sweep is pinned to an older main (d14549be), not to main 701f309a that the branch is built on. Two DB tests still hand migrate.sh a fallback lane** — `_acceptance/luat-cham-va-bai-do-hong/bang-lop.tsv:2` · high · AC: AC-3
  The class table says it was produced by rang/quet.mjs on d14549be (PR #136). E3 in rang/kiem.mjs (function lop, around lines 387-407) reruns the scan on that same commit (`banChep(tren)`), so it cannot see anything main added after it. The branch's base, per rang/khoang.txt, is 701f309a. Running `node _acceptance/luat-cham-va-bai-do-hong/rang/quet.mjs --lop C5` on HEAD returns about 30 C5 spots that the table does not list. These spots all existed at 701f309a, and the two tests below were added on 2026-12-07 (4b37efa6), after d14549be. Among them: - tests/db/cach-ly-hai-luot.db.test.ts:23-24 and tests/db/migrate-so-thieu.db.test.ts:27-28: `const LANE = process.env["DB_LANE"] ?? "c"` and `DB_PORT ?? "5581"`. Both files pass `DB_LANE: LANE` to migrate.sh and `docker exec onehub-inventory-db-${LANE}`. That is the shape of the incident the row cites (a lane-R run calling migrate.sh on lane N's database). - tests/e2e-db/lich-su-muc-thue-phi.spec.ts:55, them-can-san.ts:23, dang-nhap-bao-thieu-ma.spec.ts:19, vp13.spec.ts:33, khuon-tao-moi.spec.ts:43 and ap-0312.spec.ts:37: `DB_PORT ?? "5563"`. This diff fixed exactly this line in thue-phi, nhap-excel and lop-rieng. - db/scripts/doc-lai-tep.ts:23 and many `_acceptance/*/rang/chay.sh` files. The result breaks AC-3 ("Given main lúc làm … bang-lop.tsv có đúng một dòng cho mỗi phép lệnh quét thấy"). It breaks AC-6 ("mọi chỗ gọi trong kho đã đặt DB_LANE"). It also breaks rule L3 of wiki/decisions/0056, which this same PR adds. E3 still passes because it scans the old commit.
- **E3 (--lop) never checks the scan of the current tree against the class table, so lane-default spots on main pass unnoticed, including the exact incident shape** — `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs:394` · high · AC: AC-3
  Step 1 of lop() compares bang-lop.tsv only with quet.mjs run on the commit the table names (d14549be). Step 5 (`now = quetNhom(ROOT)`, line 454) only asks whether each existing table row is still found. Nothing compares the scan of the current tree (main 701f309a, which this PR anchors) against the table, so a hit that is on the tree but not in the table never goes red, yet the measure prints «bảng = lệnh quét».  Running `quet.mjs --lop C5` on HEAD finds about 45 spots, against 24 C5 rows in the table. The unlisted ones include: - tests/db/cach-ly-hai-luot.db.test.ts:23 `process.env["DB_LANE"] ?? "c"` - tests/db/migrate-so-thieu.db.test.ts:27 `?? "c"` - six e2e-db files with `DB_PORT ?? "5563"` (ap-0312, vp13, khuon-tao-moi, lich-su-muc-thue-phi, dang-nhap-bao-thieu-ma, them-can-san.ts) - db/scripts/doc-lai-tep.ts:23 - this PR's own new line playwright.db.config.ts:37 `?? "unset"`  These are the same cross-lane fallback that class C5 says is removed («There is no default lane»). For C1/C2, the current scan has 235 (record, eval) keys that the table does not.  C5 rows are also keyed by file:line, so `!now.has(keyOf(r))` counts a row as anchored whenever the line merely moves. For example, playwright.db.config.ts:31 is now :37.  Result: the whole-class sweep (rule L3) reports green while the class is still on the tree it measures.
- **Hình dạng 5 (ma trận không viết trước): số lần so của AC-2 tính từ chính danh sách đem so, nhánh đỏ «measured X of Y» không bao giờ chạy** — `tests/e2e/chuan-hoa-mau.spec.ts:252` · medium · AC: AC-5
  Hằng số viết trước PLACES_CELLS = 44 đã bị bỏ. Giờ `listed = matrix.length * SCHEMES.length` (dòng 251), mà vòng lặp với mỗi phần tử hoặc ném lỗi hoặc cộng `cells += 1`. Vì vậy dòng 252 `if (cells !== listed) throw … measured ${cells} of ${listed} cells` không thể xảy ra, và dòng 278 `expect(made).toBe(listed)` luôn đúng. Không chỗ nào trong spec ghim con số 32. Nếu ai đó bớt một phần tử của HISTORY hay STATUSES, bài vẫn xanh và in «30 of 30». Ca đỏ «số ô khác 32 cho 'measured 31 of 32 cells'» mà _acceptance/chuan-hoa-he-design/evals.yaml (E3) hứa không bao giờ đỏ được. Phép E5 (ii) của _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs (dòng 521–525) chỉ so `m[1] === m[2]`, hai số bằng nhau theo cách dựng, và chạy trên bản chưa phá. Như vậy chỗ (ii) không có lượt đỏ thật cho quan hệ «số in ra = số so thật», trái với lời hứa «5/5 chỗ có lượt đỏ thật».

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The new 'every database command sets its own lane' test accepts a fallback to another lane**
  Người dùng thấy gì: Lệnh chấm bài chạy khi người chạy quên đặt dãy sẽ lặng lẽ rơi sang cơ sở dữ liệu của dãy khác thay vì dừng lại, mà bài kiểm vẫn báo xanh.
  Căn cứ: Chỉ ảnh hưởng đường chấm nội bộ, không chạm dữ liệu khách; người chạy thấy ngay dữ liệu sai và chạy lại được, sửa sau không đắt.
  file: `tests/db-helpers-lane.test.ts`
  severity: medium
  Đề xuất: known-limits

- **AGENTS.md (high tier) is changed in the same PR as about 70 other files**
  Người dùng thấy gì: Một dòng luật mới nằm chung gói với nhiều thay đổi khác nên chủ kho phải duyệt cả gói thay vì duyệt riêng dòng luật.
  Căn cứ: Hợp đồng đã nói rõ gói này do chủ kho gộp tay, nên không mất hay lộ gì; tách gói chỉ tốn thêm công, không đổi hệ quả.
  file: `AGENTS.md`
  severity: medium
  Đề xuất: wont-fix

- **Lane unit test accepts the `${DB_LANE:-x}` default it is meant to forbid**
  Người dùng thấy gì: Các lệnh chấm vẫn có thể rơi sang cơ sở dữ liệu của dãy khác khi quên đặt biến dãy, và bài kiểm không báo.
  Căn cứ: Chỉ làm sai dữ liệu thử của người chạy, không chạm dữ liệu thật; phát hiện được khi chạy và chạy lại được.
  file: `tests/db-helpers-lane.test.ts`
  severity: medium
  Đề xuất: known-limits

- **pha-cach-ly-dich-nang-cap-do reports a failed half-way migration as «(xanh — …)» and drops the real error**
  Người dùng thấy gì: Khi bước dựng cơ sở thử bị lỗi, báo cáo ghi sai nguyên nhân nên người đọc mất thời gian tìm lỗi thật.
  Căn cứ: Bài vẫn đỏ nên không lọt lỗi; chỉ khó đọc, sửa sau rẻ.
  file: `_acceptance/migration-vai-chu-khong-sieu-cap/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits

- **The L4 check «no real machine value in the break file» cannot fail**
  Người dùng thấy gì: Việc kiểm giá trị thật của máy không ghi ra đĩa chỉ được nêu chứ chưa được đo thật, nên có thể không phát hiện nếu có rò.
  Căn cứ: Hiện hai lớp chặn khác đã giữ giá trị không ra đĩa; rủi ro chỉ xuất hiện nếu ai đó gỡ cả hai, và sửa sau không đắt.
  file: `_acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi có mặt thay cho quan hệ): bài quét «mọi lệnh CSDL tự đặt dãy» nhận cả lệnh có mặc định rơi sang dãy khác**
  Người dùng thấy gì: Nhiều lệnh chấm vẫn rơi sang cơ sở dữ liệu của dãy khác khi người chạy chưa đặt dãy, trong khi bài kiểm báo xanh.
  Căn cứ: Chỉ làm lệch dữ liệu thử nội bộ, không chạm dữ liệu khách, người chạy tự phát hiện và chạy lại được.
  file: `tests/db-helpers-lane.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 3 (có mặt thay cho quan hệ): phép E3 coi phép «hỏng» là đã neo chỉ vì hồ sơ có tệp khoang.txt**
  Người dùng thấy gì: Nếu sau này còn sót một tham chiếu sống trong các hồ sơ cũ, phép kiểm vẫn coi là đã neo và không báo.
  Căn cứ: Hôm nay các dòng ấy vô hại và không ảnh hưởng người dùng; chỉ là điểm yếu tiềm ẩn, sửa sau rẻ.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính đứng một mình): «môi trường thật không ra đĩa» của C4 (v) xanh sẵn theo cách dựng, không có đối chứng dương**
  Người dùng thấy gì: Phép kiểm giá trị thật của máy không ra đĩa chưa từng được thấy bắt được một vụ rò thật, nên độ tin cậy của nó chưa được chứng minh.
  Căn cứ: Hai lớp chặn hiện có vẫn giữ giá trị khỏi đĩa nên chưa có rò; thêm đối chứng sau là việc rẻ.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
