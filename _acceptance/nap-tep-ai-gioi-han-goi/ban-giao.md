# Bàn giao NT-K, 17/12/2026

Dành cho phiên mở lại worktree này trên tài khoản khác.

## Đang ở đâu

- Chủ kho gõ «Duyệt» ở Cổng Phạm vi ngày 17/12 (Hỏi-1 không đo lại, Hỏi-2 50 lần và 40 cột). Việc kế: kế hoạch và Gate 1.5.
  Chưa có mã sản phẩm.
- Chữ Cổng Đáng đã ghi: `decision: build` trong `opportunity.md`, kèm nguyên văn lời chủ kho «Build cả sáu» ở dòng đầu
  `decisions.jsonl`.
- PR nháp 334, nhánh `claude/nt-k-gioi-han-goi-ai-ee2229`.

## Câu hỏi trên thẻ

- Hỏi-1: sửa phép đếm trần 20 trường rồi có đo lại bằng AI thật không? Khuyên không. Lối khác: chủ kho tự chạy
  `make eval`, khoảng 1 USD và 5 phút.
- Hỏi-2: mỗi sàn được gọi AI bao nhiêu lần một ngày, mỗi lần bao nhiêu cột? Khuyên 50 lần và 40 cột, thường khoảng
  1 USD một sàn một ngày, nhiều nhất ước 7 USD (chưa đo). Lối khác: 20 lần và 40 cột, nhiều nhất ước 3 USD.

## Việc kế

1. Chủ kho duyệt kế hoạch `docs/superpowers/plans/2026-12-17-nap-tep-ai-gioi-han-goi.md` (Gate 1.5). Chưa duyệt thì chưa viết
   mã.
2. Tệp ngoài vùng: A-48 đã duyệt một phần, trang quyết định là 0084. `db/tests/cach-ly.sql`, `ontology/actions.yaml`,
   `src/generated/**`, `tools/deploy/len-ban.mjs`, `deploy.test.ts`, `dua-ban-len.md`, `xoay-khoa.md` chờ PR 337 gộp và giám
   sát nhắn. A-50 đã duyệt: `call-days.ts` viết được
   ngay sau khi kế hoạch được duyệt; `cach-ly.sh`, hai tệp phá thử và `bang-quyen.db.test.ts` chờ cùng PR 337.
   Không cần phép đo khuôn: kế hoạch không đổi tệp màn nào của bảy nhóm (giám sát hỏi ở G-1712-4).
3. Sửa `.github/workflows/deploy.yml` để truyền bốn biến là PR riêng, chờ người gộp.

## Chưa làm

- Đường nền chưa chạy.
- E1 và E5 đã chạy thử, xanh trên bài kiểm đang có; ca mới chưa viết. E2, E3, E4 chưa chạy vì cần cơ sở dữ liệu hay trình
  duyệt; bài của E4 chưa viết. E6 chỉ khai thời gian chờ.
- Không xin lượt chấm trước 03:00 ngày 18/12, và `NT-G` của dãy U chấm trước.
- Sửa `src/modules/imports/**` sẽ làm hồ sơ NT-E đã ký phải ghim lại.
