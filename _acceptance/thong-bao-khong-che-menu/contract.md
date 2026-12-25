---
schema_version: 1
feature: Bài Review Focus 5 (san-sang-ban) không còn bấm vào thông báo che mục «Xoá ảnh» ở khổ 1440; dựng ca bị che có hai chiều; không nới khẳng định, không thử lại
slug: thong-bao-khong-che-menu
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tests]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-21
design_doc: _acceptance/thong-bao-khong-che-menu/design.md
---

# Acceptance Contract: thong-bao-khong-che-menu

## Context

Thẻ Cổng Bằng chứng của DT-2, mục Ngoài-9: chủ kho ký «mở hợp đồng mới». G duyệt hàng (K-3) và giao dãy K.

`tests/e2e-db/san-sang-ban.spec.ts:166` (Review Focus 5) ở khổ 1440 đỏ 3/5 trên Mini M6 ở cây DT-2 `500f6222a`. Bước
«Xoá ảnh» bấm lặp tới hết 90 giây vì thông báo lỗi ở góc dưới phải che mục menu. Con trỏ nằm trên thông báo nên sonner
không cho nó tắt. Vị trí của ô ảnh đổi theo từng lượt, nên bài chập chờn. DT-2 làm dải bị che rộng thêm 69 px vì chân hồ
sơ hiện ở mọi trạng thái. Số đo nằm ở design doc.

Hồ sơ chỉ đổi bài kiểm, không đổi mã sản phẩm (lối A). Lối B, tức sửa cả sản phẩm, là câu hỏi ở Cổng Phạm vi.

## Criteria

- **AC-1** — Review Focus 5 không bấm khi thông báo còn trên màn
  - Given: Review Focus 5 vừa nhận lời từ chối của nút «Đưa lên Đang bán»; thông báo lỗi đang hiện.
  - When: bài làm bước ghi ảnh («Xoá ảnh» trên ảnh 2).
  - Then: trước khi mở menu, bài dời con trỏ khỏi góc dưới phải và chờ mọi thông báo biến mất. Hàm làm việc ấy nằm ở
    `tests/e2e-db/anh-can-the-gioi.ts`.
    - Ngay trước khi mở menu, lúc bài chạy, số thông báo trên màn là 0. Bài in dòng
      `K-RF5 truoc-menu: thông báo 0` ở mỗi khổ.
    - Mọi khẳng định cũ giữ nguyên: lời từ chối lần một hiện, tin vẫn «Incomplete», lời từ chối lần hai hiện, ảnh còn hai.
- **AC-2** — ca bị che được dựng tất định, có hai chiều trên cùng một chỗ
  - Given: khổ 1440, hồ sơ căn mở với hai ảnh và một thông báo lỗi đang hiện (cùng cách tạo như Review Focus 5).
  - When: `tests/e2e-db/thong-bao-che-menu.spec.ts` cuộn hồ sơ để tâm mục «Xoá ảnh» nằm giữa thông báo.
  - Then:
    - Điều kiện được kiểm bằng `elementFromPoint`. Không đặt được thì bài đỏ với câu «điều kiện chưa đạt: mục menu
      không nằm dưới thông báo».
    - Chiều đỏ: bấm chuột (`page.mouse.click`) vào đúng tâm mục đã đo. Bài đếm ngay trong trang: mục nhận 0 sự kiện
      bấm, thông báo nhận cú bấm. Sau cú bấm: không có yêu cầu ghi, không có lời từ chối lần hai, ảnh còn hai, vị trí
      cuộn và toạ độ nút «…» giống trước khi bấm. Menu đóng, như mọi cú bấm ra ngoài menu. Bài không dùng cú bấm của
      locator ở chiều này, vì cú bấm ấy tự cuộn và thử lại.
    - Chiều xanh: sau hàm của AC-1, menu mở lại từ cùng nút «…», ở cùng vị trí cuộn. Tâm mục nằm trong khung cũ của
      thông báo và không còn bị che (`elementFromPoint` ra mục). Cú bấm thật xong trong 5 s; lời từ chối lần hai hiện;
      ảnh còn hai.
    - Sửa sau Cổng Phạm vi (21/12, luật 44: phép đo siết lại): bản duyệt ghi «menu còn mở» ở chiều đỏ. Đo thật thì sai,
      vì Base UI đóng menu khi bấm ra ngoài. Vế ấy được thay bằng phép đếm sự kiện trên mục, chặt hơn. Dòng sổ ghi lý do.
- **AC-3** — không nới khẳng định, không thử lại
  - Given: diff của nhánh so với merge-base với `origin/main`.
  - When: phép soi chênh lệch đọc diff.
  - Then: tệp đổi chỉ gồm `tests/e2e-db/san-sang-ban.spec.ts`, `tests/e2e-db/anh-can-the-gioi.ts`,
    `tests/e2e-db/thong-bao-che-menu.spec.ts`, `_acceptance/thong-bao-khong-che-menu/**` và `wiki/log/**`.
    - Hai tệp cũ không bỏ dòng `expect` nào.
    - Không dòng thêm nào chứa `retries`, `test.slow`, `describe.configure`, `setTimeout(`, `.skip(`, `.fixme(` hay
      `.only(`.
    - Ma trận viết trước, 10 chiều đỏ trên bản sao, mỗi chiều một thông điệp ghim (evals.yaml, E3): bảy chuỗi cấm, bỏ một
      dòng `expect` ở mỗi tệp cũ, sửa `_acceptance/config.yaml`.
- **AC-4** — ổn định trên máy chấm
  - Given: cây của commit chấm có chân hồ sơ của DT-2: có thư mục `_acceptance/ghi-cuoc-goi-moi-trang-thai/`, vì mã
    DT-2 vào main cùng PR với hồ sơ ấy. Nhánh gộp main sau khi DT-2 và #385 đã vào. (Sửa 21/12: bản duyệt đòi chứa
    commit `500f6222a`, nhưng nhánh DT-2 đã dựng lại và không còn chứa commit ấy.) Máy chấm là Mini M6, máy từng đỏ 3/5. Postgres của lane. Cây chưa có DT-2 thì thoát 2 «cây chấm chưa có chân
    DT-2», không xanh.
  - When: chạy với `--retries=0`:
    - Review Focus 5 ở 1440, `--repeat-each=20`;
    - Review Focus 5 ở 360, `--repeat-each=5`;
    - spec mới ở 1440, `--repeat-each=10`.
  - Then: 20/20, 5/5 và 10/10 lượt xanh. Thiếu lượt hay có lượt đỏ thì thoát 1.

## Coverage

Bài toán một chiều: một bài chập chờn, nguyên nhân đã đo (K-2112-13). Bỏ quét hình thái: dòng sổ `bỏ coverage-scan`.

| Chỗ | Trong hồ sơ | AC |
|---|---|---|
| Review Focus 5 bấm khi thông báo còn | có | AC-1, AC-4 |
| Ca bị che, dựng tất định, hai chiều | có | AC-2 |
| Không nới khẳng định, không thử lại | có | AC-3 |
| Khổ 360 của Review Focus 5 vẫn xanh | có | AC-4 |
| Thông báo che menu với người thật (sản phẩm) | không — Hỏi-1 (lối B); Hỏi-2 hỏi có ghi Known limits | — |

## Out of scope

- Đổi mã sản phẩm: lớp phủ menu hay thông báo, chỗ đặt thông báo, thời gian hiện, nút đóng chung (lối B, Hỏi-1).
- Đổi điều kiện hiện chân hồ sơ của DT-2 AC-1.
- Quét cả lớp «bấm menu khi thông báo còn» trong mọi spec; nếu cần, làm thành một hàng riêng.
- Nâng giờ chờ chung, thêm `retries` hay đổi cấu hình Playwright.
- Thứ tự gộp: gộp sau #385 (G, K-3). Không bật auto-merge trước lượt.

## Notes

### Known limits

- Known limits — đề xuất ở Cổng Phạm vi 2026-12-21, chủ kho duyệt cùng hồ sơ (Hỏi-2: có); chốt ở Cổng Bằng chứng:
  - SP-che: ở khổ 1440, thông báo lỗi ở góc dưới phải có thể che một mục menu vừa mở trong hồ sơ căn. Bấm vào chỗ ấy
    là bấm vào thông báo: menu đóng, việc không làm. Khi con trỏ nằm trên thông báo, nó không tự tắt; người dùng dời
    chuột chừng 4 giây thì thông báo biến mất. Khi sản phẩm sửa lỗi ấy, phép đo E2 sẽ đỏ và phải viết lại, vì nó đang
    dựng đúng lỗi ấy.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-24:
  - AC-2 (mục trong hợp đồng, mức thấp): khi mục menu không còn bị che, bài che menu vẫn đỏ nhưng báo «hết giờ», không báo câu đã hẹn «điều kiện chưa đạt: mục menu không nằm dưới thông báo». Người gặp phải đọc nhật ký mới biết nguyên nhân.
  - Nguyên nhân bài cũ chập chờn: thông báo che menu là một nguyên nhân có thật, chưa chắc là duy nhất. Bài cũ đỏ 16/60 lượt trên Mini M6; nhật ký của 4 lượt ghi rõ thông báo chặn cú bấm, 12 lượt kia chỉ ghi hết giờ.
  - Ngoài-1: Sửa một tệp hỗ trợ bài kiểm có thể không làm hồ sơ này bị coi là cũ, nên kết quả đạt cũ vẫn được tin dù chưa chạy lại.
  - Ngoài-2, Ngoài-9: Số «lần intercepts» trong báo cáo đối chứng là số dòng chữ, không phải số cú bấm bị chặn.
  - Ngoài-3, Ngoài-8, Ngoài-10, Ngoài-18: Phép soi thay đổi không bắt hết mọi cách làm một câu kiểm cũ mất tác dụng. Người duyệt vẫn phải tự đọc thay đổi.
  - Ngoài-4, Ngoài-11: Phép đo ca che menu (E2) không tự thử trên một bản bị phá. Bằng chứng nó biết báo đỏ chỉ có trong chính bài và một lần thử tay.
  - Ngoài-5, Ngoài-12: Phép soi nhanh không xét toạ độ và thứ tự dời chuột. Lúc bài chạy thật, bước chờ thông báo tắt vẫn chặn được ca sai.
  - Ngoài-7: Hai câu kiểm phụ «không có gì bị ghi» và «ảnh còn hai» có thể vẫn đạt khi cú bấm lọt tới mục. Phép đếm cú bấm vẫn bắt được ca ấy.
  - Ngoài-14: Bài che menu báo đạt ở khổ 360, 414 và 1024 mà không kiểm gì ở đó. Chỉ khổ 1440 được kiểm thật.
- Đã sửa sau vòng 1, không còn là giới hạn: Ngoài-13, Ngoài-15, Ngoài-16, Ngoài-17, Ngoài-19. Kit chép lại các mục này từ vòng 1 mà không chấm lại chúng.
