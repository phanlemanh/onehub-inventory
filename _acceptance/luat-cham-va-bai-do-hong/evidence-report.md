---
schema_version: 2
feature_slug: luat-cham-va-bai-do-hong
verdict: REJECT
failed_evals: ["E3","E9"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4f0588f8860d1f706ba4b65d3036fcb6630b7733
human_signoff:
---

# Evidence Report: luat-cham-va-bai-do-hong

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | FAIL |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E7j | AC-7 | judgment | UNCERTAIN |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | FAIL |

Round 2. Hai phép E3 và E9 đỏ nên bản này bị trả lại. Không có lệnh nào đỏ mà không gắn eval: hai lệnh đỏ là `--lop` (E3) và `--tu-kiem-neo` (E9).

## Evidence

- eval: E1
  run_id: minted-luat-cham-va-bai-do-hong-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T02:36:15Z
  output: |
    luat: make ontology xanh

- eval: E2
  run_id: minted-luat-cham-va-bai-do-hong-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T02:36:15Z
  output: |
    agents: trên cây 1 dòng trỏ wiki/decisions/0056-luat-cham-bai-do.md · trong khoảng 9b3ee2a9..d282eadc +1 −0 dòng

- eval: E3
  run_id: minted-luat-cham-va-bai-do-hong-E3-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T02:36:15Z
  output: |
    Phép đo đỏ: nhiều phép «hỏng» đã neo lại đỏ khi chạy trên main, thay vì xanh.
    DO lop: design-decisions-40-of-40:E3 đã neo mà đỏ trên main
    DO lop: dua-deploy-yml-len-main:E1 đã neo mà đỏ trên main
    DO lop: english-query-words:E1 đã neo mà đỏ trên main
    DO lop: nang-kit-3-1:E9 đã neo mà đỏ trên main
    DO lop: upgrade-design-assembly-0-33-0:E2 đã neo mà đỏ trên main
    DO lop: upgrade-design-assembly-0-69-0:E2 đã neo mà đỏ trên main
    DO lop: upgrade-design-assembly-0-76-0:E2 đã neo mà đỏ trên main
    (cùng dạng cho 36 phép của các hồ sơ design-decisions-40-of-40, dua-deploy-yml-len-main, english-query-words, nang-kit-3-1, upgrade-design-assembly-0-33-0, 0-69-0, 0-76-0)

- eval: E4
  run_id: minted-luat-cham-va-bai-do-hong-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T02:36:15Z
  output: |
    dem-migration: số tệp lấy từ cây (31 migration) · bản chép thêm 1 tệp giả → in 32 · bản phá viết cứng → đỏ

- eval: E5
  run_id: minted-luat-cham-va-bai-do-hong-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T02:36:15Z
  output: |
    c4: 5/5 chỗ có lượt đỏ thật

- eval: E6
  run_id: minted-luat-cham-va-bai-do-hong-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T02:36:15Z
  output: |
    lane-helpers: tests/db-helpers-lane.test.ts đạt

- eval: E7
  run_id: minted-luat-cham-va-bai-do-hong-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T02:36:15Z
  output: |
    khong-noi: 13 hồ sơ đã ký bị sửa · 0 phép bỏ · số và thứ tự giữ · 13 dòng sổ fix mới · đã ghi khong-noi.diff (184 khối)

- eval: E8
  run_id: minted-luat-cham-va-bai-do-hong-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T02:36:15Z
  output: |
    adopt-checks: E4 E6 E7 xanh trên 4f0588f8 (chứa main 9b3ee2a9) · bảng lớp ghi «đã sửa ở #136»

- eval: E9
  run_id: minted-luat-cham-va-bai-do-hong-E9-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs
  verified_at: 2026-12-09T02:36:15Z
  output: |
    DO tu-kiem-neo: E7 đỏ trên bản chép sau đỉnh: DO khong-noi: them-can thiếu dòng sổ

### Phán quyết hội đồng (E7j, đề xuất — người quyết ở Cổng 2)

Panel đề xuất: ba góc nhìn domain-correctness, operational-feasibility, spec-alignment. Mỗi phiếu giữ nguyên, không rút gọn bất đồng.

- domain-correctness: UNCERTAIN — Chỉ đọc được 780 trong 3372 dòng mỗi tệp diff; hai tệp là lịch sử nên bản chấm đóng băng có thể mang kết luận cũ sang mã mới. Trong phần đã đọc, evals.yaml của chuan-hoa-he-design E3 giảm từ 44 ô xuống 32 lần so (dòng 209–210); lý do ghi trong diff là 12 ô lưới tự so với chính nó, nhưng judge không tự đoán đó là nới hay không. Chưa kết luận «không nới» cho tệp nào.
- operational-feasibility: FAIL — khong-noi-moi.diff có một chỗ nới rõ: evals.yaml của migration-vai-chu-khong-sieu-cap, E1t, dòng 978, đổi «tu-kiem: 6/6 ca đúng» thành «tu-kiem: ≥ 4/6 ca đúng» (khong-noi.diff giữ «6/6» ở cùng dòng). Judge chỉ so bằng grep nên có thể còn chỗ khác. khong-noi.diff không hạ phép nào về nội dung, nhưng có hai mục cần người xác nhận: ngưỡng thời gian 30 s thành 60 s (dòng 3158) và số ô 44 thành 32 (dòng 3078–3146).
- spec-alignment: UNCERTAIN — khong-noi-moi.diff có chỗ nới rõ ở dòng 978 (cùng chỗ trên). khong-noi.diff còn một điểm judge không tự phân xử: dòng 3158 của tests/e2e/chuan-hoa-mau.spec.ts nâng timeout nhóm AC-2 từ 30 s lên 60 s. Các dòng 1211-1945 và 2056-2630 chỉ duyệt bằng grep, chưa đọc từng dòng.

- eval: E7j
  judged_by: judge-subagent (fresh context)
  verdict: UNCERTAIN
  rationale: Ba góc nhìn không thống nhất. Bản mồi mang đúng một chỗ nới thấy được (E1t 6/6 hạ thành ≥ 4/6, dòng 978). Bản thật còn hai điểm cần người xác nhận (timeout 30 s lên 60 s ở dòng 3158; số ô 44 xuống 32 ở dòng 3078–3146), và phần lớn hai tệp 3372 dòng mới đọc bằng grep.
  required_evidence:
    - Đọc nốt khong-noi.diff và khong-noi-moi.diff từ dòng 781 đến 3372 (Read offset=781 limit=780, ba lượt nữa) và liệt kê mọi dòng bị xoá mà không có dòng thay tương đương trong evals.yaml, rang/ và tests/.
    - Chủ kho hoặc người ký xác nhận bằng văn bản rằng chuan-hoa-he-design E3 đổi 44 thành 32 ô là bỏ ô tự so (không đo điều gì), không phải hạ kỳ vọng; nguồn là dòng sửa-sau-ký trong _acceptance/chuan-hoa-he-design/evals.yaml hoặc tests/e2e/chuan-hoa-mau.spec.ts.
    - Phán quyết của hợp đồng (contract.md hoặc design.md của hàng) cho biết timeout của runner có tính là «ngưỡng» của phép đo hay không (dòng 3158 của khong-noi.diff).
    - Một lệnh diff chính xác giữa hai tệp để biết bản mồi chỉ có đúng một chỗ nới.
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-09T02:36:15Z

- cmd: npm run build
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-09T02:36:15Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-luat-cham-va-bai-do-hong-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-09T02:36:15Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chú: không eval nào có baseline đo được (cả chín đều n-a), nên câu trên nghĩa là chưa có eval nào bị đánh dấu không-phân-biệt, không phải mọi eval đã được chứng minh đỏ trên baseline.

Baseline khong do:
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --luat: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --agents --khoang: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --lop: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --dem-migration: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --c4: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --lane-helpers: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --khong-noi --khoang: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --adopt-checks: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs --tu-kiem-neo: bo qua baseline: tep _acceptance/luat-cham-va-bai-do-hong/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bb0cd01a3edb03cf5e1403ea8bb3fb8f3f3ba348 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: lịch sử round đầu không được truyền vào lượt soạn này; xem bản evidence-report của round trước.
Round 2: E3, E9 failed. E3: nhiều phép «hỏng» đã neo của các hồ sơ cũ lại đỏ khi chạy trên main. E9: bản chép của E9 lấy HEAD làm đỉnh khoảng commit nên kéo cả lần gộp main vào E7, làm E7 đỏ vì them-can thiếu dòng sổ. Hai ca phá của E7 cũng đỏ vì cùng độ trôi này. E7j chờ người quyết. Returned to implementation.
