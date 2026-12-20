---
slug: bang-hang-mot-dong-cong-cu
at: 2026-12-19T00:00:00Z
route: /inventory (sàn mẫu của máy phát triển, Playwright, 1024 × 768, 1440 × 900 và 360 × 800)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (ảnh trên thẻ Cổng Phạm vi)
options: _acceptance/bang-hang-mot-dong-cong-cu/figures/truoc-sau-1024.jpg
divergence: none
ds_skill: repo-tokens
states: [truoc, mo-trang, trang-thai-mo, hien-thi-mo, dang-ban, dien-thoai, dien-thoai-trang-thai-mo]
breakpoints: [mobile-360, tablet-1024, desktop-1440]
themes: [light]
patched: 0
deferred: 2
---
# design-pass — bang-hang-mot-dong-cong-cu

Bản bấm được là mã thật của hàng trong worktree (chưa commit, tệp vá ở
`.acceptance-runs/bang-hang-mot-dong-cong-cu/ban-bam-duoc.patch`), dựng trên Bảng hàng đang chạy của main `9b0ef1a9`
theo bản thử `79fff49b`, `f363404c`. Ứng viên ReUI đã soi: `data-grid-columns-4` (lọc trái, «Settings» phải — cùng hình
với bản thử, chọn), `data-grid-filtering-2` (thẻ trạng thái có số trên một dải — đúng kiểu chủ kho bỏ ngày 16/12),
`data-grid-base-6`, `data-grid-base-7` (lọc gom trong một nút «Filters» cạnh ô tìm). Không cài khối nào: nút và menu dùng
`DropdownMenu`, `ButtonGroup` đã có trong kho.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| truoc | tablet-1024 | light | evidence/design-pass/truoc-1024.png |
| truoc | desktop-1440 | light | evidence/design-pass/truoc-1440.png |
| truoc | mobile-360 | light | evidence/design-pass/truoc-360.png |
| mo-trang | tablet-1024 | light | evidence/design-pass/sau-1024.png |
| mo-trang | desktop-1440 | light | evidence/design-pass/sau-1440.png |
| trang-thai-mo | desktop-1440 | light | evidence/design-pass/sau-1440-trang-thai-mo.png |
| hien-thi-mo | desktop-1440 | light | evidence/design-pass/sau-1440-hien-thi-mo.png |
| dang-ban | desktop-1440 | light | evidence/design-pass/sau-1440-dang-ban.png |
| dang-ban | tablet-1024 | light | evidence/design-pass/sau-1024-dang-ban.png |
| dien-thoai | mobile-360 | light | evidence/design-pass/sau-360.png |
| dien-thoai-trang-thai-mo | mobile-360 | light | evidence/design-pass/sau-360-trang-thai-mo.png |

## Cảnh ngữ-cảnh

- Khung thật: thanh công cụ nằm trong vùng lưới của Bảng hàng, trong App Shell (host-embedded), không cần cảnh rời.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token

- Không có.

### Nhóm 2 — đòi-đổi-DS/component (để S3)

- Nhóm «Góc nhìn | Hiển thị» bọc nút lưu góc nhìn (hiện khi có thay đổi) trong cùng `ButtonGroup`: chưa chụp ca có nút
  lưu; S3 kiểm viền giữa ba nút.
- Chưa chụp giao diện tối và ca cột hồ sơ mở bên cạnh: S3 chụp ở lượt e2e (E10).
