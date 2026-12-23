---
schema_version: 2
feature_slug: nap-tep-co-khong-doc-dung-nghia
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 86f821c288ba31caa0f90323a3a3e828f354ffaa
human_signoff: Phan Le Manh 2026-12-23
---

# Evidence Report: nap-tep-co-khong-doc-dung-nghia

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Vòng 2: mọi eval của hợp đồng và ba lệnh suite đều đạt. Vòng này không ghi phát hiện nào trong hợp đồng. Các mục ngoài hợp đồng chờ người quyết ở Gate 2.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1b | AC-2 | test | PASS |
| E1c | AC-4 | test | PASS |
| E1d | AC-5 | test | PASS |
| E1e | AC-3 | test | PASS |
| E2 | AC-7 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-8 | test | PASS |
| E5 | AC-6 | test | PASS |
| E6 | AC-9 | ui-check | PASS |
| E6b | AC-9 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T15:43:52Z
  output: |
    Duration  921ms (tests 43%, transform 32%, import 25%)
    __EXIT=0

- eval: E1b
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E1b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T15:43:52Z
  output: |
    (cùng lần chạy `chay.sh E1`)
    Duration  921ms (tests 43%, transform 32%, import 25%)
    __EXIT=0

- eval: E1c
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E1c-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T15:43:52Z
  output: |
    (cùng lần chạy `chay.sh E1`)
    Duration  921ms (tests 43%, transform 32%, import 25%)
    __EXIT=0

- eval: E1d
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E1d-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T15:43:52Z
  output: |
    (cùng lần chạy `chay.sh E1`)
    Duration  921ms (tests 43%, transform 32%, import 25%)
    __EXIT=0

- eval: E1e
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E1e-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T15:43:52Z
  output: |
    (cùng lần chạy `chay.sh E1`)
    Duration  921ms (tests 43%, transform 32%, import 25%)
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T15:43:52Z
  output: |
    Duration  1.22s (transform 39%, tests 37%, import 23%)
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T15:43:52Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T15:43:52Z
  output: |
    (cùng lần chạy `chay.sh E3`)
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T15:43:52Z
  output: |
    Duration  12.40s (tests 61%, transform 19%, import 15%, environment 5%)
    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-22T15:43:52Z
  screenshot: evidence/E6-step1.png
  observed: |
    Đã mở cả 4 frame bằng Read. Chụp mới từ mã tại 59092d9e2 (frame cũ trong evidence/ được commit lúc 18:59, mã imports còn sửa tới 20:24 nên không dùng).

    E6-step1.png (1440, sáng): bước 3 «Giá trị và mã», nam-o.csv · 6 dòng. Tiêu đề «Chữ của ô đi vào đâu»; câu «Mỗi ô dưới đây ghi rõ chữ nào vào trường, chữ nào vào ghi chú. Chữ báo đã bán chỉ thành đề xuất.»; dưới đó có dòng «1 ô ghi đã cọc — giữ nguyên chữ trong ghi chú, không thành đề xuất.» (expected không nhắc, không mâu thuẫn). Ba khung: «đã cọc» ở cột Chính chủ có đúng 2 dòng «Chính chủ để trống — ô không ghi có hay không» và ««đã cọc» vào ghi chú»; «chưa cọc» có 2 dòng ««chưa» vào Chính chủ» và ««chưa cọc» vào ghi chú»; «có, chủ đi vắng» có ««có» vào Chính chủ» và ««chủ đi vắng» vào ghi chú». Không khung nào cho «chưa có» và «N/A», không khung rỗng, không tràn ngang.

    E6-step2.png (1440, tối): cùng tiêu đề, câu giải thích, ba khung và sáu dòng như step1, đọc rõ trên nền tối; không khung rỗng, không tràn ngang.

    E6-step3.png (1024, sáng): cùng nội dung; câu giải thích và dòng «Giữ nguyên mã…» xuống dòng trong khung; ba khung đúng sáu dòng; tên sàn thử trên thanh đầu bị rút bằng dấu ba chấm; không khung «chưa có»/«N/A», không khung rỗng, không tràn ngang.

    E6-step4.png (1024, tối): giống step3 ở chế độ tối, đúng chữ, không khung rỗng, không tràn ngang.
  network_observed: unscoped-partial
  output: |
    NETWORK: 338 response, không có requestfailed, console.error, pageerror hay status từ 400 trở lên. Fetch app (login, auth, imports, preview, suggest) đều 200, nhưng ở origin http://127.0.0.1:4294 (server của Playwright), khác dev_server.url 127.0.0.1:3470, nên ghi unscoped-partial (note-only).

    FILE (trong .acceptance-runs/nap-tep-co-khong-doc-dung-nghia/s4-ui/20261222154352/): E6-step1.png (1440 sáng), E6-step2.png (1440 tối), E6-step3.png (1024 sáng), E6-step4.png (1024 tối), E6-dom-1440.json, E6-dom-1024.json, E6-network.txt, E6-network-1440.txt, E6-network-1024.txt.

- eval: E6b
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-E6b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh
  verified_at: 2026-12-22T15:43:52Z
  output: |
    Duration  3.81s (import 37%, transform 33%, environment 18%, tests 12%)
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-22T15:43:52Z

- cmd: npm run build
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-22T15:43:52Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-co-khong-doc-dung-nghia-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-22T15:43:52Z

## Known limits

## Ngoài hợp đồng

Chi tiết và đề xuất ở `review-findings.md`. Người quyết ở Gate 2.

Mới ở vòng này:

- Luật từ có/không nằm ở hai chỗ: `guessColumn` còn dùng `readYesNo`, vốn bỏ dấu (medium)
- Phép quét «every spelling of the bare letters» bỏ sót nhiều từ của lớp nó tuyên (medium)
- Ca «still holds a second answer» xanh cả khi hàm trả null (low)

Mang từ vòng 1, vòng này không chấm lại:

- readYesNo giữ luật cũ, lệch với readYesNoPart; chú thích «same rule» nay sai (r1)
- E5 đếm 15 tệp bài đã ký nhưng không chạy lại hai tệp tests/db (r1)
- Chiều đỏ của E3 không chứng minh lô cuối (r1)
- Ma trận E1 chỉ tự kiểm ba trục, trục tên trường và chữ «bán» chỉ có vài ô lẻ (r1)
- «never read whole» xanh cả khi hàm trả null hoặc sai giá trị (r1)
- «status changed without a person» chỉ loại trừ «Closed» (r1)

## Analyst

carried tu round 1 — baseline khong do lai round nay

none — không eval nào được ghi là xanh trên cả HEAD lẫn baseline. Mọi eval đều mang baseline n-a, nên hồ sơ chưa chứng minh được bằng đối chứng rằng eval nào phân biệt code mới với code cũ.

### Baseline không đo

- Các lệnh `chay.sh E1`, `E2`, `E3`, `E5`, `E6b`: ở vòng 1 tệp `rang/chay.sh` có trên cây đang kiểm nhưng chưa có ở merge-base, nên là eval mới và không chạy trên code cũ.
- Vòng này không đo lại vì `evals.yaml` được coi là không đổi từ lần baseline cuối.

## Variance

none — mỗi lệnh chạy một lần, không có kết quả lẫn.

## Iterations

Round 1: không eval nào đỏ; `DATABASE_URL= make e2e` đỏ một ca (settle.spec.ts, 414) và soát mã nêu bốn lỗi trong hợp đồng (AC-3, AC-5, AC-7). Trả về bước thi công.

Round 2: mọi eval và ba lệnh suite đạt; không có phát hiện trong hợp đồng; thêm ba mục ngoài hợp đồng chờ người quyết.

### Re-pin lần 1 — 2026-12-23, do gộp đầu của #422 (DT-9, d5ad7e77e) vào nhánh sau chữ ký
run_id: repin-20261223T042652Z-74512
sha: 86f821c288ba31caa0f90323a3a3e828f354ffaa · suites: 3 lệnh exit 0 · evals: 10/10 eval máy đạt kỳ vọng · ngoài làn máy: E6 · diff chạm vật đo ngoài làn máy: E6 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (vùng bị chạm: src/modules/imports/imports-http.ts), E1b (vùng bị chạm: src/modules/imports/imports-http.ts), E1c (vùng bị chạm: src/modules/imports/imports-http.ts), E1d (vùng bị chạm: src/modules/imports/imports-http.ts), E1e (vùng bị chạm: src/modules/imports/imports-http.ts), E2 (vùng bị chạm: src/modules/imports/imports-http.ts), E3 (vùng bị chạm: src/modules/imports/imports-http.ts), E4 (vùng bị chạm: src/modules/imports/imports-http.ts), E5 (vùng bị chạm: src/modules/imports/imports-http.ts), E6b (vùng bị chạm: src/modules/imports/imports-http.ts)
