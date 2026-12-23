# Review findings: nap-tep-co-khong-doc-dung-nghia (round 2)

## Trong hợp đồng

Không có phát hiện nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The yes/no word rule lives in two places: guessColumn still uses readYesNo, which folds accents, so it contradicts the rule this change added to the ontology**
  Người dùng thấy gì: Khi nạp cột mới toàn chữ như «đá», «cổ điển», máy có thể đề xuất nhầm đó là cột có/không. Sau đó máy không đọc được các ô ấy và hỏi lại người nạp.
  Căn cứ: Hậu quả nhẹ vì máy hỏi lại chứ không tự ghi giá trị sai, không lộ dữ liệu, và việc đoán nhầm loại cột đã có từ trước hàng này.
  file: `src/modules/imports/guess.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét LỚP nhưng chỉ có vài điểm): phép quét «every spelling of the bare letters» bỏ sót nhiều từ của chính lớp nó tuyên**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì khác. Nếu sau này ai sửa làm máy lẫn các chữ khác dấu (như «nó» với «no», «đá» với «đã»), bộ kiểm tự động có thể không báo.
  Căn cứ: Không có ô nào đang bị đọc sai theo finding này, không mất hay lộ dữ liệu, và bổ sung phép kiểm sau này vẫn rẻ.
  file: `tests/nhap-tep-co-khong-doc-dung-nghia.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 4 (assertion âm tính một mình): «still holds a second answer» xanh cả khi hàm trả null**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì khác. Một ca kiểm cho ô có hai câu trả lời như «Không – có» sẽ không tự báo nếu sau này máy đọc những ô đó sai đi.
  Căn cứ: Chỉ là độ chặt của một ca kiểm, các bài khác vẫn bắt được một phần, và cùng kiểu này đã được ghi là giới hạn đã biết ở vòng trước.
  file: `tests/nhap-tep-co-khong-doc-dung-nghia.test.ts`
  severity: low
  Đề xuất: known-limits

- **readYesNo giữ luật cũ, lệch với readYesNoPart; chú thích «same rule» nay sai (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một cột chỉ gồm các ô như «đã cọc», «đã thuê», «N/A» vẫn có thể được gợi ý là cột có/không, dù khi nạp thì các ô ấy để trống trường.
  Căn cứ: Hậu quả nhẹ vì chỉ là gợi ý kiểu cột người nạp đổi được, chữ của ô vẫn giữ ở ghi chú và không lộ dữ liệu.
  file: `src/modules/imports/guess.ts`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp, chỉ chạy một phần): E5 đếm 15 tệp bài đã ký nhưng không chạy lại hai tệp tests/db (r1)**
  Người dùng thấy gì: Phần kiểm lại các đáp án đã ký không chạy hai nhóm bài ghi vào tin thật, nên một sai lệch ở đó có thể không bị phát hiện trong đợt nghiệm thu này dù báo cáo đếm đủ.
  Căn cứ: Người dùng chưa gặp lỗi nào từ việc này và không có dữ liệu bị lộ, nhưng người ký nên biết con số đã đếm lớn hơn số đã thật sự chạy lại.
  file: `_acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình 3 (ghim chuỗi có mặt, lời hứa là quan hệ ô với lô): chiều đỏ của E3 không chứng minh lô cuối (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa có bằng chứng rằng phép kiểm sẽ báo động nếu riêng đợt nạp cuối đọc sai ô có/không.
  Căn cứ: Đây là điểm yếu của phép đo chứ chưa phải lỗi người dùng gặp, không lộ dữ liệu và bổ sung sau không tốn nhiều.
  file: `_acceptance/nap-tep-co-khong-doc-dung-nghia/rang/pha-thu.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp nhưng chỉ có điểm-case): ma trận E1 tự kiểm 3 trục, trục tên trường và chữ «bán» chỉ có vài ô lẻ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một vài tổ hợp tên trường và chữ «bán» chưa được kiểm, dù hiện chạy đúng; sau này nếu hỏng thì có thể không ai được báo.
  Căn cứ: Người dùng hiện không gặp sai gì, không có dữ liệu bị ảnh hưởng và thêm ca kiểm sau này rẻ.
  file: `tests/nhap-tep-co-khong-doc-dung-nghia.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 4 (assertion âm tính một mình): «never read whole» xanh cả khi hàm trả null hoặc trả sai giá trị (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một phép kiểm cho ô mang hai câu trả lời còn lỏng, nên vài sai lệch ở loại ô này có thể không bị phát hiện sau này.
  Căn cứ: Theo chính phát hiện, kết quả cuối người dùng thấy không đổi, không lộ dữ liệu và siết lại sau này rẻ.
  file: `tests/nhap-tep-co-khong-doc-dung-nghia.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình 4 (assertion âm tính một mình): «status changed without a person» chỉ loại trừ «Closed», không có đối chứng dương (r1)**
  Người dùng thấy gì: Phép kiểm chỉ bảo đảm tin không tự chuyển sang đã đóng; nếu nạp tệp tự đổi tin sang một trạng thái khác thì phép này không báo.
  Căn cứ: Chưa thấy người dùng gặp việc tin tự đổi trạng thái, không lộ dữ liệu và siết phép kiểm sau này rẻ.
  file: `tests/db/nhap-tep-co-khong-doc-dung-nghia.db.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
