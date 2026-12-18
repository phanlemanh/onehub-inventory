---
type: decision
title: Gỡ thành viên chỉ sau khoá và bàn giao, giữ dòng để giữ tên
links:
  [
    wiki/entities/member.md,
    wiki/entities/member-handover.md,
    db/migrations/050_go_thanh_vien.sql,
    src/modules/identity/members.ts,
    "src/app/(app)/settings/members/members-screen.tsx",
    src/components/candidate/framed-list.tsx,
  ]
sources:
  [
    _acceptance/go-thanh-vien/contract.md,
    _acceptance/go-thanh-vien/plan.md,
    "_acceptance/go-thanh-vien/decisions.jsonl (d-20261217T115247Z-24)",
  ]
---

# 0090 Gỡ thành viên chỉ sau khoá và bàn giao, giữ dòng để giữ tên

## Status

Accepted, 2026-12-17. Chủ kho duyệt kế hoạch thi công của hồ sơ `go-thanh-vien` (hàng 18c) và chọn lối B cho chỗ đặt
việc trên dòng («Áp lối B trong 18c»).

## Context

Hàng 18a cho Quản trị sàn khoá người đã nghỉ và bàn giao căn, khách của họ. Người bị khoá vẫn nằm trong danh sách
Thành viên mãi, và không có cách nào đưa họ ra khỏi sàn. Gỡ hẳn dòng thành viên thì tên người ấy biến khỏi lịch sử căn,
khách, bàn giao và nhật ký quản trị, nơi tên được đọc theo dòng thành viên của sàn.

## Decision

- Gỡ là một trạng thái của dòng thành viên (`removed_at`, `removed_by`), không phải xoá dòng. Dòng đã gỡ không hiện ở
  danh sách, ở màn Bàn giao, ở ô chọn người; tên vẫn đọc được trên lịch sử.
- Chỉ gỡ được người đã khoá. Ràng buộc «đã gỡ thì đã khoá» nằm trong cơ sở dữ liệu, nên mọi cửa đã đóng cho người bị
  khoá (phiên, đăng nhập, vai, bảng quyền, ô chọn) đóng luôn cho người đã gỡ, không phải viết lại từng cửa.
- Chỉ gỡ được người không còn căn hay khách nào đứng tên, cùng một cách đếm với màn Bàn giao. Hộp Gỡ nói câu «Nhờ Trưởng
  nhóm bàn giao trước» thay vì tự chuyển.
- Một chốt chặn trong cơ sở dữ liệu từ chối gán căn hay khách cho người đã gỡ, ở mọi đường ghi.
- Mời lại cùng email làm dòng cũ sống lại với vai mới, không khoá; nhật ký ghi một dòng mời.
- Mọi việc trên một dòng của màn Thành viên vào một nút «…» (luật «…» của `design/behaviors.md`): Đổi vai, Khoá hay Mở
  khoá, rồi Gỡ khỏi sàn chữ đỏ ở cuối. Khung danh sách dùng chung có thêm một cách đặt (mặc định tắt) để nút «…» đứng
  cùng dòng với tên khi khung hẹp.

## Consequences

- Hai hàm đặc quyền mới (`app.member_remove`, `app.member_not_removed_guard`) vào danh sách cho phép của bộ cách ly.
- Các màn và bài trình duyệt từng bấm nút chữ «Đổi vai», «Khoá», «Mở khoá» nay đi qua «…».
- Người đã gỡ không tự rời sàn được: chỉ Quản trị sàn gỡ, và không tự gỡ chính mình.

## Alternatives

- Xoá dòng thành viên: mất tên trên lịch sử, và khoá ngoại từ các bảng cũ chặn xoá. Bỏ.
- Gỡ kèm tự chuyển căn, khách cho người nhận: trùng việc của màn Bàn giao và dồn hai quyết định vào một hộp. Bỏ.
- Giữ nút chữ trên dòng và thêm nút «Gỡ khỏi sàn»: dòng đã khoá có ba nút, khổ hẹp tràn ngang. Chủ kho chọn lối B.
