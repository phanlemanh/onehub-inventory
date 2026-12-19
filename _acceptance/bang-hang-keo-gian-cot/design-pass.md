---
slug: bang-hang-keo-gian-cot
at: 2026-12-19T15:04:36Z
route: /inventory (sàn mẫu của máy phát triển, Playwright, 768, 1024 × 768 và 1440 × 900)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (ảnh trên thẻ Cổng Phạm vi)
options: _acceptance/bang-hang-keo-gian-cot/figures/hoi-1-nho-o-dau.jpg
divergence: none
ds_skill: repo-tokens
states: [truoc, mo-trang, re-mep, dang-keo, da-keo, hien-thi-da-keo, phim, dung-yen-het-muc, hep-nhat]
breakpoints: [tablet-768, tablet-1024, desktop-1440]
themes: [light]
patched: 0
deferred: 3
---
# design-pass — bang-hang-keo-gian-cot

Bản bấm được dựng trên main `c4ebf743` theo bản thử `2d58bedf`, thêm phần bàn phím và mức tổng 80 %; chưa commit, tệp vá ở
`.acceptance-runs/bang-hang-keo-gian-cot/ban-bam-duoc.patch`. Không cài khối ReUI nào (lý do ở `chung-minh-man.md`).

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| truoc | desktop-1440 | light | evidence/design-pass/truoc-1440-mo-trang.png |
| truoc | tablet-1024 | light | evidence/design-pass/truoc-1024-mo-trang.png |
| mo-trang | desktop-1440 | light | evidence/design-pass/sau-1440-mo-trang.png |
| mo-trang | tablet-1024 | light | evidence/design-pass/sau-1024-mo-trang.png |
| re-mep | desktop-1440 | light | evidence/design-pass/sau-1440-re-mep.png |
| dang-keo | desktop-1440 | light | evidence/design-pass/sau-1440-dang-keo.png |
| da-keo | desktop-1440 | light | evidence/design-pass/sau-1440-da-keo.png |
| hien-thi-da-keo | desktop-1440 | light | evidence/design-pass/sau-1440-hien-thi-da-keo.png |
| phim | desktop-1440 | light | evidence/design-pass/sau-1440-phim.png |
| dung-yen-het-muc | desktop-1440 | light | evidence/design-pass/sau-1440-dung-yen-het-muc.png |
| dung-yen-het-muc | tablet-1024 | light | evidence/design-pass/sau-1024-dung-yen-het-muc.png |
| dung-yen-het-muc | tablet-768 | light | evidence/design-pass/sau-768-dung-yen-het-muc.png |
| hep-nhat | desktop-1440 | light | evidence/design-pass/sau-1440-hep-nhat.png |

Số đo cùng lượt chụp: chưa kéo thì cả 14 cột chênh 0 điểm ảnh so main ở 1024 và 1440; mép cột thả ra cách vạch 1 điểm ảnh;
tải lại trang còn nguyên bề rộng; Căn và Toà kéo hết mức thì các cột cuộn còn 26 % (1440), 28 % (1024), 24 % (768).

## Cảnh ngữ-cảnh

- Khung thật: mép kéo nằm ở đầu cột của Bảng hàng, trong App Shell (host-embedded), không cần cảnh rời.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token

- Không có.

### Nhóm 2 — đòi-đổi-DS/component (để S3)

- Khi đi bằng phím, mép cột hiện một dải xanh rộng 10 điểm ảnh, đậm hơn viền tiêu điểm của ô lọc bên cạnh: S3 đổi sang viền
  tiêu điểm chung của kho (`--focus-ring-width`).
- Đang kéo thì mép cũ ở đầu cột vẫn sáng cạnh vạch dẫn: hai vạch cùng lúc; S3 tắt mép cũ khi đang kéo.
- Chưa chụp giao diện tối, ca ít cột (phần dư sang phải) và kéo bằng ngón tay: bản bấm được chưa có luật phần dư; S3 dựng và
  chụp ở lượt e2e (E1, E10).

## Ảnh của Cổng Bằng chứng

- `evidence/sau/`: mười khung chụp từ sản phẩm ở bản sửa sau lượt chấm 3 (commit thêm hai khung cột ghim phải) bằng `rang/chay.sh anh`, sàn mẫu.
- `evidence/truoc/` và `evidence/ban-thu/`: chép từ `evidence/design-pass/` (màn trước khi có mép kéo, và bản bấm được theo
  bản thử `2d58bedf` trên main `c4ebf743`), đặt lại tên cho khớp khung bên `sau/`.
