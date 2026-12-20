---
schema_version: 2
feature_slug: sua-tin-rao-cat-gia-1024
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: cc13e641d4615c3976d26b0beaa694ceb8297a4b
human_signoff:
---

# Evidence Report: sua-tin-rao-cat-gia-1024

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-2 | ui-check | PASS (mang từ vòng 1) |
| E7 | AC-5 | script | PASS (mang từ vòng 1) |
| E8 | AC-5 | script | PASS |
| E9 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-sua-tin-rao-cat-gia-1024-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh
  verified_at: 2026-12-16T01:02:13Z
  output: |
    4 passed (1.1m)

- eval: E2
  run_id: minted-sua-tin-rao-cat-gia-1024-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh
  verified_at: 2026-12-16T01:02:13Z
  output: |
    4 passed (1.1m), cung lenh voi E1, chay mot lan

- eval: E3
  run_id: minted-sua-tin-rao-cat-gia-1024-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh
  verified_at: 2026-12-16T01:02:13Z
  output: |
    2 passed (17.0s)

- eval: E4
  run_id: minted-sua-tin-rao-cat-gia-1024-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh
  verified_at: 2026-12-16T01:02:13Z
  output: |
    2 passed (58.9s)

- eval: E5
  run_id: minted-sua-tin-rao-cat-gia-1024-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh
  verified_at: 2026-12-16T01:02:13Z
  output: |
    Duration  1.08s (import 49%, environment 23%, transform 16%, tests 11%)

- eval: E6
  run_id: minted-sua-tin-rao-cat-gia-1024-E6-r1
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-12-15T23:07:44Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval
  screenshot: evidence/E6-step1-sau-floating-768-light.png
  observed: |
    Da mo bang Read tung anh. Anh hep (768 ngan noi, cot ghim 1440, phone 360): moi lan hai dong deu nhau, dong 1 «Lan n» + the trang thai, dong 2 gia·ngay doc tron («5,71 ty · 01/10/26», «5,51 ty · 14/06/26», «5,11 ty · 02/03/25»), khong «…», khong de chu, «Lan n» va gia thang le trai.
    Anh rong (1024 sang/toi, phone 412 sang, 414 toi): moi lan mot dong, gia thang cot, ngay day du; nen toi chu sang doc ro. Anh chu rong: chi Lan 3 xuong dong, khong mat chu. Anh truoc (d6a708b56) con loi «5,7…» cat gia, anh sau da het; tat ca khop Expected.
  network_observed: n-a (driver)

- eval: E7
  run_id: minted-sua-tin-rao-cat-gia-1024-E7-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T23:07:44Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-sua-tin-rao-cat-gia-1024-E8-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-16T01:02:13Z
  output: |
    design-floor-s4 xong, khong in ma mau tho nao

- eval: E9
  run_id: minted-sua-tin-rao-cat-gia-1024-E9-r2
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T01:02:13Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-sua-tin-rao-cat-gia-1024-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-16T01:02:13Z

- cmd: npm run build
  run_id: minted-sua-tin-rao-cat-gia-1024-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-16T01:02:13Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline): E8 (design-floor-s4, lưới bắt buộc của kho cho vòng chạm giao diện, giữ có chủ ý như regression-guard).

Baseline khong do
- bash _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh E1: bo qua baseline: tep _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh E3: bo qua baseline: tep _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh E4: bo qua baseline: tep _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh E5: bo qua baseline: tep _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a5544c927c6dc18c39a7583e0cdbe8b0b07ce16b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: tat ca eval xanh; con muc trong hop dong ve nhat ky e2e tron bo duoc dan lam bang chung (E9) trong khi nhat ky do khong xanh. Tra ve cho trien khai.
Round 2: E1-E5, E8, E9 chay lai tren 73ff93d77, xanh; E9 chay lai trong bo e2e cua kho va xanh; make check va npm run build xanh. E6, E7 mang tu round 1 (delta khong cham paths cua eval).

### Re-pin lần 1 — 2026-12-18, do DT-7 đổi chỗ đếm mức đủ và mốc so E5 của 1024 (chủ kho «Cho dời»), sau khi gộp main 9e3f87bca
run_id: repin-20261218T184326Z-49415
sha: cdeb10cffdaf58fa8ab22c022117a517479aa253 · suites: 3 lệnh exit 0 · evals: 8/8 eval máy đạt kỳ vọng · ngoài làn máy: E6 · diff chạm vật đo ngoài làn máy: E6 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E9 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh)

### Re-pin lần 2 — 2026-12-20, do gộp origin/main eb6aa942e trước PR DT-7 (làn mới sau E12 dời dòng)
run_id: repin-20261220T040638Z-94306
sha: bbcfcbc62d796aaaa4d6f261615bbda30fb66b23 · suites: 3 lệnh exit 0 · evals: 8/8 eval máy đạt kỳ vọng · ngoài làn máy: E6 · diff chạm vật đo ngoài làn máy: E6 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh), E9 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh)

### Re-pin lần 3 — 2026-12-20, do ghim lại bằng làn eval
run_id: repin-20261220T120013Z-22762
sha: cc13e641d4615c3976d26b0beaa694ceb8297a4b · suites: 3 lệnh exit 0 · evals: 8/8 eval máy đạt kỳ vọng · ngoài làn máy: E6 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ bbcfcbc (paths không giao phần đổi, không chạy lại): E1←repin-20261220T040638Z-94306, E2←repin-20261220T040638Z-94306, E3←repin-20261220T040638Z-94306, E4←repin-20261220T040638Z-94306 · chạy lại theo phần đổi: E5 (vùng bị chạm: src/modules/listings/ui/geo-tree.test.ts), E7 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E8 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E9 (lệnh trùng một suite chung — suite luôn chạy)
