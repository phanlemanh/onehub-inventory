---
schema_version: 1
slug: bo-thu-dang-nhap-duoi-tran
feature: Bộ thử có đăng nhập trên CI chạy xong dưới trần thời gian với dư địa rõ, cả khi máy GitHub chậm và khi các hàng 3c, 15, 19b thêm bài
owner: phanlemanh@gmail.com
stage: discovery              # discovery | decided | archived
decision:         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 1w
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 1w của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`

Bộ thử có đăng nhập trên CI chạy xong dưới trần thời gian với dư địa rõ, cả khi máy GitHub chậm và khi các hàng 3c, 15, 19b thêm bài

Vì sao: Số đo 29/11 của giám sát đợt (G-2911-96): 5 lượt chạy trọn của việc `e2e-db`, 4 xanh trong 45–51 phút, 1 bị huỷ ở 60 phút khi máy GitHub chậm khoảng 30%. Trần 60 phút là quyết định đã ký của hàng 1s «CI có Postgres» (`_acceptance/ci-co-postgres/decisions.jsonl` d-20261118T160000Z-24: nâng trần từ 40 lên 60, bước có phiên giữ một thợ vì lượt thử hai thợ đỏ hai bài dùng trạng thái chung), và `tests/ci-yml-patch.test.ts` ràng con số ấy. Hàng 3c, 15, 19b sắp thêm bài vào bộ này

Mở rộng của chủ kho ngày 05/12, sau khi PR #185 mất khoảng ba giờ chờ bộ thử có đăng nhập: «Sao không chỉ chạy lại bài đỏ?», «Làm thế nào để lần sau tiết kiệm thời gian hơn chỉ chạy lại hạng mục đỏ trên cả máy và ci?». Ai gặp: mọi dãy mở PR có đụng màn hay cơ sở dữ liệu, và giám sát giữ hàng gộp — mỗi lần đẩy phải chờ trọn lượt mới thấy đỏ.

### Số đo trước khi làm (đọc từ CI, không chạy lại)

| Lượt | Tổng việc nặng | Chi tiết |
|---|---|---|
| PR #185, run 47522724112 | 58,6 phút (+6 phút chờ bước nhẹ) | chuẩn bị máy 1,4′ · cách ly 0,7′ · bài cơ sở dữ liệu 6,9′ · **có đăng nhập 41,7′** · không đăng nhập 7,8′ · đếm 0′ |
| main, 5 lượt xanh 04–05/12 | 52,3 · 62,2 · 63,8 · 61,3 · 72,6 phút | trần hiện tại 90 phút |

Bước có đăng nhập: 1.230 bài (920 đạt, 310 bỏ qua theo khổ), một thợ, tổng thời gian bài 39 phút. Theo khổ: 360 → 9,5′ · 414 → 8,0′ · 1024 → 7,8′ · 1440 → 13,6′. Lượt ấy đỏ chỉ vì máy gác hydration đếm 2 cảnh báo ở một bài; mọi bài đều đạt. Đỏ chỉ hiện ra sau khoảng một giờ, và mỗi lần sửa phải chạy lại trọn.

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: sau hàng này, một lần đẩy chờ bao lâu thì biết xanh hay đỏ, và sửa một bài đỏ thì chạy lại bao nhiêu?
- Kết quả nào là SỐNG: [đề xuất] việc nặng trên main xong trong ≤ 30 phút (hôm nay 52–73), có dư địa ≥ 2 lần so với trần 90; bài đỏ hiện ra trong ≤ 20 phút sau khi đẩy; chạy lại phần đỏ trên CI chỉ chạy phần đó (≤ 20 phút); ở máy một lệnh chạy lại đúng các bài đỏ của một lượt CI; số bài chạy trên đường trọn không giảm (1.230 bài có đăng nhập, cùng bộ đếm giao nhận, cùng máy gác hydration).
- Kết quả nào là CHẾT: [đề xuất] việc nặng trên main vẫn > 40 phút, hoặc có bài bị bỏ, nới hay chuyển sang chạy lại để kịp giờ.
- Timebox: [đề xuất] 1 ngày máy (05–06/12).
