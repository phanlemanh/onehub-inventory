---
schema_version: 2
feature_slug: may-giu-nut
verdict: REJECT
failed_evals: ["E4","E8"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e1684b6761fcc83c351a7902c9b50a59805e7b10
human_signoff:
---

# Evidence Report: may-giu-nut

Round 1. Hai eval máy đỏ (E4, E8) và lệnh suite `make check` đỏ nên kết quả là REJECT. E9 chưa ai chốt.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-3 | test | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-2 | script | FAIL |
| E5 | AC-8 | test | PASS |
| E6 | AC-9 | test | PASS |
| E7 | AC-10 | test | PASS |
| E8 | AC-9 | ui-check | FAIL |
| E9 | AC-1 | judgment | UNCERTAIN |
| E10 | AC-4 | test | PASS |
| E11 | AC-5 | test | PASS |
| E12 | AC-6 | test | PASS |
| E13 | AC-7 | test | PASS |
| E14 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-may-giu-nut-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  output: |
     Duration  242ms (tests 48%, import 29%, transform 18%, worker 6%)

- eval: E2
  run_id: minted-may-giu-nut-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  output: |
     Duration  474ms (tests 79%, transform 16%, import 4%, worker 1%)

- eval: E3
  run_id: minted-may-giu-nut-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  output: |
    gac-hydration: 0 canh bao

- eval: E4
  run_id: minted-may-giu-nut-E4-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  output: |
    22 passed, 3 skipped (7.9m); 1 error was not a part of any test.
    Lỗi ở teardown (tests/e2e-db/canh-ho-so.ts:75): the signed-in suite wrote into _acceptance/ (3 files):
    _acceptance/may-giu-nut/evidence/E8-network.txt, E8-step1.png, E8-step2.png
    — write run artefacts under .accep...
    Các ca vai-360/414/1024/1440 của bài may-giu-nut.spec.ts đều qua; ca phá "Mời bạn" bỏ qua ở 360, 414, 1024 và qua ở 1440.

- eval: E5
  run_id: minted-may-giu-nut-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  output: |
     Duration  691ms (tests 74%, import 24%, transform 2%, worker 1%)

- eval: E6
  run_id: minted-may-giu-nut-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  output: |
     Duration  1.88s (environment 46%, import 38%, transform 10%, tests 5%)

- eval: E7
  run_id: minted-may-giu-nut-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  output: |
     Duration  938ms (tests 96%, transform 2%, import 2%)

- eval: E8
  run_id: minted-may-giu-nut-E8-r1
  exit_code: 1
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-04T12:31:05Z
  screenshot: evidence/E8-step1.png
  observed: |
    E8-step1.png (1440x900): the Bảng hàng grid. The first row is 0905, S1.01, status "Đang giao dịch". The row shows a pencil icon in the status cell and, at the far right, a dot. There is no «…» button and no tooltip with 'Việc với căn 0905'. This contradicts Expected. E8-step2.png (360x800): a card list (0905, 1101, 1202...) with a price and status badge on each card. The header has "Nạp tệp", "Lọc" and "Thêm góc nhìn". No card has a «…» button, so there is nothing to click. This contradicts Expected.
  network_observed: clean

- eval: E9
  judged_by: judge panel (domain-correctness, operational-feasibility, spec-alignment) — đề xuất, chưa người chốt
  verdict: UNCERTAIN
  rationale: Phần lớn chỗ khớp sổ. Ba điểm chưa kết luận được: sổ tự chọi nhau về kiểu nút đầu mục, 44 px của hàng công cụ điện thoại và «Cột thứ hai» dựa vào tệp ngoài danh sách đầu vào, và bản đồ có thể thiếu chỗ cho nút gập dòng nhóm và chip bỏ lọc ở ngăn Lọc điện thoại.
  panel:
    - domain-correctness: UNCERTAIN — Chỗ «đầu mục» chỉ cho nút viền, nhưng bảng «Bộ nút theo quyền» của behaviors.md ghi «nút phụ không viền» còn ho-so-can.md ghi «mọi nút đầu phần là nút viền»; hàng công cụ điện thoại đặt phone44 chỉ dựa vào một tệp ngoài danh sách đầu vào; «Cột thứ hai» dựa vào _shared.yaml ngoài danh sách; bản đồ không có chỗ cho nút gập dòng nhóm và chip bỏ lọc.
    - operational-feasibility: UNCERTAIN — Mọi câu trích kiểm được đều có thật; ba chỗ 44 px của hàng VP12 khớp. Còn một chỗ sổ tự mâu thuẫn (đầu mục), hai chỗ dựa vào tệp ngoài danh sách đầu vào (hàng công cụ điện thoại, cột thứ hai), và vài chỗ đặt nút sổ kể mà bản đồ có thể thiếu.
    - spec-alignment: UNCERTAIN — 44 px của dau-man, nut-trinh-don, nut-tim và dau-ho-so, dau-muc, day-ho-so, thanh-duoi đúng luật; không chốt được kiểu nút đầu mục, 44 px của hàng công cụ điện thoại, và các chỗ nút bản đồ còn thiếu.
  required_evidence:
    - Một dòng của chủ kho hoặc sổ quyết định cho biết nút «Báo sai thông tin» ở đầu phần là nút viền hay không viền (design/decisions.yaml hoặc d-20261127T090502Z-29 / d-20261129T072856Z-16). Nếu không viền thì kieu của chỗ dau-muc sai; nếu bắt buộc viền thì phải sửa dòng «Nút phụ không viền» trong behaviors.md.
    - Câu trong sổ thiết kế nói nút của hàng công cụ điện thoại có vùng bấm 44 px; nếu chỉ có trong docs/superpowers/specs/2026-12-04-may-giu-nut-design.md thì đưa tệp ấy vào đầu vào để chấm lại.
    - Xác nhận chỗ «Cột thứ hai» (design/screens/_shared.yaml) có là chỗ đặt nút theo sổ hay không; đưa _shared.yaml vào đầu vào.
    - Câu trả lời cho nút gập của dòng nhóm và chip bỏ lọc ở ngăn Lọc điện thoại: sổ có tính chúng là chỗ đặt nút không; nếu có thì bản đồ thiếu hai chỗ này, nếu không thì ghi rõ trong behaviors.md là ngoài bản đồ.
  human_override:  # chi nguoi ghi

- eval: E10
  run_id: minted-may-giu-nut-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  output: |
     Duration  404ms (tests 91%, import 4%, transform 4%, worker 1%)

- eval: E11
  run_id: minted-may-giu-nut-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  output: |
     Duration  476ms (tests 76%, transform 19%, import 4%, worker 1%)

- eval: E12
  run_id: minted-may-giu-nut-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  output: |
     Duration  382ms (tests 85%, transform 8%, import 6%, worker 1%)

- eval: E13
  run_id: minted-may-giu-nut-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  output: |
     Duration  445ms (tests 79%, import 12%, transform 7%, worker 1%)

- eval: E14
  run_id: minted-may-giu-nut-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T12:31:05Z
  output: |
    5 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-may-giu-nut-SUITE-make_check-r1
  exit_code: 2
  verified_at: 2026-12-04T12:31:05Z
  output: |
    tests/temp-dir-guard.test.ts: 1 ca đỏ — "no test, tool or db script makes a temporary folder outside the shared helper"
    tests/may-giu-nut-ban-do.test.ts: mkdtemp outside tempDir()
    Test Files  1 failed | 202 passed (203); Tests  1 failed | 3194 passed | 2 skipped (3197)

- cmd: npm run build
  run_id: minted-may-giu-nut-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-04T12:31:05Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-may-giu-nut-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-04T12:31:05Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline): E14 (lệnh `design-floor-khuon.mjs --kiem`). Chạy đúng cả trước lẫn sau, nên nó chứng minh bộ chấm khuôn chứ không chứng minh tính năng mới; cần viết lại để khẳng định hành vi mới hoặc xác nhận là lớp chặn hồi quy có chủ ý.

Lệnh đỏ không gắn eval: `make check` (một ca của tests/temp-dir-guard.test.ts đỏ vì tests/may-giu-nut-ban-do.test.ts gọi mkdtemp ngoài tempDir()).

### Baseline khong do

- bash _acceptance/may-giu-nut/rang/chay.sh E1: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E2: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E10: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E11: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E12: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E13: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E3: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E4: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E5: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E6: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E7: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E4 and E8 failed. E4: lượt đăng nhập đi hết các ca nhưng teardown báo bộ chạy ghi 3 tệp (E8-network.txt, E8-step1.png, E8-step2.png) vào _acceptance/may-giu-nut/evidence/ thay vì thư mục tạm. E8: ở 1440 và 360 dòng đầu của /inventory không có nút «…» và không có chữ gợi ý 'Việc với căn 0905'; Bảng hàng chưa nối «…» vào dòng. Thêm: `make check` đỏ vì tests/may-giu-nut-ban-do.test.ts dùng mkdtemp ngoài tempDir(). E9 còn UNCERTAIN chờ người chốt. Returned to implementation.
