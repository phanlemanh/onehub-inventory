# Review findings: luat-cham-va-bai-do-hong (round 1)

## Trong hợp đồng

- **C5 'no default lane' sweep is stale after the main merge: 8 test files still fall back to another lane's database** — `_acceptance/luat-cham-va-bai-do-hong/bang-lop.tsv:2` · high · AC: AC-3
  The class table says it was produced by rang/quet.mjs run on d14549be (2026-11-29). After that, the branch merged main 9b3ee2a9 (commit 1a766f2b), which brought in more files with the same defect. The table was not regenerated. Running `node _acceptance/luat-cham-va-bai-do-hong/rang/quet.mjs --lop C5` on HEAD still finds the C5 pattern in tests/ files that the table does not list and the branch did not fix. None of these files existed at d14549be, and all of them exist on the base 9b3ee2a9: - tests/e2e-db/them-can-san.ts:23, khuon-tao-moi.spec.ts:43, lich-su-muc-thue-phi.spec.ts:55, ap-0312.spec.ts:37, vp13.spec.ts:33 and dang-nhap-bao-thieu-ma.spec.ts:19 each have `process.env["DB_PORT"] ?? "5563"`. That is lane n's port. - tests/db/migrate-so-thieu.db.test.ts:27-28 and tests/db/cach-ly-hai-luot.db.test.ts:23-24 have `DB_LANE ?? "c"` and `DB_PORT ?? "5581"`. The scan also flags `${DB_LANE:-...}` defaults in about 20 newer _acceptance/*/rang/chay.sh files, for example ap-quyet-dinh-thiet-ke-0312, them-can and lich-su-muc-thue-phi. This is the exact shape the branch is meant to remove. tests/support/lane.ts says "There is no default lane", and the new helper `laneVar` sits beside these files unused. Rule L3 (quét cả lớp) in wiki/decisions/0056 and AC-3 require the table to match the scan, but kiem.mjs E3 compares the table only against the pinned d14549be scan. Step 5 checks only the rows the table already has, so the gate stays green while the class is only partly fixed on the tree being merged. In particular, the two vitest.db files silently connect to lane c's Postgres when the variables are missing, which is the incident C5 was created for.
- **Quét cả lớp C5 bỏ sót các mặc định dãy trên cây đang giao; --lop chỉ so với ảnh chụp d14549be nên vẫn xanh** — `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs:353` · high · AC: AC-3
  lop() chạy quet.mjs trên commit `tren` mà bảng ghi (d14549be), rồi chỉ kiểm việc neo cho các dòng «hỏng» đã có trong bảng (dòng 404-412). Lát này đã dựng lại trên main 9b3ee2a9. Chạy chính quet.mjs --lop C5 trên HEAD hiện tại vẫn thấy hàng chục chỗ cùng dáng mà bảng không có. Hai chỗ nằm ngay trong bộ bài CSDL: tests/db/cach-ly-hai-luot.db.test.ts:23-24 và tests/db/migrate-so-thieu.db.test.ts:27-28 (`process.env["DB_LANE"] ?? "c"`, `DB_PORT ?? "5581"`). Đây đúng là dáng vừa sửa ở tests/db/helpers.ts: chạy vitest.db.config mà thiếu biến thì hai tệp này vẫn nối vào Postgres của dãy c. Còn tests/e2e-db/{ap-0312,dang-nhap-bao-thieu-ma,khuon-tao-moi,lich-su-muc-thue-phi,vp13}.spec.ts và them-can-san.ts (?? "5563"), db/scripts/doc-lai-tep.ts, cùng khoảng 25 tệp chay.sh của các hồ sơ khác (ví dụ migrate-doc-so-duoi-tai: DB_LANE:-c, DB_PORT:-5581). Ngoài ra quet.mjs không xét _acceptance/config.yaml (mẫu tệp ở dòng 80 không khớp), trong khi đó chính là nơi có hàng chục executor `DB_LANE=${DB_LANE:-n} DB_PORT=${DB_PORT:-5563}`, đúng dáng của sự cố «một lượt của dãy R gọi migrate.sh vào CSDL của dãy N». E3 báo «mỗi hỏng đã neo» còn PR nói «no default lane», nhưng trên cây được gộp lớp C5 vẫn còn sống và phép đo không thể thấy.
- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ kiểm điểm-case): E3 không đối chiếu lệnh quét trên cây đang chấm với bảng lớp, nên các chỗ C5 mới lọt qua mà vẫn xanh** — `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs:404` · high · AC: AC-3
  Bước 1 của lop() (dòng 350-354) chạy quet.mjs trên bản chép của commit mà bảng ghi («trên d14549be»), không chạy trên cây đang chấm. Bước 5 (dòng 404-412) có chạy quét trên ROOT (`now = quetNhom(ROOT)`), nhưng chỉ dùng kết quả ấy để xem các dòng «hỏng» đã biết có còn xuất hiện không. Bước này không báo chỗ nào quét thấy mà bảng không có. Hệ quả: những chỗ C5 đã có ở gốc của lát 9b3ee2a9 (sinh sau d14549be) không bao giờ làm E3 đỏ. Chạy `quet.mjs --lop C5` trên HEAD hiện ra các chỗ này: tests/db/cach-ly-hai-luot.db.test.ts:23-24 (`?? "c"`, `?? "5581"`), tests/db/migrate-so-thieu.db.test.ts:27-28, tests/e2e-db/ap-0312.spec.ts:37, dang-nhap-bao-thieu-ma.spec.ts:19, khuon-tao-moi.spec.ts:43, lich-su-muc-thue-phi.spec.ts:55, them-can-san.ts:23, vp13.spec.ts:33 (đều là `process.env["DB_PORT"] ?? "5563"`, đúng mặc định mà lát này gỡ khỏi dang-nhap-vai.ts và nhập-excel), cùng khoảng 25 tệp rang/chay.sh. Bảng lớp viết trước là ma trận của một cây khác, nên dòng «bảng = lệnh quét» trong bằng chứng không nói gì về lớp C5 trên cây đang kiểm.
- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): E9 tự ghim đỉnh vào khoang.txt của bản chép rồi mới thử, nên không đo cấu hình đã commit (dinh trống, tức HEAD)** — `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs:291` · medium · AC: AC-9
  khoang.txt đã commit của hồ sơ có `dinh` trống, và khoang() (dòng 67) khi ấy rơi về `rev-parse HEAD`, tức một tham chiếu sống. tuKiemNeo() không thử trạng thái đó: nó viết tay `dinh ${tip}` vào khoang.txt của bản chép (dòng 291), đúng khuôn mà khoang() muốn đọc, rồi mới thêm commit sau đỉnh và đòi E1, E2, E7 vẫn xanh. Dòng «bản chép có commit sau đỉnh → n/n vẫn xanh» vì vậy nói về một khoang.txt không có trong cây đang chấm. Phần quét tham chiếu sống cũng không bắt được fallback `kv.dinh || "HEAD"`, vì mẫu SONG chỉ có `\.\.\.?HEAD\b`. Thế mà bằng chứng vẫn in «0 phép đọc origin/main hay điểm rẽ», trong khi trên main sau khi gộp, E2 và E7 sẽ đo goc..HEAD đang trôi.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Change to AGENTS.md (high tier) is bundled with low-tier test and acceptance work in one PR**
  Người dùng thấy gì: Một dòng đổi luật của kho nằm lẫn trong một bản đổi rất lớn, nên chủ kho khó soi riêng dòng ấy và các sửa nhỏ phải chờ ông duyệt.
  Căn cứ: Không làm mất hay lộ dữ liệu, chỉ làm việc duyệt chậm và khó soi hơn, và chủ kho đã biết PR này do ông tự gộp.
  file: `AGENTS.md`
  severity: medium
  Đề xuất: known-limits
- **L4 self-test break still writes real machine environment values to disk**
  Người dùng thấy gì: Khi phép tự kiểm chạy, tên người dùng và thư mục nhà của máy chấm bị ghi tạm ra một tệp rồi xoá ngay sau đó.
  Căn cứ: Chỉ là thông tin máy cục bộ, không phải khoá bí mật, tệp bị xoá ngay và không ra khỏi máy nên hậu quả nhẹ.
  file: `_acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs`
  severity: low
  Đề xuất: known-limits
- **Bản phá L4 vẫn ghi biến môi trường thật của máy chấm (PATH, HOME, USER, TMPDIR, SHELL, LOGNAME) ra tệp kế hoạch trên đĩa**
  Người dùng thấy gì: Phép tự kiểm làm tên người dùng, thư mục nhà và đường dẫn của máy chấm lọt ra một tệp tạm trên máy, trái với luật chấm mới của kho.
  Căn cứ: Dữ liệu chỉ nằm tạm trên máy của người chấm rồi bị xoá, không ai khác thấy được, nên rủi ro thấp dù trái luật.
  file: `_acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs`
  severity: high
  Đề xuất: known-limits
- **Bài canh executor trong config.yaml không có tác dụng: `DB_LANE=${DB_LANE:-n}` vẫn qua**
  Người dùng thấy gì: Một số lệnh chạy bài kiểm cơ sở dữ liệu vẫn tự rơi sang cơ sở dữ liệu của làn khác khi người chạy quên đặt biến, và bài canh không báo.
  Căn cứ: Có thể chạy nhầm vào dữ liệu của làn khác trên máy dev, nhưng đó là dữ liệu thử dùng lại được và lỗi hiện ra khi chạy.
  file: `tests/db-helpers-lane.test.ts`
  severity: medium
  Đề xuất: known-limits
- **E7 ghi đè khong-noi.diff trước khi so, nên lượt đỏ tự lành ở lần chạy sau**
  Người dùng thấy gì: Nếu bản ghi các chỗ đã đổi bị lệch, lần chạy đầu báo đỏ nhưng lần chạy lại sẽ xanh mà không ai sửa gì.
  Căn cứ: Chỉ làm một cảnh báo biến mất sau khi chạy lại, không ảnh hưởng người dùng sản phẩm, và dễ phát hiện khi soi nhật ký chạy.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits
- **change-list và tep-nhanh ghim khoảng commit nhưng kiểm trang máy vẽ trên cây đang sống**
  Người dùng thấy gì: Phép đo của vài hồ sơ cũ có thể đổi kết quả khi bản đồ sản phẩm trên nhánh chính thay đổi, dù phần đã gộp không đổi.
  Căn cứ: Chỉ có thể làm một phép đo cũ báo đỏ sai, người chấm chạy lại và đọc ra được, không ảnh hưởng người dùng.
  file: `_acceptance/bring-out-claude-design/rang/change-list.mjs`
  severity: low
  Đề xuất: known-limits
- **Hình dạng 3 (đo «chuỗi có mặt» trong khi lời hứa là quan hệ): bài «mọi lệnh CSDL đặt dãy của chính nó» xanh ngay trên chính dạng lỗi C5**
  Người dùng thấy gì: Bài canh nói mọi lệnh cơ sở dữ liệu tự đặt làn của mình, nhưng vẫn cho qua các lệnh mặc định sang làn khác, nên lời hứa rộng hơn điều nó kiểm.
  Căn cứ: Rủi ro chỉ là chạy nhầm sang dữ liệu thử của làn khác và gây hiểu lầm về độ phủ, người chạy tự thấy và chạy lại được.
  file: `tests/db-helpers-lane.test.ts`
  severity: high
  Đề xuất: known-limits
- **Hình dạng 4 (khẳng định âm tính một mình, không có đối chứng dương): ca (v) của E5 tìm biến mồi trong tệp mà ca phá đã xoá trước khi tìm**
  Người dùng thấy gì: Phép kiểm xác nhận không có giá trị thật nào lọt ra đĩa nhưng có thể luôn báo xanh vì tệp cần soi đã bị xoá trước.
  Căn cứ: Chỉ làm một phép đo kém nhạy, không ảnh hưởng người dùng, và sửa sau không đắt.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits
- **Hình dạng 4 (khẳng định âm tính một mình): E3 coi một chỗ C5 «hỏng» là đã neo chỉ vì khoá tệp:dòng không còn, nên dòng bị dời là đủ để qua**
  Người dùng thấy gì: Một chỗ lỗi cũ chỉ bị dời xuống vài dòng có thể bị coi là đã sửa dù nội dung còn nguyên.
  Căn cứ: Chỉ làm phép đo bỏ sót một lỗi vẫn còn ở bài kiểm, không chạm dữ liệu người dùng, và người chấm đọc lại bảng là thấy.
  file: `_acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
