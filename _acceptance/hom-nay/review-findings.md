## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **so-do-vong.json still records round 3 as PASS after the REJECT rerun, and the round-metrics check does not catch it**
  Người dùng thấy gì: Đầu chủ dùng màn Hôm nay không thấy gì khác. Chỉ có bảng tổng kết các vòng chấm còn ghi vòng 3 là đạt trong khi thực tế đã bị trả lại, nên người đọc thẻ hay số liệu tổng hợp có thể tưởng hàng này đã qua sớm hơn thật.
  Căn cứ: Nhẹ với người dùng cuối vì không đổi gì trên sản phẩm và không mất dữ liệu, chỉ làm số liệu quy trình nội bộ lệch; có thể tính lại bất cứ lúc nào nên ghi lại như một hạn chế đã biết.
  file: `_acceptance/hom-nay/so-do-vong.json`
  severity: medium
  Đề xuất: known-limits

- **The call result panel at the foot of the record ignores the company's own labels (row 7e) (r2)**
  Người dùng thấy gì: Nếu sàn đã đổi tên một số chữ (ví dụ tên trạng thái), ngăn ghi kết quả mở từ đáy hồ sơ căn vẫn hiện chữ mặc định, còn khi mở từ màn Hôm nay thì hiện chữ của sàn. Hai chỗ nói hai kiểu cho cùng một ngăn.
  Căn cứ: Chỉ lệch chữ hiển thị, không mất hay sai dữ liệu, người dùng vẫn ghi kết quả bình thường; sửa không đắt nhưng không chặn ai làm việc.
  file: `src/modules/listings/ui/record-parts/call-footer.tsx`
  severity: medium
  Đề xuất: known-limits

- **The new Today rule (price held ≥ 10 days or never confirmed) is in code but not in ontology/ (r2)**
  Người dùng thấy gì: Luật chọn căn vào danh sách «Gọi chỉnh giá» chưa được ghi vào mô hình nghiệp vụ của kho. Người dùng không thấy khác biệt, nhưng người đọc tài liệu sẽ không tìm thấy luật này ở đó.
  Căn cứ: Không ảnh hưởng người dùng cuối và không mất dữ liệu; hợp đồng đã nói rõ không đổi mô hình nghiệp vụ ở hàng này, nên chỉ cần ghi lại để chủ kho quyết ở lượt sau.
  file: `src/modules/listings/today-queue.ts`
  severity: medium
  Đề xuất: known-limits

- **The «is a list agent» check is written again next to its one rule (hasToday/TODAY_ROLE) (r2)**
  Người dùng thấy gì: Cùng một điều kiện «có phải Đầu chủ không» được viết ở vài chỗ. Hôm nay người dùng không thấy gì sai, chỉ có nguy cơ về sau nếu đổi luật mà sửa sót một chỗ.
  Căn cứ: Hậu quả hiện tại bằng không với người dùng; sửa sau cũng rẻ và không mất gì nếu để nguyên.
  file: `src/modules/listings/server.ts`
  severity: low
  Đề xuất: wont-fix

- **On the sample company, «Ghi cuộc gọi» always saves through the real /api/v1 door and fails, unlike the grid's sample door (r2)**
  Người dùng thấy gì: Trên bản chạy thử không có cơ sở dữ liệu, bấm lưu kết quả cuộc gọi luôn báo «Chưa lưu», nên không thử được việc căn rời danh sách. Sàn thật không bị ảnh hưởng.
  Căn cứ: Chỉ gặp ở bản mẫu dùng để phát triển, không phải ở sàn thật; không mất dữ liệu và người dùng thật không gặp.
  file: `src/modules/listings/ui/record-parts/call-result.tsx`
  severity: low
  Đề xuất: known-limits

- **Measures the instructions, not the output (shape 1): the reveal-mark assertions read jsdom textContent, which shows the mark even where CSS hides it (r2)**
  Người dùng thấy gì: Bài kiểm chưa chứng minh được dấu «Đã mở số hôm nay» hiện ra ở khổ màn hình trung bình (khoảng 768 đến 1024). Nếu dấu bị ẩn ở khổ đó, Đầu chủ sẽ không thấy căn nào đã gọi rồi.
  Căn cứ: Là lỗ hổng trong kiểm thử chứ chưa thấy lỗi thật trên màn hình; nếu có lỗi thì người dùng chỉ mất dấu nhắc, không mất dữ liệu, và thứ tự danh sách vẫn đúng.
  file: `tests/hom-nay-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Measures the instructions, not the output (shape 1): E12c promises the drawn text but the case calls the copy function (r2)**
  Người dùng thấy gì: Một dạng của dòng «Hàng tươi» chưa được kiểm trên chữ thật hiện ra màn hình, chỉ kiểm chữ do hàm sinh ra. Nếu vẽ sai thì Đầu chủ thấy dòng kết quả lệch chữ.
  Căn cứ: Rủi ro thấp: chữ lệch nếu có chỉ là hiển thị, không mất dữ liệu, và ba dạng còn lại đã được kiểm trên màn hình.
  file: `tests/hom-nay-dong-ket-qua.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Checks that a string is present when the promise is a relation (shape 3): the frame count is checked by toContainText over the whole list (r2)**
  Người dùng thấy gì: Bài kiểm chưa khẳng định chặt số đếm ở đầu khung bằng đúng số dòng. Nếu hai số lệch nhau, người dùng sẽ thấy số căn sai ở đầu danh sách mà bài kiểm không bắt được.
  Căn cứ: Hậu quả nhẹ và tự thấy được ngay; bài kiểm có chiều sâu hơn ở nhóm kiểm có cơ sở dữ liệu đã so đúng hai số.
  file: `tests/e2e/hom-nay.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Claims a whole matrix but has only point cases (shape 5): 'ket-qua-25-o' has no assertion of the 25 constant (r2 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm 25 ô kết quả lưu không tự đếm đủ 25. Nếu sau này ai bỏ sót một bước thì bài vẫn xanh và một kết cục lưu có thể không được kiểm.
  Căn cứ: Chỉ là rủi ro kiểm thử về sau, hiện không có kết cục nào bị thiếu; không ảnh hưởng người dùng và chi phí sửa không đáng kể nhưng cũng không cấp bách.
  file: `tests/e2e-db/hom-nay.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Negative assertion with no action behind it (shape 4): «nothing is asked» while offline passes trivially (r2)**
  Người dùng thấy gì: Một bài kiểm về việc mất mạng thì không mở số chưa thực sự bấm thử, nên luôn xanh. Việc này đã được kiểm ở bài khác, nên người dùng không bị ảnh hưởng.
  Căn cứ: Có bài khác kiểm đúng việc này nên rủi ro thật rất thấp; không mất dữ liệu và sửa không mang lại thêm bảo vệ đáng kể.
  file: `tests/hom-nay-goi.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **The new Today rule (price held 10 days or never confirmed) is in code but not in ontology/ (r2)**
  Người dùng thấy gì: Luat 'gia giu tu 10 ngay' chay dung cho nguoi dung nhung chua duoc ghi vao tai lieu mo hinh nghiep vu. Nguoi dung khong thay gi, nhung nguoi bao tri sau nay co the khong biet luat nay ton tai.
  Căn cứ: Khong anh huong gi toi nguoi dung luc nay, khong mat du lieu, va co the bo sung tai lieu sau voi chi phi thap trong mot viec rieng.
  file: `src/modules/listings/today-queue.ts`
  severity: medium
  Đề xuất: new-contract

- **The «who has Today» role rule is written again with a hard-coded "ListAgent" instead of the shared TODAY_ROLE/hasToday (r2)**
  Người dùng thấy gì: Quy tac 'ai co man Hom nay' duoc viet o nhieu cho. Hien nguoi dung thay dung, nhung neu sau nay doi vai thi de sot mot cho va hai man hien khac nhau.
  Căn cứ: Hien tai moi cho cho ket qua giong nhau nen nguoi dung khong bi anh huong, chi la rui ro khi sua sau, va gop lai sau khong ton nhieu.
  file: `src/modules/listings/server.ts`
  severity: low
  Đề xuất: known-limits

- **The action word «Ghi cuộc gọi» and the list name «Gọi chỉnh giá» are hard-coded, the button word twice, instead of coming from labels.yaml (r2)**
  Người dùng thấy gì: Chu nut 'Ghi cuoc goi' va ten danh sach 'Goi chinh gia' nam cung trong ma, nen mot san khong the tu doi ten hai chu nay. Nguoi dung van thay chu dung.
  Căn cứ: Nguoi dung van thay dung chu va khong mat gi, chi thieu kha nang tuy bien theo san, sua sau tuong doi re.
  file: `src/modules/workspace/ui/today-copy.ts`
  severity: low
  Đề xuất: known-limits

- **Call result panel saves through the real HTTP door on the sample company, so every save there fails (r2)**
  Người dùng thấy gì: Tren ban dung thu voi du lieu mau, bam Luu ket qua cuoc goi se bao loi va khong luu. Ban chay that voi co so du lieu khong bi anh huong.
  Căn cứ: Chi anh huong ban dung thu cho nha phat trien, khong cham nguoi dung that va khong mat du lieu that, de tranh bang cach dung du lieu that.
  file: `src/modules/listings/ui/record-parts/call-result.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 6 (đường dẫn không neo vào cây đang kiểm): bản vá script chấm vòng 2 bỏ chốt cd của lệnh dài và ghi cứng đường dẫn của checkout chính (r2)**
  Người dùng thấy gì: Mot so lenh do dai o vong cham lai thu hai co the da chay tren ban ma khac voi ban dang duoc kiem, nen ket qua cua chung chua chac phan anh dung san pham. Nguoi dung cuoi khong thay anh huong truc tiep.
  Căn cứ: Khong anh huong nguoi dung va khong mat du lieu, chi lam giam do tin cay cua bang chung nghiem thu, co the chay lai vong cham de khang dinh.
  file: `_acceptance/hom-nay/evidence/r2b-grader-script.diff`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «có mặt» thay cho quan hệ): ca 'da-mo-so-5-o' chỉ kiểm dấu khác null, trong khi E11 hứa dấu mang giờ của lần mở muộn nhất (r2)**
  Người dùng thấy gì: Bai kiem chi xac nhan co dau 'Da mo so hom nay' chu khong kiem gio hien thi la lan mo muon nhat. Neu co loi, gio tren dau co the sai ma khong ai phat hien.
  Căn cứ: Chua co bang chung gio hien sai, rui ro nho va nguoi dung tu thay duoc, bo sung bai kiem sau re.
  file: `tests/db/hom-nay.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): 'goi-3-o: mất mạng' khẳng định «nothing is asked» mà không bấm nút nào (r2)**
  Người dùng thấy gì: Bai kiem chua chung minh rang khi mat mang thi khong co yeu cau mo so nao duoc gui di, du nut da bi tat. Neu co loi, nguoi dung co the bi mo so ngoai y muon khi mat mang.
  Căn cứ: Nut da bi tat nen kha nang xay ra thap, anh huong nho va tu khac phuc duoc, bo sung bai kiem sau re.
  file: `tests/hom-nay-goi.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): 'khong-dau-chu-3-o' đếm `reads === 0` mà không có đối chứng dương cho bộ đếm (r2)**
  Người dùng thấy gì: Bai kiem chua chung minh duoc rang nguoi khong phai Dau chu khong bi doc danh sach tu co so du lieu. Neu co loi, he thong co the doc du lieu thua nhung nguoi dung van khong thay danh sach.
  Căn cứ: Man hinh van chan nguoi sai vai nen khong lo du lieu cho nguoi dung, chi la doc thua, bo sung bai kiem sau re.
  file: `tests/db/hom-nay.db.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
