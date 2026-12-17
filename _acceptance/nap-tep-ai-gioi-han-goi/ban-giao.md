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

1. Chờ giám sát nhắn «ghi danh A» rồi mới chạy `ghi-danh A` từ worktree này. Trước đó không chạy lệnh nào của đợt: sổ đợt
   còn ghi worktree này cho dãy L.
2. Chủ kho trả lời thẻ. Máy không ký thay.
3. Hạng T3: lập kế hoạch, trình chủ kho duyệt (Gate 1.5), rồi mới viết mã.
4. Trước khi viết mã, xin giám sát cho phép tệp ngoài ranh giới: `db/migrations/052_*.sql`, `db/tests/cach-ly.sql`,
   `ontology/actions.yaml` và mã sinh ra từ nó, `.env.example`, `tests/e2e-db/nap-tep-ai-gioi-han.spec.ts`, một trang
   `wiki/decisions/` (xin số).
5. Sửa `.github/workflows/deploy.yml` để truyền bốn biến là PR riêng, chờ người gộp.

## Chưa làm

- Đường nền chưa chạy.
- E1 và E5 đã chạy thử, xanh trên bài kiểm đang có; ca mới chưa viết. E2, E3, E4 chưa chạy vì cần cơ sở dữ liệu hay trình
  duyệt; bài của E4 chưa viết. E6 chỉ khai thời gian chờ.
- Không xin lượt chấm trước 03:00 ngày 18/12, và `NT-G` của dãy U chấm trước.
- Sửa `src/modules/imports/**` sẽ làm hồ sơ NT-E đã ký phải ghim lại.
