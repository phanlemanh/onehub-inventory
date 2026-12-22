# Design — cho-ngan-mo-xong-that

Hồ sơ: `_acceptance/cho-ngan-mo-xong-that/contract.md`. Viết trên main `51ea28c0a`. Hàng do giám sát mở ngày 18/12 từ
chẩn đoán ca `tests/e2e/settle.spec.ts:32` «ngan mo» chập chờn.

## Gốc lỗi

- `openSheet` (`tools/e2e_templates/settle.ts`) làm hai bước: bấm nút cho tới khi khung ngăn hiện (mỗi vòng 2000 ms),
  rồi chờ `document.getAnimations()` không còn cái nào `running`.
- Ngăn (`src/components/ui/sheet.tsx`, Base UI) gắn khung với `data-starting-style` (độ mờ 0, lệch vị trí) rồi gỡ ở
  khung hình sau; transition CSS (lớp phủ 150 ms, khung 200 ms) bắt đầu từ đó. Trong khe giữa lúc gắn và lúc gỡ, trang
  không có hoạt ảnh nào, nên bước hai thoả rỗng. Dưới tải khe này dài ra.
- Vòng bấm lại theo «chưa thấy»: lần bấm đầu tới trễ hơn 2000 ms thì hàm bấm lần hai và ngăn đóng lại (nghi vấn từ
  11/12, chưa chứng; AC-3 đo nó bằng tiêm).
- `shown` cùng tệp có cùng dáng: hiện rồi chờ 0 hoạt ảnh của chính phần tử.

## Cách làm

1. Bước bấm: chờ dấu `data-hydrated` trên `<html>` (dấu mà `pageReady` của `tests/e2e/sua-trang.ts` đã đọc), rồi bấm
   ĐÚNG MỘT LẦN và chờ khung ngăn hiện tới `SETTLE_MS`. Không bấm lại: mọi ngưỡng bấm lại đều thua một lần bấm tới
   trễ hơn ngưỡng ấy và làm ngăn đóng (ca E3 a). Bấm lại chỉ còn cần cho lần bấm rơi trước khi hydrate, mà bước chờ dấu
   đã loại ca ấy (ca E3 b).
2. Bước chờ của `openSheet`: một `waitForFunction` đọc trạng thái cuối, thoả ở hai khung hình liền nhau:
   - khung ngăn và lớp phủ không mang `data-starting-style` hay `data-ending-style`;
   - `getComputedStyle(khung).opacity === "1"`;
   - `document.getAnimations()` không còn cái nào `running`.
     Hết `SETTLE_MS` vẫn chưa thoả thì ném `ngan chua dung` như cũ.
3. `shown`: sau khi hiện, chờ tới khi phần tử và cây con không còn `data-starting-style`/`data-ending-style`, độ mờ tính
   được bằng độ mờ đích, và 0 hoạt ảnh running ở hai khung hình liền nhau. Độ mờ đích mặc định là 1; nơi gọi nào có
   phần tử kết thúc ở độ mờ khác thì truyền `{ opacity }`. Ở gốc không nơi gọi nào cần (AC-8 đo trên cả 42 tệp).
   Giữ hai thông điệp cũ.
4. Bảng quét cả lớp (AC-7): `evidence/quet-lop.md`, mỗi chỗ tự viết phép chờ hoạt ảnh trong `tests/e2e`, `tests/e2e-db`
   một hàng; bài canh trong `e2e-templates.test.ts` giữ danh sách ấy làm hằng và so với mã đọc được.

## Phép đo

- Ca tất định (AC-2, AC-3, AC-5) tiêm vào trang mẫu bằng `page.addInitScript` / `page.evaluate`: MutationObserver giữ
  độ mờ 0 rồi mới bật transition sau 400 ms; listener pha capture giữ lần bấm đầu 2,5 s. Bản hàm cũ chép vào
  `_acceptance/cho-ngan-mo-xong-that/rang/` làm đối chứng trên cùng ca.
- Ca dưới tải (AC-6): `E2E_CPU_THROTTLE=4`, `--workers=8`, `--repeat-each=20`, bốn khổ.

## Rủi ro

- Ca tiêm khác hoạt ảnh thật của Base UI: bù bằng AC-1 đo ngăn thật và AC-6 đo dưới tải.
- Hai khung hình liền nhau làm mỗi lần mở ngăn chậm thêm khoảng 33 ms; ~25 tệp gọi hàm, cộng dưới một giây mỗi khổ.
