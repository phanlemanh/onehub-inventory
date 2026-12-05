---
schema_version: 2
feature_slug: bo-thu-dang-nhap-duoi-tran
verdict: REJECT
failed_evals: ["E6","E9b"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ef296200a099a65b7c7f6524c8b8f02305be4a5e
human_signoff:
---

# Evidence Report: bo-thu-dang-nhap-duoi-tran

Round 2. Hai eval hỏng: E6 và E9b. Các eval E1, E3, E4, E5, E8, E9a mang từ round 1 (delta không chạm paths của chúng). E11 là mục judgment, đề xuất của panel là PASS, chờ người điền human_override.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 1) |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS (mang từ vòng 1) |
| E4 | AC-4 | script | PASS (mang từ vòng 1) |
| E5 | AC-5 | script | PASS (mang từ vòng 1) |
| E6 | AC-6 | script | REJECT |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS (mang từ vòng 1) |
| E9a | AC-9 | script | PASS (mang từ vòng 1) |
| E9b | AC-9 | script | REJECT |
| E10 | AC-10 | script | PASS |
| E11 | AC-10 | judgment | đề xuất PASS, chờ người (human_override trống) |

## Evidence

- eval: E1
  run_id: minted-bo-thu-dang-nhap-duoi-tran-E1-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/bo-thu-dang-nhap-duoi-tran/rang/vitest.sh
  verified_at: 2026-12-05T17:16:23Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-bo-thu-dang-nhap-duoi-tran-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-thu-dang-nhap-duoi-tran/rang/hai-chieu.sh
  verified_at: 2026-12-05T18:49:31Z
  output: |
    hai-chieu: E2 ok (good run green, every break red with its line)

- eval: E3
  run_id: minted-bo-thu-dang-nhap-duoi-tran-E3-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/bo-thu-dang-nhap-duoi-tran/rang/vitest.sh
  verified_at: 2026-12-05T17:16:23Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-bo-thu-dang-nhap-duoi-tran-E4-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/bo-thu-dang-nhap-duoi-tran/rang/vitest.sh
  verified_at: 2026-12-05T17:16:23Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-bo-thu-dang-nhap-duoi-tran-E5-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/bo-thu-dang-nhap-duoi-tran/rang/vitest.sh
  verified_at: 2026-12-05T17:16:23Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6
  run_id: 47543455942
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/bo-thu-dang-nhap-duoi-tran/rang/hai-chieu.sh
  verified_at: 2026-12-05T18:49:31Z
  output: |
    lượt 47543455942 (commit c77e7214, lần 1) · nền: 65 phút (run 47522724112)
    e2e-db-phan (cach-ly-bai-db) bắt đầu + 7.0′ dài 13.3′ success; e2e-db bắt đầu + 20.3′ dài 0.3′ success
    HEAD ef296200 differs from the run's commit only in _acceptance/ (11 files)
    1W-6 HONG: red shows after 20.3 min (> 20): e2e-db-phan (cach-ly-bai-db)
    hai-chieu: good run HONG — «1W-6 ok:» not printed: node _acceptance/bo-thu-dang-nhap-duoi-tran/rang/do-luot.mjs
    1W-6 HONG: HEAD differs from the run's commit outside the record: run 47543455942 is of c77e7214, HEAD ef296200 also changes db/scripts/ci-db.sh
    hai-chieu: E6 HONG

- eval: E7
  run_id: 47540196920
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-thu-dang-nhap-duoi-tran/rang/hai-chieu.sh
  verified_at: 2026-12-05T18:49:31Z
  output: |
    hai-chieu: E7 ok (good run green, every break red with its line)

- eval: E8
  run_id: minted-bo-thu-dang-nhap-duoi-tran-E8-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/bo-thu-dang-nhap-duoi-tran/rang/vitest.sh
  verified_at: 2026-12-05T17:16:23Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9a
  run_id: minted-bo-thu-dang-nhap-duoi-tran-E9a-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/bo-thu-dang-nhap-duoi-tran/rang/vitest.sh
  verified_at: 2026-12-05T17:16:23Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9b
  run_id: minted-bo-thu-dang-nhap-duoi-tran-E9b-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/bo-thu-dang-nhap-duoi-tran/rang/bai-do-that.sh
  verified_at: 2026-12-05T18:49:31Z
  output: |
    npx playwright test -c playwright.db.config.ts --project=414 tests/e2e-db/dang-nhap-bao-thieu-ma.spec.ts:125
    1W-9b HONG: the command lists 1 tests

- eval: E10
  run_id: minted-bo-thu-dang-nhap-duoi-tran-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-thu-dang-nhap-duoi-tran/rang/hai-chieu.sh
  verified_at: 2026-12-05T18:49:31Z
  output: |
    hai-chieu: E10 ok (good run green, every break red with its line)

### Judgment

- eval: E11
  judged_by: panel 3 lens (domain-correctness, operational-feasibility, spec-alignment)
  proposal: PASS
  rationale: |
    - domain-correctness: PASS — Cả hai tệp chỉ import từ `node:` và không có tên nào của Inventory. `red_list.mjs` nhận thư mục hoặc tệp báo cáo qua đối số, đọc báo cáo JSON chuẩn của Playwright và Vitest. `fetch_run.mjs` nhận số lượt, mẫu tên tạo phẩm và thư mục tải về qua đối số, gọi `gh run download` theo kho hiện tại, và chỉ có `RERUN_RED_GH` để thay đường dẫn `gh`. Khớp mục «Tách phần chung và phần riêng» của thiết kế; các điều riêng nằm ở `ci-db.sh`, `bai-do.sh` và `ci.yml`.
    - operational-feasibility: PASS — Hai tệp chỉ nhập từ `node:`. Mọi điều riêng đi vào bằng đối số, không có gì viết cứng. Định dạng báo cáo JSON của Playwright và Vitest là chuẩn chung, và `gh run download` tự suy ra kho từ thư mục hiện tại. Còn hai điểm nhỏ không cản việc dùng nguyên văn: chuỗi usage nhắc đường dẫn `tools/rerun_red/`, và `fetch_run.mjs` coi thư mục đích có sẵn nội dung là đã tải được.
    - spec-alignment: PASS — Cả hai tệp chỉ import từ node:, không có tên nào của Inventory. fetch_run.mjs chỉ gọi `gh run download`, dùng được ở mọi kho GitHub Actions. red_list.mjs đọc báo cáo JSON chuẩn nên không mang tên tạo phẩm hay số lượt nào. Phần riêng (khổ màn hình, tên báo cáo, ánh xạ lệnh chạy lại) nằm ở ci-db.sh và bai-do.sh, ngoài hai tệp này.
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bo-thu-dang-nhap-duoi-tran-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-05T18:49:31Z

- cmd: npm run build
  run_id: minted-bo-thu-dang-nhap-duoi-tran-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-05T18:49:31Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bo-thu-dang-nhap-duoi-tran-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-05T18:49:31Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline): không có. Mọi field baseline của round này ghi n-a vì baseline không đo lại.

Lệnh fail không gắn eval: không có. Hai lệnh hỏng đều gắn eval: `bash _acceptance/bo-thu-dang-nhap-duoi-tran/rang/hai-chieu.sh E6` (E6) và `bash _acceptance/bo-thu-dang-nhap-duoi-tran/rang/bai-do-that.sh` (E9b).

## Variance

none — mọi eval đều chạy một lần, không có eval nhiều lượt.

## Iterations

Round 1: E6 và E9b hỏng (vòng S4 thứ nhất của hàng 1w) — E6 đo nhầm một lượt PR mà các phần e2e-db-phan bị bỏ qua; E9b chưa đọc được bài đỏ thật của một lượt không chạy lại. Trả về phần thực hiện.
Round 2: E6 và E9b vẫn hỏng. E6: lượt xanh đo được là c77e7214, HEAD ef296200 còn đổi cả db/scripts/ci-db.sh ngoài thư mục ghi nhận, phần cach-ly-bai-db xong ở phút 20.3 (quá mốc 20), và không lượt nào đã xong của nhánh đo đúng mã ở HEAD. E9b: lệnh in ra liệt kê 1 bài khi chạy lại ở HEAD. E2, E7, E10 đạt; E1, E3, E4, E5, E8, E9a mang từ round 1.
