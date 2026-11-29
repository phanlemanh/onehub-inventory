---
slug: them-can
at: 2026-11-29T08:33:44.498Z
sha: b44f6c3a0836eaa4314df7ca8df9ed3ae13a81f9
nen: xanh
cong_cu: xanh
suite: xanh
luoi: xanh
engine: xanh
---

## Dòng đỏ

- không có

## Dòng vàng

- không có

## Ghi chú (dẫn, không đo lại)

Hàng 12 không tự đo; dẫn lượt dùng chung theo G-2911-65 (số do G báo ở G-2911-74). Nguồn: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/duong-nen.md`, mục «Ghi chú
của dãy K», nhánh `claude/khung-luoi-va-ngan-chi-tiet-2-783ca9` @5e743c23.

- `make check`: 2914 ca đơn vị đạt, 2 bỏ qua; không đỏ nào thuộc main.
- `make e2e` bốn khổ: 1458 đạt, 0 đỏ, 0 chập chờn.
- Lưới trước gộp và engine: xanh ở phần của main.
- Lượt gốc có một dòng đỏ «nen suite: DO SAN executors.script.check ma 2»: bước design-assembly của chính hàng
  khung-luoi-va-ngan-chi-tiet-2 (`pattern:ho-so-can` chờ chủ kho giữ), không thuộc main; vi phạm lưới duy nhất cũng của hàng ấy.
