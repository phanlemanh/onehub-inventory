---
schema_version: 2
feature_slug: e2e-main-het-gio
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b7d1124b7ff5e2af1de2cacbfbc50cf62027dcf0
human_signoff: Phan Le Manh 2026-12-12
---

# Evidence Report: e2e-main-het-gio

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | judgment | PASS |

## Evidence

- eval: E1
  run_id: minted-e2e-main-het-gio-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-het-gio/rang/chay.sh
  verified_at: 2026-12-12T03:53:18Z
  output: |
    chay.sh: chiều đỏ 2 (gọi với 0) đỏ đúng: kiem-dong-lop: dongLop nhận số lớp không đếm trước lần bấm: .acceptance-runs/e2e-main-het-gio/nut-cho-do.so0.ts:325

- eval: E2
  run_id: minted-e2e-main-het-gio-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-het-gio/rang/chay.sh
  verified_at: 2026-12-12T03:53:18Z
  output: |
    chay.sh: chiều đỏ 3 (kê tay) đỏ đúng: tập 60 s không đi theo sổ: thêm 1 vai, tăng 0 lượt

- eval: E3
  run_id: minted-e2e-main-het-gio-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-het-gio/rang/chay.sh
  verified_at: 2026-12-12T03:53:18Z
  output: |
    chay.sh: chiều đỏ 2 (bỏ expect) đỏ đúng: kiem-diff: dòng bỏ ngoài phép: expect(ghiProblem(writes)).toBeNull();

- eval: E4
  run_id: bawpxi4t2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-het-gio/rang/chay.sh
  verified_at: 2026-12-12T03:53:18Z
  output: |
    roles|khach|1440  0.9 s  / 30 s

- eval: E5
  run_id: minted-e2e-main-het-gio-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-main-het-gio/rang/chay.sh
  verified_at: 2026-12-12T03:53:18Z
  output: |
    chay.sh: E5 chạy trên dãy cn (cổng 5582), 22 ca xanh, 0 cơ sở cach_ly_% sót

### Judgment

Đề xuất panel: domain-correctness, operational-feasibility, spec-alignment.

- eval: E6
  judged_by: judge panel (fresh context)
  verdict: PASS
  rationale: Cả ba lens cùng cho PASS. Dòng nhật ký nói đủ ba điều (nút chờ đúng lớp của nút mở thay vì lớp đầu tiên; lượt đi quá 20 s trên job e2e của main được 60 s thay vì 30 s; 60 s cho hai ca AC-2 của chuan-hoa-mau để lại cho hàng V-2 của MacBook) và không hứa job xanh hẳn.
  votes:
    - domain-correctness: PASS — Dòng nói đủ ba điều, không sai điều nào; nói rõ nguyên nhân máy job chậm hơn chưa đo nên không hứa main xanh hẳn.
    - operational-feasibility: PASS — Dòng nói đủ ba điều, không nói gì sai; ghi rõ «không chạy lại» và «nguyên nhân máy job chậm hơn chưa đo».
    - spec-alignment: PASS — Dòng nhật ký nói đủ cả ba điều; không có câu nào sai với ba điều và không hứa job xanh hẳn.
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-e2e-main-het-gio-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-12T03:53:18Z

- cmd: npm run build
  run_id: minted-e2e-main-het-gio-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-12T03:53:18Z

- cmd: DATABASE_URL= make e2e
  run_id: bhm403okg
  exit_code: 0
  verified_at: 2026-12-12T03:53:18Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
- bash _acceptance/e2e-main-het-gio/rang/chay.sh E1: bo qua baseline: tep _acceptance/e2e-main-het-gio/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1e55f76b11c3e15c1fd28fdf00adead2ef170f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-main-het-gio/rang/chay.sh E2: bo qua baseline: tep _acceptance/e2e-main-het-gio/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1e55f76b11c3e15c1fd28fdf00adead2ef170f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-main-het-gio/rang/chay.sh E3: bo qua baseline: tep _acceptance/e2e-main-het-gio/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1e55f76b11c3e15c1fd28fdf00adead2ef170f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-main-het-gio/rang/chay.sh E4: bo qua baseline: tep _acceptance/e2e-main-het-gio/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1e55f76b11c3e15c1fd28fdf00adead2ef170f — eval moi, chay tren code cu khong phan biet gi
- E5_DB_LANE=cn E5_DB_PORT=5582 bash _acceptance/e2e-main-het-gio/rang/chay.sh E5: bo qua baseline: tep _acceptance/e2e-main-het-gio/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0b1e55f76b11c3e15c1fd28fdf00adead2ef170f — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval và lệnh suite đều đạt; không eval nào thất bại.

### Re-pin lần 1 — 2026-12-12, do hoá cũ sau gộp: #301 chạm rang/bao-e4.mjs trong khi #288 đã đổi src/** và design/screens/inventory.yaml (CI main 5b7c0926, run 48957445974)
run_id: repin-20261212T131953Z-87103
sha: b7d1124b7ff5e2af1de2cacbfbc50cf62027dcf0 · suites: 3 lệnh exit 0 · evals: 5/5 eval máy đạt kỳ vọng · ngoài làn máy: E6 · AC không có chốt máy: AC-6 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-main-het-gio/rang/bao-e4.mjs), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-main-het-gio/rang/bao-e4.mjs), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-main-het-gio/rang/bao-e4.mjs), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-main-het-gio/rang/bao-e4.mjs), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-main-het-gio/rang/bao-e4.mjs)
