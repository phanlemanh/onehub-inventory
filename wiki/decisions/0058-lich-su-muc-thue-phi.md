---
type: decision
title: Về tay tính theo mức thuế phí đang áp lúc đặt giá
links:
  [
    ontology/entities/FeeScheduleVersion.yaml,
    ontology/entities/Listing.yaml,
    db/migrations/023_lich_su_muc_thue_phi.sql,
    src/modules/company-config/fee-schedule.ts,
    src/modules/company-config/fee-store.ts,
    _acceptance/lich-su-muc-thue-phi/contract.md,
  ]
sources:
  [
    _acceptance/lich-su-muc-thue-phi/decisions.jsonl,
    docs/superpowers/specs/2026-11-29-lich-su-muc-thue-phi-design.md,
  ]
---

# 0058 Về tay tính theo mức thuế phí đang áp lúc đặt giá

## Status

Accepted, 2026-11-29, cùng hàng 19b «Lịch sử mức thuế phí». Chủ kho ký Cổng Phạm vi và cổng kế hoạch cùng ngày (Hỏi-1:
dữ liệu đang có tính theo một mức «từ trước» cho mọi sàn; Hỏi-2: giữ mức, không giữ con số Về tay). Sửa đổi
[0037](0037-thue-phi-la-du-lieu-cua-san.md).

## Context

Hàng 19 (quyết định 0037) tính Về tay lúc đọc, từ Giá chào, Điều kiện phí và mức đang áp. Đổi mức thì Về tay của mọi giá
cũ đổi theo. Quỹ hàng giữ luật «mỗi giá bao phí mang kèm định nghĩa bao phí của sàn lúc tính»
(`docs/tri-thuc/wiki/chu-de/cai-dat-san.md`). Chép mức vào từng giá thì `listings` phải đọc bảng của `company-config` từ
trigger, vượt cửa mô-đun (`architecture/modules.yaml`).

## Decision

- `company-config` giữ các mức đã áp: bảng chỉ thêm `company_fee_schedule_versions`, một dòng mỗi lần Lưu làm đổi mức
  (kể cả đổi tên khoản riêng), mang trọn mức và lúc bắt đầu. Lúc bắt đầu là giờ của cơ sở dữ liệu lúc ghi, sau khoá của
  sàn. Không sửa, không xoá; một mức hết áp khi mức kế bắt đầu.
- `listings` giữ lúc đặt giá: cột `price_set_at`, do trigger `listings_price_set_at` đặt khi Giá chào hay Điều kiện phí
  khác trước; mọi lối ghi khác giữ nguyên, kể cả lối gửi kèm cột.
- Một hàm thuần `feeVersionAt` cạnh `netToSeller` chọn mức đang áp lúc đặt giá; trang Bảng hàng ghép hai mô-đun qua cửa
  công khai.
- Migration 023 ghi một mức «từ trước» cho mọi sàn có lúc ấy, bằng trọn mức đang áp, và chép `updated_at` sang
  `price_set_at` trước khi tạo trigger, nên không giá nào đổi một đồng.
- Sàn tạo sau migration 023 mà chưa Lưu lần nào không có dòng mức; Về tay theo mức mặc định của lõi. Lần Lưu đầu của sàn
  ấy ghi mức trước đó rồi mới ghi mức mới. Luật cho người sau: đổi hằng của khoản theo luật trong mã thì migration đi
  kèm ghi mức «từ trước» cho mọi sàn chưa có dòng.

## Consequences

- Đổi mức không đổi Về tay của giá đã đặt; đặt lại Giá chào hay Điều kiện phí là cách đưa một tin sang mức mới. Lệnh
  «tính lại theo mức hiện hành» là việc sau.
- Phần Thuế phí có khung chỉ đọc «Các mức đã áp» cho bốn vai.
- Giá ghi đúng trong lúc một lần Lưu chưa ghi mức có thể rơi vào mức cũ trong vài mili giây; bài `dua-gia-va-luu` ghi
  lại hành vi ấy.
- Hàng 3c đọc «theo mức nào» cho sự kiện đổi giá qua `feeVersionAt` của `company-config`.
