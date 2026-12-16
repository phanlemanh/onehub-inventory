---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ff445a3dcf4421c3ed4354497ba2231fd82ab4de
human_signoff:
---

# Evidence Report: nap-tep-ai-de-xuat

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-7 | script | PASS |
| E5 | AC-8 | test | PASS |
| E7 | AC-3 | ui-check | PASS |
| E8 | AC-8 | judgment | chờ người chốt (panel đề xuất PASS) |
| E9 | AC-3 | script | PASS |
| E10 | AC-1 | script | PASS |
| E11 | AC-4 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-3 | script | PASS |
| E14 | AC-10 | test | PASS |

không chạy theo hồ sơ: E6

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T11:47:43Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1
    1 lần chạy, 1 lần qua, bộ bài của E1 xanh.

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T11:47:43Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2
    1 lần chạy, 1 lần qua, bộ bài của E2 xanh.

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T11:47:43Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3
    1 lần chạy, 1 lần qua, bộ bài của E3 xanh.

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T11:47:43Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E4
    1 lần chạy, 1 lần qua; cùng lần chạy với E10, E11, E12.

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T11:47:43Z
  output: |
    Cùng lệnh với E4 (chạy một lần), nhìn từ AC-1: khối b và khối h xanh.

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T11:47:43Z
  output: |
    Cùng lệnh với E4 (chạy một lần), nhìn từ AC-4: khối f xanh.

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T11:47:43Z
  output: |
    Cùng lệnh với E4 (chạy một lần), nhìn từ AC-5: khối c và khối d xanh.

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T11:47:43Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5
    1 lần chạy, 1 lần qua, bộ bài của E5 xanh.

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r11
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T11:47:43Z
  output: |
    design-floor-khuon --kiem --root .
    3 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: r11-l7-1-20261216114743
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T11:47:43Z
  output: |
    DATABASE_URL= make e2e
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E14
  run_id: minted-nap-tep-ai-de-xuat-E14-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T11:47:43Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E14
    1 lần chạy, 1 lần qua, bộ bài của E14 xanh.

- eval: E7
  run_id: minted-nap-tep-ai-de-xuat-E7-r11
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-16T11:47:43Z
  screenshot: evidence/E7-may-doan-1440-light.png
  observed: |
    Bước Ghép cột, may-doan.csv, 1440 sáng: pill «Còn 2 câu»; dòng hoà Giá chào/Diện tích có «Cần người», câu hỏi, huy hiệu viền trung tính «Máy đoán» kèm một câu lý do, nút «Là Diện tích» (máy đoán) đứng đầu rồi «Là Giá chào»; dòng Pháp lý và các trường riêng (Hg, Phí QL) có «Máy đoán» với «Đúng» và «Không phải», Ghi chú không có.
    Sau khi bấm máy đoán ở dòng hoà và «Đúng» ở Phí QL: «Còn 1 câu», Diện tích thành «Cột 2» (Máy sửa), Phí QL mất dấu và hiện «lưu tên «Phí quản lý»»; ở 1024 tối cùng kết quả, chữ đọc được, không tràn. Khung với khách giả lỗi: bước y như ba tầng, không huy hiệu, không dải báo lỗi.
    So với ảnh duyệt dung-canh: bố cục, hàng hổ phách, pill và nút khớp; lệch duy nhất là huy hiệu viền trung tính thay vì màu magenta, theo quyết định d-20261214T215042Z-45.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r11
  exit_code: 0
  verified_at: 2026-12-16T11:47:43Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r11
  exit_code: 0
  verified_at: 2026-12-16T11:47:43Z

### Judgment

- eval: E8
  judged_by: panel domain-correctness, operational-feasibility, spec-alignment (giữ nguyên từ round 10, không chấm lại)
  verdict: PASS
  rationale: Panel giữ nguyên từ round 10 — inputs không đổi, không chấm lại; rationale xem round 10. Đây là đề xuất của panel, người quyết ở Cổng 2.
  required_evidence:
    - (judge không nêu bằng-chứng-thiếu)
  human_override:  # chi nguoi ghi

### Panel E8

proposal: PASS
panel giu nguyen tu round 10 — inputs khong doi, khong cham lai; rationale xem round do
- domain-correctness: PASS (r10)
- operational-feasibility: PASS (r10)
- spec-alignment: PASS (r10)

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh harness chứ không phải feature):
- E9: xanh cả hai phía (baseline green); coi là regression-guard có chủ ý của bước chấm khuôn, hình bước ghép cột do E7 đo.

Baseline không đo:
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E14: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 10: mọi eval máy xanh; E8 (judgment) có panel đề xuất PASS và chờ người chốt ở Cổng 2; E6 không chạy theo hồ sơ. Verdict PENDING-JUDGMENT vì còn mục judgment chờ người.
Round 11: mọi eval máy và hai lệnh suite xanh; E8 giữ nguyên panel round 10 và chờ người chốt ở Cổng 2; E6 không chạy theo hồ sơ. Verdict PENDING-JUDGMENT vì còn mục judgment chờ người.
