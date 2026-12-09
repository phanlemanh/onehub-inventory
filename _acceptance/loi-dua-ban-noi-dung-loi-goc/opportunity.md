---
schema_version: 1
slug: loi-dua-ban-noi-dung-loi-goc
feature: "Người vận hành đưa bản lên mà gặp lỗi vai đăng nhập thì lệnh và sổ tay nói đúng lỗi gốc: cửa cách ly từ chối vai thì không bảo chờ rồi chạy lại, đăng nhập thử hỏng vì mạng hay hết giờ thì in lý do thật thay vì coi là mật khẩu chưa khớp"
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build   # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-07T02:28:24Z   # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 22a
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 22a của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Người vận hành đưa bản lên mà gặp lỗi vai đăng nhập thì lệnh và sổ tay nói đúng lỗi gốc: cửa cách ly từ chối vai thì không bảo chờ rồi chạy lại, đăng nhập thử hỏng vì mạng hay hết giờ thì in lý do thật thay vì coi là mật khẩu chưa khớp

Vì sao: Chủ kho 2026-11-29 ở Cổng Bằng chứng của hàng «Vai đăng nhập không đặt lại» (PR #143) chọn «mở hợp đồng mới» cho Ngoài-1, Ngoài-2, Ngoài-3 (`_acceptance/vai-dang-nhap-khong-dat-lai/decisions.jsonl` d-20261129T110356Z-29, -30, -31, Manh Phan); giám sát đợt gom ba mục thành một hàng (G-2911-96). Người vận hành gặp: (1) cửa cách ly từ chối vai thì bước kiểm sức khoẻ đỏ ngay, nhưng sổ tay vẫn bảo đợi khoảng bốn phút, chạy lại rồi xoay mật khẩu, lời dặn có thể khiến người ta đưa bản lại khi cách ly đang hỏng; (2) đăng nhập thử lỗi vì mạng, hết giờ hay bộ gom kết nối trả lỗi khác bị đọc như mật khẩu chưa khớp, máy đặt lại mật khẩu, và nếu vẫn hỏng thì đỏ sau khoảng bốn phút mà không nói lỗi gốc; (3) chữ lý do mà bước kiểm nhanh chờ được gõ tay trong bài kiểm, trang sức khoẻ đổi chữ thì máy thôi chờ mà bài vẫn xanh. Không mục nào làm bản hỏng lên bản thật: lệnh vẫn đỏ, tên miền không đổi

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Sổ tay đưa bản có hàng riêng cho lời từ chối của cửa cách ly: dừng và kiểm cách ly, không bảo chờ, chạy lại hay xoay mật khẩu; đăng nhập thử hỏng vì lý do khác mật khẩu thì nhật ký in lý do đã che khoá, và lượt đỏ thì dòng cuối nói lỗi gốc; chữ lý do mà bước kiểm nhanh chờ lấy từ chính mô-đun sức khoẻ, đổi chữ ở đó thì bài kiểm đỏ; không khoá nào lên nhật ký hay dòng lệnh» chưa?
- Kết quả nào là SỐNG: [đề xuất] Sổ tay đưa bản có hàng riêng cho lời từ chối của cửa cách ly: dừng và kiểm cách ly, không bảo chờ, chạy lại hay xoay mật khẩu; đăng nhập thử hỏng vì lý do khác mật khẩu thì nhật ký in lý do đã che khoá, và lượt đỏ thì dòng cuối nói lỗi gốc; chữ lý do mà bước kiểm nhanh chờ lấy từ chính mô-đun sức khoẻ, đổi chữ ở đó thì bài kiểm đỏ; không khoá nào lên nhật ký hay dòng lệnh
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Sổ tay đưa bản có hàng riêng cho lời từ chối của cửa cách ly: dừng và kiểm cách ly, không bảo chờ, chạy lại hay xoay mật khẩu; đăng nhập thử hỏng vì lý do khác mật khẩu thì nhật ký in lý do đã che khoá, và lượt đỏ thì dòng cuối nói lỗi gốc; chữ lý do mà bước kiểm nhanh chờ lấy từ chính mô-đun sức khoẻ, đổi chữ ở đó thì bài kiểm đỏ; không khoá nào lên nhật ký hay dòng lệnh» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)
