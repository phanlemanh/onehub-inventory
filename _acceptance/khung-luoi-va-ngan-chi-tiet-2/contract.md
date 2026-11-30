---
schema_version: 1
feature: Đầu chủ mở hồ sơ căn và thấy các phần theo một thứ tự cố định, nút đúng chỗ và đúng kiểu, dù bốn hàng 3c, 19b, 12, 15 thêm phần vào hồ sơ vào bốn lúc khác nhau — khuôn hồ sơ căn và các câu nút còn mở của VP10
slug: khung-luoi-va-ngan-chi-tiet-2
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
approved_by: Manh Phan
approved_at: 2026-11-29T07:28:43Z
design_doc: _acceptance/khung-luoi-va-ngan-chi-tiet-2/design.md
---

# Acceptance Contract: khung-luoi-va-ngan-chi-tiet-2

## Context

Bốn hàng đang mở song song (3c «Lịch sử của căn», 19b «Lịch sử mức Thuế phí», 12 «Thêm căn», 15 «Ảnh và Sẵn sàng bán»)
cùng thêm vào hồ sơ căn, mà kho chưa có khuôn cho phần màn ấy. Chủ kho quyết «Chuẩn hoá đi trước» (G-2911-42): hàng này
làm tệp họ hồ sơ căn, các khe có tên trong mã thật và một ảnh gộp; bốn hàng sau mỗi hàng chỉ điền một tệp khe của mình.
Mười câu nút còn lại của VP10 ((a)–(f), Hỏi-7…10) chủ kho đã trả lời ở Cổng Phạm vi lát 1 ngày 27/11/2026 («duyệt»,
`khung-luoi-va-ngan-chi-tiet#d-20261127T090502Z-29`); lát này ghi cả mười thành luật trong sổ hành vi và dựng phần chạm hồ
sơ căn — (a) một nút chính trong ngăn, (f) tiêu điểm vào tên căn; phần chạm lưới và đầu màn (D1, D2, D4, (c), (e), Hỏi-8,
Hỏi-9) dựng ở lát `khung-luoi-va-ngan-chi-tiet-3` (cách cắt ở `design.md`). Người dùng là nhân viên sàn trên máy tính và điện thoại.

Source input: sổ đợt `dieu-phoi-nen` (G-2711-14…21, G-2911-39…42), bản nháp tệp họ và ảnh gộp của phiên 3c, hợp đồng của
bốn hàng, lát 1 `khung-luoi-va-ngan-chi-tiet`.

## Criteria

- AC-1: Given `design/patterns/ho-so-can.md`, When bộ đọc bản đồ khuôn và `make check` đọc nó, Then tệp nhận đúng một
  nhóm `ho-so-can` với khuôn `RecordPanel`, bảng thứ tự đủ mười phần và hai chỗ (đầu, đáy) theo lời chủ kho ở Hỏi-1, mỗi
  phần ghi khe và hàng điền, mục khe ghi luật nút đầu phần trên điện thoại (Hỏi-2) và luật một nút chính (câu (a) đã chốt); sổ màn `design/screens/inventory.yaml` mang bảy trạng
  thái của hồ sơ căn ở bảng trạng thái của `design.md` (lệnh so sổ màn không còn câu đỏ); kiểm bản đồ khuôn và kiểm kho đều
  xanh.
- AC-2: Given hồ sơ căn ở 1440 và 360 với MỌI khe được điền bằng một phần đứng thay ở trang thử `/proto/ho-so-can` (trang
  thử không có ở bản thật), When đọc thứ tự các
  phần trên màn, Then thứ tự `data-slot` trùng bảng thứ tự của tệp họ (bài đọc bảng từ tệp, không chép số); đảo hai khe
  trong danh sách thứ tự của mã thì bài đỏ gọi tên hai khe.
- AC-3: Given hồ sơ căn khi chưa hàng nào điền khe, When mở ở 360, 414, 1024, 1440, sáng và tối, Then danh sách phần, chữ
  và chiều cao từng phần bằng bản trên main (lệch ≤ 1 px): khe rỗng không để tiêu đề, vạch hay khoảng trống nào.
- AC-4: Given tám tệp khe dưới `src/modules/listings/ui/record-parts/`, When đối chiếu với bảng thứ tự, Then mỗi khe của
  hàng 15, 19b, 3c, 12 và sổ chủ nhà có đúng một tệp riêng mang tên hàng điền; khung hồ sơ chỉ nhập khe qua danh sách thứ
  tự và không chứa nội dung của hàng nào; điền một khe bằng cách sửa riêng tệp của nó thì phần hiện đúng chỗ mà không tệp
  khung nào đổi. (cross-layer)
- AC-5: Given đầu hồ sơ căn, When mở hồ sơ bằng bàn phím hay chuột, và khi vai đang xem có hay không có việc của cả bản ghi
  (phần đứng thay «Gắn sang căn khác»), Then tiêu điểm vào tên căn ở đầu hồ sơ (không vào «Chép đường dẫn»; câu (f)); có
  việc: «…» đứng trước «Chép đường dẫn», tên đọc «Việc với <mã căn>», mở thì thấy việc; không việc: không có «…»; ở 320 và
  360 đầu hồ sơ vẫn một dòng, «…» ≥ 44 px; ở 1440 cao 28 px.
- AC-6: Given đầu phần 5 «Căn» và phần 6 «Lần chào đang mở» mỗi phần có hai nút (phần 6: phần đứng thay «Đã xác nhận với
  chủ nhà» và «Sửa»; phần 5: «Sửa» và «Báo sai thông tin») và đầu phần 4 có đúng một nút (phần đứng thay «Sẵn sàng bán»), When
  mở ở 360, 414, 1024, 1440, Then theo lối chủ kho chọn ở Hỏi-2 — luật đếm số nút, không xét chữ có vừa hay không (khuyên X:
  dưới 768 px phần có từ hai nút thì mọi nút xuống một hàng ngay dưới tên phần, mỗi nút ≥ 44 px, tên phần một dòng; phần một
  nút giữ nút cạnh tên; từ 768 px mọi nút cùng dòng tên phần).
- AC-7: Given hồ sơ căn với mọi khe nút được điền, xem bằng vai Trưởng nhóm (thấy cả «Sẵn sàng bán» lẫn «Hỏi đầu chủ»), When
  đếm nút xanh đặc thấy được trong ngăn ở 360 và 1440, Then đúng một nút — nút đáy; mọi nút đầu phần là nút viền (câu (a)
  đã chốt: «mỗi khung nhìn một nút chính, ngăn là khung nhìn riêng»); xem bằng Đầu chủ giữ căn thì ngăn không có nút xanh
  đặc nào và không có thanh đáy; một khe nút trao mô tả việc đòi «nút đặc» thì khung vẫn vẽ nút viền.
- AC-8: Given khe ảnh đầu hồ sơ được điền bằng một ảnh đứng thay, When mở ở 360 và 1440, Then ảnh đứng trên phần tóm tắt;
  ở 360 ảnh tràn hết bề ngang hồ sơ (không lề hai bên), ở 1440 ảnh nằm trong lề của thân; khe rỗng thì phần tóm tắt đứng
  đầu như hôm nay.
- AC-9: Given `design/behaviors.md`, `design/patterns/ho-so-can.md` và `design.md`, When đặt cạnh
  lời chủ kho ngày 27/11 (mười câu nút) và lời ở Cổng Phạm vi này (Hỏi-1, Hỏi-2), Then mỗi lời có một dòng luật với nguyên
  văn và ngày; điều lát 3 mới dựng ghi rõ «dựng ở lát 3»; không câu nào bị hỏi lại hay đổi nghĩa; không thêm việc chủ kho
  không bảo. (judgment)
- AC-10: Given cây sau vòng này, When chạy `make check`, bộ bài trình duyệt chung ở bốn khổ sáng và tối và bộ có đăng nhập
  trên Postgres, Then tất cả xanh, axe không lỗi serious hay critical, và không tệp nào dưới `src/components/ui` hay
  `src/components/reui` đổi.
- AC-11: Given hồ sơ căn đã dựng theo khuôn `ho-so-can`, When một hàng thêm một phần thẳng vào tệp khung
  (`listing-record-full.tsx`) thay vì vào tệp khe của mình, Then bước chấm khuôn của kho đỏ và gọi tên phần dựng ngoài khe;
  cây dựng đúng khuôn thì bước ấy xanh.

## Coverage

Thước đối chiếu: mười phần và hai chỗ của bảng thứ tự, ba luật nút (khe «…», hai nút đầu phần, một nút chính), bốn khổ, hai
giao diện, hai tình trạng của khe (rỗng, đã điền), các vai thấy nút khác nhau.

- Trục phần và chỗ: thứ tự (AC-1, AC-2) | khe rỗng (AC-3) | một tệp một khe (AC-4) | đầu «…» (AC-5) | đầu phần (AC-6) |
  đáy và nút chính (AC-7) | ảnh đầu (AC-8).
- Trục khổ: 320 (AC-5) | 360 | 414 (AC-3, AC-6) | 1024 (AC-3, AC-6) | 1440.
- Trục giao diện: sáng | tối (AC-3, AC-10).
- Trục tình trạng khe: rỗng (AC-3, AC-5, AC-8) | đã điền bằng phần đứng thay (AC-2, AC-4..AC-8).
- Trục vai: có việc «…» / không (AC-5) | Trưởng nhóm thấy hai nút (AC-7) | Đầu chủ giữ căn không có nút đáy (AC-7).
- Trục giữ khuôn: phần dựng ngoài khe thì bước chấm khuôn đỏ (AC-11).
- Trục ghi lời: mười câu nút 27/11 + Hỏi-1, Hỏi-2 của cổng này (AC-9).
- Trục tiêu điểm: mở bằng bàn phím | chuột (AC-5).
- Later: dựng D1, D2, D4, (c), (e), Hỏi-8, Hỏi-9 — lát `khung-luoi-va-ngan-chi-tiet-3`; máy giữ nút ở mọi màn — VP12
  `may-giu-nut`.
- Never (trong hàng này): nội dung của bốn hàng (ảnh, Về tay, lịch sử, Sẵn sàng bán, Gắn sang căn khác) — mỗi hàng điền khe
  của mình.

### Bảng thao tác của từng thứ trên hồ sơ căn

| Thứ người dùng thấy | Thêm | Xem | Sửa | Xoá / Gỡ | Việc riêng |
| ------------------- | ---- | --- | --- | -------- | ---------- |
| Lần chào (tin) | hàng 12 (hộp «Thêm căn» ở đầu màn) | có — hồ sơ | có — «Sửa» đầu phần 6 (3g) | không có nút — đổi trạng thái «Đã rút» (luật đã ký 3b, ADR 0016) | «Gắn sang căn khác» — 12, khe «…» |
| Thuộc tính căn | — (theo Danh bạ / căn chờ, 12) | có — phần 5 | có — «Sửa» phần 5 (3h) | «lấy lại theo Danh bạ» (3h) | «Báo sai thông tin» (3e) |
| Ảnh | hàng 15 | hàng 15 | hàng 15 (đặt bìa, chuyển ngăn) | hàng 15 («Gỡ ảnh») | — |
| Xác nhận với chủ nhà | hàng 3c (nút ở phần 6) | có — phần 4 | — (ghi lại = bấm lần nữa) | không — sổ chỉ thêm (3c AC-1) | — |
| Sẵn sàng bán / «Còn thiếu» | — | có — phần 4 | hàng 15 (nút ở phần 4) | — | — |
| Về tay theo mức | — | hàng 19b (phần 3) | ở màn Tuỳ chỉnh của sàn (19, 19b) | — | — |
| Việc trong lịch sử | máy ghi (3c) | hàng 3c (phần 10) | không — sổ chỉ thêm (3c AC-1) | không — sổ chỉ thêm (3c AC-1) | — |
| Chủ nhà | hàng sau (sổ chủ nhà) | hàng sau | hàng sau | hàng sau | — |

Hàng này không thêm thao tác nào; mọi ô «không» trỏ luật đã ký ở hàng ghi trong ngoặc.

## Out of scope

- Nội dung của bốn hàng 3c, 19b, 12, 15 — hàng này chỉ dựng khe rỗng và phần đứng thay ở trang thử (ai quyết: chủ kho,
  G-2911-42 «Chuẩn hoá đi trước»).
- Dựng D1, D2, D4, (c), (e), Hỏi-8, Hỏi-9 — lát `khung-luoi-va-ngan-chi-tiet-3`; lời chủ kho đã có, chỉ chưa dựng (ai quyết:
  máy cắt theo trần 12 tiêu chí; chủ kho duyệt cách cắt ở Cổng Phạm vi này).
- Máy giữ nút ở mọi màn (phép đo chỗ, chữ, cỡ nút) — VP12 `may-giu-nut` (ai quyết: chủ kho, G-2711-21).
- Sửa tệp của bộ kit dưới `src/components/ui` và `src/components/reui` (ai quyết: luật kho).

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Vai × Màn

Hợp đồng không khai màn mới (`screens: []`): hồ sơ căn là một vùng của màn Bảng hàng; hàng này không đổi ai vào màn nào và
không thêm nút ghi nào. Phần đứng thay chỉ sống ở trang thử `/proto/ho-so-can` (màn `proto`, người xem: dev; bản thật trả «không có»).

## Đường đo

- Bỏ đường đo — vòng không có ô cơ hội và ngưỡng (việc phụ chuẩn hoá, chủ kho quyết ở G-2911-42); xem dòng sổ «bỏ đường-đo».

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-11-30:
  - Ngoài-1: Khi một hàng sau thêm nút vào hồ sơ căn mà quên khai báo ai giữ căn, người chỉ được thao tác trên căn của mình vẫn có thể thấy nút ở căn của đồng nghiệp. Bấm vào vẫn bị hệ thống từ chối.
  - Ngoài-2: Nếu sau này có một việc xoá được đặt vào menu «…» của hồ sơ căn, nó sẽ hiện như việc thường, không nằm cuối, không màu đỏ và chạy ngay không hỏi lại.
  - Ngoài-3: Khi hàng ảnh thay phần đứng thay bằng phần thật, phần ảnh của hồ sơ căn có thể báo lỗi khó truy ra và không hiện được.
  - Ngoài-5: Phép kiểm xác nhận không có tệp bộ kit nào bị sửa chưa có ca thử chứng minh nó thật sự đỏ khi tệp bị sửa, nên có thể báo xanh nhầm nếu lệnh gõ sai. Người dùng không thấy ảnh hưởng trực tiếp.
  - Ngoài-6: Nếu một căn chưa có lần chào nào, nút «…» ở đầu hồ sơ có thể nhận dữ liệu rỗng. Hôm nay chưa ai thấy lỗi vì menu đang trống, nhưng hàng sau thêm việc vào đó thì hồ sơ căn như vậy có thể hỏng.
  - Ngoài-7: Bước tự kiểm tra gốc của bản so sánh chiều cao luôn báo qua, nên nếu bản gốc bị chọn sai thì bài so sánh vẫn có thể xanh. Người dùng không thấy gì khác, nhưng độ tin của bài chấm giảm. (Đã sửa sau lượt 5: chiều đỏ nay thử một commit dựng trên commit dựng khe đầu tiên.)
  - Ngoài-8: Phép kiểm tra nguồn gốc của mốc so sánh chỉ có một ca đúng mà không có ca sai thật, nên có thể bỏ lọt mốc chọn sai. Người dùng không thấy ảnh hưởng nào trên màn. (Đã sửa sau lượt 5: chiều đỏ nay thử một commit dựng trên commit dựng khe đầu tiên.)
  - Ngoài-9: Thẻ trình chủ kho nói mọi phép đo đều xanh, nhưng mã đã đổi sau đó và một lần chạy kiểm tự động từng đỏ. Chủ kho có thể ký dựa trên bằng chứng cũ hơn bản thật.
  - Ngoài-12: Phép kiểm mốc so sánh chiều cao cho qua cả một mốc cũ hơn dự định. Nếu mốc sai thì phép so sánh với bản trên main có thể không đúng bản cần so mà vẫn xanh. (Đã sửa sau lượt 4: phép xuất xứ nay đo theo commit dựng khe đầu tiên.)
  - Ngoài-13: Nhãn hệ máy trong tệp mốc chiều cao được gõ tay. Nếu chụp lại mốc trên máy khác, phép so chiều cao có thể so sai hoặc bị bỏ qua mà bài vẫn xanh.
  - Ngoài-14: Khi các hàng sau điền nút vào hồ sơ căn mà quên khai báo đây có phải căn của chính mình không, một nhân viên chỉ được làm việc trên căn của mình có thể thấy nút trên căn của đồng nghiệp.
  - Ngoài-15: Người dùng chưa gặp gì hôm nay. Về sau nếu các hàng thêm nút theo cách dễ vỡ, hồ sơ căn có thể báo lỗi hoặc nút nhảy lung tung.
  - Ngoài-16: Nếu người dùng đang xem một lần chào cũ mà bấm «…» ở đầu hồ sơ, việc có thể áp lên lần chào mới nhất thay vì lần đang xem. Căn chưa có lần chào nào thì có thể lỗi.
  - Ngoài-17: Người dùng cuối không thấy gì. Khi chạy bài kiểm này, bộ thử không còn bắt được việc ghi nhầm vào thư mục hồ sơ nghiệm thu.
  - Ngoài-18: Khi hàng ảnh được điền mà căn không có ảnh, đầu hồ sơ có thể để một khoảng trống thừa. Một số cách viết phần ảnh cũng có thể làm hồ sơ báo lỗi.
  - Ngoài-19: Nếu một hàng sau quên khai báo căn là của ai, nhân viên chỉ có quyền trên căn của mình vẫn có thể thấy một nút mà lẽ ra bị ẩn. Bấm vào thì máy chủ vẫn từ chối nên không lộ dữ liệu.
  - Ngoài-20: Khi người dùng đã xem một lần chào cũ, nút «…» ở đầu hồ sơ có thể tác động lên lần chào mới nhất thay vì lần đang xem. Hiện chưa có việc thật nào gắn vào nút này.
  - Ngoài-21: Trong hồ sơ căn, hai nút lưu hiện chữ «Đang lưu» khác nhau, một có dấu ba chấm, một không. Chỉ lệch về câu chữ.
  - Ngoài-22: Phần đứng thay chỉ dành cho trang thử có thể bị một màn thật vô tình dùng và đổi các nút trong hồ sơ. Hiện chưa có màn nào làm vậy.
  - Ngoài-24: Sau khi xem một lần chào cũ, các nút trong thân hồ sơ theo lần chào đó nhưng nút «…» ở đầu vẫn theo lần chào mới nhất.
  - Ngoài-25: Bài kiểm vị trí nút ở phần 4 không bắt được lỗi bố cục nếu nút lệch khỏi dòng tên. Người dùng có thể thấy nút sai chỗ mà bài vẫn xanh.
  - Ngoài-26: Nếu nút chính ở đáy ngăn biến mất, bài kiểm vẫn xanh. Người dùng Trưởng nhóm khi đó mất nút chính mà không ai báo.
  - Ngoài-27: Mốc so sánh bố cục có thể lấy từ một điểm cũ hơn điểm đáng lẽ dùng, nên so sánh có thể kém chặt. Người dùng không thấy gì. (Đã sửa sau lượt 4: phép xuất xứ nay đo theo commit dựng khe đầu tiên.)
  - Ngoài-28: Bài kiểm mỗi khe một tệp riêng chạy trên bảng chép tay, nên nếu hai khe dùng chung một tệp thì có thể không bị bắt. Người dùng không thấy ngay.
  - Ngoài-29: Bài kiểm chỉ canh một số tệp, nên phần đứng thay chỉ dành cho trang thử có thể lọt sang tệp khác mà không bị báo.
  - Ngoài-30: Trang thử có thể không bị chặn ở bản thật mà bài kiểm vẫn xanh nếu mã được viết lại theo cách khác. Hiện mã đang chặn đúng.
  - Ngoài-31: Bài kiểm tiêu điểm vào tên căn chỉ xét có một tiêu đề, không xét đúng căn đang mở, và chưa chạy cả hai lối mở bằng phím và chuột.

- Mã sản phẩm dựng sau khi PR #137 (3h) vào main và nhánh này gộp main (luật đợt; #137 giữ `src/modules/listings/**`).
- Đầu vào: bản nháp 3c (`claude/lich-su-cua-can-a8301a` @`4c6653a7`); từ nay hàng này là chủ tệp họ và ảnh gộp (G-2911-42).
