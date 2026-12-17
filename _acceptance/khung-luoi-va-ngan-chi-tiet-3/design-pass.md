---
slug: khung-luoi-va-ngan-chi-tiet-3
at: 2026-12-12T08:40:00Z
route: http://localhost:3486/proto/khung-luoi-va-ngan-chi-tiet-3
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (ghim)
options: http://localhost:3486/proto/khung-luoi-va-ngan-chi-tiet-3 (bảng ghim «Bản mẫu VP10-3»: Hỏi-1, Hỏi-3, Hỏi-4, mỗi lối một tên, lời máy khuyên ghim cạnh lối)
divergence: opened
ds_skill: inventory-ui
states: [hom-nay, sau-vong, sau-vong-hoi4-a, sau-vong-hoi4-b, chon-dong-hoi1-a, chon-dong-hoi1-b, hom-nay-chon-dong, hoi-3-bang-ghim]
breakpoints: [desktop-1440, desktop-1024, mobile-360, mobile-320]
themes: [light, dark]
patched: 2
deferred: 0
---
# design-pass — khung-luoi-va-ngan-chi-tiet-3

Bản bấm là màn Bảng hàng thật của công ty mẫu trong vỏ ứng dụng thật, ở route chỉ có khi chạy dev
(`src/app/(app)/proto/khung-luoi-va-ngan-chi-tiet-3/`; cổng 3486 của phiên, không dùng cổng 3470 trong
`design_pass.proto_route`). Ý định của vòng vẽ lên màn bằng một lớp CSS theo token trong thư mục proto (`proto.css`),
không sửa tệp nào của `src/components` hay `src/modules`; S3 dựng cùng điều ấy trong khuôn của kho. «Hôm nay» và «Sau
vòng» chuyển bằng bảng ghim, để anh thấy vật đang có trước khi chọn lối.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| hom-nay | desktop-1440 | light | evidence/design-pass/hom-nay--1440--light.png |
| hom-nay | desktop-1440 | dark | evidence/design-pass/hom-nay--1440--dark.png |
| sau-vong | desktop-1440 | light | evidence/design-pass/sau-vong--1440--light.png |
| sau-vong | desktop-1440 | dark | evidence/design-pass/sau-vong--1440--dark.png |
| sau-vong | desktop-1024 | light | evidence/design-pass/sau-vong--1024--light.png |
| hoi-3-bang-ghim | desktop-1440 | light | evidence/design-pass/hoi-3-bang-ghim--1440--light.png |
| hom-nay | mobile-360 | light | evidence/design-pass/hom-nay--360--light.png |
| hom-nay | mobile-360 | dark | evidence/design-pass/hom-nay--360--dark.png |
| sau-vong-hoi4-a | mobile-360 | light | evidence/design-pass/sau-vong-hoi4-a--360--light.png |
| sau-vong-hoi4-a | mobile-360 | dark | evidence/design-pass/sau-vong-hoi4-a--360--dark.png |
| sau-vong-hoi4-b | mobile-360 | light | evidence/design-pass/sau-vong-hoi4-b--360--light.png |
| sau-vong-hoi4-a | mobile-320 | light | evidence/design-pass/sau-vong-hoi4-a--320--light.png |
| chon-dong-hoi1-a | mobile-360 | light | evidence/design-pass/chon-dong-hoi1-a--360--light.png |
| chon-dong-hoi1-b | mobile-360 | light | evidence/design-pass/chon-dong-hoi1-b--360--light.png |
| hom-nay-chon-dong | mobile-360 | light | evidence/design-pass/hom-nay-chon-dong--360--light.png |

## Cảnh ngữ-cảnh

- Không cần: bản bấm sống trong vỏ ứng dụng thật (thanh bên, ô tìm, thanh dưới của điện thoại), không đứng một mình.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Khe đáy 16 px ở 1440 × 900: bỏ tiêu đề và lớp khung ngoài trả lại 52 px, lưới phải cao thêm 69 px mới chừa đúng 16 px
  (đo: vùng cuộn 651 px so với 582 px hôm nay) — số này là ngưỡng của AC-1.
- Thẻ điện thoại ở 320 với chip dài nhất («Đang giao dịch») và giá ở cuối dòng 1 vẫn vừa một dòng, không tràn ngang.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Không có. Rãnh cuộn 12 px làm được bằng biến `--data-grid-scrollbar-size` của bộ kit và một khoảng đệm ở vùng cuộn,
  không cần sửa `src/components/reui`.

Bản mẫu `/proto/khung-luoi-va-ngan-chi-tiet-3` đã gỡ ở commit f8d47fa3 sau khi phần thật dựng vào mã (30b73b00); ảnh duyệt còn ở `evidence/design-pass/`.
