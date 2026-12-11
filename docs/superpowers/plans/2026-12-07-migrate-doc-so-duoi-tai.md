# migrate-doc-so-duoi-tai Implementation Plan

<!-- prettier-ignore-start -->
> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hai lượt `db/scripts/cach-ly.sh` trên một dãy không còn xoá cơ sở nháp của nhau, và `db/scripts/migrate.sh`
không quyết «chưa áp» từ một lần đọc sổ thiếu.

**Architecture:** `cach-ly.sh` tự lấy nhãn `p$$` khi `CACH_LY_NHAN` trống; `fresh_db` từ chối tên quá 63 ký tự và cơ sở
đang có phiên khác, xoá cơ sở sót không `force`; `cleanup` giữ `force` trên tên của chính lượt. `migrate.sh` đọc sổ bằng
một câu có dòng kết thúc `#het <count>`, đọc lại tối đa 3 lần khi thiếu. Hai bài vitest mới đo chiều xanh và, khi
`HUONG=do`, chiều đỏ trên bản script do `rang/chay.sh` đưa vào (bản `db/` của gốc so hay bản sao bị phá).

**Tech Stack:** bash, psql trong container `onehub-inventory-db-<dãy>`, vitest (`vitest.db.config.ts`), node.

**Spec:** `docs/superpowers/specs/2026-12-07-migrate-doc-so-duoi-tai-design.md`; hợp đồng
`_acceptance/migrate-doc-so-duoi-tai/contract.md`, evals `_acceptance/migrate-doc-so-duoi-tai/evals.yaml`.

## Global Constraints

- `cach-ly.sh`: chỉ sửa dòng 28–30 (nhãn), khối `cleanup`/`trap` (dòng 167–174) và `fresh_db` (dòng 176–184). KHÔNG đụng
  phần trước `set -uo pipefail` (dòng 1–21), `CA_SQL=(…)`, `CA_LENH=(…)`, `pha_thu_tep() {…}` (C-1 điều 1).
- `CACH_LY_NHAN` đã đặt → tên như cũ: `cach_ly_<nhãn>_lanh`, `cach_ly_<nhãn>_pha_<tệp>`, `cach_ly_<nhãn>_dang_nhap`.
- Lời nguyên văn: `từ chối: tên cơ sở nháp quá 63 ký tự: <tên>` · `từ chối: cơ sở nháp <tên> đang có <N> phiên khác nối` ·
  `không đọc trọn sổ migration sau 3 lần đọc — không áp tệp nào`. Lời cũ của `migrate.sh` (`đã áp <tệp>`,
  `xong — <n> migration mới`, `lỗi khi áp <tệp> — …`) giữ nguyên.
- Bài trong `tests/` không đọc lịch sử git (`tests/ci-ban-sao-nong.test.ts`); gốc so chỉ dựng trong `rang/chay.sh`.
- Không ngủ cố định để chờ kết quả: chờ theo sự kiện (`pg_database`, `pg_stat_activity`, tiến trình thoát), có hạn giờ.
- Ca cơ sở dữ liệu chạy trên dãy C: `DB_LANE=c`, `DB_PORT=5581` khi người gọi không đặt; một ca một lúc (khoá hồ sơ).
- Không gắn dòng Co-Authored-By vào commit (luật kho).

## Review Focus

1. Cơ sở sót của một lượt bị giết cứng, không ai nối → lượt sau xoá rồi tạo lại, chạy tiếp (Task 2, bài
   `co-so-sot-khong-phien`).
2. Nhãn vừa đủ ngắn cho `…_lanh` mà làm tên `…_pha_<tệp>` quá 63 → lượt thoát 2 ở cơ sở phá đầu tiên và không để sót
   `…_lanh` (Task 2, bài `nhan-vua-dai`).
3. Cơ sở mới chưa áp migration nào: câu đọc trả `#het 0` là đọc trọn, áp mọi tệp (Task 3, bài `so-rong-that`).
4. Đọc ra số phiên không phải số (psql lỗi, luồng ra rỗng) → `fresh_db` thoát 2, không xoá gì (Task 2, bài
   `so-phien-khong-doc-duoc`, qua lệnh bọc `PSQL`).
5. Lần đọc thứ hai, thứ ba của `migrate.sh` mới trả trọn thì chỉ áp những tệp thật sự chưa có (Task 3, kiểu
   `rong-mot-lan`).

---

### Task 1: Bộ chạy của hồ sơ (`rang/chay.sh`, `rang/pham-vi.mjs`)

`independent: true` · phục vụ E1–E8 (lệnh), E5 (phép đo)

**Files:**

- Create: `_acceptance/migrate-doc-so-duoi-tai/rang/chay.sh`
- Create: `_acceptance/migrate-doc-so-duoi-tai/rang/pham-vi.mjs`

**Interfaces:**

- Produces: `bash rang/chay.sh <E1…E8>`; biến cho bài vitest: `CACH_LY_SH` (đường tới `cach-ly.sh` cần đo),
  `MIGRATE_SH` (đường tới `migrate.sh`), `HUONG` (`xanh` mặc định | `do`);
  `node rang/pham-vi.mjs [--goc <sha>] [--thu-cay <tệp cach-ly.sh>]`.

- [ ] **Step 1:** `chay.sh` — `cd` về gốc kho; đặt `DB_LANE=${DB_LANE:-c}`, `DB_PORT=${DB_PORT:-5581}`; khoá bằng
  `mkdir .acceptance-runs/migrate-doc-so-duoi-tai/khoa` (chờ tới khi tạo được, dọn bằng `trap`). Hàm `goc_so()`:
  `git merge-base HEAD origin/main`, `git archive <sha> db | tar -x -C <tmp>`, in `<tmp>`.
- [ ] **Step 2:** Bảng lệnh: E1–E4 = `vitest run -c vitest.db.config.ts tests/db/cach-ly-hai-luot.db.test.ts -t <tên ca>`
  chiều xanh, rồi cùng lệnh với `HUONG=do CACH_LY_SH=<tmp>/db/scripts/cach-ly.sh` (E3 chiều đỏ: bài tự làm bản sao bỏ
  dòng `trap cleanup EXIT`, không cần gốc so); E5 = `node rang/pham-vi.mjs`;
  E7 = `vitest run -c vitest.db.config.ts tests/db/cach-ly.db.test.ts`;
  E8 = `tests/db/migrate-so-thieu.db.test.ts` hai chiều với `MIGRATE_SH=<tmp>/db/scripts/migrate.sh`.
  Mã thoát = mã của lệnh đỏ đầu tiên.
- [ ] **Step 3:** `pham-vi.mjs` — gốc so = merge-base; kiểm theo AC-5: `git diff --quiet <goc> -- db/scripts/khoi-phuc-thu.sh`,
  `tests/migrate-so-da-ap.test.ts` không tồn tại, `migrate.sh` không chứa `<<<"$done_list"`; với `cach-ly.sh`, lấy số
  dòng đổi (cả hai phía của `git diff -U0`) và đỏ `AC-5 HONG: cach-ly.sh line <n> in <khối>` khi dòng rơi vào `header`
  (trước `set -uo pipefail`), `CA_SQL`, `CA_LENH`, `pha_thu_tep` (khoảng tính trên bản cũ cho dòng xoá, bản mới cho
  dòng thêm). Đối chứng: chép `cach-ly.sh`, sửa một dòng trong `CA_SQL`, chạy cùng hàm → phải ra `in CA_SQL`. Xanh in
  đúng dòng `AC-5 ok: …` của evals E5 với `n > 0`.
- [ ] **Step 4:** Chạy `node _acceptance/migrate-doc-so-duoi-tai/rang/pham-vi.mjs` trên nhánh lúc này (chưa sửa
  `cach-ly.sh`) → đỏ vì chưa có dòng đổi nào (`n = 0`).
- [ ] **Step 5:** Commit `test(acceptance): add the runner of migrate-doc-so-duoi-tai`.

### Task 2: Nhãn riêng mỗi lượt và `fresh_db` không giết lượt khác

`independent: true` (khác tệp với Task 3) · phục vụ E1, E2, E3, E4, E7

**Files:**

- Modify: `db/scripts/cach-ly.sh:28-30`, `:167-184`
- Create: `tests/db/cach-ly-hai-luot.db.test.ts`

**Interfaces:**

- Consumes: `CACH_LY_SH`, `HUONG` của Task 1 (vắng thì `db/scripts/cach-ly.sh`, `xanh`).
- Produces: không có hàm dùng chung.

- [ ] **Step 1: Viết bài đỏ** `tests/db/cach-ly-hai-luot.db.test.ts`, một `describe` mỗi ca, tên ca đúng như evals.
  Trợ giúp: `chay(env): ChildProcess` (spawn `bash $CACH_LY_SH`, gom stdout+stderr), `choDen(sql, giayToiDa)` (thăm
  `pg_database`/`pg_stat_activity` qua `pg` mỗi 200 ms tới khi điều kiện đúng hay hết hạn — hạn, không phải giấc ngủ),
  `thoat(child)`.
    - `hai-luot-khong-nhan`: A không nhãn; chờ `cach_ly_p<pidA>_lanh` có; B không nhãn; chờ cả hai thoát. `xanh`: hai
      mã 0, dòng cuối mỗi lượt bắt đầu `cach-ly: `, `ok ap-hai-lan` đúng một lần mỗi lượt. `do`: trước hết A chạy một
      mình phải thoát 0 (không thì lỗi `…bản gốc chạy một mình không xanh…`), rồi output A chứa một trong
      `terminating connection`, `does not exist`, `duplicate key` (dấu tên cơ sở: `cach_ly_lanh`).
    - `ten-co-so-nhap`: ma trận 3 hàng — nhãn trống (tên `p<pid>`), nhãn `t<pid>`, nhãn 60 chữ `a` (từ chối); hai hàng
      đầu chờ `cach_ly_<tên>_lanh` có rồi SIGTERM; hàng ba: mã 2, stderr chứa `từ chối: tên cơ sở nháp quá 63 ký tự`,
      không cơ sở nào chứa nhãn ấy; assert số hàng đã chạy = 3. `do`: hàng nhãn trống thấy `cach_ly_lanh`.
    - `don-khi-bi-ngat` (lặp 3, assert đạt = 3): chờ `pg_stat_activity` có phiên trên tên bắt đầu `cach_ly_p<pid>_`,
      `process.kill(pid, "SIGTERM")`, chờ thoát; không còn tên ấy trong `pg_database`, không còn phiên. Luôn chạy thêm
      bản sao bỏ dòng `trap cleanup EXIT` (làm từ `CACH_LY_SH` trong thư mục tạm, kèm `psql.sh`, `migrate.sh`,
      `TESTS_DIR`): phải còn sót `cach_ly_p<pid>_lanh` (rồi bài tự xoá).
    - `tu-choi-co-so-dang-dung`: bài tạo `cach_ly_t<pid>_lanh`, giữ một `pg.Client` nối vào nó; chạy với
      `CACH_LY_NHAN=t<pid>`; trong 20 s mã 2, stderr chứa
      `từ chối: cơ sở nháp cach_ly_t<pid>_lanh đang có 1 phiên khác nối`; client chạy được `select 1`; cơ sở còn.
      `do`: client bị cắt (`select 1` ném lỗi).
    - Thêm (Review Focus): `co-so-sot-khong-phien` (tạo trước `cach_ly_t<pid>_lanh` không ai nối, ghi `oid`; lượt chạy
      tới khi tên có lại với `oid` khác → SIGTERM); `nhan-vua-dai` (nhãn 20 chữ `b`: mã 2, stderr có `quá 63 ký tự`,
      không còn `cach_ly_<nhãn>_lanh`); `so-phien-khong-doc-duoc` (`PSQL` trỏ tới lệnh bọc trả rỗng cho câu
      `count(*) from pg_stat_activity`, có sẵn một cơ sở sót cùng tên → mã 2, cơ sở sót còn).
- [ ] **Step 2: Chạy đỏ**
  `DB_LANE=c DB_PORT=5581 npx vitest run -c vitest.db.config.ts tests/db/cach-ly-hai-luot.db.test.ts` →
  `hai-luot-khong-nhan`, `ten-co-so-nhap`, `don-khi-bi-ngat`, `tu-choi-co-so-dang-dung` đỏ (tên `cach_ly_lanh`, phiên
  bị cắt).
- [ ] **Step 3: Sửa `cach-ly.sh`.** Dòng nhãn: `nhan="${CACH_LY_NHAN:-p$$}"` (kiểm ký tự giữ nguyên). `cleanup` giữ
  `drop … with (force)`; thêm `trap 'exit 143' TERM` và `trap 'exit 130' INT` cạnh `trap cleanup EXIT`.
  `fresh_db <tên>`: (1) giữ luật tiền tố `cach_ly_*`; (2) `${#1} > 63` → lời từ chối 63, `exit 2`; (3) cơ sở đã có →
  `n=$(pg_cmd postgres "select count(*) from pg_stat_activity where datname = '$1'")`, không khớp `^[0-9]+$` →
  `từ chối: không đọc được số phiên trên cơ sở nháp <tên>`, `exit 2`; `n > 0` → lời «đang có N phiên khác nối»,
  `exit 2`; `n = 0` → `drop database $1` (không force), lỗi → `exit 2`; (4) `created+=("$1")` rồi `create database $1`.
- [ ] **Step 4: Chạy xanh** cùng lệnh Step 2 → mọi ca xanh; rồi `bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E1`
  tới `E4` → mã 0 (gồm chiều đỏ trên gốc so); `chay.sh E7` → mã 0.
- [ ] **Step 5:** Commit `fix: give every cach-ly.sh run its own scratch databases`.

### Task 3: `migrate.sh` đọc sổ đóng-khi-lỗi, đọc lại tối đa 3 lần

`independent: true` · phục vụ E8

**Files:**

- Modify: `db/scripts/migrate.sh:17-24`
- Create: `tests/db/migrate-so-thieu.db.test.ts`

**Interfaces:**

- Consumes: `MIGRATE_SH`, `HUONG` của Task 1; `scratchDb` của `tests/db/helpers.ts`.

- [ ] **Step 1: Viết bài đỏ.** Lệnh bọc viết vào thư mục tạm: chuyển tiếp
  `docker exec -i onehub-inventory-db-$DB_LANE psql -U postgres "$@"`; khi một đối số khớp
  `/select[\s\S]*from public\.schema_migrations/i`, đổi câu trả lời theo `WRAP_KIEU` và tăng bộ đếm ở tệp `WRAP_DEM`:
  `nguyen-ven` (không đổi, không đếm), `rong` (không in gì, mã 0), `ba-dong-dau` (`head -3` của câu trả lời thật),
  `rong-mot-lan` (rỗng ở lần đầu, nguyên vẹn sau đó; đếm tổng số lần đọc ở `WRAP_DOC`). Ca `so-thieu`:
  `scratchDb("p<pid>", undefined, {prefix: "so_thieu"})`, ghi số dòng sổ, chạy `bash $MIGRATE_SH <db>` với
  `PSQL="bash <lệnh bọc>"` cho từng kiểu; assert số kiểu = 4. `xanh`: `nguyen-ven`, `rong-mot-lan` → mã 0, stdout
  `xong — 0 migration mới` (`rong-mot-lan`: đếm = 1, số lần đọc ≥ 2); `rong`, `ba-dong-dau` → mã ≠ 0, stderr chứa
  `không đọc trọn sổ migration`, đếm = 3, số dòng sổ không đổi, stdout không có `đã áp`. `do`: ba kiểu thiếu đếm > 0
  (không thì `so-thieu: lệnh bọc không nhận câu đọc của gốc so`), và stderr chứa
  `lỗi khi áp <tên đầu của sổ thật (sắp tên) không có trong câu trả lời>`. Ca `so-rong-that` (Review Focus): cơ sở mới
  tạo không migration, `migrate.sh` thường → mã 0, `xong — <số tệp> migration mới`.
- [ ] **Step 2: Chạy đỏ**
  `DB_LANE=c DB_PORT=5581 npx vitest run -c vitest.db.config.ts tests/db/migrate-so-thieu.db.test.ts` → `rong`,
  `ba-dong-dau`, `rong-mot-lan` đỏ với `lỗi khi áp …`.
- [ ] **Step 3: Sửa `migrate.sh`.** Hằng `LAN_DOC_SO=3`. Hàm `doc_so()` chạy câu
  `select coalesce(string_agg(name, E'\n' order by name) || E'\n', '') || '#het ' || count(*) from public.schema_migrations`
  qua `pg_cmd`; trọn khi dòng cuối là `#het <N>` và số dòng trước nó bằng `N`; trả tên (bỏ dòng `#het`). Lặp tới
  `LAN_DOC_SO` lần; không lần nào trọn → lời đóng-khi-lỗi ra stderr, `exit 1`. Phần kiểm từng tệp giữ
  `printf '%s\n' "$done_list" | grep -qxF "$file"`.
- [ ] **Step 4: Chạy xanh** cùng lệnh Step 2 → xanh; `chay.sh E8` → mã 0 (cả chiều đỏ trên gốc so).
- [ ] **Step 5:** Commit `fix: migrate.sh stops on a short ledger read instead of applying files again`.

### Task 4: Sổ wiki và kiểm cuối

`independent: false` (sau Task 1–3) · phục vụ E5, E6, E7

**Files:**

- Delete: `wiki/log/2026-12-07-03-migrate-sh-no-longer-applies-a-file-twic.md`; mục mới do `make log` tạo.

- [ ] **Step 1:** `git rm` mục log cũ; `make log m="<một dòng: hai lượt cach-ly.sh không còn xoá cơ sở nháp của nhau
  (nhãn riêng mỗi lượt, fresh_db từ chối cơ sở đang dùng) và migrate.sh dừng khi đọc sổ thiếu — PR #216>"` (viết bằng
  tiếng Anh như mọi mục log).
- [ ] **Step 2:** `bash _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh E5` → `AC-5 ok: … <n> changed lines …` với
  `n > 0`.
- [ ] **Step 3:** `make check` → mã 0 (E6); `chay.sh E7` → mã 0.
- [ ] **Step 4:** Commit `docs(wiki): record the real root of the ap-hai-lan reds`.
<!-- prettier-ignore-end -->
