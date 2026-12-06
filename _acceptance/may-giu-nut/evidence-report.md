---
schema_version: 2
feature_slug: may-giu-nut
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2771acfdfca061a6c79d6f43f25ac11f9e462d92
human_signoff: Manh Phan 2026-12-04
---

# Evidence Report: may-giu-nut

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 2) |
| E2 | AC-3 | test | PASS (mang từ vòng 2) |
| E10 | AC-4 | test | PASS (mang từ vòng 2) |
| E11 | AC-5 | test | PASS (mang từ vòng 2) |
| E12 | AC-6 | test | PASS (mang từ vòng 2) |
| E13 | AC-7 | test | PASS (mang từ vòng 2) |
| E3 | AC-2 | script | PASS |
| E5 | AC-8 | test | PASS |
| E6 | AC-9 | test | PASS (mang từ vòng 1) |
| E7 | AC-10 | test | PASS (mang từ vòng 2) |
| E9 | AC-1 | judgment | UNCERTAIN |
| E14 | AC-9 | script | PASS (mang từ vòng 1) |

không chạy theo hồ sơ: E4

## Evidence

- eval: E3
  run_id: minted-may-giu-nut-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T13:58:27Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-may-giu-nut-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T13:58:27Z
  output: |
    Duration  1.67s (tests 54%, import 23%, transform 22%, worker 1%)

- eval: E1
  run_id: minted-may-giu-nut-E1-r2
  exit_code: 0
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T13:20:04Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-may-giu-nut-E2-r2
  exit_code: 0
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T13:20:04Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-may-giu-nut-E10-r2
  exit_code: 0
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T13:20:04Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-may-giu-nut-E11-r2
  exit_code: 0
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T13:20:04Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-may-giu-nut-E12-r2
  exit_code: 0
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T13:20:04Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-may-giu-nut-E13-r2
  exit_code: 0
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T13:20:04Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-may-giu-nut-E6-r1
  exit_code: 0
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-may-giu-nut-E7-r2
  exit_code: 0
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T13:20:04Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E14
  run_id: minted-may-giu-nut-E14-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T12:31:05Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

### Judge (E9)

Panel giu nguyen tu round 2 — inputs khong doi, khong cham lai; rationale xem round do.

- domain-correctness: PASS (r2)
- operational-feasibility: PASS (r2)
- spec-alignment: UNCERTAIN (r2)

- eval: E9
  judged_by: judge panel (carried from round 2)
  verdict: UNCERTAIN
  rationale: panel giu nguyen tu round 2; de xuat PASS, nhung spec-alignment chua xac dinh duoc.
  required_evidence:
    - Một dòng sổ hoặc lời chủ kho chốt «Việc trên một mục của hồ sơ (báo sai thuộc tính)» là nút viền hay không viền, hoặc commit gỡ câu «Nút phụ không viền» khỏi design/behaviors.md (bảng «Bộ nút theo quyền»). Có câu này thì kieu: ["vien"] của dau-muc được xác nhận hoặc bác dứt điểm.
    - Xác nhận của chủ sổ thiết kế (dòng sổ quyết định) rằng việc bỏ trống `kieu` ở dau-man, dau-ho-so, day-ho-so, thanh-cong-cu-vung là chủ ý. Hoặc bản đồ nut-cho-ban-do.ts điền `kieu` theo behaviors.md: đầu màn là nút chính, đầu hồ sơ chỉ hình, đáy hồ sơ là nút chính, thanh công cụ vùng là nút phụ. Spec 2026-12-04-may-giu-nut-design.md dòng 29-33 hứa bản đồ có hạng nút cho mỗi chỗ.
    - Câu trong design/behaviors.md hoặc một mẫu trong design/patterns/*.md nói thẳng luật 44 px cho hàng công cụ điện thoại (phone-toolbar). Hiện chỉ có spec VP12 dòng 13-14 nói, mà spec không phải sổ luật. Chỗ hang-cong-cu-dien-thoai đang dựa vào spec ấy.
    - Câu trong sổ thiết kế khai cot-thu-hai và thanh-ben là chỗ đặt nút. Câu trích «the top bar and the second column» trong design/screens/_shared.yaml chỉ khai App Shell có hai phần, chưa phải luật chỗ đặt nút.
  human_override: Manh Phan 2026-12-04 — E9: đạt

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-may-giu-nut-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-04T13:58:27Z

- cmd: npm run build
  run_id: minted-may-giu-nut-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-04T13:58:27Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-may-giu-nut-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-04T13:58:27Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
- bash _acceptance/may-giu-nut/rang/chay.sh E3: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E5: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — moi eval multi-run deu uniform

## Iterations

Round 1: E6, E14 chay va dat; cac eval con lai tiep tuc o round sau.
Round 2: REJECT — cac eval E1, E2, E10, E11, E12, E13, E7 da chay; ket qua tong bi tu choi o round nay.
Round 3: E3, E5 chay lai dat; cac eval con lai carry-forward; E9 con UNCERTAIN cho nguoi quyet o Cong 2 (PENDING-JUDGMENT).

### Re-pin lần 1 — 2026-12-04, do sửa CI e2e-db của PR #180 sau chữ ký: ca phá axe gỡ cả title; tên bước nhập tệp một dòng
run_id: repin-20261204T161457Z-21742
sha: a1b60f8be7ab1f7ad0e3ce85997893f666496eee · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · không chạy theo hồ sơ: E4 · ngoài làn máy: E9 (E9 không khai paths) · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-04, do gộp nhánh chính (PR #179, hàng 11a sửa màn nhập tệp) vào nhánh của PR #180 sau chữ ký
run_id: repin-20261204T171505Z-43937
sha: 2771acfdfca061a6c79d6f43f25ac11f9e462d92 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · không chạy theo hồ sơ: E4 · ngoài làn máy: E9 (E9 không khai paths) · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
