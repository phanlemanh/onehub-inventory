---
schema_version: 1
feature: Ba bài kiểm trình duyệt đo đúng chỗ — giờ hiện tin tính từ cú bấm, hai màn so nhau khi hồ sơ đã đọc xong, «Ghi lại» bấm ở cả hai lúc trước và sau khi trang tự đọc lại; chỉ sửa bài kiểm
slug: bai-kiem-hop-thu-do-dung-cho
owner: Manh Phan
risk_tier: T2
surfaces: [tests]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-30
design_doc: _acceptance/bai-kiem-hop-thu-do-dung-cho/design.md
---

# Acceptance Contract: bai-kiem-hop-thu-do-dung-cho

## Context

Ba bài kiểm trình duyệt có cơ sở dữ liệu (`tests/e2e-db/`) lúc đỏ lúc xanh trên CI ngày 30/12. Ba chỗ dưới đây là lỗi của bài, sản phẩm
không đổi; mức chắc chắn của từng chỗ ghi ở Notes:

- **Bài đo giờ hiện tin** (`goi-y-tra-loi-may.ts`, phép E6 của ZL-6) mở Hộp thư khi máy chưa nhận ra hết 31 chủ nhà. Đầu chủ chỉ
  thấy cuộc trò chuyện sau khi chủ nhà được nhận ra và danh sách được đọc lại, 15 giây một lần. Bài tính luôn lúc chờ hàng hiện
  ra vào giờ hiện tin, và PR 475 đỏ với 6.718 ms.
- **Bài so hồ sơ ở Hôm nay với hồ sơ ở Bảng hàng** (`hom-nay-quyen.spec.ts`) so khi một bên còn đang đọc chủ nhà, giá hay ảnh. Bài chỉ
  đợi tới lúc không có yêu cầu mới, không đợi yêu cầu cũ được trả lời.
- **Hai cảnh «mất mạng rồi Ghi lại»** (`goi-y-tra-loi-dut.ts`, `goi-y-tra-loi-hom-nay.ts`) bấm đúng lúc dòng «Đã ghi cho…» tự hiện.
  Khung gợi ý cố ý bỏ cú bấm rơi trong 0,6 giây sau khi có chữ mới, nên bài chờ 60 giây rồi đỏ.

## Criteria

- **AC-1** — giờ hiện tin tính từ lúc cú bấm rơi vào trang
  - Given: 31 chủ nhà đã nhắn và máy đã nhận ra hết; máy đọc tin lần lượt ở sáu tình trạng (đang tắt, hết lượt, im 11 giây, trả lời
    sai dạng, từ chối, lỗi 500), mỗi tình trạng năm lần, thứ tự đổi mỗi vòng.
  - When: đầu chủ bấm từng hàng của danh sách.
  - Then: trung vị giờ hiện tin của mỗi tình trạng hơn lúc đang tắt không tới 200 ms (ngưỡng cũ), tính cả từ cú bấm lẫn từ lúc định
    bấm; và không hàng nào bắt cú bấm chờ tới 1 giây. Bài đỏ khi mở cuộc chậm một giây ở sàn đang bật; khi trang chờ đọc xong mới
    vẽ tin; khi trang không bấm được năm giây sau khi mở cuộc; khi cú bấm rơi muộn 400 ms ở mọi tình trạng trừ lúc tắt; và khi bài
    mở trang trước lúc máy nhận ra hết chủ nhà, lối đã làm PR 475 đỏ theo suy luận ở Notes.
- **AC-2** — hai màn được so khi mọi lời đọc của hồ sơ đã được trả lời
  - Given: cùng một căn mở ở Bảng hàng và ở Hôm nay; chủ nhà, giá hoặc danh sách ảnh ở Hôm nay tới chậm năm giây.
  - When: bài đọc các phần của hồ sơ ở hai màn rồi so.
  - Then: bài mới đợi câu trả lời của mọi thứ đã hỏi rồi mới đọc, và xanh cả khi ba thứ cùng chậm; bài cũ đỏ ở từng thứ. Bị từ chối cũng là
    câu trả lời: chủ nhà bị từ chối ở riêng Hôm nay thì bài mới đỏ vì hai màn khác nhau. Ảnh bị từ chối ở cả hai màn thì bài đỏ vì không
    thấy ảnh, không xanh vì hai bên cùng thiếu.
  - Then: câu trả lời bị bỏ lúc bài rời trang, đọc hụt hay về mới một phần, thì cuối lượt bài hỏi lại đúng địa chỉ ấy; không hỏi lại được thì
    đỏ và nêu địa chỉ.
  - Then (phần thêm, chặt hơn bài cũ): trong lượt mở của từng người, mọi câu trả lời, đọc trọn hay hỏi lại, đều vắng số trọn của mọi chủ căn
    trong cảnh, trừ câu trả lời của chính lần bấm xem số; câu ấy cũng vắng số của các chủ căn khác. Bài đợi hồ sơ vẽ có ảnh và mọi câu
    về rồi mới tìm; câu nào không về, hoặc không rõ kết cục, thì đỏ và nêu địa chỉ.
- **AC-3** — «Ghi lại» được đo ở cả hai lúc: trước và sau khi trang tự đọc lại cuộc
  - Given: lần ghi đầu đã vào cơ sở dữ liệu nhưng câu trả lời bị mất; ở Hộp thư và ở ngăn của Hôm nay; không có gì xen giữa, chủ nhà
    nhắn thêm, hoặc giá vừa đổi.
  - When: bấm «Ghi lại» khi bài đang giữ lần đọc lại, nên trang chưa biết gì; và bấm khi dòng «Đã ghi cho…» đã tự hiện.
  - Then: lần nào máy chủ cũng nhận yêu cầu thứ hai và trả lời chính cú bấm ấy là «đã ghi», cơ sở dữ liệu không có thêm lần ghi, và
    trang nói «Đã ghi», không nói «Chưa ghi». Bài đỏ khi cửa ghi hỏi tin mới của chủ nhà trước khi xét lần đã ghi. Với bài cũ, cú bấm rơi ngay
    sau khi dòng ấy hiện thì đỏ với câu «a press right after new words asked nothing»: không có yêu cầu nào rời trang.
- **AC-4** — chỉ sửa bài kiểm, không bớt điều phải kiểm
  - Given: phần khác nhau giữa nhánh và `main`.
  - When: máy liệt các tệp đổi và các dòng bị bỏ.
  - Then: chỉ có năm tệp bài kiểm (bốn tệp nêu trên và `goi-y-tra-loi-san.ts`, chỗ đặt phép giữ lần đọc
    lại), hồ sơ này và một dòng nhật ký; không có tệp nào dưới `src/` và không có tệp nào của hồ sơ đã ký. Không câu kiểm nào mất, trừ hai câu viết lại mà vẫn hỏi điều cũ: câu so ngưỡng 200 ms của
    AC-1, nay so hai lần, và câu hỏi chủ nhà ở hai màn của AC-2. Không thêm bỏ qua bài, chạy lại
    hay giấc ngủ cố định.

## Coverage

- Ba chỗ sai × hai chiều (bài mới xanh · bài cũ hoặc sản phẩm bị phá thì đỏ) → AC-1 tới AC-3.
- Phạm vi và việc không bớt phép kiểm → AC-4.

## Out of scope

- **Không chấm lại hồ sơ nào đã ký.** Hồ sơ khai riêng các tệp được sửa: `tra-loi-thanh-ket-qua-goi` (ZL-6, phép E6 của nó dùng chính bài đo
  được sửa ở đây) và `hom-nay-dung-khung-chung` (phép E9). Bằng chứng của hai hồ sơ ấy cũ đi, và PR này không đo lại chúng.
- **Đóng trang của người thứ hai trong `another()`** (`hop-thu-san.ts`). Trang ấy đang bị bỏ quên và vẫn hỏi máy chủ, nhưng chưa gắn được
  với lần đỏ nào. Sửa bây giờ thì làm cũ 17 phép đo của ZL-8a và ZL-8, nên bản vá để riêng, vào sau khi hai hàng ấy đã gộp.
- Sửa sản phẩm để một cú bấm rơi trong 0,6 giây ấy được nhận: khung cố ý bỏ nó để không ghi nhầm (mục Treo-83 của thẻ ZL-6 đã ký:
  «người bấm trong 0,6 giây đầu phải bấm lại một lần»).
- Bài «dừng năm phút» của dãy Z.
- Ba bài đỏ khác của lượt CI ngày 30/12 mà nguyên nhân không nằm ở ba chỗ trên.

## Notes

- Câu bị bỏ lúc rời trang được hỏi lại, nên thứ được soi là câu trả lời lần hai của cùng địa chỉ, cùng người. Số chỉ lộ đúng một lần ở lần
  đầu thì bài không thấy. Câu bắt đầu sau khi bài đã soi xong và cửa sổ sắp đóng cũng không được soi.
- Các ca «không mở gì» của căn sàn khác và mã không có thật vẫn tìm số của đúng căn ấy như bài cũ, không tìm số của mọi chủ căn.
- Các phép «không có gì hiện ra» của vai không có Hôm nay và của mã căn lạ vẫn dựa vào nửa giây im lặng, như bài cũ. Sản phẩm lỡ mở hồ sơ
  muộn hơn thế thì bài soi xong trước. Khi chuyển trang trong ứng dụng, hồ sơ bắt đầu hỏi sau khoảng 543 ms; lối mở trang trọn thì chưa đo.
- AC-2 chờ câu trả lời và ô ảnh, không chờ từng tấm ảnh vẽ xong.
- Hai kiểu thiếu khi ép chậm chủ nhà và giá trùng với hai lần đỏ còn lời báo lỗi trên CI. Hai lượt đỏ sáng 30/12 (`f5e5bffee`,
  `743aae986`) có nhật ký bị cắt, nên nguyên nhân của chúng là suy ra, chưa chứng minh.
- Con số 6.718 ms của PR 475 hợp với nguyên nhân ở AC-1 nhưng chưa dựng lại đúng số ấy.
- Bài cũ không điều khiển được lúc bấm: cú bấm rơi trước hay sau lần đọc lại là tuỳ máy, nên chưa lượt xanh nào của nó chứng được
  riêng cảnh bấm trước. Bản mới đo cảnh ấy chắc chắn.
- Hiện tượng của AC-3 đã dựng lại trong trình duyệt bằng cách ép cú bấm rơi ngay sau khi dòng «Đã ghi» hiện. Nói lượt đỏ trên CI ở
  `f5e5bffee` có cùng nguyên nhân thì vẫn là suy ra.
- Ngoài-1 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Phép kiểm «chỉ sửa bài kiểm» hiện so với phần việc nằm ngay bên dưới chưa được gộp, chưa phải so với bản chính. Người ký cần biết phải đo lại với bản chính trước khi gộp, vì chưa có gì tự động buộc làm việc đó. — `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
- Ngoài-2 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Khi máy không dựng được cơ sở dữ liệu để chạy thử, kết quả trông giống như bài kiểm bị đỏ, dù thật ra chưa bài nào chạy. Người đọc có thể đi tìm lỗi ở chỗ không có lỗi. — `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh`
- Ngoài-3 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Báo cáo nói có 9 mục chờ quyết nhưng danh sách chỉ có 8. Người ký có thể đi tìm một mục không tồn tại hoặc nghĩ có mục đã bị bỏ sót. — `_acceptance/bai-kiem-hop-thu-do-dung-cho/evidence-report.md`
- Ngoài-4 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Nếu có ai dời một tệp của sản phẩm vào thư mục hồ sơ, phép kiểm «chỉ sửa bài kiểm» sẽ không phát hiện. Lần này không có tệp nào bị dời hay xoá. — `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
- Ngoài-5 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Phép kiểm «không bớt điều phải kiểm» có thể vẫn xanh dù một câu kiểm quan trọng bị xoá. Ở bản này các câu ấy vẫn còn. — `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
- Ngoài-6 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Phần kiểm tra chính công cụ đo không phát hiện được nếu công cụ ngừng đọc các dòng bị bỏ hay bị thêm. Khi đó kết quả vẫn báo xanh. — `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
- Ngoài-7 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Nếu có ai tắt cả một nhóm bài kiểm, phép kiểm phạm vi có thể không phát hiện. Không có dấu hiệu lần này có nhóm nào bị tắt. — `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
- Ngoài-8 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Sau này màn Hôm nay hoặc phần dùng chung của các bài kiểm đổi mà kết quả kiểm cũ vẫn được coi là còn đúng, nên một lỗi mới có thể lọt tới người dùng vì không ai đo lại. — `_acceptance/bai-kiem-hop-thu-do-dung-cho/evals.yaml`
- Ngoài-9 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Nếu sau này trang hiện hai dòng «Đã ghi» cho cùng một lần ghi, bài kiểm có thể vẫn xanh và người dùng thấy dòng lặp, dễ tưởng mình đã ghi hai lần. — `tests/e2e-db/goi-y-tra-loi-dut.ts`
- Ngoài-10 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Trang có thể hiện lặp dòng «Đã ghi» mà bài kiểm không phát hiện, khiến người dùng tưởng có hai lần ghi. — `tests/e2e-db/goi-y-tra-loi-san.ts`
- Ngoài-11 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Công cụ soát «không bớt điều phải kiểm» sẽ không báo nếu hai câu kiểm được viết lại bị xoá hẳn. Hiện cả hai vẫn còn nên người dùng chưa bị gì. — `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
- Ngoài-13 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Nếu công cụ soát hỏng ở bước đọc phần thay đổi, nó vẫn báo không có lỗi và không ai biết là nó chẳng soát gì. — `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
- Ngoài-14 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Bài kiểm có thể xanh dù trang hiện hai dòng «Đã ghi» sau khi tự đọc lại, và người dùng sẽ là người đầu tiên thấy. — `tests/e2e-db/goi-y-tra-loi-dut.ts`
- Ngoài-15 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Công cụ soát không nhận ra khi cả một nhóm bài kiểm bị tắt, nên một phần sản phẩm có thể ngừng được kiểm mà vẫn báo ổn. — `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-31:
  - Ngoài-12: Phép so tệp có thể không thấy một câu kiểm bị xoá. Ở PR này đã đếm riêng từng tệp: không câu nào bị bỏ.
- Giới hạn máy ghi thêm sau chữ ký, 2026-12-31: phép E1 và E3 không khai phần mã căn và cuộc gọi (`src/modules/listings/**`), nên hàng khác sửa
  phần ấy thì máy vẫn coi kết quả cũ của hai phép là còn mới. Trên bản của #468 hai phép được chạy lại bằng tay; khai cho đủ là việc sau phát hành.
