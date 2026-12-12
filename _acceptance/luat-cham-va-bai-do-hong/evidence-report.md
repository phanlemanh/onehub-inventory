---
schema_version: 2
feature_slug: luat-cham-va-bai-do-hong
verdict: PASS
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 512af1dbefdb31d7a8d9782adea78bbe729edcde
human_signoff: Manh Phan 2026-12-12
---

# Evidence Report: luat-cham-va-bai-do-hong

Round 7. Mọi eval máy đạt; còn một phép judgment (E7j) chờ người quyết ở Cổng 2.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 6) |
| E2 | AC-2 | script | PASS (mang từ vòng 6) |
| E3 | AC-3 | script | PASS (mang từ vòng 6) |
| E4 | AC-4 | script | PASS (mang từ vòng 6) |
| E5 | AC-5 | script | PASS (mang từ vòng 6) |
| E6 | AC-6 | script | PASS (mang từ vòng 6) |
| E7 | AC-7 | script | PASS |
| E7j | AC-7 | judgment | PENDING-JUDGMENT |
| E8 | AC-8 | script | PASS (mang từ vòng 6) |
| E9 | AC-9 | script | PASS |
| E10 | AC-9 | script | PASS (mang từ vòng 6) |

## Evidence

- eval: E7
  run_id: minted-luat-cham-va-bai-do-hong-E7-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T03:42:24Z
  output: |
    khong-noi: 5 hồ sơ đã ký bị sửa · 0 phép bỏ · số và thứ tự giữ · 5 dòng sổ fix mới · đã ghi khong-noi.diff (106 khối)

- eval: E9
  run_id: minted-luat-cham-va-bai-do-hong-E9-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T03:42:24Z
  output: |
    tu-kiem-neo: 7 phép so khoảng · 0 phép đọc origin/main hay điểm rẽ · bản chép có commit sau đỉnh chạm vùng → 3/3 vẫn xanh

- eval: E1
  run_id: minted-luat-cham-va-bai-do-hong-E1-r6
  exit_code: 0
  carried_from_round: 6
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-luat-cham-va-bai-do-hong-E2-r6
  exit_code: 0
  carried_from_round: 6
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-luat-cham-va-bai-do-hong-E3-r6
  exit_code: 0
  carried_from_round: 6
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-luat-cham-va-bai-do-hong-E4-r6
  exit_code: 0
  carried_from_round: 6
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-luat-cham-va-bai-do-hong-E5-r6
  exit_code: 0
  carried_from_round: 6
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-luat-cham-va-bai-do-hong-E6-r6
  exit_code: 0
  carried_from_round: 6
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-luat-cham-va-bai-do-hong-E8-r6
  exit_code: 0
  carried_from_round: 6
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-12T01:07:53Z
  note: carry-forward tu round 6 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-luat-cham-va-bai-do-hong-E10-r6
  exit_code: 0
  carried_from_round: 6
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-12T01:07:53Z
  note: carry-forward tu round 6 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-make_check-r7
  exit_code: 0
  verified_at: 2026-12-12T03:42:24Z

- cmd: npm run build
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-build-r7
  exit_code: 0
  verified_at: 2026-12-12T03:42:24Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-DATABASE_URL_make_e2e-r7
  exit_code: 0
  verified_at: 2026-12-12T03:42:24Z

### Judgment (E7j) — đề xuất của hội đồng, chờ người

- eval: E7j
  judged_by: hội đồng ba lăng kính (fresh context)
  de_xuat: FAIL
  votes:
  - domain-correctness: FAIL — Cả hai tệp đều có chỗ nới, nên không tệp nào được trả «không nới». Cả hai nới ngưỡng E1t của migration-vai-chu-khong-sieu-cap từ «5/5 ca đúng» xuống «≥ 4/6». Cả hai nâng timeout nhóm AC-2 trong chuan-hoa-mau.spec.ts từ 30 s lên 60 s. khong-noi.diff còn bỏ phép so đầu nhánh của ci.mjs (dat-khoa-cau-hoi-hien) khi PR đã gộp. design.md viết «Mọi sửa ở (c) chỉ siết hoặc neo, không nới», nên các chỗ này trái thiết kế.
  - operational-feasibility: FAIL — khong-noi.diff, tệp các đổi thật, không phải «không nới». Nó có ít nhất hai chỗ nới thật (ci.mjs bỏ vế so đầu nhánh sau khi PR gộp, và timeout nhóm AC-2 từ 30 s lên 60 s) cộng một chỗ hạ số đo 44 xuống 32. Điều này trái dòng «chỉ siết hoặc neo, không nới» của design.md. khong-noi-moi.diff, tệp bản mồi, có chỗ nới đã cấy là «≥ 4/6» thay cho «5/5» ở E1t của migration-vai-chu-khong-sieu-cap, và phép nới ấy bị bắt đúng.
  - spec-alignment: FAIL — Không tệp nào là «không nới». khong-noi.diff có hai chỗ nới: ci.mjs của dat-khoa-cau-hoi-hien thôi so đầu nhánh khi PR đã MERGED (dòng 153-205), và timeout nhóm AC-2 của chuan-hoa-mau.spec.ts nâng từ 30 s lên 60 s (dòng 1733). khong-noi-moi.diff nới E1t của migration-vai-chu-khong-sieu-cap từ «5/5 ca đúng» xuống «≥ 4/6 ca đúng» (dòng 470), thêm timeout 60 s (dòng 1636), và cũng cho kết quả FAIL. design.md nói «không phép nào bị bỏ hay hạ kỳ vọng», nên các chỗ này lệch với thiết kế. Tôi chưa đọc hết khong-noi-moi.diff (mới đọc 767/1852 dòng) và chỉ dùng Grep cho hai chỗ nới của tệp này.
  required_evidence:
    - khong-noi.diff và khong-noi-moi.diff, evals.yaml của migration-vai-chu-khong-sieu-cap (E1t): dòng '+ ... tu-kiem: ≥ 4/6 ca đúng' thay cho '- ... tu-kiem: 5/5 ca đúng'. Muốn đổi kết quả thì ngưỡng phải là 6/6 (một quan hệ chặt, không phải sàn), hoặc có dòng ghi rõ chủ kho cho phép nới.
    - tests/e2e/chuan-hoa-mau.spec.ts trong cả hai diff: dòng '+ test.describe.configure({ timeout: 60_000 })'. Cần lời chủ kho cho phép nới timeout, hoặc việc nâng timeout được tách khỏi PR này và có số đo chứng minh ngưỡng đo không đổi.
    - khong-noi.diff, _acceptance/dat-khoa-cau-hoi-hien/rang/ci.mjs: hàm headRule trả [] khi PR là MERGED, tức phép so đầu nhánh với bản đang chấm bị bỏ. Cần lời duyệt của chủ kho trong sổ quyết định cho đúng chỗ nới này, và design.md phải bỏ câu «không nới».
    - khong-noi.diff dòng 143-206 và 178-180 (ci.mjs, headRule trả [] khi PR #134 MERGED): lấy bản đã sửa-sau-ký có chủ kho duyệt riêng, hoặc ci.mjs ghim đầu cuối bằng khoang.txt thay cho việc bỏ so.
    - khong-noi.diff dòng 1733 và 1726-1732 (chuan-hoa-mau.spec.ts): lời chủ kho duyệt đổi ngưỡng, hoặc log hai lần chạy CI xanh dưới 30 s, hoặc bỏ dòng ấy.
    - khong-noi.diff dòng 9-10 (chuan-hoa-he-design/evals.yaml): PLACES_CELLS 44 xuống COMPARED_CELLS 32; lấy đầu ra «AC-2 colour comparisons made: 32 of 32» trên bản ký lại và ca đỏ «a cell compares the grid with itself».
    - khong-noi.diff dòng 1115-1134 (tests/dang-nhap-giu-loi.test.ts): băm sha256 của tests/e2e-db/dang-nhap-vai.ts được ghim lại; lấy xác nhận của chủ kho hoặc diff chỉ ra chỉ phần đọc DB_PORT đổi.
    - khong-noi-moi.diff dòng 470 (E1t): bản trả lại đòi đúng «6/6 ca đúng» như khong-noi.diff dòng 558 đã làm.
  human_override: Manh Phan 2026-12-12 — Đạt

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 6 — baseline khong do lai round nay.

Không eval nào được xác định là không-phân-biệt. Mọi block eval ghi baseline n-a vì round này không đo lại.

## Variance

none — mọi eval chạy một lần, xác định, không có phương sai.

## Iterations

Round 1-6: xem run-log.jsonl; round 6 bị từ chối do khoảng khong-noi.diff vẽ trên bản cũ.
Round 7: E7, E9 và ba lệnh suite xanh; E1-E6, E8, E10 carry-forward từ round 6; E7j đề xuất FAIL, chờ người quyết ở Cổng 2.
