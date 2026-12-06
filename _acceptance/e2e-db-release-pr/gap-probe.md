---
slug: e2e-db-release-pr
at: 2026-12-02T15:25:00Z
verdict: findings
p0: 0
p1: 1
p2: 2
---

# Gap probe — e2e-db-release-pr

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract (AC-5), evals (E5) | Kho tạm của AC-5 không giống bản lấy nông một tầng của actions/checkout, nơi HEAD^1 không đọc được | Năm ca đạt trên kho đầy đủ; trên CI thật bước main luôn rơi vào ca (e) và chạy trọn — 0 phút bớt mà không ai thấy | Chạy đoạn lệnh trong bản git clone --depth 1; bài phá đọc cha bằng HEAD^1 đỏ với thông điệp ghim | fixed: AC-5 và E5 chạy trong bản nông một tầng qua file://, thêm bài phá HEAD^1 → 'PH-5 HONG: (a) expected same, got run' |
| P2 | evals (E2a) | Vế ghi vết của AC-2 chỉ có lượt lành | doc-that.py đọc nhầm danh sách vẫn in 0 match và đạt | Thêm lượt --pha trên cùng dữ liệu, thoát 1 với thông điệp ghim | fixed: E2a chạy qua hai-chieu.sh E2a — lượt lành và lượt --pha (design/screens/**) đỏ với 'AC-3 HONG:' |
| P2 | contract, evals | Nhánh «chỉ phần 1» của Hỏi-1 chưa có bộ đo viết trước | Chủ kho chọn chỉ phần 1; E3–E8 đỏ theo kỳ vọng cũ hoặc phải sửa eval sau cổng | Ghi hai nhánh trong evals.yaml trước cổng | fixed: contract Notes và đầu evals.yaml ghi nhánh «chỉ phần 1» (bỏ E3–E6b, E7 và E8 chạy --chi-danh-sach, E8 kỳ vọng 0) |
