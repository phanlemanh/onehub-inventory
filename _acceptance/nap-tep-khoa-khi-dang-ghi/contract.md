---
schema_version: 1
feature: "Nạp tệp: đang ghi hay đang hoàn tác thì không đổi bước được, và bấm đúp không tự ghi hay tự gỡ"
slug: nap-tep-khoa-khi-dang-ghi
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [nhap-tep]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-26
design_doc: _acceptance/nap-tep-khoa-khi-dang-ghi/design.md
---

# Acceptance Contract: nap-tep-khoa-khi-dang-ghi

## Context

Ở màn Nạp tệp, bấm «Áp» xong thì nút «Áp» khoá nhưng thanh bước không khoá. Người dùng về bước một, chọn tệp B, rồi câu trả lời của tệp A
mới về. Khi ấy: màn nhảy sang «Xong» của tệp A; bản xem trước của A nằm trên tệp B; hoàn tác A xong thì tệp B vừa chọn bị bỏ; tệp A ghi hỏng
giữa chừng thì không ai được báo. Lỗi có sẵn trên main, phiên Soát tìm ra. Bốn ca đỏ của Soát đã chạy lại trên màn của main `26e7b28ff`: cả bốn đỏ.

Dò thêm thì thấy một chỗ cùng gốc. Tệp ghi hỏng giữa chừng, màn báo «Đã ghi 0/450 dòng… Bấm Thử lại để ghi tiếp». Người dùng sang bước ba rồi về
bước bốn: câu báo và nút «Thử lại» mất, nút «Áp 450 dòng» hiện lại như chưa ghi gì, bấm vào thì mở lần nạp thứ hai cho cùng một tệp.

Chỗ thứ ba, tìm ra bằng đọc mã, **chưa đo vị trí trên trình duyệt**: các nút chính của bốn bước cùng đứng ở mép phải của chân màn. Bấm đúp «Tiếp» ở bước ba thì cú thứ hai có thể
rơi vào «Áp» và ghi cả tệp khi chưa ai đọc bản xem trước; bấm đúp «Áp» với tệp nhỏ thì cú thứ hai có thể rơi vào «Hoàn tác» và gỡ cả lô vừa nạp.

Hàng này khoá đường đổi bước trong lúc ấy và nói vì sao, và cho cú bấm thứ hai không làm gì. Nó không đổi cách đọc tệp, cách ghi, cơ sở dữ liệu hay quyền.

Source input: giám sát giao ngày 26/12/2026 (tin 227, 240, 242, 255); phiên Soát tìm ra lỗi khoá, phiên K tìm ra lỗi bấm đúp. Số đo ở `design.md`.

Chữ dùng ở dưới: **đang ghi** là từ lúc bấm «Áp» tới khi ghi đủ, hoặc tới khi máy chủ trả lời là chưa mở được lần nạp; **ghi dở** là đã mở lần nạp mà một lượt
ghi hỏng, phần còn lại chưa ghi; **khoá** là thanh bước, «Bỏ dòng» và ô chọn Đầu chủ đều tắt, chuột hay phím đều không làm gì, còn «Quay lại» và «Thử lại» của băng thông báo thì không vẽ.

## Acceptance Criteria

- **AC-1** — Given đang ghi tệp A, When người dùng bấm hay dùng bàn phím ở bất cứ chỗ nào của màn, Then màn khoá: đứng yên ở bước bốn, không mở được chỗ chọn
  tệp, và câu trả lời về lúc nào cũng thuộc tệp A đang nằm trên màn.
- **AC-2** — Given tệp A ghi dở, When người dùng thử đổi bước, Then vẫn khoá; câu báo dở và «Thử lại» còn nguyên; bấm «Thử lại» thì ghi tiếp đúng lần nạp ấy. Cả quá trình chỉ có một lần
  nạp được mở. Lần nạp không ghi tiếp được nữa thì cũng khoá, giữ câu hôm nay, không có «Thử lại». Lỗi bất ngờ sau khi đã mở lần nạp cũng là ghi dở. *(Hỏi-1)*
- **AC-3** — Given đang hoàn tác tệp A, When người dùng bấm hay dùng bàn phím ở thanh bước, Then màn đứng yên ở «Xong» cho tới khi có câu trả lời. Hoàn tác được thì về bước một như hôm nay.
- **AC-4** — Given đang ghi hay đang hoàn tác, When người dùng nhìn hoặc nghe màn, Then nút nói việc đang chạy, cạnh nút có một câu nói vì sao chưa đổi bước được, trình đọc màn đọc câu ấy
  một lần, và tiêu điểm bàn phím ở lại nút vừa bấm. Đang ghi tiếp sau «Thử lại» cũng vậy, và câu ghi dở tạm ẩn. Có kết quả thì tiêu điểm sang «Thử lại» nếu ghi dở, sang câu «Đã thêm N dòng» nếu xong, không
  bao giờ sang «Hoàn tác». Băng báo của lần bấm trước mất khi bắt đầu ghi. Chữ ở bảng dưới. *(Hỏi-3)*
- **AC-5** — Given máy chủ trả lời chưa ghi gì (dữ liệu vừa đổi, sàn đang có lần nạp khác, dự án không còn, mất mạng, lỗi máy chủ) hoặc hoàn tác không được, When câu trả lời về, Then nếu lần nạp chưa mở thì hết khoá ngay và
  màn nói đúng câu như hôm nay. Không có đường nào để màn khoá mãi mà không có câu nói phải làm gì.
- **AC-6** — Given không đang ghi, không ghi dở, không đang hoàn tác, chưa «Xong», When người dùng làm mọi việc khác của màn, Then y như hôm nay. Đọc tệp mới trong lúc tệp cũ còn đang đọc vẫn được.
- **AC-7** — (cross-layer) Given tệp 450 dòng trên máy chủ thật, When giữ lượt ghi đầu lại, bấm mọi nút của thanh bước, rồi thả, Then cơ sở dữ liệu có đúng một lần nạp, đủ dòng, mỗi căn một lần;
  hoàn tác theo cùng cách thì gỡ đủ. Và Given tệp A ghi dở, When tải lại trang rồi nạp tệp B, Then tệp B ghi đủ, các dòng A đã ghi còn nguyên ở Bảng hàng; nạp lại
  chính tệp A, Then căn đang có tin mở không bị thêm lần hai.
- **AC-8** — Given bước ba có «Tiếp», hay bước bốn có «Áp», When người dùng bấm đúp, hoặc bấm thêm ngay khi màn vừa đổi dưới tay, Then cú thứ hai không ghi và không gỡ gì: màn đứng ở bản xem trước, hoặc ở «Xong»
  với lần nạp còn nguyên. Bấm lại có chủ ý sau đó thì chạy như thường. Phím Enter giữ lâu cũng vậy.
- **AC-9** — Given màn ở «Xong», When người dùng nhìn thanh bước, Then chỉ bước một còn bấm được; bước hai, ba, bốn tắt, nên không quay về một bản xem trước đã ghi rồi để bấm «Áp» lần nữa. *(Hỏi-4)*

### Chữ người dùng thấy (chủ kho duyệt ngày 26/12/2026, Hỏi-3)

| Lúc | Hôm nay | Đề nghị |
|---|---|---|
| Đang ghi, trên nút | «Áp 450 dòng», mờ | «Đang ghi…» |
| Đang ghi, cạnh nút | không có gì | «Đang ghi tệp này. Ghi xong mới đổi bước được; đừng đóng trang.» |
| Đang hoàn tác, trên nút | «Đang hoàn tác…» | giữ nguyên |
| Đang hoàn tác, cạnh nút | không có gì | «Đang gỡ lần nạp tệp này. Xong mới đổi bước được.» |
| Ghi dở | «Đã ghi 200/450 dòng; phần còn lại chưa ghi — lỗi máy chủ. Bấm Thử lại để ghi tiếp.» | giữ nguyên, thêm sau nó: «Vẫn không được, hoặc muốn nạp tệp khác, thì tải lại trang; dòng nào đã ghi vẫn ở lại Bảng hàng và không hoàn tác được từ màn này.» |
| Đang ghi tiếp sau «Thử lại» | câu ghi dở vẫn đứng, nút mờ | như lúc đang ghi |
| Lần nạp không ghi tiếp được | câu dặn tải lại trang rồi nạp lại tệp | giữ nguyên |

Câu ghi dở không nhắc lại con số vì câu đứng ngay trước nó đã nói «200/450 dòng»; và khi mất mạng, máy chủ có thể đã ghi thêm một lượt mà màn chưa nghe, nên con số thứ hai có thể sai.

Chữ «lần nạp tệp» lấy từ nhãn của khái niệm trong `ontology/labels.yaml`, không viết cứng.

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — nạp tệp, hoàn tác, màn khoá trong lúc ấy (AC-1…AC-9) | chặn — không có mục Nạp tệp | được — như Đầu chủ, thêm ô chọn Đầu chủ cũng khoá lúc ghi (AC-1…AC-9) | chặn — không có mục Nạp tệp |

## Coverage

Không quét bằng skill: không gian kê thẳng được, năm trục.

| Trục | Giá trị | AC |
|---|---|---|
| Lúc | đang mở lần nạp · đang ghi lượt đầu, giữa, cuối · ghi dở · đang ghi tiếp · đang hoàn tác · «Xong» · không làm gì | AC-1 · AC-1 · AC-2 · AC-4 · AC-3 · AC-9 · AC-6 |
| Lối đổi | thanh bước · «Quay lại» · «Bỏ dòng» · chọn Đầu chủ · bàn phím (mũi tên, Enter, phím cách) | AC-1, AC-3 |
| Câu trả lời | đủ · dữ liệu vừa đổi · đang có lần nạp khác · dự án không còn · mất mạng · lỗi máy chủ · lần nạp không ghi tiếp được · hết phiên, mất quyền · lỗi ném ra trước và sau khi mở | AC-1 · AC-5 · AC-5 · AC-5 · AC-2, AC-5 · AC-2, AC-5 · AC-2 · AC-2 · AC-5, AC-2 |
| Cú bấm thứ hai | «Tiếp» → «Áp» · «Áp» → «Hoàn tác» · «Thử lại» → «Hoàn tác» · phím Enter giữ lâu · bấm khi nút vừa hiện, máy chủ trả lời chậm | AC-8 |
| Rời hẳn màn | mục khác của sản phẩm · tải lại · đóng trang | ngoài phạm vi, OOS-1 |

## Out of scope

- OOS-1: **rời hẳn trang lúc đang ghi** *(Hỏi-2)*. Sang mục khác trong sản phẩm thì các lượt còn lại vẫn ghi đủ (đo: 3/3 lượt của tệp 450 dòng) nhưng không ai được báo. Tải lại hay đóng trang thì theo mã các lượt còn lại không
  được gửi (chưa đo): lần nạp ở lại trạng thái mở, giữ các căn đang chờ của nó, và «Lần nạp tệp gần đây» không nói là dở. Hàng này chỉ thêm câu «đừng đóng trang»; chữa hẳn thuộc hàng «Hoàn tác ở Lần nạp gần đây» trong sổ
  việc sau của giám sát, không mở hàng thứ ba.
- OOS-2: nút dừng một lần nạp đang chạy.
- OOS-3: nút hoàn tác một lần nạp còn dở: cùng hàng «Hoàn tác ở Lần nạp gần đây».
- OOS-4: hộp dán vào bảng (`paste-add-dialog.tsx`): đã khoá lúc ghi từ trước. Nó dùng chung nút ghi với màn này, nên khoá, câu mới và luật bấm đúp do màn Nạp tệp truyền vào; hộp dán giữ y nguyên, E6 canh.
- OOS-5: điện thoại. Màn này chỉ vẽ từ 768 px.
- OOS-6: **mất câu trả lời đúng lúc mở lần nạp.** Màn không biết máy chủ đã mở hay chưa, vẫn nói «Chưa ghi gì» như hôm nay; bấm «Áp» lại thì có thể để lại một lần nạp trống còn mở, giữ các căn đang chờ. Chữa cần đổi máy chủ.
- OOS-7: mất câu trả lời lúc hoàn tác: bấm «Thử lại» vẫn báo chưa gỡ được dù đã gỡ, như hôm nay.
- OOS-8: nạp lại một tệp có căn «Ngừng hẳn»: căn ấy thành hai tin đã ngừng, như hôm nay. Đo ngày 26/12/2026 trên main `26e7b28ff`, tệp 201 căn: ghi trọn rồi nạp lại thì 67/67 căn «Ngừng hẳn» có hai tin;
  ghi dở sau 200 dòng rồi nạp lại thì 66/66. Căn đang có tin mở, kể cả «Tạm dừng», không có tin thứ hai. Luật đang có chỉ nói về tin mở (`one-open-listing-per-unit`), nên tin đã ngừng cần một phạm vi riêng.

## Câu hỏi cho chủ kho

- **Hỏi-1. Tệp ghi dở thì có cho sang bước khác không?** Khuyến nghị: không. Cho đi thì mất câu báo và nút «Thử lại». Khi chưa ghi dòng nào,
  bấm «Áp» lại mở lần nạp thứ hai; khi đã ghi một phần thì theo mã, máy chủ bắt đọc lại rồi mới cho ghi phần còn lại. Cái giá: muốn nạp tệp khác ngay lúc ấy
  phải tải lại trang; các dòng đã ghi (ví dụ 200 trong 450) ở lại Bảng hàng và không hoàn tác được từ màn này, đúng như hôm nay. Lối khác: cho đi nhưng nhớ lần nạp dở, việc lớn hơn vì phải xử cả khi người dùng đổi
  lựa chọn sau lượt đầu.
- **Hỏi-2. Rời hẳn trang lúc đang ghi có nằm trong hàng này không?** Khuyến nghị: không, chỉ thêm câu nhắc; để hàng «Hoàn tác ở Lần nạp gần đây» chữa. Cái giá: đóng trang giữa chừng vẫn để lại lần nạp dở mà không ai
  được báo.
- **Hỏi-3. Bốn chữ mới ở bảng trên** (một chữ trên nút, ba câu). Khuyến nghị: dùng như đề nghị.
- **Hỏi-4. Ở «Xong», có cho bấm về bước hai, ba, bốn không?** Khuyến nghị: không, chỉ còn bước một. Hôm nay bấm về là mất nút «Hoàn tác» và «Áp 450 dòng» hiện lại như chưa ghi. Cái giá: ghi xong thì không xem
  lại được bản xem trước.

## Notes

- Hạng T2: chỉ chạm `src/modules/imports/ui/**`, không khớp dòng nào của `risk_tiers.t3_paths`.
- **Tệp chung và thứ tự** (giám sát chốt, tin 240, 247, 255): `ui/import-wizard.tsx` chung với hàng giá `cot-gia-hieu-phay-nghin`; `ui/copy.ts` chung với NQ-C, vốn chỉ đổi sáu câu ở đó và ở `value-questions.tsx`.
  Viết mã trên đỉnh hàng giá ngay khi phạm vi được duyệt, không chờ NQ-C. AC-8 dùng hai khoá bấm đúp chung `second-press.ts` và `own-press.ts` ở `src/components/candidate/` mà ZL-4 mang vào, không viết bản riêng (hiện hai tệp còn ở Hộp thư, module này không được với tới), nên
  hàng này vào main sau hàng giá và sau ZL-4.
- Luật dùng lại, không hỏi: nút gửi chỉ khoá lúc đang lưu (`submit-not-disabled`, chủ kho 03/12). Khoá ở đây cũng chỉ trong lúc ấy, cộng ca ghi dở của Hỏi-1.
- Không chạm luật sản phẩm nào: không đổi dữ liệu nào ra ngoài sàn, không gửi gì cho ai.
- Known limits — chọn ở Cổng Bằng chứng 2027-01-01:
  - Ngoài-1: tài liệu hành vi của thiết kế chưa ghi luật chờ 0,6 giây cho màn này, và dấu «gửi dữ liệu ra ngoài» đang dùng cho một nút chỉ ghi trong sàn.
  - Ngoài-3: gặp lỗi bất ngờ thì màn có báo, nhưng không để lại dấu vết cho người hỗ trợ tìm nguyên nhân.
  - Ngoài-4: phép so khuôn màn báo đạt nhưng không xem được tệp chính của màn này.
  - Ngoài-5: ô chọn Đầu chủ mới được thử khoá ở lượt ghi đầu, chưa thử ở các lượt sau.
  - Ngoài-6: phép «việc cũ y như trước» không gọi vài bài cũ; các bài ấy đã chạy ở lượt khác và đều đạt.
  - Ngoài-7: danh sách nút được phép khoá có thêm một dòng cho màn này mà bài canh các bài cũ không nhắc.
  - Ngoài-8: lúc hoàn tác, trình đọc màn có thể đọc cả chữ trên nút lẫn câu giải thích.
