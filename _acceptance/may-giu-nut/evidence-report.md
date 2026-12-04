---
schema_version: 2
feature_slug: may-giu-nut
verdict: REJECT
failed_evals: ["E4","E8"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 3d5483e0856e5cc255eaa0575c2ffe5f37db9afc
human_signoff:
---

# Evidence Report: may-giu-nut

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-3 | test | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-2 | script | REJECT |
| E5 | AC-8 | test | PASS |
| E6 | AC-9 | test | PASS (mang từ vòng 1) |
| E7 | AC-10 | test | PASS |
| E8 | AC-9 | ui-check | REJECT |
| E9 | AC-1 | judgment | chờ người chốt (hội đồng đề xuất PASS, có một phiếu UNCERTAIN) |
| E10 | AC-4 | test | PASS |
| E11 | AC-5 | test | PASS |
| E12 | AC-6 | test | PASS |
| E13 | AC-7 | test | PASS |
| E14 | AC-9 | script | PASS (mang từ vòng 1) |

Lệnh fail không gắn eval: `DATABASE_URL= make e2e` (hai bài e2e: chuan-hoa-mau.spec.ts AC-11 và frame.spec.ts "a broken screen keeps the frame and offers retry" ở khổ 1440, 2 failed, 1543 passed). Các lệnh fail gắn eval: E4 và E8 (xem Evidence).

## Evidence

- eval: E1
  run_id: minted-may-giu-nut-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  output: |
    bash _acceptance/may-giu-nut/rang/chay.sh E1 chạy xong, thoát 0

- eval: E2
  run_id: minted-may-giu-nut-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  output: |
    bash _acceptance/may-giu-nut/rang/chay.sh E2 chạy xong, thoát 0

- eval: E10
  run_id: minted-may-giu-nut-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  output: |
    Duration  980ms (tests 71%, transform 25%, import 4%)

- eval: E11
  run_id: minted-may-giu-nut-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  output: |
    Duration  993ms (tests 93%, transform 4%, import 2%, worker 1%)

- eval: E12
  run_id: minted-may-giu-nut-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  output: |
    Duration  1.14s (tests 89%, transform 6%, import 4%, worker 1%)

- eval: E13
  run_id: minted-may-giu-nut-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  output: |
    Duration  843ms (tests 92%, worker 3%, transform 3%, import 2%)

- eval: E3
  run_id: minted-may-giu-nut-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  output: |
    gac-hydration: 0 canh bao

- eval: E4
  run_id: minted-may-giu-nut-E4-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  output: |
    22 passed, 3 skipped; mọi ca vai x màn ở bốn khổ xanh, ca phá 'Mời bạn' xanh ở 1440.
    Lỗi nằm ngoài mọi ca, ở bước dọn của bộ chạy (teardown): "the signed-in suite wrote into _acceptance/ (3 files)":
    _acceptance/may-giu-nut/evidence/E8-network.txt, E8-step2.png, E8-step3.png.
    Bộ đăng nhập thấy ba tệp bằng chứng của E8 ghi trong _acceptance/ trong lúc nó chạy và báo lỗi.
    Cây làm việc cũng đang có hai tệp E8 bị sửa và một tệp E8 mới chưa theo dõi.

- eval: E5
  run_id: minted-may-giu-nut-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  output: |
    Duration  1.37s (tests 52%, import 42%, transform 5%, worker 1%)

- eval: E7
  run_id: minted-may-giu-nut-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  output: |
    Duration  2.71s (tests 97%, import 1%, transform 1%)

- eval: E8
  run_id: minted-may-giu-nut-E8-r2
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  screenshot: evidence/E8-step2.png
  observed: |
    E8-step2.png (1440): Màn mẫu "Bảng hàng · Đầu chủ", 8 dòng. Nút «…» dòng đầu (S1.01-1201) có nền nổi lên (trạng thái rê chuột), nhưng KHÔNG có bất kỳ khung chữ gợi ý nào trong ảnh, dù đã chờ 1,5–2,5 giây. E8-step3.png (360): trình đơn đã mở dưới «…» dòng đầu, có hai mục "Sửa" và "Xoá căn". Mâu thuẫn Expected ở bước 2: ảnh không có chữ gợi ý.
  network_observed: clean
  output: |
    Ở 360: tên đọc của nút dòng đầu là "Việc với S1.01-1201", bấm thì trình đơn mở (role=menu; mục "Sửa", "Xoá căn").
    Ở 1440: rê chuột vào «…» dòng đầu, DOM không có [role=tooltip] hay data-slot=tooltip-content; chữ gợi ý chỉ có ở thuộc tính title của nút (chữ gợi ý gốc của trình trình duyệt, không vẽ trong ảnh chụp trang).
    Expected nói ảnh chụp có chữ gợi ý, ảnh thì không có nên eval này không đạt.

- eval: E6
  run_id: minted-may-giu-nut-E6-r1
  exit_code: 0
  verifier: _acceptance/may-giu-nut/rang/chay.sh
  verified_at: 2026-12-04T12:31:05Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E14
  run_id: minted-may-giu-nut-E14-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T12:31:05Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-may-giu-nut-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-04T13:20:04Z

- cmd: npm run build
  run_id: minted-may-giu-nut-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-04T13:20:04Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-may-giu-nut-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 2
  verified_at: 2026-12-04T13:20:04Z
  output: |
    2 failed, 1543 passed (16.0m): chuan-hoa-mau.spec.ts AC-11 (floating surface stands off the grid in dark) và frame.spec.ts (a broken screen keeps the frame and offers retry) ở khổ 1440.

### Phán xét

- eval: E9
  judged_by: judge-subagent (fresh context)
  proposal: PASS
  panel:
  - domain-correctness: PASS — Đối chiếu từng chỗ trong bản đồ với sổ; các câu trích đều có trong tệp nó ghi (kể cả câu 44 px ở hàng VP12 của lo-trinh.json dòng 575 và câu ở spec dòng 13-14). Cỡ điện thoại và máy tính của từng chỗ khớp câu luật; năm chỗ ngoài mô hình ở luật 4 đều có; các khe của ho-so-can.md và danh-sach-khung.md đều rơi vào một chỗ đã khai. Điểm lệch duy nhất là chỗ dau-muc: map đặt kiểu «viền» theo ho-so-can.md (lời chủ kho 27/11, mới hơn), còn behaviors.md dòng 48 vẫn ghi «Nút phụ không viền» cho «Báo sai thông tin»; hai câu của sổ chọi nhau chứ map không đọc sai, bang-chung-e9.md đã nêu và giao chủ sổ gỡ.
  - operational-feasibility: PASS — Đối chiếu các câu trích bằng Grep và thấy còn nguyên trong sổ; các chỗ có 44 px đều có nguồn, các chỗ không có luật 44 px để phone44=false. Hai điểm lệch nhỏ: dau-muc lấy kiểu viền theo câu mới hơn của ho-so-can.md trong khi dòng cũ của behaviors.md chưa gỡ; 44 px của hàng công cụ điện thoại dựa vào tệp thiết kế VP12 chứ không dựa vào sổ thiết kế, nhưng tệp đó nằm trong danh sách đầu vào và đã duyệt ở Cổng Phạm vi.
  - spec-alignment: UNCERTAIN — Các câu trích đều có thật và luật 44 px cho nút trình đơn, nút tìm, nút đầu màn đúng với hàng VP12. Nhưng sổ tự chọi nhau về kiểu nút ở đầu mục (behaviors.md «Nút phụ không viền» với ho-so-can.md «mọi nút đầu phần là nút viền») nên không phán được dau-muc đúng hay sai; ngoài ra bản đồ chỉ khai hạng nút (kieu) cho dau-muc, các chỗ còn lại để trống dù sổ có nói rõ hạng ở đầu màn, đầu hồ sơ và đáy hồ sơ.
  required_evidence:
    - Một dòng sổ hoặc lời chủ kho chốt «Việc trên một mục của hồ sơ (báo sai thuộc tính)» là nút viền hay không viền, hoặc commit gỡ câu «Nút phụ không viền» khỏi design/behaviors.md (bảng «Bộ nút theo quyền»). Có câu này thì kieu: ["vien"] của dau-muc được xác nhận hoặc bác dứt điểm.
    - Xác nhận của chủ sổ thiết kế (dòng sổ quyết định) rằng việc bỏ trống `kieu` ở dau-man, dau-ho-so, day-ho-so, thanh-cong-cu-vung là chủ ý; hoặc bản đồ nut-cho-ban-do.ts điền `kieu` theo behaviors.md. Spec 2026-12-04-may-giu-nut-design.md dòng 29-33 hứa bản đồ có hạng nút cho mỗi chỗ.
    - Câu trong design/behaviors.md hoặc một mẫu trong design/patterns/*.md nói thẳng luật 44 px cho hàng công cụ điện thoại (phone-toolbar). Hiện chỉ có spec VP12 dòng 13-14 nói, mà spec không phải sổ luật.
    - Câu trong sổ thiết kế khai cot-thu-hai và thanh-ben là chỗ đặt nút. Câu trích «the top bar and the second column» trong design/screens/_shared.yaml chỉ khai App Shell có hai phần, chưa phải luật chỗ đặt nút.
  human_override:  # chi nguoi ghi

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chú: không có eval nào đo được baseline ở round này (mọi eval mới đều có baseline n-a), nên dòng trên chỉ nói không có eval nào bị phát hiện là không-phân-biệt.

Baseline khong do
- bash _acceptance/may-giu-nut/rang/chay.sh E1: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E2: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E10: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E11: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E12: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E13: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E3: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E4: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E5: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/may-giu-nut/rang/chay.sh E7: bo qua baseline: tep _acceptance/may-giu-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: bộ chấm VP12 vòng 1 trả REJECT; sửa trong 450c31f9 (button keeper fixes) rồi trả về cho bước chấm lại.
Round 2: E4, E8 failed — E4: bước dọn của bộ chạy đăng nhập báo ba tệp bằng chứng E8 nằm trong _acceptance/ (mọi ca của nó đều xanh); E8: ở 1440 rê chuột lên «…» không vẽ khung chữ gợi ý trong ảnh (chỉ có thuộc tính title). Returned to implementation.
