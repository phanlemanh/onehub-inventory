---
schema_version: 2
feature_slug: mot-hop-doi-nguoi-giu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 34a16cb352b08a0eeeb06a37446b9387b7400af3
human_signoff: Manh Phan 2026-12-31
---

# Evidence Report: mot-hop-doi-nguoi-giu

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-1 | ui-check | PASS |
| E4 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-mot-hop-doi-nguoi-giu-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-hop-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-30T18:07:21Z
  output: |
    E1: HEAD xanh, 6 phép phá đỏ đúng chỗ, đúng lời

- eval: E2
  run_id: minted-mot-hop-doi-nguoi-giu-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-hop-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-30T18:07:21Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

- eval: E3
  run_id: minted-mot-hop-doi-nguoi-giu-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-30T18:07:21Z
  screenshot: evidence/E3-step1.png
  observed: |
    Tôi đã mở bằng Read cả 8 ảnh chụp lại trên HEAD 9b5ce7b1e và cả 8 ảnh đã commit trong evidence/.
    Step1 (hộp thư 1440 sáng): đúng một hộp «Đổi người giữ S1.01-0905» giữa nền mờ. Hộp có một viền và một bóng, không có viền hay hộp thứ hai lệch phía sau. Đọc đủ tiêu đề, dòng «Đổi người giữ», «Đầu chủ», «[Tên] D (đang giữ)», nút «Thôi» và «Đổi người giữ», dấu X; không chữ nào bị cắt.
    Step2 (1440 tối): cùng hộp, một viền, chữ đủ.
    Step3 và step4 (1024 sáng, tối): một hộp duy nhất, không lớp thứ hai, chữ trong hộp không bị cắt. Ở nền mờ phía sau, cột hội thoại bị ép rất hẹp nên chữ xuống dòng từng từ; phần này nằm ngoài hộp.
    Step5 và step6 (768 sáng, tối): một hộp, chữ đủ, không bóng lệch. Nền mờ bị panel hồ sơ phủ một phần.
    Step7 và step8 (căn đã xoá 1440 sáng, tối): dưới tin «Để 4 tỷ 1 nhé em» có dòng dấu tích «Đã ghi cho một căn đã xoá: Hạ giá còn 4,1 tỷ · [Tên] D, 01:09». Không chữ nào gạch chân, không có khoảng trống trước dấu hai chấm, dòng không bị cắt. Không có hộp đổi người giữ.
    Ảnh đã commit trong evidence/ cho cùng nội dung; khác tên sàn thử và giờ (01:03, 01:04), nên không trùng byte.
  network_observed: n-a (driver)
  output: |
    Frame đã lưu trong _acceptance/mot-hop-doi-nguoi-giu/evidence/:
    E3-step1.png (hop-thu-1440-light), E3-step2.png (1440-dark), E3-step3.png (1024-light), E3-step4.png (1024-dark),
    E3-step5.png (768-light), E3-step6.png (768-dark), E3-step7.png (can-da-xoa-1440-light), E3-step8.png (can-da-xoa-1440-dark);
    bản theo tên gốc của 8 ảnh và log E3-anh.log.
    Ghi chú ngoài tiêu chí: ở 1024, cột hội thoại phía sau hộp (khi panel hồ sơ mở) rất hẹp; chưa xác định có phải có sẵn từ trước hay không.

- eval: E4
  run_id: minted-mot-hop-doi-nguoi-giu-E4-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-30T18:07:21Z
  output: |
    49 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-mot-hop-doi-nguoi-giu-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-30T18:07:21Z

- cmd: npm run build
  run_id: minted-mot-hop-doi-nguoi-giu-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-30T18:07:21Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-mot-hop-doi-nguoi-giu-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-30T18:07:21Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn đường nền):

- E4 (`node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): phép này chỉ canh bố cục của hồ sơ căn, không phải bằng chứng cho hành vi (đúng như `expected` của nó). Giữ làm lưới hồi quy, hoặc viết lại nếu muốn nó đo hành vi mới.

Baseline khong do:

- bash _acceptance/mot-hop-doi-nguoi-giu/rang/chay.sh E1: bo qua baseline: tep _acceptance/mot-hop-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 4b1b778f53f22d21f0e1f111a270a3e031d1642c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-hop-doi-nguoi-giu/rang/chay.sh E2: bo qua baseline: tep _acceptance/mot-hop-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 4b1b778f53f22d21f0e1f111a270a3e031d1642c — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E2, E3, E4 đạt; make check, npm run build và make e2e xanh. Một phát hiện ngoài hợp đồng nằm trong review-findings.md, chờ người quyết ở Gate 2.

### Re-pin lần 1 — 2026-12-30, do merged #468 and the browser suites of row A; every machine eval runs again
run_id: repin-20261230T223735Z-54115
sha: 34a16cb352b08a0eeeb06a37446b9387b7400af3 · suites: 3 lệnh exit 0 · evals: 3/3 eval máy đạt kỳ vọng · ngoài làn máy: E3 · chập chờn (đỏ lần đầu, đạt khi chạy lại): suite 1/3 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
