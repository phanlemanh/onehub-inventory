---
slug: nap-tep-gia-tri-theo-nhom
at: 2026-12-18T14:58:12Z
route: http://127.0.0.1:3471/proto/nap-tep-gia-tri-theo-nhom (máy dev không cơ sở dữ liệu, worktree tạm từ a728bd6ab, không gộp)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-the)
options:
divergence: skipped — câu mã trùng ngay cạnh trong cùng bước đã dùng nút chọn một (Button outline, đang chọn secondary, aria-pressed); câu nhóm theo đúng khuôn ấy
ds_skill: inventory-ui
states: [chua-tra-loi, da-tra-loi, lan-hai]
breakpoints: [desktop-1024, desktop-1440]
themes: [light, dark]
patched: 0
deferred: 0
---

# design-pass — nap-tep-gia-tri-theo-nhom

- Bản bấm được dựng bước «Giá trị và mã» trong App Shell thật (route proto chỉ chạy ở máy dev), bằng `Frame`, `Stepper`,
  `Button`, `Input` thật và chữ của `imports/ui/copy.ts`; dữ liệu giả theo dạng `dang-that.xlsx`, không đường ghi.
- Ba trạng thái: `chua-tra-loi` (sáu câu nhóm: bốn ở Loại căn, hai ở Hoàn thiện, cộng một câu nghi ngờ giá của NT-C giữ ô
  nhập), `da-tra-loi` (đã chọn «Nhà phố» cho LK, «Giữ chữ gốc» cho SH, «Thô» cho Thô.), `lan-hai` (nạp lại cùng tệp: không
  còn câu nào).
- Khổ 360 và 414 không chụp: màn Nạp tệp dưới 768 nói thẳng là dùng trên máy tính (như nay).
- Ảnh chụp bằng Playwright, 1024 × 900 và 1440 × 900, `colorScheme` sáng và tối; cả 12 ảnh không tràn ngang
  (`scrollWidth − clientWidth = 0`). Nút «N» là công cụ dựng của Next, không thuộc màn.
- Chữ «Cũng viết: …» là chữ mới, chưa có trong `copy.ts`; S3 thêm nó ở đó.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| chua-tra-loi | desktop-1024 | light | evidence/design-pass/chua-tra-loi--1024--sang.png |
| chua-tra-loi | desktop-1024 | dark | evidence/design-pass/chua-tra-loi--1024--toi.png |
| chua-tra-loi | desktop-1440 | light | evidence/design-pass/chua-tra-loi--1440--sang.png |
| chua-tra-loi | desktop-1440 | dark | evidence/design-pass/chua-tra-loi--1440--toi.png |
| da-tra-loi | desktop-1024 | light | evidence/design-pass/da-tra-loi--1024--sang.png |
| da-tra-loi | desktop-1024 | dark | evidence/design-pass/da-tra-loi--1024--toi.png |
| da-tra-loi | desktop-1440 | light | evidence/design-pass/da-tra-loi--1440--sang.png |
| da-tra-loi | desktop-1440 | dark | evidence/design-pass/da-tra-loi--1440--toi.png |
| lan-hai | desktop-1024 | light | evidence/design-pass/lan-hai--1024--sang.png |
| lan-hai | desktop-1024 | dark | evidence/design-pass/lan-hai--1024--toi.png |
| lan-hai | desktop-1440 | light | evidence/design-pass/lan-hai--1440--sang.png |
| lan-hai | desktop-1440 | dark | evidence/design-pass/lan-hai--1440--toi.png |

## Cảnh ngữ-cảnh

- Không cần: vật nằm trong App Shell thật (thanh bên, ô tìm mã căn), ở bước thứ ba của thanh bước năm bước.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Không có.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Không có.
