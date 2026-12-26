---
schema_version: 2
feature_slug: man-ket-neu-dong-bi-bo
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5d0694bb08d511bd35e4ba5e17e322034f5989c3
human_signoff:
---

# Evidence Report: man-ket-neu-dong-bi-bo

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E7 | AC-2 | test | PASS |
| E2 | AC-7 | test | PASS |
| E3 | AC-6 | test | PASS |
| E4 | AC-8 | ui-check | PASS |
| E6 | AC-8 | test | PASS |
| E5 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-man-ket-neu-dong-bi-bo-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh
  verified_at: 2026-12-25T12:40:02Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E7
  run_id: minted-man-ket-neu-dong-bi-bo-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh
  verified_at: 2026-12-25T12:40:02Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E2
  run_id: minted-man-ket-neu-dong-bi-bo-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh
  verified_at: 2026-12-25T12:40:02Z
  output: |
    __EXIT=0

- eval: E3
  run_id: minted-man-ket-neu-dong-bi-bo-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh
  verified_at: 2026-12-25T12:40:02Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E4
  run_id: minted-man-ket-neu-dong-bi-bo-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-25T12:40:02Z
  screenshot: evidence/E4-step1.png
  observed: |
    E4-step1 (màn kết, 1440x900, sáng): thẻ «Xong», «bang-hang.csv · 230 dòng», bước 5 «Xong». «Đã thêm 228 dòng», ngay dưới là «2 dòng chưa thêm được, dù lúc xem trước máy báo sẽ thêm:». Khung hai dòng: «Dòng 205 · OFMY2Z1ZRL-1 · Căn này đã có tin rao đang mở.» và «Dòng 212 · LKMY2Z1ZRL-01 · Căn này đã lấy ở dòng 1 của tệp.». Dưới khung: «Số dòng đếm từ dòng ngay dưới tiêu đề, không tính dòng trống. Các dòng này không đổi tin nào đang có. Muốn cập nhật, bạn mở căn ấy trong Bảng hàng để sửa.» Sau đó là danh sách «Vừa học cho lần sau» (Mẫu nhập: bang-hang.csv; Căn chờ khớp MMY2Z1ZRL-2 đến -21, còn tiếp dưới mép màn). Không thấy tên người khác hay tên tệp khác.

    E4-step2 (màn kết, 1024x768, tối): cùng nội dung. 228 dòng đã thêm, 2 dòng chưa thêm: 205 · OFMY2Z0P7I-1 (đã có tin rao đang mở) và 212 · LKMY2Z0P7I-01 (đã lấy ở dòng 1 của tệp). Có đủ câu cách đếm số dòng, câu không đổi tin đang có và cách cập nhật qua Bảng hàng. Chữ đọc được trên nền tối, không thấy tràn ngang. Danh sách «Vừa học cho lần sau» bị cắt ở mép dưới.

    E4-step3 (hộp dán, 1440x900, sáng): hộp thoại trên lưới Bảng hàng làm mờ. «Đã thêm 228 căn», «2 dòng chưa thêm được, dù lúc xem trước máy báo sẽ thêm:». Hai dòng: 205 · OFMY2Z23AK-1 · «Căn này đã có tin rao đang mở.» và 212 · LKMY2Z23AK-01 · «Căn này đã lấy ở dòng 1 của khối dán.». Dưới: «Số dòng đếm từ dòng dán đầu tiên. Các dòng này không đổi tin nào đang có. Muốn cập nhật, bạn mở căn ấy trong Bảng hàng để sửa.», nút «Đóng» và dấu X. Hộp không nêu tên người hay tên tệp. Lưới mờ phía sau là dữ liệu bảng hàng sẵn có (tên giữ chỗ dạng [Tên]), không thuộc thông báo.

    E4-step4 (hộp dán, 1024x768, tối): cùng nội dung với mã OFMY2Z0UOC-1 và LKMY2Z0UOC-01. Hộp nằm gọn trong cửa sổ, có nút «Đóng».

    Trả lời câu hỏi của eval: (1) Có: cả bốn ảnh nêu «2 dòng chưa thêm được» ngay dưới tiêu đề, kèm số dòng và mã. (2) Có: mỗi dòng có một lý do bằng lời thường. (3) Có: «Muốn cập nhật, bạn mở căn ấy trong Bảng hàng để sửa.». (4) Không: ảnh ghi rõ «Các dòng này không đổi tin nào đang có», không có chữ nào nói tin bị đổi hay mất. (5) Không: chỉ có bang-hang.csv (tệp đang nạp), không có tên người khác hay tệp khác. Khớp Expected.

    Ghi nhận ngoài câu hỏi: hai ảnh hộp dán không thấy nút hay thông báo «Hoàn tác» (chỉ có «Đóng» và X). E4 không hỏi điểm này, và ảnh tĩnh không cho kết luận về nó.
  network_observed: n-a (driver)
  output: |
    E4-step1.png eec18c09 (e4-1), E4-step2.png 8195ff82 (e4-2), E4-step3.png e31cb20d (e4-3), E4-step4.png cef7d3e0 (e4-4).

    Không mở dev server vì steps chỉ yêu cầu đọc ảnh có sẵn; không có network để quan sát. Không chạy lại `chay.sh anh`: việc ảnh đến từ một lần chạy tại commit được chấm, cùng các kiểm tra axe, bề rộng trang và tệp 5.000 dòng, là do steps nêu và commit 09c4d3eda ghi, tôi không tự kiểm chứng. Không sửa gì dưới _acceptance/.

- eval: E6
  run_id: minted-man-ket-neu-dong-bi-bo-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh
  verified_at: 2026-12-25T12:40:02Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E5
  run_id: minted-man-ket-neu-dong-bi-bo-E5-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-25T12:40:02Z
  output: |
    3 tệp giao diện ngoài bản đồ

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-man-ket-neu-dong-bi-bo-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-25T12:40:02Z

- cmd: npm run build
  run_id: minted-man-ket-neu-dong-bi-bo-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-25T12:40:02Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-man-ket-neu-dong-bi-bo-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-25T12:40:02Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (đạt trên cả nhánh lẫn baseline):

- E5: bước chấm khuôn chỉ canh bố cục của màn, không phải bằng chứng cho danh sách dòng bị bỏ (đúng như expected đã khai). Đọc là phép canh hồi quy có chủ ý.

### Baseline khong do

- bash _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh E1: bo qua baseline: tep _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh E2: bo qua baseline: tep _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh E3: bo qua baseline: tep _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh E6: bo qua baseline: tep _acceptance/man-ket-neu-dong-bi-bo/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E7, E2, E3, E4, E6, E5 đều đạt; ba lệnh suite (make check, npm run build, make e2e) xanh.

### Re-pin lần 1 — 2026-12-26, do ghép nhánh chính 26e7b28ff
run_id: repin-20261226T035527Z-16910
sha: 5d0694bb08d511bd35e4ba5e17e322034f5989c3 · suites: 3 lệnh exit 0 · evals: 6/6 eval máy đạt kỳ vọng · ngoài làn máy: E4 · diff chạm vật đo ngoài làn máy: E4 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### E4 xem lại sau khi ghép — 2026-12-26, trên f91b4e1c605b86422713679a5235adf0d89b54d3

Lượt ghim lại ở trên không chạy E4. Sau đó `chay.sh anh` chạy trên Mini M6 ở f91b4e1c6: mã thoát 0, 6 ca đạt. Mã sản phẩm ở f91b4e1c6 giống 5d0694bb0; commit ấy chỉ ghi hồ sơ.
Ảnh mới: e4-1 9aeec389, e4-2 0e03e381, e4-3 af2e9f72, e4-4 0a58ce28 (tám ký tự đầu của sha256). Các tệp E4-step1 tới E4-step4 giữ nguyên là ảnh vòng 1 mà phần E4 ở trên mô tả.
Người chấm bối cảnh mới chỉ đọc bốn ảnh mới và trả lời năm câu của E4: PASS, ba câu đầu có, hai câu cuối không, ở cả bốn ảnh.
So từng điểm ảnh với ảnh vòng 1: khác ở mã căn và tên sàn thử (sinh theo lượt chạy) và ở thanh trái, nơi nhánh chính thêm một nút.
Đây không phải một vòng chấm mới và không đổi dòng ghim ở trên.
