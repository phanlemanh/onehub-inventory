---
schema_version: 2
feature_slug: on-dinh-bai-chap-chon
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e38a30e29f67eccded818785386113321db11a07
human_signoff: Phan Le Manh 2026-12-21
---

# Evidence Report: on-dinh-bai-chap-chon

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E4 | AC-3 | script | PASS |
| E5 | AC-4 | test | PASS |
| E7 | AC-6 | script | PASS |

## Evidence

- eval: E4
  run_id: minted-on-dinh-bai-chap-chon-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/on-dinh-bai-chap-chon/rang/chay.sh
  verified_at: 2026-12-20T23:58:38Z
  output: |
    chay.sh: chiều đỏ 2 (bỏ một lần chờ) đỏ đúng: kiem-h1: đọc h1 không chờ một thẻ: .acceptance-runs/on-dinh-bai-chap-chon/app-shell.bo-cho.ts:555

- eval: E5
  run_id: r2-l2-1-20261220235838
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/on-dinh-bai-chap-chon/rang/chay.sh
  verified_at: 2026-12-20T23:58:38Z
  output: |
    bao-e5: dark: 10/10 lượt xanh ở 360, lâu nhất 4832 ms

- eval: E7
  run_id: minted-on-dinh-bai-chap-chon-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/on-dinh-bai-chap-chon/rang/chay.sh
  verified_at: 2026-12-20T23:58:38Z
  output: |
    chay.sh: chiều đỏ 5 (thêm một tệp spec mới) đỏ đúng: kiem-diff: ngoài phép: tests/e2e/moi.spec.ts: thêm «test("x", async () => {});»

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-on-dinh-bai-chap-chon-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-20T23:58:38Z

- cmd: npm run build
  run_id: minted-on-dinh-bai-chap-chon-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-20T23:58:38Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-on-dinh-bai-chap-chon-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-20T23:58:38Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều không có kết quả baseline để so (xem mục dưới), không eval nào được xác định là không-phân-biệt.

Baseline khong do
- bash _acceptance/on-dinh-bai-chap-chon/rang/chay.sh E4: bo qua baseline: tep _acceptance/on-dinh-bai-chap-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/on-dinh-bai-chap-chon/rang/chay.sh E5: bo qua baseline: tep _acceptance/on-dinh-bai-chap-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/on-dinh-bai-chap-chon/rang/chay.sh E7: bo qua baseline: tep _acceptance/on-dinh-bai-chap-chon/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: lịch sử nằm trong run-log.jsonl, không chép lại ở đây.
Round 2: E4, E5, E7 và ba lệnh suite (make check, npm run build, DATABASE_URL= make e2e) đều xanh trên bd1ee74012d8a8f6f44bb6c1959b00472e6c9b42; verdict PASS.

## Lượt chấm không tính vòng

Trước vòng này có một lượt dừng giữa chừng (wf_419d7a48-289, 20/12 23:22–23:55Z, đỉnh eb1e20295), nhả bằng `--ha-tang`
và không tính vòng (luật 44). Hai suite của lượt ấy đỏ vì bàn đo, không vì vật: `make check` đỏ ở typecheck do
`.next/types` cũ của nhánh khác còn trong cây may-phu của Mini M6 (trỏ tới route `claim` và `list-agent`, không có ở
cây này); `make e2e` đứt khi dãy K dừng lượt để nhả khe (2442 ca xanh, 0 ca đỏ tới lúc đứt). G đã đổi tên `.next` cũ
trước vòng này. Dòng sổ `d-20261220T235531Z-25`.

### Re-pin lần 1 — 2026-12-21, do gộp main edf082db9 (BH-6, NT-C3, #392)
run_id: repin-20261221T183827Z-60351
sha: a056bf62bebd163d17ef2a1999ea3c050e69ed5d · suites: 3 lệnh exit 0 · evals: 3/3 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E4 (vùng bị chạm: tests/e2e/bang-hang-keo-gian-cot.spec.ts), E5 (vùng bị chạm: src/app/(app)/inventory-sample-data.ts), E7 (vùng bị chạm: tests/e2e/bang-hang-keo-gian-cot.spec.ts)

### Re-pin lần 2 — 2026-12-21, do gộp main d1ddb5d94 (DT-5 #377) — chạy lại lặng trên Studio theo K-2112-45 (a)
run_id: repin-20261221T215617Z-65545
sha: 82b51bfcdc6e4aa3c17d0d2457abb1da0d8b6c91 · suites: 3 lệnh exit 0 · evals: 3/3 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ a056bf6 (paths không giao phần đổi, không chạy lại): E4←repin-20261221T183827Z-60351 · chạy lại theo phần đổi: E5 (vùng bị chạm: src/app/(app)/inventory-view.ts), E7 (vùng bị chạm: src/modules/company-config/ui/layer-screen.test.tsx)

### Re-pin lần 3 — 2026-12-22, do gộp main ed6dea59b (#395)
run_id: repin-20261221T232332Z-82821
sha: e38a30e29f67eccded818785386113321db11a07 · suites: 3 lệnh exit 0 · evals: 3/3 eval máy đạt kỳ vọng · chập chờn (đỏ lần đầu, đạt khi chạy lại): suite 3/3 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E4 (vùng bị chạm: tests/e2e/loc-dau-cot-an-dong.spec.ts), E5 (vùng bị chạm: src/modules/listings/ui/inventory-grid.tsx), E7 (vùng bị chạm: tests/e2e/loc-dau-cot-an-dong.spec.ts)
