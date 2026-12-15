---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: BLOCKED
failed_evals: ["E7"]
reason: "Lenh `make e2e` (chay voi DATABASE_URL= trong worktree da ghim) da duoc chuyen sang nen sau 600 giay (ID boqk4q4dt) va van chua xong sau khoang 30 phut theo doi: tep dau ra van rong, khong co dong __EXIT=, tien trinh make e2e (PID 57915, khoi dong 6:35AM) van dang chay. Khong tim thay khai bao long_running cho e2e trong evals.yaml, nen ap dung mac dinh 30 phut. Khong co ma thoat that, khong co PASS/FAIL. Khong chay lai, khong sua code, khong dung git. Tep dau ra: /private/tmp/claude-501/-Users-manh-macmini-dev-onehub-inventory--claude-worktrees-nt-e-ai-nghia-cot-e291bb/df2c49d8-422e-4ccd-adcb-18a0cadb5a23/tasks/boqk4q4dt.output"
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c5690480fb6bd7fe68ffb11f34b4680a676856f5
human_signoff:
---

# Evidence Report: nap-tep-ai-de-xuat

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-7 | script | PASS |
| E5 | AC-8 | test | PASS |
| E7 | AC-3 | ui-check | FAIL |
| E8 | AC-8 | judgment | chờ người (đề xuất của hội đồng: FAIL) |
| E9 | AC-3 | script | PASS |
| E10 | AC-1 | script | PASS |
| E11 | AC-4 | script | PASS |
| E12 | AC-5 | script | PASS |

không chạy theo hồ sơ: E6

Lệnh không gắn eval và không có kết quả: `DATABASE_URL= make e2e` (vòng này bị chặn, xem `reason` ở đầu báo cáo). Lệnh `ui-check:E7` không gắn thêm eval nào ngoài E7 và kết thúc không thành công.

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  output: |
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  output: |
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  output: |
    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  output: |
    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  output: |
    __EXIT=0

- eval: E7
  run_id: 20261214232919
  exit_code: 1
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-14T23:29:19Z
  screenshot: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/nt-e-ai-nghia-cot-e291bb/.acceptance-runs/nap-tep-ai-de-xuat/s4-ui/20261214232919/E7-step1.png
  observed: |
    E7-step1 (1440 light, Ghép cột, may-doan.csv): row «Giá chào» is a tie row with «Cần người», the question «Giá trị hợp cả Giá chào và Diện tích», then a «Máy đoán» badge (grey outline), the reason «Diện tích — Số từ 38 đến 52 có phần lẻ, giống diện tích m²», and buttons «Là Diện tích» and «Là Giá chào». Custom block open: «Hg» with reason and «Đúng»/«Không phải»; «Phí QL» with «Trường riêng «Phí quản lý» · Số — Số tiền đóng mỗi tháng» and «Đúng»/«Không phải»; «Ghi chú» has no guess. «Còn 1 câu» shown. Text is readable.
    E7-step2 (1024 dark): same content in dark, columns narrower, wrapped examples; the grey «Máy đoán» badge and the buttons are readable on the dark ground; no horizontal scroll. «Còn 1 câu».
    E7-step3 (1440 light, after presses): «Không còn câu nào», Diện tích set to «Cột 2», «Giá chào» = «Tệp không có», Tiếp (1). Custom «Phí QL» row now reads «Số · lưu tên «Phí quản lý»» with its mark gone; «Hg» still has its mark.
    E7-step4 (1024 dark, after presses): the capture is broken, with the top bar drawn mid-page over the table and a «Compiling…» dev badge. The custom rows show «Số · lưu tên «Phí quản lý»» and the Diện tích row, but the count chip and the Tiếp button are hidden.
    E7-step5 (1440 light, door fails): the plain three-tier step with the tie row «Giá chào», its question and «Đúng»/«Là Diện tích»; no «Máy đoán» mark, no notice strip.
    E7-step6 (1024 light, door fails): same, no mark, no alert, «Còn 1 câu».
    Against design-pass dung-canh--1440--light.png: the approved mark is a coloured info badge and the tie row has «Đúng»/«Không phải»; the built mark is neutral grey and the tie row uses named presses. No layout-shift measure exists, and the tie row grows with the guess.
  network_observed: n-a (driver)
  output: |
    Spec Playwright 4 ca chạy ở 1440 và 1024, gac-hydration 0 cảnh báo; axe nghiêm trọng/quan trọng rỗng ở sáng và tối.
    Chưa đạt, vế «dòng không nhảy chỗ khi đề xuất về»: spec không có assertion nào cho vế này; khung cho thấy dòng hoà cao khoảng 117px khi không có đề xuất và khoảng 190px khi có, ô chọn «Cột 2» thấp hơn (y 509 so với 473).
    Chưa đạt so với thiết kế đã duyệt: dấu «Máy đoán» dựng ra là huy hiệu xám viền trung tính, thiết kế dung-canh vẽ huy hiệu info có màu; nút ở dòng hoà đọc «Là Diện tích» và «Là Giá chào», tiêu chí viết «Đúng» và «Không phải».
    Lỗi bằng chứng: khung E7-step4 (1024 tối, sau khi bấm) là ảnh chụp hỏng, nên không xác nhận được «Còn N câu» giảm ở khung đó.
    Khung chưa vào evidence/ của hồ sơ theo dòng báo của bước chụp; còn ở chỗ tạm .acceptance-runs/nap-tep-ai-de-xuat/s4-ui/20261214232919.

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-14T23:29:19Z
  output: |
    3 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  output: |
    cùng lần chạy của E4
    __EXIT=0

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  output: |
    cùng lần chạy của E4
    __EXIT=0

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  output: |
    cùng lần chạy của E4
    __EXIT=0

### Judgment

- eval: E8
  judged_by: hội đồng judge-subagent (fresh context), đề xuất, chưa người chốt
  proposal: FAIL
  rationale: |
    - domain-correctness: FAIL — 0082, import-template.md, contract.md và modules.yaml (dòng 50 trỏ về NT-E/0082) nói cùng luật mới, và 0082 nói rõ luật «không AI» của hồ sơ nhap-excel nay được hàng NT-E thay. Nhưng 0055 vẫn viết «Không có lời gọi AI trên đường nhập (luật H5 của hàng 11)» ở mục Decision và «hàng 11 không gọi AI» ở mục Consequences, như luật đang hiệu lực, mà không có con trỏ nào tới NT-E hay 0082. Mô tả `imports` trong modules.yaml vẫn ghi «AI-assisted planning call».
    - operational-feasibility: FAIL — 0082, modules.yaml (dòng 50) và import-template.md nói cùng một luật mới. Nhưng 0055 vẫn viết «Không có lời gọi AI trên đường nhập (luật H5 của hàng 11)» (dòng 39) và «hàng 11 không gọi AI» (dòng 47) như luật hiện hành, không chỗ nào trỏ về NT-E hay 0082. Không đạt vế «không còn câu nào nói không-AI là luật đang hiệu lực» và vế «mỗi chỗ lật luật cũ đều trỏ về hàng mới».
    - spec-alignment: FAIL — Trang 0082, import-template.md và modules.yaml (dòng 50) nói đúng luật mới. Nhưng wiki/decisions/0055 (dòng 39-40) vẫn viết «Không có lời gọi AI trên đường nhập (luật H5 của hàng 11)» ở mục Decision như luật đang hiệu lực, dòng 47 viết «hàng 11 không gọi AI», cả hai không trỏ về NT-E hay 0082, và 0055 không có ghi chú «đã bị thay».
  required_evidence:
    - wiki/decisions/0055-mo-dun-nhap-tep-dua-vao-bon-mo-dun.md: dòng 39-40 («Không có lời gọi AI trên đường nhập») và dòng 47 («hàng 11 không gọi AI») được sửa hoặc kèm ghi chú «đã được thay bởi hàng NT-E, xem 0082» (mở file đọc lại). Có con trỏ thì kết quả đổi.
    - architecture/modules.yaml dòng 48: mô tả `imports` không còn nói AI là «planning call» mà khớp luật «một cửa suggest.ts, chỉ đề xuất» (đọc lại dòng 47-50), hoặc có dòng chú thích kề đó giải thích rõ chữ này không phải luật hiện hành.
    - Phiên bản wiki/decisions/0055 trong đó hai câu trên được sửa hoặc có chú thích «đã được thay bởi hàng NT-E / 0082» với liên kết tới wiki/decisions/0082-nap-tep-goi-ai-qua-mot-cua.md.
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-14T23:29:19Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-14T23:29:19Z

- cmd: DATABASE_URL= make e2e
  run_id: boqk4q4dt
  exit_code: không có mã thoát thật (lệnh chưa xong sau khoảng 30 phút, không có dòng __EXIT=)
  verified_at: 2026-12-14T23:29:19Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh ở cả nhánh lẫn baseline):
- E9 (design-floor-khuon --kiem): baseline green. Đây là bước chấm khuôn giao diện chạy cả trên mã cũ, nên chứng minh khuôn chứ chưa chứng minh tính năng. Viết lại để khẳng định hành vi mới, hoặc xác nhận đây là regression-guard có chủ ý.

Baseline không đo:
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E7 chưa đạt (vế «dòng không nhảy chỗ» không có assertion, dấu «Máy đoán» là huy hiệu xám thay vì huy hiệu info có màu, nút dòng hoà đọc «Là Diện tích»/«Là Giá chào» thay vì «Đúng»/«Không phải», khung E7-step4 hỏng); `make e2e` chạy quá 30 phút không ra mã thoát nên vòng bị chặn; E8 hội đồng đề xuất FAIL (0055 chưa trỏ về NT-E/0082), chờ người chốt. Chuyển lại giai đoạn triển khai và chạy lại e2e với timeout dài hơn.
