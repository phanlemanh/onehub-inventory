# Bộ thử có đăng nhập dưới trần — kế hoạch thi công (hàng 1w)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Việc `e2e-db` của CI tách thành một việc khoá, mười phần song song (mỗi phần một Postgres) và một việc tổng,
để một lần đẩy xong trong khoảng 16 phút, bấm «Re-run failed jobs» chỉ chạy lại phần đỏ, và một lệnh ở máy dãy chạy lại
đúng các bài đỏ của một lượt CI — không bớt, không nới bài nào.

**Architecture:** `e2e-db-khoa` giữ ba lối tắt đã ký và trả ra `chay`, `key`, `tom-tat`. `e2e-db-phan` là ma trận mười
phần, mỗi phần gọi `make ci-db` với bước và lựa chọn của mình rồi tải báo cáo JSON lên thành tạo phẩm (cả khi đỏ, ghi
đè). `e2e-db` (việc tổng, giữ tên) tải mọi tạo phẩm, chạy bước `dem` trên báo cáo gộp rồi mới ghi `.heavy-ok`. Phần chung
(đọc báo cáo, tải tạo phẩm) ở `tools/rerun_red/`, không mang chữ nào của Inventory.

**Tech Stack:** GitHub Actions (matrix, upload/download-artifact v4, actions/cache), bash, Node 24 (chạy `.ts`/`.mjs`
không bước dịch), Playwright (`--shard`, `--list`, reporter JSON), Vitest, `gh` chỉ đọc.

**Spec:** `docs/superpowers/specs/2026-12-05-bo-thu-dang-nhap-duoi-tran-design.md` · hợp đồng
`_acceptance/bo-thu-dang-nhap-duoi-tran/contract.md` (đã duyệt 05/12) · `evals.yaml` cùng thư mục.

## Global Constraints

- Không nới: `workers: 1`, `retries: process.env["CI"] ? 1 : 0` của `playwright.db.config.ts` giữ chữ; mọi việc nặng
  `timeout-minutes: 90`; không thêm `test.skip`, `--grep-invert`, `--last-failed` vào đường trọn (AC-10).
- Không câu `it` nào của `tests/ci-yml-patch.test.ts` bị bớt; mỗi câu đổi việc đúng dòng `rang/doi-cho.txt`
  (sha256 `e8d70a5e82dbcb8de59729a611ae0e7e1e23b30a1f37f7217f091088454b243b`); số `expect(` mỗi khối cũ không giảm.
- `tools/rerun_red/**` không chứa `co-phien`, `khong-phien`, `ci-db`, `postgres`, `hydration`, `e2e-db`, `360`, `414`,
  `1024`, `1440`.
- `tools/ci_inputs.py` không đổi; `ci.yml` đổi đúng khối việc `e2e-db` (tệp khuôn `repo-setup`, PR nói rõ).
- Thông điệp ghim đúng chữ hợp đồng: `1W-1 HONG: parts are not the ten agreed`, `1W-2 HONG: missing from the parts:`,
  `1W-3 HONG: a cancelled part passes`, `AC-4 HONG: e2e-db looks for a green run on push`, `roi: 414`,
  `bao cao trung phan:`, `1W-6 HONG: heavy work`, `1W-6 HONG: red shows after`, `1W-7 HONG: attempt 2 ran`,
  `1W-7 HONG: rerun took`, `1W-8 HONG: part runs without the guard`, `bai-do: khong co bai do`,
  `bai-do: luot khong co bao cao tai duoc`, `1W-9 HONG:`, `1W-10 HONG: weaker:`.
- Mọi phép đo mới đi kèm cặp hai chiều trên cùng vật: lành → xanh, bản sao bị phá → đỏ với thông điệp ghim.
- Không dữ liệu cá nhân thật; `gh` chỉ đọc, mỗi lần một lệnh, cách nhau ≥ 5 phút khi chờ; không `gh run watch`.
- Lượt nặng ở máy (Playwright, Postgres) một dãy một lúc: dò `ps` và xin lượt giám sát; `DB_LANE`/`DB_PORT` riêng.
- `make test` trọn trước mỗi commit chạm `src/` hay `tests/`; `make check` trước khi nói xong.

## Review Focus

1. **Báo cáo của phần đỏ phải lên tạo phẩm** — bước tải lên mang `if: always()`; thiếu nó thì `make bai-do` không có gì
   để đọc đúng lúc cần. Bài ghim ở Task 4 (1W-1) đòi `if: always()` trên bước tải.
2. **Lần chạy 2 tải tạo phẩm của phần xanh lần 1** — chưa chắc download-artifact thấy tạo phẩm của lần trước; đo ở
   Task 8 (AC-7) trước khi trình, không đoán.
3. **`--shard` cùng dự án dựng phiên** — một nửa có thể không mang bài `phien`/`vai` nó cần; Task 2 đo bằng `--list`
   (AC-2) trước khi viết ci.yml.
4. **Việc khoá đỏ (công cụ khoá hỏng)** — các phần bị bỏ qua, việc tổng phải đỏ, không xanh như «không chạy». Ca thứ
   sáu trong bảng ca của Task 4.
5. **Hai tạo phẩm cùng một phần** (đổi tên, chạy lại tải thêm bản) — bộ đếm phải đỏ `bao cao trung phan:`, không cộng hai
   lần. Ca ở Task 3.

---

## Bảng tệp

| Tệp                                                                        | Việc                                                                                          |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `tools/rerun_red/red_list.mjs` (mới)                                       | Đọc báo cáo JSON Playwright/Vitest, in bài đỏ dạng TSV `kind\tproject\tfile:line\ttitle`      |
| `tools/rerun_red/fetch_run.mjs` (mới)                                      | `gh run download <id> --pattern <mẫu> --dir <thư mục>`; không tạo phẩm khớp → thoát 2         |
| `db/scripts/ci-db.sh`                                                      | `CO_PHIEN_KHO`, `CO_PHIEN_NUA`, tên báo cáo theo phần, `--lua-chon <khổ> <nửa>` in đối số     |
| `tests/e2e-db/dem-giao-nhan.ts`                                            | Đọc mọi `co-phien*.json`, `khong-phien.json`, `bai-db.json` trong cây thư mục; trùng tên → đỏ |
| `.github/workflows/ci.yml`                                                 | Ba việc `e2e-db-khoa`, `e2e-db-phan`, `e2e-db` thay việc `e2e-db` cũ                          |
| `db/scripts/bai-do.sh` (mới), `mk/db.mk`                                   | `make bai-do RUN=<số lượt hoặc thư mục> [IN=1]`                                               |
| `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`                  | Học hình tám phần có đăng nhập, giữ hình một việc                                             |
| `tests/{rerun-red,ci-db,dem-giao-nhan,ci-yml-patch,doc-ci,bai-do}.test.ts` | Bài hai chiều theo khối `(1W-n)`                                                              |
| `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/*`                            | Lệnh chấm của evals (E1–E10)                                                                  |

---

### Task 1: Phần chung đọc bài đỏ và tải tạo phẩm (`tools/rerun_red/`)

`independent: true` · phục vụ E9a, E10, E11

**Files:**

- Create: `tools/rerun_red/red_list.mjs`, `tools/rerun_red/fetch_run.mjs`
- Test: `tests/rerun-red.test.ts`

**Interfaces:**

- Produces: `node tools/rerun_red/red_list.mjs <thư mục|tệp>…` → mỗi bài đỏ một dòng
  `<kind>\t<project>\t<file>:<line>\t<title path ›>` với `kind` ∈ `playwright|vitest`, `project` rỗng cho vitest; tìm đệ quy
  mọi `*.json`, bỏ tệp không phải báo cáo của hai loại; bài «đỏ» = Playwright `status` cuối `unexpected` (gồm hết lần
  chạy lại vẫn đỏ; `flaky` không tính), Vitest `assertionResults.status == "failed"`. Thoát 0 kể cả không có bài đỏ; 2 khi
  không có báo cáo nào đọc được. Export `redTests(report, kind)` cho bài thử.
- Produces: `node tools/rerun_red/fetch_run.mjs <run id> <glob mẫu tên> <thư mục>` → gọi `gh run download`, thoát 2 với
  dòng `fetch_run: no artifact matches <mẫu> in run <id>` khi không có. Biến `RERUN_RED_GH` thay đường `gh` (cho gh giả).

- [ ] **Step 1: Bài thử đỏ trước** — `tests/rerun-red.test.ts`, khối `describe("red_list (1W-9)")`: trên báo cáo
      Playwright nhỏ viết tay ngay trong bài (một `passed`, một `flaky`, một `unexpected` ở dự án `p1`) in đúng một dòng
      `playwright\tp1\ta.spec.ts:7\tS › t`; Vitest một `failed` → `vitest\t\tx.test.ts:<line|0>\tS t`; thư mục không có báo cáo
      → thoát 2. Khối `describe("fetch_run (1W-9)")` với gh giả: không tạo phẩm → thoát 2 với dòng ghim. Khối
      `describe("generic words (1W-10)")`: đọc mọi tệp `tools/rerun_red/**`, không chứa chữ nào trong danh sách Global
      Constraints; bản sao chèn `co-phien` vào một tệp → bài báo `1W-10 HONG: weaker: tools/rerun_red/...`.
- [ ] **Step 2:** `npx vitest run tests/rerun-red.test.ts` → FAIL (chưa có tệp).
- [ ] **Step 3:** Viết hai tệp `.mjs`, chỉ `node:` imports. Dòng cho Vitest: dùng `location.line` khi báo cáo có, else 0.
- [ ] **Step 4:** `npx vitest run tests/rerun-red.test.ts` → PASS.
- [ ] **Step 5:** `make test` rồi commit `feat(ci): generic red-test reader and artifact fetcher for reruns`.

### Task 2: Một phần của bộ có đăng nhập trong `ci-db.sh`

`independent: true` · phục vụ E2, E8

**Files:**

- Modify: `db/scripts/ci-db.sh` (khối chú thích đầu, hàm `chay` nhánh `co-phien`)
- Test: `tests/ci-db.test.ts` (khối mới `(1W-8)`)
- Create: `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/phan.mjs`

**Interfaces:**

- Produces: `CO_PHIEN_KHO` ∈ {360,414,1024,1440}, `CO_PHIEN_NUA` ∈ {`1/2`,`2/2`}. Có cả hai → lệnh
  `npx playwright test -c playwright.db.config.ts --project <K> --project co-phien-<K> --project vai-<K> --shard=<N>
--reporter=list,json,./tests/e2e/gac-hydration.ts`, báo cáo `$OUT/co-phien-<K>-<n>.json` (n = phần trước dấu `/`).
  Thiếu một trong hai, hoặc giá trị lạ → `ci-db: CO_PHIEN_KHO và CO_PHIEN_NUA đi cùng nhau` / `ci-db: khổ lạ` và thoát 2.
  Vắng cả hai → lệnh trọn như cũ, báo cáo `co-phien.json`.
- Produces: `bash db/scripts/ci-db.sh --lua-chon <K> <N>` in đối số lựa chọn (mỗi đối số một dòng, không `--reporter`)
  rồi thoát 0, không đụng Postgres — nguồn duy nhất của lựa chọn; `phan.mjs` và Task 3 đọc nó.
- Produces: `node rang/phan.mjs [--pha]` → `1W-2 ok: <n> tests, 8 parts, 0 missing, 0 twice` hoặc
  `1W-2 HONG: missing from the parts: <dự án> › <bài>`; `--pha` bỏ `vai-360` khỏi khổ 360.

- [ ] **Step 1: Đo trước** — `npx playwright test -c playwright.db.config.ts --list --project 360 --project co-phien-360
--project vai-360 --shard=1/2` và `2/2`: mỗi nửa có bài `phien` và `vai` không. Không có → đổi lựa chọn sang danh
      sách tệp chia đôi theo thứ tự tên (tệp lẻ/chẵn), ghi một dòng `fix` vào `decisions.jsonl`, giữ nguyên giao diện
      `--lua-chon`.
- [ ] **Step 2: Bài thử đỏ trước** — khối `describe("mot phan co-phien (1W-8)")` theo khuôn `world()`/`run()` sẵn có:
      playwright giả gọi đúng reporter có `gac-hydration.ts` trong `--reporter` (giả lập một cảnh báo qua chính máy gác như
      bài 1u đã làm) → `ci-db: co-phien HỎNG` thoát 1; không cảnh báo → `ci-db: co-phien đạt`; đối số nhận được chứa
      `--shard=1/2`, `--project vai-414`, báo cáo tên `co-phien-414-1.json`; bản sao `ci-db.sh` bỏ máy gác khỏi lệnh phần →
      bài in `1W-8 HONG: part runs without the guard`. Ca `CO_PHIEN_KHO` thiếu `NUA` → thoát 2.
- [ ] **Step 3:** `npx vitest run tests/ci-db.test.ts` → FAIL ở khối mới.
- [ ] **Step 4:** Sửa `ci-db.sh`, cập nhật khối chú thích (biến mới, tên báo cáo).
- [ ] **Step 5:** `npx vitest run tests/ci-db.test.ts` → PASS; `node rang/phan.mjs` → `1W-2 ok`; `--pha` → thoát 1.
- [ ] **Step 6:** `make test`, commit `feat(ci-db): run one half of one screen size of the signed-in suite`.

### Task 3: Bộ đếm giao nhận đọc nhiều báo cáo

`independent: false` (dùng `--lua-chon` của Task 2) · phục vụ E5

**Files:**

- Modify: `tests/e2e-db/dem-giao-nhan.ts` (`main`, chú thích đầu)
- Test: `tests/dem-giao-nhan.test.ts` (khối mới `(1W-5)`)

**Interfaces:**

- Consumes: `ci-db.sh --lua-chon <K> <N>`.
- Produces: `node tests/e2e-db/dem-giao-nhan.ts <thư mục>` tìm đệ quy: `khong-phien.json` (đúng một), `bai-db.json` (không
  hoặc một), `co-phien.json` hoặc `co-phien-<K>-<n>.json` (một hay nhiều; gộp `suites` thành một báo cáo trước khi đếm).
  Hai tệp cùng tên cơ sở → `bao cao trung phan: <tên> (<đường 1>, <đường 2>)`, thoát 1. Có cả `co-phien.json` lẫn tệp
  phần → cũng là trùng phần. Dòng in và mã thoát khác giữ nguyên.

- [ ] **Step 1: Bài thử đỏ trước** — khối `describe("doc nhieu bao cao (1W-5)")`: tách `tests/fixtures/ci-db/co-phien.json`
      thành tám tệp bằng lựa chọn của `--lua-chon` (dự án theo tên, nửa theo tập tệp của `--list --reporter=json` từng nửa ở
      HEAD; tệp của báo cáo lưu không thuộc nửa nào → bài đỏ nêu tệp, không tự chia), đặt mỗi tệp trong một thư mục con như
      download-artifact; chạy bộ đếm trên thư mục tách và trên thư mục một tệp → cùng dòng `giao · nhan · roi · do nham` và
      cùng các dòng `tep: … dat N`. Bỏ hai tệp 414 → thoát 1, có dòng `roi: 414`. Chép một tệp sang thư mục con khác → thoát 1,
      `bao cao trung phan:`.
- [ ] **Step 2:** `npx vitest run tests/dem-giao-nhan.test.ts` → FAIL ở khối mới; các khối cũ vẫn PASS.
- [ ] **Step 3:** Sửa `main` của bộ đếm: tìm tệp đệ quy, gộp, phát hiện trùng.
- [ ] **Step 4:** Chạy lại → PASS cả cũ lẫn mới.
- [ ] **Step 5:** `make test`, commit `feat(ci-db): hand-over count reads one report per part`.

### Task 4: Ba việc mới trong `ci.yml` và bài ghim dời chỗ

`independent: false` (dùng biến của Task 2, bộ đếm của Task 3) · phục vụ E1, E3, E4, E10

**Files:**

- Modify: `.github/workflows/ci.yml` (khối việc `e2e-db`, dòng ~107–200)
- Modify: `tests/ci-yml-patch.test.ts` (dời theo `rang/doi-cho.txt`, thêm khối `(1W-1)`, `(1W-3)`)

**Interfaces:**

- `e2e-db-khoa`: `needs: quick`, điều kiện bản nháp như cũ, `timeout-minutes: 90`, không dịch vụ Postgres. Giữ nguyên
  các bước checkout, khoá, tìm lượt xanh (chỉ `pull_request`), cùng đầu vào với main (chỉ `pull_request`, PR đổi
  `ci.yml` thì chạy). Bước cuối `id: out` ghi `chay=true|false`, `key=<khoá>`, `tom-tat=<dòng tóm tắt>` vào
  `$GITHUB_OUTPUT`. `outputs: {chay, key, tom-tat}`.
- `e2e-db-phan`: `name: e2e-db-phan (${{ matrix.phan }})`, `needs: e2e-db-khoa`,
  `if: needs.e2e-db-khoa.outputs.chay == 'true'`, `strategy: {fail-fast: false, matrix: {include: […10 mục…]}}` với khoá
  `phan`, `buoc`, `kho`, `nua`; dịch vụ `postgres:16` y khối cũ; `timeout-minutes: 90`; bước: checkout, setup-node,
  `npm ci`, `npx playwright install --with-deps chromium`, `make ci-db BUOC="${{ matrix.buoc }}"` với env
  `CO_PHIEN_KHO`, `CO_PHIEN_NUA`, `CI_DB_OUT: ci-db-out`; rồi `actions/upload-artifact@v4` `if: always()`,
  `name: e2e-db-${{ matrix.phan }}`, `path: ci-db-out/*.json`, `overwrite: true`, `if-no-files-found: warn`.
  Mười mục: `cach-ly-bai-db` (`chuan-bi cach-ly bai-db`), `khong-phien` (`chuan-bi khong-phien`),
  `co-phien-<K>-<n>` (`chuan-bi co-phien`, kho K, nua `<n>/2`) cho K ∈ 360, 414, 1024, 1440 và n ∈ 1, 2.
- `e2e-db` (việc tổng): `needs: [e2e-db-khoa, e2e-db-phan]`, `if: always() && (github.event_name != 'pull_request' ||
!github.event.pull_request.draft)`, `timeout-minutes: 90`. Bước «Kết quả các phần» (env `KHOA`, `CHAY`, `TOM_TAT`,
  `PHAN` = `needs.*.result`): `KHOA != success` → đỏ; `CHAY != true` → in `TOM_TAT` vào nhật ký và
  `$GITHUB_STEP_SUMMARY`, xanh, các bước sau bỏ qua; `PHAN != success` (gồm `failure`, `cancelled`, `skipped`, rỗng) →
  đỏ nêu kết quả. Rồi checkout, setup-node, `actions/download-artifact@v4` `pattern: e2e-db-*`, `path: ci-db-out`,
  `make ci-db BUOC=dem` với `CI_DB_OUT: ci-db-out`, ghi `.heavy-ok` (y chữ cũ), `actions/cache/save@v4` với
  `key: ${{ needs.e2e-db-khoa.outputs.key }}` `continue-on-error: true`. Bốn bước sau chỉ khi `CHAY == 'true'`.
- `check` không đổi (không chờ việc nào tên `e2e-db*`).

- [ ] **Step 1: Bài thử đỏ trước** — trong `tests/ci-yml-patch.test.ts`: dời từng `it` theo `doi-cho.txt` (chỉ đổi tên
      việc đọc và phép rút đoạn lệnh, không bớt `expect`). Thêm `describe("muoi phan (1W-1)")`: đọc ma trận, so đúng mười
      `phan` với `buoc`/`kho`/`nua` trên, mỗi phần `postgres:16`, `fail-fast: false`, 90, `needs: e2e-db-khoa`,
      `make ci-db`, bước tải `if: always()` và `overwrite: true`; bản sao bỏ `co-phien-1024-2` → bài in
      `1W-1 HONG: parts are not the ten agreed`. Thêm `describe("viec tong (1W-3)")`: rút đoạn lệnh «Kết quả các phần» ra
      tệp tạm, chạy với bảng ca viết trước (`success,true,success` → 0; `success,false,skipped` → 0 và in tóm tắt;
      `success,true,failure|cancelled|skipped|""` → 1; `failure,…` → 1); `.heavy-ok` chỉ sau bước `dem`; bản sao coi
      `cancelled` là xanh → `1W-3 HONG: a cancelled part passes`. Ca push của khối AC-4: bản sao cho bước tìm lượt xanh chạy
      trên push → `AC-4 HONG: e2e-db looks for a green run on push`.
- [ ] **Step 2:** `npx vitest run tests/ci-yml-patch.test.ts` → FAIL (ci.yml chưa đổi).
- [ ] **Step 3:** Sửa `ci.yml`; cập nhật khối chú thích trên việc (lý do tách, trần 90 vẫn của chủ kho 02/12).
- [ ] **Step 4:** Chạy lại → PASS; `bash db/scripts/ci-thu.sh --chi-doc` vẫn đọc được bản vá đã ký (không đổi).
- [ ] **Step 5:** `make test`, `make lint`; commit `feat(ci): split e2e-db into a key job, ten parallel parts and the total`.

### Task 5: Bộ đọc CI của hồ sơ đã ký học hình mới

`independent: true` · giữ E14 của `bo-kiem-chung-khi-dang-nhap`, E15 của `khung-luoi-va-ngan-chi-tiet` (Notes của hợp
đồng: tám phần có đăng nhập, nửa-khổ như AC-1 — chữ «bốn phần» sót từ trước khi chia nửa đã sửa, sổ có dòng `fix`)

**Files:**

- Modify: `_acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs`
- Test: `tests/doc-ci.test.ts`

**Interfaces:**

- Produces: `export function partsOf(jobs)` → các việc tên `e2e-db-phan (co-phien-<K>-<n>)`; `verdict(d)` nhận thêm
  `d.parts` (mảng `{name, conclusion, log}`). Có phần → cả tám phải `success`, mỗi nhật ký có `ci-db: co-phien đạt (mã 0`,
  tổng chập chờn 0, đếm ✓ theo tệp cộng trên tám; thiếu phần nào → `doc-ci: thiếu phần <tên>`. Không có phần → đọc
  như cũ. REUSE/SAME_MAIN vẫn đọc từ nhật ký việc `e2e-db` (việc tổng in lại dòng tóm tắt).

- [ ] **Step 1:** Bài thử đỏ trước trong `tests/doc-ci.test.ts`: lượt có tám phần xanh → xanh với đếm cộng; một phần
      `failure` → đỏ; bảy phần → đỏ `thiếu phần`; một phần có `1 flaky` → đỏ; lượt một việc cũ → kết quả cũ.
- [ ] **Step 2:** `npx vitest run tests/doc-ci.test.ts` → FAIL ở ca mới.
- [ ] **Step 3:** Sửa `doc-ci.mjs` (`gather` lấy danh sách việc của lượt bằng `gh run view --json jobs`, nhật ký từng
      phần bằng `gh run view --job <id> --log`).
- [ ] **Step 4:** PASS; `make test`; commit `feat(acceptance): CI reader of signed records reads the split e2e-db`.

### Task 6: `make bai-do` ở máy dãy

`independent: false` (Task 1, tên báo cáo của Task 2) · phục vụ E9a, E9b

**Files:**

- Create: `db/scripts/bai-do.sh`; Modify: `mk/db.mk` (đích `bai-do` có dòng `##`)
- Test: `tests/bai-do.test.ts` (khối `(1W-9)`)

**Interfaces:**

- Consumes: `red_list.mjs`, `fetch_run.mjs`.
- Produces: `make bai-do RUN=<số lượt|thư mục> [IN=1]`. Số → `fetch_run.mjs <RUN> 'e2e-db-*' <tạm>`; thoát 2 của nó →
  `bai-do: luot khong co bao cao tai duoc`, thoát 2. Thư mục → đọc thẳng. Ánh xạ mỗi dòng của `red_list`:
  `playwright` + dự án trong {`<K>`, `co-phien-<K>`, `vai-<K>`} → `npx playwright test -c playwright.db.config.ts
--project <dự án> <tệp>:<dòng>`; `playwright` dự án khác (báo cáo `khong-phien`) → `npx playwright test <tệp>:<dòng>
--project <dự án>`; `vitest` → `npx vitest run -c vitest.db.config.ts <tệp> -t <tên>`. Không dòng nào →
  `bai-do: khong co bai do`, thoát 0. `IN=1` chỉ in; không `IN` → dựng Postgres của dãy như `make ci-db` cục bộ
  (`DB_PORT` của dãy, bước `chuan-bi`) rồi chạy từng lệnh, in kết quả, thoát 1 nếu lệnh nào đỏ.

- [ ] **Step 1:** Bài thử đỏ trước: sinh báo cáo đỏ bằng chính lệnh của kho trên bài phá tạm (một spec Playwright và
      một bài vitest tạm luôn đỏ, chạy bằng `--reporter=json` vào thư mục tạm; không viết tay JSON), cộng một tệp
      `co-phien-414-1.json` cắt từ tạo phẩm thật của Task 8 khi đã có (trước đó: từ báo cáo phá tạm có dự án `co-phien-414`)
      → `IN=1` in đúng ba lệnh; báo cáo xanh → `bai-do: khong co bai do`; gh giả không tạo phẩm → thoát 2 với dòng ghim; bản
      sao đổi ánh xạ dự án → `1W-9 HONG:`.
- [ ] **Step 2:** FAIL → viết `bai-do.sh` → PASS.
- [ ] **Step 3:** `make test`; commit `feat(ci-db): make bai-do reruns the red tests of a CI run on the lane`.

### Task 7: Lệnh chấm của hồ sơ (`rang/`)

`independent: false` (đọc mọi tệp trên) · phục vụ E1–E10

**Files:** Create trong `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/`: `vitest.sh <mẫu>` (chạy
`npx vitest run -t "<mẫu>"` trên các tệp bài của hồ sơ, đỏ khi không khối nào khớp), `hai-chieu.sh <E>` (lượt lành phải
thoát 0, lượt `--pha` phải thoát 1 với dòng ghim của eval), `do-luot.mjs [--run <id>] [--nen <id>]` (E6), `chay-lai.mjs
[--pha] [--nguong <phút>]` (E7, đọc `luot-chay-lai.txt`), `khong-noi.mjs [--pha]` (E10, so `git merge-base HEAD
origin/main` với HEAD, kiểm băm `doi-cho.txt`), `bai-do-that.sh` (E9b).

- [ ] **Step 1:** Viết từng lệnh cùng cặp lành/phá của nó; `do-luot.mjs --nen 47522724112` phải thoát 1 với
      `1W-6 HONG: heavy work` ngay bây giờ (đối chứng âm có sẵn trước Task 8).
- [ ] **Step 2:** `bash rang/hai-chieu.sh E10` → 0; `bash rang/vitest.sh 1W-1`, `1W-3`, `1W-5`, `1W-8`, `1W-9`, `AC-` → 0.
- [ ] **Step 3:** Commit `test(acceptance): grading commands of row 1w`.

### Task 8: Lượt CI thật — đo phút và chạy lại phần đỏ

`independent: false` · phục vụ E6, E7, E9b

- [ ] **Step 1:** Đẩy nhánh, mở PR (không nháp — việc nặng bỏ qua PR nháp), mô tả tiếng Việt nói rõ đổi
      `.github/workflows/` (chủ kho gộp) và các quyết định của chủ kho (Hỏi-1 b, Hỏi-2 không, Hỏi-3 không).
- [ ] **Step 2:** Commit tạm `test: temporary red at first attempt (revert before evidence)`: một bài trong một tệp
      `tests/e2e-db/*.spec.ts` ở khổ 414 đỏ khi `process.env.GITHUB_RUN_ATTEMPT === "1"`. Đẩy; đọc lượt bằng `gh run view`
      mỗi ≥ 5 phút. Lần 1 xong → `gh run rerun <id> --failed`. Lần 2 xong → ghi số lượt vào `rang/luot-chay-lai.txt`, chạy
      `node rang/chay-lai.mjs` và `make bai-do RUN=<id> IN=1` (E9a/E9b phần tải thật).
- [ ] **Step 3:** Hoàn lại commit tạm (`git revert`), đẩy; lượt mới trên đúng commit ấy xanh trọn → `node rang/do-luot.mjs`
      in bảng phút cạnh 65′ (AC-6).
- [ ] **Step 4:** Lượt máy dãy (xin lượt giám sát, `DB_LANE`/`DB_PORT` riêng): `bash rang/bai-do-that.sh` chạy lại đúng
      bài đỏ của lần 1 trên Postgres của dãy.
- [ ] **Step 5: Sức chứa máy CI** (yêu cầu của giám sát 05/12, ngoài tiêu chí): tra giới hạn việc chạy đồng thời của
      tài khoản sở hữu kho (gói của tài khoản qua `gh api`, giới hạn của gói theo tài liệu GitHub Actions — tự tra, không
      lấy số người khác đưa) và số việc chờ thật ở lượt của Step 3 (`gh api …/runs/<id>/jobs`: `created_at` →
      `started_at` từng việc). Tính: hai và ba PR cùng đẩy, mỗi lượt 1 khoá + 10 phần + 1 tổng cộng các việc nhẹ cùng
      lượt → có xếp hàng không, và 16 phút thành bao nhiêu. Một dòng số này lên Cổng Bằng chứng.
- [ ] **Step 6:** Commit `luot-chay-lai.txt` và số đo; ghi `make log m="…"` vào wiki.

### Task 9: Đóng S3

- [ ] `make check` xanh; hồ sơ đã ký có vùng bị chạm (`ve-sinh-bai-do-va-luat-cham`, `ci-co-postgres`,
      `e2e-db-release-pr`, `e2e-db-narrow-on-pr` — đối chiếu bằng `pr-san-sang.mjs --chi-xet` từng hồ sơ) đưa vào làn ghim lại
      sau khi CI của PR xanh; hợp đồng sang `implemented`; vào S4.

## Thứ tự

Task 1, 2, 5 độc lập → chạy trước (song song được). Task 3 sau 2. Task 4 sau 2 và 3. Task 6 sau 1 và 2. Task 7 sau
1–6. Task 8 sau 7 (cần lượt CI thật và một lượt máy nặng). Task 9 cuối.
