---
schema_version: 1
feature: Bấm nút quay lại của trình duyệt thì Căn chờ khớp và Bảng hàng hiện đúng bộ lọc đang ghi trong địa chỉ
slug: bam-quay-lai-giu-bo-loc
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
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
- Gõ dở trong hồ sơ rồi bấm Quay lại thì được hỏi; chọn ở lại thì chữ còn nguyên. Bấm Quay lại lần nữa khi câu hỏi đang hiện thì đi luôn và
  chữ ấy mất. Đường bấm menu không đo ở hàng này. (Chủ kho cho sửa câu này ngày 30/12/2026.)
- Dữ liệu căn cũ đi vài giây khi quay lại: không đổi.
- Hai tệp của lưới dùng chung (`src/modules/listings/ui/inventory-grid.tsx`, `src/components/candidate/data-region.tsx`): chỉ thêm phần để danh
  sách mở lại theo địa chỉ và một dòng cho nơi khác dùng lại một luật có sẵn. Không đổi gì khác. (Chủ kho cho sửa câu này ngày 30/12/2026.)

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
- Ngoài-1 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng chưa gặp lỗi gì. Chỉ là bài tự kiểm cho đoạn chọn ở lại rồi bấm quay lại hai lần sẽ không báo nếu sau này danh sách không còn khớp với địa chỉ ở bước cuối. — `tests/bam-quay-lai/history.test.tsx`
- Ngoài-2 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng không gặp gì khác. Chỉ là một phép tự kiểm ghi lời giải thích sai chiều (báo thừa mà ghi là không ai báo), và trường hợp báo thừa khi quay lại không còn phép tự kiểm nào canh riêng. — `_acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py`
- Ngoài-3 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng không gặp gì khác. Một phép tự kiểm đỏ với câu giải thích không phân biệt được thông báo «căn không còn» hiện thiếu hay hiện thừa. — `_acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py`
- Ngoài-4 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng chưa thấy gì khác. Nhưng sau này nếu phần giữ bộ lọc khi quay lại bị sửa, một kết quả đo cũ vẫn có thể được tin là còn đúng. — `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
- Ngoài-5 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Trường hợp được hỏi trước khi rời, chọn ở lại, rồi bấm quay lại hai lần chưa được kiểm thực. Nếu có lỗi ở đúng đường đó thì người dùng mới là người gặp đầu tiên. — `tests/bam-quay-lai/history.test.tsx`
- Ngoài-6 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng sản phẩm không thấy gì. Người đọc hồ sơ nghiệm thu sẽ thấy vài con số khai không khớp với những gì thực sự được đo. — `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
- Ngoài-7 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Trường hợp trên điện thoại gõ ghi chú trước rồi mới ghi cuộc gọi chưa được thử, và chưa kiểm rằng cuộc gọi chỉ được lưu đúng một lần. — `tests/e2e-db/bam-quay-lai.spec.ts`
- Ngoài-8 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Bài thử chỉ xác nhận giá đã đổi và không bị trả về giá cũ sau khi quay lại, chưa xác nhận đó đúng là con số người dùng vừa gõ. — `tests/e2e-db/bam-quay-lai.spec.ts`
- Ngoài-9 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Đang thêm một căn mà chuyển ngay sang toà hay góc nhìn khác thì mã căn vẫn nằm trong ô nhưng không báo thêm được hay hỏng. Bấm Enter lần nữa thì gửi thêm một lần, và có thể thấy câu «Căn này đã có trên Bảng hàng» cho chính căn mình vừa thêm. — `src/modules/listings/ui/grid-visit.tsx`
- Ngoài-10 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Phép thử trên trình duyệt chỉ kiểm giá có đổi sau khi lưu, không kiểm đúng con số vừa gõ. Nếu màn hiện sai giá sau khi lưu và quay lại thì phép thử này không bắt được. — `tests/e2e-db/bam-quay-lai.spec.ts`
- Ngoài-11 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Phép thử đi lại nhiều bước trên bản dựng thật chưa có ghi chép nào chứng tỏ nó bắt được lỗi. Người dùng không thấy gì khác, nhưng độ tin của lời «không chuỗi nào sai» thấp hơn hồ sơ nói. — `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
- Ngoài-12 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Số tình huống quay lại mà hồ sơ nói đã thử lớn hơn số thực sự được thử, gần một nửa không làm thao tác nào. Người dùng không thấy gì khác, nhưng phạm vi đã kiểm hẹp hơn con số công bố. — `tests/bam-quay-lai/history.test.tsx`
- Ngoài-13 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng không gặp gì. Lượt tự kiểm độ nhạy của các bài đo có thể báo đỏ vì môi trường máy chứ không phải vì sản phẩm. — `_acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py`
- Ngoài-14 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Chưa thấy lỗi nào với người dùng. Nếu sau này quay lại mà thẻ loại hình hay các cột hiển thị sai, bài kiểm tự động có thể không phát hiện. — `tests/e2e-db/bam-quay-lai.spec.ts`
- Ngoài-17 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Chưa thấy lỗi nào với người dùng. Vài cách đổi danh sách khi đang gõ dở trong hồ sơ chưa được kiểm tự động, nên nếu về sau chúng làm mất chữ thì có thể không ai thấy. — `tests/e2e-db/bam-quay-lai.spec.ts`
- Ngoài-18 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Chưa thấy lỗi nào với người dùng. Việc quay lại khi đang lọc theo một toà có thể chưa thật sự được kiểm riêng so với lọc theo dự án. — `tests/e2e-db/bam-quay-lai.spec.ts`
- Ngoài-19 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Chưa thấy lỗi nào với người dùng. Trên điện thoại, trường hợp đang gõ dở rồi mới ghi cuộc gọi chưa được kiểm tự động, và số lần ghi cũng không được đếm. — `tests/e2e-db/bam-quay-lai.spec.ts`
- Ngoài-20 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng không thấy khác gì. Về sau, nếu phần chống bấm đúp bị đổi, hai kết quả kiểm có thể không được đánh dấu phải chạy lại và bị tin là vẫn đúng. — `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
- Ngoài-21 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng chưa gặp gì. Việc lọc đúng dự án sau khi tải lại một lần đọc hỏng chỉ còn một bài kiểm canh, nên nếu sau này hỏng thì dễ lọt hơn. — `tests/bam-quay-lai/visit.test.tsx`
- Ngoài-22 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng chưa gặp gì. Nếu sau này lọc theo người giữ bị mất khi quay lại, bài kiểm này sẽ không phát hiện. — `tests/bam-quay-lai/page.test.tsx`
- Ngoài-23 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng chưa gặp gì. Trường hợp lọc theo một toà rồi quay lại có thể chưa thật sự được kiểm, nên nếu hỏng thì không ai hay trước khi phát hành. — `tests/e2e-db/bam-quay-lai.spec.ts`
- Ngoài-24 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng chưa gặp gì. Một số đường rời hồ sơ đang gõ dở chưa được kiểm, nên nếu đường nào bắt đầu làm mất chữ chưa lưu thì có thể không bị phát hiện. — `tests/e2e-db/bam-quay-lai.spec.ts`
- Ngoài-25 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng không thấy khác gì. Hồ sơ nói đã đếm đủ số trường hợp lọc và đã chứng minh mỗi lỗi chỉ làm đỏ đúng bài của nó, nhưng hai điều này chưa được đo. — `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
- Ngoài-26 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng chưa gặp gì. Trường hợp đang gõ dở rồi mới ghi cuộc gọi trên điện thoại chưa được kiểm, cũng chưa kiểm cuộc gọi chỉ được ghi đúng một lần. — `tests/e2e-db/bam-quay-lai.spec.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-30:
  - Ngoài-1: bài tự kiểm cho đoạn chọn ở lại rồi quay lại hai lần không báo nếu sau này danh sách không khớp địa chỉ ở bước cuối. Sản phẩm không sao.
  - Ngoài-2: đã sửa ở vòng sau khi được nêu: lời giải thích của một phép tự kiểm nay nói đúng chiều.
  - Ngoài-3: đã sửa ở vòng sau khi được nêu: phép tự kiểm nay tách được thông báo «căn không còn» hiện thiếu và hiện thừa.
  - Ngoài-4: sau này sửa phần giữ bộ lọc thì một kết quả đo cũ vẫn có thể được tin là còn đúng.
  - Ngoài-5: đã sửa ở vòng sau khi được nêu: bước quay lại hai lần nay có chạy. Phần còn yếu của bước ấy là Ngoài-1.
  - Ngoài-6: vài con số khai trong hồ sơ không khớp với số thực sự được đo.
  - Ngoài-7: trên điện thoại, gõ ghi chú trước rồi mới ghi cuộc gọi chưa được thử; chưa kiểm rằng cuộc gọi chỉ được lưu một lần.
  - Ngoài-8: bài thử xác nhận giá đã đổi và không về giá cũ, chưa so với con số vừa gõ.
  - Ngoài-9: đã sửa ở vòng sau khi được nêu: thêm căn đúng lúc chuyển chỗ nay báo kết quả.
  - Ngoài-10: bài trên trình duyệt không so giá với con số vừa gõ; một bài nhỏ khác đã ghim con số.
  - Ngoài-11: phần chính đã sửa: nhóm bài đi nhiều bước trên trình duyệt nay đã được chứng là biết báo sai. Phần dẫn số đo trong hồ sơ chưa sửa.
  - Ngoài-12: số tình huống quay lại mà hồ sơ khai lớn hơn số thực sự được thử.
  - Ngoài-13: lượt tự kiểm độ nhạy có thể báo đỏ vì môi trường máy, không phải vì sản phẩm.
  - Ngoài-14: quay lại mà thẻ loại hình hay các cột hiện sai thì bài kiểm có thể không phát hiện.
  - Ngoài-17: vài cách đổi danh sách khi đang gõ dở chưa được kiểm tự động.
  - Ngoài-18: quay lại khi đang lọc theo một toà có thể chưa được kiểm riêng so với lọc theo dự án.
  - Ngoài-19: trên điện thoại, gõ dở rồi mới ghi cuộc gọi chưa được kiểm; số lần ghi không được đếm. Cùng chuyện với Ngoài-7.
  - Ngoài-20: sau này đổi phần chống bấm đúp thì hai kết quả đo có thể không được đánh dấu phải chạy lại.
  - Ngoài-21: lọc đúng dự án sau một lần đọc hỏng chỉ còn một bài kiểm canh.
  - Ngoài-22: lọc theo người giữ mà mất khi quay lại thì bài kiểm này không phát hiện.
  - Ngoài-23: lọc theo một toà rồi quay lại có thể chưa được kiểm thật. Cùng chuyện với Ngoài-18.
  - Ngoài-24: một số đường rời hồ sơ đang gõ dở chưa được kiểm. Cùng chuyện với Ngoài-17.
  - Ngoài-25: hồ sơ nói đã đếm đủ số trường hợp lọc và mỗi lỗi chỉ làm đỏ đúng bài của nó; hai điều này chưa được đo.
  - Ngoài-26: trên điện thoại, gõ dở rồi mới ghi cuộc gọi chưa được kiểm. Cùng chuyện với Ngoài-7.
  - Việc a: một đường đổi bộ lọc có thể làm mất chữ chưa lưu trong hồ sơ mà không hỏi. Có từ trước hàng này; sửa ở hàng riêng, sau 31/12.
  - Việc d: bài kiểm của hàng đã ký về ghi lại cuộc gọi khi mạng đứt có chỗ nới; nhận tạm tới khi PR 468 vào.
- Chữ ký ngày 2026-12-30 đặt trên bản `89c20ce89`. Bản ấy chưa có các hàng vào `main` sáng 30/12; ghép rồi thì phần bằng chứng cũ đi được đo lại
  trước khi gộp. Chủ kho cho lượt đo lại ấy chạy tới 180 phút, một lượt, không bỏ phép đo nào.
- Làn máy trước chữ ký ngày 2026-12-30 là phép chỉ đọc `pr-san-sang.mjs --chi-xet` (mã 0, «0 tệp vật đổi so verified_commit 00086dc»), không phải
  `repin-lane`: lúc ấy khoá máy chấm đang thuộc lượt chạy khác.
- Máy ghi, 2026-12-30 21:35, sau chữ ký; không phải lời chủ kho, và không đổi dòng nào chủ kho đã ký. Lúc ghép PR 468, hai giới hạn ở trên không còn:
  - Việc d: chỗ nới đã siết lại. Bài về ghi lại cuộc gọi khi mạng đứt đòi đúng câu mà #468 đòi.
  - Ngoài-1: bước đầu của đoạn ấy nay lọc một trạng thái khác, nên danh sách không khớp địa chỉ ở bước cuối thì bài đỏ (đã thử bằng một lỗi cài vào).
- Máy ghi, 2026-12-30 21:35, sau chữ ký; không phải lời chủ kho. E9 của lượt ghim sau khi ghép PR 468 do người chấm xem ảnh, không phải lượt ghim máy chứng.
