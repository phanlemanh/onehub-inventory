---
schema_version: 1
feature: Đầu chủ thêm hay mở một căn và chỉ thấy các trường hợp với loại hình của căn ấy
slug: bo-truong-theo-loai-hinh
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: [inventory]
status: signed-off
design_doc: _acceptance/bo-truong-theo-loai-hinh/the-cong-1.md
approved_by: Phan Le Manh
approved_at: 2026-12-18
---

# Acceptance Contract: bo-truong-theo-loai-hinh


## Context

Hàng DT-7 của `docs/plan/lo-trinh.json`, đợt `dung-thu-1512`, mốc «Ra mắt» 21/12. Ô cơ hội
`_acceptance/bo-truong-theo-loai-hinh/opportunity.md` đã quyết «build» (chủ kho 18/12, «Ép cả 13 vào 21/12»). Issue #327
mục 2 và 3, chủ kho nêu 15/12: mọi loại hình dùng chung một bộ trường. Hôm nay bản nháp «Thêm căn» đọc toà, tầng, diện
tích, loại hình cho mọi căn; hồ sơ căn đọc loại căn, phòng ngủ, diện tích, tầng, hướng, toà, dự án, loại hình cho mọi căn,
kể cả nhà phố, và không đọc số tầng, hoàn thiện, vị trí lô, loại thấp tầng mà danh mục thấp tầng (NT-F, NT-G) đã có.
Hàng này cho bản nháp «Thêm căn» và hồ sơ căn đọc CÙNG một bộ trường theo loại hình mà DT-4 khai một lần trong mô hình.

Loại hình là thuộc tính «Loại hình» (`PropertySubType`) đã có: Căn hộ, Nhà phố, Biệt thự, Đất. «Thấp tầng» trong hợp đồng
này là Nhà phố và Biệt thự, theo luật `low-rise-type-sub-type` của `ontology/entities/Unit.yaml`.

Source input: hàng DT-7 của `docs/plan/lo-trinh.json` · issue #327 mục 3 · `opportunity.md` của hồ sơ · khai báo bộ
trường theo loại hình của DT-4 (chưa có).

## Criteria

- AC-1: Given mô hình khai bộ trường của từng loại hình một lần (theo DT-4), When mở bản nháp «Thêm căn» và hồ sơ căn
  (đọc và sửa) của cùng một căn ở mỗi loại hình, Then hai màn hiện đúng các trường của bộ ấy theo cùng thứ tự; trong `src/`
  không còn danh sách trường thứ hai cho hai màn này; đổi bộ trường của một loại hình trong khai báo thì cả hai màn đổi theo
  mà không sửa tệp giao diện nào.
- AC-2: Given danh mục mẫu có căn hộ và căn thấp tầng (nhà phố, biệt thự), When Đầu chủ mở hồ sơ của mỗi căn và chọn mỗi
  căn trong bản nháp «Thêm căn», Then căn hộ không hiện trường nào chỉ của thấp tầng (Số tầng, Hoàn thiện, Vị trí lô, Loại
  thấp tầng), căn thấp tầng không hiện trường nào chỉ của căn hộ (Tầng, Trục và các trường DT-4 khai chỉ cho căn hộ), và mỗi
  trường thấp tầng hiện giá trị danh mục của căn ấy; ở 360, 414, 1024, 1440, nền sáng và tối. Chữ của toà ở căn thấp tầng
  theo Hỏi-6.
- AC-3: Given một căn mà máy biết dự án hay dãy — căn của danh mục, hay căn chờ khớp đã có dự án hoặc gõ đúng tên một
  dãy của dự án ấy — When căn được chọn trong bản nháp hay hồ sơ của nó mở, Then «Loại hình» đã có giá trị mà người không
  phải gõ: của chính căn trong danh mục, hoặc loại hình chung của mọi căn trong dãy ấy, rồi của dự án ấy, theo luật của
  Hỏi-4; dòng ấy nói nguồn theo Hỏi-4; khi các căn trong dãy và dự án không cùng một loại hình thì «Loại hình» để trống.
- AC-4 (cross-layer): Given «Loại hình» máy đã điền, When Đầu chủ chọn loại hình khác trong bản nháp rồi «Lưu căn», hoặc
  trong hồ sơ ở trạng thái sửa rồi «Lưu», Then bộ trường đổi ngay theo loại mới trước khi lưu; sau khi lưu và tải lại,
  lần chào mang loại hình ấy là giá trị riêng nguồn «Sàn gõ», danh mục dùng chung không đổi dòng nào, và «Lấy lại danh
  mục» đưa về loại hình máy điền như luật của hàng 3h.
- AC-5 (cross-layer): Given Đầu chủ đã nhập giá trị (diện tích, tầng, hướng…) trong bản nháp, hay lần chào đã có giá trị
  riêng, When đổi loại hình qua lại (Căn hộ → Nhà phố → Căn hộ, Căn hộ → chưa rõ → Căn hộ), Then trường có ở cả hai loại
  giữ nguyên giá trị suốt lượt đổi; trường bị ẩn giữ giá trị và hiện lại đúng giá trị ấy khi đổi về; đọc lại từ cơ sở dữ
  liệu, không giá trị riêng nào của lần chào mất đi vì một lần đổi loại hình; khi «Lưu căn» trong bản nháp thì trường đang
  ẩn theo Hỏi-2.
- AC-6 (cross-layer): Given căn chờ khớp tạo tay mà máy không đoán được loại hình, và lần chào đã có trước hàng này không
  mang loại hình, When Đầu chủ «Lưu căn» mà không chọn loại hình rồi mở hồ sơ của nó, Then lưu được như hôm nay (lần chào
  mới «Chưa đủ để rao»), hồ sơ mở không lỗi, hiện bộ trường của căn chưa rõ loại hình theo Hỏi-3 với «Loại hình» trống và
  chọn được loại hình ngay ở đó; Bảng hàng có dòng của căn ấy như hôm nay.
- AC-7: Given căn của mỗi loại hình và căn chưa rõ loại hình, với ma trận viết trước «phần đã có / phần cần» cho từng
  loại, When hồ sơ hiện «Mức đủ thông tin» và chế độ Gọi hiện phần còn thiếu, Then số đếm và danh sách phần thiếu tính
  theo bộ trường của loại ấy theo Hỏi-1, cùng một luật ở mọi chỗ hồ sơ đếm; bấm một phần thiếu thì tới đúng trường ấy;
  đổi loại hình thì mức đủ đếm lại ngay.
- AC-8: Given các màn và đường đã có chạm căn (Bảng hàng với các cột hôm nay, dòng thêm căn cuối bảng, dán từ Sheet, Nạp
  tệp, chép cho khách, «Gắn sang căn khác»), When hàng này xong, Then chúng làm như trước; bài cũ của hàng 3b, 3h, 12, 12b
  và NT-G xanh — bài cũ chỉ được đổi ở chỗ đếm mức đủ theo Hỏi-1, mỗi bài đổi ghi ở Notes; Đầu khách và Quản trị sàn thấy
  bộ trường như Đầu chủ; quyền sửa giữ như hôm nay: Đầu khách có `updateListing` nên đổi được loại hình và giá trị ấy được
  ghi, Quản trị sàn không có nên không sửa được (cửa sửa trả 403); axe không có lỗi nặng mới ở bốn khổ, sáng và tối;
  không nhãn nào viết cứng trong `src/`.

## Vai × Màn

Hàng này không đổi vai nào vào màn nào; khối ghi ai gặp phần đổi trên màn mà hợp đồng chạm.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — bản nháp «Thêm căn» và hồ sơ căn theo loại hình, đổi được loại hình (AC-1…8) | được — xem bộ trường theo loại hình, đổi được loại hình như quyền `updateListing` hôm nay (AC-1, AC-2, AC-7, AC-8) | được — như Đầu chủ (AC-1…8) | được — xem như Đầu khách khi vai mở Bảng hàng (AC-2, AC-7) |

## Coverage

Quét Zwicky bằng tay trên sáu trục; ô «sau» và «không» ở Out of scope.

- Trục loại hình: Căn hộ · Nhà phố · Biệt thự · Đất · chưa rõ [thước CE: bốn giá trị `PropertySubType` của
  `ontology/entities/Unit.yaml` và căn không có giá trị] → AC-2, AC-6, AC-7. Đất chỉ hiện bộ trường DT-4 khai, không thêm
  trường mới (DT-8, DTH2, DTH3).
- Trục căn biết tới đâu: căn của danh mục · căn chờ khớp đã khớp · căn chờ có dự án · căn chờ gõ đúng tên dãy · căn chờ
  không dự án [thước CE: bốn hàng A của issue #327] → AC-3, AC-6.
- Trục nguồn loại hình: danh mục · máy điền theo dãy · máy điền theo dự án · Sàn gõ · Nhập từ tệp · không có → AC-3, AC-4,
  AC-6.
- Trục màn và trạng thái: bản nháp · hồ sơ đọc · hồ sơ sửa · chế độ Gọi (phần còn thiếu) → AC-1, AC-4, AC-5, AC-7.
- Trục đổi loại hình: trong bản nháp · trong hồ sơ · đổi qua lại · đổi sang chưa rõ → AC-4, AC-5.
- Trục khổ và nền: 360 · 414 · 1024 · 1440 × sáng · tối → AC-2, AC-8.
- Trục vai: Đầu chủ · Trưởng nhóm · Đầu khách · Quản trị sàn → AC-8, khối Vai × Màn.

## Đường đo

Ngưỡng sống của `opportunity.md` là chính câu `bat_khi`; mỗi vế một bài đỏ khi phá:

- Thước: hai màn đọc cùng một bộ trường từ mô hình · số từ: E1 · bảo đảm bởi: AC-1
- Thước: căn hộ không hiện trường thấp tầng và ngược lại · số từ: E2, E10 · bảo đảm bởi: AC-2
- Thước: máy điền loại hình khi biết dự án hay dãy · số từ: E3 · bảo đảm bởi: AC-3
- Thước: người sửa được loại hình · số từ: E4, E5 · bảo đảm bởi: AC-4
- Thước: đổi loại hình không mất giá trị · số từ: E6, E7 · bảo đảm bởi: AC-5
- Thước: căn chưa rõ loại hình vẫn thêm và mở được · số từ: E8 · bảo đảm bởi: AC-6
- Thước: mức đủ tính theo bộ trường của loại · số từ: E9 · bảo đảm bởi: AC-7
- bỏ đường-đo phần UAT — UAT một lần khi hết lộ trình MVP, như các hàng BH và DT khác (entry d-… khi mở hồ sơ thật)

## Out of scope

- OOS-1 — Trường đất và đường của căn thấp tầng (diện tích đất, diện tích xây dựng, mặt tiền, chiều sâu, hình dạng lô,
  loại đường, độ rộng, số mặt thoáng): hàng DT-8 `dat-va-duong-thap-tang`, cần migration. Hàng này chỉ chừa chỗ để bộ
  trường thấp tầng của DT-4 nhận chúng.
- OOS-2 — Khai bộ trường của từng loại hình, tên hiển thị của khái niệm mới, đổi nghĩa «Mức đủ thông tin» trong từ điển:
  hàng DT-4 `khai-niem-dat-duong-dia-chi` (ontology). Hàng này đọc khai báo ấy, không tự đặt.
- OOS-3 — Cột Loại hình, Tầng, Hướng trên Bảng hàng, cột theo loại hình, sửa trên ô: hàng 3i `bang-hang-du-cot`.
- OOS-4 — Giá trị riêng của sàn cho bốn trường thấp tầng (Số tầng, Hoàn thiện, Vị trí lô, Loại thấp tầng) và lưu loại
  hình máy điền với nguồn «Máy bổ sung»: cần cột mới trên bảng lần chào, của hàng NT-D. Ở hàng này bốn trường ấy chỉ đọc
  từ danh mục (theo Hỏi-5).
- OOS-5 — Ô tìm «Căn», chọn hay gõ dự án, dự án chờ khớp, tạo căn tay theo dự án → dãy → căn: hàng DT-6 và DT-5.
- OOS-6 — Đưa loại hàng của tệp vào từng căn khi nạp tệp: hàng NT-D.
- OOS-7 — Sàn tự định bộ trường riêng cho loại hình: ngoài rào ADR-0018.
- OOS-8 — Trang khách và «Chép cho khách»: không đổi.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-20:
  - Ngoài-1: Người dùng vẫn thấy loại hình được điền đúng theo dãy. Chỉ có lời mô tả luật trong mô hình nghiệp vụ gọi nhầm là «Trục», nên người đọc mô hình sau này có thể hiểu sai căn cứ của việc đoán.
  - Ngoài-2: Người dùng không thấy khác biệt: loại hình vẫn được điền như hợp đồng nói. Luật chỉ nằm ở chỗ khác với nơi quản lý căn trong mã nguồn, nên sau này người sửa có thể khó tìm.
  - Ngoài-3: Hiện nay hai nơi so tên dãy cho kết quả giống nhau nên người dùng không thấy lỗi. Nếu sau này một nơi đổi cách so mà nơi kia không đổi, máy có thể đoán loại hình không khớp với việc khớp căn chờ.
  - Ngoài-4: Hôm nay chữ trên nhãn «Còn thiếu» và chữ ở phần căn đang giống nhau. Khi thêm trường mới sau này, hai nơi có thể gọi cùng một trường bằng hai từ khác nhau.
  - Ngoài-5: Một căn có loại hình riêng là Đất nhưng vẫn mang kiểu bất động sản Nhà ở có thể lọt qua bài kiểm mà không bị báo. Người dùng có thể thấy giá trị lệch nhau ở nơi khác dùng kiểu này.
  - Ngoài-6: Nếu Bảng hàng của sàn không hiện căn chưa rõ loại hình, bài kiểm vẫn có thể báo xanh. Người dùng khi đó sẽ không thấy dòng của căn vừa thêm.
- Phụ thuộc: DT-4 phải vào nhánh chính trước khi hàng này mở S3. DT-4 là nơi duy nhất của bộ trường theo loại hình: hằng
  `UNIT_FIELD_SETS` (Hỏi-2 của DT-4). Hàng này DÙNG hằng ấy, không định nghĩa lại bộ trường nào. Hàng này không có migration.
- Giả định về DT-4, CHƯA chốt — Hỏi-7 của thẻ Cổng Phạm vi, chủ kho trả lời; máy không tự chốt. Theo thiết kế DT-4 đang
  soạn ở dãy U (18/12): ba loại con `Apartment`, `LowRise`, `Land` của `Unit`, hằng `UNIT_FIELD_SETS` sinh vào
  `src/generated/display.ts` bởi `tools/design_codegen.py`; phần chung `buildingName`, `unitNumber`, `propertyType`,
  `propertySubType`, `livingArea`, `directionFaces`; căn chưa rõ loại hình không thuộc loại nào, chỉ có phần chung. Các
  trường đất và đường DT-4 khai cho `LowRise` và `Land` ở hàng này chỉ đọc từ danh mục và chỉ hiện khi có giá trị (OOS-1).
  DT-4 chốt khác ở danh sách trường → hàng này theo bộ đã chốt, báo một dòng; khác cách khai → trình lại Cổng Phạm vi.
- Hàng này đổi lại quyết định chủ kho 10/12 «bộ trường chung» cho đợt ra mắt (`_acceptance/nap-tep-khai-niem-moi/decisions.jsonl`
  dòng `d-20261210T084343Z-36`); lộ trình 18/12 đưa DT-7 vào mốc 21/12. Thẻ Cổng Phạm vi nêu điều này ở Hỏi-7, lối khác
  «giữ bộ trường chung» khớp với Hỏi-2 của DT-4.
- Hạng T3 (giám sát 18/12, sau khi NT-G xác nhận DT-4 không mang hai luật này): hàng này tự khai trong `ontology/`
  (a) phần nào của bộ trường được đếm vào «Mức đủ thông tin» theo loại hình — nghĩa mới của `Completeness`
  (`ontology/glossary/Completeness.md`, `ontology/glossary.md`); (b) luật máy đoán loại hình theo căn danh mục, rồi dãy,
  rồi dự án (`ontology/entities/Listing.yaml` hoặc `Unit.yaml`). Thay đổi `ontology/` là đổi nghĩa nghiệp vụ: PR phải nêu ra,
  và hàng có thêm Cổng 1.5 (duyệt kế hoạch).
- Luật sản phẩm: SP-1 chạm qua đường ghi cũ (cửa thêm `POST /api/v1/listings` và cửa sửa lần chào), không cửa ghi mới, không
  bảng mới; SP-3 và SP-4 không chạm.
- Bản nháp «Thêm căn» nhận thêm ô theo Hỏi-5: thân của cửa thêm (`AddListingBodySchema`) mở rộng, giá trị đi cùng một
  giao dịch với lần chào mới, nguồn «Sàn gõ».
- Chạy lần lượt với DT-6 (cùng màn Thêm căn), BH-1, BH-2, BH-4, BH-5, 18d và các hàng DT khác cùng vùng
  `src/modules/listings/**`; không song song.
- Nhãn: không cần nhãn mới nếu Hỏi-4 chọn «Theo danh mục» và Hỏi-6 dùng chữ thay thế «Dãy» đã có của khái niệm Toà. Nhãn
  mới có thể cần: một nguồn cho «máy điền theo dãy hay dự án» nếu chủ kho chọn chữ riêng ở Hỏi-4; câu cho trường bị ẩn khi
  lưu nếu Hỏi-2 chọn báo trước khi lưu. Mỗi nhãn mới ≤ 17 ký tự, vào `ontology/labels.yaml` (DT-4 hoặc vùng được cấp).
- Bài cũ đổi theo Hỏi-1 (AC-8, E12). Chỉ đổi chỗ đếm mức đủ. Dòng cũ là số dòng trên gốc của hàng
  (`0beff2993`). Căn không đưa vào thì không rõ loại hình, nên «Loại hình» là phần thứ sáu còn thiếu, đứng đầu danh sách phần thiếu (Hỏi-3). Căn hộ đủ trường
  đếm 9/9.

  | Tệp | Dòng cũ | Cũ | Mới |
  | --- | --- | --- | --- |
  | `tests/ghi-cuoc-goi-luat.test.ts` | 120 | đầu Gọi có mốc: thiếu `financing` | thiếu `propertySubType`, `financing` (Loại hình đầu, Hỏi-3); từ S4 lượt 5 kèm mẫu số `need: 6` ở cả hai ca, vì đầu Gọi đọc «have/need» như hồ sơ (AC-7) |
  | `tests/ghi-cuoc-goi-luat.test.ts` | 123 | đầu Gọi không mốc: thiếu năm phần | thiếu `propertySubType` rồi năm phần |
  | `tests/ho-so-du-thong-tin.test.ts` | 324 | 32 tổ hợp: cần 5, có `5 - thiếu` | thêm `propertySubType` vào đầu phần thiếu; cần 6, có `6 - thiếu` |
  | `tests/ho-so-du-thong-tin.test.tsx` | 12 | nhập `completeness` | nhập thêm `isListingPart`, `MISSING_PART_CONCEPT` để gọi tên phần thiếu của căn |
  | `tests/ho-so-du-thong-tin.test.tsx` | 311 | `completeness(lần chào)` | `completeness(lần chào, căn)` |
  | `tests/ho-so-du-thong-tin.test.tsx` | 315, 321, 327 | mẫu số cố định 5 | mẫu số `c.need` |
  | `tests/ho-so-du-thong-tin.test.tsx` | 332 | tên phần thiếu lấy từ năm nhãn của lần chào | thêm nhãn trường căn qua `label` |
  | `tests/sua-thong-tin-can.test.tsx` | 396 | `completeness(lần chào)` | `completeness(lần chào, căn)` |
  | `tests/e2e/ho-so-can.spec.ts` | 1045 | thẻ căn trên điện thoại có 8 trường | 9 trường: bộ trường căn hộ theo AC-1 thêm «Trục» |
  | `tests/e2e/ho-so-can-khuon.moc.json` (bản chuẩn của E3) | `listing-completeness`, `listing-unit` của tám khổ | «Mức đủ thông tin 3/5», phần căn theo thứ tự cũ | «7/9» (Hỏi-1), phần căn theo thứ tự mô hình (AC-1), cao thêm 28 px; mọi phần khác giữ nguyên |
  | `tests/e2e/ho-so-du-thong-tin.spec.ts` | 48 | lần chào thiếu phần tìm bằng `completeness(lần chào)` | `completeness(lần chào, căn)`: căn không đưa vào thì thiếu Loại hình, mọi lần chào đều «thiếu» |
  | `tests/tin-rao-giu-gia-tri-rieng.test.tsx` | 629 | `completeness(lần chào)` | `completeness(lần chào, căn)` |
  | `tests/tin-rao-giu-gia-tri-rieng.test.tsx` | 640, 644 | căn hộ đủ: «Đủ thông tin · 5/5» | «Đủ thông tin · 9/9» |
  | `tests/ho-so-du-thong-tin.test.tsx` | 311 | đếm trên căn của danh mục | đếm trên căn như hồ sơ hiện: giá trị riêng thắng danh mục (3h) |
  | `tests/e2e-db/them-can-ban-nhap.ts` | 81, 84 | `chooseSole` chờ dòng chỉ đọc «Tầng» của căn đã chọn | chờ ô «Tầng» của căn đã chọn: Hỏi-5 (a) cho bản nháp nhập Loại hình và giá trị căn, bám danh mục tới khi gõ |
  | `tests/e2e-db/them-can.spec.ts` | 193–195 | dòng chỉ đọc «Tầng», «Diện tích», «Loại hình» mang giá trị danh mục | ô của chúng mang đúng giá trị ấy khi chưa gõ: chữ gợi ý của ô, «Theo danh mục · Căn hộ» của ô chọn (Hỏi-5) |
  | `tests/e2e-db/them-can.spec.ts` | 793, 1348 | gõ mã ba toà: không có dòng «Tầng» | không có ô «Tầng»: chưa căn nào được chọn (Hỏi-5) |
  | `tests/e2e-db/them-can.spec.ts` | 831, 1342 | chọn một căn: dòng «Tầng» hiện | ô «Tầng» hiện (Hỏi-5) |
  | `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts` | 36, 1343 | mã căn đã xoá vẫn chỉ đúng căn: dòng «Tầng» hiện | ô «Tầng» hiện (Hỏi-5) |
- E1 đo `unitNumber` ở đầu hồ sơ, không ở phần căn (giám sát 18/12, sổ S3): phần căn của hồ sơ hiện đủ trường của bộ trừ
  mã căn, đúng thứ tự mô hình; mã căn xuất hiện đúng một lần trong hồ sơ, ở dòng «toà · mã căn» của đầu hồ sơ, giữ quyết
  định 3h «mã căn không nói hai lần». Bài 3h không đổi.
- E1 xếp mọi trường của bộ vào đúng một nhóm (giám sát 18/12, sổ S3): hiện ở phần căn theo thứ tự mô hình; mã căn ở đầu
  hồ sơ; ẩn theo quyết định DT-4 `d-20261218T050416Z-11` (mặt tiền, chiều sâu, độ rộng đường khai `display: none` tới khi
  DT-8 thêm kiểu mét, rồi tự hiện); `propertyType` suy ra từ Loại hình, không có ô trên màn và giá trị khớp Loại hình.
  Không thêm nhãn mới.
- Bài cũ đổi theo thứ tự của AC-1 (giám sát 18/12, sổ S3). Chỉ đổi mảng thứ tự; mọi nhãn, mọi giá trị và đủ mười ô vẫn
  được soát. Dòng cũ là số dòng trên gốc của hàng (`0beff2993`).

  | Tệp | Dòng cũ | Cũ | Mới |
  | --- | --- | --- | --- |
  | `tests/ho-so-du-thong-tin.test.tsx` (3b E3) | 102–110, 130–138 | Loại căn, Diện tích, Tầng, Hướng, Toà, Dự án, Loại hình | Loại căn, Toà, Loại hình, Diện tích, Hướng, Tầng, Trục, Dự án |
  | `tests/sua-ca-ho-so.test.tsx` (3g E5) | 209–220 | giá, phòng ngủ, diện tích, tầng, hướng, loại hình, rồi bốn phần lần chào | giá, loại hình, diện tích, hướng, tầng, phòng ngủ, rồi bốn phần lần chào |
- Hai bài cơ sở dữ liệu cũ của hàng 12 thêm khoá theo kiểu trên dây của kết quả tìm căn (sổ S3, AC-2). Chỉ thêm dòng,
  không xoá dòng nào; phép chặn khoá lạ vẫn chạy trên mọi khoá.

  | Tệp | Dòng cũ | Cũ | Mới |
  | --- | --- | --- | --- |
  | `tests/db/them-can.db.test.ts` | sau `propertySubType: true` của `FOUND_KEYS` | 18 khoá | thêm 16 khoá theo loại (`propertyType` … `streetNumber`) |
  | `tests/db/them-can-tren-luoi.db.test.ts` | sau `propertySubType: true` của `NEAR_KEYS` | các khoá của `NearUnit` | thêm cùng 16 khoá |
- Bài cũ E3 của hàng 3h bỏ bước đổi Loại hình (CI của PR #382, 20/12, giám sát duyệt cách (c), luật 31). Bài đổi
  Loại hình sang nhà phố và gõ tầng «15A» trong một lần lưu; theo AC-6 nhà phố không có ô Tầng nên tầng không gửi. Mọi
  căn mẫu là căn hộ và chỉ căn hộ có ô Tầng, nên không còn cách gửi cả Loại hình mới lẫn tầng trong một lần. Bài giữ:
  một lần gửi, «07» bị chặn, «15A» được lưu và hiện, Hoàn tác trả hết. Luật «đổi loại hình thì trường ẩn không gửi»
  đo ở E9. Làn ghim chạy `DATABASE_URL=` rỗng nên không chạy e2e-db; CI bắt được bài cũ này. Dòng cũ là số dòng trên
  gốc `eb6aa942e`.

  | Tệp | Dòng cũ | Cũ | Mới |
  | --- | --- | --- | --- |
  | `tests/e2e-db/tin-rao-gia-tri-rieng.spec.ts` | 150 | tên ca: «sends the five values once … undo puts all five back» | «sends the four values it changed once … undo puts them all back» |
  | `tests/e2e-db/tin-rao-gia-tri-rieng.spec.ts` | 170–171, 181 | chọn Loại hình nhà phố; bản gửi có `propertySubType: "Townhouse"` | bỏ bước chọn và khoá ấy; bản gửi có bốn giá trị, giữ `floor: "15A"` |
