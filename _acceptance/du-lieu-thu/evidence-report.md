---
schema_version: 2
feature_slug: du-lieu-thu
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 308227e4e3605ebc8d6b9ca655f6fbdabc94d0ef
human_signoff:
---

# Evidence Report: du-lieu-thu

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-6 | test | PASS |
| E8 | AC-7 | test | PASS |
| E9 | AC-8 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-10 | judgment | UNCERTAIN |
| E13 | AC-11 | script | PASS |
| E14 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-du-lieu-thu-E1-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  output: |
    kho: eight counts twice, address masked, no database

- eval: E2
  run_id: minted-du-lieu-thu-E2-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  output: |
    nap: read back from the database; every writing step of the guide, then a load that runs or refuses before writing

- eval: E3
  run_id: minted-du-lieu-thu-E3-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  output: |
    Duration  15.41s (tests 98%, transform 1%, import 1%)

- eval: E4
  run_id: minted-du-lieu-thu-E4-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  output: |
    ke-hoach: the plan holds together, and every link loaded is one the send door accepts

- eval: E5
  run_id: minted-du-lieu-thu-E5-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  output: |
    ca-nhan: the plan and every text the load left in the database keep to the placeholders

- eval: E6
  run_id: minted-du-lieu-thu-E6-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  output: |
    moi-vao: newly invited members read the guide's numbers, and the guide's numbers are the plan's

- eval: E7
  run_id: minted-du-lieu-thu-E7-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  output: |
    Duration  286ms (import 51%, transform 46%, tests 1%, worker 1%)

- eval: E8
  run_id: minted-du-lieu-thu-E8-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  output: |
    Duration  13.29s (tests 99%, import 1%, transform 1%)

- eval: E9
  run_id: minted-du-lieu-thu-E9-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  output: |
    cach-dung: all four refused before connecting, by script and make; so did tin-rao-doc-lai naming both; the control run connected

- eval: E10
  run_id: minted-du-lieu-thu-E10-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  output: |
    chi-ban-thu: another project refused before connecting

- eval: E11
  run_id: minted-du-lieu-thu-E11-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  output: |
    huong-dan: fifteen sections whole, 14b and 18a on their real screens, 18b waits for #316, sign-in as chosen

- eval: E13
  run_id: minted-du-lieu-thu-E13-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T08:25:11Z
  output: |
    ma-ngau-nhien: every link code random

- eval: E14
  run_id: minted-du-lieu-thu-E14-r6
  exit_code: 0
  baseline: red
  verifier: không có nguồn
  verified_at: 2026-12-15T08:25:11Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Judgment

Panel đề xuất cho E12: PASS. Mọi mục dưới đây để người quyết ở Cổng 2; ô human_override để trống.

- eval: E12
  judged_by: judge panel (3 lens, fresh context) — đề xuất PASS
  verdict: UNCERTAIN
  rationale: |
    - domain-correctness: UNCERTAIN — Nhãn vai, sáu trạng thái, sáu kết quả cuộc gọi đều khớp labels.yaml; các số 14 / 0 / 6 / 50 khớp design.md và AC-5; trang không có dữ liệu cá nhân thật. Nhưng labels.yaml không có các nhãn trang dùng cho nút và tab: «Gửi cho khách», «Chép tất cả», «So giá», «Giá đáy mới», «Mức giữa cùng loại», «Cùng loại trong toà», «Về tay căn này». Design.md còn gọi nút là «Chép cho khách», nên tên nút chưa chắc; trong các file được phép đọc không xác nhận được nhãn nào đúng.
    - operational-feasibility: PASS — Vai (Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn), sáu trạng thái hàng và sáu kết quả cuộc gọi trùng `pref` trong labels.yaml. Các số trong «Kỳ vọng» và bảng «Số đếm» khớp «Dữ liệu ra» của design.md và AC-5: 11, 90, 50, 60, 6, 14, 3, 3. Mục 9 ghi Trưởng nhóm thấy 14 link và Đầu khách mới mời thấy Đã gửi rỗng; mục 5 ghi sáu cuộc gọi; mục 15 ghi Đầu khách thấy 50 liên hệ nhưng 0 chủ nhà. Trang chỉ dùng `[Tên]`, `0900 000 0xx`, `@example.test`, `ten+…@…` và dạng che `c***@ten-mien`.
    - spec-alignment: PASS — Cả ba vế đạt. Bốn vai, sáu trạng thái hàng và sáu kết quả cuộc gọi khớp từng chữ với `pref:` của labels.yaml (dòng 262–343 và 667–708). Bảng số đếm (11/90/50/60/6/14/3/3) và các «Kỳ vọng» khớp design.md và AC-5. Trang chỉ có chỗ giữ chỗ, không có dữ liệu trông như của người thật.
  required_evidence:
    - Mục trong ontology/labels.yaml (hoặc nguồn nhãn khác mà AC-10 chấp nhận) có pref là «Gửi cho khách» và «Chép tất cả», hoặc trang du-lieu-thu.md mục 9 sửa theo nhãn thật (design.md nói «Chép cho khách»). Lấy bằng grep trong ontology/labels.yaml.
    - Mục nhãn trong labels.yaml cho tab «So giá», «Giá đáy mới», «Mức giữa cùng loại», «Cùng loại trong toà» và «Về tay căn này» (mục 7). Lấy bằng grep trong ontology/labels.yaml, hoặc chỉ ra file ngoài labels.yaml mà hợp đồng cho là nguồn nhãn của các chữ này và đưa file đó vào Input.
  human_override: Phan Le Manh 2026-12-15 — Đạt

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-du-lieu-thu-SUITE-make_check-r6
  exit_code: 0
  verified_at: 2026-12-15T08:25:11Z

- cmd: npm run build
  run_id: minted-du-lieu-thu-SUITE-build-r6
  exit_code: 0
  verified_at: 2026-12-15T08:25:11Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều red trên baseline (có phân biệt) hoặc là eval mới không đo được baseline (xem dưới). Không eval nào xanh ở cả hai phía.

Baseline khong do:
- bash _acceptance/du-lieu-thu/rang/chay.sh kho: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh nap: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ke-hoach: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ca-nhan: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh moi-vao: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh chu-kho: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh mau-cu: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh cach-dung: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh chi-ban-thu: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh huong-dan: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ma-ngau-nhien: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (không eval nào có runs lớn hơn 1).

## Iterations

Round 6: toàn bộ 13 eval máy và hai lệnh suite xanh; còn một mục judgment (E12) có một lens UNCERTAIN về nhãn nút và tab, chờ người quyết ở Cổng 2 nên verdict là PENDING-JUDGMENT.
Các vòng 1–5: chi tiết nằm trong run-log và các báo cáo vòng trước; chiều đỏ đã chạy của từng vòng được ghi trong cột kỳ vọng của từng eval.
