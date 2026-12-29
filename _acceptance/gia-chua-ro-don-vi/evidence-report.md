---
schema_version: 2
feature_slug: gia-chua-ro-don-vi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1814a2da46620c369b6d13f2c2113e9c0b4e5214
human_signoff: Phan Le Manh 2026-12-28
---

# Evidence Report: gia-chua-ro-don-vi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1b | AC-2 | test | PASS |
| E2 | AC-3 | test | PASS |
| E2b | AC-3 | test | PASS |
| E3 | AC-4 | test | PASS |
| E3b | AC-5 | test | PASS |
| E3c | AC-6 | test | PASS |
| E3d | AC-7 | test | PASS |
| E3e | AC-8 | test | PASS |
| E3f | AC-10 | test | PASS |
| E4 | AC-9 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-9 | script | PASS |
| E7 | AC-3 | ui-check | PASS |
| E8 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-gia-chua-ro-don-vi-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-28T04:58:06Z
  output: |
    PASS · 21 red directions

    __EXIT=0

- eval: E1b
  run_id: minted-gia-chua-ro-don-vi-E1b-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-28T04:58:06Z
  output: |
    PASS · 21 red directions

    __EXIT=0

- eval: E2
  run_id: minted-gia-chua-ro-don-vi-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-28T04:58:06Z
  output: |
    PASS · 5 red directions

    __EXIT=0

- eval: E2b
  run_id: minted-gia-chua-ro-don-vi-E2b-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-28T04:58:06Z
  output: |
      10 passed (3.0m)

    __EXIT=0

- eval: E3
  run_id: r4-l4-1-20261228045806
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-28T04:58:06Z
  output: |
    PASS · 47 red directions

    __EXIT=0

- eval: E3b
  run_id: r4-l4-1-20261228045806
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-28T04:58:06Z
  output: |
    PASS · 47 red directions

    __EXIT=0

- eval: E3c
  run_id: r4-l4-1-20261228045806
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-28T04:58:06Z
  output: |
    PASS · 47 red directions

    __EXIT=0

- eval: E3d
  run_id: r4-l4-1-20261228045806
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-28T04:58:06Z
  output: |
    PASS · 47 red directions

    __EXIT=0

- eval: E3e
  run_id: r4-l4-1-20261228045806
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-28T04:58:06Z
  output: |
    PASS · 47 red directions

    __EXIT=0

- eval: E3f
  run_id: r4-l4-1-20261228045806
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-28T04:58:06Z
  output: |
    PASS · 47 red directions

    __EXIT=0

- eval: E4
  run_id: minted-gia-chua-ro-don-vi-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-28T04:58:06Z
  output: |
    PASS · 6 red directions

    __EXIT=0

- eval: E5
  run_id: minted-gia-chua-ro-don-vi-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-chua-ro-don-vi/rang/chay.sh
  verified_at: 2026-12-28T04:58:06Z
  output: |
    PASS · 4 red directions

    __EXIT=0

- eval: E6
  run_id: minted-gia-chua-ro-don-vi-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-28T04:58:06Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

    __EXIT=0

- eval: E7
  run_id: 20261228045806
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-28T04:58:06Z
  screenshot: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/nqb-cham-sach/.acceptance-runs/gia-chua-ro-don-vi/s4-ui/20261228045806/E7-step1.png
  observed: |
    Đã mở bằng Read cả chín frame.
    step1 (hồ sơ căn 1101 · S1.01, 1440, đang sửa): ô «Giá chào» có «4,65 tỷ», ngay dưới là «Hiểu là: 4.650.000.000 ₫ (4,65 tỷ)», chân khung có «Thôi» và «Lưu».
    step2 (390): cùng ô và dòng «Hiểu là» đọc đủ, «Thôi» và «Lưu» ở chân. Dòng này nằm sát viền ô nhập nhưng không bị cắt.
    step3 (1440): ô «4.650.000,500» viền đỏ, câu «Chưa hiểu «4.650.000,500» — gõ như 4,65 tỷ hoặc 950 triệu».
    step4 (390): cùng câu lỗi, xuống hai dòng, đủ chữ.
    step5 (1440): gõ «46,5 tỷ», chân khung hỏi «Giá đổi +1616% — đổi chứ?», «2,71 tỷ → 46,5 tỷ», hai nút «Thôi» và «Đổi giá».
    step6 (390): cùng câu hỏi, có giá cũ và giá mới, «Đổi giá» nằm trên «Thôi», đủ chữ.
    step7 (bước «Giá trị và mã», 1440): «8,000» là 8 triệu hay 8 tỷ?, «Cột Giá: áp cho 6 giá, từ 7,800 tới 12,000», hai nút «8 triệu» và «8 tỷ», mục gập «Trả lời từng giá».
    step8 (768): cùng một câu hỏi cho cả cột, có số giá áp dụng (6), không chữ nào bị cắt.
    step9 (Nạp tệp, 390): «Màn này dùng trên máy tính.» đọc đủ, thanh dưới «Hôm nay, Bảng hàng, Tài khoản».
    Trả lời chỉ từ ảnh: (1) có (step1, step2); (2) có (step5, step6); (3) có, «áp cho 6 giá» (step7, step8); (4) không chữ nào bị cắt ở 390 (step2, step4, step6, step9). Ở step4 và step6 phần cuối vùng cuộn khuất sau thanh chân hoặc khung hỏi cố định, đó là nội dung cuộn, không phải chữ bị cắt ngang.
  network_observed: n-a (driver)
  output: |
    Frame đã lưu trong /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/nqb-cham-sach/.acceptance-runs/gia-chua-ro-don-vi/s4-ui/20261228045806/: E7-step1.png, E7-step2.png, E7-step3.png, E7-step4.png, E7-step5.png, E7-step6.png, E7-step7.png, E7-step8.png, E7-step9.png (bản sao nguyên byte của ảnh hồ sơ), kèm E7-compare.txt.
    Không khởi động server ở cổng 3470 vì eval chỉ đọc ảnh; lần chụp lại dùng server riêng của Playwright. Không sửa mã, không ghi gì dưới _acceptance/. Bản sao chụp lại còn ở /private/tmp/claude-501/s/385318445715/scratchpad/e7copy-r4.
    ⚠ khung chua vao evidence/ cua ho so — con o cho tam /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/nqb-cham-sach/.acceptance-runs/gia-chua-ro-don-vi/s4-ui/20261228045806

- eval: E8
  run_id: minted-gia-chua-ro-don-vi-E8-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-28T04:58:06Z
  output: |
    6 tệp giao diện ngoài bản đồ

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-gia-chua-ro-don-vi-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-28T04:58:06Z

- cmd: DATABASE_URL= make e2e
  run_id: bq4qvngnv
  exit_code: 0
  verified_at: 2026-12-28T04:58:06Z

## Known limits

Các ca đọc giá ở mục 5 tới 7 được chạy lại ở 314c2ab6c ngày 28/12, ngoài lượt chấm.

- Phí môi giới ngoài khoảng 0 đến 5 % cũng giữ cuộc gọi khi người gọi có gõ «thực nhận», ở mọi kết quả, kể cả «không nghe máy»: chặt hơn chữ của AC-1.
- Ở chế độ gọi, tự xoá trống ô giá chào thì ô «thực nhận» cũng trống và cuộc gọi không đổi giá, như trước hàng này.
- Dòng «Hiểu là: …» ở hồ sơ căn chưa đọc lên cho người dùng trình đọc màn hình.
- Ở hồ sơ căn, bấm Enter lần hai muộn hơn 0,6 giây là bấm «Thôi»: câu hỏi đóng, giá chưa lưu, chữ còn nguyên, phải bấm «Lưu» lại.
- Chưa ai nói đơn vị mà cột viết lẫn hai cách, như `8,000 ; 9,000 ; 12.000` dưới «Giá», thì vẫn ghi 8, 9 và 12 tỷ mà không hỏi, như trước hàng này. Chỉ cột viết toàn dấu phẩy mới được hỏi.
- Máy đã nhớ Tỷ hay Triệu thì tệp thuê viết `8,000` dưới «Giá» bị ghi 8 tỷ mà không hỏi; người nạp chọn «Tỷ đồng» thì cả cột «Giá thuê» cũng ra 8 tỷ (OOS-2, như trước hàng này).
- Máy nhớ Đồng thì cột `12,000 ; 12,000 ; 4,650,000` bị hỏi cả ba ô; cùng cột viết bằng dấu chấm thì ô cuối được ghi 4,65 triệu.
- Luật «đi qua ô mà không gõ thì không phải câu trả lời» áp cho mọi cột của màn Nạp tệp, rộng hơn AC-10.
- `design/patterns/ho-so-can.md` chưa tả câu hỏi giá ở chân hồ sơ căn; để lượt tài liệu cuối đợt (-49).

## Ngoài hợp đồng

Hai mục của vòng bốn chờ người quyết ở Gate 2, ghi đầy đủ trong review-findings.md:

- Câu riêng của một giá có thể vẫn báo «Chưa đọc ra số tiền» dù đã trả lời bằng nút chung; giá ghi vào vẫn đúng.
- Bảng thứ tự gõ của E1 thiếu ca phí môi giới ngoài khoảng khi chưa gõ giá chào, và ở các kết quả cuộc gọi khác «đã bổ sung thông tin».

Vòng bốn không mang mục cũ sang. Mười chín mục của bốn vòng, và mục nào còn mở, ở evidence/phat-hien-cac-vong.md.

## Analyst

Eval không phân biệt (đạt cả trên cây đang kiểm lẫn baseline):

- E8: bước chấm khuôn đạt cả trên code cũ, nên nó chỉ giữ chống hồi quy, không chứng minh feature. Người quyết xác nhận đây là chủ ý hoặc yêu cầu viết lại.

### Baseline khong do

- bash _acceptance/gia-chua-ro-don-vi/rang/chay.sh E1: bo qua baseline: tep _acceptance/gia-chua-ro-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 65598ae7b94a44a60c27943b83de92aedb5f7ee2 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-chua-ro-don-vi/rang/chay.sh E2: bo qua baseline: tep _acceptance/gia-chua-ro-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 65598ae7b94a44a60c27943b83de92aedb5f7ee2 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-chua-ro-don-vi/rang/chay.sh E2b: bo qua baseline: tep _acceptance/gia-chua-ro-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 65598ae7b94a44a60c27943b83de92aedb5f7ee2 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-chua-ro-don-vi/rang/chay.sh E3: bo qua baseline: tep _acceptance/gia-chua-ro-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 65598ae7b94a44a60c27943b83de92aedb5f7ee2 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-chua-ro-don-vi/rang/chay.sh E4: bo qua baseline: tep _acceptance/gia-chua-ro-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 65598ae7b94a44a60c27943b83de92aedb5f7ee2 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-chua-ro-don-vi/rang/chay.sh E5: bo qua baseline: tep _acceptance/gia-chua-ro-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 65598ae7b94a44a60c27943b83de92aedb5f7ee2 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: không eval nào đỏ. Rà soát còn một finding trong hợp đồng (AC-6, người nạp bỏ trống Đơn vị giá). Trả về sửa.
Round 2: không eval nào đỏ. Còn một finding trong hợp đồng (AC-10, câu hỏi thừa cho giá xa). Chủ kho yêu cầu sửa bằng vòng chấm cuối, cùng với lượt bấm «Lưu» thứ hai (ghi ở đầu contract.md).
Round 3: không eval nào đỏ, chấm trên 00ba54c82 (có thêm E2b). Còn một finding trong hợp đồng (AC-10, đi qua ô trả lời mà không gõ vẫn ghi câu trả lời chung cũ) và bốn finding ngoài hợp đồng. Chủ kho cho phép vòng thứ tư (commit ea54bb0f7).
Round 4: không eval nào đỏ, chấm trên 314c2ab6c. Không còn finding trong hợp đồng; hai finding ngoài hợp đồng chờ người quyết, xem review-findings.md. Finding ngoài hợp đồng của các round trước không được mang sang review-findings.md của round này; chúng còn trong run-log.jsonl. Giờ ghi ở verified_at lấy theo mốc run_id của E7, không phải giờ đo riêng của từng lệnh.

### Re-pin lần 1 — 2026-12-28, do ghép ZL-5 (PR 463) và trần 150 phút của CI (PR 465) vào hàng gia-chua-ro-don-vi; E2 của gia-so-tran-dung-don-vi cho phép 15 dòng bài cũ theo lời chủ kho 28/12; E7 của gia-chua-ro-don-vi và E6 của gia-so-tran-dung-don-vi chưa có người chấm lại, chỉ so ảnh, ghi ở _acceptance/gia-chua-ro-don-vi/evidence/so-anh-ban-ghep.md
run_id: repin-20261228T144907Z-68483
sha: 1814a2da46620c369b6d13f2c2113e9c0b4e5214 · suites: 3 lệnh exit 0 · evals: 14/14 eval máy đạt kỳ vọng · ngoài làn máy: E7 · diff chạm vật đo ngoài làn máy: E7 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
