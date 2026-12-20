---
schema_version: 2
feature_slug: bang-hang-keo-gian-cot
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8d23ce8a6fd170bf39dbe169de7bb2d17d505728
human_signoff: Manh Phan 2026-12-20
---

# Evidence Report: bang-hang-keo-gian-cot

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E12 | AC-10 | script | PASS |
| E10 | AC-1 | ui-check | PASS |
| E11 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-keo-gian-cot-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-20T01:23:52Z
  output: |
    đạt: E1 kéo bằng chuột, ngón tay, ít cột; chiều đỏ

- eval: E2
  run_id: minted-bang-hang-keo-gian-cot-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-20T01:23:52Z
  output: |
    đạt: E2 bàn phím; chiều đỏ

- eval: E3
  run_id: minted-bang-hang-keo-gian-cot-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-20T01:23:52Z
  output: |
    đạt: E3 trả một cột; chiều đỏ

- eval: E4
  run_id: minted-bang-hang-keo-gian-cot-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-20T01:23:52Z
  output: |
    đạt: E4 trả mọi cột bằng chuột và bàn phím; chiều đỏ

- eval: E5
  run_id: minted-bang-hang-keo-gian-cot-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-20T01:23:52Z
  output: |
    đạt: E5 tải lại, thẻ mới, nơi, trạng thái, giá trị hỏng, chặn chỗ nhớ; chiều đỏ

- eval: E6
  run_id: minted-bang-hang-keo-gian-cot-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-20T01:23:52Z
  output: |
    đạt: E6 tám ca, 640 px, hẹp nhất; chiều đỏ

- eval: E7
  run_id: minted-bang-hang-keo-gian-cot-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-20T01:23:52Z
  output: |
    đạt: E7 bài cũ inventory-width

- eval: E8
  run_id: minted-bang-hang-keo-gian-cot-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-20T01:23:52Z
  output: |
    đạt: E8 tám việc, đầu cột thẳng ô, axe; chiều đỏ

- eval: E9
  run_id: minted-bang-hang-keo-gian-cot-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-20T01:23:52Z
  output: |
    đạt: E9 mốc sai đỏ với «cannot read tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts at 0000000»

- eval: E12
  run_id: minted-bang-hang-keo-gian-cot-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-20T01:23:52Z
  output: |
    đạt: E12 hai bảng thử trên một trang; chiều đỏ

- eval: E11
  run_id: minted-bang-hang-keo-gian-cot-E11-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T01:23:52Z
  output: |
    7 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: minted-bang-hang-keo-gian-cot-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T01:23:52Z
  screenshot: /Users/manhphan/dev/onehub-inventory/.claude/worktrees/nang-kit-3-8-0-719877/.acceptance-runs/bang-hang-keo-gian-cot/s4-ui/20261220012352/E10-step1.png
  observed: |
    Step1 (re-mep): the table at 1440 light theme. A blue vertical line sits at the right edge of the Du an header (x~754, header height only). The other column edges are grey. Step2 (dang-keo): one full-height blue vertical line from the header to the bottom of the grid at x~865. Columns are still the old width and the project name is still cut with "...". Step3 (da-keo): the project name reads in full. Phan khu, Trang thai, Gia chao and the rest keep their widths and are shifted right. The Du an header and cell text start at x=595. Step4 (hien-thi-mo): the menu has "Nhom theo Toa" and "Tra be rong cot ve mac dinh" in the first group, then a separator, then "Hien cot" with ticks. Step5 (tieu-diem-phim): a blue focus ring around the Du an column edge (x~859, header height). Step6 (dung-yen-het-muc): Can and Toa are very wide. Du an is partly visible at the right with a horizontal scrollbar, and a blue ring sits at the edge of the visible Du an column. Step7 (da-keo-toi): dark theme. Blue line at the Phan khu edge, blue focus box on the "Hien thi" button, text readable, colours in the status chips are clear. Step8 (1024-da-keo): the project name is in full, Phan khu is cut at the right and the grid scrolls (scrollbar visible). Step9 (ghim-phai-bang-day): columns fill the grid, Gia chao is pinned flush to the right edge (x1294-1400), and a blue full-height line sits to its left (x~1262). Step10 (ghim-phai-bang-khong-day): the columns end at x~1339 with Gia chao right after Phan khu, and a blue full-height line to its right (x~1379). Truoc 1440-mo-trang: no line anywhere, and the Du an name is cut "Vinhomes Ocean Pa...". Ban-thu frames show the same behaviour as sau, with the minor visual differences listed in the output tail.
  network_observed: n-a (driver)
  output: |
    A12 "Ban thu" (ban-thu 1440-da-keo, dung-yen-het-muc, hien-thi-mo, tieu-diem-phim) matches "sau" in behaviour. Minor visual differences: the focus mark is a thick bar in the trial and a thin box ring in sau; the trial's header "Gia chao" sits about 7px left of its cell, sau aligns; in the trial the Du an name is still cut at the max-drag frame, in sau it reads in full. The differences go toward the Expected text. PASS
    The "truoc" and "ban-thu" folders have no frames for da-keo-toi, 1024-da-keo or the two pin frames, so those four were checked against the Expected text alone.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-keo-gian-cot-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-20T01:23:52Z

- cmd: npm run build
  run_id: minted-bang-hang-keo-gian-cot-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-20T01:23:52Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bang-hang-keo-gian-cot-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-20T01:23:52Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline):

- E11 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh cả hai phía, là regression-guard có chủ ý cho khuôn thiết kế nhóm luoi.

Baseline không đo:

- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E7: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E8: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E9: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E12: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 4: mọi eval và lệnh suite xanh, verdict PASS. Lịch sử round 1-3 không có trong dữ liệu truyền cho vòng này.

### Re-pin lần 1 — 2026-12-20, do lấy main b09b79fc (có hàng DT-5a, #381), đổi mốc so
run_id: repin-20261220T083012Z-78211
sha: 8d23ce8a6fd170bf39dbe169de7bb2d17d505728 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E10 · diff chạm vật đo ngoài làn máy: E10 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh), E9 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh), E12 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh), E11 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh)
