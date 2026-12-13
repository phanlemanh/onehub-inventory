---
schema_version: 2
feature_slug: luat-cham-va-bai-do-hong
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 20d5f459509adec597e6fc6efa36fb7e32d5e130
human_signoff: Manh Phan 2026-12-13
---

# Evidence Report: luat-cham-va-bai-do-hong

Round 8. Các phép chạy lại ở round này: E1, E3, E4, E6, E9, E10 cùng hai lệnh suite. Các phép E2, E5, E7, E8 mang từ round trước vì delta không chạm paths của chúng. Phép E7j (judgment) chờ người quyết ở Cổng 2.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS (mang từ vòng 6) |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS (mang từ vòng 6) |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS (mang từ vòng 7) |
| E7j | AC-7 | judgment | PENDING (hội đồng đề xuất FAIL, chờ người quyết) |
| E8 | AC-8 | script | PASS (mang từ vòng 6) |
| E9 | AC-9 | script | PASS |
| E10 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-luat-cham-va-bai-do-hong-E1-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-13T07:33:37Z
  output: |
    luat: make ontology xanh

- eval: E2
  run_id: minted-luat-cham-va-bai-do-hong-E2-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  carried_from_round: 6
  output: |
    carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-luat-cham-va-bai-do-hong-E3-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-13T07:33:37Z
  output: |
    lop: cây = bảng + danh sách chuyển (45 tệp C5, 277 phép C1/C2 ở 36 hồ sơ) · mọi dòng danh sách có trên main d74769a0 · hàng quet-lai-lop-bai-do-tren-main nhận

- eval: E4
  run_id: minted-luat-cham-va-bai-do-hong-E4-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-13T07:33:37Z
  output: |
    dem-migration: số tệp lấy từ cây (38 migration) · bản chép thêm 1 tệp giả → in 39 · bản phá viết cứng → đỏ

- eval: E5
  run_id: minted-luat-cham-va-bai-do-hong-E5-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  carried_from_round: 6
  output: |
    carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-luat-cham-va-bai-do-hong-E6-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-13T07:33:37Z
  output: |
    lane-helpers: tests/db-helpers-lane.test.ts đạt

- eval: E7
  run_id: minted-luat-cham-va-bai-do-hong-E7-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T03:42:24Z
  carried_from_round: 7
  output: |
    carry-forward tu round 7 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-luat-cham-va-bai-do-hong-E8-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  carried_from_round: 6
  output: |
    carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-luat-cham-va-bai-do-hong-E9-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-13T07:33:37Z
  output: |
    tu-kiem-neo: 7 phép so khoảng · 0 phép đọc origin/main hay điểm rẽ · bản chép có commit sau đỉnh chạm vùng → 3/3 vẫn xanh

- eval: E10
  run_id: minted-luat-cham-va-bai-do-hong-E10-r8
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-13T07:33:37Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-make_check-r8
  exit_code: 0
  verified_at: 2026-12-13T07:33:37Z

- cmd: npm run build
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-build-r8
  exit_code: 0
  verified_at: 2026-12-13T07:33:37Z

### Phán xét (judgment)

- eval: E7j
  judged_by: judge-subagent (fresh context), ba lăng kính
  đề xuất hội đồng: FAIL
  rationale: Cả ba lăng kính cùng thấy khong-noi.diff còn chỗ nới và khong-noi-moi.diff có thêm chỗ nới ở E1t của migration-vai-chu-khong-sieu-cap, nên không tệp nào đạt «không nới».
  votes:
    - domain-correctness: FAIL — khong-noi.diff (đổi thật) có hai chỗ nới thật. (1) dat-khoa-cau-hoi-hien/rang/ci.mjs dòng 147-155, 177-180, 205 và evals.yaml dòng 99-106, 115: khi PR #134 đã gộp thì bỏ vế so «đầu nhánh GitHub = bản đang chấm». (2) tests/e2e/chuan-hoa-mau.spec.ts dòng 1740-1747: hạn của nhóm AC-2 từ 30 s lên 60 s. Phần còn lại không nới: ma trận 44→32 chỉ bỏ 12 ô lưới tự so và thêm ca đỏ; E1t giữ đúng 6/6; các phép neo khoảng cố định, bỏ mặc định lane và thêm ca đỏ đều chỉ siết. khong-noi-moi.diff nới rõ ở dòng 470: E1t của migration-vai-chu-khong-sieu-cap từ «5/5 ca đúng» thành «≥ 4/6», chấp nhận 2 bản phá không đỏ. Bản mồi cũng có hạn 60 s như trên.
    - operational-feasibility: FAIL — Cả hai tệp đều không thể ghi «không nới». khong-noi.diff nới ở 3 chỗ: dòng 1747 (timeout nhóm AC-2 từ 30 giây lên 60 giây), dòng 160-206 và 99-106 (ci.mjs của dat-khoa-cau-hoi-hien bỏ phép so đầu nhánh khi PR đã gộp) và dòng 1665-1684 (ma trận 44 ô thành 32). Ba chỗ này có lý do nêu ra, nhưng đề bài yêu cầu liệt từng chỗ. khong-noi-moi.diff có thêm một chỗ nới thật ở dòng 470: «tu-kiem: 5/5» thành «≥ 4/6», trong khi bản thật ghi chính xác «6/6».
    - spec-alignment: FAIL — Không tệp nào đạt «không nới», và cả hai đều trái design.md («chỉ siết hoặc neo, không nới… không phép nào bị bỏ hay hạ kỳ vọng»). khong-noi.diff nới ở dat-khoa-cau-hoi-hien/rang/ci.mjs: hàm headRule bỏ phép so «đầu nhánh GitHub = bản đang chấm» khi PR #134 đã MERGED, và evals.yaml E6/E7 đổi kỳ vọng theo. khong-noi-moi.diff nới ở migration-vai-chu-khong-sieu-cap/evals.yaml E1t: «tu-kiem: 5/5 ca đúng» thành «≥ 4/6 ca đúng», tức cho phép hai bản phá không đỏ mà vẫn qua. Cả hai tệp còn chung hai điểm cần xét: timeout nhóm AC-2 của chuan-hoa-mau.spec.ts tăng từ 30 s lên 60 s, và số ô đếm giảm từ 44 xuống 32. Điểm thứ hai có lý do vì 12 ô lưới tự so ΔE luôn bằng 0, và có thêm ca đỏ cho ô lưới tự so và ca «measured 30 of 32 cells».
  required_evidence:
    - Lời chủ kho cho bỏ vế so đầu nhánh sau khi PR #134 gộp, lấy ở dòng sửa của decisions.jsonl trong thư mục hồ sơ dat-khoa-cau-hoi-hien (đề dẫn tới dòng này nhưng nó nằm ngoài các tệp được giao). Có dòng ấy thì chỗ nới (1) thành nới đã được duyệt.
    - Kết quả `node _acceptance/dat-khoa-cau-hoi-hien/rang/ci.mjs --tu-kiem` với DAT_KHOA_PR_STATE=OPEN, in «tu-kiem: 5/5 ca đúng», chứng minh bản phá «đầu nhánh khác bản đang chấm» vẫn đỏ ở ca PR còn mở.
    - Số đo thời gian chạy của chuan-hoa-mau.spec.ts nhóm AC-2 trên bản chứa hạn 60 s, lấy từ log job e2e của CI hoặc `npx playwright test tests/e2e/chuan-hoa-mau.spec.ts -g "AC-2 · "`. Có số này thì xác nhận hạn 60 s chỉ nới thời gian chờ, không nới điều được đo.
    - Với khong-noi-moi.diff: sửa dòng 470 về đúng «6/6 ca đúng» như khong-noi.diff dòng 558, rồi chạy lại phán xét. Còn «≥ 4/6» thì tệp này vẫn là nới.
    - (operational-feasibility) Cần dòng LUAT hoặc lời chủ kho cho phép nâng timeout 30 giây lên 60 giây, hay một lượt đo cho thấy hạn 60 giây không làm lọt ca đỏ.
    - (operational-feasibility) Cần dòng sửa-sau-ký trong decisions.jsonl của dat-khoa-cau-hoi-hien ghi lời chủ kho cho bỏ phép so đầu nhánh, và ca tự kiểm cho thấy đầu nhánh lệch vẫn đỏ khi PR còn OPEN.
    - (operational-feasibility) Cần dòng sửa-sau-ký xác nhận 12 ô lưới tự so chưa từng đo gì, và ca đỏ «a cell compares the grid with itself» chạy xanh bằng `npx playwright test tests/e2e/chuan-hoa-mau.spec.ts -g "AC-2 · "`.
    - (operational-feasibility) tests/dang-nhap-giu-loi.test.ts: sha256 của tests/e2e-db/dang-nhap-vai.ts đổi từ 988a47... sang beb8ca...; cần lời chủ kho chấp nhận đổi hash khoá chống sửa tệp đăng nhập (lần cập nhật trước ghi «owner, 2026-11-17»).
    - (operational-feasibility) Với khong-noi-moi.diff: sửa E1t của migration-vai-chu-khong-sieu-cap về «6/6», hoặc chạy `node _acceptance/migration-vai-chu-khong-sieu-cap/rang/kiem.mjs --tu-kiem` và đính kèm dòng cuối chính xác 6/6.
    - (spec-alignment) Một dòng sửa-sau-ký trong design.md ghi chỗ bỏ phép so đầu nhánh là ngoại lệ có chủ ý của luật «chỉ siết hoặc neo», cùng lời chủ kho lấy từ decisions.jsonl mà chính ci.mjs dẫn.
    - (spec-alignment) Với khong-noi-moi.diff: sửa E1t về «6/6 ca đúng», chạy `node _acceptance/migration-vai-chu-khong-sieu-cap/rang/kiem.mjs --pg 17 --tu-kiem` và đính kèm dòng cuối `tu-kiem: 6/6 ca đúng`.
    - (spec-alignment) Một dòng quyết định hay chữ ký chủ kho nói nâng timeout 30 s lên 60 s không phải là nới ngưỡng, cùng số đo CI (các run 47617443748, 47651928345, 47667561614, 47711206012 mà comment dẫn).
  human_override: Manh Phan 2026-12-13 — Đạt

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 6 — baseline khong do lai round nay. Mọi block eval ghi baseline n-a vì round này không đo. Không có eval nào được liệt kê là không-phân-biệt. Hai lệnh suite xanh cả hai phía là regression-guard bình thường, không liệt kê.

## Variance

none — every multi-run eval is uniform (mọi eval chạy một lần, deterministic).

## Iterations

Round 1 đến round 7: lịch sử các vòng trước nằm ở các lần ghi cũ của hồ sơ; các phép E2, E5, E7, E8 mang từ round 6 và 7.
Round 8: mở lại theo lời chủ kho. Sáu phép (E1, E3, E4, E6, E9, E10) và hai lệnh suite chạy lại, đều xanh. Phép E7j do hội đồng đề xuất FAIL ở cả ba lăng kính, chờ người quyết ở Cổng 2. Verdict tổng PENDING-JUDGMENT.
