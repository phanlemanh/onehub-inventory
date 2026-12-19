---
schema_version: 1
feature: Bài kiểm giao diện chỉ đọc trang khi ngăn ảnh, khung chờ và tiêu đề còn đúng một bản — bài kiểm quyền xem ảnh nội bộ hết xanh oan do đếm ảnh của ngăn đang đóng, các bài khác hết đỏ oan vì cùng lý do
slug: siet-bai-kiem-hai-phan-tu
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ci]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-18
design_doc: docs/superpowers/specs/2026-12-17-siet-bai-kiem-hai-phan-tu-design.md
---

# Acceptance Contract: siet-bai-kiem-hai-phan-tu

## Context

Một số bài kiểm đọc trang ngay lúc hai bản của cùng một thứ đang có mặt. Phần lớn làm bài đỏ oan, tốn lượt chấm của hàng khác.
Một chỗ có thể làm bài kiểm quyền xanh oan: `tests/e2e-db/anh-can-quyen.spec.ts:105` đếm cả ảnh của ngăn đang đóng khi kết luận
«người này xem được ảnh nội bộ».

Chỗ xanh oan ấy suy ra từ mã, chưa tái hiện. Nó chỉ dính chiều «được xem mà không thấy».
Trong bằng chứng đã đọc, người dùng không thấy hai bản cùng lúc (design doc). Hồ sơ không đổi mã sản phẩm.

Source input: giám sát đợt `studio` giao 2026-12-17; phần khung chờ là hàng CM-5 của `docs/plan/lo-trinh.json`
(Cổng Đáng: `opportunity.md`, chủ kho quyết làm). Xong hàng này thì CM-2, đưa bộ bài trình duyệt về dưới 24 phút, hết phải chờ CM-5.

## Criteria

- **AC-1** — bài kiểm quyền hết xanh oan
  - Given: người được xem ảnh nội bộ mở căn 1604, màn hình không nhận được ảnh nội bộ nào, và ngăn «Gửi được» còn trong trang 800 ms sau khi đóng.
  - When: bài năm vai × sáu việc (`tests/e2e-db/anh-can-quyen.spec.ts`) đọc «xem được ảnh nội bộ».
  - Then: bản mới trả «không» và cả bài đỏ; bản cũ, cùng điều kiện, trả «có». Không can thiệp gì thì bản mới xanh 10 trên 10 lượt trọn bài. Bằng chứng ghi thêm:
    đổi ngăn 30 lần trên một trang không giữ ngăn, bản cũ trả «có» sai mấy lần. Số 0 được ghi là «không tái hiện được trong điều kiện thường».
- **AC-2** — mọi bài đổi ngăn ảnh hết đỏ oan
  - Given: năm chỗ đổi ngăn ảnh trong `tests/` (design doc liệt kê từng dòng).
  - When: giữ ngăn vừa đóng 800 ms; rồi chạy thường bài `tests/e2e-db/anh-can.spec.ts:349` một mình, 15 lần ở 360 và 15 lần ở 1440.
  - Then: khi giữ ngăn, `:349` bản cũ đỏ vì đọc ra 4 ô, mọi bài đổi ngăn bản mới xanh. Chạy thường, `:349` bản mới xanh 30 trên 30 (bản cũ: 15 trên 30 đỏ ở
    `b2e1da01d`). Không chỗ nào bấm ngăn ảnh mà không qua `openTab`. Ba tệp `tests/e2e-db` dùng chung thế giới ảnh chạy trọn, 0 đỏ.
- **AC-3** — hai ngăn cùng hiện thật thì vẫn đỏ
  - Given: ngăn vừa đóng còn trong trang quá 5 giây.
  - When: một bài đổi ngăn.
  - Then: bài đỏ với «two photo tabs shown at once».
- **AC-4** — khung chờ hết đỏ oan
  - Given: bản sao khung chờ nằm trong khối ẩn của React, còn 800 ms sau sự kiện `load`.
  - When: chạy `cho-tai`, và ba bài đọc khung chờ của `tests/e2e/grid.spec.ts` (hai bài), `tests/e2e/behavior.spec.ts` (một bài).
  - Then: từng bài bản cũ đỏ vì gặp hai phần tử, bản mới xanh. Chạy thường trên mini, trọn các ca `cho-tai`, mỗi ca 3 lần (145 ca): không ca nào đỏ, tổng số ca không ít hơn mốc. Mốc của bản cũ:
    19 trên 145 ca đỏ ở `b2e1da01d`, cùng máy, cùng lệnh (nguyên lệnh ở E4).
- **AC-5** — bài khung chờ nói đúng lỗi và vẫn bắt lỗi thật
  - Given: hai khung chờ cùng ở ngoài khối ẩn; một trong hai khung hiện trước 1 giây, dù khung ấy ở ngoài hay ở trong khối ẩn; không có khung chờ; chỉ một khung và nó
    hiện trước 1 giây; khối ẩn còn quá 5 giây.
  - When: chạy `cho-tai`; với ca đầu chạy cả ba bài của AC-4.
  - Then: mọi ca đều đỏ. `cho-tai` báo đúng tên từng lỗi, và in kèm lỗi gốc khi không thấy khung chờ. Hai thông điệp đang có giữ nguyên chữ.
- **AC-6** — bài đọc tiêu đề chỉ gặp một tiêu đề
  - Given: một `h1` thứ hai trong khối ẩn, còn 800 ms sau khi tiêu đề thật có mặt; khối ấy có sẵn từ đầu, riêng `:282` thử thêm ca khối tới sau khi bài đã bắt đầu chờ; hoặc hai `h1` cùng hiện và không mất.
  - When: chạy bài `tests/e2e/frame.spec.ts:282` và `:154`.
  - Then: khối ẩn thì bản cũ đỏ vì gặp hai phần tử, bản mới xanh. Hai `h1` cùng hiện thì bản mới đỏ vì đúng lý do ấy. Tiêu đề
    tới sau 10 giây, tính từ lúc bài tới bước chờ tiêu đề, thì bản mới vẫn đỏ như bản cũ.
    Chạy thường, bản mới xanh mọi lần; số này chỉ chứng không hỏng thêm.
- **AC-7** — giữ nguyên mọi điều các bài đang kiểm
  - Given: diff của nhánh so với `main`.
  - When: soi từng dòng.
  - Then: mỗi dòng bị bỏ hay bị sửa phải nằm trong danh sách khai sẵn ở `rang/`, và danh sách ấy không được chứa câu `expect`, thời hạn hay khoảng đo. Không câu `expect` nào bị bỏ, đổi giá trị mong đợi hay tăng thời hạn; khoảng đo
    500 và 600 ms giữ nguyên; không có `.first()`, `skip`, `fixme`, `retries` mới; không tệp nào trong `src/` và cấu hình Playwright đổi.
- **AC-8** — cả bộ bài kiểm giao diện vẫn xanh
  - Given: nhánh đã gộp `main` mới nhất.
  - When: chạy trọn `make e2e`.
  - Then: 0 bài đỏ, không ngoại lệ cho bài nào.

## Coverage

Hai trục: thứ bị trùng × điều bài phải làm. Thước CE, chạy trên `b2e1da01d`: `git grep 'tabs-trigger"\]\[data-tab='` và `git grep 'region-skeleton'` trong `tests/` và
`tools/e2e_templates/`. Kết quả: năm chỗ đổi ngăn ảnh (chỗ thứ sáu, `tests/e2e/anh-can.spec.ts:245`, chỉ đọc ngăn khoá, không bấm), bốn chỗ đọc khung chờ ngay sau `page.goto`. E2 quét lại, thêm cả cách bấm theo vai `tab`.

| Thứ bị trùng | Trùng thoáng qua: xanh | Trùng thật: đỏ |
| --- | --- | --- |
| Ngăn ảnh, bài quyền | AC-1 | AC-1, AC-3 |
| Ngăn ảnh, các bài khác | AC-2 | AC-3 |
| Khung chờ | AC-4 | AC-5 |
| Tiêu đề | AC-6 | AC-6 |

## Đường đo

Các ngưỡng là điều kiện «Bật khi» của hàng CM-5.

- Lặp 145 ca trên mini, không ca nào đỏ oan: AC-4. Lượt đo trên mini được cất vào `evidence/`, E4 đọc và kiểm tên máy, commit, hai số.
- Vẫn đỏ khi một trong hai khung hiện trước 1 giây, các phép phá sẵn có vẫn đỏ đúng câu, lỗi gốc được in ra: AC-5, E5.
- Không bài nào bị bỏ hay nới: AC-7, E7.

## Out of scope

- Bài «Xoá ảnh» (`tests/e2e/anh-can.spec.ts:300`): đỏ một lần ở vòng 1 của PR 298, khổ 414. Chưa tái hiện: mini chạy 60 lần ở `b2e1da01d` (30 riêng, 30 có tải), 0 đỏ,
  với bản bài đã siết ở `260b34b96`. Bài ấy không đổi ngăn. Nguyên nhân lần đỏ ấy vẫn chưa rõ; hồ sơ này không sửa và không nhận đã sửa.
- Chiều «bị cấm» của bài quyền: màn hình chỉ được đọc qua dấu khoá trên ngăn. Cửa dữ liệu và SQL được đo riêng trong cùng bài; hồ sơ này không đổi các phép đo ấy.
- `tests/e2e-db/nhap-excel.spec.ts:1293`: chưa có đủ bằng chứng về nguyên nhân.
- Các ngăn khác ngoài ngăn ảnh (Tính giá, So giá, Lịch sử, Còn thiếu): dùng cùng thư viện, chưa thấy bài nào đỏ, chưa soát.
- Hai bản cùng hiện chưa tới 5 giây rồi tự hết: bài không bắt.
- Mã sản phẩm trong `src/`.

## Notes

- Thẻ Cổng Bằng chứng: mục đầu tiên là dòng sổ `d-20261218T031033Z-14` — giám sát chọn theo uỷ quyền luật 44: `:349` không nhạy với lớp lỗi này (`toHaveCount` tự chờ), chỉ sửa cho đồng bộ; hướng đỏ của E2 nay do ca `doc-ngay` trong bàn chấm gánh. Số đo: `:349` bản cũ xanh dưới giữ 833 ms; dưới giữ 60 s bản cũ đỏ nhưng `openTab` bản mới cũng đỏ sau 5 s.
- Câu «người dùng không thấy» dựa trên 15 trace của bài ngăn ảnh, 22 trace của khung chờ và phép đo `h1` của Bàn M6. Không phải mọi máy và mọi màn.
- Cách giữ ngăn để dựng ca đỏ (AC-1, AC-2, AC-3) mới đọc từ mã của `@base-ui/react` 1.9.0, chưa chạy. Không dựng được ca đỏ ấy thì dừng và báo giám sát; không thay
  bằng phép đo yếu hơn.
- Bài «Xoá ảnh» không có luật riêng: đỏ một lần là lượt ấy trượt AC-8. Đỏ thêm ở lượt sau thì dừng và báo giám sát.
- Hàng CM-5 ghi 13 trên 145 ca đỏ ở `567b4de06` (16/12). Không còn lệnh gốc của lượt ấy, nên hồ sơ không so với số đó.
- Hai bài tiêu đề chưa tái hiện được bằng chạy thường: 0 đỏ trên 480 lần ở `b2e1da01d` (mini, nửa rảnh, nửa có tải). Đó không phải bằng chứng đã hết. Điều kiện gây
  đỏ có thật: 108 trên 120 lần tải trang có lúc hai `h1` (`dc39fa407`). Vì vậy AC-6 chứng bằng ca chèn khối ẩn.
- Nguyên nhân của `frame.spec.ts:154` là suy ra: lần đỏ ấy không còn trace.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-19:
  - Ngoài-1: Bàn chấm có thể vẫn báo «đúng nguyên văn bản gốc» dù hai dòng của ca thử đã bị đảo thứ tự hoặc chèn thêm bước.
  - Ngoài-2: Nếu sau lượt đo trên máy chấm có thay đổi ở các màn thật, số liệu 241 ca xanh có thể vẫn được coi là còn hiệu lực dù đã thuộc về bản khác.
  - Ngoài-3: Con số 241 ca xanh, 0 đỏ trên máy chấm đang dựa vào dòng ghi tay, chưa được đối chiếu tự động với đầu ra thật của lần chạy.
  - Ngoài-4: Câu mô tả trong hồ sơ chấm nói một chỗ còn bàn chấm kiểm hai chỗ, nên người đọc kết quả có thể thấy hai con số không khớp.
  - Ngoài-6: Cùng một cách nhận biết khối chờ bị chép ở ba nơi, nên sau này đổi một nơi mà quên nơi khác thì bài kiểm có thể đỏ oan.
  - Ngoài-7: Khi chấm bản cũ, bàn chấm không in ra số khung chờ như hồ sơ hứa, nên người xem kết quả phải tự suy ra lý do đỏ.
  - Ngoài-8: Nếu dòng số đo không in ra, bàn chấm có thể coi như điều kiện chờ đã đạt và cho qua nhầm.
  - Ngoài-9: Con số đo trên máy kia nằm trong một tệp tóm tắt gõ tay, nên nếu gõ sai thì kết quả chấm vẫn qua.
  - Ngoài-10: Một bài kiểm nội bộ dùng con số gõ cứng nên có thể vẫn xanh khi hạn chờ bị đổi.
  - Ngoài-11: Khi bàn chấm bắt một chỗ sửa lạ, nó có thể chỉ sai dòng so với chỗ thật.
  - Ngoài-12: Một kiểm tra phụ của bàn chấm luôn cho qua nên không bắt được lỗi ở chỗ đó.
  - Ngoài-13: Phép quét tự động có thể bỏ sót một số cách viết khác khi bài kiểm bấm vào ngăn ảnh.
