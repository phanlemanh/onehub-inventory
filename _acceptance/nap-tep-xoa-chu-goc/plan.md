# Kế hoạch: chữ gốc của lần nạp tệp có hạn

Chủ kho duyệt cùng phạm vi, 31/12/2026, 20:58.

1. Migration 093: ba hàm bỏ chữ, hạn 30 ngày, hàm tìm và hàm bỏ, ba trigger, dọn lần nạp có từ trước. Đọc lại độc lập trước lần commit đầu.
2. `src/modules/imports/original-text.ts`, `tools/deploy/don-chu-goc.mjs`, `make don-chu-goc`, dòng trong sổ vận hành. Mặc định chỉ đếm.
3. Bài Postgres của hàng, kèm bản phá cho từng phép đo; phần thêm ở bài của lệnh deploy và ở bộ cách ly.
4. `ImportRun.yaml`, trang thực thể, quyết định 0116, `make gen`, mảnh nhật ký.
5. Thử trên Postgres ở khe được cấp: bài của hàng, bộ cách ly, mọi bài cũ chạm lần nạp hay xoá người. Rồi commit, chấm.

**Trước khi lên bản thật** (giám sát quyết ai chạy, lúc nào): đếm lần nạp từ tháng 11 chưa đọc lại; còn thì chạy `make tin-rao-doc-lai` trước. Migration tự chừa chúng ra, nên bỏ bước này không
mất dữ liệu, chỉ là chữ của chúng nằm lại lâu hơn.

**Vào `main` sau** cột lạ, NT-Y và NT-C4. Không chạm `store.ts` hay `import-wizard.tsx`; chung `ImportRun.yaml`, `import-run.md` và `cach-ly.sql`, người vào sau ghép.
