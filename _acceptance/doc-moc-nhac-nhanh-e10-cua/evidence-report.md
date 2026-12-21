---
schema_version: 2
feature_slug: doc-moc-nhac-nhanh-e10-cua
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 0c729d9dc54877e28979390d03e8e0f40a467ac2
human_signoff:
---

# Evidence Report: doc-moc-nhac-nhanh-e10-cua

Round 1. Tám eval của hợp đồng (E1 đến E8) đều xanh. Verdict tổng là REJECT vì một lệnh suite hồi quy không gắn eval nào đã đỏ: `DATABASE_URL= make e2e` (xem khối suite bên dưới, một ca đỏ ở sua-tren-o phim-giu-nguyen, màn 1440). `failed_evals` để trống vì lệnh này không gắn eval nào.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-5 | test | PASS |
| E4 | AC-6 | script | PASS |
| E5 | AC-6 | test | PASS |
| E6 | AC-3 | test | PASS |
| E7 | AC-4 | test | PASS |
| E8 | AC-7 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T15:28:10Z
  output: |
    lệnh: DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh moi-luat
    (chạy 1 lần, đạt 1/1; dùng chung với E2, E6, E7)

- eval: E2
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T15:28:10Z
  output: |
    lệnh: cùng lệnh moi-luat như E1 (nhóm quet-luat)

- eval: E6
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T15:28:10Z
  output: |
    lệnh: cùng lệnh moi-luat như E1 (nhóm doi-luat)

- eval: E7
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T15:28:10Z
  output: |
    lệnh: cùng lệnh moi-luat như E1 (nhóm mot-lan)

- eval: E3
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T15:28:10Z
  output: |
    lệnh: DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh e10
    (chạy 1 lần, đạt 1/1; phần đuôi kết quả máy không chứa dòng trung vị)

- eval: E4
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T15:28:10Z
  output: |
    cach-ly: 78 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E5
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T15:28:10Z
  output: |
    lệnh: DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh bang-quyen
    (chạy 1 lần, đạt 1/1)

- eval: E8
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh
  verified_at: 2026-12-21T15:28:10Z
  output: |
    lệnh: DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh doc-trang-thai
    (chạy 1 lần, đạt 1/1)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-21T15:28:10Z

- cmd: npm run build
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-21T15:28:10Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-doc-moc-nhac-nhanh-e10-cua-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-21T15:28:10Z
  note: lệnh suite này không gắn eval nào và ĐỎ. Chạy 1 lần, đạt 0/1. Một ca đỏ, 2468 ca đạt, 2799 ca bỏ qua (29,8 phút). Ca đỏ là tests/e2e/sua-tren-o.spec.ts:278 "sua-tren-o phim-giu-nguyen" ở màn 1440; dòng 291 chờ locator [data-slot="record-panel"] hiện ra sau khi bấm phím cách, hết 5000 ms vẫn không thấy phần tử. Hai cổng gac-hydration (0 cảnh báo) và gac-bien-dich (0 dòng biên dịch, 0 dòng tải lại) sạch. Chạy trên Mini M6 phụ. Vết lỗi nằm ở node_modules/.cache/onehub-ket-qua/luot-e2e-97499/sua-tren-o-sua-tren-o-phim-giu-nguyen-1440/ (trace.zip, error-context.md).

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều red trên baseline (có phân biệt)

Baseline không đo:
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh moi-luat: bo qua baseline: tep _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3aab92c6ab6915a74ba0aeab18465cb94c3d0387 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh e10: bo qua baseline: tep _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3aab92c6ab6915a74ba0aeab18465cb94c3d0387 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3aab92c6ab6915a74ba0aeab18465cb94c3d0387 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh bang-quyen: bo qua baseline: tep _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3aab92c6ab6915a74ba0aeab18465cb94c3d0387 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh doc-trang-thai: bo qua baseline: tep _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3aab92c6ab6915a74ba0aeab18465cb94c3d0387 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (mọi eval chạy 1 lần, xác định)

## Iterations

Round 1: không eval nào của hợp đồng đỏ; lệnh suite `DATABASE_URL= make e2e` đỏ ở một ca sua-tren-o phim-giu-nguyen (màn 1440, ô ghi nhận phím cách không mở bảng record-panel). Trả về cho bước triển khai để điều tra, đồng thời xem ca này có phải đỏ sẵn trên main hay là tải nặng hay do thay đổi này.
