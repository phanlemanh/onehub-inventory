---
schema_version: 2
feature_slug: nhap-tep-khi-may-chu-loi
verdict: REJECT
failed_evals: ["E3"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2ec56a3b67483421235368200013b9592e270281
human_signoff:
---

# Evidence Report: nhap-tep-khi-may-chu-loi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-3 | script | PASS |
| E3 | AC-1 | ui-check | FAIL |
| E4 | AC-1 | script | PASS |

Lệnh fail không gắn eval: ui-check:E3 (thuộc eval E3, đã tính ở trên).

## Evidence

- eval: E1
  run_id: minted-nhap-tep-khi-may-chu-loi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh
  verified_at: 2026-12-04T11:24:35Z
  output: |
    bash _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh E1
    1 lần chạy, 1 lần đạt, không phương sai.

- eval: E2
  run_id: minted-nhap-tep-khi-may-chu-loi-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh
  verified_at: 2026-12-04T11:24:35Z
  output: |
    2 passed (16.3s)

- eval: E3
  run_id: minted-nhap-tep-khi-may-chu-loi-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-04T11:24:35Z
  screenshot: evidence/E3-step1.png
  observed: |
    E3-step1 (may-chu-loi 1024 sáng): thanh 5 bước, bước 4 «Xem trước» đang chọn; dưới «Nhập cho Đầu chủ nào?» là câu «Chưa tải được danh sách đầu chủ — lỗi máy chủ. Bấm Thử lại; các bước đã làm không mất.» cạnh nút viền «Thử lại»; số dấu 14/0/1/0 và chân bước còn nguyên; không ô chọn trống. Khớp.
    E3-step2 (1440 tối) và E3-step3/4 (mat-mang, sáng và tối): cùng cấu trúc, câu «… — mất kết nối mạng. Kết nối lại rồi bấm Thử lại; …» đọc rõ, có nút «Thử lại», không ô chọn trống. Khớp.
    E3-step5 (thu-lai-xong 1440 sáng): ô chọn «Nhập cho Đầu chủ nào?» đúng chỗ câu lỗi cũ và câu lỗi tải đã mất, NHƯNG nhãn và viền ô chọn màu đỏ kèm câu đỏ «Chưa chọn đầu chủ — bạn chọn người giữ các căn này rồi bấm lại.» Trái với «không câu lỗi nào» nên E3 không đạt.
  network_observed: n-a (driver)

- eval: E4
  run_id: minted-nhap-tep-khi-may-chu-loi-E4-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T11:24:35Z
  output: |
    1 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nhap-tep-khi-may-chu-loi-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-04T11:24:35Z

- cmd: npm run build
  run_id: minted-nhap-tep-khi-may-chu-loi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-04T11:24:35Z

- cmd: DATABASE_URL= make e2e
  run_id: bqz8n58u0
  exit_code: 0
  verified_at: 2026-12-04T11:24:35Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline):
- E4 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): xanh trên baseline, chỉ chứng minh bộ kiểm chứ không chứng minh tính năng; nên viết lại để khẳng định hành vi mới hoặc xác nhận là regression-guard có chủ ý.

Baseline không đo:
- bash _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh E1: bo qua baseline: tep _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e85bda8941bb9f774191bd0dc9b43182da3846ef — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh E2: bo qua baseline: tep _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e85bda8941bb9f774191bd0dc9b43182da3846ef — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E3 failed — ảnh thu-lai-xong-1440-sang vẫn hiện câu đỏ «Chưa chọn đầu chủ» sau khi Thử lại thành công, trái với «không câu lỗi nào». Cách sửa: chụp lại ảnh sau khi sửa lỗi dư `applyPressed`, hoặc đổi kỳ vọng thành «không câu lỗi tải». Returned to implementation.
