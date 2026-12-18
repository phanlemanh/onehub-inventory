---
schema_version: 2
feature_slug: go-thanh-vien
verdict: BLOCKED
failed_evals: ["E2","E7"]
reason: "ui-check:E14 — Thiếu bằng chứng đầu vào: _acceptance/go-thanh-vien/evidence/ chỉ có design-pass/ và reui/; không có thanh-vien-go-*, thanh-vien-go-hop-*, go-con-giu-1440-sang.png, thanh-vien-sau-go-1440-sang.png, nhat-ky-go-1440-sang.png. Ca axe-go-sang-toi chưa chạy với cờ GO_THANH_VIEN_ANH. Dev server 127.0.0.1:3470 không phản hồi (HTTP 000) và không thấy Postgres của dãy."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 445d1191d0f7523c0c42dad8c4b415a90d55b023
human_signoff:
---

# Evidence Report: go-thanh-vien

Bộ test không chạy: eval đỏ E2, E7 (không chạy make check, npm run build, DATABASE_URL= make e2e).

Lệnh fail gắn eval: bash _acceptance/go-thanh-vien/rang/chay.sh E2 (E2) và bash _acceptance/go-thanh-vien/rang/chay.sh E7 (E7). Không có lệnh fail nào không gắn eval.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | FAIL |
| E3 | AC-2 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-4 | script | FAIL |
| E8 | AC-5 | script | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-6 | script | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-7 | script | PASS |
| E13 | AC-8 | script | PASS |
| E14 | AC-1 | ui-check | BLOCKED |
| E15 | AC-1 | script | PASS |
| E16 | AC-1 | script | PASS |
| E17 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-go-thanh-vien-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    ca go-ghi-dong chạy xong, lệnh kết thúc với mã 0

- eval: E2
  run_id: minted-go-thanh-vien-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    4 failed ở bốn khổ [360] [414] [1024] [1440]: tests/e2e-db/go-thanh-vien.spec.ts:192 go-tren-man-thanh-vien
    Dòng 200: expect(count(page)).toHaveText(MEMBERS_COPY.peopleCount(3)) — locator members-frame frame-description không tìm thấy phần tử nào sau 20000ms
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-go-thanh-vien-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    ca go-dong-moi-cua chạy xong, lệnh kết thúc với mã 0

- eval: E4
  run_id: minted-go-thanh-vien-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-go-thanh-vien-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    ca go-khi-con-giu chạy xong, lệnh kết thúc với mã 0

- eval: E6
  run_id: minted-go-thanh-vien-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    ca bien-go chạy xong, lệnh kết thúc với mã 0

- eval: E7
  run_id: minted-go-thanh-vien-E7-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    4 failed ở bốn khổ vai-360 vai-414 vai-1024 vai-1440: tests/e2e-db/may-giu-nut.spec.ts:262 man Thanh vien co nguoi da khoa › hop Go duoc di qua
    Dòng 307: moTrungGui(opened) nhận về 1 lỗi thay vì mảng rỗng: "nut mo trung chu nut gui: Gỡ (Gỡ khỏi sàn / Gỡ)"
    1 passed (40.3s); gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-go-thanh-vien-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    ca go-dong-ban-giao chạy xong, lệnh kết thúc với mã 0

- eval: E9
  run_id: minted-go-thanh-vien-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: minted-go-thanh-vien-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    ca moi-lai-nguoi-da-go chạy xong, lệnh kết thúc với mã 0

- eval: E11
  run_id: minted-go-thanh-vien-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    gac-hydration: 0 canh bao

- eval: E12
  run_id: minted-go-thanh-vien-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    gac-hydration: 0 canh bao

- eval: E13
  run_id: minted-go-thanh-vien-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    bài bảng quyền và ca cach-ly-go chạy xong, lệnh kết thúc với mã 0

- eval: E14
  run_id: minted-go-thanh-vien-E14-r1
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-18T03:30:21Z
  screenshot: (không có — không chụp được khung nào)
  observed: |
    Không có khung nào để mở: thư mục evidence/ chỉ có design-pass/ (15 png cũ) và reui/ (2 png), không có thanh-vien-go-*, thanh-vien-go-hop-*, go-con-giu-1440-sang.png, thanh-vien-sau-go-1440-sang.png, nhat-ky-go-1440-sang.png.
  network_observed: n-a (driver)
  output: |
    Assertion không kiểm được (cannotRun). Dev server 127.0.0.1:3470 không phản hồi (HTTP 000), không thấy Postgres của dãy.
    tests/e2e-db/go-thanh-vien.spec.ts dòng 47: ảnh chỉ ghi vào evidence/ của hồ sơ khi đặt GO_THANH_VIEN_ANH, không thì vào .acceptance-runs/go-thanh-vien/anh (không có). Không ghi gì vào _acceptance/. Không start server nào.

- eval: E15
  run_id: minted-go-thanh-vien-E15-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-thanh-vien/rang/chay.sh
  verified_at: 2026-12-18T03:30:21Z
  output: |
    gac-hydration: 0 canh bao

- eval: E16
  run_id: minted-go-thanh-vien-E16-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T03:30:21Z
  output: |
    7 tệp giao diện ngoài bản đồ

- eval: E17
  run_id: minted-go-thanh-vien-E17-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-18T03:30:21Z
  output: |
    sàn thiết kế không in dòng hex thô nào

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness chứ không phải tính năng; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E16: R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .
- E17: R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .

Baseline khong do
- bash _acceptance/go-thanh-vien/rang/chay.sh E1: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E2: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E3: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E4: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E5: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E6: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E7: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E8: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E9: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E10: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E11: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E12: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E13: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-thanh-vien/rang/chay.sh E15: bo qua baseline: tep _acceptance/go-thanh-vien/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, không có eval nhiều lượt.

## Iterations

Round 1: E2, E7 đỏ (E2: màn Thành viên không hiện khung đếm «3 người trong sàn» ở cả bốn khổ; E7: bài gác nút báo nút mở «Gỡ» trùng chữ nút gửi «Gỡ»); E14 bị chặn vì thiếu ảnh đầu vào và dev server không chạy. Trả về cho khâu triển khai.
