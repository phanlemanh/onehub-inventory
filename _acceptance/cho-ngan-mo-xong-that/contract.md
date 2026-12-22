---
schema_version: 1
feature: Bài kiểm mở ngăn trên điện thoại chỉ đi tiếp khi ngăn đã trượt vào xong — hết đỏ oan dưới tải, không bấm hai lần làm ngăn đóng lại
slug: cho-ngan-mo-xong-that
risk_tier: T3
surfaces: [ci]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-22
design_doc: docs/superpowers/specs/2026-12-22-cho-ngan-mo-xong-that-design.md
owner: phanlemanh@gmail.com
---

# Acceptance Contract: cho-ngan-mo-xong-that

## Context

Hàm dùng chung `openSheet` (`tools/e2e_templates/settle.ts`) mở ngăn bên trên điện thoại cho khoảng 25 tệp bài kiểm
trình duyệt. Sau khi ngăn hiện, nó chờ «không hoạt ảnh nào đang chạy». Ngăn (`src/components/ui/sheet.tsx`) trượt vào
bằng transition CSS, chỉ bắt đầu ở khung hình sau khi phần tử gắn vào trang. Trong khe ấy trang không có hoạt ảnh nào,
nên điều kiện thoả rỗng và hàm trả về khi ngăn chưa trượt. Vết trên mini 18/12: ngăn hiện 406 ms, hàm trả về 423 ms,
ba hoạt ảnh chạy ở 427 ms. Bài `tests/e2e/settle.spec.ts` «ngan mo» đỏ khoảng 1/5 trong `make e2e` trọn, 0/80 khi chạy
riêng. Còn một nghi vấn chưa chứng: dưới tải, lần bấm đầu tới muộn hơn 2 giây, hàm bấm lần hai và ngăn đóng lại.
Hàm `shown` cùng tệp có cùng dáng: chờ hiện rồi chờ hết hoạt ảnh của chính phần tử.

## Acceptance Criteria

- **AC-1** — Given trang mẫu `/proto/khung-va-giao-dien` ở khổ điện thoại, When `openSheet` trả về, Then ngăn đang mở
  xong: khung ngăn và lớp phủ không còn `data-starting-style` hay `data-ending-style`, độ mờ tính được của khung là 1,
  và trang không còn hoạt ảnh nào đang chạy — đọc ngay sau khi hàm trả về.
- **AC-2** — Given cùng trang mà phần trượt vào của ngăn bị tiêm để bắt đầu 400 ms sau khi khung ngăn gắn vào trang,
  When `openSheet` chạy, Then hàm chỉ trả về khi phần trượt vào đã xong. Hàm cũ chép vào bản sao thì trả về sớm và
  bài đỏ với thông điệp ghim.
- **AC-3** — Given lần bấm đầu tới trễ (lần bấm bị giữ 2,5 giây rồi mới tới nút, do tiêm), When `openSheet` chạy,
  Then ngăn cuối cùng đang mở và nút được bấm đúng một lần. Hàm cũ bấm lần hai và ngăn đóng lại. Và Given `openSheet`
  được gọi ngay sau khi mở trang, trước khi trang hydrate (chưa có dấu `data-hydrated` trên `<html>`), Then hàm chờ dấu ấy
  rồi mới bấm, ngăn mở và nút được bấm đúng một lần.
- **AC-4** (không đổi điều đang đúng) — Given hai ca hỏng có sẵn (ngăn không bao giờ dừng, nút mở ngăn bị gỡ), When
  `openSheet` chạy, Then nó vẫn ném đúng `ngan chua dung` và `ngan khong mo` như hôm nay.
- **AC-5** — Given một phần tử mà hoạt ảnh của nó bị tiêm để bắt đầu 400 ms sau khi phần tử hiện, When `shown` chạy,
  Then hàm chỉ trả về khi hoạt ảnh ấy đã xong; hai thông điệp `<tên>: khong hien`, `<tên>: chua dung` giữ nguyên.
- **AC-6** — Given máy chạy dưới tải (CPU chậm bốn lần, nhiều worker, mỗi bài lặp 20 lần ở bốn khổ), When chạy các
  bài `@cho` của `tests/e2e/settle.spec.ts`, Then không ca nào đỏ.
- **AC-7** — Given mọi chỗ trong bài kiểm trình duyệt tự viết phép chờ hoạt ảnh (`getAnimations(`, `.playState`,
  `.finished`; ở gốc `51ea28c0a` có 40 dòng `getAnimations` trong 29 tệp và 37 dòng `playState`/`.finished`), When quét cả lớp,
  Then có một bảng viết trước đếm từng chỗ (tệp:dòng) và ghi mỗi chỗ đi sau bước nào [theo Hỏi-1]; một bài canh trong
  `tools/e2e_templates/e2e-templates.test.ts` đỏ khi có chỗ mới ngoài bảng.
- **AC-8** (không đổi điều đang đúng) — Given 42 tệp đang gọi `openSheet` hay `shown` ở gốc `51ea28c0a` (đếm bằng
  `git grep`), When chạy `make e2e` trọn ở bốn khổ, Then không tệp nào trong số ấy phải sửa (trừ
  `tests/e2e/settle.spec.ts`) và mọi bài của chúng vẫn xanh.

## Coverage

- Bước của hàm: bấm · chờ hiện · chờ trượt vào xong (AC-1, AC-2, AC-3).
- Thời điểm hoạt ảnh bắt đầu: ngay · trễ sau khi gắn · không bao giờ dừng (AC-1, AC-2, AC-4). [CE chưa kiểm chứng]
- Lần bấm: tới ngay · tới trễ · gọi trước khi trang hydrate · nút không có (AC-3, AC-4).
- Hàm: `openSheet` · `shown` · phép chờ tự viết trong bài (AC-1…AC-5, AC-7).
- Tải máy: chạy riêng · dưới tải (AC-6).

## Đường đo

Bỏ — hàng sửa bài kiểm, không có ô cơ hội (sổ: «bỏ đường-đo»).

## Out of scope

- Đổi `src/components/ui/sheet.tsx` hay thời lượng hoạt ảnh của ngăn.
- Sửa các phép chờ hoạt ảnh tự viết trong từng bài kiểm [theo Hỏi-1]: bảng của AC-7 liệt chúng cho một hàng sau.
- Các ca chập chờn cùng đợt mà không đi qua `openSheet` hay `shown` (lien-he axe [1440], khoa-ban-giao.spec.ts:274, suite.ts:277).
- Đổi `SETTLE_MS` hay cách bài kiểm làm chậm CPU.

## Notes

- Hỏi-1 (cat-pham-vi): khuyên hàng này chỉ sửa hai hàm dùng chung và lập bảng quét cả lớp kèm bài canh; đổi cả ~25 phép
  chờ tự viết sang hàm dùng chung là một hàng sau. Lối khác: làm cả lớp trong hàng này — vùng rộng thêm ~20 tệp bài kiểm.
- Vùng khai thêm ở Cổng Phạm vi: `tests/e2e/settle.spec.ts`.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-22:
  - Ngoài-3: Người làm việc khác chỉ cần thêm một dòng vào tệp bài kiểm là lượt kiểm chung có thể đỏ, kèm lời báo sai rằng có phép chờ mới. Người dùng sản phẩm không thấy gì.
  - Ngoài-4: Hành vi hiện đúng, nhưng bằng chứng lưu lại chưa tự chứng được rằng hai ca báo lỗi cũ giữ nguyên, và chưa có lượt thử phá nào được ghi cho chúng.
  - Ngoài-5: Người làm hàng sau đọc ghi chú trong bảng có thể bỏ sót một phép chờ cần đổi vì tưởng nó được cố ý giữ lại. Người dùng sản phẩm không thấy gì.
  - Ngoài-6: Người viết bài kiểm mới có thể gặp báo lỗi chưa dừng sau một lúc chờ mà mô tả của hàm không giải thích vì sao. Người dùng sản phẩm không thấy gì.
  - Ngoài-7: Phép thử đối chứng dưới tải có thể được tính đạt dù không in đúng lời báo lỗi mà hồ sơ đã hứa. Nó vẫn phân biệt được cách chờ cũ với cách chờ mới.
  - Ngoài-8: Nếu sau này một ca kiểm hay ca đối chứng bị đổi tên, xoá hoặc bỏ qua, lượt nghiệm thu vẫn có thể báo đạt mà không ai hay.
  - Ngoài-9: Lượt đối chiếu toàn bộ có thể báo đạt dù thiếu bài hoặc thiếu cả một cỡ màn hình trong báo cáo. Lượt chạy thật vẫn có đủ số lượt.
  - Ngoài-10: Phép thử dưới tải có thể báo đạt cả khi phần lớn ca bị bỏ qua và không hề chạy.
  - Ngoài-11: Bài kiểm cho tình huống bấm khi trang chưa sẵn sàng có thể vẫn báo đạt dù tình huống đó không còn được dựng lên thật.
  - Ngoài-12: Hồ sơ hứa hai ca báo lỗi cũ không sửa một chữ, nhưng không có phép đo nào tự kiểm điều đó. Đọc tay thì chúng đúng là không đổi.
  - Ngoài-13: Nếu thư viện thông báo nổi đổi cách hiển thị, bài kiểm vẫn báo đạt trong khi phép chờ trên thông báo thật có thể không còn đúng.
  - Ngoài-22: Phép đo dưới tải không tự chứng được rằng tải đủ nặng để lộ lỗi cũ, nên kết quả xanh đảm bảo ít hơn mô tả.
  - Ngoài-25: Nếu sau này thư viện thông báo nổi đổi cách hiện, bài kiểm có thể vẫn xanh trong khi phép chờ đã hỏng với thông báo thật.
  - Ngoài-27: Bảng liệt kê các chỗ tự chờ hiệu ứng có thể lệch dần với thực tế mà không ai được báo, khiến người làm hàng sau dựa vào số liệu sai.
