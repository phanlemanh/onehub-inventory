---
schema_version: 1
feature: Đầu chủ tạo mới một căn ngay trong ngăn hồ sơ ở dạng bản nháp; mọi ô nhập trong ngăn và trong hộp xếp theo một bộ luật trường, nên tạo mới, sửa và đọc trông cùng một khuôn (VP10-4)
slug: khuon-tao-moi-va-luat-truong
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: draft
approved_by:
approved_at:
design_doc: _acceptance/khuon-tao-moi-va-luat-truong/design.md
---

# Acceptance Contract: khuon-tao-moi-va-luat-truong

## Context

Chủ kho muốn một khuôn «tạo mới» nhất quán cho căn, sau này cho liên hệ và mọi thứ khác (29/11, G-2911-103), đã chọn lối A
— tạo trong ngăn hồ sơ ở dạng bản nháp (G-2911-108) — và «Nhận» bản rà khuôn và mười luật trường T1–T10 (G-2911-112;
nguồn: `TV-tao-moi-ra-soat-khuon-va-truong-2026-11-29.md` của thư mục ghi chú đợt). Lát này dựng KHUNG và LUẬT: trạng thái
«bản nháp» của khuôn hồ sơ căn, các khe nháp cho hàng 12 điền, mục «Trường» của sổ hành vi có bài đo, khối ô có gợi ý, và
các lỗ của khuôn VP10-2 mà giám sát giao lại (G-2911-125, -140, -142, -148; G-3011-1, -7, -17). Nội dung nghiệp vụ của bản
nháp (tra mã, gần đúng, lấy lại lần chào trước, lưu) là của hàng 12 `them-can`, đang đứng chờ lát này: làm gọn, không mở rộng.
Người dùng là nhân viên sàn trên máy tính và điện thoại.

Source input: lời giao `G-loi-giao-VP10-4-2026-11-29.md` (kể cả các dòng bổ sung tới G-3011-17), bản rà TV mục 1–5, bản tóm
tắt TV, `PT-goc-re-thiet-ke-2026-11-29.md` (R3, việc 1), ảnh lối A `tao-moi-a-so-*` @cb03cb1d, kế hoạch hàng 12 (B1–B3),
khuôn `design/patterns/ho-so-can.md` trên main @8f71564f.

## Criteria

- AC-1: Given `design/patterns/ho-so-can.md`, When bài khuôn đọc phần máy đọc của tệp và so với mã, Then phần máy đọc khai
  ba trạng thái của khuôn (đọc · sửa · bản nháp) và từng trạng thái trỏ đúng thành phần có thật trong mã; khai MỌI khe (tám
  khe đang có cùng các khe nháp lát này mở) với chỗ, tệp và hàng điền, khớp từng dòng với danh sách khe của mã; bảng «Mặt
  so» có «bản nháp»; phần máy đọc ghi quy ước chữ «khe lấy chữ từ bảng chữ của khung (`RecordPartProps.words`, trang dựng bằng `label()` rồi truyền xuống), khe không tự đọc nhãn», và bài quét tệp khe (cả khe nháp) không tệp nào gọi `label()` hay nhập bảng nhãn. Bỏ một khe hay một
  trạng thái ở một bên thì bài đỏ gọi tên nó.
- AC-2: Given ngăn hồ sơ mở ở dạng bản nháp, When xem ở 360 và 1440 rồi đóng, Then đầu ngăn ghi «Căn mới» kèm nhãn «Bản
  nháp» và chỉ còn nút Đóng (không Chép đường dẫn, Ghim, Trước, Sau, «…»); đáy đúng một nút chính; bản nháp chưa gõ gì thì
  Đóng hay Esc đóng ngay; đã gõ thì hỏi «Bỏ bản nháp này?» qua hộp xác nhận sẵn có, «Thôi» giữ nguyên mọi chữ đã gõ.
- AC-3: Given bản nháp với một căn đã chọn và giá đã gõ, When đặt cạnh hồ sơ đọc của cùng căn, Then phần tóm tắt cùng một
  khối (trạng thái trái, giá phải, dòng «dự án · loại hình»); phần 5 «Căn» và phần 6 «Lần chào đang mở» là khe nháp của
  hàng 12, các phần khác rỗng theo luật khe rỗng (không tiêu đề, vạch, khoảng trống); thứ tự phần giữ bảng thứ tự; lưu
  xong cùng ngăn chuyển sang hồ sơ đọc — tóm tắt đứng yên, các phần đầy thêm. (cross-layer)
- AC-4: Given các khe nháp mới (phần 5, phần 6, ô «Lấy lại thông tin lần chào trước» trong phần 8 «Các lần chào», nút đáy
  của bản nháp), When điền mỗi khe bằng phần đứng thay chỉ sửa tệp của khe, Then phần hiện đúng chỗ mà không tệp khung
  nào đổi; khe rỗng không để vết; bộ đầu vào của khe nháp được hàng 12 cắm thử thật ít nhất một ca trên nhánh của hàng 12
  (ghi nhánh, đầu nhánh, tên ca xanh) trước lượt chấm.
- AC-5: Given mục «Trường» trong `design/behaviors.md` (T1–T4, T6, T7, T9), When đo ở 360 và 1440 trên MỌI ô nhập thấy
  được trong ngăn hồ sơ và trong mọi hộp «Sửa», «Báo sai», «Thêm», «Mời» trên nhánh chính lúc lát này gộp (kể cả ô của hàng
  gộp trước lát này — 19b, 3c, 15), không chỉ ô của bản nháp, Then trong ngăn nhãn bên trái thẳng cột với hồ sơ đọc (96 px
  dưới 768 px, 112 px từ 768 px), trong hộp nhãn ở trên; ô chiếm hết cột giá trị; mọi loại ô cùng một chiều cao, ≥ 44 px
  dưới 768 px; trường chỉ đọc là chữ đọc không viền; thứ tự dòng theo hồ sơ đọc; không dấu sao, trường không bắt buộc ghi
  «không bắt buộc»; ở 360 chữ gợi ý và lỗi xuống dòng trong cột giá trị. Ô lệch luật thì lát này sửa cho khớp, hoặc có một
  dòng ngoại lệ (tên ô, luật, lý do) chủ kho phê ở Cổng Phạm vi — không ô nào bị bỏ qua lặng lẽ. Phá mỗi luật trên màn thì
  bài đỏ gọi tên luật và tên ô.
- AC-6: Given ô có gợi ý của kho (khối ReUI chủ kho chọn ở Hỏi-1), When gõ mã căn trong bản nháp, Then ô trông như ô nhập
  thường (T5), danh sách gợi ý là lớp nổi bám ô, không nằm trong thân ngăn, «Có phải căn này?» là một nhóm có tiêu đề trong
  chính danh sách; chọn xong ô chỉ còn mã, thuộc tính căn hiện ở dòng đọc của phần «Căn»; lỗi một trường báo ngay dưới ô,
  thẳng cột giá trị, chữ đã gõ giữ nguyên (T8); số và diện tích viết theo vi-VN (T10, «110,4 m²»). Khối có một dòng sổ nhập kho.
- AC-7: Given khung hồ sơ căn đọc nút từ mô tả việc của khe, When một khe trao việc, Then: (a) `mine` của mô tả việc là bắt
  buộc — khe quên khai thì kiểm kiểu đỏ — và khung không còn mặc định «của mình»; (b) việc xoá trong «…» đứng cuối, chữ đỏ,
  qua hộp xác nhận; (c) khi «…» có mặt, tên căn ở đầu hồ sơ hiện trọn ở 320, 360, 375, 414, 1024, 1440, đầu hồ sơ vẫn một
  dòng và mọi nút ≥ 44 px dưới 768 px.
- AC-8: Given `design/escapes.md`, When đặt cạnh 15 dòng của nhánh `docs/so-loi-lot-2911`, ba dòng G-2911-125 và bốn dòng
  giám sát giao thêm (G-2911-140, -141, -148, G-3011-1), Then mỗi lỗi có đúng một dòng; dòng lát này đóng bằng máy ghi tên bài
  đỏ được; theo lời chủ kho ở Hỏi-2, sổ lỗi lọt đi đường nhẹ như `wiki/**` và `docs/**`, và một PR chỉ thêm dòng sổ qua được
  lưới trước-gộp mà không cần hồ sơ nghiệm thu.
- AC-9: Given `design/behaviors.md` mục «Trường», `design/patterns/ho-so-can.md` và `design.md`, When đặt cạnh lời chủ kho
  (lối A, «Nhận» T1–T10 kèm T5 đã sửa, lời ở Cổng Phạm vi này), Then mỗi luật có một dòng với nguồn và ngày; không câu nào
  bị hỏi lại hay đổi nghĩa; không thêm việc chủ kho không bảo. (judgment)
- AC-10: Given cây sau vòng này, When chạy `make check`, bộ bài trình duyệt chung ở bốn khổ sáng và tối và bộ có đăng nhập
  trên Postgres, Then tất cả xanh, axe không lỗi serious hay critical, hồ sơ căn ở dạng đọc và sửa đang có qua mọi bài cũ,
  không tệp có sẵn nào dưới `src/components/ui` hay `src/components/reui` đổi; và mọi phép giữ khuôn lát này viết ra xanh ở
  ba điều kiện: bản chép nông, ngày chạy khác ngày chụp mốc ở múi giờ UTC, và sau khi một khe đã điền.

## Coverage

Thước đối chiếu: ba trạng thái của khuôn, mọi khe (cũ và nháp), mười luật trường, hai khung (ngăn, hộp), bốn khổ chính và
hai khổ bị cắt (375, 320), hai giao diện, hai tình trạng của bản nháp (chưa gõ, đã gõ), các lỗ khuôn giám sát giao.

- Trục trạng thái khuôn: đọc (AC-3, AC-10) | sửa (AC-5 hộp phần 6, AC-10) | bản nháp (AC-2, AC-3, AC-4).
- Trục khe: tám khe cũ (AC-1, AC-10) | khe nháp phần 5, 6, 8, đáy (AC-1, AC-4) | `record-more` với việc xoá (AC-7).
- Trục luật trường: T1, T2, T3, T4, T6, T7, T9 (AC-5) | T5, T8, T10 (AC-6) | lời và nguồn (AC-9).
- Trục khung: ngăn (AC-2, AC-3, AC-5) | hộp (AC-5).
- Trục ô đo luật trường: ô của bản nháp (AC-5, AC-6) | ô có sẵn trong bảy hộp của Bảng hàng, Thành viên, Lớp của sàn (AC-5) | ô
  của hàng gộp trước lát này 19b, 3c, 15 (AC-5).
- Trục khổ: 320, 375 (AC-7) | 360 | 414 (AC-7) | 1024 | 1440 (AC-2, AC-5, AC-7, AC-10).
- Trục giao diện: sáng | tối (AC-10).
- Trục bản nháp: chưa gõ (AC-2) | đã gõ (AC-2) | đã chọn căn (AC-3, AC-6) | lưu xong (AC-3).
- Trục nút khe: `mine` (AC-7a) | việc xoá (AC-7b) | tên căn bị cắt (AC-7c).
- Trục giữ khuôn: ba điều kiện bản chép nông, ngày khác, khe đã điền (AC-10).
- Trục sổ lỗi lọt: 22 dòng (AC-8).
- Later: nút «+ Tạo» chung trên thanh đầu App Shell và «Thêm căn <mã>» trong ⌘K (bản tóm tắt TV điểm 3 — chưa hàng nào
  nhận, để giám sát xếp); sửa tại chỗ trong ngăn thay hộp «Sửa» của 3g, 3h (điểm 4 — việc riêng sau); khuôn hồ sơ liên hệ
  dùng lại khuôn này (điểm 6 — hàng 13a); nội dung bản nháp (tra mã, gần đúng, lấy lại, lưu) — hàng 12.
- Never (trong lát này): sửa tệp khe của hàng CHƯA gộp (lúc viết: 12, 13); tệp khe của hàng đã gộp trước lát này (19b, 3c,
  15) chỉ được sửa phần ô nhập, theo AC-5 (giám sát G-3011-22); đổi giá trị mặc định của «Lấy lại thông tin lần chào trước» (điểm 2 — chủ kho đã chốt ở hàng 12).

### Bảng thao tác của bản nháp

| Thứ người dùng thấy | Thêm | Xem | Sửa | Xoá / Gỡ | Việc riêng |
| --- | --- | --- | --- | --- | --- |
| Bản nháp căn mới | hàng 12 (nút «Thêm căn» đầu màn) | khung lát này | ô của khe nháp (hàng 12) | «Bỏ bản nháp này?» khi đóng (AC-2) | lưu = nút đáy (hàng 12) |
| Mã căn trong bản nháp | — | khung | ô có gợi ý (AC-6) | xoá chữ trong ô | «Có phải căn này?» (nhóm, AC-6) |
| Lần chào trước của căn | — | phần 8 (khung) | — | — | «Lấy lại…» khe `record-reuse` (hàng 12) |

Lát này không thêm việc ghi nào; mọi việc ghi là của hàng 12 qua `/api/v1`.

## Out of scope

- Nội dung bản nháp: tra mã và gần đúng, tạo căn tay, lấy lại lần chào trước, lưu qua `/api/v1` — hàng 12 `them-can` (ai
  quyết: giám sát G-2911-112, chủ kho «Nhận» lối A).
- Nút «+ Tạo» chung trên thanh đầu App Shell và «Thêm căn <mã>» trong ⌘K — chưa hàng nào nhận (ai quyết: chủ kho, bản tóm
  tắt TV điểm 3; giám sát xếp).
- Chuyển hộp «Sửa» của 3g, 3h thành sửa tại chỗ trong ngăn — việc riêng sau (bản tóm tắt TV điểm 4).
- Khuôn hồ sơ liên hệ — hàng 13a dùng lại khuôn này (điểm 6).
- Sửa tệp có sẵn của bộ kit dưới `src/components/ui`, `src/components/reui` (luật kho).

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Vai × Màn

Hợp đồng khai màn `inventory` vì bản nháp là một trạng thái của ngăn hồ sơ trên Bảng hàng. Lát này không đổi ai vào màn
nào và không thêm nút ghi nào: nút «Thêm căn» và quyền tạo lần chào (`createListing`) là của hàng 12. Bản bấm được cho cổng
sống ở trang thử `/proto/khuon-tao-moi-va-luat-truong` (màn `proto`, người xem: dev; bản thật trả «không có»).

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — ngăn hồ sơ như hiện nay; bản nháp «Tạo mới» theo khuôn và mọi ô nhập theo luật trường; nút mở bản nháp do hàng 12 gắn | được — ngăn hồ sơ như hiện nay, ô nhập theo luật trường; ai được tạo căn do quyền `createListing` của hàng 12 | được — như Đầu khách | chặn — vùng báo không đủ quyền theo bảng quyền hàng 9a; lát này không đổi |

## Đường đo

- Bỏ đường đo — vòng không có ô cơ hội và ngưỡng (lát chuẩn hoá, chủ kho xếp ở G-2911-112); xem dòng sổ «bỏ đường-đo».

## Notes

- Hàng dùng luật trường và khuôn bản nháp về sau: 12 `them-can` (bản nháp, ô mã căn, hộp «Gắn sang căn khác»), 12b (bản
  nháp từ mã lạ), 13 `so-chu-nha` (ô ghi số chủ nhà, «Gỡ chủ nhà ghi nhầm» theo luật «…»), 3d (sửa nhanh trên điện thoại),
  13a (hồ sơ liên hệ).
- Đường chữ chung của khung (`words?: RecordWords`, commit fcda76f4 của giám sát, G-3011-27) là gốc khi viết mã: cherry-pick
  trước, giữ cả các dòng `keeper`, `missing`, `words` khi đổi `mine` trong `types.ts`. Bản nháp lấy chữ theo đúng đường ấy.
  Túi chữ riêng `PhotoWords` của hàng 15: gom về đường chung nếu 15 đã gộp lúc lát này dựng; chưa thì để sau, hàng nhận: 15.
- Còn chờ hàng chưa gộp: 19b, 3c, 15 (thứ tự gộp chốt #139 → #141 → 19b → 3c → 15; VP10-4 → 12). Lát này nhập main sau mỗi
  lần ấy và đo luật trường trên ô của chúng trước lượt chấm.
- Cùng màn với hàng đang mở: 12, 15, 19b, 3c (ngăn hồ sơ căn của Bảng hàng).

- Cần đổi chữ ký của khung: `RecordAction.mine` thành bắt buộc (AC-7a) và thêm bộ đầu vào của khe nháp. Theo lời giao, phiên
  báo giám sát TRƯỚC khi viết mã để giám sát báo bốn hàng 3c, 15, 19b, 12; hai mở rộng kiểu chỉ thêm đang ở nhánh 15
  (`missing`, `keeper`) và 19b (`netBasis`) được giữ nguyên khi nhập main.
- Cổng Phạm vi của lát này chỉ trình sau khi VP10-2 (PR #147) vào main — đã vào @8f71564f (G-3011-18).
