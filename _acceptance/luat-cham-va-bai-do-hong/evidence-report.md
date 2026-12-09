---
schema_version: 2
feature_slug: luat-cham-va-bai-do-hong
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 664f5d9bcbd377cabd0411c8d86ea48a16d92fcf
human_signoff:
---

# Evidence Report: luat-cham-va-bai-do-hong

Round 5. Mọi phép máy đều xanh; còn một phép phán đoán (E7j) chờ người quyết ở Cổng 2.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS (mang từ vòng 4) |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS (mang từ vòng 4) |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS (mang từ vòng 4) |
| E7j | AC-7 | judgment | UNCERTAIN |
| E8 | AC-8 | script | PASS (mang từ vòng 4) |
| E9 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-luat-cham-va-bai-do-hong-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T14:25:56Z
  output: |
    luat: make ontology xanh

- eval: E2
  run_id: minted-luat-cham-va-bai-do-hong-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E3
  run_id: r5-l2-1-20261209142556
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T14:25:56Z
  output: |
    lop: cây = bảng + danh sách chuyển (35 tệp C5, 212 phép C1/C2 ở 28 hồ sơ) · mọi dòng danh sách có trên main c0c2f394 · hàng quet-lai-lop-bai-do-tren-main nhận

- eval: E4
  run_id: minted-luat-cham-va-bai-do-hong-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T14:25:56Z
  output: |
    dem-migration: số tệp lấy từ cây (33 migration) · bản chép thêm 1 tệp giả → in 34 · bản phá viết cứng → đỏ

- eval: E5
  run_id: minted-luat-cham-va-bai-do-hong-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-luat-cham-va-bai-do-hong-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T14:25:56Z
  output: |
    lane-helpers: tests/db-helpers-lane.test.ts đạt

- eval: E7
  run_id: minted-luat-cham-va-bai-do-hong-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-luat-cham-va-bai-do-hong-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T13:36:44Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-luat-cham-va-bai-do-hong-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T14:25:56Z
  output: |
    tu-kiem-neo: 7 phép so khoảng · 0 phép đọc origin/main hay điểm rẽ · bản chép có commit sau đỉnh chạm vùng → 3/3 vẫn xanh

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-09T14:25:56Z

- cmd: npm run build
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-09T14:25:56Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-DATABASE_URL_make_e2e-r5
  exit_code: 0
  verified_at: 2026-12-09T14:25:56Z

### Phép phán đoán

- eval: E7j
  judged_by: judge-subagent (fresh context)
  verdict: UNCERTAIN
  rationale: Ba hội đồng không đồng ý. khong-noi-moi.diff nới rõ ở dòng 470 (E1t của migration-vai-chu-khong-sieu-cap hạ từ «6/6 ca đúng» xuống «≥ 4/6»), nhưng khong-noi.diff còn dòng nâng timeout nhóm AC-2 của chuan-hoa-mau.spec.ts từ 30 giây lên 60 giây mà đầu vào không cho biết giới hạn thời gian có tính là «ngưỡng» hay không.
  required_evidence:
    - Câu AC-7 và định nghĩa «ngưỡng» trong _acceptance/luat-cham-va-bai-do-hong/contract.md; nếu ngưỡng chỉ gồm dung sai và số đếm thì timeout 60 giây không phải nới
    - Chứng minh dòng timeout 60_000 đã có sẵn ở main hoặc #217 (42b5d3b6) bằng `git show 42b5d3b6 -- tests/e2e/chuan-hoa-mau.spec.ts` hoặc `git grep -n "timeout: 60_000" origin/main -- tests/e2e/chuan-hoa-mau.spec.ts`
    - Lời duyệt của chủ kho hoặc dòng sổ quyết định chấp nhận việc nâng timeout AC-2 từ 30 giây lên 60 giây
  human_override:  # chi nguoi ghi

Panel đề xuất (E7j), mỗi thành viên giữ nguyên bất đồng:
- domain-correctness: UNCERTAIN — khong-noi-moi.diff có nới rõ ở dòng 470 (E1t hạ từ «6/6 ca đúng» xuống «≥ 4/6»). Ở khong-noi.diff không thấy kỳ vọng nào bị hạ, ca đỏ nào bị bỏ hay phép nào thôi đo; riêng dòng 1636 (chuan-hoa-mau.spec.ts) nâng timeout nhóm AC-2 từ 30 giây lên 60 giây, và đầu vào không cho biết giới hạn thời gian có tính là «ngưỡng» hay không nên không dám kết luận «không nới».
- operational-feasibility: FAIL — khong-noi-moi.diff nới rõ: dòng E1t hạ «6/6 ca đúng» xuống «≥ 4/6» nên hai ca đỏ có thể mất mà vẫn đạt. khong-noi.diff cũng chưa hoàn toàn «không nới»: chuan-hoa-mau.spec.ts (khoảng dòng 1636 của tệp diff) tăng timeout nhóm AC-2 từ 30 giây lên 60 giây, việc này không có trong design.md vốn khẳng định mọi sửa ở (c) chỉ siết hoặc neo. Phần còn lại không nới: 44 xuống 32 ô chỉ bỏ 12 ô lưới tự so và thêm ca đỏ mới; các số 5 lên 6 chỉ phản ánh thêm một câu hỏi.
- spec-alignment: PASS — khong-noi.diff: không nới. Các chỗ đổi con số đều siết hoặc giữ nguyên: 44 xuống 32 chỉ bỏ 12 ô lưới tự so (độ lệch luôn bằng 0, không đo gì) và thêm ca đỏ «grid with itself», «measured 30 of 32 cells»; phần còn lại là neo khoảng commit, bỏ mặc định dãy, thêm ca đỏ. Hai chỗ cần người biết nhưng không làm phép thôi đo: timeout AC-2 30 giây lên 60 giây (ô đo và ngưỡng giữ nguyên) và băm ghim dang-nhap-vai.ts đổi ở dang-nhap-giu-loi.test.ts (dòng 1035-1044, có lời giải thích). khong-noi-moi.diff giống khong-noi.diff ở mọi chỗ đã đối chiếu, trừ một chỗ nới: dòng 470, ca E1t «6/6 ca đúng» bị hạ thành «≥ 4/6 ca đúng».

## Known limits

Người đọc sạch lần ba (trên 40035751) nêu các chỗ phép đo hẹp hơn lời, không câu nào sai trên cây; chỗ (a) đã siết ở 3e9fa5b4 (danh sách chuyển phải mang đúng chữ dòng của main, bản phá lop-viet-de), chỗ (b) là mục ngoài hợp đồng «tệp khoảng tính là đã neo» ở dưới:
- (c) AC-3 «còn xanh trên cây»: phép nặng chỉ được liệt kê, không phép nào của hồ sơ này chạy chúng; làn ghim lại của năm hồ sơ là chỗ chạy thật.
- (d) AC-3 dòng «Thêm <ngày>»: máy chỉ xem dòng chú thích gần nhất có đúng dạng, không xét ngày và không xét chính dòng ấy viết trước hay sau lần sửa đầu.
- (e) AC-6 «dừng trước migrate.sh, nói tên biến thiếu»: chỉ đo hành vi ở migrate() của tests/db/helpers.ts; các tệp khác dưới tests/db, tests/support chỉ quét tĩnh dáng ??, ||, :- nên không bắt một chỗ đọc thẳng biến không mặc định hay mặc định viết bằng ? : hay if. Hôm nay mọi chỗ đều qua laneVar.
- (f) AC-6 vế ba: bài chỉ đọc dòng dạng key: "…" của cấu hình nghiệm thu và định phạm vi bằng bốn chuỗi; ci_db_thu (chạy make ci-db, tự đặt dãy trong ci-thu.sh) nằm ngoài phép đo.
- (g) Lệnh quét bỏ thư mục của chính hồ sơ này; E9 chỉ đo lớp C1 trong rang/ của hồ sơ, không đo C5, nên một mặc định dãy thêm vào đó không đỏ. Hôm nay các chỗ khớp ở đó chỉ là chuỗi cấy của bản phá.

## Ngoài hợp đồng

## Analyst

carried tu round 4 — baseline khong do lai round nay.

none — khong co eval nao duoc liet ke la khong-phan-biet; moi eval ghi baseline n-a vi round nay khong do lai. Lenh suite xanh ca hai phia la regression-guard binh thuong.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1-4: xem lich su round truoc trong cac ban evidence da luu; round 4 PASS ben may tren 6c5f82ff, sua trong hop dong.
Round 5: E1, E3, E4, E6, E9 chay lai va xanh; E2, E5, E7, E8 mang tu round 4 (delta khong cham paths cua eval); E7j chua duoc nguoi quyet nen verdict PENDING-JUDGMENT.
