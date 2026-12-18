---
schema_version: 2
feature_slug: dong-hop-xoa-ca-lop
verdict: REJECT
failed_evals: [E6]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fdf175eecdd2b671c26e4b90b135f00e84b5dd21
human_signoff:
---

# Evidence Report: dong-hop-xoa-ca-lop

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

bo test khong chay: eval do E6

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | REJECT |
| E7 | AC-7 | script | PASS |
| E7d | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-1 | script | PASS |
| E14 | AC-2 | script | PASS |
| E15 | AC-3 | script | PASS |
| E17 | AC-5 | script | PASS |
| E18 | AC-4 | script | PASS |
| E11 | AC-10 | ui-check | PASS |
| E12 | AC-10 | script | PASS |
| E13 | AC-10 | script | PASS |
| E16 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-dong-hop-xoa-ca-lop-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    dem-ca: 22 ca đạt ở src/modules/contacts/ui/dong-hop-xoa.test.tsx

- eval: E2
  run_id: minted-dong-hop-xoa-ca-lop-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    dem-ca: 22 ca đạt ở src/modules/contacts/ui/dong-hop-xoa.test.tsx

- eval: E3
  run_id: minted-dong-hop-xoa-ca-lop-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    dem-ca: 52 ca đạt ở src/modules/contacts/ui/dong-hop-xoa.test.tsx

- eval: E4
  run_id: minted-dong-hop-xoa-ca-lop-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    dem-ca: 64 ca đạt ở src/modules/contacts/ui/dong-hop-xoa.test.tsx

- eval: E5
  run_id: minted-dong-hop-xoa-ca-lop-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    dem-ca: 68 ca đạt ở src/modules/contacts/ui/dong-hop-xoa.test.tsx

- eval: E6
  run_id: minted-dong-hop-xoa-ca-lop-E6-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    contacts-http.test.ts «hỏi đã xoá chưa»: 4 ca đạt (30 ca khác ở tệp được bỏ qua theo bộ lọc).
    dem-ca: 4 ca đạt ở src/modules/contacts/contacts-http.test.ts
    Bước tests/db: «No test files found» — bộ lọc tests/db/dong-hop-xoa-ca-lop.db.test.ts không khớp tệp nào
    (include: tests/db/**/*.db.test.ts). Lệnh thoát với mã khác 0 ở bước này, nên phần tầng cơ sở dữ liệu
    và e2e-db của E6 không được chạy qua lệnh này.

- eval: E7
  run_id: minted-dong-hop-xoa-ca-lop-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    dem-ca: 6 ca đạt ở tests/dong-hop-xoa-mo-hinh.test.ts

- eval: E7d
  run_id: minted-dong-hop-xoa-ca-lop-E7d-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    GIONG_MAIN · bấm ra ngoài trước khi gửi · chưa gửi — chưa gửi gì: đóng không gửi, không đọc lại — lời hứa 18b

- eval: E8
  run_id: minted-dong-hop-xoa-ca-lop-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    dem-ca: 1 ca đạt ở src/modules/contacts/ui/dong-hop-xoa.test.tsx

- eval: E9
  run_id: minted-dong-hop-xoa-ca-lop-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: minted-dong-hop-xoa-ca-lop-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    gac-hydration: 0 canh bao

- eval: E14
  run_id: minted-dong-hop-xoa-ca-lop-E14-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    gac-hydration: 0 canh bao

- eval: E15
  run_id: minted-dong-hop-xoa-ca-lop-E15-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    gac-hydration: 0 canh bao

- eval: E17
  run_id: minted-dong-hop-xoa-ca-lop-E17-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    gac-hydration: 0 canh bao

- eval: E18
  run_id: minted-dong-hop-xoa-ca-lop-E18-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    gac-hydration: 0 canh bao

- eval: E11
  run_id: 20261218061223
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-18T06:12:23Z
  screenshot: evidence/E11-dong-da-xoa-360-sang.png
  observed: |
    Opened all 20 frames (5 states x 360/1440 x sang/toi): E11-dong-da-xoa, E11-dong-con-nguoi, E11-dong-chua-xoa, E11-dong-chua-ro, E11-hop-chua-ro. The notice after closing reads in full, no ellipsis, no clipping, no overflow, in all 16 notice frames; the «Chưa rõ…» line in the box sits above «Thử lại» / «Thôi» and is legible in light and dark.
    The «còn người» frames show exactly 2 head rows ([Tên] Chủ 35 and [Tên] Chủ 34, footer «2 / 3 dòng») and the notice says «Còn 2 liên hệ…»; caveat: the two head rows are not visibly dimmed in the pixels (code marks them muted). No frame shows two contradicting notices.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-dong-hop-xoa-ca-lop-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh
  verified_at: 2026-12-18T06:12:23Z
  output: |
    gac-hydration: 0 canh bao

- eval: E13
  run_id: minted-dong-hop-xoa-ca-lop-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T06:12:23Z
  output: |
    10 tệp giao diện ngoài bản đồ

- eval: E16
  run_id: minted-dong-hop-xoa-ca-lop-E16-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-18T06:12:23Z
  output: |
    (không in dòng lệch nào)

Lệnh fail không gắn eval: không có. Lệnh duy nhất fail là bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E6, đã gắn với E6.

Bộ test không chạy: eval đỏ E6 (make check, npm run build, DATABASE_URL= make e2e).

## Known limits

## Ngoài hợp đồng

## Analyst

Non-discriminating (xanh ở cả HEAD lẫn baseline):
- E13: lệnh design-floor-khuon xanh trên cả baseline, chỉ là lưới hồi quy cho khuôn nhóm luoi, chưa chứng minh hành vi mới.
- E16: lệnh design-floor-s4 xanh trên cả baseline, chỉ là lưới hồi quy cho sàn thiết kế, chưa chứng minh hành vi mới.

Baseline khong do:
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E1: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E2: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E3: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E4: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E5: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E6: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E7: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E7-do: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E8: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E9: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E10: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E14: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E15: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E17: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E18: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh E12: bo qua baseline: tep _acceptance/dong-hop-xoa-ca-lop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E6 failed — lệnh chay.sh E6 chạy bước tests/db với bộ lọc tests/db/dong-hop-xoa-ca-lop.db.test.ts, tệp ấy không tồn tại nên không có ca nào chạy (phần http 4 ca đạt). Returned to implementation.
