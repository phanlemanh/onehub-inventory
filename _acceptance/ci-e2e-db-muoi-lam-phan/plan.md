---
slug: ci-e2e-db-muoi-lam-phan
plan_approved_by: Phan Le Manh
plan_approved_at: 2026-12-30
---

# Kế hoạch: e2e-db mười lăm phần

Chép nguyên mục «Kế hoạch» của `design.md`, là bản chủ kho đã duyệt cùng Cổng Phạm vi.

1. Bài kiểm mới viết trước, thấy đỏ, rồi sửa kịch bản.
2. Chạy từng phép phá, mỗi phép phải đỏ đúng lời báo của nó.
3. Chủ kho áp bản vá `ci.yml` lên nhánh và cho đẩy; CI chạy một lượt trọn.
4. Chấm một vòng: E1 tới E7 và E9 là bài nhẹ, không cần trình duyệt hay Postgres; E8 chỉ đọc lượt CI đã chạy.

**Thiết kế:** `design.md` · **Hợp đồng:** `contract.md` · **Phép đo:** `evals.yaml`.
