---
schema_version: 2
feature_slug: do-hoan-tac-lon-het-may-rui
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d972921faa5c07067a3ad847c92b057fbf647597
human_signoff: Phan Le Manh 2026-12-23
---

# Evidence Report: do-hoan-tac-lon-het-may-rui

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-4 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-do-hoan-tac-lon-het-may-rui-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh
  verified_at: 2026-12-22T16:32:03Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E2
  run_id: minted-do-hoan-tac-lon-het-may-rui-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh
  verified_at: 2026-12-22T16:32:03Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E3
  run_id: r1-l3-1-20261222163203
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh
  verified_at: 2026-12-22T16:32:03Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E4
  run_id: r1-l4-1-20261222163203
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh
  verified_at: 2026-12-22T16:32:03Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E5
  run_id: r1-l5-1-20261222163203
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh
  verified_at: 2026-12-22T16:32:03Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E6
  run_id: minted-do-hoan-tac-lon-het-may-rui-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh
  verified_at: 2026-12-22T16:32:03Z
  output: |
    E6: đạt

    __EXIT=0

- eval: E7
  run_id: minted-do-hoan-tac-lon-het-may-rui-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh
  verified_at: 2026-12-22T16:32:03Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-do-hoan-tac-lon-het-may-rui-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-22T16:32:03Z

- cmd: npm run build
  run_id: minted-do-hoan-tac-lon-het-may-rui-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-22T16:32:03Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-do-hoan-tac-lon-het-may-rui-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-22T16:32:03Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi nhận là xanh cả trên HEAD lẫn baseline. Baseline không đo cho eval nào (n-a), nên bước A/B vòng này không cho bằng chứng rằng eval đỏ trên mã cũ.

Baseline không đo

- bash _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh E1: bo qua baseline: tep _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh E2: bo qua baseline: tep _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh E3: bo qua baseline: tep _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh E4: bo qua baseline: tep _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh E5: bo qua baseline: tep _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh E6: bo qua baseline: tep _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh E7: bo qua baseline: tep _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 đến E7 và ba lệnh suite đều đạt. Ghi chú về bằng chứng: phần output lưu lại của mỗi eval chỉ là đoạn đuôi ở trên, không chứa các con số mà eval được yêu cầu in ra; verified_at lấy theo dấu giờ trong run_id của vòng, không đo riêng từng eval.

## Số đo của lượt chấm này

Phần output ở trên chỉ giữ đoạn đuôi. Các số dưới đây chép từ nhật ký của chính lượt chấm (mã 20261222163203, commit
8af845398, Mini M6), không phải từ lượt chạy thử.

| Eval | Chiều xanh | Chiều đỏ |
|---|---|---|
| E1 | 0 dòng đọc ở cả bốn trạng thái: 400 và 2.000 tin có sẵn, thống kê trống và vừa làm mới | bỏ chỉ mục của 071: 80.000 · 80.000 · 400.000 · 400.000 dòng |
| E2 | 4 ca khớp hai bản chụp | bỏ điều kiện «còn tin khác»: K2-S-P4; bỏ điều kiện «đã khớp danh mục»: K2-S-P5 |
| E3 | 25 câu lệnh ở cả chín lượt | mã cũ gỡ từng căn: 1.624 câu so với 424 |
| E4 | ba lần liền xanh trên cơ sở mới, tỉ lệ 1,37 · 1,42 · 1,37; 1.600 căn 0,09–0,11 giây | thống kê không được làm mới: gọi tên ba bảng; hạ trần tỉ lệ xuống 1: 1,38 vượt trần |
| E5 | thêm đúng một chỉ mục, 1.933 dòng danh mục không đổi, 064 tới sau được áp đúng một lần, cach-ly 79 ca đạt | 071 kèm một câu grant: gọi tên quyền TRUNCATE trên company_pending_units |
| E6 | đạt trên Studio | hai ca phá gọi đúng tên |
| E7 | phép đo đã ký của `nap-tep-ai-siet-bai-canh` đạt, 6 ca | mã ở 9e3f87bca: 1.600 căn mất 198,16 giây |

`DATABASE_URL= make e2e`: 2.589 ca xanh, 0 ca đỏ, 30,8 phút, hai gác cuối lượt đều 0 dòng.

`verified_at` là dấu giờ mở vòng chấm, không phải giờ xong từng lệnh. Hai việc bỏ trước vòng chấm (đường nền hạ tầng và
lượt thử `make e2e`) có dòng sổ riêng kèm lý do.

### Re-pin lần 1 — 2026-12-25, do main 910d3a40c có 3i, cùng hàng tự khớp, thông báo, cách ly, giá và PR 436
run_id: repin-20261224T231604Z-10059
sha: d972921faa5c07067a3ad847c92b057fbf647597 · suites: 3 lệnh exit 0 · evals: 7/7 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
