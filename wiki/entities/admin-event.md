---
type: entity
title: AdminEvent (Sự kiện quản trị)
links: [ontology/entities/AdminEvent.yaml, wiki/decisions/0075-nhat-ky-quan-tri-thuoc-identity.md]
sources: ["_acceptance/bang-quyen-va-nhat-ky/design.md"]
summary: một dòng nhật ký quản trị của sàn — ai mời, đổi vai, đổi cấu hình, mở số; chỉ thêm, không giữ số hay tên
---

# AdminEvent (Sự kiện quản trị)

## Definition

Mỗi dòng là một việc quản trị của sàn: mời người, đổi vai của một người, đổi cấu hình sàn (thuế phí, nhãn riêng, trường,
tên gọi, khuôn nạp) hay mở số (từ hồ sơ căn hoặc màn Liên hệ). Dòng ghi ai làm, vai lúc làm, lúc nào, và mã của thứ bị
đổi — không giữ số điện thoại, tên hay chữ người gõ. Riêng của ta; RESO không có khái niệm này.

## Rules

- Cơ sở dữ liệu ghi dòng trong cùng giao dịch với việc; việc hỏng thì không có dòng.
- Không vai nào chèn, sửa hay xoá dòng trực tiếp (Hỏi-5 của hàng `bang-quyen-va-nhat-ky`).
- `item` là mã, tối đa 80 ký tự; không cột nào giữ số hay tên.
- Cách ly theo sàn như mọi bảng của sàn (SP-1); không dùng ngoại lệ của identity (quyết định 0075).

## Where in the code

- Bảng `admin_events`, hàm trigger `app.admin_event_record()` và hàm tên người `app.admin_log_people(uuid[])`:
  `db/migrations/032_nhat_ky_quan_tri.sql`. Trigger gắn trên tám nguồn: thành viên (mời, đổi vai), bốn bảng của lớp
  riêng, bản mức Thuế phí, hai bảng dấu mở số. Dấu mở số có trước `032` được chép một lần, đúng người, đúng lúc.
- Chỉ trigger ghi: bảng không có luật thêm dòng, vai API chỉ đọc; một trigger chặn sửa, xoá, cắt bảng cho mọi vai.
- Câu của từng dòng: `src/modules/identity/admin-log.ts` (chữ của khái niệm lấy từ `ontology/labels.yaml`).
- Cửa đọc `GET /api/v1/admin-log?kind=&after=`: `src/modules/identity/admin-log-http.ts`, 50 dòng mới nhất mỗi trang,
  con trỏ theo (lúc, mã dòng). Loại là `roles`, `config` hoặc `phone-reveal`, vắng là tất cả; hai từ tiếng Việt của
  lượt đầu (`loai`, `sau`) bị từ chối (chủ kho, 09/12/2026: «Từ khoá nhật ký: đổi ngay»). Mã căn của dòng mở số đọc qua `listingUnitCodes` của mô-đun tin rao.
- Trang `/settings/admin-log`: `src/app/(app)/settings/admin-log/page.tsx` và `src/modules/identity/ui/admin-log-list.tsx`.
- Chỉ Quản trị sàn đọc (`viewAdminLog`, Hỏi-2).

## History

- 2026-12-09: khai ở S1 của hàng `bang-quyen-va-nhat-ky`.
- 2026-12-09: dựng ở S3 của hàng `bang-quyen-va-nhat-ky` — bảng, trigger, cửa đọc và trang Cài đặt › Nhật ký quản trị.
