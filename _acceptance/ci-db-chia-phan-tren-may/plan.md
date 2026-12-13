---
slug: ci-db-chia-phan-tren-may
plan_approved_by: Phan Le Manh
plan_approved_at: 2026-12-13
---

# Kế hoạch — ci-db-chia-phan-tren-may (hàng 1z)

> Thợ: làm tuần tự từng việc trong phiên (superpowers:executing-plans), bước dùng ô `- [ ]`.

**Mục tiêu:** `make ci-db-chia-phan` chạy bộ kiểm có cơ sở dữ liệu theo đúng mười phần của CI, nhiều nhất ba phần một lúc,
`bai-db` trên Postgres thứ hai, `dem` cuối — và một lượt đo trên cùng commit cho thấy cùng kết quả từng bài, ít phút hơn.

**Cách làm:** một tệp bash mới gọi lại `db/scripts/ci-db.sh` cho từng phần (không chạy bài nào bằng tay); bài thử dựng
thế giới giả như `tests/ci-db.test.ts`; bốn lệnh của hồ sơ ở `rang/`; lượt đo chạy một lần trên máy chấm phụ.

**Công cụ:** bash 3.2 (không `wait -n`, mảng kết hợp, `mapfile`), Vitest, Node 24 (`.mjs` không phụ thuộc gói), Docker.

**Thiết kế:** `_acceptance/ci-db-chia-phan-tren-may/design.md` · hợp đồng: `contract.md` (duyệt 13/12, Phan Le Manh).

## Ràng buộc chung

- `db/scripts/ci-db.sh`, đích `ci-db`, `.github/**`, `playwright*.config.ts`, `vitest.db.config.ts`, `tests/e2e-db/**`,
  `tests/db/**`, `tests/ci-db.test.ts` giữ nguyên từng byte (AC-9).
- Vùng tệp: `mk/db.mk`, `db/scripts/ci-db-chia-phan.sh`, `tests/ci-db-chia-phan.test.ts` (U-16 đã duyệt),
  `_acceptance/ci-db-chia-phan-tren-may/**`. Tệp khác: hỏi giám sát trước (luật 31).
- Biến của lệnh: `CHIA_PHAN_CUNG_LUC` (1–3, mặc định 3), `CHIA_PHAN_PG2_CHO` (giây, mặc định 60), `DB_LANE`,
  `DB_PORT`, `CI_DB_CONTAINER`, `CI_DB_OUT` — ba biến sau mang đúng nghĩa của `ci-db.sh`.
- Dòng màn: `ci-db-chia-phan: <bước> đạt|HỎNG (mã <n>, <s> giây)`; dòng kết `ci-db-chia-phan: <k>/12 bước đạt (<s> giây)`
  hoặc `… — HỎNG: <bước…>`; mười hai bước là `chuan-bi`, mười phần, `dem`.
- Mỗi phép đo mới đi kèm cặp hai chiều trên cùng bản sao: bản lành xanh, bản phá đỏ đúng câu ghim (MEASURE-BIRTH).
- Trước 14/12 và khi Studio tải cao: không `make check`, build, e2e hay `ci-db` trên Studio. Lượt dài chạy ở máy chấm phụ
  (luật 34), lượt nặng xin lượt máy của đợt trước khi chạy.

## Điểm soi (đầu vào không bài nào đo sẵn)

1. Người gọi lệnh khi đã có `E2E_DB_RUN` trong môi trường (vỏ của một lượt e2e khác) — các phần vẫn tách riêng (việc 2).
2. `CI_DB_CONTAINER` đặt cho Postgres 1 (máy không có psql) — chuỗi Postgres 2 phải dùng container của chính nó, không
   container của Postgres 1 (việc 3, ca riêng).
3. `CI_DB_OUT` trỏ tới thư mục đã có báo cáo cũ — lệnh dừng mã 2 trước khi chạy, không trộn báo cáo hai lượt (việc 4).
4. Cổng ngẫu nhiên của Postgres 2 trùng cổng vừa có tiến trình khác chiếm — `docker run` đỏ, đi đường «Postgres 2 hỏng»
   (việc 3, chung ca docker đỏ).
5. Lệnh chạy từ thư mục khác gốc kho (`make -C`, đường tuyệt đối) — lệnh tự `cd` về gốc theo vị trí tệp (việc 1).

---

### Việc 1: Kế hoạch mười phần (`--in`) khớp `ci.yml`

**Tệp:** tạo `db/scripts/ci-db-chia-phan.sh`, tạo `tests/ci-db-chia-phan.test.ts`, tạo
`_acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh`.

**Giao diện:**
- Sinh ra: `bash db/scripts/ci-db-chia-phan.sh --in` in mười dòng `<phần>\t<bước>\t<khổ>\t<nửa>` theo thứ tự ma trận
  (`cach-ly-bai-db\tchuan-bi cach-ly bai-db\t\t`, `khong-phien\tkhong-phien\t\t`, `co-phien-360-1\tco-phien\t360\t1/2` …),
  thoát 0, không chạm Docker hay Postgres. Hàm bash `ke_hoach` là nguồn duy nhất của danh sách phần cho mọi việc sau.
- Sinh ra: `world(opts)` trong bài thử — thư mục tạm (`tempDir`) có bản sao thật của `ci-db-chia-phan.sh`, một
  `db/scripts/ci-db.sh` giả ghi `phan,bat_dau,xong,BUOC,CO_PHIEN_KHO,CO_PHIEN_NUA,DB_PORT,CI_DB_OUT,E2E_DB_RUN…` vào
  `calls.log` và ngủ `SLEEP_<phần>` giây, `bin/docker` giả ghi lệnh vào `docker.log`, một kho git thật (sạch hoặc một tệp sửa).
- `rang/vitest.sh 1Z-<n>`: chép khuôn `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/vitest.sh`, tệp duy nhất
  `tests/ci-db-chia-phan.test.ts`, mẫu `\(1Z-<n>\)`.

- [x] Viết khối `describe("… (1Z-1)")`: đọc các dòng `- { phan: …, buoc: "…", kho: "…", nua: "…" }` của
  `.github/workflows/ci.yml` bằng biểu thức chính quy; áp luật quy đổi (bỏ `chuan-bi` khỏi `buoc` của chín phần trình
  duyệt, giữ nguyên `cach-ly-bai-db`); `expect(--in).toEqual(ma trận đã quy đổi)`; mười phần đúng tên; tệp lệnh không chứa
  tên tệp bài (`.spec.ts`, `.test.ts`). Hai lượt phá trên bản sao `ci.yml`: bỏ `co-phien-1024-2` → hàm so trả
  `1Z-1 HONG: parts differ from ci.yml`; đổi `buoc` của `khong-phien` → `1Z-1 HONG: steps differ`.
- [x] Chạy `bash _acceptance/ci-db-chia-phan-tren-may/rang/vitest.sh 1Z-1` → đỏ (tệp lệnh chưa có).
- [x] Viết phần đầu `ci-db-chia-phan.sh`: `set -uo pipefail`, `cd` về gốc theo `${BASH_SOURCE[0]}`, `ke_hoach`, nhánh
  `--in`, đối số lạ thoát 2.
- [x] Chạy lại → xanh; chạy `bash -n` bằng `/bin/bash` (3.2) → không lỗi cú pháp.
- [x] Commit `feat(ci-db): plan of the ten CI parts for a split local run`.

Phục vụ E1 · independent: false

### Việc 2: Bể ≤ N phần, môi trường riêng, dòng đầu

**Tệp:** sửa `db/scripts/ci-db-chia-phan.sh`, `tests/ci-db-chia-phan.test.ts`.

**Giao diện:**
- Dùng: `ke_hoach`, `world()` của việc 1.
- Sinh ra: hàm `chay_phan <phần> <bước> <khổ> <nửa>` chạy nền `env -u E2E_DB_RUN -u E2E_DB_PORT -u E2E_PORT -u
  PLAYWRIGHT_JSON_OUTPUT_NAME BUOC=… CO_PHIEN_KHO=… CO_PHIEN_NUA=… CI_DB_OUT="$OUT" bash db/scripts/ci-db.sh`
  > `$OUT/nhat-ky/<phần>.log` 2>&1, ghi pid vào danh sách; vòng `be` giữ nhiều nhất `CHIA_PHAN_CUNG_LUC` pid sống
  (`kill -0`, nhịp 1 giây), lấy mã bằng `wait <pid>`.
- Sinh ra: dòng đầu `ci-db-chia-phan: commit <40-hex> · cây sạch|cây bẩn · cùng lúc <n> · báo cáo ở <thư mục>` và tệp
  `$OUT/nhat-ky/dau.txt` bốn dòng `commit <sha>`, `cay sach|ban`, `cung_luc <n>`, `bat_dau <epoch>` (`ket_thuc <epoch>`
  thêm ở dòng kết, việc 4) — `rang/so-tung-bai.mjs` đọc tệp này.

- [x] Viết khối `(1Z-2)`: từ `calls.log`, tính số phần trình duyệt chồng nhau lớn nhất; mặc định = 3 và đạt 3; `=2` → ≤ 2;
  chín phần trình duyệt mỗi phần đúng một lần; `0`, `4`, `x` → mã 2, dòng `ci-db-chia-phan: CHIA_PHAN_CUNG_LUC`, `calls.log`
  rỗng. Chạy lệnh bằng `/bin/bash`. Lượt phá: bản sao đặt giới hạn bể 99 → `1Z-2 HONG: more than 3`.
- [x] Viết khối `(1Z-4)`: môi trường có bốn biến kia → không lần gọi nào mang chúng; `chuan-bi` đúng một lần, trước mọi phần,
  không phần nào của bể có `chuan-bi` trong `BUOC`; cùng `CI_DB_OUT`; `nhat-ky/<phần>.log` có đủ; `dau.txt` đúng bốn khoá ở
  kho sạch và `cay ban` ở kho có một tệp sửa. Hai lượt phá: bản sao bỏ `-u E2E_DB_RUN` → `1Z-4 HONG: inherited`; bản sao bỏ
  dòng `cay` → `1Z-4 HONG: header`.
- [x] Chạy hai khối → đỏ; viết `chay_phan`, `be`, dòng đầu; chạy lại → xanh.
- [x] Commit `feat(ci-db): run the browser parts at most three at once, each with its own run`.

Phục vụ E2, E4 · independent: false

### Việc 3: Postgres thứ hai tự dựng, tự gỡ

**Tệp:** sửa `db/scripts/ci-db-chia-phan.sh`, `tests/ci-db-chia-phan.test.ts`.

**Giao diện:**
- Dùng: `chay_phan`, `be` của việc 2.
- Sinh ra: `PG2=onehub-inventory-db-${DB_LANE:-local}-bai`; `pg2_dung` gỡ container cùng tên rồi
  `docker run -d --name $PG2 -e POSTGRES_PASSWORD=local-only -p 127.0.0.1::5432 postgres:16`, đọc cổng bằng
  `docker port $PG2 5432`, chờ `docker exec $PG2 pg_isready` tới `CHIA_PHAN_PG2_CHO` giây; `pg2_go` gỡ nó, gọi trong `trap
  … EXIT`. Phần `cach-ly-bai-db` chạy nền ngay sau `chuan-bi` của Postgres 1 với `DB_PORT=<cổng PG2>`,
  `CI_DB_CONTAINER=$PG2` khi người gọi có đặt `CI_DB_CONTAINER`, `BUOC="chuan-bi cach-ly bai-db"`.

- [x] Viết khối `(1Z-3)`: ca xanh, ca có phần đỏ, ca còn container sót → `docker.log` có đúng một `run` tên `PG2`, một `rm -f`
  trước `run` khi sót, một `rm -f` cuối ở cả ba ca, không dòng nào nêu tên khác; `cach-ly-bai-db` bắt đầu trước khi phần
  trình duyệt cuối xong; `DB_PORT` của nó là cổng `docker port` giả trả. Ca `CI_DB_CONTAINER=pg1` → chuỗi PG2 nhận
  `CI_DB_CONTAINER=$PG2` (điểm soi 2). Ca `docker run` thoát 1, và ca `pg_isready` mãi đỏ với `CHIA_PHAN_PG2_CHO=2` →
  `ci-db-chia-phan: cach-ly-bai-db HỎNG` kèm lý do, chín phần và `dem` vẫn chạy, mã 1, dưới 30 giây. Lượt phá: bản sao bỏ
  `pg2_go` → `1Z-3 HONG: container left`.
- [x] Chạy → đỏ; viết `pg2_dung`, `pg2_go`, trap; chạy lại → xanh.
- [x] Commit `feat(ci-db): isolation and database tests on a second Postgres the command owns`.

Phục vụ E3 · independent: false

### Việc 4: Dòng từng bước, `dem`, dòng kết, đích make

**Tệp:** sửa `db/scripts/ci-db-chia-phan.sh`, `mk/db.mk`, `tests/ci-db-chia-phan.test.ts`.

**Giao diện:**
- Dùng: `be`, `pg2_*`.
- Sinh ra: đích `ci-db-chia-phan: ## … (row 1z): CHIA_PHAN_CUNG_LUC, DB_PORT, DB_LANE, CI_DB_CONTAINER` chạy
  `bash db/scripts/ci-db-chia-phan.sh`, thêm vào `.PHONY`. `CI_DB_OUT` đã có `*.json` → mã 2 trước khi chạy (điểm soi 3).
  Phần đỏ in `tail -n 40` nhật ký của nó. `dem` chạy một lần sau cùng: `BUOC=dem bash db/scripts/ci-db.sh`.

- [x] Viết khối `(1Z-5)` — ma trận viết trước mã, mười bốn ca: mọi bước xanh (`12/12 bước đạt`, mã 0); mỗi phần trong
  mười phần đỏ một ca (`11/12 … — HỎNG: <phần>`, 40 dòng cuối của nhật ký nó, `dem` vẫn chạy đúng một lần); `dem` đỏ;
  `chuan-bi` đỏ (`0/12`, mã 1, `calls.log` chỉ có `chuan-bi`). Thêm: `make -n ci-db-chia-phan` gọi đúng tệp; `CI_DB_OUT`
  có báo cáo cũ → mã 2; gọi lệnh từ thư mục khác gốc → vẫn chạy (điểm soi 5). Lượt phá: bản sao bỏ `dem` khỏi nhánh có
  phần đỏ → ca tương ứng đỏ có tên ca.
- [x] Chạy → đỏ; viết; chạy lại → xanh.
- [x] Commit `feat(ci-db): make ci-db-chia-phan with per-step lines and the ci-db count`.

Phục vụ E5 · independent: false

### Việc 5: Dừng giữa chừng

**Tệp:** sửa `db/scripts/ci-db-chia-phan.sh`, `tests/ci-db-chia-phan.test.ts`.

**Giao diện:**
- Sinh ra: `trap dung TERM INT`; `dung` thu cây tiến trình của mọi pid phần (`ps -A -o pid=,ppid=`, đi xuống theo ppid),
  gửi TERM, sau 10 giây KILL phần còn sống, gọi `pg2_go`, thoát 128 + số tín hiệu. Chỉ chạm pid do lệnh sinh (luật 6).

- [x] Viết khối `(1Z-6)`: phần giả ngủ 300 giây và sinh một tiến trình con ghi pid ra tệp; gửi TERM lúc ba phần chạy → trong
  20 giây không pid nào trong tệp còn sống, `docker.log` có `rm -f $PG2`, mã 143; INT → 130. Lượt phá: bản sao chỉ
  `kill` pid cha → `1Z-6 HONG: left running`.
- [x] Chạy → đỏ; viết `dung`; chạy lại → xanh; chạy cả tệp bài thử ba lần liền → xanh cả ba (không chập chờn).
- [x] Commit `feat(ci-db): stop every part and the second Postgres on TERM or INT`.

Phục vụ E6 · independent: false

### Việc 6: Bốn lệnh của hồ sơ để chấm lượt đo và «không nới»

**Tệp:** tạo trong `_acceptance/ci-db-chia-phan-tren-may/rang/`: `hai-chieu.sh`, `so-tung-bai.mjs`, `khong-noi.mjs`,
`do-hai-cach.sh`, và bộ mẫu `rang/mau/` dựng từ báo cáo Playwright thật đã lưu ở `tests/fixtures/ci-db/` (chép, tách thành
hai lượt, mỗi lượt phá chỉ đổi đúng một bài) — không viết tay khuôn báo cáo.

**Giao diện:**
- `so-tung-bai.mjs --do <thư mục do/> [--phut]`: đọc `do/noi-duoi/` và `do/chia-phan/` (báo cáo JSON Playwright và Vitest,
  `nhat-ky/dau.txt` mỗi bên), khoá bài = (tệp, dự án, đường tiêu đề); in `1Z-7 ok: …` / `1Z-7 HONG: missing:|extra:|
  chia-phan-only:|dirty tree|commit` hoặc (`--phut`) bảng phút và `1Z-8 ok:` / `1Z-8 HONG: default|not lowered|slower`.
  Kết quả chạy riêng đọc từ `do/chay-rieng.txt` (`<khoá bài>\t<đạt|đỏ>\t<lệnh>`).
- `do-hai-cach.sh`: trên máy chấm phụ — kiểm cây sạch, `make db-up DB_LANE=un DB_PORT=5588`, ghi `do/noi-duoi/nhat-ky/
  dau.txt`, `make ci-db CI_DB_OUT=do/noi-duoi` (tee nhật ký, ghi `ket_thuc`), `make db-down`; `make db-up` lại;
  `make ci-db-chia-phan CI_DB_OUT=do/chia-phan`; `make db-down`. Không tự chép, không tự sửa tệp nào ngoài `do/`.
- `hai-chieu.sh E7|E8|E9`: chạy lượt lành rồi lượt `--pha` trên bản sao tạm, đòi lượt phá đỏ đúng câu ghim (khuôn
  `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/hai-chieu.sh`).
- `khong-noi.mjs`: so `git merge-base HEAD origin/main` với HEAD trên danh sách tệp của AC-9; quét tệp lệnh mới tìm chữ cấm.

- [x] Viết `so-tung-bai.mjs` trước trên `rang/mau/` (lành → `1Z-7 ok`, `1Z-8 ok`); thêm từng lượt phá của E7, E8 và kiểm câu
  ghim; `khong-noi.mjs` lành trên nhánh này và phá bằng dòng `--grep-invert` trong bản sao.
- [x] `bash rang/hai-chieu.sh E9` → thoát 0 trên Studio (chỉ đọc git, nhẹ).
- [x] Commit `test(ci-db-chia-phan-tren-may): measure scripts for the two-way run and the no-loosening check`.

Phục vụ E7, E8, E9 · independent: true (chỉ đọc báo cáo và git, không dùng tệp của việc 1–5)

### Việc 7: Lượt đo trên máy chấm phụ (một lần)

**Tệp:** `_acceptance/ci-db-chia-phan-tren-may/do/**`, `do/chay-rieng.txt`, `decisions.jsonl`.

- [ ] Sau 14/12 và khi máy chấm phụ rảnh: xin lượt máy của đợt; đẩy nhánh, máy chấm phụ lấy về commit C (cây sạch).
- [ ] Chạy `bash _acceptance/ci-db-chia-phan-tren-may/rang/do-hai-cach.sh` ở nền, bọc giữ nhịp (luật đợt); chép `do/` về
  Studio.
- [ ] Bài đỏ chỉ ở một lượt: `make bai-do RUN=do/<lượt>` trên máy chấm phụ, ghi `do/chay-rieng.txt`.
- [ ] `node rang/so-tung-bai.mjs --do …/do` và `--phut`. Có bài chỉ đỏ ở lượt chia phần mà chạy riêng xanh → hạ mặc định
  xuống 2 (sửa `ci-db-chia-phan.sh`, chạy lại `rang/vitest.sh 1Z-2`), ghi dòng sổ lý do, chạy lại riêng lượt chia phần ở
  mức 2 trên cùng C. Mức 2 vẫn còn → dừng, báo giám sát: quyết ở Cổng Bằng chứng.
- [ ] Commit `docs(ci-db-chia-phan-tren-may): two-way measurement on one commit`.

Phục vụ E7, E8 · independent: false (cần việc 1–6)

### Việc 8: Ghi lại và kiểm trước lượt chấm

- [ ] `make log m="…"` một dòng nhật ký wiki — tệp mới ở `wiki/log/` nằm ngoài vùng của hàng: hỏi giám sát trước (luật 31).
  Không cần trang `docs/`: lệnh cho người làm kho, mô tả ở `make help`.
- [ ] `make check` trọn — xin lượt máy nếu dãy khác giữ; xanh rồi mới xin lượt `s4`.

Phục vụ cả hồ sơ · independent: false

Thứ tự: 1 → 2 → 3 → 4 → 5 (cùng tệp lệnh và tệp bài) · 6 song song được với 1–5 · 7 sau 1–6 · 8 cuối.
