---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9c7c259c297e41e0bdc019efe859303506f741d9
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
| E8 | AC-8 | judgment | PASS (panel đề xuất, chờ người chốt) |
| E9 | AC-3 | script | PASS |
| E10 | AC-1 | script | PASS |
| E11 | AC-4 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-3 | script | PASS |
| E14 | AC-10 | test | PASS |

không chạy theo hồ sơ: E6

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T08:09:54Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1: 1 lần chạy, 1 lần qua, không phương sai.

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T08:09:54Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2: 1 lần chạy, 1 lần qua, không phương sai.

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T08:09:54Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3: 1 lần chạy, 1 lần qua, không phương sai.

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T08:09:54Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E4 (cùng lệnh với E10, E11, E12): 1 lần chạy, 1 lần qua.

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T08:09:54Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5: 1 lần chạy, 1 lần qua, không phương sai.

- eval: E7
  run_id: 20261216080954
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-16T08:09:54Z
  screenshot: evidence/E7-may-doan-1440-light.png
  observed: |
    E7-may-doan-1440-light.png: bước «Ghép cột» ở 1440 sáng, «Còn 2 câu»; dòng Giá chào (hoà theo giá trị, «Cần người») có dấu «Máy đoán», một dòng lý do, nút «Là Diện tích» đứng đầu rồi «Là Giá chào»; dòng Pháp lý giữ «Đúng» và «Không phải»; khối trường riêng có Hg và Phí QL với dấu «Máy đoán» cùng hai nút, Ghi chú không dấu. Chữ đọc được, không tràn.
    E7-may-doan-1024-dark.png cùng nội dung ở chủ đề tối, nút và dấu đọc rõ. E7-dung-*: sau khi bấm nút máy đoán ở cột hoà và «Đúng» ở trường riêng, «Còn 1 câu», dòng Phí QL hết dấu và hết nút; chỉ có vệt tiêu đề dính của ảnh cả trang, không phải lỗi giao diện.
    E7-cua-loi-*: khi cửa đề xuất trả lỗi, bước vẽ như ba tầng, không dấu «Máy đoán», không dải báo, không alert, «Còn 2 câu». Mọi ảnh khớp Expected, không thấy mâu thuẫn.
  network_observed: n-a (driver)

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r10
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T08:09:54Z
  output: |
    3 tệp giao diện ngoài bản đồ; không dòng «lệch:» nào cho nhóm luong-nhieu-buoc.

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T08:09:54Z
  output: |
    Cùng lần chạy với E4 (khối b và h của bài db).

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T08:09:54Z
  output: |
    Cùng lần chạy với E4 (khối f của bài db).

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T08:09:54Z
  output: |
    Cùng lần chạy với E4 (khối c và d của bài db).

- eval: E13
  run_id: r10-l7-1-20261216080954
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T08:09:54Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E14
  run_id: minted-nap-tep-ai-de-xuat-E14-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T08:09:54Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E14: 1 lần chạy, 1 lần qua, không phương sai.

### Judgment

- eval: E8
  judged_by: panel ba góc nhìn (fresh context)
  verdict: PASS
  rationale: Cả ba góc nhìn đề xuất PASS. Hai câu cũ của 0055 («Không có lời gọi AI trên đường nhập», «hàng 11 không gọi AI») đều có chú «Đã được thay (hàng NT-E)» trỏ tới 0082; 0082 gọi tên luật «không AI» của hồ sơ nhap-excel là đã thay; mô tả imports trong modules.yaml nói việc AI làm và dẫn 0082; trang mẫu nhập trỏ về NT-E và 0082. Lưu ý: góc spec-alignment tự nói đã lược dòng 31 của contract.md khi đọc và không xem nó.
  votes:
    - domain-correctness: PASS — năm tệp nói cùng một luật mới (AI chỉ qua suggest.ts, chỉ đề xuất cho người bấm, chỉ gửi tên cột và ví dụ đã che); hai câu cũ còn lại đều có ghi chú «đã thay» trỏ 0082.
    - operational-feasibility: PASS — 0082, 0055, modules.yaml, import-template.md và hợp đồng cùng trỏ về NT-E và 0082; câu «lần nạp sau cùng dạng không gọi AI» chỉ mô tả hành vi, không phải luật cũ.
    - spec-alignment: PASS — hai chỗ 0055 còn nhắc «không gọi AI» đều có chú thích kèm liên kết 0082; dòng 31 của contract.md bị lược khi đọc và góc này không xem nó.
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r10
  exit_code: 0
  verified_at: 2026-12-16T08:09:54Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r10
  exit_code: 0
  verified_at: 2026-12-16T08:09:54Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline):
- E9 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh trên cả hai phía, nên chỉ chứng minh bộ chấm khuôn chứ không phân biệt tính năng; giữ như regression-guard có chủ ý, hình của bước ghép cột do E7 đo.

Baseline khong do:
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E14: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi

Lệnh fail không gắn eval: không có.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 10: mọi eval máy xanh; E8 (judgment) có panel đề xuất PASS và chờ người chốt ở Cổng 2; E6 không chạy theo hồ sơ. Verdict PENDING-JUDGMENT vì còn mục judgment chờ người. Lịch sử các vòng trước nằm trong run-log.
