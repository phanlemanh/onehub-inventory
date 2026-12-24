---
schema_version: 2
feature_slug: bang-hang-du-cot
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 52d77e3219f5f2e6e95a6d7085a66940d2ac4236
human_signoff:
---

# Evidence Report: bang-hang-du-cot

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-9 | script | PASS |
| E12 | AC-1 | script | PASS (mang từ vòng 2) |
| E13 | AC-8 | ui-check | PASS |
| E14 | AC-10 | script | PASS |
| E15 | AC-11 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-du-cot-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  output: |
    dem-ca: đủ 3 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E2
  run_id: minted-bang-hang-du-cot-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  output: |
    dem-ca: đủ 2 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E3
  run_id: minted-bang-hang-du-cot-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  output: |
    dem-ca: đủ 1 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E4
  run_id: minted-bang-hang-du-cot-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  output: |
    dem-ca: đủ 3 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E5
  run_id: minted-bang-hang-du-cot-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  output: |
    dem-ca: đủ 4 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E6
  run_id: minted-bang-hang-du-cot-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  output: |
    dem-ca: đủ 2 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E7
  run_id: minted-bang-hang-du-cot-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  output: |
    dem-ca: đủ 3 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E8
  run_id: minted-bang-hang-du-cot-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  output: |
    dem-ca: đủ mọi ca, không ca nào bỏ qua

    __EXIT=0

- eval: E9
  run_id: minted-bang-hang-du-cot-E9-r3
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-24T10:41:22Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

    __EXIT=0

- eval: E10
  run_id: minted-bang-hang-du-cot-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  output: |
    lượt thật từ 9c899d126, 11 tệp cũ đổi: xanh

    __EXIT=0

- eval: E11
  run_id: minted-bang-hang-du-cot-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  output: |
    dem-ca: đủ mọi ca, không ca nào bỏ qua

    __EXIT=0

- eval: E12
  run_id: minted-bang-hang-du-cot-E12-r2
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-24T08:33:03Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-bang-hang-du-cot-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  screenshot: /Users/manhphan/dev/onehub-inventory/.claude/worktrees/confident-dubinsky-bb9dea/.acceptance-runs/bang-hang-du-cot/s4-ui/20261224104122/E13-step1.png
  observed: |
    step1 (1440 sáng, đầu bảng): Bảng hàng 5 dòng; Căn, Toà, Dự án, Phân khu, Trạng thái, Giá chào, Về tay, Đầu chủ trọn trong màn đầu, Diện tích bị cắt ở mép phải; ba cột mới nằm ngoài, phải cuộn ngang.
    step2 (1440 sáng, cuộn tới ba cột): thứ tự Đầu chủ, Diện tích, Phòng ngủ, Loại hình, Tầng, Hướng; chữ đọc rõ (Căn hộ, Nhà phố, Biệt thự; 15A, —, —, 5, 6; Đông, Đông Bắc, Đông, Tây Nam, Đông Nam). Chấm xám nhỏ ở phía trên trong ô, cách chữ, không đè (15A, Đông, Nhà phố, Biệt thự).
    step3 (lọc Hướng, sáng): danh sách Đông 2, Đông Bắc 1, Đông Nam 1, Tây Nam 1 hiện trọn dưới nút Chọn, không bị cắt hay che; nó phủ lên ô cột Hướng và một phần cột Tầng như popover thường.
    step4 (đã lọc, sáng): chip "Hướng: Đông", "Xoá tất cả", còn S1.01-0501 và 0503, đều ghi Đông, chân bảng "2 / 5 dòng". Cột Hướng lúc này bị mép khung cắt một phần (chữ Đông vẫn đọc được, chấm của cột này nằm ngoài khung).
    step5 (ô Tầng nhà phố, sáng): tooltip đen "Ô đang khoá: Nhà phố không có Tầng." ngay trên ô "—" của S1.01-0502 (ô có viền chọn), có mũi nhọn chỉ vào ô; dễ hiểu; che một phần dòng 1.
    step6 (tối, đầu bảng): như step1 trên nền tối, chữ và nhãn Đang bán đọc rõ.
    step7 (tối, ba cột): cùng thứ tự và giá trị như step2, chấm sáng màu phân biệt được với chữ.
    step8 (tối, danh sách lọc): bốn lựa chọn hiện trọn, đọc rõ. Có vệt khoảng 1px nội dung cuộn lọt giữa cột ghim # và Căn.
    step9 (tối, đã lọc): chip "Hướng: Đông", 2 dòng, "2 / 5 dòng"; cột Hướng bị cắt một phần ở mép phải như step4; vệt 1px như step8.
    step10 (tối, ô Tầng nhà phố): tooltip nền trắng chữ đen cùng câu lý do, ngay trên ô.
    step11 (360 sáng): thẻ căn gồm mã, trạng thái, giá, dự án, diện tích · phòng ngủ, Đầu chủ; không thêm Loại hình, Tầng, Hướng.
    step12 (360 sáng, lọc): ngăn "Lọc", danh sách Đông 2, Đông Bắc 1, Đông Nam 1, Tây Nam 1 hiện trọn trong màn, không bị che.
    step13 (360 sáng, đã lọc): "Lọc (1)", chip "Hướng: Đông", 2 thẻ 0501 và 0503, "2 / 5 dòng"; có tooltip "Lọc (1)" do tiêu điểm bàn phím.
    step14 (360 tối): thẻ như step11 trên nền tối, đọc rõ.
    step15 (360 tối, lọc): danh sách bốn hướng hiện trọn, không bị che.
    step16 (360 tối, đã lọc): 2 thẻ, chip "Hướng: Đông", "2 / 5 dòng".
  network_observed: n-a (driver)
  output: |
    Frames (16, mapping in E13-map.txt) in /Users/manhphan/dev/onehub-inventory/.claude/worktrees/confident-dubinsky-bb9dea/.acceptance-runs/bang-hang-du-cot/s4-ui/20261224104122/: E13-step1.png ... E13-step16.png; also E13-z8.png (enlarged crop for the side note below), E13-run.log, E13-network.txt. The playwright runner has no network reader.
    Side note, not part of E13's expected: in dark mode at this horizontal scroll (step8, step9) a sliver about 1px wide of the scrolled content shows between the pinned "#" and "Căn" columns. I did not check whether it predates this change.
    ⚠ khung chua vao evidence/ cua ho so — con o cho tam /Users/manhphan/dev/onehub-inventory/.claude/worktrees/confident-dubinsky-bb9dea/.acceptance-runs/bang-hang-du-cot/s4-ui/20261224104122

- eval: E14
  run_id: minted-bang-hang-du-cot-E14-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  output: |
    dem-ca: đủ 1 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E15
  run_id: r3-l13-1-20261224104122
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T10:41:22Z
  output: |
    dem-ca: đủ 1 ca, không ca nào bỏ qua

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-du-cot-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-24T10:41:22Z

- cmd: npm run build
  run_id: minted-bang-hang-du-cot-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-24T10:41:22Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Câu trên chỉ nói danh sách eval không phân biệt của vòng này rỗng. Chỉ E9 được đo đỏ trên baseline; các eval trong mục dưới không đo được. E12 mang từ vòng 2, ở vòng đó nó xanh cả trên baseline (phép gác khuôn thiết kế).

### Baseline khong do

- bash _acceptance/bang-hang-du-cot/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E7: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E8: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E10: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E11: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E14: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E15: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy đạt; rà soát mã nêu lỗi nằm trong hợp đồng, chủ kho trả hồ sơ lại («Trả lại, sửa theo khuyến nghị»), hợp đồng thêm AC-10 và AC-11.

Round 2: E10 đỏ ở bước soát kỳ vọng cũ (company-layer-http.test.ts đổi ngoài danh sách miễn); rà soát mã nêu thêm một lỗi thuộc AC-10 ở đường Hoàn tác khối dán. Trả về bước dựng.

Round 3: mọi eval đạt, E12 mang từ vòng 2; hai lệnh suite `make check` và `npm run build` đạt. Rà soát mã không còn mục trong hợp đồng; các mục ngoài hợp đồng ghi ở review-findings.md. Mốc verified_at của các eval chạy ở vòng này lấy theo mốc trong run_id của E15.

### Re-pin lần 1 — 2026-12-24, do lấy bản chính 5e3b64e12 có #403 và #429 về, phần đã chấm bị chạm
run_id: repin-20261224T130612Z-24378
sha: 52d77e3219f5f2e6e95a6d7085a66940d2ac4236 · suites: 3 lệnh exit 0 · evals: 14/14 eval máy đạt kỳ vọng · ngoài làn máy: E13 · diff chạm vật đo ngoài làn máy: E13 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (vùng bị chạm: ontology/labels.yaml), E2 (vùng bị chạm: src/modules/listings/add-listing.ts), E3 (vùng bị chạm: src/components/candidate/data-region.tsx), E4 (vùng bị chạm: src/components/candidate/data-region.tsx), E5 (vùng bị chạm: src/app/api/v1/company-layer/pending-projects/[id]/link/route.ts), E6 (vùng bị chạm: src/components/candidate/data-region.tsx), E7 (vùng bị chạm: src/components/candidate/data-region.tsx), E8 (vùng bị chạm: src/components/candidate/data-region.tsx), E9 (lệnh trùng một suite chung — suite luôn chạy), E10 (vùng bị chạm: src/app/(app)/inventory-view.test.ts), E11 (vùng bị chạm: src/components/candidate/data-region.tsx), E12 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E14 (vùng bị chạm: src/components/candidate/data-region.tsx), E15 (vùng bị chạm: ontology/labels.yaml)
