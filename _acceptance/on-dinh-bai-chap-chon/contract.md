---
schema_version: 1
feature: Làm vững bốn chỗ bài kiểm chập chờn làm mất lượt chấm (hai ca layer-screen, các ca chậm của proof-gate-0023 và proof-matrix-self, e2e đọc tiêu đề h1 khi trang còn hai thẻ), không nới khẳng định nào, không thử lại, không nâng trần chung
slug: on-dinh-bai-chap-chon
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [tests]
status: draft
design_doc: _acceptance/on-dinh-bai-chap-chon/design.md
---

# Acceptance Contract: on-dinh-bai-chap-chon

## Context

Chủ kho ra lệnh ngày 20/12, qua giám sát G: «kiểm tra thì chập chờn». Phạm vi lấy theo danh sách bên MacBook đo trên
issue #243 (20/12 11:41Z), G chốt lúc 12:36Z (XONG K-2012-30). Hồ sơ không đổi mã sản phẩm, chỉ đổi bài kiểm.

Hạng T3 vì mục (c) sửa `tools/proof_gate/proof-gate-0023.test.ts`, mà `tools/**` thuộc `t3_paths`. Vì vậy cần ba chữ ký:
Cổng Phạm vi, Gate 1.5 (kế hoạch) và Cổng Bằng chứng.

Nhánh được cắt từ main `8302e8aa`. Main `b16139c5` (#378) đã gộp vào nhánh. Hai mục (a) và (d) có mã từ trước hồ sơ,
vì G giao gấp: commit `b2c88b94`, `b615d76a`. Số đo «trước» nằm ở `so-do/`. Bảng số và lý do nằm ở design doc.

## Criteria

- **AC-1** — ca «closing the picker while a turn is on its way…» (a) giống hệt dòng của #377
  - Given: `src/modules/company-config/ui/layer-screen.test.tsx`, và #377 (đang mở) cũng sửa đúng ca này.
  - When: đọc bốn dòng đầu của ca.
  - Then: bốn dòng ấy trùng từng ký tự với bốn dòng của ca ở đầu nhánh #377, đọc lúc chấm (không đọc bản chép), gồm
    `tickMany(ASSIGN_AT_ONCE + 50)` và dòng chú thích phía trên. Nhờ vậy hai nhánh gộp vào main theo thứ tự nào cũng
    không xung đột ở ca này.
- **AC-2** — ca «more rows than the door takes at once…» (b) có giờ chờ riêng, trần chung giữ nguyên
  - Given: ca (b) cần ba lượt gửi và chạy 15,2–17,3 giây trên máy chậm (số đo của bên MacBook), sát trần 20 giây.
  - When: đọc `it(...)` của các ca trong tệp bằng bộ phân tích TypeScript, và đọc `vitest.config.ts`.
  - Then: ca (b) mang đối số thứ ba bằng giờ chờ riêng của Hỏi-1 (`gio_cho_ms` trong `rang/gio-rieng.json`, khuyến
    nghị `60_000`), và `testTimeout` chung vẫn là `20_000`. Ca khác của tệp giữ đúng giờ chờ như ở main.
- **AC-3** — các ca chậm của proof-gate-0023 và proof-matrix-self có giờ chờ riêng, theo số đo
  - Given: `so-do/truoc-c.json` có ba lượt đo của mọi ca hai tệp trên Mac Studio đang bận (tải 25–30).
  - When: lập tập các ca có lượt dài nhất từ ngưỡng của Hỏi-1 trở lên (`nguong_ms`, khuyến nghị 1 000 ms), rồi đọc
    `it(...)` của hai tệp.
  - Then: danh sách `rang/gio-rieng.json` bằng đúng tập ấy (5 ca của proof-gate-0023, 4 ca của proof-matrix-self).
    - Mỗi ca trong danh sách mang giờ chờ riêng của Hỏi-1, cùng giá trị với ca (b).
    - Ca khác giữ giờ chờ như ở main.
    - `testTimeout` chung vẫn là `20_000`.
- **AC-4** — trong `tests/e2e`, không lần đọc tiêu đề h1 nào xảy ra lúc trang có thể còn hai thẻ (quét lớp L3)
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
- **AC-5** — ca điện thoại :541 xanh mười lần liền ở 360, cả sáng lẫn tối
  - Given: `tests/e2e/app-shell.spec.ts`, ca «no column takes the screen and nothing scrolls sideways» (light, dark).
  - When: chạy ở dự án 360 với `--repeat-each=10 --retries=0`.
  - Then: 20/20 lượt xanh (10 sáng, 10 tối). Đây là phép canh hồi quy, không phải bằng chứng rằng bản sửa có tác dụng: lỗi
    chập chờn có thể không hiện. Bằng chứng cho cả lớp là AC-4.
    - Thử ngược trên một mini đang trống: chạy cùng lệnh trên bản ở main và trên nhánh, ghi số lượt đỏ của mỗi bên vào
      `so-do/thu-nguoc.md`.
    - Số lượt đỏ của bản main là thông tin: lỗi chập chờn có thể không hiện trong 20 lượt.
- **AC-6** — ba tệp bài đơn vị xanh, không thử lại, in thời gian cạnh giờ chờ
  - Given: `layer-screen.test.tsx`, `proof-gate-0023.test.ts`, `proof-matrix-self.test.ts`.
  - When: chạy cả ba tệp với `--retry=0`.
  - Then: 0 ca đỏ.
    - Mỗi ca có giờ chờ riêng, và ca (a), được in kèm số mili giây cạnh giờ chờ của nó.
    - Số giây là thông tin, không phải điều kiện đạt.
    - `so-do/xen-ke.json` có, cho ca (a) và mỗi ca của `rang/gio-rieng.json`, ba lượt «trước» (main) và ba lượt «sau»
      (nhánh), xen kẽ theo giờ, cùng một máy, kèm tải máy lúc đo. Thiếu một lượt thì đỏ.
- **AC-7** — không nới điều gì bài khẳng định
  - Given: mọi tệp nhánh đổi ngoài `_acceptance/` và `wiki/`, so với chỗ nhánh gặp main lần cuối.
  - When: soi từng dòng thêm và bớt.
  - Then: tệp chỉ thuộc ba tệp bài đơn vị và các tệp `tests/e2e/*.spec.ts`.
    - Dòng bỏ chỉ là dòng cũ của ca (a) và dòng `});` thành `}, 60_000);`. Không dòng bỏ nào chứa `expect(`.
    - Dòng thêm chỉ là bước chờ `toHaveCount(1)`, hai dòng của ca (a) lấy từ #377, và `}, 60_000);`.
    - Không thêm `retries`, `test.slow`, `describe.configure`, `testTimeout`, `setConfig`, `.skip(`, `.fixme(`, `.only(`.

## Coverage

Trục duy nhất là danh sách chập chờn bên MacBook đo trên #243 (20/12 11:41Z), theo phạm vi G chốt. Mỗi dòng có một AC.
Mục bị loại có một dòng sổ `descope`. Bỏ quét hình thái: dòng sổ `bỏ coverage-scan`.

| Chỗ chập chờn | Số đo đã có | Trong hồ sơ | AC |
|---|---|---|---|
| layer-screen «closing the picker while a turn is on its way…» | main 11,5 → 17,1 → 20,1 s (MacBook) | có — dòng của #377 | AC-1, AC-6 |
| layer-screen «more rows than the door takes at once…» | 15,2–17,3 s trên máy chậm (MacBook) | có — giờ chờ riêng | AC-2, AC-6 |
| proof-gate-0023, proof-matrix-self | «từng quá 20 giây trên máy chậm» (MacBook); Studio bận: dài nhất 13,6 s | có — giờ chờ riêng theo số đo | AC-3, AC-6 |
| `app-shell.spec.ts:541` strict mode, hai thẻ h1 | đỏ ở 360 | có | AC-4, AC-5 |
| Lớp «đọc h1 khi trang còn hai thẻ» trong `tests/e2e` (L3) | phép quét: 21 chỗ ở main `8302e8aa` | có | AC-4 |
| `nap-tep-ai-ngau-nhien.test.ts:285` | 36,7 → 6,8 s sau bản sửa gốc của NT-C2 | không — thuộc NT-C2 | — |
| `loc-dau-cot`, nút Trạng thái | — | không — dãy V đang sửa | — |
| Không nới khẳng định, không thử lại | — | có | AC-7 |

## Out of scope

- `nap-tep-ai-ngau-nhien.test.ts` (ca :285): thuộc NT-C2, đang ở vòng 5. NT-C2 đã sửa gốc (36,7 → 6,8 s).
- `loc-dau-cot` và nút Trạng thái: dãy V đang sửa.
- Nâng `testTimeout` chung, thêm `retries` hay `test.slow` ở bất kỳ đâu, đổi cấu hình Playwright.
- Các ca khác của `layer-screen.test.tsx` chạy 3–4 giây trên Studio bận («a turn that fails…», «closing the picker
  after some turns…»): không có trong danh sách MacBook đo; ghi thành một dòng việc sau nếu cần.
- Thứ tự gộp: G đã chốt gộp sau BH-6 (MacBook đề nghị, vì PR chạm `tests/e2e` buộc #382, 18d và BH-6 chạy lại lượt
  e2e-db dài). Không bật auto-merge trước khi tới lượt.

## Notes

### Known limits

### Ngoài hợp đồng
