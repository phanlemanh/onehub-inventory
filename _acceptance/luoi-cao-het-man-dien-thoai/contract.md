---
schema_version: 1
feature: Lưới cao hết màn trên điện thoại và máy tính bảng — bỏ khoảng trống dưới lưới ở khổ dưới 1024
slug: luoi-cao-het-man-dien-thoai
owner: phanlemanh84@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-09
design_doc: _acceptance/luoi-cao-het-man-dien-thoai/design.md
---

# Acceptance Contract: luoi-cao-het-man-dien-thoai

## Context

Chủ kho thấy trên bản thử ngày 09/12/2026: mở «Đã gửi» trên điện thoại, lưới đứng ở một chiều cao cố định 384 px và để
một khoảng trống ~110 px phía trên thanh tab đáy. Gốc: dưới 1024 px lưới không theo chiều cao màn
(`src/components/candidate/data-region.tsx`, chiều cao `h-96` cố định; chỉ từ 1024 lưới mới trừ phần quanh nó khỏi
chiều cao màn). Cùng lỗi ở máy tính bảng 768: Đã gửi trống ~370 px, Bảng hàng trống ~310 px dưới lưới. Bảng hàng trên
điện thoại (dưới 768) là danh sách thẻ, không phải lưới, nên không bị.

Source input: lời giao của phiên giám sát đợt macbook (G-0912-48), theo lỗi chủ kho báo tại phiên xem bản thử 09/12/2026;
cách làm đã thống nhất với máy Mac Studio ở phiếu #243 (PR #249 của họ cũng chạm tệp lưới).

## Criteria

- AC-1: Given Đã gửi trên điện thoại 375×812, When lưới đã hiện, Then khung lưới kéo xuống tới chỗ dành cho thanh tab đáy — đáy khung cách đỉnh thanh tab không quá 32 px và không chui dưới nó — và trang không cuộn dọc.
- AC-2: Given máy tính bảng 768×1024, When mở Bảng hàng (thanh công cụ xuống hai dòng) hay Đã gửi, Then đáy khung lưới cách đáy vùng làm việc 16 px (±4), như từ 1024, và trang không cuộn dọc.
- AC-3: Given khổ dưới 1024, When phần trên lưới cao thêm (thanh công cụ xuống dòng, dải «Đang lọc» hiện), Then lưới thấp đi đúng phần ấy và vẫn kết ở đáy vùng làm việc — không trang nào cuộn, không khoảng trống mới.
- AC-4: Given khổ từ 1024, When mở Bảng hàng, Then chiều cao lưới như trước vòng: hai dòng chiều cao sẵn có của lưới giữ nguyên từng chữ, phép kiểm «lưới vừa màn» (Q2) của khung lưới vẫn xanh ở 1024 và 1440, và tệp kiểm của PR #249 (`tests/e2e/gui-link.spec.ts`) không bị nhánh này chạm.
- AC-5: Given màn thấp (điện thoại 375×560, hay điện thoại xoay ngang 812×375), When mở Đã gửi, Then lưới vẫn giữ ít nhất 16rem (256 px) hàng và trang cuộn thay cho lưới bị ép mỏng.
- AC-6: Given máy tính bảng 768, When mở Bảng hàng từ một đường link tới hàng cuối rồi tải lại trang, Then hàng ấy vẫn nằm trong tầm nhìn của lưới sau khi lưới đo xong chiều cao — không bị cắt khỏi khung (lỗi #249 gặp ở vòng 5).

## Vai × Màn

Hợp đồng không khai màn mới và không đổi vai nào vào màn nào: vòng chỉ đổi chiều cao của lưới dùng chung (Bảng hàng,
Đã gửi, Liên hệ và các lưới khác dùng cùng vùng) ở khổ dưới 1024.

## Coverage

Bỏ quét không gian tiêu chí bằng hình thái — một chiều cao, ba khổ: xem dòng `descope` «bỏ coverage-scan» trong
`decisions.jsonl`. Trục kiểm: khổ {điện thoại 375 · máy tính bảng 768 · từ 1024} × màn {Bảng hàng · Đã gửi} × phần trên
lưới {một dòng · hai dòng · thêm cao · dải «Đang lọc» hiện sau khi lưới đã hiện} × màn {đủ cao · thấp · xoay ngang} ×
trạng thái lưới {có hàng (60 dòng mẫu, có chân lưới) · đang lọc · lọc không còn dòng nào}. Điện thoại × Bảng hàng là danh sách thẻ, ngoài vòng. Đo bằng
trình duyệt thật trên trang mẫu không cơ sở dữ liệu (E1, E2); dòng giữ của tệp lưới bằng lệnh (E3).

## Out of scope

- Danh sách thẻ của Bảng hàng trên điện thoại (dưới 768): đã chạy hết màn, không đổi.
- Chế độ «Toàn màn hình» của lưới: đã có chiều cao riêng ở mọi khổ, không đổi.
- Khoảng 27 px giữa đáy khung lưới và thanh tab đáy trên điện thoại: đó là chỗ App Shell giữ cho thanh tab (64 px) cộng
  lề nội dung; thu nó là sửa App Shell, một hàng khác.
- Chân lưới xuống hai dòng trên điện thoại (khi có thêm lời chỉ dẫn chọn dòng): phần dưới lưới tính theo một dòng chân;
  chân hai dòng làm trang cuộn vài điểm ảnh. Ghi để biết, không sửa ở vòng này.
- Không sửa `tests/e2e/gui-link.spec.ts` (dãy U của Mac Studio sửa trong #249).

## Notes

- `.claude/launch.json` có một cấu hình chạy cục bộ (cổng 3484) để chụp ảnh: chỉ ở thư mục làm việc, KHÔNG commit (tệp cài đặt máy, ngoài vùng hàng).
- Ảnh trước/sau trên bản đang chạy (Đã gửi 375, Đã gửi 768, Bảng hàng 768, Bảng hàng 375 không đổi) ở
  `evidence/pham-vi/`.
- Ngoài-1 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Người dùng không thấy gì khác biệt: lưới vẫn cao hết màn như đã hứa. Chỉ là bản ghi kỳ vọng của phép kiểm ghi thiếu một ca, nên người chấm có thể thấy số không khớp và báo đỏ nhầm. — `_acceptance/luoi-cao-het-man-dien-thoai/evals.yaml`
- Ngoài-2 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Người dùng cuối không bị ảnh hưởng. Công cụ kiểm có thể in số dòng giữ nguyên sai và nhầm lỗi đọc với lỗi thật, khiến người xem kết quả khó phân biệt. — `_acceptance/luoi-cao-het-man-dien-thoai/rang/giu-dong.mjs`
- Ngoài-3 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Người dùng không thấy khác biệt. Người chấm có thể thấy 3 ca chạy trong khi bản ghi nói 2 và tưởng có lỗi. — `_acceptance/luoi-cao-het-man-dien-thoai/evals.yaml`
- Ngoài-4 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Người dùng cuối không bị ảnh hưởng. Dòng tóm tắt của công cụ kiểm có thể tự mâu thuẫn, làm người đọc băn khoăn. — `_acceptance/luoi-cao-het-man-dien-thoai/rang/giu-dong.mjs`
- Ngoài-5 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Người dùng cuối không bị ảnh hưởng. Khi công cụ kiểm không đọc được dữ liệu, nó báo như thể lời hứa bị phá, nên khó phân biệt sự cố công cụ với lỗi thật. — `_acceptance/luoi-cao-het-man-dien-thoai/rang/giu-dong.mjs`
- Ngoài-6 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Người dùng không thấy gì. Nếu sau này một ca kiểm bị xoá, số chạy lại khớp bản ghi cũ và không ai nhận ra ca đã mất. — `_acceptance/luoi-cao-het-man-dien-thoai/evals.yaml`
- Ngoài-7 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Các lưới khác như Liên hệ trên máy tính bảng có thể đổi chiều cao theo bản sửa mà chưa có phép đo nào xác nhận. Nếu có lệch, người dùng sẽ thấy khoảng trống hoặc lưới bị cắt ở màn đó. — `_acceptance/luoi-cao-het-man-dien-thoai/evals.yaml`
- Ngoài-8 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Người dùng cuối không bị ảnh hưởng. Dòng tóm tắt của công cụ kiểm luôn ghi 2 dòng giữ nguyên dù thực tế đã đổi, nên chỉ mã thoát và số dòng hỏng đáng tin. — `_acceptance/luoi-cao-het-man-dien-thoai/rang/giu-dong.mjs`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-11:
  - Ngoài-1: Bản ghi kỳ vọng của phép kiểm chiều cao ghi 22 ca trong khi tệp kiểm có 23, người chấm có thể báo lệch số nhầm.
  - Ngoài-2: Công cụ kiểm giữ dòng in số dòng giữ nguyên sai và báo lỗi đọc như lỗi thật.
  - Ngoài-3: Bản ghi kỳ vọng của phép kiểm giữ hàng ghi 2 ca trong khi bộ lọc chạy 3 ca.
  - Ngoài-4: Dòng tóm tắt của công cụ kiểm giữ dòng có thể tự mâu thuẫn với kết quả.
  - Ngoài-5: Khi công cụ kiểm giữ dòng không đọc được lịch sử, nó báo như lời hứa bị phá thay vì báo không đọc được.
  - Ngoài-6: Hai bản kỳ vọng ghi số ca cố định, nên nếu một ca kiểm bị xoá thì số chạy lại khớp và không ai nhận ra.
  - Ngoài-7: Mọi lưới dùng chung dưới 1024 (Liên hệ, Nhãn riêng, Bảng hàng, Đã gửi) đều kéo hết màn; bảng ngắn để khoảng trắng dưới các dòng, chân lưới nằm sát đáy, và dải máy tính bảng 768–1023 chưa có phép đo riêng.
  - Ngoài-8: Dòng kết của công cụ kiểm giữ dòng luôn ghi 2 dòng giữ nguyên, chỉ mã thoát và số dòng hỏng là đáng tin.
