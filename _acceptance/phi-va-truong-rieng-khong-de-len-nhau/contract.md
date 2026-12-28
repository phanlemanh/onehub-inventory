---
schema_version: 1
feature: Hai người cùng sửa Thuế phí hoặc một Trường riêng thì người lưu sau không lặng lẽ làm mất phần người trước vừa thêm
slug: phi-va-truong-rieng-khong-de-len-nhau
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui, api]
screens: [company-layer]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-25
---

# Acceptance Contract: phi-va-truong-rieng-khong-de-len-nhau

## Context

Đã dựng lại trên Postgres thật ngày 2026-12-25, ở nhánh chính `2493d1062`. Ba chỗ mất phần người trước vừa thêm, cả hai lần
lưu đều báo thành công:

- Thuế phí: người thứ nhất thêm «Phí hồ sơ», người thứ hai mở màn từ trước rồi sửa phí môi giới và lưu; «Phí hồ sơ» biến khỏi
  mức đang áp. Bản cũ còn trong lịch sử mức.
- Trường riêng, đổi tên ngay trên bảng: lựa chọn người khác vừa thêm bị mất.
- Trường riêng, hộp «Sửa»: như trên.

Cách làm: người lưu gửi kèm thứ mình đã thấy, máy chủ so với bản đang có trong cùng giao dịch, khác thì từ chối và không ghi
gì. Ô đổi tên và hộp «Sửa» chỉ gửi phần đã đổi. Không migration, không hàm cơ sở dữ liệu mới. Máy không tự gộp hai bản.

Luật chạm:
- SP-1: không đổi. Mọi câu đọc và ghi vẫn qua một cửa theo sàn của phiên.

**Ba bài kiểm đã có phải đổi**, xin chủ kho đồng ý ở cổng này:

1. Bài E11 của hồ sơ đã ký `chuan-hoa-he-design-2`, tệp `layer-cell-edit.test.tsx`.
   - Câu cũ: «fields/<code> {name} giữ options cho kiểu chọn một»; chiều đỏ: «gửi thiếu options của trường chọn một cho
     'single select field lost its options'».
   - Câu mới: «fields/<code> {name}, không kèm options»; chiều đỏ: «gửi kèm options khi đổi tên cho 'rename sent a stale
     options list'».
   - Vì sao cả cặp chặt hơn: bài cũ chỉ nhìn gói gửi đi, nên vẫn xanh khi lựa chọn của người khác bị xoá. Điều bài cũ muốn giữ,
     là danh sách không mất khi đổi tên, chuyển sang một bài riêng ở cơ sở dữ liệu (AC-3, E3). Câu mới đứng một mình thì không
     chặt hơn, chỉ đo điều khác. Từ đó E11 của hồ sơ đã ký thôi giữ điều «danh sách không mất»; hồ sơ này giữ nó.
2. Một ca của hộp «Sửa» trong `layer-screen.test.tsx`. Tệp này chạy trong bộ bài của hồ sơ đã ký `lop-rieng-cua-san`, nhưng câu của
   ca không nằm trong hồ sơ nào.
   - Câu cũ: «editing a field sends name and options, never the kind, and shows a clash under the name»; chỉ đổi tên mà gói
     gửi có cả danh sách «Hồ».
   - Câu mới: «editing a field sends only what changed, never the kind, and shows a clash under the name»; chỉ đổi tên thì gói gửi chỉ có tên, đổi danh sách
     thì có danh sách mới và danh sách đã thấy.
   - Vì sao chặt hơn: bài mới đo cả hai trường hợp, và cấm gửi phần người dùng không đổi. Phép đòi báo trùng tên dưới ô tên giữ nguyên.
3. Ca «luu-song-song» trong `lich-su-muc-thue-phi.db.test.ts`, và câu của nó ở AC-2 của hồ sơ đã ký `lich-su-muc-thue-phi`.
   - Câu cũ: «hai lần Lưu chạy cùng lúc cho lúc bắt đầu tăng theo thứ tự ghi và mức mới nhất bằng trọn mức đang áp»; bài đòi cả
     hai lần đều lưu được, dù cùng dựa trên một mức.
   - Câu mới: «lần Lưu mở trước mà ghi sau vẫn cho lúc bắt đầu tăng theo thứ tự ghi và mức mới nhất bằng trọn mức đang áp; hai
     lần Lưu cùng dựa trên một mức thì chỉ một lần được nhận». Trong bài, lần ghi sau mở giao dịch trước, rồi đọc dấu bản SAU khi
     lần kia lưu xong, vẫn trong giao dịch ấy; đọc ở giao dịch mới thì bài thôi đo thứ tự giờ. Vế «chỉ một lần được nhận» có
     phép đòi riêng.
   - Vì sao chặt hơn: giữ đủ hai điều cũ, thêm điều thứ ba. Điều bị bỏ là lần lưu thứ hai được ghi đè, chính là lỗi của hàng này.

Source input: `ghi-de-pham-vi-nhap.md` và `quet-ghi-de.md` trong ghi chép của giám sát.

## Criteria

- AC-1: Given hai Quản trị sàn cùng mở Thuế phí, When người thứ nhất lưu một khoản mới rồi người thứ hai sửa khoản khác và bấm
  «Lưu», Then lần lưu sau bị từ chối, khoản mới còn trong mức đang áp, và lịch sử mức không thêm bản nào. Sàn chưa từng lưu
  mức nào cũng vậy. Khoản người thứ hai đang giữ mà người thứ nhất vừa bỏ cũng nhận câu ấy, không phải câu báo khoản sai. Mức và
  dấu bản mà màn nhận được luôn thuộc cùng một lần lưu. (cross-layer)
- AC-2: Given một yêu cầu lưu Thuế phí không nói đã thấy bản mức nào, When máy chủ nhận, Then từ chối và không dòng nào đổi.
  (cross-layer)
- AC-3: Given một Trường riêng kiểu chọn một, người khác vừa thêm một lựa chọn, When đổi tên trường ấy từ màn mở trước đó, trên
  bảng hoặc trong hộp «Sửa», Then tên mới được lưu và đủ mọi lựa chọn còn nguyên. (cross-layer)
- AC-4: Given danh sách lựa chọn đã khác danh sách mà hộp «Sửa» đã thấy, When lưu một danh sách mới từ hộp ấy, Then bị từ
  chối, tên và danh sách không đổi. Yêu cầu đổi danh sách mà không nói đã thấy danh sách nào cũng bị từ chối. (cross-layer)
- AC-5: Given hai yêu cầu cùng dựa trên một bản và muốn lưu hai điều khác nhau, When tới cùng lúc, Then ở Thuế phí và ở danh sách lựa chọn đều đúng một yêu
  cầu được nhận; một lần đổi tên và một lần đổi danh sách tới cùng lúc thì cả hai phần đều còn. (cross-layer)
- AC-6: Given một lần lưu bị từ chối vì người khác đã sửa, When nhìn màn, Then có câu báo người khác vừa sửa, phần đang gõ còn
  nguyên, và có hai nút như màn khách: «Dùng bản mới» bỏ phần đang gõ và hiện bản mới; «Giữ bản của tôi» giữ phần đang gõ, và
  câu báo nói rõ lần lưu tới sẽ thay phần người kia vừa sửa. Chưa bấm nút nào mà lưu lại thì vẫn bị từ chối. Bấm giữ rồi mà có
  người sửa thêm lần nữa thì lại bị từ chối. Khoản người kia vừa bỏ mà mình còn giữ, kể cả «Phí môi giới», thì bấm giữ rồi lưu
  vẫn được: khoản ấy vào lại như một khoản thêm mới. Riêng «Phí môi giới» vào lại đúng là nó, giữ mã và chỗ đứng, để máy tính
  lúc gọi đọc đúng mức đang áp.
- AC-7: Given không ai sửa chen vào, When lưu Thuế phí hoặc Trường riêng, Then mọi thứ như hôm nay: câu báo lỗi, quyền theo
  vai, lịch sử mức và nhật ký quản trị. Bản đang có đã đúng bằng thứ muốn lưu thì trả thành công và không ghi thêm, dù dấu đã thấy
  đã cũ; người bấm lại vì mạng mất câu trả lời không bị báo «người khác vừa sửa» về chính lần lưu của mình.
- AC-8: Given mọi cửa sửa của phần Tuỳ chỉnh sàn, mỗi cửa là một lối gọi ghép với một phần của màn, When quét, Then mỗi cửa ghi nó
  so với bản nào, hoặc ghi rõ vì sao không cần; cửa mới không ghi thì bài đỏ.

## Coverage

Kê tay: thứ được sửa × người lưu đã thấy gì × lúc nào lưu.

- Thứ được sửa: cả mức Thuế phí → AC-1; tên trường → AC-3; danh sách lựa chọn → AC-4; nhãn, cách viết khác, tên mẫu nhập là
  một ô chữ nên không mất phần nào khác → AC-8, OOS-1.
- Người lưu đã thấy: bản mới nhất → AC-7; bản cũ → AC-1, AC-3, AC-4; chưa có bản nào → AC-1; không nói → AC-2, AC-4.
- Lúc lưu: sau khi người kia lưu xong → AC-1, AC-3, AC-4; cùng lúc → AC-5; lưu lại sau khi bị từ chối → AC-6; bấm lại
  vì mất câu trả lời → AC-7.
- Người kia đã làm gì: thêm khoản → AC-1; sửa khoản → AC-1; bỏ khoản mình còn giữ → AC-1, AC-6.
- Chỗ bấm: phần Thuế phí, ô trên bảng, hộp «Sửa», gọi thẳng cửa máy chủ → AC-1 đến AC-4, AC-6.

## Vai × Màn

| Màn           | Đầu chủ                                  | Đầu khách         | Trưởng nhóm                              | Quản trị sàn                       |
| ------------- | ---------------------------------------- | ----------------- | ---------------------------------------- | ---------------------------------- |
| company-layer | được — sửa Trường riêng; chỉ đọc Thuế phí | được — chỉ đọc    | được — sửa Trường riêng; chỉ đọc Thuế phí | được — sửa Thuế phí và Trường riêng |

## Out of scope

- OOS-1 — Hai người đổi cùng một ô (nhãn, tên trường, tên mẫu, cách viết khác) hoặc cùng chọn dự án cho một căn chờ khớp: người sau
  thắng, không ai được báo. Không mất phần nào khác.
- OOS-2 — Câu báo của Trường riêng chỉ nói «người khác», vì hệ thống chưa ghi ai sửa trường. Thuế phí thì nói được tên và lúc
  lưu.
- OOS-3 — Tự gộp hai bản Thuế phí. Người lưu sau phải nhìn bản mới rồi sửa lại.
- OOS-4 — Thẻ mở từ trước lúc phát hành: lưu Thuế phí, hoặc lưu trường chọn một, thì bị từ chối và thấy câu lỗi chung, vì câu
  mới chưa có trong mã cũ. Câu ấy bảo thử lại sau ít phút, nhưng phải tải lại trang mới lưu được. Không gì bị ghi.
- OOS-5 — Khôi phục những khoản hay lựa chọn đã bị đè trước hàng này. Thuế phí xem lại được ở lịch sử mức; lựa chọn của Trường
  riêng thì không còn dấu.
- OOS-6 — Đổi sang sàn khác ở thẻ kia rồi lưu ở thẻ này: thuộc hàng đổi sàn.
- OOS-7 — Bị từ chối lần thứ hai mà chưa chọn nút nào thì câu báo giữ nguyên chữ, nên máy đọc màn hình có thể không đọc lại.
- OOS-8 — iPhone khi bàn phím còn mở: chưa đo được câu báo ở đầu hộp «Sửa» có nằm trong phần đang thấy hay không.

## Notes

- `lop-rieng-cua-san` AC-9 đã hứa màn đủ các trạng thái của `design/states.md`, trong đó có «Xung đột khi lưu: báo người khác đã
  sửa, cho chọn lối». Hồ sơ của Trường riêng và của Thuế phí đều ghi trạng thái ấy là đạt, nhưng dẫn bài của Bảng hàng; hai màn
  này chưa có nó. Hàng này làm và đo.
- Đã chạy trên Postgres ngày 2026-12-25 (`giu-khoan-bi-bo-ket-qua.txt`): gửi lại khoản vừa bị bỏ kèm mã cũ thì máy chủ trả 400
  «khoản không còn», với khoản thêm và với «Phí môi giới»; gửi không kèm mã, có tên, thì được. Khi giữ, màn phải bỏ mã và gửi
  tên, kể cả với «Phí môi giới»; hôm nay màn đã gửi tên của mọi khoản riêng, nên chỉ phải bỏ mã. Từ sau vòng một, «Phí môi giới» không theo câu này nữa: xem ghi
  chú về mã của nó ở dưới.
- Chú thích trong mã nói máy chủ đọc danh sách vắng là danh sách rỗng. Đã chạy thử: máy chủ giữ danh sách cũ. Chú thích ấy sửa
  cùng hàng.
- Bản phác thay cho bản bấm thử, giám sát chọn ngày 2026-12-25: `phac-nguoi-khac-vua-sua/phi-*.png` và `truong-*.png`, ở 360 và
  1440, sáng và tối. Hai nút lấy đúng chữ màn khách đang dùng (`lien-he-tren-luoi`, đã ký).
- Hồ sơ đã ký có thể phải ghim lại, sáu hồ sơ (hồ sơ thứ sáu, `lop-rieng-cua-san`, thêm ngày 2026-12-26: tệp bài đổi, chưa có số): `on-dinh-bai-chap-chon` (đo cả thư mục mã sản phẩm; ba lần gần nhất 36, 46 và 48 phút
  máy), `lich-su-muc-thue-phi` (tệp bài đổi; 45 và 88 phút), `bang-hang-du-cot` (tệp bài đổi; lần gần nhất 67 phút), `du-lieu-thu` và
  `thuc-don-cot-dong-han` (tệp bài đổi; chưa có số). Ghim chung một lượt thì không cộng dồn hết.
  Hàng đứng thẳng trên `main`, đi trước NQ-B; không cần NQ-B hay NQ-C. NQ-C vào sau thì bài `tests/e2e-db/don-mot-kieu.spec.ts` của nó phải gửi thêm `seenVersion` khi lưu thuế phí.
- Gõ thêm lúc đang lưu thì phần gõ thêm mất, ở Thuế phí và ở hộp «Sửa» trường riêng; `main` cũng vậy. Hàng này không chữa: việc
  ấy thuộc NQ-B, vào sau và viết trên bản của hàng này.
- Ba tệp bài của các hồ sơ ấy, `bang-hang-du-cot-ten-cot.db.test.ts`, `du-lieu-thu-buoc.db.test.ts` và `lop-rieng.spec.ts`, chỉ thêm phần «đã thấy» vào chỗ gửi; điều
  mong đợi giữ nguyên. Dãy A tìm ra khi đọc trước nháp.
- Mất câu trả lời của một lần lưu, sửa tiếp rồi mới bấm «Lưu» lại: gói khác bản đã lưu nên bị từ chối, và câu báo nêu tên chính
  người ấy. Không mất gì, «Giữ bản của tôi» thì lưu được. AC-7 chỉ hứa cho lần bấm lại y nguyên. Soát tìm ra ngày 2026-12-26.
- Từ sau vòng một (2026-12-26), «Phí môi giới» giữ mã của nó khi vào lại, và cửa lưu nhận mã ấy; nó đứng lại chỗ cũ, không
  xuống cuối. Khoản sàn tự thêm vẫn vào lại dưới mã mới. Trước đó máy tính lúc gọi hiện 1% trong khi mức đang áp là 2%: nó
  nhận Phí môi giới bằng mã. Gỡ Phí môi giới rồi tự thêm một khoản cùng tên thì vẫn hiện 1%, `main` cũng vậy; việc riêng.
- Trình đơn «…» của một dòng tự đóng khi danh sách đọc lại xong. Đo ngày 2026-12-26 ở khổ 1440, làm chậm lượt đọc lại 1,5
  giây: `main` `26e7b28ff` sau một lần lưu cũng vậy. Hàng này thêm một đường tới đó: bị từ chối rồi đóng hộp «Sửa». Bấm lại thì
  mở được. Chữa ở khối bảng dùng chung là việc riêng.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-27:
  - Ngoài-1: lúc chấm, luật Phí môi giới vào lại dưới mã cũ chỉ có trong mã; bản ghép đã ghi vào tài liệu nghiệp vụ.
  - Ngoài-2: sổ màn của Tuỳ chỉnh sàn chưa khai trạng thái báo người khác vừa sửa.
  - Ngoài-3: câu báo người khác vừa sửa được làm riêng ở từng màn; đổi chữ hay cách bấm ở một nơi thì nơi khác có thể lệch.
  - Ngoài-5: người khác vừa đổi tên trường mà mình lưu danh sách lựa chọn thì câu «Đã lưu» còn nêu tên cũ; dữ liệu và bảng đúng.
  - Ngoài-6: bài đo bấm vội chỉ chắc chắn đo được một phần các kiểu bấm và cỡ màn.
  - Ngoài-7: phép giữ bài kiểm cũ không thấy điều mong đợi viết bằng lệnh ném lỗi, nên một điều cũ bị nới ở dạng ấy có thể lọt.
  - Ngoài-8: bài chỉ đòi câu báo có một giờ, không so với giờ lưu thật.
  - Ngoài-9: bài bấm lại ở cơ sở dữ liệu gửi gói viết tay; màn đổi cách gửi thì bài có thể vẫn đạt.
- Known limits — hai mục khác thẻ đã nêu trước chữ ký ngày 2026-12-27, không sửa ở hàng này:
  - AC-8: bài quét cửa sửa bỏ sót một cửa mới viết bằng `export * from`; ở `7fc786d80` không tệp nào trong 71 tệp cửa viết vậy.
  - AC-6: câu báo «người khác vừa sửa» vừa hiện mà giữ một trong hai nút quá 0,6 giây thì nút vẫn nhận, nên có thể mất phần
    đang gõ, hoặc lần lưu kế tiếp thay phần người kia. Bấm ngắn thì không sao. Sửa sau 31/12.
