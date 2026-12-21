---
schema_version: 2
feature_slug: nap-tep-chon-tep-ro
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f89481a6a1853a95db7244ac35afb2bb95cf9891
human_signoff:
---

# Evidence Report: nap-tep-chon-tep-ro

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-7 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-4 | test | PASS |
| E4 | AC-7 | ui-check | PASS |
| E5 | AC-10 | test | PASS |
| E6 | AC-9 | judgment | PASS |
| E7 | AC-4 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-chon-tep-ro-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-chon-tep-ro/rang/chay.sh
  verified_at: 2026-12-21T19:26:36Z
  output: |
    bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh E1
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-chon-tep-ro-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-chon-tep-ro/rang/chay.sh
  verified_at: 2026-12-21T19:26:36Z
  output: |
    bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh E2
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-chon-tep-ro-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-chon-tep-ro/rang/chay.sh
  verified_at: 2026-12-21T19:26:36Z
  output: |
    6 passed (37.4s)
    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-chon-tep-ro-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-21T19:26:36Z
  screenshot: evidence/E4-step1.png
  observed: |
    Step1 (e4-1, 1440): step 1 «Chọn tệp» of the 5-step stepper is active. A dashed drop zone reads «Kéo tệp vào đây», the hint «.xlsx hoặc .csv, tối đa 10 MB và 5.000 dòng. Google Sheet: Tệp → Tải xuống.», and a blue «Chọn tệp» button. There is no file row and no preview table. «Tiếp» is at bottom right.
    Step2 (e4-2): header shows «nhieu-cot.csv · 15 dòng». The file row shows nhieu-cot.csv, «.csv · 4 KB», and an «Đổi tệp» button. Under «Đọc từ tệp» is the line «Máy lấy dòng có huy hiệu làm dòng tiêu đề…». The quick preview table has column letters Dòng, A..H and a «Tiêu đề» column, with row numbers 1,3,4..11 (row 2 skipped). Row 1 is «Bảng hàng dự án…». Row 3 has a «Dòng tiêu đề» badge, with an «(trống)» badge over column F. Row 7 has a «#REF!» badge in column E. The table scrolls horizontally. Under the table are notes: «Cột F chưa có tên (ô tiêu đề trống) — ở bước Ghép cột, cột này hiện là «Cột 6»…»; «Cột V chưa có tên (ô tiêu đề ghi «Column 22») — … hiện là «Column 22»…»; «#REF! · 1 ô — công thức trỏ tới một ô hay một trang đã bị xoá.»; «#N/A · 1 ô — …»; «#VALUE! · 4 ô — …»; and a closing three-sentence grey note: «Đây là lỗi trong tệp, không phải lỗi của sàn hay quyền của bạn. Máy để trống các ô này ở hàng nạp vào và giữ chữ gốc trong lần nạp tệp. Muốn có giá trị, bạn sửa trong Excel rồi chọn lại tệp.» Notes use product labels, with no technical terms.
    Step3 (e4-3): header shows «gon.xlsx · 3 dòng». The file row stays visible with gon.xlsx, «.xlsx · 3 KB», and «Đổi tệp». Sheet tabs show «Bảng hàng · 3 dòng» (selected), «Ghi chú · 0 dòng» and «Đã bán · 1 dòng». The preview table has columns A–E (Mã căn, Toà, Giá chào, Trạng thái, Ngày check), «Dòng tiêu đề» on row 1, and data rows S1.01-0905, S1.01-0906 and SA5-12.08. There are no error notes, since the file has no error cells.
    All three images match the expected description, and every answer can be read from the images.
  network_observed: n-a (driver)

- eval: E5
  run_id: minted-nap-tep-chon-tep-ro-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-chon-tep-ro/rang/chay.sh
  verified_at: 2026-12-21T19:26:36Z
  output: |
    bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh E5
    __EXIT=0

- eval: E6
  judged_by: judge panel (3 lenses, fresh context)
  verdict: PASS
  rationale: Ba góc nhìn đều chấm đạt. Câu chung nói đúng ba ý, bảy câu nghĩa khớp lỗi bảng tính và viết bằng lời thường, các nhãn lấy qua label() từ labels.yaml.
  votes:
    - domain-correctness: PASS — Câu chung nói đúng ba ý (lỗi trong tệp không phải của sàn hay quyền của bạn; máy để trống ô và giữ chữ gốc; sửa trong Excel rồi chọn lại tệp). Các nhãn Company, Listing, ImportRun lấy qua label() từ labels.yaml (Sàn, Hàng, Lần nạp tệp). Bảy câu nghĩa khớp đúng lỗi bảng tính tương ứng, viết bằng lời thường, có chữ «trong Excel» để người không rành Excel nhận ra đó là lỗi của tệp. Câu 2 ghép hai việc bằng «và» và hơi dài, nhưng đó là hai nửa của cùng một ý (máy xử lý ô lỗi thế nào), nên không phạm luật «mỗi câu một ý».
    - operational-feasibility: PASS — Bảy câu nghĩa trong file-words.ts khớp nghĩa lỗi Excel tương ứng và dùng lời thường, mỗi dòng một ý. Câu chung gồm ba câu, đúng ba điều đề bài nêu: lỗi của tệp chứ không phải của sàn hay quyền; máy để trống ô và giữ chữ gốc; sửa trong Excel rồi chọn lại tệp. Các từ «sàn», «hàng», «lần nạp tệp» lấy qua label() từ Company, Listing, ImportRun trong labels.yaml. Điểm yếu nhỏ: nghĩa của #NULL! («giao của hai vùng ô») hơi chuyên, nhưng vẫn đủ để người đọc hiểu đây là lỗi công thức trong tệp.
    - spec-alignment: PASS — Câu chung errorsWhy gồm đúng ba câu, mỗi câu một ý: lỗi trong tệp không phải của sàn hay quyền; máy để trống ô và giữ chữ gốc; muốn có giá trị thì sửa trong Excel rồi chọn lại tệp. Ba nhãn lấy qua label() là Company→«sàn», Listing→«hàng», ImportRun→«lần nạp tệp», khớp labels.yaml. Bảy câu nghĩa của chữ lỗi đúng với lỗi Excel tương ứng và viết bằng lời thường, không dùng nhãn kỹ thuật. Chữ «chỗ giao của hai vùng ô» ở #NULL! hơi chuyên, và «hàng» là nhãn Listing có thể gần nghĩa với «dòng». Cả hai chưa đủ để chấm bại.
  required_evidence:
    - (judge không nêu bằng-chứng-thiếu)
  human_override:  # chi nguoi ghi

- eval: E7
  run_id: minted-nap-tep-chon-tep-ro-E7-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T19:26:36Z
  output: |
    5 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-chon-tep-ro-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-21T19:26:36Z

- cmd: npm run build
  run_id: minted-nap-tep-chon-tep-ro-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-21T19:26:36Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-chon-tep-ro-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-21T19:26:36Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên bản chạy lẫn baseline), chỉ chứng minh khung chạy:

- E7 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh cả hai phía, giữ như phép chặn hồi quy có chủ ý cho khuôn nhóm luong-nhieu-buoc.

Baseline khong do:

- bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-chon-tep-ro/rang/chay.sh co o cay dang kiem nhung chua co o merge-base edf082db99d3f0766155d7c5f420fa3e72bb10cd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-chon-tep-ro/rang/chay.sh co o cay dang kiem nhung chua co o merge-base edf082db99d3f0766155d7c5f420fa3e72bb10cd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-chon-tep-ro/rang/chay.sh co o cay dang kiem nhung chua co o merge-base edf082db99d3f0766155d7c5f420fa3e72bb10cd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-chon-tep-ro/rang/chay.sh co o cay dang kiem nhung chua co o merge-base edf082db99d3f0766155d7c5f420fa3e72bb10cd — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E5 failed — chạy danh sách ba bài chọn tay thay vì mọi bài màn của Nạp tệp. Returned to implementation.
Round 2: mọi eval máy xanh, E5 chạy theo mẫu tên tệp; E6 do hội đồng chấm đạt; sửa câu giải thích ô lỗi và chụp lại ảnh E4. PASS.
