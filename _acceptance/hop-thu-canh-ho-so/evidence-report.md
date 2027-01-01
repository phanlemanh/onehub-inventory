---
schema_version: 2
feature_slug: hop-thu-canh-ho-so
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e00e29cc4588830fb7d5e9a9b6a0ce6048e9d818
human_signoff: Manh Phan 2027-01-01
---

# Evidence Report: hop-thu-canh-ho-so

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | ui-check | PASS |
| E3 | AC-4 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: r1-l1-1-20261231155106
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-thu-canh-ho-so/rang/chay.sh
  verified_at: 2026-12-31T15:51:06Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E2
  run_id: minted-hop-thu-canh-ho-so-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-31T15:51:06Z
  screenshot: evidence/E2-step1.png
  observed: |
    Đã mở bằng Read đủ 12 ảnh. Ảnh nào cũng thấy tin «Căn để 4 tỷ 1 nhé em» trọn trong bong bóng, có hồ sơ S1.01-0901 bên phải (đang ghi cuộc gọi, «Hạ giá» đã chọn, nút «Thôi» và «Lưu cuộc gọi»). Không hồ sơ hay ô viết nào che tin.
    step1 (đầu chủ 1024 sáng) và step2 (1024 tối): chỉ có thanh biểu tượng, cuộc trò chuyện, hồ sơ. Đầu cuộc có tên «[Tên] Chu1», chữ «[Tên] D», nút «Xong» tách nhau và nằm trước mép hồ sơ; dải căn S1.01-0901 ở dưới. Không có danh sách cuộc, cột căn hay khoảng trắng.
    step3 và step4 (đầu chủ 1366, sáng và tối): cùng bố cục, tin nằm giữa màn, «Xong» không đè gì; không có danh sách, cột căn hay khoảng trắng.
    step5 và step6 (đầu chủ 1680, sáng và tối): cuộc trò chuyện rộng từ thanh biểu tượng tới hồ sơ, tin đọc trọn; không còn cột đã cất hay khoảng trắng của nó.
    step7 và step8 (Trưởng nhóm, cột nhóm mở, 1024, sáng và tối): có cột nhóm «HỘP THƯ» (Của tôi, Chưa giao, Tất cả), là cột nhóm chứ không phải danh sách cuộc. Tin đọc trọn. Đầu cuộc có ô chọn người giữ «[Tên] D» và «Xong» không đè nhau, không tràn dưới hồ sơ. Tên chủ và mã căn ở đầu cuộc bị cắt thành «[Tên] ...» và «S1.01...» (chữ, không phải nút). Vạch kéo cột nhóm nằm sát đầu dòng chú thích «Đã trả lời trên điện thoại...», không che chữ và không che tin.
    step9 và step10 (Trưởng nhóm 1366, sáng và tối) và step11 và step12 (1680, sáng và tối): cột nhóm, cuộc trò chuyện, hồ sơ; tin đọc trọn, ô chọn người giữ và «Xong» tách nhau; không có danh sách cuộc, cột «Căn của chủ nhà này» hay khoảng trắng.
    Bản tối giữ cùng bố cục với bản sáng.
  network_observed: n-a (driver)

- eval: E3
  run_id: r1-l2-1-20261231155106
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-thu-canh-ho-so/rang/chay.sh
  verified_at: 2026-12-31T15:51:06Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E4
  run_id: minted-hop-thu-canh-ho-so-E4-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-31T15:51:06Z
  output: |
    3 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E5
  run_id: minted-hop-thu-canh-ho-so-E5-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-31T15:51:06Z
  output: |
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-hop-thu-canh-ho-so-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-31T15:51:06Z

- cmd: npm run build
  run_id: minted-hop-thu-canh-ho-so-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-31T15:51:06Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-hop-thu-canh-ho-so-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-31T15:51:06Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (đạt cả trên HEAD lẫn trên baseline, nên chứng minh harness chứ không chứng minh feature; cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):

- E4: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`
- E5: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .`

### Baseline khong do

- bash _acceptance/hop-thu-canh-ho-so/rang/chay.sh E1: bo qua baseline: tep _acceptance/hop-thu-canh-ho-so/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 514cce87d4104305fc6b840d81ddb569684878bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-thu-canh-ho-so/rang/chay.sh E3: bo qua baseline: tep _acceptance/hop-thu-canh-ho-so/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 514cce87d4104305fc6b840d81ddb569684878bd — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E2, E3, E4, E5 đạt; ba lệnh suite (make check, npm run build, make e2e) đạt.

### Re-pin lần 1 — 2027-01-01, do gop main, 486 va 487 sau chu ky
run_id: repin-20270101T023609Z-47026
sha: e00e29cc4588830fb7d5e9a9b6a0ce6048e9d818 · suites: 3 lệnh exit 0 · evals: 4/4 eval máy đạt kỳ vọng · ngoài làn máy: E2 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (vùng bị chạm: src/components/candidate/record-panel.tsx), E3 (vùng bị chạm: src/components/candidate/record-panel.tsx), E4 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E5 (lệnh mang biến shell — không biết lệnh đọc tệp nào)
