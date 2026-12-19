---
schema_version: 1
feature: "Đầu chủ thấy trên Bảng hàng chỉ một dòng công cụ: trạng thái gọn trong một nút, Góc nhìn và Hiển thị đứng cạnh nhau, và đường kẻ ở cạnh trên của bảng"
slug: bang-hang-mot-dong-cong-cu
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-19
design_doc: _acceptance/bang-hang-mot-dong-cong-cu/design.md
---

# Acceptance Contract: bang-hang-mot-dong-cong-cu

## Context

Hàng lộ trình BH-4, đợt `bo-cuc-bang-hang`, mốc «Ra mắt» 21/12, mã phạm vi CC1, CC2, CC3. Chủ kho 16/12 16:53: «Trạng
thái, Góc nhìn, Hiển thị tôi nghĩ có nên gom lại cùng nhóm? Và làm thế nào nó ngắn tránh dài thành nhiều dòng như hiện
nay?»; 17:02: «Gọn một nút, và như trong ảnh thì tôi cảm giác thiếu border, bổ sung border như cạnh dưới». Hình mẫu đã
chốt: bản thử `79fff49b`, `f363404c`. Người dùng: Đầu chủ, Đầu khách, Trưởng nhóm trên máy tính và điện thoại.

Source input: hàng BH-4 của `docs/plan/lo-trinh.json` · `opportunity.md` · `design.md` của hồ sơ ·
`docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/loi-chu-kho.md` · `dau-bai.md` mục 3c.

## Criteria

- **AC-1** — Given Bảng hàng có căn, When mở trang ở 1024 × 768 và 1440 × 900 — ca ngắn nhất (không nơi, chưa lọc) và ca rộng nhất (một phân khu, đang lọc
  «Đang giao dịch», góc nhìn đang mở báo đã đổi nên có nút lưu, có và không có ngăn hồ sơ mở bên cạnh), Then mọi công
  cụ trên bảng đứng trên đúng một dòng: nút trạng thái ở đầu dòng; nút «Góc nhìn» (với nút lưu khi có thay đổi) và
  «Hiển thị» đứng sát nhau trong một nhóm ở cuối dòng, rồi «Toàn màn hình»; không còn dải nút trạng thái nào; ở 1440 cột
  «Về tay» nằm trọn trong khung nhìn đầu của lưới.
- **AC-2** — Given thanh công cụ, When bấm nút trạng thái, Then danh sách có «Mọi trạng thái» rồi sáu trạng thái theo thứ tự
  nhãn, mỗi dòng ghi số căn còn lại ở nơi đang mở dưới các ô lọc khác (không tính ô Trạng thái), «Mọi trạng thái» là tổng,
  và chọn một dòng thì số ở chân bảng bằng đúng số của dòng ấy; dòng đang chọn có dấu chọn; số bằng 0 thì dòng vẫn chọn
  được.
- **AC-3** — Given danh sách trạng thái mở, When chọn một trạng thái (hay «Mọi trạng thái»), Then ô lọc cột Trạng thái của
  lưới đổi thành đúng giá trị ấy (hay bỏ trống), đường dẫn mang `status=` của nó (hay bỏ), số dòng ở chân bảng theo, nơi
  đang mở, các ô lọc khác, cách sắp và góc nhìn đang mở giữ nguyên; nút ghi tên trạng thái và có nền nhạt («Trạng thái»,
  viền, khi chưa lọc). Ngược lại, tích một trạng thái ở ô lọc cột thì nút ghi trạng thái ấy; tích từ hai trạng thái thì nút
  ghi «Nhiều trạng thái» và không dòng nào có dấu chọn.
- **AC-4** — Given một đường dẫn Bảng hàng mang `status=` (một giá trị, hai giá trị, kèm `place=`), When mở nó trong thẻ
  mới hay tải lại, Then nút trạng thái, ô lọc cột và các dòng đúng như lúc chọn bằng nút (AC-3), ngay lần vẽ đầu.
- **AC-5** — Given đang lọc đúng một trạng thái, When nhìn dải «Đang lọc», Then dải không có chip Trạng thái (nút đã nói
  nó), các chip khác giữ nguyên; lọc từ hai trạng thái thì chip Trạng thái vẫn ở dải như hôm nay; «Xoá tất cả» bỏ cả lọc
  trạng thái và nút về «Trạng thái».
- **AC-6** — Given thanh công cụ, When mở «Hiển thị», Then menu có ô tích «Nhóm theo Toà» ở trên và «Hiện cột» với từng cột
  trừ cột đầu ở dưới; tích hay bỏ tích làm đúng như hai nút «Nhóm theo Toà» và «Cột» hôm nay và menu không đóng; không còn
  hai nút ấy trên dòng.
- **AC-7** (cross-layer) — Given góc nhìn đã lưu của sàn, When mở, lưu, đổi tên, xoá một góc nhìn và đổi trạng thái bằng nút khi đang mở
  một góc nhìn, Then mọi việc ấy làm như trước hàng này; góc nhìn lưu giữ trạng thái đã chọn bằng nút; đổi trạng thái bằng
  nút làm góc nhìn đang mở báo «đã đổi» như đổi một ô lọc.
- **AC-8** — Given lưới đang hiện, When đo đầu bảng và chân bảng, Then đầu cột có đường kẻ ở cạnh trên cùng màu và cùng bề
  dày với đường kẻ trên chân bảng; trang không cuộn thêm điểm ảnh nào so với khi không có đường kẻ, và lưới cao thêm đúng
  phần một dòng dải trạng thái đã rời.
- **AC-9** — Given điện thoại 360 × 800 và bàn phím ở 1440, When dùng nút trạng thái, Then trên điện thoại nút đứng chỗ dải
  nút hôm nay, vùng chạm ≥ 44 px, chọn được mọi trạng thái như AC-3, hàng «Lọc», nhóm, góc nhìn của điện thoại như hôm
  nay; bằng bàn phím Tab tới được nút, Enter hay Space mở, mũi tên đi, Enter chọn, Esc đóng, tiêu điểm về lại nút; tên
  đọc được là «Trạng thái» hay «Trạng thái: <tên>»; ở 1024 «Góc nhìn» và «Hiển thị» chỉ còn biểu tượng vẫn có tên đọc được.

- **AC-10** — Given các bài thử cũ của sáu hồ sơ đã ký bị đổi lời (bảng ở `design.md`), When chạy trọn bộ bài đơn vị và
  bài trình duyệt, Then không bài nào còn đọc dải nút trạng thái, nút «Nhóm theo Toà» hay nút «Cột» trên dòng công cụ; mỗi
  bài cũ đổi lời giữ nguyên hoặc tăng số phép so so với main, và xanh; ngưỡng chiều cao lưới của bài cũ không bị nới.

## Coverage

Quét không gian (Zwicky) trên bốn trục; Core là các AC, ô Later/Never ở Out of scope. Chân ngành: khối ReUI
`data-grid-columns-4` (lọc trái, «Settings» phải) `[NGÀNH: ReUI data-grid-columns-4 — chưa đối chiếu sâu]`.

- Điều khiển trên dòng: trạng thái (AC-2, AC-3) · góc nhìn (AC-7) · hiển thị: nhóm, cột (AC-6) · toàn màn hình (AC-1).
- Nguồn của lọc trạng thái: nút (AC-3) · ô lọc cột (AC-3) · đường dẫn (AC-4) · góc nhìn (AC-7) · «Xoá tất cả» (AC-5).
- Số trạng thái đang lọc: không (AC-3) · một (AC-3, AC-5) · nhiều (AC-3, AC-5).
- Khổ và cách dùng: 360 chạm (AC-9) · 1024, 1440 chuột (AC-1, AC-8) · ngăn hồ sơ mở bên cạnh (AC-1) · bàn phím (AC-9).
- Lời đã ký bị đổi: sáu hồ sơ (AC-10).

## Đường đo

Ngưỡng sống của `opportunity.md` nối sang tiêu chí và bài đo — mỗi điều một bài đỏ khi phá:

- Ở 1024 và 1440 công cụ trên bảng đứng một dòng; ở 1440 cột Về tay trong khung nhìn đầu — số từ E1 · AC-1 bảo đảm
- Sáu trạng thái trong một nút, cùng một trạng thái lọc với ô lọc Trạng thái — số từ E2, E3 · AC-2, AC-3 bảo đảm
- Mở lại đúng từ đường dẫn — số từ E4 · AC-4 bảo đảm
- Nhóm theo toà, ẩn hiện cột nằm trong Hiển thị — số từ E6 · AC-6 bảo đảm
- Góc nhìn đã lưu mở, lưu, đổi tên, xoá như trước — số từ E7 · AC-7 bảo đảm
- Bảng có đường kẻ ở cạnh trên như cạnh dưới — số từ E8 · AC-8 bảo đảm
- Điện thoại đủ các việc ấy — số từ E9 · AC-9 bảo đảm
- Lời hồ sơ đã ký đổi mà bài cũ không bị bớt hay nới — số từ E12 · AC-10 bảo đảm

Bỏ có tên: phần UAT của ngưỡng không đo ở vòng này — UAT một lần khi hết lộ trình MVP (lời chủ kho); Cổng Giá trị đọc
bảng này khi ấy.

## Vai × Màn

Hàng này không quyết vai nào vào màn nào; khối ghi ai gặp phần đổi trên màn mà hợp đồng chạm.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — nút trạng thái, Hiển thị, Góc nhìn (AC-1…9) | được — như Đầu chủ | được — như Đầu chủ | được — như Đầu chủ khi vai mở Bảng hàng |

## Out of scope

- **OOS-1** — Thẻ loại hình (Tất cả, Căn hộ, Nhà phố, Biệt thự) và bộ cột theo loại của bản thử: mục chờ BHH2.
- **OOS-2** — Cột tự ẩn theo nơi đang chọn; ô lọc Toà thành danh sách tích chọn; đầu cột «Toà» của dãy thấp tầng: câu hỏi
  chung của đợt, không thuộc CC1–CC3.
- **OOS-3** — Thứ tự trong bảng lọc của điện thoại (nơi và loại hình trước, sắp xếp sau): không thuộc CC1–CC3.
- **OOS-4** — Kéo giãn cột và «Về bề rộng tự tính» trong «Hiển thị»: hàng BH-5.
- **OOS-5** — Số căn ghi ngay trên nút trạng thái: số nằm trong danh sách và ở chân bảng (theo bản thử).

## Notes

- Hàng không có migration, không đọc hay ghi dữ liệu mới; số căn của từng trạng thái đếm trên các dòng lưới đã có. Ba luật
  sản phẩm không bị chạm.
- Hình mẫu đã chốt: bản thử ở nhánh `claude/ban-thu-bo-cuc-bang-hang`, commit `79fff49b`, `f363404c` (chủ kho 16/12 17:02).
- Hồ sơ đã ký bị đổi lời: bảng ở mục «Hồ sơ đã ký bị đổi lời» của `design.md`. Mỗi bài cũ đổi ghi ở đây trước Cổng Bằng
  chứng, kèm chiều đỏ.
- Vùng (G-1812-146): G đã khai `design/behaviors.md`, `tests/status-menu*.test.ts*`, `tests/display-menu*.test.ts*`; bài
  đơn vị mới đặt tên đúng mẫu ấy. Bài cũ của sáu hồ sơ đã ký CHƯA khai: ở S3, sau khi BH-2 gộp, chạy quét E12 trên main lúc
  ấy, gửi G danh sách tệp chính xác kèm hồ sơ đã ký của từng tệp; G khai đúng những tệp ấy. Không ghép
  `_acceptance/<hồ sơ khác>/**` vào vùng.
- Giá phải trả khi gộp: mỗi hồ sơ đã ký có bài đo bị đổi lời là một làn ghim lại (tối đa sáu). Số làn thật ghi vào dòng
  «anh tốn gì» của thẻ Cổng Bằng chứng.
- Lỗi sản phẩm bài mới bắt được (lượt chạy nền đầu, 19/12): ở 1024 khi hồ sơ mở cạnh lưới, dòng công cụ còn 248 px mà
  năm nút cần 282 px, nên «Toàn màn hình» rơi xuống dòng hai. Sửa ở commit `4bc1112e`: dòng không gãy khi hồ sơ mở,
  chữ trên nút trạng thái cắt gọn (sổ quyết định d-20261219T072413Z-22).
- Ngoại lệ luật Hỏi-7 (G-1912-40): khi hồ sơ mở cạnh lưới, nút trạng thái giữ chữ, các nút khác chỉ còn hình. Giám sát
  phán tạm; chủ kho xác nhận ở Cổng Bằng chứng bằng hình hai lối (A giữ chữ — khuyến nghị; B chỉ còn hình).
- Sửa sau ký (G-1912-42): danh sách tệp của E1–E9 từng trỏ «tests/bang-hang-mot-dong-cong-cu*», không khớp tệp nào; nay
  trỏ `tests/status-menu*`, `tests/display-menu*` và `touch-target.tsx`. Lệnh và chiều đỏ không đổi.
- Mốc so của E12 là main mà nhánh gộp lần cuối (535e52d6). Lần gộp main kế thì dời mốc trong chính commit gộp rồi ghim
  lại.
- Sửa sau ký (G-1912-50): mười phép đo chạy bằng `rang/chay.sh` (E1–E9, E12) nay ghi chính tệp ấy trong danh sách tệp
  chúng đo. Trước đó tệp vắng, nên sửa tệp ấy không làm phép đo nào phải chạy lại khi mang sang (lượt chuẩn bị vòng 2
  ngày 19/12 đã mang E12 sang dù phần quét của nó vừa đổi). Lệnh và chiều đỏ không đổi.
- Sửa sau ký (vòng 2, mục ngoài hợp đồng t1): E6 chạy cả `tests/e2e/sheet.spec.ts`, E7 chạy cả
  `tests/e2e-db/goc-nhin.spec.ts`; hai tệp nay nằm trong danh sách tệp của chúng, và câu kỳ vọng gọi đúng tên tệp (trước
  đó gọi tên hồ sơ cũ, không phải tệp có thật). Quét lại cả lớp: mỗi bài mà `rang/chay.sh` chạy nay nằm trong danh sách
  tệp của phép đo chạy nó. Lệnh và chiều đỏ không đổi.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-19:
  - Ngoài-3: bài thử gợi ý ⌘K cho hai căn trùng số dựng hàng dữ liệu bằng tay, nên có thể vẫn xanh khi cách đọc dữ liệu đổi.
  - Ngoài-5: ô lọc chữ của mọi lưới coi các loại gạch nối là một, mà sổ hành vi chưa ghi điều ấy.
  - Ngoài-6: phép đo ảnh E10 của vòng 1 mở ảnh cũ; khung sáng và tối chụp lại từ bản đã chấm nằm ở trang bằng chứng.
  - Ngoài-8: phép đo E4 nhận lượt 145 ca trên máy mini từ một tệp tóm tắt gõ tay.
