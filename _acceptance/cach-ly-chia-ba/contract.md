---
schema_version: 1
feature: Hai chỗ bài kiểm đỏ oan được chữa — ca cách ly hay quá giờ tách làm ba, bài hộp thư ghi cứng chữ của năm 2026
slug: cach-ly-chia-ba
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tests]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2027-01-01
veto_state: mo
veto_opened_at: 2026-12-31T16:41:54Z
---

# Acceptance Contract: cach-ly-chia-ba

## Context

Trong `tests/db/cach-ly-ban-mau.db.test.ts`, một ca chạy trọn bộ kiểm cách ly ba lần nối nhau dưới một hạn 480 giây. Trên máy GitHub chậm, ca
ấy quá hạn. Ngày 31/12/2026 nó làm đỏ `main` một lần (lượt 52959686228, lần 1) và
PR 459 hai lần (lượt 52964767515, lần 1 và 2): cả ba đều «Test timed out in 480000ms», không phải lỗi sản phẩm. Để nguyên thì PR nào cũng có thể đỏ oan.

Hàng này là một mảnh của hàng `bai-kiem-chia-deu-va-dong-cua-so`, tách ra đi trước vì hàng ấy còn chờ sửa `ci.yml`. Chủ kho đã nhận hàng lớn lúc
17:55:33 ngày 31/12/2026, ở phiên giám sát: câu hỏi ghi «Hai thẻ trang hai (bài kiểm, sao lưu): nhận», chủ kho đáp «Đồng ý cả ba». Hồ sơ này
không phải một lời duyệt mới. Tiêu chí lấy từ AC-6 và phần của AC-12 nói về tệp này. Đoạn mã lấy nguyên từ commit `a50faa942` của hàng lớn.

**Phần thêm ngoài mảnh ấy (AC-5).** Từ 0:00 ngày 01/01/2027, bài trình duyệt của hộp thư khách đỏ ở mọi lượt chạy trọn bộ. Màn thêm năm vào ngày
đã sang năm khác, đúng thiết kế; bài thì ghi cứng chữ của năm 2026. Phiên giám sát giao chữa ngay trong hàng này đêm 01/01 vì nó chặn mọi hàng
đang chấm. Chủ kho chưa duyệt phần này; anh đọc và quyết trên thẻ ký.

Người dùng sản phẩm không thấy gì đổi. Không chạm luật sản phẩm nào: bộ kiểm cách ly các sàn vẫn chạy thật, đủ ba lần.

## Criteria

- AC-1: Given ca «một tệp phá làm đổi vai» của bản trước, When so với bản này, Then nó thành ba ca, mỗi ca một lượt chạy bộ cách ly, có đúng năm
  câu kiểm cũ, không thêm không bớt. Hai hạn 480 và 280 giây giữ nguyên; không ca nào bị bỏ qua, chạy lại hay chạy song song. Phần còn lại của tệp
  chỉ đổi một dòng chú thích. Các commit của hồ sơ này không đổi tệp nào khác ngoài hồ sơ và nhật ký; phần của AC-5 nằm ở một commit riêng.
- AC-2: Given một Postgres thật, When chạy trọn tệp, Then đủ mọi ca cũ theo tên và ba ca mới đều đạt, kể cả các ca tự phá bộ chạy; in giờ của từng ca,
  không ca nào tới 480 giây.
- AC-3: Given ba bản chép của kho, mỗi bản một lỗi: tệp phá để lại vai bị đổi, bộ chạy không nhìn vai lần hai, bộ chạy im về các tệp phá; When chạy
  ca canh lỗi ấy, Then ca đỏ bằng đúng câu của nó, không đỏ vì hết giờ.
- AC-4: Given phép đo E6 của hồ sơ đã ký `cach-ly-khong-do-oan`, When gọi đúng lệnh cũ, Then nó xanh và chạy cả ba ca.
- AC-5: Given hai trạng thái «đã mời kết bạn» của hộp thư khách, When đọc màn lúc 23:59 ngày 31/12/2026, lúc 0:01 ngày 01/01/2027 và theo giờ thật
  của máy, Then bài đạt cả ba lần: năm 2026 màn nói «24/12», từ 2027 nói «24/12/2026». Chữ mong đợi do bài tự tính, không gọi luật của màn. Bài đỏ
  khi chữ bị ghi cứng như cũ, khi màn không bao giờ nói năm, và khi màn luôn nói năm.

## Coverage

Kê tay (dòng `descope` trong sổ): một ca cũ thành ba ca. Câu kiểm và hạn giờ → AC-1; chạy thật → AC-2; từng ca còn bắt được lỗi → AC-3; nơi đã ký
đang gọi nó → AC-4. Bài đỏ vì sang năm → AC-5; đã rà mọi bài có ngày không kèm năm, kết quả ở Notes.

## Out of scope

- OOS-1 — Các phần khác của `bai-kiem-chia-deu-va-dong-cua-so`: chia năm phần, đóng cửa sổ, phép chờ, `ci.yml`. Chúng ở lại hàng ấy.
- OOS-2 — Nới 480 giây, cho chạy lại, hay làm bộ cách ly chạy nhanh hơn.

## Notes

- Hồ sơ đã ký gọi thẳng tệp này: `cach-ly-khong-do-oan` (E4 tới E7). `du-an-cho-khop` (E11) và `tra-loi-thanh-ket-qua-goi` (E8) khai nó trong tệp
  liên quan. Nhiều hồ sơ khác khai cả thư mục `tests/`. Không sửa chữ trong hồ sơ nào.
- Giờ của ca cũ trên GitHub, đọc từ nhật ký ngày 31/12: một lượt xanh 288 giây, tức khoảng 96 giây mỗi lượt cách ly; ba lượt đỏ bị cắt ở 480 giây,
  tức ít nhất 160 giây mỗi lượt. Chưa biết lượt chậm nhất mất bao lâu vì nó bị cắt. Một ca mới quá hạn thì máy phải chậm gấp năm lần lượt xanh ấy.
- Hàng này không hứa là CI hết đỏ hẳn. Nếu một ca đứng riêng mà vẫn quá 480 giây thì phải tìm nguyên nhân khác.
- Rà ngày không kèm năm (01/01/2027, đọc mã): sản phẩm chỉ có hai luật bỏ năm tuỳ theo hôm nay, `rowTime` (`ui/inbox/copy.ts`) và `dayOf`
  (`ui/person/copy.ts`). Bài thành phần gọi chúng đều đặt đồng hồ cố định. `ket-ban-trang-thai.ts` và `nhan-chu-nha-trang-thai.ts` nhận cả hai
  dạng. Câu «Gộp từ hai liên hệ ngày 24/12» luôn cắt năm, nên giữ nguyên.
- Giờ đo ở vòng là của máy trong nhà; bằng chứng cho máy GitHub là lượt CI của PR, chỉ có sau khi đẩy.
- Ba ca nối nhau thì tổng giờ của tệp không giảm. Cái giảm là phần giờ dồn dưới một hạn.
- Khi hàng `bai-kiem-chia-deu-va-dong-cua-so` ghép `main`, phần này đã có sẵn ở đó.
- Ngoài-1 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Về sau, nếu phần nền mà bài kiểm cách ly dựa vào bị đổi, kết quả đạt cũ vẫn có thể được coi là còn đúng mà không ai bị đòi chạy lại. Người dùng sản phẩm không thấy gì ngay. — `_acceptance/cach-ly-chia-ba/evals.yaml`
- Ngoài-2 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Nếu sau này cách viết ngày hoặc múi giờ của sản phẩm đổi, kết quả đạt cũ về chữ «đã mời kết bạn» không tự bị coi là hết hiệu lực. — `_acceptance/cach-ly-chia-ba/evals.yaml`
- Ngoài-3 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Một đề nghị gộp mã chứa hai việc khác nhau, nên người ký phải quyết cả hai cùng lúc, trong đó phần chữ ngày sang năm mới chưa được chủ kho duyệt. Người dùng sản phẩm không thấy gì đổi. — `tests/e2e/khach-trang-thai.ts`
- Ngoài-4 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Phép kiểm «không đổi thêm gì ngoài hồ sơ» có thể báo đạt dù trên nhánh còn thay đổi khác vào sản phẩm hay bài kiểm, nên người ký không nên dựa riêng vào nó mà cần xem danh sách thay đổi của cả nhánh. — `_acceptance/cach-ly-chia-ba/rang/khong-bot.mjs`
- Ngoài-5 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Trên máy chậm, bài kiểm cách ly vẫn có thể đỏ oan sớm hơn hồ sơ nói: dư địa thật khoảng gần ba lần, không phải năm lần. — `_acceptance/cach-ly-chia-ba/rang/ca.mjs`
- Ngoài-6 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Bản tách hiện nay đúng, nhưng phép kiểm không phát hiện nếu hai lượt chạy lại bị dồn vào một ca, khi đó bài kiểm có thể đỏ oan trở lại. — `_acceptance/cach-ly-chia-ba/rang/khong-bot.mjs`
- Ngoài-7 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Phép kiểm có thể vẫn báo đạt dù ai đó làm một câu kiểm cách ly không còn chạy trên máy chung, hoặc cho các ca chạy song song. — `_acceptance/cach-ly-chia-ba/rang/khong-bot.mjs`
- Ngoài-8 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Với trạng thái «người khác đã mời kết bạn», chưa có lần nào cho thấy bài kiểm thật sự bắt được chữ ngày sai; mới chứng minh cho trạng thái kia. — `_acceptance/cach-ly-chia-ba/rang/nam-moi.mjs`
- Known limits — chọn ở Cổng Bằng chứng 2027-01-01:
  - Ngoài-1: phần nền của bài kiểm cách ly đổi thì kết quả đạt cũ không tự hết hiệu lực.
  - Ngoài-2: cách viết ngày hay múi giờ đổi thì kết quả đạt cũ của bài hộp thư khách không tự hết hiệu lực.
  - Ngoài-3: một PR chứa hai việc khác nhau; phần ngày sang năm 2027 nằm ở commit riêng.
  - Ngoài-4: phép kiểm «không đổi thêm gì» không thấy commit không chạm hồ sơ; phải xem danh sách tệp của cả nhánh.
  - Ngoài-5: trần thật của mỗi ca là 280 giây, dư khoảng 2,9 lần so với lượt xanh trên GitHub, không phải năm lần.
  - Ngoài-6: phép kiểm không báo nếu hai lượt chạy lại bị dồn vào một ca.
  - Ngoài-7: phép kiểm có thể không báo khi một câu kiểm bị tắt trên máy chung, hoặc các ca chạy song song.
  - Ngoài-8: chưa chứng minh bài bắt được chữ ngày sai ở trạng thái «người khác đã mời kết bạn».
