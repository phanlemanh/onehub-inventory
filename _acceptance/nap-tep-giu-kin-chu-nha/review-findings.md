# Review findings: nap-tep-giu-kin-chu-nha (round 1)

## Trong hợp đồng

- **Tiêu đề chủ nhà viết dính với chữ mở đầu bằng nguyên âm («SĐTanh/chị», «Tên chủông», «Chủ nhàở») hay với chữ không phải âm tiết Việt («EmailSĐT») vẫn thành trường riêng của sàn** — `src/modules/imports/targets.ts:240` · high · AC: AC-1
  Trong `hasBoundedPhrase`, phần chữ dính bên phải của cụm phải qua `after(i) = right[i] && !VOWEL.test(word[i])`. Luật «không mở đầu bằng nguyên âm» đặt ra để thả «Số chưa bán», nhưng lại áp cho cả mười cụm, kể cả «sđt», «số đt», «liên hệ», «chủ nhà». Phần dính bên trái (dòng 267) phải tách được thành âm tiết Việt; chỉ «liên hệ», «liên lạc» được miễn, nên «Email» đứng trước «SĐT» cũng làm trượt.  Đã chạy `matchColumns` thật (bundle từ HEAD, không có lựa chọn nào, ô là số 0900 000 00x và [Tên]). Các tiêu đề viết đúng «SĐT anh/chị», «SĐT ông bà», «Tên chủ ông», «Chủ nhà ở», «Liên hệ anh», «SĐT Email», «Email SĐT», «Facebook SĐT», «SĐT uỷ quyền» đều ra owner-column / skip. Bỏ đúng một khoảng trắng thì: - «SĐTanh/chị», «SĐTông bà», «Tên chủông», «Chủ nhàở», «Liên hệanh», «SĐTEmail», «EmailSĐT», «FacebookSĐT», «SĐTuỷ quyền» ra why=new-field, mark=fixed, target={newField, kind text}. Không có câu hỏi nào, nên khi Áp thì tên và số chủ nhà được ghi vào custom_fields và cả sàn đọc được. - «Số ĐTem» ra ask / header-hint, và `isPersonHeader` trả false nên cột không còn thuộc nhóm không gửi giá trị cho Claude.  Đây đúng là lỗi hàng này phải vá. AC-1 nói bỏ bất kỳ khoảng trắng nào của một tiêu đề phép cũ đang giữ thì cột vẫn bị bỏ, và ngoại lệ duy nhất là tháng dính sau «nhà». Các cách viết trên không nằm trong ngoại lệ ấy; mục Notes và gioi-han.md chỉ nêu chữ tắt và lỗi gõ («TênCN», «SĐTNR»). E1 vẫn xanh vì 54 tiêu đề của nó không có cái nào mà cụm đứng cạnh một chữ mở đầu bằng nguyên âm hay một chữ như «Email».  Hướng sửa: chỉ giữ luật nguyên âm cho các cụm kết thúc bằng «chu» («số chủ», «tên chủ», «đt chủ»), nới hai đầu cho các cụm ít lẫn như «sđt», và thêm các tiêu đề trên vào tập E1.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật mới «cột nào là cột chủ nhà» chỉ nằm trong mã, không có trong ontology**
  Người dùng thấy gì: Người nạp tệp không thấy khác gì. Người quản lý sản phẩm không tra được trong sổ nghiệp vụ luật cột nào của chủ nhà bị bỏ, nên lần sửa sau dễ hiểu sai luật giữ dữ liệu cá nhân này.
  Căn cứ: Không làm mất hay lộ dữ liệu ngay lúc này, việc thiếu đã có từ trước hàng này và bổ sung sau thì rẻ.
  file: `src/modules/imports/targets.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, đo thiếu lớp): E4 và E9 khai «mọi cách bỏ khoảng trắng» nhưng bài chỉ bỏ 7 khoảng trắng đầu**
  Người dùng thấy gì: Hiện người dùng không gặp gì khác. Với tên cột rất dài, một phần cách viết dính chưa được kiểm tự động, nên lần sửa sau có thể bỏ oan cột thường mà không ai hay.
  Căn cứ: Lần kiểm đầy đủ làm ngoài kho chưa thấy ca sai, không có dữ liệu nào bị lộ, và bổ sung phép kiểm sau thì rẻ.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay theo khuôn bên đọc): E7 tự INSERT trường và mẫu nhập «bản trước để lại», không đi qua bên ghi**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi. Nếu sau này cách lưu mẫu nhập đổi, việc nạp lại tệp cũ có thể hỏng mà phép kiểm vẫn báo đạt.
  Căn cứ: Đây là độ tin của phép kiểm chứ chưa phải lỗi thấy được, chưa sàn nào nạp tệp thật, và sửa sau thì rẻ.
  file: `tests/db/nap-tep-giu-kin-chu-nha.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E9 khai «các cách viết của AC-1 không nằm trong lời hỏi» nhưng chỉ hỏi 42 cách**
  Người dùng thấy gì: Chưa thấy cột chủ nhà nào bị đem hỏi. Phần lớn các cách viết dính chưa được kiểm ở lối hỏi Claude, nên nếu sau này lối ấy hỏng thì có thể không ai phát hiện.
  Căn cứ: Chưa có ca lộ nào được nêu, và mở rộng phép kiểm sau thì rẻ vì tập cách viết đã có sẵn.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert một nhãn có mặt thay cho quan hệ giữa ba giá trị): E1 chỉ xét `why`, không phân biệt cột bị bỏ với cột bị chặn**
  Người dùng thấy gì: Hiện chưa thấy người dùng gặp gì. Nếu sau này cột chủ nhà viết dính đổi sang chặn việc nạp thay vì tự bỏ, phép kiểm có thể không bắt được và người nạp sẽ bị kẹt.
  Căn cứ: Hậu quả xấu nhất là kẹt lúc nạp chứ không lộ dữ liệu, chưa xảy ra, và siết phép kiểm sau thì rẻ.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính không có đối chứng dương): phép tìm số điện thoại trong E6 và E7 chưa từng được chứng minh là tìm ra một số**
  Người dùng thấy gì: Chưa thấy số điện thoại nào bị lộ. Kết quả «không có số chủ nhà nào trong sàn» hiện chưa được chứng minh chắc bằng một lần thử cho thấy phép tìm thật sự bắt được số.
  Căn cứ: Phép tìm ấy đã được chứng minh với tên và ngân hàng, phần thiếu hẹp và bổ sung sau thì rẻ, nhưng người ký nên biết vì đây là số điện thoại cá nhân.
  file: `tests/db/nap-tep-giu-kin-chu-nha.db.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
