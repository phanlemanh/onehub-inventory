---
schema_version: 1
feature: Bấm nút quay lại của trình duyệt thì Căn chờ khớp và Bảng hàng hiện đúng bộ lọc đang ghi trong địa chỉ
slug: bam-quay-lai-giu-bo-loc
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: implemented
design_doc: _acceptance/bam-quay-lai-giu-bo-loc/design.md
approved_by: Manh Phan
approved_at: 2026-12-27
---

# Acceptance Contract: bam-quay-lai-giu-bo-loc

## Context

Hàng BL-1, mở từ thẻ Cổng Bằng chứng của NQ-C: chủ kho ký ngày 27/12/2026, ô 1.4 theo lời khuyên là mở một hàng nhỏ sửa cả hai
màn trước khi phát hành. Lọc một danh sách, sang màn khác rồi bấm nút quay lại của trình duyệt thì danh sách không còn khớp với
địa chỉ. Không mất dữ liệu; cái hại là người dùng tưởng đang xem danh sách đã lọc, hoặc tưởng đang xem đủ căn.

Hàng này cũng siết ba bài đo mà NQ-C để lại (Ngoài-3, Ngoài-4, Ngoài-5). Không có màn mới, không có chữ mới, không đổi dữ liệu, quyền
hay cửa API. Nhánh xếp trên PR 452 vì hai chỗ phải sửa chỉ có ở đó và ở PR 438.

Source input: `_acceptance/don-mot-khoi-mot-kieu/decisions.jsonl` dòng `d-20261226T224522Z-67` · thẻ Cổng Bằng chứng của NQ-C

## Criteria

Trong mọi tiêu chí, «quay lại» là nút quay lại của trình duyệt; «khớp» là ba thứ cùng nói một bộ lọc: số dòng, chữ trên nút lọc, địa chỉ.

- AC-1: Given Căn chờ khớp đã chọn một tình trạng, When sang màn khác rồi quay lại, Then ba thứ khớp nhau và bằng lúc vừa chọn; tải
  lại trang vẫn thế.
- AC-2: Given Căn chờ khớp mở bằng địa chỉ có lọc rồi bỏ lọc, When sang màn khác rồi quay lại, Then đủ dòng, nút lọc không chọn gì, địa
  chỉ không ghi lọc.
- AC-3: Given Bảng hàng đã chọn một trạng thái, When sang màn khác rồi quay lại, Then ba thứ khớp nhau và bằng lúc vừa chọn; tải lại
  trang vẫn thế.
- AC-4: Given Bảng hàng mở bằng địa chỉ có lọc rồi bỏ lọc, When sang màn khác rồi quay lại, Then đủ căn, nút lọc không chọn gì, địa chỉ
  không ghi lọc.
- AC-5: Given Bảng hàng lọc bằng một dự án hoặc một toà ở cột thứ hai, bằng ô lọc của một cột, bằng người giữ, hoặc nhiều bộ lọc cùng
  lúc, When sang màn khác rồi quay lại, Then số căn và địa chỉ bằng lúc trước khi rời.
- AC-6: Given Bảng hàng đang lọc, When tìm một căn hay một toà ở ô tìm trên đầu, hoặc mở một góc nhìn đã lưu, rồi quay lại, Then về đúng
  bộ lọc trước đó, không phải bộ lọc lúc mới mở màn.
- AC-7: Given đã quay lại Bảng hàng, When bấm quay lại rồi bấm tiến, hoặc ghi một cuộc gọi làm trang đọc lại, hoặc bấm lại mục đang sáng
  ở cột thứ hai, Then mỗi đường ra đúng như trước hàng này; hồ sơ đang mở và chữ đang gõ không mất khi trang đọc lại; đường nào
  hôm nay còn giữ chữ chưa lưu thì sau hàng này vẫn giữ.
- AC-8: Given lần đọc đầu của Bảng hàng hỏng và địa chỉ có lọc theo dự án, When tải lại được, Then lọc đúng dự án ấy.
- AC-9: Given ba bài đo của Ngoài-3, Ngoài-4, Ngoài-5, When phá đúng thứ mỗi bài canh, Then bài ấy đỏ và nêu đúng lý do.
- AC-10: Given Bảng hàng đang lọc, When bấm mục «Bảng hàng» ở thanh điều hướng, Then danh sách về đủ căn, khớp với địa chỉ không ghi lọc;
  chọn bộ lọc khác ở đó rồi quay lại thì về đúng bộ lọc trước khi bấm; đang gõ dở trong hồ sơ mà bấm mục ấy thì được hỏi trước, chọn ở lại thì hồ sơ,
  chữ và bộ lọc còn nguyên.

## Coverage

Quét theo ma trận kiểm thử. Trục:

- Màn ghi bộ lọc vào địa chỉ: Căn chờ khớp | Bảng hàng [SUY-TỪ-REPO: src] [thước CE: mọi chỗ ghi địa chỉ không qua máy chủ, giao với mọi
  trang đọc giá trị từ địa chỉ; quét ngày 26/12/2026 ở `ff012afb9`, bảng ở `design.md`; bốn màn còn lại không dính]
- Chiều: đã chọn | đã bỏ lọc [SUY-TỪ-REPO: hai chiều cùng một gốc] [thước CE: bộ lọc lúc rời so với lúc mở chỉ có thể thêm, bớt hoặc đổi;
  đổi là thêm và bớt cùng lúc, có ở dòng nhiều bộ lọc của AC-5]
- Loại bộ lọc của Bảng hàng: trạng thái | dự án, toà | ô lọc của cột | người giữ | nhiều loại [thước CE: các chữ của địa chỉ trong
  `src/modules/listings/ui/query-words.ts` và `filter-address.ts`]
- Đường rời: sang màn khác | tìm ở ô tìm trên đầu | mở góc nhìn đã lưu | bấm mục «Bảng hàng» ở thanh điều hướng [thước CE: mọi chỗ của Bảng hàng thêm một
  bước vào lịch sử trình duyệt. «Tất cả hàng» ở cột thứ hai: đang lọc trạng thái thì không thêm bước, đã đo ngày 27/12/2026; đang lọc theo
  nơi thì có thêm, đọc từ mã. Mở một hồ sơ cũng thêm một bước, xem Notes]
- Sau khi quay lại: tải lại | bấm tiến | trang đọc lại | lần đọc hỏng rồi đọc được
- Khổ: AC-1 tới AC-4 ở 360, 414, 1024, 1440; AC-5, AC-6, AC-7, AC-10 ở 360 và 1440 [SUY-TỪ-REPO: design/screen-sizes.json]

Core: AC-1 tới AC-10. Later: giữ sắp xếp, gom nhóm và chỗ đang cuộn (Hỏi-1). Never: biến mỗi lần đổi bộ lọc thành một bước của nút quay lại.

## Out of scope

- Mỗi lần đổi bộ lọc không thành một bước của nút quay lại: bấm một lần vẫn rời màn, như quyết định đã có.
- Cách sắp xếp, gom nhóm và chỗ đang cuộn của Bảng hàng (Hỏi-1). Hôm nay tải lại cũng mất.
- Ngoài-1 và Ngoài-2 của NQ-C: giữ là giới hạn đã biết.
- Hỏi trước khi mất chữ lúc bấm quay lại hay bấm menu: hôm nay không hỏi, đã ký là giới hạn ở `_acceptance/canh-mot-khoi-mot-kieu/`.
- Dữ liệu căn cũ đi vài giây khi quay lại: không đổi.
- `src/modules/listings/ui/inventory-grid.tsx` và `src/components/candidate/data-region.tsx`: không chạm, hàng khác đang sửa.

## Vai × Màn

Không đổi quyền hay đường vào của vai nào.

## Notes

- Giới hạn đã khai của đường đo: các ca trình duyệt chạy bằng Chromium trên dữ liệu mẫu; nút quay lại của Safari và Firefox không đo.
- Giới hạn: mở một hồ sơ, đổi bộ lọc, rồi quay lại để đóng hồ sơ, hoặc quay lại làm hồ sơ vừa đóng mở ra, thì danh sách giữ bộ lọc
  vừa chọn và địa chỉ ghi đúng bộ lọc ấy, kể cả khi vừa tải lại trang. Trước hàng này, vừa tải lại trang rồi quay lại như vậy thì danh
  sách trở về như trước lúc đổi bộ lọc. Không mất dữ liệu; bấm «Bảng hàng» là về đủ căn. (Câu này thay câu duyệt ngày 27/12/2026; chủ
  kho nhận ngày 28/12/2026, nguyên văn «Nhận cả hai».)
- Luật chủ kho chốt ngày 28/12/2026, cùng lời ấy: bấm một dự án, phân khu hay toà ở cột trái thì chỉ đổi nơi; lọc trạng thái và các bộ
  lọc khác giữ nguyên, kể cả khi mục ấy đang sáng. Giới hạn của hàng này: bấm lại mục đang sáng ngay sau khi đổi trạng thái thì trạng
  thái vẫn bị bỏ; vừa tải lại trang thì được giữ. Một hàng riêng sẽ làm cho lúc nào cũng giữ.
- AC-10 là lỗi có từ trước, không do PR 438 đem vào: đo ngày 27/12/2026 trên `main` `5ef09a580` cũng đỏ. NQ-B đã ký luật «đi sang địa
  chỉ khác thì lưới vẫn mở lại như địa chỉ ấy nói» nhưng đo sót đường này.
