---
schema_version: 1
feature: Bộ bài trình duyệt sinh từ sổ màn thôi chạy nối đuôi trên một tiến trình, để bộ bài trình duyệt chung trên máy chính về từ 24 phút trở xuống
slug: bai-man-sinh-chay-song-song
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [tests]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-23
design_doc: _acceptance/bai-man-sinh-chay-song-song/design.md
---

# Acceptance Contract: bai-man-sinh-chay-song-song

## Context

Hàng CM-2 của lộ trình. `make e2e` nay mất 33 phút trên Studio lúc yên, 37–40 phút lúc đang tải, và mọi lượt chấm đều phải chạy nó. Trong đó
285 bài sinh từ sổ màn ở khổ 1440 chạy nối đuôi 13,2 phút trên một tiến trình, khi các tiến trình khác đã rảnh.

Hàng sửa `tools/e2e_templates/suite.ts` (thuộc `tools/**`) nên là hạng T3. Không đổi mã sản phẩm.

**Bốn điều chủ kho cần biết trước khi duyệt.**

1. **Mức 24 phút chưa chắc đạt.** Ước trên Studio lúc yên là từ 22,7 tới 25,7 phút, và đầu thấp là ước lạc quan. Cả ba lượt đều phải đạt. Giá của
   phép đo là khoảng hai giờ khe Studio; trước đó có một lượt thử trên mini, xấu thì không xin khe ấy. Hạn của hàng là 27/12. Nếu trượt, hồ sơ
   dừng và chủ kho chọn: nhận số đo được (vẫn nhanh hơn nay khoảng 7–10 phút), cắt nhỏ thêm (được khoảng nửa phút), hoặc bỏ hàng.
2. **24 phút là lúc máy yên** (Hỏi-2). Lúc Studio đang tải, ước là từ 26 phút trở lên, so với 37–40 phút hiện nay. Lượt chấm thật thường rơi vào lúc ấy.
3. **Các bài mô phỏng máy chậm sẽ chạy đúng lúc máy bận nhất**, nên có thể đỏ thất thường. Nếu đỏ thì cũng dừng, không nới ngưỡng bài nào.
4. **Có hai lối làm** (Hỏi-1). Lối lộ trình nghĩ tới là tách thành bốn tệp theo nhóm màn: đã chạy thật ngày 14/12 trên máy phụ, nhanh hơn 23 %, nhưng phải
   giữ tay một danh sách nhóm và sửa thêm phép đo của năm hồ sơ khác. Lối được khuyên và viết trong hợp đồng này là cho mỗi màn một nhóm bằng ba dòng
   cấu hình: không có danh sách, nhưng mới thử ở mức liệt kê. Chọn lối này thì câu «bài gác» của lộ trình đổi thành: mỗi màn được phủ là đúng một
   nhóm cho mỗi bản. Tệp lộ trình không sửa trên nhánh này; giám sát sửa câu ấy ở phiên giữ lộ trình.

## Criteria

- **AC-1** — mỗi màn được phủ là đúng một nhóm chạy, cho mỗi bản
  - Given: lượt không đăng nhập; sổ màn thật, lúc duyệt có 19 màn: 15 được phủ, 4 màn nháp `proto` không phủ; «nhóm» là đơn vị Playwright giao cho một tiến trình.
  - When: bài gác `tests/bo-man-song-song.test.ts` đọc cách Playwright xếp nhóm cho bộ bài sinh từ sổ màn, ở cả bốn khổ.
  - Then: mỗi màn được phủ có đúng hai nhóm, bản thường và bản «hãm CPU»; phần hiệu chuẩn cũng hai nhóm; phần giao màn cần đăng nhập một
    nhóm. Không nhóm nào chứa hai màn, không màn nào bị xé ra. Màn nào không phủ thì in tên và lý do.
    Danh sách rỗng thì đỏ.
    - Bỏ chế độ song song: đỏ, gọi tên chuỗi chứa nhiều màn. Bỏ chế độ giữ nhóm: đỏ, gọi tên màn bị xé.
      Một màn rơi khỏi danh sách được phủ: đỏ, gọi tên màn.
- **AC-2** — khi chạy thật, các màn chạy cùng lúc và bài của một màn ở trên một tiến trình
  - Given: bộ bài sinh từ sổ màn ở khổ 1440, chạy bằng trình duyệt thật.
  - When: đọc số tiến trình và giờ chạy của từng bài từ báo cáo của Playwright.
  - Then: không bài đỏ; mỗi nhóm nằm trên đúng một tiến trình, các bài trong nhóm không chồng giờ nhau; có lúc từ ba nhóm trở lên chạy cùng
    lúc. Cùng phép đọc trên bản ở main thấy một tiến trình cho cả bộ và đỏ.
- **AC-3** — tập bài và kết quả từng bài không đổi
  - Given: lượt cách cũ và ba lượt cách mới của AC-4, cùng một commit.
  - When: so từng bài theo khổ, tệp và tên đầy đủ, kèm kết quả xanh, đỏ hay bỏ qua.
  - Then: bốn tập bằng nhau, cả số bài xanh lẫn số bài bỏ qua; mỗi lượt đủ số bài Playwright liệt kê trên commit ấy, từ 5.000 trở lên. Bớt một bài hoặc đổi một bài sang bỏ qua thì đỏ và gọi tên.
- **AC-4** — trên Studio lúc yên, ba lượt `make e2e` liền nhau đều từ 24 phút trở xuống
  - Given: khe chấm của Studio do hàng này giữ; trước mỗi lượt không có bộ kiểm nào khác đang chạy, tải một phút không quá 7.
  - When: trên cùng một commit chạy một lượt cách cũ, rồi ba lượt cách mới liền nhau, bấm giờ trọn lệnh.
  - Then: cả ba lượt mới không quá 24 phút 00 giây. Số giây của bốn lượt, tải máy và trọn nhật ký nằm trong hồ sơ. Mọi lượt
    từng mở đều còn trong sổ lượt, kể cả lượt hỏng.
    - Có lượt vượt 24 phút: không chạy thêm để lấy lượt đẹp; dừng và hỏi chủ kho. Giờ của `make e2e` trong lượt chấm được in kèm để biết, không làm ngưỡng.
- **AC-5** — các bài «hãm CPU» xanh ba lượt liền
  - Given: ba lượt cách mới của AC-4, bản «hãm CPU» chạy lẫn với các bài khác.
  - When: đếm bài của bản «hãm CPU» trong từng lượt.
  - Then: mỗi lượt 0 đỏ, 0 thử lại, và số bài thực chạy bằng đúng lượt cách cũ. Ba lượt ấy cũng không có bài đỏ nào khác.
- **AC-6** — không bài nào bị bỏ hay nới, và lượt có đăng nhập không đổi
  - Given: mọi tệp nhánh đổi, so với chỗ nhánh gặp main lần cuối.
  - When: soi từng dòng đổi, và liệt kê nhóm của lượt có đăng nhập trước và sau.
  - Then: ngoài hồ sơ và `wiki/log/`, đúng hai tệp đổi: `suite.ts` và bài gác. Trong `suite.ts` chỉ có một dòng thêm `mode: "parallel"` và hai
    dòng hạn giờ có thêm `mode: "default"`, hạn giờ giữ nguyên 90 giây (chú thích thì được thêm). Mức hãm vẫn là 4. Không cấu hình Playwright nào đổi. Lượt có đăng
    nhập giữ nguyên tập bài và nhóm.

## Coverage

Trục là chỗ một bài có thể bị xếp sai nhóm. Bỏ quét hình thái: dòng sổ `bỏ coverage-scan`.

| Phần của bộ bài sinh từ sổ màn | Nhóm sau khi sửa | AC |
|---|---|---|
| Màn thường, bản thường | mỗi màn một nhóm | AC-1, AC-2 |
| Màn có lưới (dò loại lưới một lần cho cả nhóm) | mỗi màn một nhóm | AC-1, AC-2 |
| Bản «hãm CPU» của mọi màn | mỗi màn một nhóm riêng | AC-1, AC-2, AC-5 |
| Hiệu chuẩn, hai bản | hai nhóm | AC-1 |
| Giao màn cần đăng nhập | một nhóm | AC-1 |
| Lượt có đăng nhập | không đổi | AC-6 |
| Các tệp bài viết tay | không đổi | AC-3, AC-6 |

## Out of scope

- Cắt nhỏ hơn mức từng màn: mô phỏng chỉ nhanh thêm khoảng nửa phút.
- Đổi số tiến trình, thứ tự khổ màn hay cấu hình Playwright.
- Lượt có đăng nhập (`tests/e2e-db`): nó khai một tiến trình vì dùng chung một cơ sở dữ liệu.
- Làm nhanh từng bài, hoặc chỉ chạy bài mà thay đổi chạm tới (hàng CM-3).
- Hứa thời gian trên CI, trên hai máy mini, hay lúc Studio đang tải.

## Đường đo

- «Từ 24 phút trở xuống trên máy chính» và «số giây của hai cách nằm trong hồ sơ»: AC-4.
- «Tập bài trước và sau bằng nhau, không bài nào đỏ»: AC-3, AC-5. «Hãm CPU xanh ba lượt liền»: AC-5.
- «Bài gác»: AC-1, theo câu mới ở Hỏi-1. «Không bài nào bị bỏ hay nới»: AC-6.

## Notes

### Known limits

- Bốn lượt bấm giờ chạy trước lượt chấm. Lượt chấm đọc lại nhật ký của chúng và chạy thêm một lượt `make e2e` của riêng nó, nhưng không bấm
  giờ lại, vì lúc ấy máy không yên.
- Nếu main vào nhánh sau khi bấm giờ mà `suite.ts` và `playwright.config.ts` không đổi thì không bấm giờ lại; số giây là của commit đã đo.
- Bài gác đọc một thuộc tính nội bộ của Playwright (chế độ chạy của khối). Bản Playwright mới đổi tên nó thì bài gác đỏ, không im lặng.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-23:
  - Ngoài-1: Hiện 15 màn vẫn được kiểm đủ. Nhưng nếu sau này cách in danh sách màn thay đổi, một màn có thể rơi khỏi bộ kiểm mà bước nghiệm thu này không báo.
  - Ngoài-2: Kết quả đo hiện tại đọc đúng. Nhưng bộ nghiệm thu không tự chứng minh rằng nó sẽ báo khi bài của một màn bị chia đôi hoặc chạy chồng nhau.
  - Ngoài-3: Khi một bài kiểm bị mất hoặc đổi kết quả, bộ nghiệm thu vẫn báo đỏ. Nó chưa tự chứng minh rằng tên được nêu đúng là bài đã mất hay đổi.
  - Ngoài-4: Nếu sau này ai đó ngắt một lượt đo đang chậm rồi đo lại, bước kiểm vẫn báo đạt và chỉ ghi thêm một dòng, nên con số «dưới 24 phút» có thể đẹp hơn thực tế. Số đo nộp lần này không bị ảnh hưởng.
  - Ngoài-5: Một lượt đo đang chậm có thể bị dừng giữa chừng rồi thay bằng loạt đo mới mà bước kiểm không báo đỏ. Kết quả đo hiện tại vẫn đúng vì chỉ có một loạt đo, không lượt nào bị dừng.
  - Ngoài-6: Bước kiểm thời gian không tự bắt được việc bỏ dở một lượt chậm rồi đo lại cho ra số đẹp. Lần đo này không xảy ra chuyện đó.
  - Ngoài-7: Chưa từng thử cho thấy bước kiểm sẽ báo đỏ khi bài của một màn bị chia ra hai nơi chạy hoặc chạy chồng nhau. Nếu nó đọc sai, lỗi xếp nhóm kiểu này có thể lọt qua mà không ai biết.
