---
schema_version: 1
feature: Đầu chủ thấy Loại hình, Tầng và Hướng của căn thành cột trên Bảng hàng và sửa nhanh được ngay trên ô
slug: bang-hang-du-cot
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: [inventory]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-23
design_doc: _acceptance/bang-hang-du-cot/design.md
---

# Acceptance Contract: bang-hang-du-cot

## Context

Hàng 3i của lộ trình, đợt `macbook`, dãy B, mốc 27/12. Hàng trả lời hẹn treo ở Cổng Phạm vi của hàng 3h (Hỏi-9, 27/11): khi ấy
chủ kho chọn hai cột Diện tích, Phòng ngủ và để ba cột còn lại cho hàng này.

Hiện trạng trên `main` `3806429ea`:

- Tin rao đã giữ giá trị riêng và nguồn của cả năm thông tin căn (`src/modules/listings/unit-attributes.ts`); cửa ghi, ô sửa và
  hoàn tác đã nhận cả năm. Hàng này không cần migration, không thêm cửa ghi.
- Ba cột đã có dạng thử `?columns=five`, chỉ chạy ngoài bản chính thức (`src/app/(app)/inventory/page.tsx`).
- Dạng thử đặt **chữ** của Loại hình vào ô (`attribute-cells.ts`). Ngày 23/12 chủ kho chốt loại chuẩn theo RESO, còn chữ do từng
  sàn đặt, nên ô phải giữ mã và hiện chữ qua bảng chữ của cột như cột Đầu chủ (hàng BH-6).
- Bộ trường theo loại hình đã có một chỗ khai (`src/modules/listings/field-set.ts`, hàng DT-7): Tầng chỉ thuộc căn hộ.
- Dán từ Sheet nhận Diện tích, Phòng ngủ; ba cột mới đang nằm trong nhóm bị bỏ kèm lý do (`listing-paste.ts`).

Luật sản phẩm: SP-1, SP-3, SP-4 không chạm. Không truy vấn mới, không gửi gì, trang khách không đổi.

Người trong ca: Đầu chủ P; Đầu khách K; Trưởng nhóm T; Quản trị sàn S. Căn A là căn hộ có đủ giá trị danh mục; căn N là nhà phố;
căn D là đất; căn C chưa rõ loại hình; căn X là căn hộ đã bán. Các câu «theo Hỏi-n» ghim lối máy khuyên; chủ kho trả khác thì đổi
câu ấy trước khi dựng.

## Criteria

- AC-1: Given P mở Bảng hàng ở máy tính, When trang vẽ xong, Then có ba cột Loại hình, Tầng, Hướng hiện sẵn, đứng sau Về tay và
  Đầu chủ theo thứ tự của Hỏi-1; mọi cột cũ còn nguyên tên và thứ tự với nhau. Ba cột ẩn hiện được qua «Cột»; góc nhìn đã lưu từ
  trước thấy cả ba cột mới và giữ các cột đã ẩn. Tên cột lấy từ bảng nhãn, theo chữ riêng của sàn như cột Diện tích.
- AC-2: Given tin có giá trị riêng (sàn gõ hay từ tệp), giá trị danh mục, giá trị máy bổ sung, hay không có gì, When vẽ ba cột, Then
  ô hiện đúng giá trị mà hồ sơ căn hiện: giá trị riêng, rồi danh mục, rồi máy bổ sung; không có thì ô trống. Giá trị riêng khác danh mục mang chấm
  như ô Diện tích, mở ra nói danh mục ghi gì, nguồn, và «Lấy lại danh mục» cho người được sửa. Loại hình do máy bổ sung không mang
  dấu nào trên lưới.
- AC-3 (cross-layer): Given P lọc cột Loại hình theo «Biệt thự» rồi lưu góc nhìn, hay chép địa chỉ, When chữ của loại ấy đổi (ví dụ thành «Nhà
  vườn») rồi mở lại góc nhìn hay địa chỉ, Then bảng vẫn ra đúng tập căn cũ và mọi chỗ hiện chữ mới. Góc nhìn và địa chỉ mang mã
  chuẩn, không mang chữ. Mã lạ trên địa chỉ bị bỏ, dải lọc nói «không áp được», không hiện mã.
- AC-4 (Tầng theo Hỏi-3): Given bảng có căn hướng Đông, Đông Nam, Đông Bắc và các tầng 2, 8, 8A, 10, 12A, 15A, 20, 21, When P mở lọc
  của từng cột, Then Hướng và Loại hình là danh sách để chọn, xếp theo thứ tự của danh mục: chọn «Đông» chỉ còn căn hướng Đông, chọn
  hai giá trị thì ra cả hai. Tầng là ô khoảng như Phòng ngủ: gõ «10-20» ra 10, 12A, 15A, 20; gõ «8» ra cả 8 và 8A; dải lọc nói «từ 10
  đến 20». Mọi lọc cộng dồn; lọc Tầng còn nguyên khi tải lại, gửi địa chỉ hay mở lại góc nhìn đã lưu. Sắp cột Tầng ra 2, 8, 8A, 10,
  12A, 15A, 20, 21; ô trống đứng cuối cả hai chiều. Ô vẫn hiện nguyên chữ «15A».
- AC-5 (cross-layer): Given P ở máy tính, When sửa Loại hình, Tầng hay Hướng của căn A ngay trên ô, Then mở, lưu, huỷ và Hoàn tác như
  ô Diện tích: Loại hình và Hướng chọn trong danh sách có dòng «theo danh mục», Tầng gõ theo luật tầng của danh mục (gõ «07» hay
  chữ thì ô nói lỗi, không ghi). Tải lại trang thấy giá trị mới, nguồn «Sàn gõ»; danh mục không đổi. Căn đã bán, căn ngừng hẳn và
  người không có quyền sửa thì ba ô không mở, đúng như ô Diện tích cùng dòng; hai loại căn ấy nói lý do. Hồ sơ của căn A sửa được ba thông tin ấy ở cả bốn khổ và khớp với bảng ngay.
- AC-6 (cross-layer): Given căn N, căn D, căn C và một căn hộ, When xem và bấm ô Tầng, Then chỉ căn hộ có giá trị và mở sửa được. Ô của
  N, D, C trống, không mang chấm, không mở; bấm vào thì nói lý do, riêng căn C nói cần chọn Loại hình trước. When P đổi Loại hình
  của căn A sang Nhà phố rồi đổi lại, Then ô Tầng trống ngay rồi hiện lại đúng giá trị cũ; tải lại vẫn đúng. Lọc và sắp theo Tầng
  không tính các ô trống ấy.
- AC-7 (cross-layer; theo Hỏi-2): Given P chép một khối từ Sheet, When dán vào ba cột, Then hộp xem trước đọc từng ô theo đúng luật
  của ô sửa; chữ loại hình nhận theo chữ đang hiện trên bảng, không kể hoa thường và dấu. Ô không đọc được, ô của căn đã bán hay ngừng hẳn, ô Tầng của căn
  thấp tầng và của căn chưa rõ loại hình bị bỏ kèm lý do. Khối có cả Loại hình và Tầng thì Tầng xét theo loại hình vừa dán của cùng dòng; loại hình dán
  không đọc được thì xét theo loại đang có. Áp một lần, Hoàn tác một lần trả đúng giá
  trị và nguồn trước khi dán. Dán vào dòng thêm căn ở cuối bảng vẫn bỏ ba cột và nói tên chúng, như Diện tích hôm nay.
- AC-8: Bốn khổ 360, 414, 1024, 1440, sáng và tối: ở 1440, từ Căn tới Về tay nằm trọn trong màn đầu cả khi cột thứ hai mở lẫn gập;
  chữ và chấm của ba cột không bị cắt, không đè nhau; trang không cuộn ngang ngoài lưới; thẻ căn trên điện thoại giữ nguyên; cột
  thứ hai không thêm số đếm nào; axe không có lỗi nặng mới.
- AC-9: Given lưới Liên hệ, lưới Đã gửi, cột riêng của sàn và các cột cũ của Bảng hàng, When hàng này xong, Then chữ ô, danh sách lọc và
  thứ tự của nó, bề rộng, sắp xếp, địa chỉ lọc y như trước. Lối thử `?columns=five` không còn. Bài cũ xanh; mỗi kỳ vọng cũ phải đổi vì
  thêm ba cột có tên trước ở Notes, ngoài danh sách ấy thì đỏ.
- AC-10 (cross-layer): Given một căn có nhiều lần sửa chồng nhau trên bảng (sửa ô, dán, Hoàn tác, lưu từ chi tiết căn), When mọi lần lưu
  đã xong, dù lưu được, lỗi, mất mạng hay xung đột, Then mọi ô sửa được, kể cả giá và «Xác nhận lúc», hiện đúng giá trị đã lưu; trong
  lúc chờ, mỗi ô hiện giá trị vừa gõ sau cùng. Hoàn tác chỉ về một giá trị đã từng lưu.
- AC-11 (cross-layer): Given Quản trị sàn đặt tên trường riêng, When tên trùng Loại hình, Tầng hay Hướng, kể cả khác hoa thường và thừa
  khoảng trắng, Then bị từ chối. Trường đã trùng tên từ trước vẫn dùng và sửa được khi giữ tên.

## Coverage

Quét theo khuôn entity-feature: ba thông tin × nơi giá trị đến từ × việc người làm.

- Trục nguồn giá trị: sàn gõ · từ tệp · danh mục · máy bổ sung · không có [thước CE: `ValueSource` và `EffectiveSource` ở
  `src/modules/listings/unit-attributes.ts`] → AC-2.
- Trục loại hình: căn hộ · nhà phố · biệt thự · đất · chưa rõ · đổi qua lại [thước CE: `UNIT_FIELD_SETS` sinh từ
  `ontology/entities/Unit.yaml`, cộng trường hợp không có loại] → AC-6.
- Trục việc: xem · ẩn hiện · lọc · sắp · sửa · lấy lại danh mục · dán · hoàn tác [thước CE: các việc lưới đang có ở
  `design/patterns/luoi.md`] → AC-1, AC-2, AC-4, AC-5, AC-7.
- Trục chỗ giữ lại: góc nhìn đã lưu · địa chỉ trang · đổi chữ sau khi lưu → AC-1, AC-3.
- Trục khoá: đã bán, ngừng hẳn · không có quyền · thông tin không thuộc loại căn → AC-5, AC-6, AC-7.
- Trục khổ: 360 · 414 · 1024 · 1440 × sáng · tối → AC-8.
- Lưới khác dùng chung thành phần → AC-9.
- Trục hai việc chồng nhau trên một căn: ô đang lưu (sáu ô) × việc chồng (sửa hay dán, vào ô khác loại, ô
  thông tin khác hay chính ô) × kết cục (lưu, lỗi, mất mạng, xung đột) × Hoàn tác từng lần đã lưu [thước CE: 216 ca và 180 ca, bài tự
  đếm đủ] → AC-10.
- Trục tên cột chuẩn: chữ riêng của sàn · tên trường riêng · trường đã trùng tên từ trước → AC-1, AC-11.

Ngoài vùng quét, có tên: nhóm theo ba cột (lối nhóm chung của lưới), chép ô ra ngoài (chép chữ đang hiện như mọi cột).

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — xem, lọc, và sửa theo quyền sửa tin hôm nay (AC-5) | được — xem, lọc, và sửa theo quyền sửa tin hôm nay (AC-5) | được — xem, lọc, và sửa theo quyền sửa tin hôm nay (AC-5) | được — xem và lọc; ô không mở sửa (AC-5) |

## Đường đo

- Thước: ba cột đọc giá trị riêng của tin · số từ: E1, E2 · bảo đảm bởi: AC-1, AC-2
- Thước: ô khác danh mục có dấu như hàng 3h · số từ: E2, E8 · bảo đảm bởi: AC-2, AC-8
- Thước: sửa nhanh trên ô ở máy tính · số từ: E5 · bảo đảm bởi: AC-5
- Thước: sửa trong chi tiết căn ở mọi cỡ màn · số từ: E5 · bảo đảm bởi: AC-5
- Thước: không thêm số đếm ở cột thứ hai · số từ: E8 · bảo đảm bởi: AC-8

## Out of scope

- Thẻ chia bảng theo loại hình và bộ cột theo từng loại (mục chờ BHH2, PR #386).
- Màn để mỗi sàn đổi chữ của bốn loại hình; tên con như liền kề, song lập, shophouse; bỏ cách ghi đất hiện nay. Đó là phần còn lại
  của luật loại hình 23/12. Hàng này chỉ bảo đảm đổi chữ không làm hỏng góc nhìn.
- Số tầng của ngôi nhà, và các thông tin riêng của thấp tầng, thành cột.
- Thêm thông tin lên thẻ căn ở điện thoại.
- Cột Phòng ngủ ở căn đất: vẫn như hôm nay.
- Dán ba cột vào dòng thêm căn ở cuối bảng.

## Notes

- AC-10 và AC-11 thêm ngày 24/12 sau lượt chấm 1, theo lời chủ kho ở Cổng Bằng chứng: «Trả lại, sửa theo khuyến nghị» (sổ, dòng 48–51).
- Dán nhiều cột đi theo thứ tự cột đang hiện, nên khối Sheet xếp theo thứ tự cũ sẽ lệch từ chỗ có cột mới; từ Căn tới Đầu chủ
  không lệch. Lối khuyên của Hỏi-1 chỉ lệch từ sau
  Phòng ngủ. Lối kia lệch ngay từ Diện tích: «Diện tích 72, Phòng ngủ 2» thành Loại hình 72 (bị bỏ) và Diện tích 2. Hộp xem trước
  nêu tên cột đích trước khi ghi (E7).
- Kỳ vọng cũ sẽ đổi vì có thêm ba cột (ghi từng dòng ở `rang/mien-ky-vong.json` khi dựng):
  - `tests/loc-loi-thuong.test.ts`: danh sách cột đầy đủ và bảng ghim cách ghi địa chỉ thêm ba dòng;
  - `tests/e2e/loc-loi-thuong.spec.ts`: ca dùng `?columns=five` để dựng «cột người xem không có» phải dựng bằng cách khác, giữ
    nguyên điều được đo;
  - `tests/e2e/screens/inventory-width.spec.ts`: số cột 15 thành 18; phép đo màn đầu không đổi;
  - `tests/e2e/dan-tu-excel.spec.ts`, `tests/e2e/sheet.spec.ts`, `tests/e2e/bang-hang-keo-gian-cot.spec.ts`,
    `tests/e2e/ho-so-du-thong-tin.spec.ts`, `tests/e2e-db/lop-rieng.spec.ts`: danh sách tiêu đề và số ô lọc.
  - `tests/inventory.test.tsx` ghim tám cột đã duyệt: không đổi.
- Phần chung của mọi lưới (`src/components/candidate/`): thêm hai khai báo tuỳ chọn cho cột — cách đọc giá trị khi xếp và lọc (thứ tự
  danh sách, phần số của tầng), chỗ chừa cho chấm. Cột không khai thì y như trước, E11 chứng điều đó.
  - Luôn sửa: `column-kind.ts`, `data-region.tsx` (G-1912-516).
  - Sửa thêm khi Hỏi-3 chọn khoảng: `grid-view.ts` (thử một dòng với luật số), `filter-words.ts` (lời của dải lọc),
    `column-filter-cell.tsx` (ô gõ). Hôm nay kiểu lọc suy từ kiểu cột, nên cột chữ không lọc theo khoảng được. Giám sát
    cho phép ba tệp này, chỉ khi chủ kho chọn khoảng (G-1912-523).
- Known limits — chọn ở Cổng Bằng chứng 2026-12-25:
  - Ngoài-1: Ngoại lệ chủ kho đồng ý: chưa gõ gì thì bấm ra ngoài chỉ đóng ô, không ghi; Enter thì vẫn ghi. Trang luật còn ghi câu cũ tới khi hàng NQ-B sửa.
  - Ngoài-2: Hiếm khi trang đọc lại đúng lúc một lần lưu bị báo xung đột thì lần sửa kế tiếp bị từ chối oan; làm lại là được.
  - Ngoài-3: Chưa có bài kiểm canh việc ô Nội thất hay trường riêng mở từ trước ghi đè bản của người khác; hôm nay sản phẩm đúng.
  - Ngoài-4: Chưa có bài kiểm canh việc số ô đã ghi và số ô chưa ghi trong lời báo sau khi dán bị đảo cho nhau; hôm nay sản phẩm đúng.
  - Ngoài-5: Luật «hoàn tác được hay không» còn một bản thừa không ai đọc; đổi luật thì phải sửa đúng chỗ đang dùng.
  - Ngoài-7: Chưa có bài kiểm canh giá trị hiện sau khi lưu của bốn ô Nội thất, Pháp lý, Vay, Hiện trạng ở và trường riêng kiểu ngày hay có/không.
  - Ngoài-8: Bài kiểm có thể không thấy nút «Hoàn tác» mời thừa sau một lần lưu hỏng.
  - Ngoài-9: Bài kiểm chưa chắc thấy chữ «Tầng» cũ còn sót ở hộp xem trước khi dán hay dải lọc sau khi sàn đổi tên.
  - Thêm-2, lời báo: «người khác vừa đổi» có lúc sai, khi chính người dùng vừa ghi căn ấy ở chỗ khác hoặc mạng rớt lúc máy chủ đã lưu xong; lần sửa kế không được ghi, làm lại là được.
  - Thêm-2, Hoàn tác: bấm Hoàn tác trong hồ sơ căn đúng lúc một ô của căn ấy trên bảng đang lưu thì có thể lùi quá một bước.
  - Thêm-2, lưu treo: một lần lưu không bao giờ có trả lời thì các lần sửa sau của căn ấy chờ tới khi tải lại trang.
  - Thêm-2, phím Tab: bấm Tab qua một ô đang mở mà không gõ gì có thể hiện một lời báo thừa.
  - Thêm-2, nền tối: khi cuộn ngang có một vệt sáng 1 px giữa cột # và cột Căn.
