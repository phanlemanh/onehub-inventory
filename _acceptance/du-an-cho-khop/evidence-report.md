---
schema_version: 2
feature_slug: du-an-cho-khop
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1a37b972d50813eaa271e7d942e549fc94bcb041
human_signoff:
---

# Evidence Report: du-an-cho-khop

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-2 | test | PASS |
| E5 | AC-3 | test | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-5 | script | PASS |
| E8 | AC-5 | test | PASS |
| E9 | AC-6 | test | PASS |
| E10 | AC-7 | test | PASS |
| E11 | AC-8 | test | PASS |
| E12 | AC-9 | script | PASS |
| E13 | AC-4 | ui-check | PASS |
| E14 | AC-9 | script | PASS |
| E15 | AC-9 | script | PASS |
| E16 | AC-1 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-du-an-cho-khop-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    Duration  98ms (transform 34%, import 32%, tests 29%, worker 5%)

- eval: E2
  run_id: minted-du-an-cho-khop-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    2 passed (30.2s)

- eval: E3
  run_id: minted-du-an-cho-khop-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    Duration  32.35s (tests 100%)

- eval: E4
  run_id: minted-du-an-cho-khop-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    Duration  1.21s (import 41%, tests 27%, environment 17%, transform 15%)

- eval: E5
  run_id: r2-l5-1-20261220191931
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    Duration  21.96s (tests 99%)

- eval: E6
  run_id: minted-du-an-cho-khop-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    2 passed (30.5s)

- eval: E7
  run_id: minted-du-an-cho-khop-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    2 passed (28.3s)

- eval: E8
  run_id: minted-du-an-cho-khop-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    Duration  25.47s (tests 100%)

- eval: E9
  run_id: minted-du-an-cho-khop-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    1 passed (15.2s)

- eval: E10
  run_id: bvmtqvmf3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    mot-luat-ten: 601 files, one rule, one door, the field in modules/company-config/ui/assign-project.tsx, modules/listings/ui/listing-record-edit.tsx, modules/listings/ui/record-parts/draft-unit.tsx

- eval: E11
  run_id: minted-du-an-cho-khop-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    Duration  16.34s (tests 16.34s)

- eval: E12
  run_id: minted-du-an-cho-khop-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    4 passed (30.7s)

- eval: E13
  run_id: minted-du-an-cho-khop-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T19:19:31Z
  screenshot: evidence/E13-step1.png
  observed: |
    Da mo bang Read: phac/so-voi-o-dang-co.jpg, phac/o-du-an.jpg, phac/gan-nhieu-can.jpg va cac anh evidence. (1) o-du-an-chon 1440 sang/360 toi: o 'Du an' cung kieu o Ma can; go 'khu rach' -> popup 'Khu Rach Mau . San tu tao' tren, 'Tao du an <khu rach>' cuoi; doc ro, khong cat. (2) gan-giong 1440 sang/toi, 360 sang/toi: tieu de 'Co phai du an nay?', dong 'Khu Rach Mau . San tu tao', dong cuoi 'Khong phai - tao du an <Khu Rach Mai>' (xuong dong o 360, khong cat). (3) tao 1440 sang/toi, 360 sang/toi: 'Chua co du an <Pho Bien Moi>' + 'Tao du an <Pho Bien Moi>', xuong dong o 360, khong cat. (4) ho-so-xem 1440/360 sang/toi: dong Du an 'Khu Rach Mau' voi dong phu nho 'San tu tao'; chu doc ro hai nen. (5) ho-so-sua 1440/360 sang/toi: o Du an chua 'Khu Rach Mau' cung kieu o Loai hinh/Dien tich/Huong, co 'Khong bat buoc'; nut Thoi/Luu hien du. (6) bang-hang 1440 sang/toi: cot Du an co 'Khu Rach Mau', cay ben trai co '[MAU] Dong Lua Xa...' (cat, da khai bao giong main) va 'Khu Rach Mau'. (7) gan-nhieu-can 1440 sang/toi, 360 sang/toi: hop 'Gan du an' dung cung o Du an, popup 'Khu Rach Mau . San tu tao' / 'Tao du an <khu>'; o 360 dong dau xuong dong, khong cat, khong cuon ngang; popup phu nut Luu/Thoi khi mo (lop noi). (8) ngoai-ten-cay-bi-cat-main-va-dt5-1440: hai ben cat cung vi tri, dung nhu khai bao. Tat ca khop Expected.
  network_observed: n-a (driver)

- eval: E14
  run_id: minted-du-an-cho-khop-E14-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T19:19:31Z
  output: |
    25 tệp giao diện ngoài bản đồ

- eval: E15
  run_id: minted-du-an-cho-khop-E15-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-20T19:19:31Z
  output: |
    (không có dòng lỗi)

- eval: E16
  run_id: minted-du-an-cho-khop-E16-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-20T19:19:31Z
  output: |
    Cùng lệnh với E3: Duration  32.35s (tests 100%)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-du-an-cho-khop-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-20T19:19:31Z

- cmd: npm run build
  run_id: minted-du-an-cho-khop-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-20T19:19:31Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-du-an-cho-khop-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-20T19:19:31Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline): E14, E15. Cả hai là bước chấm thiết kế dùng chung, xanh trên mã cũ; xem như regression-guard có chủ ý hoặc viết lại để khẳng định hành vi mới.

Baseline không đo:
- bash _acceptance/du-an-cho-khop/rang/chay.sh E1: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E2: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E3: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E4: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E5: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E6: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E7: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E8: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E9: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E10: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E11: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-an-cho-khop/rang/chay.sh E12: bo qua baseline: tep _acceptance/du-an-cho-khop/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi

Không có eval dạng judgment nên không có hội đồng chấm nào cho vòng này.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: các lỗi ngoài hợp đồng đã được nêu và xếp ngoài hợp đồng (chi tiết trong review-findings.md); trả về cho phần triển khai.
Round 2: mọi eval máy đều xanh trên bản 1a37b972d50813eaa271e7d942e549fc94bcb041; còn mục nằm ngoài hợp đồng và một phát hiện trong hợp đồng cần người quyết ở Gate 2, nên verdict là PENDING-JUDGMENT.
