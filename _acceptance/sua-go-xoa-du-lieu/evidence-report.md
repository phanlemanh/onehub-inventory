---
schema_version: 2
feature_slug: sua-go-xoa-du-lieu
verdict: REJECT
failed_evals: ["E7"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 13c6303f551fc82c531a277873b323000ee3805c
human_signoff:
---

# Evidence Report: sua-go-xoa-du-lieu

Round 9. Verdict REJECT: eval E7 (AC-7, xoá căn) không đạt ở e2e-db 1440. Các eval còn lại đạt.

bo test khong chay: eval do E7 (make check, npm run build không chạy round này).

Lệnh fail không gắn eval: không có. Lệnh fail của E7 là `bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E7`.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | FAIL |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E10U | AC-10 | ui-check | PASS |
| E11 | AC-10 | script | PASS |
| E14 | AC-10 | script | PASS |
| E12 | AC-4 | script | PASS |
| E13 | AC-9 | script | PASS |
| E15 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-sua-go-xoa-du-lieu-E1-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T13:33:06Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-sua-go-xoa-du-lieu-E2-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T13:33:06Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-sua-go-xoa-du-lieu-E3-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T13:33:06Z
  output: |
    dem-ca: 7 ca đạt ở tests/db/sua-go-xoa-du-lieu.db.test.ts

- eval: E4
  run_id: minted-sua-go-xoa-du-lieu-E4-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T13:33:06Z
  output: |
    dem-ca: 2 ca đạt ở tests/sua-go-xoa-du-lieu-mo-hinh.test.ts

- eval: E5
  run_id: minted-sua-go-xoa-du-lieu-E5-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T13:33:06Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-sua-go-xoa-du-lieu-E6-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T13:33:06Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-sua-go-xoa-du-lieu-E7-r9
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T13:33:06Z
  output: |
    Running 4 tests using 1 worker
    3 bài (360, 414, 1024) bị bỏ qua sau khi bài 1440 hỏng; 1 hỏng, 3 skipped
    Bài hỏng: tests/e2e-db/sua-go-xoa-du-lieu.spec.ts:1178 «xoá căn: P removes X2 from its record head … the row leaves/stays in the table» ở 1440
    Dòng 1232: expect(await rowsOf(X2.unit, w.x2)).toBe(0) nhận 1 (mong 0)
    Dòng 1230-1231 trước đó qua: đúng một DELETE mang version, căn khác vẫn còn
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-sua-go-xoa-du-lieu-E8-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T13:33:06Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  run_id: minted-sua-go-xoa-du-lieu-E9-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T13:33:06Z
  output: |
    dem-ca: 2 ca đạt ở tests/sua-go-xoa-du-lieu-mo-hinh.test.ts

- eval: E10
  run_id: minted-sua-go-xoa-du-lieu-E10-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T13:33:06Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E10U
  run_id: minted-sua-go-xoa-du-lieu-E10U-r9
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-16T13:33:06Z
  screenshot: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/jovial-carson-ee4455/.acceptance-runs/sua-go-xoa-du-lieu/s4-ui/20261216133306/E10U-step1.png
  observed: |
    hop-xoa-ten-so-360/1440 (sáng và tối): hộp «Xoá tên và số theo yêu cầu?» có tên và ba số cuối, «Việc này không hoàn tác được.», câu nhắc ghi chú cuộc gọi, ô «Ngày nhận yêu cầu» (16/12/2026), nút «Xoá tên và số» và «Thôi». loi-ngay: ngày 17/12/2026 và dòng đỏ «Ngày nhận yêu cầu không được sau hôm nay.» ngay dưới ô.
    menu-ho-so-mo: «Xoá căn» chữ đỏ là mục cuối sau đường kẻ. hop-xoa-can: «Bạn chắc muốn xoá căn?» kèm hai nút «Xoá căn» và «Thôi». chu-nha-da-xoa: dòng «Xoá theo yêu cầu · Chủ bán» không số, không «Hiện số». hop-sua-chu-nha: khối sửa có «Tên chủ nhà», «Số chủ nhà», «Thêm số», «Thôi», «Lưu», ở hai khổ và hai giao diện. Khớp expected.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-sua-go-xoa-du-lieu-E11-r9
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T13:33:06Z
  output: |
    32 tệp giao diện ngoài bản đồ

- eval: E14
  run_id: minted-sua-go-xoa-du-lieu-E14-r9
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T13:33:06Z
  output: |
    32 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-sua-go-xoa-du-lieu-E12-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T13:33:06Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-sua-go-xoa-du-lieu-E13-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T13:33:06Z
  output: |
    dem-ca: 15 ca đạt ở tests/db/lich-su-muc-thue-phi.db.test.ts

- eval: E15
  run_id: r9-l14-1-20261216133306
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T13:33:06Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 8 — baseline khong do lai round nay (evals.yaml khong doi tu lan baseline cuoi). Field baseline cua tung eval ghi n-a.

Eval khong-phan-biet (carried, lenh dung chung): E11 va E14 chay cung lenh design-floor-khuon; chung la regression-guard co chu y cho khuon giao dien, khong chung minh hanh vi moi.

## Variance

none — moi eval deu chay mot lan, khong co eval nao co pass_rate lẫn lộn; khong co eval flaky.

## Iterations

Round 9: E7 failed — e2e-db 1440 «xoá căn»: sau DELETE hợp lệ, dòng X2 vẫn còn một dòng ở bảng đo của căn (mong không còn dòng nào). Returned to implementation. Lịch sử các round 1-8 nằm trong báo cáo các round trước.
