# Sửa sau chữ ký

Chủ kho đã ký Cổng Bằng chứng của hồ sơ này. Dưới đây là mọi chỗ đổi sau chữ ký.

## Hàng VP12 (`may-giu-nut`), 2026-12-04

| Chỗ | Người dùng thấy khác gì | Bài kiểm | Phép |
| --- | --- | --- | --- |
| `src/modules/imports/ui/import-wizard.tsx`: tên bước của thanh bước giữ một dòng (`whitespace-nowrap`); khung chứa thanh bước vốn cuộn ngang khi hẹp | Có, trên Chromium Linux (và máy có phông rộng tương tự) ở khổ 1024: «Giá trị và mã» trước xuống hai dòng, làm bước 3 cao 28 px còn các bước khác 24 px; nay mọi bước một dòng, cao 24 px. macOS không đổi (chữ vốn vừa một dòng). Thanh bước chỉ hiện từ khổ máy tính bảng | Làn có phiên của máy giữ nút (`tests/e2e-db/may-giu-nut.spec.ts`, luật «khác cỡ» ở chỗ «Thanh bước») đỏ trên CI #180 ở `vai-1024` cho ListAgent và TeamLead; tái hiện trên Chromium Linux trong Docker trước khi sửa, xanh sau khi sửa | Phiên Giám Sát, 04/12, yêu cầu sửa CI của PR #180 |
