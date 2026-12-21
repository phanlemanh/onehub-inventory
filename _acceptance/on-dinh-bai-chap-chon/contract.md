---
schema_version: 1
feature: Làm vững chỗ bài e2e đọc tiêu đề h1 khi trang còn hai thẻ (ca điện thoại :541 và cả lớp trong tests/e2e), không nới khẳng định nào, không thử lại, không nâng trần chung
slug: on-dinh-bai-chap-chon
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tests]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-20
design_doc: _acceptance/on-dinh-bai-chap-chon/design.md
---

# Acceptance Contract: on-dinh-bai-chap-chon

## Context

Chủ kho ra lệnh ngày 20/12, qua giám sát G: «kiểm tra thì chập chờn». Phạm vi lấy theo danh sách bên MacBook đo trên
issue #243 (20/12 11:41Z), G chốt lúc 12:36Z (XONG K-2012-30). Hồ sơ không đổi mã sản phẩm, chỉ đổi bài kiểm.

Hạng T2. Mục (c), tức các ca chậm của `proof-gate-0023` và `proof-matrix-self`, đã rời hồ sơ theo lệnh G lúc 13:20Z:
mục ấy sửa `tools/**`, sẽ đẩy hồ sơ lên T3 và tốn chủ kho ba chữ ký cho một PR làm vững bài. Mục (c) làm sau mốc 21/12.

Nhánh được cắt từ main `8302e8aa`. Main `b16139c5` (#378) và main `ea4860b8` đã gộp vào nhánh. Mục (d) có mã từ trước
hồ sơ, vì G giao gấp: commit `b615d76a`. Số đo «trước» nằm ở `so-do/`. Bảng số và lý do nằm ở design doc.

Ngày 21/12, sau Cổng Phạm vi, hồ sơ cắt AC-1, AC-2 và AC-5 (hai ca của `layer-screen.test.tsx`), theo G (XONG
K-2012-59). #377 (DT-5, đầu nhánh `8b33b7f8`) sửa gốc của hai ca ấy và có phép đo cỡ thật; tệp quay về đúng bản của main.
Dòng sổ `descope` ghi lý do; thẻ Cổng Bằng chứng in ba AC ấy trong khối cắt/hoãn. Mã AC giữ nguyên, không đánh số lại.

## Criteria

- **AC-3** — trong `tests/e2e`, không lần đọc tiêu đề h1 nào xảy ra lúc trang có thể còn hai thẻ (quét lớp L3)
  - Given: khi Next truyền trang dần, phần mới tới trong một khối ẩn `S:` trước khi được thay vào. Trong khoảnh khắc ấy
    trang có hai thẻ h1. Đọc `page.locator("h1")` đúng lúc ấy là lỗi strict mode. `app-shell.spec.ts:541` đã đỏ đúng
    như vậy ở khổ 360.
  - When: quét mọi tệp trong `tests/e2e`, tìm mọi lần đọc tiêu đề trang không khoanh vùng (`page.locator("h1")`,
    `getByRole("heading", { level: 1 })` không lọc tên, và tên biến gắn với chúng). Lần chuyển trang là một trong 13
    bước của ma trận viết trước ở design doc (goto, reload, goBack, goForward, waitForURL, click, dblclick, tap, check,
    selectOption, press Enter trên phần tử hay bàn phím, gán `location` trong `page.evaluate`).
  - Then: trước mỗi lần đọc, sau lần chuyển trang gần nhất, có một bước chờ: `toHaveCount(1)` trên tiêu đề, hoặc một
    bước chờ trang truyền dần của kho (`pageReady`, `pageShown`, `blocksGone`, đếm khối `[hidden][id^="S:"]`).
    - Lần đọc được miễn phải nằm trong `rang/h1-mien.json` kèm lý do (hiện có một: `frame.spec.ts:96`).
    - Trên bản ở main `8302e8aa`, phép quét gọi tên đúng 21 lần đọc thiếu chờ, trong đó có `app-shell.spec.ts:548`
      (ca :541).
    - Mỗi bước của ma trận, đặt giữa một lần chờ và một lần đọc trong một bản sao, làm phép quét gọi tên đúng dòng đọc;
      bản sao không có bước nào thì xanh.
- **AC-4** — ca điện thoại :541 xanh mười lần liền ở 360, cả sáng lẫn tối
  - Given: `tests/e2e/app-shell.spec.ts`, ca «no column takes the screen and nothing scrolls sideways» (light, dark).
  - When: chạy ở dự án 360 với `--repeat-each=10 --retries=0`.
  - Then: 20/20 lượt xanh (10 sáng, 10 tối). Đây là phép canh hồi quy, không phải bằng chứng rằng bản sửa có tác dụng: lỗi
    chập chờn có thể không hiện. Bằng chứng cho cả lớp là AC-3.
    - Thử ngược trên một mini đang trống: chạy cùng lệnh trên bản ở main và trên nhánh, ghi số lượt đỏ của mỗi bên vào
      `so-do/thu-nguoc.md`.
    - Số lượt đỏ của bản main là thông tin: lỗi chập chờn có thể không hiện trong 20 lượt.
- **AC-6** — không nới điều gì bài khẳng định
  - Given: mọi tệp nhánh đổi ngoài `_acceptance/` và `wiki/`, so với chỗ nhánh gặp main lần cuối.
  - When: soi từng dòng thêm và bớt.
  - Then: tệp chỉ thuộc các tệp `tests/e2e/*.spec.ts` và tệp canh `tests/dang-nhap-giu-loi.test.ts`.
    `layer-screen.test.tsx` không được đổi.
    - Tệp canh ghim mã băm của `account.spec.ts` và dặn việc nào đổi tệp ấy thì cập nhật bảng kèm lý do (G duyệt thêm
      vào vùng, K-2012-45). Ở đó chỉ được đổi dòng băm `1e0eebd6…` → `2e4f0c75…` và thêm một câu chú thích nêu lý do.
    - Không tệp spec nào bị xoá. Tệp spec không bỏ dòng nào; dòng thêm chỉ là bước chờ `toHaveCount(1)`.
    - Không thêm `retries`, `test.slow`, `describe.configure`, `testTimeout`, `setConfig`, `.skip(`, `.fixme(`, `.only(`.

## Coverage

Trục duy nhất là danh sách chập chờn bên MacBook đo trên #243 (20/12 11:41Z), theo phạm vi G chốt. Mỗi dòng có một AC.
Mục bị loại có một dòng sổ `descope`. Bỏ quét hình thái: dòng sổ `bỏ coverage-scan`.

| Chỗ chập chờn | Số đo đã có | Trong hồ sơ | AC |
|---|---|---|---|
| layer-screen «closing the picker while a turn is on its way…» | main 11,5 → 17,1 → 20,1 s (MacBook) | không — cắt 21/12, #377 sửa gốc | — (AC-1, AC-5 đã cắt) |
| layer-screen «more rows than the door takes at once…» | 15,2–17,3 s trên máy chậm (MacBook) | không — cắt 21/12, #377 sửa gốc | — (AC-2, AC-5 đã cắt) |
| proof-gate-0023, proof-matrix-self | «từng quá 20 giây trên máy chậm» (MacBook); Studio bận: dài nhất 13,6 s | không — làm sau mốc 21/12 (G, 13:20Z) | — |
| `app-shell.spec.ts:541` strict mode, hai thẻ h1 | đỏ ở 360 | có | AC-3, AC-4 |
| Lớp «đọc h1 khi trang còn hai thẻ» trong `tests/e2e` (L3) | phép quét: 21 chỗ ở main `8302e8aa` | có | AC-3 |
| `nap-tep-ai-ngau-nhien.test.ts:285` | 36,7 → 6,8 s sau bản sửa gốc của NT-C2 | không — thuộc NT-C2 | — |
| `loc-dau-cot`, nút Trạng thái | — | không — dãy V đang sửa | — |
| Không nới khẳng định, không thử lại | — | có | AC-6 |

## Out of scope

- AC-1, AC-2, AC-5: hai ca chập chờn của `layer-screen.test.tsx` («closing the picker while a turn is on its way…»,
  «more rows than the door takes at once…»). Cắt ngày 21/12 sau Cổng Phạm vi (G, K-2012-59): #377 sửa gốc bằng phép đo
  cỡ thật. Nếu #377 không gộp, chỗ chập chờn còn đó; đã ghi là CC-1 trong sổ việc sau mốc.
- `nap-tep-ai-ngau-nhien.test.ts` (ca :285): thuộc NT-C2, đang ở vòng 5. NT-C2 đã sửa gốc (36,7 → 6,8 s).
- `loc-dau-cot` và nút Trạng thái: dãy V đang sửa.
- Các ca chậm của `proof-gate-0023.test.ts` và `proof-matrix-self.test.ts` (mục c): sửa `tools/**` sẽ đẩy hồ sơ lên T3.
  G cho làm sau mốc 21/12; đã ghi vào danh sách việc sau mốc.
- Nâng `testTimeout` chung, thêm `retries` hay `test.slow` ở bất kỳ đâu, đổi cấu hình Playwright.
- Các ca khác của `layer-screen.test.tsx` chạy 3–4 giây trên Studio bận («a turn that fails…», «closing the picker
  after some turns…»): không có trong danh sách MacBook đo; ghi thành một dòng việc sau nếu cần.
- Thứ tự gộp: G đã chốt gộp sau BH-6 (MacBook đề nghị, vì PR chạm `tests/e2e` buộc #382, 18d và BH-6 chạy lại lượt
  e2e-db dài). Không bật auto-merge trước khi tới lượt.

## Notes

### Known limits

- Known limits — chọn ở Cổng Bằng chứng 2026-12-21:
  - Ngoài-1: Một tệp bài kiểm bị chuyển sang thư mục tài liệu thì phép soi chênh lệch vẫn báo xanh, dù bài kiểm ấy đã rời nơi chạy.
  - Ngoài-2: Danh sách từ cấm (thử lại, nới giờ chờ, bỏ qua bài kiểm) chưa có ca thử sai riêng cho từng từ; lớp lọc thứ hai đang chặn thay.
  - Ngoài-3: Luật tệp canh đăng nhập chỉ đổi đúng một chỗ, và luật soi dòng bắt đầu bằng dấu gạch, chưa từng được thử ở chiều sai.

### Ngoài hợp đồng
