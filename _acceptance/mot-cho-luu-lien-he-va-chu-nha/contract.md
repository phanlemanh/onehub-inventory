---
schema_version: 1
feature: Đầu chủ ghi hay sửa chủ nhà thì nút lưu ở cùng một chỗ, ghi liên hệ mới giống thêm căn mới, và cả hai lưu được bằng bàn phím
slug: mot-cho-luu-lien-he-va-chu-nha
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
design_doc: _acceptance/mot-cho-luu-lien-he-va-chu-nha/design.md
approved_by: Manh Phan
approved_at: 2026-12-31
---

# Acceptance Contract: mot-cho-luu-lien-he-va-chu-nha

## Context

Hàng NQ-F của lộ trình, tách từ NQ-C ở Cổng Phạm vi ngày 24/12/2026. Nằm trong mốc «Gõ không mất chữ», lên bản thật ngày 8/1/2027.

Chủ kho duyệt phạm vi tối 31/12/2026 trên trang `cong-pham-vi.html`: nút lưu chủ nhà ở đầu phần (lối A), câu giao mới như ở đầu tệp này,
và thêm phím lưu cho Liên hệ. Hợp đồng này viết sau lời duyệt, theo đúng trang ấy, không thêm việc nào.
Ba điều nhỏ trang không nói, máy định và ghi ở Notes để chủ kho đổi được.

Source input: `cong-pham-vi.html` · hàng NQ-F trong `docs/plan/lo-trinh.json` · nợ «Bàn phím phần Chủ nhà» của `don-mot-khoi-mot-kieu`

## Criteria

- AC-1: Given phần Chủ nhà của hồ sơ căn, ở Bảng hàng và ở Hôm nay, When ghi một chủ nhà mới hay sửa một chủ nhà, Then «Thôi» và «Lưu»
  đứng ở đầu phần, bên phải, cùng cỡ và cùng thứ tự ở cả hai việc; dưới 768 thì xuống một hàng riêng dưới tên phần, mỗi nút cao ít nhất
  44; «Thêm số» vẫn ở dưới các ô số; nút «Ghi cuộc gọi» ở đáy vẫn còn.
- AC-2: Given đang sửa một chủ nhà, When nhìn đầu phần, Then không có nút «Ghi chủ nhà»; Given đang ghi mới, When chọn «Sửa» ở một chủ nhà,
  Then đã gõ thì hỏi trước, «Ở lại» giữ nguyên chữ; Given vừa chọn «Sửa» mà bấm «Ghi chủ nhà» trong lúc chờ, When số điện thoại về, Then
  chỉ ô ghi mới đang mở, chữ và con trỏ ở lại. Không lúc nào có hai việc cùng mở.
- AC-3: Given con trỏ ở một ô chữ của phần Chủ nhà, When bấm Enter hay Ctrl/Cmd+Enter, Then lưu đúng một lần chủ nhà ấy, kể cả khi căn đang
  được sửa cùng lúc, và phần sửa căn không bị lưu theo; When bấm Esc, Then như bấm «Thôi»: đã gõ thì hỏi trước, hồ sơ căn vẫn mở; riêng lúc
  đang lưu thì không làm gì, vì «Thôi» cũng đang tắt. Lần lưu bị lỗi hay người khác vừa sửa chủ nhà ấy thì các phím vẫn như hai nút, và
  không bao giờ ghi đè bản của người kia khi chưa chọn «Giữ bản của tôi». Phím
  đang giúp gõ dấu tiếng Việt, phím giữ lâu, và Enter ở danh sách «Vai», ở nút hay ở ô lời chào Zalo thì không lưu và không thôi. Lưu
  xong hay thôi, tiêu điểm về «Ghi chủ nhà» khi ghi mới, về «…» của đúng chủ nhà ấy khi sửa.
- AC-4: Given bản nháp Liên hệ mới, When nhìn đáy, Then có đúng một nút «Lưu liên hệ» rộng hết đáy, cùng cỡ với «Lưu căn» của Căn mới; When
  thoát bằng ×, Esc hay nút Lùi của trình duyệt, Then đã gõ thì hỏi, chưa gõ thì đóng ngay; When mất mạng lúc lưu, Then vẫn có «Thử lại»
  và chữ còn nguyên. Sửa một liên hệ đã có thì vẫn có «Thôi» và «Lưu».
- AC-5: Given bản nháp Liên hệ mới hay đang sửa một liên hệ, When bấm Ctrl+Enter hoặc Cmd+Enter ở bất kỳ ô nào, kể cả ô Ghi chú, Then lưu
  đúng một lần, như bấm nút lưu; Enter một mình không lưu; đang có câu hỏi «Bỏ thay đổi?» thì phím ấy không lưu gì.
- AC-6: Given số điện thoại đã hiện ở hồ sơ Liên hệ, When nhìn, Then số có màu chính và gạch chân, giống số chủ nhà ở hồ sơ căn, đọc được ở
  nền sáng và nền tối; bấm vẫn gọi đúng số ấy; số đang che thì không đổi.

## Hành vi đã ký bị đổi

| Hồ sơ đã ký | Câu đã ký | Đổi thành | Căn cứ |
| --- | --- | --- | --- |
| `so-chu-nha`, thiết kế mục 4 | Enter là «Lưu», Esc là «Thôi» | không đổi, nay mới làm | trang duyệt, «Những gì làm cùng» mục 1 |
| `so-chu-nha`, thiết kế mục 4 | lưu xong tiêu điểm về «Ghi chủ nhà» (viết khi chưa có việc sửa) | ghi mới: như đã ký; sửa: về «…» của chủ nhà ấy | máy định, xem Notes |
| `canh-mot-khoi-mot-kieu`, bài của phần Chủ nhà | Esc trong ô chủ nhà hỏi rồi đóng hồ sơ căn | hỏi rồi chỉ đóng ô chủ nhà | như trên |
| `canh-mot-khoi-mot-kieu`, bài «the two jobs side by side» | ghi mới và sửa mở cạnh nhau, việc này không bỏ chữ việc kia | mỗi lúc một việc | trang duyệt, mục 2 |
| `lien-he-tren-luoi`, bảng trạng thái | bản nháp có «Thôi» và «Lưu liên hệ» | bản nháp có một nút | trang duyệt, mục 3 |

## Coverage

Quét theo ma trận kiểm thử:

- Trục việc: ghi chủ nhà mới | sửa chủ nhà | liên hệ mới | sửa liên hệ | đọc số liên hệ [SUY-TỪ-REPO: src/modules/contacts/ui] [thước CE: mọi chỗ có nút lưu và mọi số bấm gọi trong hai tệp của hàng, đếm trên `f06082e15`]
- Trục cách làm: chuột | Enter | Ctrl/Cmd+Enter | Esc | × | Lùi [SUY-TỪ-REPO: design/patterns/ho-so-can.md] [thước CE: mọi lối rời và lối lưu của hồ sơ]
- Trục lúc: chưa gõ | đã gõ | đang lưu | lỗi | người khác vừa sửa | vừa mất quyền [SUY-TỪ-REPO: design/states.md] [thước CE: các trạng thái mã của hai phần đang có]
- Trục khổ: 1440 | 768 | 360 [SUY-TỪ-REPO: design/screen-sizes.json] [thước CE: hai bên mốc 768 mà cách xếp nút đổi]

Core: AC-1 tới AC-6. Later: phím lưu của Căn mới. Never: đưa chỗ lưu của sửa căn và ghi cuộc gọi lên đầu phần.

## Out of scope

- Phím lưu cho Căn mới.
- Chỗ lưu của sửa căn và ghi cuộc gọi: vẫn ở đáy hồ sơ.
- Chỗ của ô sửa khi căn có nhiều chủ nhà: vẫn nằm dưới cả danh sách, không ngay dưới dòng của người đang sửa, như trước hàng này.
- Giữ chữ khi hồ sơ bị dựng lại (NQ-E) và khi danh sách đọc lại (NQ-I).
- Đổi quyền, dữ liệu lưu, cửa API: không có.

## Vai × Màn

Không đổi quyền hay đường vào của vai nào. Ai ghi, sửa chủ nhà và liên hệ được hôm nay thì vẫn đúng những người ấy.

## Notes

- Ba điều máy định, trang duyệt không nói: đang lưu mà bấm Esc thì không làm gì (vẫn đóng được bằng ×); phím giữ lâu chỉ tính một lần;
  sửa xong thì tiêu điểm về «…» của chủ nhà ấy.
- Hồ sơ căn còn hai chỗ lưu: chủ nhà ở đầu phần, sửa căn ở đáy. Chủ kho đã thấy điều này khi chọn lối A.
- Trên điện thoại, căn nhiều chủ nhà thì ô sửa nằm dưới danh sách, có thể phải cuộn lên mới thấy «Lưu»; bấm Enter thì khỏi cuộn. Cũng đã nêu trên trang.
- Vào nhánh chính trước trưa 4/1/2027: hàng cho thuê CT-1 chờ cùng tệp.
- Trước lượt chấm, trọn bộ `make e2e` chưa chạy trên bản được chấm; chính lượt chấm chạy bộ ấy. Lượt chạy khan trước đó gồm mọi phép của hồ sơ,
  `make check`, bản dựng, và các tệp trình duyệt mở màn Liên hệ hay phần Chủ nhà, ở cả bốn khổ.
- Ngoài-1 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Nếu bấm giữ Enter ngay trên nút «Thôi» hoặc «Lưu» của phần Chủ nhà, ô ghi chủ nhà có thể tự mở lại hoặc menu «…» tự bật. — `src/modules/contacts/ui/owner-keys.ts`
- Ngoài-2 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Giữ Enter trên nút «Thôi» hay «Lưu» thì ngay sau khi ô đóng, phím còn giữ bấm luôn nút kế: ô ghi mới mở lại hoặc menu «…» bật ra. — `src/modules/contacts/ui/owner-keys.ts`
- Ngoài-3 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Người dùng hiện không gặp lỗi, nhưng chưa có phép kiểm nào giữ cho việc bấm Esc ở ô lời chào Zalo không đóng mất ô chủ nhà sau này. — `_acceptance/mot-cho-luu-lien-he-va-chu-nha/evals.yaml`
- Ngoài-4 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Người dùng không thấy gì khác; nhưng phép kiểm không thực sự bảo đảm rằng mọi hành vi cũ bị đổi đều đã được người duyệt liệt kê. — `_acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/old-cases.mjs`
- Ngoài-5 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Một số tổ hợp phím và nút khi lưu lỗi, khi người khác vừa sửa hay khi mất quyền chưa được thử tự động, nên nếu sau này hỏng thì có thể không ai hay. — `tests/mot-cho-luu/owner.test.tsx`
- Ngoài-6 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Hiện chưa thấy người dùng bị ảnh hưởng, nhưng nếu sau này bấm Esc ở ô lời chào Zalo làm đóng ô chủ nhà thì phép kiểm tự động không phát hiện. — `tests/mot-cho-luu/owner.test.tsx`
- Ngoài-7 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Trên điện thoại, nếu sau này hai nút «Thôi» và «Lưu» bị tách hàng hay bị cắt mép thì phép kiểm tự động vẫn báo đạt. — `tests/e2e/mot-cho-luu.spec.ts`
- Ngoài-8 (máy định tuyến 2027-01-01, đề xuất S4 known-limits): Phím lưu nhanh ở ô chọn loại liên hệ và ô người phụ trách chưa được thử tự động; nếu không chạy, người dùng vẫn lưu được bằng nút. — `tests/mot-cho-luu/contacts.test.tsx`
- Known limits — chọn ở Cổng Bằng chứng 2027-01-02:
  - Ngoài-1: Lúc ghi chủ nhà mới, có khi ô ghi trống tự mở lại ngay sau khi đóng, như bản trước hàng này. Đã bấm thử thật.
  - Ngoài-2: Lúc sửa chủ nhà, có khi menu của chủ nhà tự mở và số điện thoại hiện ra ngoài ý. Mới có từ hàng này. Chữ đã lưu không mất, không lưu hai lần, không gỡ chủ nhà. Đã bấm thử thật.
  - Ngoài-3: Chưa có phép kiểm bấm Esc ở ô lời chào Zalo thì ô chủ nhà vẫn ở lại.
  - Ngoài-4: Máy không so dòng giải thích của ca cũ bị đổi với bảng chủ kho đã duyệt.
  - Ngoài-5: Vài cặp phím và nút lúc lưu lỗi, lúc người khác vừa sửa và lúc mất quyền chưa được kiểm.
  - Ngoài-6: Cùng chỗ hở với Ngoài-3, do người soát khác nêu.
  - Ngoài-7: Trên điện thoại, máy chưa đo hai nút có bị cắt mép hay tách hàng không.
  - Ngoài-8: Phím lưu nhanh chưa được kiểm ở ô loại liên hệ và ô người phụ trách.
