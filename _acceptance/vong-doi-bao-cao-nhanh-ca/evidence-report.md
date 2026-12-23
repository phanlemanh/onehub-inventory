---
schema_version: 2
feature_slug: vong-doi-bao-cao-nhanh-ca
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b42ff25107e6d1a5c4db575ff304a49c0ecb927c
human_signoff: Phan Le Manh 2026-12-22
---

# Evidence Report: vong-doi-bao-cao-nhanh-ca

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-vong-doi-bao-cao-nhanh-ca-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/vong-doi-bao-cao-nhanh-ca/rang/so-dau-ra.mjs
  verified_at: 2026-12-22T03:28:05Z
  output: |
    so-dau-ra: đối chứng đỏ đúng — used_files chỉ giữ tệp đầu: lệch buttons --json (đối chứng) — stdout dòng 89: «        "setFeeSchedule",» ≠ «        "addCompanyLayer",»

    __EXIT=0

- eval: E2
  run_id: minted-vong-doi-bao-cao-nhanh-ca-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/vong-doi-bao-cao-nhanh-ca/rang/dem-doc.mjs
  verified_at: 2026-12-22T03:28:05Z
  output: |
    dem-doc: đối chứng 2973a26ac: src/components/templates/frame-copy.ts đọc 141 lần (7461 lần đọc trên 298 tệp)

    __EXIT=0

- eval: E3
  run_id: minted-vong-doi-bao-cao-nhanh-ca-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/vong-doi-bao-cao-nhanh-ca/rang/do-gio.mjs
  verified_at: 2026-12-22T03:28:05Z
  output: |
    do-gio: tỉ lệ 0.41 (trần 0.6; trên Studio ≈ 1.46 s)

    __EXIT=0

- eval: E4
  run_id: minted-vong-doi-bao-cao-nhanh-ca-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/vong-doi-bao-cao-nhanh-ca/rang/kiem-diff.mjs
  verified_at: 2026-12-22T03:28:05Z
  output: |
    kiem-diff: 19 tệp đổi, đều trong vùng; trần 20 giây không đổi

    __EXIT=0

- eval: E5
  run_id: minted-vong-doi-bao-cao-nhanh-ca-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/vong-doi-bao-cao-nhanh-ca/rang/ca-bao-cao.mjs
  verified_at: 2026-12-22T03:28:05Z
  output: |
    ca-bao-cao: ba ca chậm nhất: the report lists each cell with its roles and never fails 2599 ms; every user screen and the App Shell list what they show; the real repository is green 2124 ms; control: pointing at Member, whose edit is a

    __EXIT=0

- eval: E6
  run_id: minted-vong-doi-bao-cao-nhanh-ca-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-22T03:28:05Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-vong-doi-bao-cao-nhanh-ca-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-22T03:28:05Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-vong-doi-bao-cao-nhanh-ca-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-22T03:28:05Z

## Known limits

- AC-5 (đề xuất ghi trong hợp đồng): chiều đỏ của phép soát này không tái tạo được trên máy chấm, chỉ máy CI chậm mới đẩy ca lên 19,5 s. AC-2 và AC-3 là thước phân biệt.

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi nhận xanh trên cả nhánh lẫn baseline. Lưu ý: vòng này không eval nào đo được baseline (tất cả là n-a), nên không kết luận được rằng các eval đỏ trên code cũ. Đối chứng đỏ chạy ngay trong lượt của E1 và E2 có hiện ở phần output trên.

### Baseline khong do

- node _acceptance/vong-doi-bao-cao-nhanh-ca/rang/so-dau-ra.mjs: bo qua baseline: tep _acceptance/vong-doi-bao-cao-nhanh-ca/rang/so-dau-ra.mjs co o cay dang kiem nhung chua co o merge-base 2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/vong-doi-bao-cao-nhanh-ca/rang/dem-doc.mjs: bo qua baseline: tep _acceptance/vong-doi-bao-cao-nhanh-ca/rang/dem-doc.mjs co o cay dang kiem nhung chua co o merge-base 2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/vong-doi-bao-cao-nhanh-ca/rang/do-gio.mjs: bo qua baseline: tep _acceptance/vong-doi-bao-cao-nhanh-ca/rang/do-gio.mjs co o cay dang kiem nhung chua co o merge-base 2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/vong-doi-bao-cao-nhanh-ca/rang/kiem-diff.mjs: bo qua baseline: tep _acceptance/vong-doi-bao-cao-nhanh-ca/rang/kiem-diff.mjs co o cay dang kiem nhung chua co o merge-base 2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/vong-doi-bao-cao-nhanh-ca/rang/ca-bao-cao.mjs: bo qua baseline: tep _acceptance/vong-doi-bao-cao-nhanh-ca/rang/ca-bao-cao.mjs co o cay dang kiem nhung chua co o merge-base 2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 đến E6 đều đạt; npm run build và make e2e xanh. Trước đó, lượt chấm lúc 03:00Z ngày 22/12 bị dừng trước khi có kết luận; hai phép đo được siết và cách khai lệnh được sửa, mã công cụ không đổi (sổ quyết định, d-20261222T032706Z-13). Giá trị verified_at ở trên là giờ mở lượt chấm, không phải giờ xong của từng lệnh.

## Số đo trên máy CI

PR #400, job `quick` ở đúng commit 804c8abee: ca «the report lists each cell with its roles and never fails» xong trong
4198 ms, cả bộ 10.838 ca xanh. Trên main d2639df8a cùng ca ấy đỏ hai lượt liền, 22,0 s và 20,9 s; ở chín lượt CI khác từ
trưa 21/12 nó mất 8,6–16,8 s. Đây là số của một lượt CI, ngoài các phép đo của hợp đồng.

## Lượt chấm không tính vòng

Lượt mở lúc 03:00Z ngày 22/12 (wf_3207ffe0-296, đỉnh 43451f95f) dừng lúc 03:24Z, không ra kết luận và không ghi
round-tally: E1–E5 trả mã 127 vì `cmd` trong evals.yaml nằm trong nháy kép. Trước đó một lượt mở lúc 01:48Z
(wf_60e9a9d7-b8c) dừng sau dưới một phút để nhường Studio cho lượt ghim #374. Dòng sổ `d-20261222T032706Z-13`.

### Re-pin lần 1 — 2026-12-22, do gop main 40202dc63 (#394, #401)
run_id: repin-20261222T045534Z-63337
sha: b42ff25107e6d1a5c4db575ff304a49c0ecb927c · suites: 3 lệnh exit 0 · evals: 6/6 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (vùng bị chạm: _acceptance/nap-tep-chon-tep-ro/decisions.jsonl), E2 (vùng bị chạm: design/intake/chon-tep.yaml), E3 (vùng bị chạm: design/intake/chon-tep.yaml), E4 (vùng bị chạm: _acceptance/nap-tep-chon-tep-ro/card-plain.json), E5 (vùng bị chạm: _acceptance/nap-tep-chon-tep-ro/decisions.jsonl), E6 (lệnh trùng một suite chung — suite luôn chạy)
