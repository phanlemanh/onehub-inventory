---
slug: ci-bai-db-ba-luong
plan_approved_by: Phan Le Manh
plan_approved_at: 2026-12-23
---

# Kế hoạch: bài cơ sở dữ liệu của CI chia làm hai phần

> Thợ: làm tuần tự trong phiên (superpowers:executing-plans), bước dùng ô `- [ ]`. Chưa viết mã trước khi chủ kho duyệt cả phạm vi lẫn kế hoạch.

**Mục tiêu:** CI chạy các tệp `tests/db` ở hai phần cùng lúc, mỗi phần một máy và một Postgres; đủ mọi bài, hạn 90 phút giữ nguyên.

**Cách làm:** `ci-db.sh` có thêm hai bước, mỗi bước chọn tệp ở vị trí lẻ hoặc chẵn rồi gọi vitest như hôm nay. Bước đếm và lệnh chạy lại bài
đỏ đọc hai báo cáo như một. `ci.yml` đổi bảy dòng, chủ kho áp.

**Công cụ:** bash 3.2, Node, vitest 5.1. Không thêm gói nào.

**Thiết kế:** `design.md` · **Hợp đồng:** `contract.md` · **Phép đo:** `evals.yaml`.

## Ràng buộc chung

- Không đổi tệp nào trong `tests/db/`, `vitest.db.config.ts`, `playwright*.config.ts`. Không `skip`, `retry`, `--shard`, không nới hạn giờ.
- Bước `bai-db` và `make ci-db` không tham số gọi đúng dòng lệnh của hôm nay, vẫn sáu bước.
- Phần có cách ly giữ tên `cach-ly-bai-db`.
- `.github/workflows/ci.yml` chỉ chủ kho áp bản vá. Không dãy nào sửa hay commit tệp ấy.
- Ba dòng của `ci-db-chia-phan.sh` có biến đứng sát dấu » (hôm nay là 59, 66, 148) để nguyên cho dãy C. Dòng mới luôn viết biến trong ngoặc nhọn.
- Trong `tests/ci-db-chia-phan.test.ts`, giữ nguyên đoạn đứng ngay trước `const BROWSER = [`: bộ kiểm của hồ sơ `nhan-can-va-doi-nguoi-giu` thay
  đúng đoạn ấy.
- Studio chỉ chạy bài của vùng này. Việc nặng chạy trên mini: giữ khe `s4`, đọc `.may` trước, `unset LANG LC_ALL LC_CTYPE`.

## Điểm soi

Năm chỗ dễ sai mà thiết kế chưa nói tới. Mỗi chỗ có bài ở việc ghi cạnh.

1. **Một nửa không có tệp nào.** Vitest không nhận tệp nào thì chạy tất cả. Bước phải dừng, mã khác 0, và nêu nửa ấy (việc 1).
2. **Tệp bài nằm trong thư mục con của `tests/db`.** Cấu hình vitest nhận cả thư mục con, nên danh sách của hai nửa phải quét như vậy (việc 1).
3. **Cùng một tệp có ở cả hai báo cáo.** Bước đếm đỏ và nêu tên tệp (việc 2).
4. **Postgres thứ hai không dựng được.** Cả hai phần cơ sở dữ liệu đỏ kèm lý do, lệnh không treo (việc 3).
5. **Ngắt lệnh khi phần cơ sở dữ liệu thứ hai đang chạy.** Không còn tiến trình nào, container được gỡ (việc 3).

## Thứ tự và người làm

| Việc | Ra gì | Phép đo | Làm riêng được | Ai |
| --- | --- | --- | --- | --- |
| 1 | hai bước mới của `ci-db.sh` | E1, E2 | có | máy |
| 2 | bước đếm và `make bai-do` đọc hai nửa | E4, E7 | có | máy |
| 3 | lệnh chia phần chạy mười một phần | E5 | không, dùng tên bước của việc 1 | máy |
| 4 | `ci.yml` có mười một phần | E3 | không | **chủ kho áp một lệnh** |
| 5 | bộ kiểm của hồ sơ | E6, E8 | có | máy |
| 6 | chạy thử, PR, một lượt CI trọn, lượt chấm | E1 tới E8 | không | máy, rồi chủ kho ký |

Chủ kho áp bản vá một lần, ngay khi duyệt kế hoạch, trước khi có mã. Từ lúc ấy tới hết việc 4, hai tệp bài đọc `ci.yml` đỏ trên nhánh. Đó là
chủ đích. Không đẩy nhánh trong lúc ấy.

Thứ tự vào `main`: #422 (DT-9), #414, hàng này, rồi NT-D. Nhánh đứng trên bản ghép sẵn của #422 và #414 để lượt CI chạy song song với hai PR ấy.

---

### Việc 1: Hai bước mới trong `ci-db.sh`

**Tệp:** sửa `db/scripts/ci-db.sh`; thêm ca vào `tests/ci-db.test.ts`; tạo `rang/vitest.sh`.

**Giao diện:**

- `bash db/scripts/ci-db.sh --tep-bai-db <1|2>` in tệp của nửa ấy, mỗi dòng một đường tương đối, thoát 0. Đối số khác: thoát 2.
- Bước `bai-db-1`, `bai-db-2` ghi `$CI_DB_OUT/bai-db-1.json`, `bai-db-2.json`.
- `ALL` (mặc định) giữ sáu bước. Các bước nhận được, đúng thứ tự: `chuan-bi cach-ly bai-db bai-db-1 bai-db-2 co-phien khong-phien dem`.
- `rang/vitest.sh HP-<n>` chạy khối `(HP-<n>)`: 1, 2 ở `tests/ci-db.test.ts`; 3 ở `tests/ci-yml-patch.test.ts`; 4 ở `tests/dem-giao-nhan.test.ts`
  và `tests/bai-do.test.ts`; 5 ở `tests/ci-db-chia-phan.test.ts`; 7 ở `tests/dem-giao-nhan.test.ts`. Chép khuôn của `ci-db-chia-phan-tren-may`,
  thêm một luật: mỗi tệp phải có ít nhất một ca đạt.

- [ ] Viết khối `(HP-1)`. Hàm `halvesProblem(disk, one, two)` trả `""`, `HP-1 HONG: missing: <tệp>` hoặc `HP-1 HONG: twice: <tệp>`. Các ca: thư
  mục thật của kho, quét cả thư mục con; kho giả thêm tệp ở đầu, giữa, cuối thứ tự tên và một tệp trong thư mục con; bản sao bỏ tệp cuối đỏ
  `missing`; bản sao cho nửa 2 nhận cả tệp lẻ đỏ `twice`.
- [ ] Viết khối `(HP-2)` với `npx` giả ghi đối số: mỗi nửa gọi vitest một lần với `run -c vitest.db.config.ts`, đúng các tệp của nửa, đúng tên báo
  cáo; `FAIL_BAI_DB=1` cho `ci-db: bai-db-1 HỎNG` và thoát 1; `bai-db` gọi đúng dòng lệnh cũ, chép sẵn trong bài; không tham số vẫn sáu bước;
  nửa không có tệp thì thoát 1 và `npx` không được gọi; bản sao nuốt mã thoát đỏ `HP-2 HONG: red half, green step`.
- [ ] Chạy `rang/vitest.sh HP-1` và `HP-2`. Chờ: đỏ, vì `--tep-bai-db` và bước lạ thoát 2.
- [ ] Viết hàm `nua_bai_db <1|2>`: `find tests/db -name '*.db.test.ts' | LC_ALL=C sort`, lấy vị trí lẻ hoặc chẵn. Thêm hai bước, sửa phần đầu tệp.
- [ ] Chạy lại hai lệnh trên và `npx vitest run tests/ci-db.test.ts`. Chờ: xanh, ca cũ không đổi.
- [ ] Commit `feat(ci-db): run the database tests in two halves`.

### Việc 2: Bước đếm và `make bai-do` đọc hai nửa

**Tệp:** sửa `tests/e2e-db/dem-giao-nhan.ts`, `db/scripts/bai-do.sh`; thêm ca vào `tests/dem-giao-nhan.test.ts`, `tests/bai-do.test.ts`.

**Giao diện:**

- `findReports` nhận thêm `bai-db-1.json`, `bai-db-2.json`. Có cả `bai-db.json` lẫn một nửa: `bao cao trung phan: bai-db.json cung …`.
- Có một nửa mà thiếu nửa kia: `thieu bao cao: bai-db-2.json`, thoát 1. Không có báo cáo cơ sở dữ liệu nào: giữ dòng của hôm nay.
- `reportMinutes(report)`: `endTime` lớn nhất trừ `startTime`, tính bằng phút. Quá `HALF_WARN_MINUTES = 65` thì in
  `::warning::bai-db-1 dai 66.0 phut, qua moc 65: chia lai hai nua`; mã thoát không đổi.

- [ ] Viết khối `(HP-4)` ở hai tệp bài. Báo cáo `bai-db` thật của một lượt CI xanh trên `main` đã lưu ở `do/bai-db-main.json` (76 tệp, 1.174 ca), tách
  theo tệp lẻ và chẵn, luôn kèm `--tep-bai` là danh sách tệp của chính các báo cáo đã lưu, để tệp mới của `main` không làm đỏ oan: các dòng `tep:` bằng khi chưa tách, thoát 0. Chiều đỏ: thiếu một nửa; một nửa có hai lần; có cả bản trọn; một tệp ở cả hai nửa cho
  `bao cao trung phan: <tệp> o ca hai nua`. `bai-do --in` với một ca đỏ ở mỗi nửa in đúng hai lệnh vitest.
- [ ] Viết khối `(HP-7)`, cũng kèm `--tep-bai`: 66 phút ở từng nửa có cảnh báo và thoát 0; đúng 65 phút thì không; bản sao bỏ cảnh báo đỏ `HP-7 HONG: no warning`; bản sao
  làm đỏ bước đếm đỏ `HP-7 HONG: warning turned red`.
- [ ] Chạy `rang/vitest.sh HP-4`, `HP-7`. Chờ: đỏ. Viết mã, chạy lại. Chờ: xanh, và hai tệp bài xanh trọn.
- [ ] Commit `feat(ci-db): count and rerun from the two database reports`.

### Việc 3: Lệnh chia phần chạy mười một phần

**Tệp:** sửa `db/scripts/ci-db-chia-phan.sh`, `mk/db.mk` (chữ «ten» thành «eleven»), `tests/ci-db-chia-phan.test.ts`.

**Giao diện:**

- `--in` in mười một dòng theo thứ tự của `ci.yml`: `bai-db-1`, `cach-ly-bai-db`, rồi chín phần trình duyệt. Hai phần cơ sở dữ liệu giữ `chuan-bi`.
- Trên Postgres thứ hai: `cach-ly-bai-db` chạy trước, `bai-db-1` chạy sau dù phần trước đỏ. Một container cho cả hai.
- Mỗi phần có nhật ký, dòng kết quả và số giây riêng. Dòng cuối đếm 13 bước.
- Phần nào không để lại tệp kết quả thì là đỏ. Dòng kết chỉ xanh khi số bước đạt bằng 13, không chỉ khi danh sách đỏ rỗng.

- [ ] Viết khối `(HP-5)`: `--in` khớp mười một phần của `ci.yml`; docker chỉ dựng một container; dòng cuối đếm 13 bước; đúng thứ tự, không chồng nhau, cùng cổng của container, chạy trong lúc phần trình duyệt còn chạy; phần trước đỏ thì phần sau
  vẫn chạy; docker hỏng thì cả hai đỏ kèm lý do và không phần nào chạy trên Postgres 1; ngắt khi `bai-db-1` đang chạy không để lại gì; bản sao chạy hai phần cùng lúc đỏ
  `HP-5 HONG: halves overlap`; bản sao không ghi kết quả của `bai-db-1` đỏ `HP-5 HONG: a part without a result is green`.
- [ ] Sửa phần giả của tệp bài: `ci-db.sh` giả nhận `bai-db-1` và `bai-db-2`; `onMachine` giữ `chuan-bi` cho cả hai phần cơ sở dữ liệu.
- [ ] Sửa ca cũ đúng bảng «Bài cũ đổi»: mười thành mười một, 12 thành 13, `11/12` thành `12/13`, ca Postgres thứ hai nhận hai phần. Không khối nào bớt
  `expect`.
- [ ] Chạy `rang/vitest.sh HP-5`. Chờ: đỏ. Viết mã: chuỗi trên Postgres thứ hai ghi mã và số giây của từng phần ra tệp (ghi tệp tạm rồi đổi tên), vòng
  chính đọc tệp ấy và in dòng. Chạy lại. Chờ: xanh; riêng các ca so với `ci.yml` ở `(1Z-1)` và `(HP-5)` còn đỏ tới việc 4.
- [ ] Commit `feat(ci-db): split run on a machine follows the eleven parts`.

### Việc 4: `ci.yml` có mười một phần

**Tệp:** sửa `tests/ci-yml-patch.test.ts`; chủ kho áp `rang/ci-yml.patch`.

- [ ] Sửa `AGREED_PARTS`, số 10 thành 11, thông điệp thành `1W-1 HONG: parts are not the eleven agreed`. Thêm khối `(HP-3)`: gọi `partsProblem` và `totalProblem` trên `ci.yml` thật,
  nên hạn 90, `fail-fast`, `postgres:16`, tải báo cáo và phần tổng đều được xét; bản sao bỏ `bai-db-1` đỏ;
  bản sao cho `cach-ly-bai-db` chạy trọn `bai-db` đỏ; mọi tên viết đủ trong `e2e-db-phan (<tên>)` ở `_acceptance/*/rang` có trong ma trận. Tên viết đủ là chỉ có
  chữ thường, số và gạch nối (bỏ qua `${name}`, `…`, `co-phien-<khổ>-<nửa>`), và danh sách ấy phải có `cach-ly-bai-db`; bản sao đổi tên đỏ `HP-3 HONG: a signed record reads part cach-ly-bai-db`.
- [ ] Trước khi sửa: `(1W-1)` đỏ `parts are not the ten agreed`, đúng vì `ci.yml` đã có mười một phần. Sửa xong thì commit `test(ci): agree on eleven parts of e2e-db`.
- [ ] Chạy lại, chờ xanh vì chủ kho đã áp bản vá: `HP-3`, `HP-5`, `(1Z-1)`, `(1W-1)`, `(1W-3)` xanh.

### Việc 5: Bộ kiểm của hồ sơ

**Tệp:** tạo `rang/khong-noi.mjs`, `rang/lay-luot-ci.mjs`, `rang/luot-ci.mjs`. Đã có `do/moc-88-phut.json`: giờ từng tệp của lượt 88 phút.

- [ ] `khong-noi.mjs` (E8): so `git merge-base HEAD origin/main` với HEAD. Bảy dòng của `ci.yml` đọc từ khối diff của `design.md`. Có `--pha <ca>` cho
  ba chiều đỏ ở E8. Khi nhánh đã ở `main` thì chỉ so rằng bảy dòng ấy đang đúng, và in ra điều đó.
- [ ] Luật «không nới» của E8 chỉ quét dòng thêm ở `ci.yml`, `db/scripts`, `mk`, `tests` và cấu hình chạy bài, không quét hồ sơ này. Trong `tests` chỉ
  bắt dạng gọi: `.skip(`, `.skipIf(`, `retry:`, `--retry`, `--shard`, hạn giờ lớn hơn hạn cũ.
- [ ] `lay-luot-ci.mjs <mã lượt>`: chỉ đọc bằng `gh`, tải hai báo cáo và giờ từng phần về `do/luot-ci/`. Ghi commit đầu nhánh và commit `main` mà CI đã
  ghép, lấy từ dòng `HEAD is now at … Merge <nhánh> into <main>` của nhật ký.
- [ ] `luot-ci.mjs` (E6). CI chạy trên bản ghép với `main`, nên lượt chỉ được nhận khi đủ ba điều: commit `main` ấy đã nằm trong HEAD; khóa của
  `tools/ci_inputs.py key --not-inputs` với giá trị `E2E_DB_NOT_INPUTS` ở commit đầu nhánh bằng ở HEAD; `ci.yml` giống nhau từng byte, vì khóa ấy bỏ qua `.github/`. Sai một điều:
  `HP-6 HONG: stale run`.
- [ ] Tập tên ca lấy bằng `vitest list --staticParse=false --json` với `DB_LANE`, `DB_PORT` giả, không chạm Postgres. Để mặc định thì vitest chỉ thấy
  919 trên 1.174 ca. Đã đo ngày 23/12 ở `main` `baa0d969c`: danh sách này và báo cáo CI của đúng commit ấy trùng nhau từng ca, 1.174 trên 1.174.
- [ ] Số phút quy đổi của một nửa: giờ cả phần nhân trung vị tỉ số giờ của các tệp chung với `do/moc-88-phut.json`. Quá 70 thì `HP-6 HONG: too long`.
  Đỏ `HP-6 HONG: cannot scale` khi một nửa có dưới 20 tệp chung hoặc số phút không phải số; đỏ `HP-6 HONG: part not green` khi thiếu một trong mười một
  tên phần.
- [ ] Chạy cả hai chiều của từng bộ kiểm trên dữ liệu viết trước. Commit `test(acceptance): checks of the two-half CI run`.

### Việc 6: Chạy thử, PR, lượt CI, lượt chấm

- [ ] Một người soi mới đọc trọn nhánh (`/review-change`); sửa phát hiện nặng.
- [ ] Trên mini, từng thứ một: đường nền, `make check`, rồi `make ci-db-chia-phan` thật một lần trên cây đã áp bản vá.
- [ ] Ghép bản đã chốt của #422 và #414 vào nhánh, chạy lại bài của vùng này.
- [ ] `make log`, đẩy nhánh, mở PR ở trạng thái sẵn sàng, không bật tự gộp. PR nháp thì CI bỏ qua cả nhóm e2e-db nên không có gì để đo. Mô tả ghi:
  đứng trên #422 và #414, gộp sau cả hai. PR đổi `ci.yml` nên CI chạy trọn, không dùng lại lượt xanh cũ.
- [ ] Lượt CI xanh: chạy `lay-luot-ci.mjs`, `luot-ci.mjs`, rồi lượt chấm và thẻ bằng chứng.
- [ ] Chấm sau khi #422 và #414 đã vào `main` và nhánh đã ghép `main`: trước lúc ấy, E8 thấy bài của hai PR kia như bài của nhánh này. So cây đã đo
  với cây sẽ gộp: 0 tệp khác ngoài `_acceptance/`.
- [ ] #422, #414 hay `main` có thêm mã hoặc bài sau lượt CI thì lượt ấy cũ: ghép lại và chờ một lượt CI trọn nữa.

## Ước lượng và cách lùi

- Đường dài nhất là lượt CI trọn: phần trình duyệt lâu nhất đã đo là 56 phút, cộng bước nhanh đứng trước và bước tổng đứng sau.
- Lùi: hoàn tác PR. Không có dữ liệu, migration hay mã sản phẩm nào đổi.

## Soi kế hoạch

Một tác tử mới khác đọc kế hoạch cùng mã sẽ sửa. Không có P0; ba P1, bốn P2, đều đã sửa trong kế hoạch và phép đo.

| Sev | Thiếu gì | Xử lý |
| --- | --- | --- |
| P1 | E3 bắt cả mẫu chữ như `${name}` làm tên phần, nên đỏ trên cây đúng | chỉ nhận tên viết đủ, và phải thấy `cach-ly-bai-db` |
| P1 | bài của bước đếm đỏ oan khi `main` có tệp bài mới | luôn truyền danh sách tệp của báo cáo đã lưu |
| P1 | lệnh chia phần có thể xanh khi một nửa không có kết quả | thiếu kết quả là đỏ; thêm bản sao phá ở E5 |
| P2 | E8 quét cả chính nó | chỉ quét mã, bài và cấu hình chạy bài |
| P2 | E6 xanh giả khi thiếu tên phần hoặc không quy đổi được | đòi đủ mười một tên và ít nhất 20 tệp chung |
| P2 | vài vế của E3, E5 nằm ngoài khối được chạy | đưa vào khối HP-3, HP-5 |
| P2 | phần giả của bài chia phần chưa nhắc tới | thêm vào việc 3 và «Bài cũ đổi» |
