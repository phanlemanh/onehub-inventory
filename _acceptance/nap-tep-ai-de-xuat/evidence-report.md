---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2fdf8200f78ad0e58a9cead51c7672e66a6890dd
human_signoff:
---

# Evidence Report: nap-tep-ai-de-xuat

Round 3. Mọi lệnh máy xanh, nhưng bước rà soát tìm ra một lỗi nằm trong hợp đồng (AC-2): số điện thoại bị ngăn bởi bốn dấu trở lên giữa các nhóm số vẫn lọt ra ngoài chưa che. Chi tiết ở review-findings.md, mục «Trong hợp đồng». Vì thế phán quyết là REJECT; danh sách eval hỏng để trống vì không eval nào đo ca này.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-7 | script | PASS (mang từ vòng 1) |
| E5 | AC-8 | test | PASS |
| E7 | AC-3 | ui-check | PASS |
| E8 | AC-8 | judgment | PASS |
| E9 | AC-3 | script | PASS |
| E10 | AC-1 | script | PASS (mang từ vòng 1) |
| E11 | AC-4 | script | PASS (mang từ vòng 1) |
| E12 | AC-5 | script | PASS (mang từ vòng 1) |
| E13 | AC-3 | script | PASS |

không chạy theo hồ sơ: E6

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh khung chạy chứ không chứng minh tính năng; nên viết lại để assert hành vi mới hoặc xác nhận là hàng rào hồi quy có chủ ý):

- E9 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh trên cả hai phía, là hàng rào hồi quy về khuôn thiết kế.

Baseline khong do:

- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T02:33:59Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1
    runs: 1, passes: 1

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T02:33:59Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2
    runs: 1, passes: 1

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T02:33:59Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3
    runs: 1, passes: 1

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T02:33:59Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5
    runs: 1, passes: 1

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T02:33:59Z
  output: |
    node design-floor-khuon.mjs --kiem --root .
    3 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-nap-tep-ai-de-xuat-E13-r3
  exit_code: 0
  baseline: red
  verifier: không có nguồn
  verified_at: 2026-12-15T02:33:59Z
  output: |
    DATABASE_URL= make e2e
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E7
  run_id: minted-nap-tep-ai-de-xuat-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-15T02:33:59Z
  screenshot: evidence/E7-step1.png
  observed: |
    step1 (may-doan 1440 light): the step is "Ghép cột" with "Còn 2 câu". The "Giá chào" tie row keeps its question and has a neutral outlined "Máy đoán" mark. The reason reads "Diện tích — Số từ 38 đến 52 có phần lẻ, giống diện tích m²". Its buttons are "Là Diện tích" first, then "Là Giá chào". The "Pháp lý" row (header-hint question) has the mark, a reason, and "Đúng" / "Không phải". In the custom-field block, "Hg" and "Phí QL" each have a mark and "Đúng" / "Không phải". The "Phí QL" line reads «Phí quản lý» · Số. Text is readable and the page does not scroll sideways.
    step2 (1024 dark): same layout in dark. Tie row "Máy đoán" with "Là Diện tích" / "Là Giá chào", "Pháp lý" with "Đúng" / "Không phải", the custom rows with the mark and field name. The "Còn 2 câu" badge is orange on a dark ground. Text is readable and there is no horizontal overflow.
    step3 (dung 1440 light): "Còn 1 câu". "Diện tích" is now mapped to "Cột 2" ("Máy sửa", source "người chốt"), and "Giá chào" is "Tệp không có". The "Pháp lý" row still carries its mark. The "Hg" custom row still has "Đúng" / "Không phải". The "Phí QL" row's mark is gone and it now shows "Số · lưu tên «Phí quản lý»" after Đúng. The count dropped from 2 to 1. The sticky header is drawn mid-page, which is an artifact of the fullPage capture.
    step4 (1024 dark): same as step3 in dark, "Còn 1 câu" and the "Phí QL" line reads "lưu tên «Phí quản lý»". The sticky header is also displaced and the top is blank, again a fullPage capture artifact. Content is readable.
    step5 (cua-loi 1440 light): with the suggest door failing at 500 there is no "Máy đoán" mark and no alert banner. The step is the three-tier one: "Còn 2 câu", "Giá chào" with "Đúng" / "Là Diện tích", "Pháp lý" with "Đúng" / "Không phải".
    step6 (cua-loi 1024 light): same as step5 at 1024, with no mark and no banner.
    Compared with the approved dung-canh picture: the mark is a neutral outlined badge instead of the pastel badge (decision 45, as the task says). The tie row where the guess names a second field puts the guessed-field button first. The "Pháp lý" row keeps "Đúng" / "Không phải". Everything matches Expected.
  network_observed: n-a (driver)

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-15T02:33:59Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-15T02:33:59Z

### Judgment

Hội đồng đề xuất PASS cho E8; ô human_override để trống cho người quyết ở Cổng 2.

- eval: E8
  judged_by: judge panel (fresh context), đề xuất PASS
  verdict: PASS
  rationale: Cả ba góc nhìn thấy năm tệp nói cùng một luật mới, hai câu «không AI» cũ trong 0055 đã có chú thích đã được thay trỏ về 0082, modules.yaml và import-template.md khớp.
  votes:
    - domain-correctness: PASS — 0082 nêu một cửa suggest.ts, chỉ đề xuất, chỉ gửi tên cột và ví dụ đã che; luật «không AI» của hồ sơ nhap-excel được giữ làm sử liệu và nay được hàng NT-E thay; hai câu cũ của 0055 đều có chú thích «Đã được thay (hàng NT-E)» trỏ về 0082; modules.yaml và import-template.md trỏ NT-E/0082; contract lật luật cũ thành «gọi AI qua đúng một cửa».
    - operational-feasibility: PASS — cả năm tệp nói cùng một luật; mô tả và chú thích của imports trong modules.yaml đã sửa theo luật mới; câu «lần nạp sau cùng dạng không gọi AI» trong import-template.md chỉ nói về lần nạp lại có mẫu nhập, không phải luật cho cả đường nhập.
    - spec-alignment: PASS — năm tệp cùng nói một luật mới; hai chỗ nhắc «không dùng AI» còn lại là việc của hàng NT-C và việc lần nạp lại không gọi AI, không phải luật cũ còn hiệu lực.
  human_override:  # chi nguoi ghi

## Known limits

## Ngoài hợp đồng

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (mọi eval round này chạy một lần).

## Iterations

Round 1: bộ eval đầu tiên chạy trên bản cài đặt đầu; lỗi dạng dấu ngăn giữa các nhóm số trong luật che được ghi nhận.
Round 2: S4-r1 và S4-r2 sửa lớp dấu ngăn giữa hai nhóm số trong redact.ts; các eval E1, E2, E3, E5, E9, E7 chạy lại.
Round 3: mọi lệnh máy xanh, nhưng rà soát thấy khe giữa các nhóm số bị cắt ở ba dấu nên số điện thoại ngăn bởi bốn dấu trở lên vẫn lọt chưa che (AC-2). REJECT; trả về cài đặt để bỏ giới hạn trên của khe và thêm ca ma trận lặp dấu.
