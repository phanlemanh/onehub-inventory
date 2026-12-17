---
slug: khoa-nguoi-ban-giao
plan_approved_by: Phan Le Manh
plan_approved_at: 2026-12-14
---

# Kế hoạch — khoa-nguoi-ban-giao (hàng 18a)

Kế hoạch đầy đủ: `docs/superpowers/plans/2026-12-14-khoa-nguoi-ban-giao.md`. Chủ kho duyệt ở Gate 1.5 ngày 14/12, cùng
hướng A (màn riêng Cài đặt › Bàn giao) và khuyến nghị Hỏi-6 (nút Bàn giao luôn bấm được, báo thiếu dưới ô).

| #   | Việc                                                                   | Phục vụ                 | independent |
| --- | ---------------------------------------------------------------------- | ----------------------- | ----------- |
| 1   | Mô hình: bốn thao tác, thực thể `MemberHandover`, nhãn, `make gen`     | AC-10                   | false       |
| 2   | Cơ sở dữ liệu: migration 038, khoá ở hai điểm chung, bàn giao, hoàn tác | AC-2, AC-3, AC-6, AC-8, AC-9 | false |
| 3   | Máy chủ: khoá, mở khoá, bàn giao, hoàn tác qua `/api/v1`              | AC-1, AC-4, AC-5, AC-7  | false       |
| 4   | Màn Thành viên: Khoá, Mở khoá, nhãn «Đã khoá»                          | AC-1, AC-4, AC-5        | true        |
| 5   | Màn Cài đặt › Bàn giao                                                 | AC-6, AC-7, AC-8        | true        |
| 6   | Bộ chạy eval và bài kiểm trình duyệt (khi C nhả `s4`)                  | mọi tiêu chí            | false       |
| 7   | Trang quyết định wiki, nhật ký, `make check`, `implemented`            | mọi tiêu chí            | false       |

`src/modules/identity/permissions.test.ts` chỉ sửa sau khi #306 gộp. Hai tệp bản mẫu trong `src/app/(app)/proto/[slug]/`
gỡ trước Cổng Bằng chứng.
