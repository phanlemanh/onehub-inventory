# Review findings: cot-trai-mot-kieu (round 4)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E4: paths không gồm bảng ghim vai mà bài đo đọc**
  Người dùng thấy gì: Nếu ai đó sửa bảng chuẩn về việc vai nào thấy mục nào, kết quả kiểm cũ vẫn được coi là còn mới. Người dùng không thấy gì khác ngay, nhưng một lỗi về quyền xem có thể lọt qua mà không bị chạy lại bài kiểm.
  Căn cứ: Cùng một lớp với Ngoài-1, Ngoài-2, Ngoài-3, Ngoài-5, Ngoài-6, Ngoài-14, Ngoài-15, Ngoài-17, Ngoài-18: lưới kiểm của BH-3 có chỗ hở (paths khai thiếu, hoặc ca kiểm không thật sự kiểm điều nó nói); gom thành một hàng thắt lưới kiểm của BH-3 thay vì ghi rời từng mục (giám sát gom lớp sau lượt 4, G-1912-55).
  file: `_acceptance/cot-trai-mot-kieu/evals.yaml`
  severity: medium
  Đề xuất: new-contract

- **E5, E6: chay.sh dùng tệp không có trong paths**
  Người dùng thấy gì: Một vài tệp mà bài kiểm khổ màn hình và bài kiểm Bảng hàng dùng không được tính là mốc để chạy lại. Sửa chúng thì kết quả kiểm cũ vẫn được coi là còn mới, nên một hỏng hóc ở ngăn điện thoại hay Bảng hàng có thể không bị bắt.
  Căn cứ: Cùng một lớp với Ngoài-1, Ngoài-2, Ngoài-3, Ngoài-5, Ngoài-6, Ngoài-14, Ngoài-15, Ngoài-17, Ngoài-18: lưới kiểm của BH-3 có chỗ hở (paths khai thiếu, hoặc ca kiểm không thật sự kiểm điều nó nói); gom thành một hàng thắt lưới kiểm của BH-3 thay vì ghi rời từng mục (giám sát gom lớp sau lượt 4, G-1912-55).
  file: `_acceptance/cot-trai-mot-kieu/rang/chay.sh`
  severity: low
  Đề xuất: new-contract

- **E7(e) passes when the shadcn/no-restyle contracts are loosened: the check greps the diff for the rule's name, and an added contract sits too far from that name**
  Người dùng thấy gì: Phép kiểm bảo đảm luật cấm tự ý đổi kiểu thành phần giao diện có thể vẫn xanh khi luật bị nới ở một số chỗ. Người dùng không thấy ngay, nhưng sau này giao diện có thể lệch kiểu chung mà không bị báo.
  Căn cứ: Cùng một lớp với Ngoài-1, Ngoài-2, Ngoài-3, Ngoài-5, Ngoài-6, Ngoài-14, Ngoài-15, Ngoài-17, Ngoài-18: lưới kiểm của BH-3 có chỗ hở (paths khai thiếu, hoặc ca kiểm không thật sự kiểm điều nó nói); gom thành một hàng thắt lưới kiểm của BH-3 thay vì ghi rời từng mục (giám sát gom lớp sau lượt 4, G-1912-55).
  file: `_acceptance/cot-trai-mot-kieu/rang/chay.sh`
  severity: medium
  Đề xuất: new-contract

- **File header for check (b) does not list the new refusal message (r3)**
  Người dùng thấy gì: Người dùng cuối không thấy gì khác. Chỉ là phần giải thích đầu một bài kiểm nội bộ thiếu một thông báo lỗi mới, nên người sau đọc có thể hiểu thiếu.
  Căn cứ: Không ảnh hưởng người dùng, không mất hay lộ dữ liệu, chỉ là chú thích; sửa rẻ nhưng không đáng mở việc riêng.
  file: `tests/cot-trai-mot-kieu-luat.test.ts`
  severity: low
  Đề xuất: wont-fix

- **The «another row's stamp» case tests nothing the hand-written case does not (r3)**
  Người dùng thấy gì: Người dùng cuối không bị ảnh hưởng. Một ca kiểm nội bộ chỉ lặp lại ca trước nên không bắt được lỗi nếu dấu xác nhận của hàng khác bị đọc nhầm.
  Căn cứ: Cùng một lớp với Ngoài-1, Ngoài-2, Ngoài-3, Ngoài-5, Ngoài-6, Ngoài-14, Ngoài-15, Ngoài-17, Ngoài-18: lưới kiểm của BH-3 có chỗ hở (paths khai thiếu, hoặc ca kiểm không thật sự kiểm điều nó nói); gom thành một hàng thắt lưới kiểm của BH-3 thay vì ghi rời từng mục (giám sát gom lớp sau lượt 4, G-1912-55).
  file: `tests/cot-trai-mot-kieu-luat.test.ts`
  severity: low
  Đề xuất: new-contract

- **The "another row's stamp" case tests nothing new: renaming the other row's id cannot change the result (r3)**
  Người dùng thấy gì: Người dùng cuối không bị ảnh hưởng. Bài kiểm này không thật sự thử việc nó nói là thử, nên một lỗi đọc nhầm xác nhận của hàng khác có thể lọt qua mà không báo đỏ.
  Căn cứ: Cùng một lớp với Ngoài-1, Ngoài-2, Ngoài-3, Ngoài-5, Ngoài-6, Ngoài-14, Ngoài-15, Ngoài-17, Ngoài-18: lưới kiểm của BH-3 có chỗ hở (paths khai thiếu, hoặc ca kiểm không thật sự kiểm điều nó nói); gom thành một hàng thắt lưới kiểm của BH-3 thay vì ghi rời từng mục (giám sát gom lớp sau lượt 4, G-1912-55).
  file: `tests/cot-trai-mot-kieu-luat.test.ts`
  severity: low
  Đề xuất: new-contract

- **The decision check counts the owner's refusal on the decision sheet as an approval (r2)**
  Người dùng thấy gì: Nếu chủ kho bác kiểu cột trái trên tờ quyết định, phép kiểm luật vẫn báo xanh. Người dùng không thấy khác gì, nhưng người làm có thể tưởng kiểu cột trái vẫn được chấp nhận.
  Căn cứ: Mục này đã sửa ở lượt 3 (b7fadeb8); lượt 4 mang nó sang từ lượt trước nên vẫn hiện ở đây.
  file: `tests/cot-trai-mot-kieu-luat.test.ts`
  severity: medium
  Đề xuất: đã sửa ở lượt 3 (b7fadeb8)

- **The rules check stays green when the owner refuses the decision on the sheet (r2)**
  Người dùng thấy gì: Khi chủ kho từ chối trên tờ quyết định, phép kiểm luật vẫn xanh nên không ai được báo. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Mục này đã sửa ở lượt 3 (b7fadeb8); lượt 4 mang nó sang từ lượt trước nên vẫn hiện ở đây.
  file: `tests/cot-trai-mot-kieu-luat.test.ts`
  severity: medium
  Đề xuất: đã sửa ở lượt 3 (b7fadeb8)

- **Hinh dang 2 (fixture viet tay, khong round-trip qua writer): trang thai 'da tra loi' cua E7(b) duoc dung bang regex sua tay tren chu hien tai cua design/decisions.yaml, nen test (b) se do ngay khi chu kho tra loi that tren decision sheet (r2)**
  Người dùng thấy gì: Khi chủ kho trả lời thật trên tờ quyết định, một phần phép kiểm luật có thể xanh vô nghĩa hoặc đỏ nhầm. Người dùng cuối không thấy gì, nhưng người làm có thể bị chặn hoặc tin nhầm.
  Căn cứ: Mục này đã sửa ở lượt 3 (b7fadeb8); lượt 4 mang nó sang từ lượt trước nên vẫn hiện ở đây.
  file: `tests/cot-trai-mot-kieu-luat.test.ts`
  severity: high
  Đề xuất: đã sửa ở lượt 3 (b7fadeb8)

- **Hinh dang 3 (chi kiem chuoi co mat, trong khi loi hua la mot quan he): E7(b) coi moi con dau STAMP la 'da tra loi', ke ca 'refused by' (r2)**
  Người dùng thấy gì: Phép kiểm luật coi lời từ chối của chủ kho như đã trả lời, nên vẫn xanh. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Mục này đã sửa ở lượt 3 (b7fadeb8); lượt 4 mang nó sang từ lượt trước nên vẫn hiện ở đây.
  file: `tests/cot-trai-mot-kieu-luat.test.ts`
  severity: medium
  Đề xuất: đã sửa ở lượt 3 (b7fadeb8)

- **A rules test requires the new decision to stay unconfirmed, so the owner's planned answer will turn make test red (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Nhưng khi chủ kho trả lời trên tờ quyết định, bộ kiểm của kho sẽ báo đỏ và ai đó phải sửa bài kiểm.
  Căn cứ: Mục này đã sửa ở lượt 2 (d3f04fda); lượt 4 mang nó sang từ lượt trước nên vẫn hiện ở đây.
  file: `tests/cot-trai-mot-kieu-luat.test.ts`
  severity: medium
  Đề xuất: đã sửa ở lượt 2 (d3f04fda)

- **E5 text in evals.yaml does not match what chay.sh counts and photographs (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Người soát hồ sơ sẽ thấy số ca và số ảnh ghi khác số thực chạy.
  Căn cứ: Mục này đã sửa ở lượt 2 (d3f04fda); lượt 4 mang nó sang từ lượt trước nên vẫn hiện ở đây.
  file: `_acceptance/cot-trai-mot-kieu/evals.yaml`
  severity: low
  Đề xuất: đã sửa ở lượt 2 (d3f04fda)

- **E4 drawn-column case passes without checking anything when the pinned table has no entry for that rail (r1)**
  Người dùng thấy gì: Với hai trường hợp (quản trị sàn và phiên không vai ở màn Liên hệ), bài kiểm báo xanh mà không thực sự kiểm cột trái có trống hay không.
  Căn cứ: Mục này đã sửa ở lượt 2 (d3f04fda); lượt 4 mang nó sang từ lượt trước nên vẫn hiện ở đây.
  file: `tests/cot-trai-mot-kieu.test.tsx`
  severity: low
  Đề xuất: đã sửa ở lượt 2 (d3f04fda)

- **Hình dạng 1 — đo chỉ dẫn thay vì đầu ra: «accessible name bằng chữ của nhãn» lại được đo bằng textContent của DOM (r1)**
  Người dùng thấy gì: Nếu sau này tên nhóm bị đọc thành chữ hoa cho người dùng trình đọc màn hình, bài kiểm hiện tại sẽ không phát hiện.
  Căn cứ: Cùng một lớp với Ngoài-1, Ngoài-2, Ngoài-3, Ngoài-5, Ngoài-6, Ngoài-14, Ngoài-15, Ngoài-17, Ngoài-18: lưới kiểm của BH-3 có chỗ hở (paths khai thiếu, hoặc ca kiểm không thật sự kiểm điều nó nói); gom thành một hàng thắt lưới kiểm của BH-3 thay vì ghi rời từng mục (giám sát gom lớp sau lượt 4, G-1912-55).
  file: `tests/e2e-db/cot-trai-mot-kieu.spec.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 2 — fixture viết tay đúng khuôn bên đọc: chiều đỏ của AC-1/2/3/5 trên e2e chỉ chạy trên Reading viết tay, không đi qua read() (r1)**
  Người dùng thấy gì: Bài kiểm có thể vẫn xanh dù bộ đọc cột trái đo sai, nên một lỗi giao diện thật có thể lọt qua mà không ai biết.
  Căn cứ: Cùng một lớp với Ngoài-1, Ngoài-2, Ngoài-3, Ngoài-5, Ngoài-6, Ngoài-14, Ngoài-15, Ngoài-17, Ngoài-18: lưới kiểm của BH-3 có chỗ hở (paths khai thiếu, hoặc ca kiểm không thật sự kiểm điều nó nói); gom thành một hàng thắt lưới kiểm của BH-3 thay vì ghi rời từng mục (giám sát gom lớp sau lượt 4, G-1912-55).
  file: `tests/e2e-db/cot-trai-mot-kieu.spec.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 5 — tuyên quét cả ma trận nhưng có ô trống: E4 «drawn column matches the pinned table» lặng lẽ qua ở 2/10 ca (r1)**
  Người dùng thấy gì: Hai trong mười trường hợp vai và màn được báo là đã kiểm nhưng thực tế chưa kiểm, nên số ca xanh nhìn có vẻ đầy đủ hơn thực tế.
  Căn cứ: Có thể cùng gốc Ngoài-13 (đã sửa ở lượt 2, d3f04fda), chưa chứng nên vẫn đề xuất ghi vào hạn chế đã biết.
  file: `tests/cot-trai-mot-kieu.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 — lời hứa là quan hệ «mép trái lệch nhau ≤ 1 px» nhưng chỉ so từng mục với tên nhóm đầu tiên (r1)**
  Người dùng thấy gì: Hai mục trong cột trái có thể lệch nhau khoảng 2 px mà bài kiểm vẫn cho qua, nên cột có thể trông lệch nhẹ.
  Căn cứ: Cùng một lớp với Ngoài-1, Ngoài-2, Ngoài-3, Ngoài-5, Ngoài-6, Ngoài-14, Ngoài-15, Ngoài-17, Ngoài-18: lưới kiểm của BH-3 có chỗ hở (paths khai thiếu, hoặc ca kiểm không thật sự kiểm điều nó nói); gom thành một hàng thắt lưới kiểm của BH-3 thay vì ghi rời từng mục (giám sát gom lớp sau lượt 4, G-1912-55).
  file: `tests/e2e-db/cot-trai-mot-kieu.spec.ts`
  severity: low
  Đề xuất: new-contract

- **Hình dạng 4 — phép quét âm «uppercase chỉ ở cột trái» chỉ có đối chứng dương cho dạng lớp trần (r1)**
  Người dùng thấy gì: Sau này nếu có người thêm chữ in hoa ở chỗ khác bằng một số cách viết biến thể, bộ kiểm sẽ không báo, và giao diện có thể mất đồng nhất.
  Căn cứ: Cùng một lớp với Ngoài-1, Ngoài-2, Ngoài-3, Ngoài-5, Ngoài-6, Ngoài-14, Ngoài-15, Ngoài-17, Ngoài-18: lưới kiểm của BH-3 có chỗ hở (paths khai thiếu, hoặc ca kiểm không thật sự kiểm điều nó nói); gom thành một hàng thắt lưới kiểm của BH-3 thay vì ghi rời từng mục (giám sát gom lớp sau lượt 4, G-1912-55).
  file: `tests/cot-trai-mot-kieu-luat.test.ts`
  severity: low
  Đề xuất: new-contract

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
