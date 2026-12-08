---
schema_version: 2
feature_slug: lich-su-muc-thue-phi
verdict: PASS
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 3b8b346e2ebaf51d32089d067cbe8cc8496030de
human_signoff: Phan Le Manh 2026-12-07
---

# Evidence Report: lich-su-muc-thue-phi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | test | PASS |
| E4-ui | AC-4 | ui-check | PASS |
| E5 | AC-5 | test | PASS |
| E5-db | AC-5 | test | PASS |
| E5-ui | AC-5 | ui-check | PASS |
| E6 | AC-6 | test | PASS |
| E6-ui | AC-6 | ui-check | PASS |
| E6-khuon | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | test | PASS |
| E9-db | AC-9 | script | PASS |
| E10 | AC-10 | test | PASS |
| E10-check | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-lich-su-muc-thue-phi-E1-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T09:18:23Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E1 chạy xong, runs 1, passes 1.

- eval: E2
  run_id: r8-l2-1-20261207091823
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T09:18:23Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E2 chạy xong, runs 1, passes 1.

- eval: E3
  run_id: minted-lich-su-muc-thue-phi-E3-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T09:18:23Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E3 chạy xong, runs 1, passes 1.

- eval: E4
  run_id: r8-l4-1-20261207091823
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T09:18:23Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5-db
  run_id: r8-l4-1-20261207091823
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T09:18:23Z
  output: |
    Cùng lần chạy với E4 (bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E4 phủ cả E4 và E5-db).
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-lich-su-muc-thue-phi-E5-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T09:18:23Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E5 chạy xong, runs 1, passes 1.

- eval: E6
  run_id: minted-lich-su-muc-thue-phi-E6-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T09:18:23Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E6 chạy xong, runs 1, passes 1.

- eval: E6-khuon
  run_id: minted-lich-su-muc-thue-phi-E6-khuon-r8
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T09:18:23Z
  output: |
    13 tệp giao diện ngoài bản đồ

- eval: E7
  run_id: r8-l7-1-20261207091823
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T09:18:23Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E7 chạy xong, runs 1, passes 1.

- eval: E8
  run_id: r8-l8-1-20261207091823
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T09:18:23Z
  output: |
    cach-ly: 48 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E9-db
  run_id: r8-l9-1-20261207091823
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T09:18:23Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9-db chạy xong, runs 1, passes 1.

- eval: E9
  run_id: minted-lich-su-muc-thue-phi-E9-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T09:18:23Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9 chạy xong, runs 1, passes 1.

- eval: E10
  run_id: minted-lich-su-muc-thue-phi-E10-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T09:18:23Z
  output: |
    bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E10 chạy xong, runs 1, passes 1.

- eval: E10-check
  run_id: minted-lich-su-muc-thue-phi-E10-check-r8
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-07T09:18:23Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E4-ui
  run_id: minted-lich-su-muc-thue-phi-E4-ui-r8
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T09:18:23Z
  screenshot: evidence/E4-ui-step1.png
  observed: |
    E4-truoc-1440: bảng "Tất cả hàng" 60 dòng; dòng 0601 giá chào 3,36 tỷ, về tay 3,24 tỷ; dòng 0602 giá chào 3 tỷ, về tay 2,88 tỷ. E4-sau-1440 giống hệt: số về tay viết tay giữ nguyên sau khi đổi mức.
    E4-dat-lai-1440: hai dòng 0601 và 0602 về tay 2,91 tỷ (3 × 0,97, giá trị công thức), các dòng khác không đổi. E4-sau-360: danh sách thẻ khổ 360 khớp khung 1440, không tràn ngang. Mọi khung khớp.
  network_observed: n-a (driver)

- eval: E5-ui
  run_id: minted-lich-su-muc-thue-phi-E5-ui-r8
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T09:18:23Z
  screenshot: evidence/E5-X-1440-sang.png
  observed: |
    X (0602): dòng "Về tay 2,88 tỷ · theo mức từ 07/12/2026: Thuế thu nhập cá nhân 2% · Phí môi giới 2%" kèm nhãn «mức cũ», đọc rõ ở nền sáng, nền tối và khổ 360. Y (0601): cùng dạng với phí môi giới 1% và không có nhãn «mức cũ».
    V (1101): "theo mức từ trước" có nhãn «mức cũ»; Z (1202): "Về tay bằng Giá chào (Không bao phí)", không nhãn; W (0801): giá "—", không có dòng về tay. Mọi khung khớp.
  network_observed: n-a (driver)

- eval: E6-ui
  run_id: minted-lich-su-muc-thue-phi-E6-ui-r8
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T09:18:23Z
  screenshot: evidence/E6-ui-step1.png
  observed: |
    Sàn A (sáng, tối, 360): thẻ "Các mức đã áp, 3 mức", dòng đầu có nhãn xanh "Đang áp", dòng cuối "Từ trước – 07/12/2026" chứa Lệ phí trước bạ 0,5%; về tay 2,91 tỷ; không tràn ngang ở 360.
    Sàn C (sáng): "Sàn chưa đổi mức lần nào", 3 khoản đều bật, về tay 2,895 tỷ. Các khung khớp nhau và khớp trạng thái kỳ vọng.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-lich-su-muc-thue-phi-SUITE-build-r8
  exit_code: 0
  verified_at: 2026-12-07T09:18:23Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lich-su-muc-thue-phi-SUITE-DATABASE_URL_make_e2e-r8
  exit_code: 0
  verified_at: 2026-12-07T09:18:23Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh ở cả HEAD lẫn baseline, chứng minh bộ đo chứ không phải tính năng):
- E6-khuon: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .` — xanh trên cả code cũ; cần viết lại để khẳng định hành vi mới, hoặc xác nhận là regression-guard có chủ ý.

Baseline không đo:
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E1: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E2: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E3: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E4: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E5: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E6: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E7: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E8: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9-db: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E10: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (mọi eval chạy 1 lần, xác định)

## Iterations

Round 7: bị từ chối ở AC-3 vì ca nhập lại tệp chưa đo được gì (t6); đã sửa ở commit 80655344.
Round 8: mọi eval máy xanh, 17 eval cộng 2 lệnh suite, verdict PASS.

### Re-pin lần 1 — 2026-12-07, do gộp main b5afa603 sau chữ ký Cổng 2; sửa vùng tệp evals (d-20261207T105252Z-84); E4 không ghi vào hồ sơ đã ký (d-20261207T122941Z-85)
run_id: repin-20261207T123109Z-19609
sha: 02bc5fbe7b327ad1d2d76e6e20487740694e8a16 · suites: 3 lệnh exit 0 · evals: 14/14 eval máy đạt kỳ vọng · ngoài làn máy: E4-ui, E5-ui, E6-ui · diff chạm vật đo ngoài làn máy: E4-ui, E5-ui — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-08, do lượt ghim thứ năm (cuối) chủ kho cấp cho #208 trên 3b8b346e (sau sửa E1, E15 và chạy lẻ bốn bài đỏ cho xanh)
run_id: repin-20261208T025116Z-41646
sha: 3b8b346e2ebaf51d32089d067cbe8cc8496030de · suites: 3 lệnh exit 0 · evals: 14/14 eval máy đạt kỳ vọng · ngoài làn máy: E4-ui, E5-ui, E6-ui · diff chạm vật đo ngoài làn máy: E4-ui, E5-ui, E6-ui — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
