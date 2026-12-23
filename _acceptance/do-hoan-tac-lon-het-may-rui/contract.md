---
schema_version: 1
feature: Hoàn tác một lần nhập tệp lớn không chậm đi theo số tin sàn đang có, và bài đo thời gian hoàn tác không còn đỏ theo may rủi
slug: do-hoan-tac-lon-het-may-rui
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-22
design_doc: _acceptance/do-hoan-tac-lon-het-may-rui/design.md
---

# Acceptance Contract: do-hoan-tac-lon-het-may-rui

## Context

Hàng phát sinh của đợt, giám sát giao ngày 22/12 (K-2212-54, K-2212-56). Bài đo thời gian hoàn tác của
`nap-tep-ai-siet-bai-canh` (AC-7, đã ký) đỏ 3 trong 24 lượt CI đọc được và đã chặn PR của hồ sơ khác. Tìm nguyên nhân thì ra hai
việc khác loại:

1. **Bài đo đỏ lúc có lúc không, từ khi có migration 063.** 16 lượt CI trước 063: không đỏ lượt nào. 8 lượt có 063: 3 đỏ. 063 không
   làm hoàn tác chậm đi; nó bỏ một chi phí tăng đều theo số căn, nên phần tăng nhanh hơn mới lộ ra. Phần ấy là câu xoá tin khi
   Postgres chưa có thống kê về bảng: đo ở máy này tỉ lệ 5,9 và 7,3 lúc thống kê trống, 2,6 đến 2,9 lúc vừa làm mới. Trên CI, việc
   thống kê được làm mới vào lúc tình cờ là suy ra từ hai mức thời gian, không đọc trực tiếp.
2. **Lỗi thật mà bài đo không thấy.** Lúc hoàn tác, bước gỡ căn chờ khớp đọc lại mọi tin trên căn chờ của sàn cho từng căn, vì
   không chỉ mục nào dùng được. Bài đo dùng sàn trống nên không gặp.

«Căn chờ khớp» là căn sàn đã thêm mà danh mục chưa có. «Tin trên căn chờ» là tin rao đặt trên một căn như vậy.

Thời gian hoàn tác đo trên máy Studio, không phải bản chính thức:

| Tin sàn đang có trên căn chờ | Căn của lần nhập bị hoàn tác | Hôm nay, thống kê vừa làm mới (giây) | Hôm nay, thống kê trống | Có chỉ mục, vừa làm mới | Có chỉ mục, trống |
|---|---|---|---|---|---|
| 400 | 400 | 0,52 | 0,86 | 0,04 | 0,09 |
| 400 | 1.600 | 2,0 | 3,5 | 0,10 | 0,45 |
| 400 | 5.000 | 6,3 | 9,9 | 0,24 | 0,51 |
| 2.000 | 5.000 | 30,4 | 44,2 | 0,26 | 0,56 |
| 5.000 | 5.000 | 79,1 | 107,3 | 0,24 | 0,62 |

Một lần đo mỗi ô, trên máy Studio lúc máy khác cũng đang chạy; số thô kèm số dòng đọc ở `so-do/luoi-071.txt`. 5.000 là trần của một tệp.

Source input: lời giao K-2212-54, K-2212-56 · AC-7 của `_acceptance/nap-tep-ai-siet-bai-canh/contract.md` · số đo ở
`_acceptance/do-hoan-tac-lon-het-may-rui/so-do/`.

## Criteria

- AC-1 (cross-layer): Given sàn đã có 400 rồi 2.000 tin trên căn chờ từ lần nhập trước, When người có quyền hoàn tác một lần nhập 200 căn, Then
  ở cả hai mức, bước gỡ căn đọc không quá 200 dòng tin trên căn chờ, cả lúc thống kê trống lẫn lúc vừa làm mới.
- AC-2 (cross-layer): Given cùng một lần nhập, When hoàn tác, Then kết quả y như trước: tin bị xoá, tin được giữ, căn chờ bị gỡ, căn chờ
  còn tin khác hoặc đã khớp danh mục được giữ; sàn khác không đổi dòng nào.
- AC-3 (cross-layer): Given hai lần nhập 400 và 1.600 căn chờ, When hoàn tác từng lần, Then số câu lệnh gửi tới cơ sở dữ liệu bằng nhau; mã
  hoàn tác từng căn một trước 32ec8d0e7 thì phải đỏ.
- AC-4 (cross-layer): Given bài đo của AC-7 đã ký, When chạy, Then thống kê được làm mới ngay trước mỗi lượt đo và mọi mức giữ nguyên: tỉ lệ
  1.600 / 400 căn không quá 6, mỗi lượt 1.600 căn không quá 15 giây, ba cỡ, ba lượt mỗi cỡ;
  bài xanh ba lần chạy liền; phép đo AC-7 của hồ sơ đã ký, cả chiều xanh lẫn chiều đỏ, vẫn đạt trên cây này.
- AC-5 (cross-layer): Given cơ sở dữ liệu ở bản trước, When chạy migration 071, Then thêm đúng một chỉ mục; bảng, cột, ràng buộc, luật theo dòng,
  quyền, hàm và trigger không đổi; chạy lần hai không làm gì; một migration số nhỏ hơn tới sau 071 vẫn được áp; bộ kiểm cách ly giữa các sàn vẫn xanh.
- AC-6: Given PR của hàng, When so với main, Then chỉ đổi migration 071, bài đo hoàn tác, hồ sơ này, trang wiki, và sổ chạy
  cùng báo cáo của hồ sơ khác phải ghim lại; không tệp nào trong `src/` đổi; tệp bài đo chỉ thêm dòng, không bỏ hay sửa dòng nào.

## Vai × Màn

Hàng này không có màn, không đổi vai nào vào màn nào.

## Coverage

Bỏ quét hình thái (sổ quyết định, dòng `descope`); các ca kê tay:

- Trục sàn lúc hoàn tác: trống | đã có tin trên căn chờ → AC-3, AC-4 | AC-1.
- Trục thống kê: trống | vừa làm mới → AC-1 đo cả hai; AC-4 chỉ đo lúc vừa làm mới, xem Notes; AC-3 không phụ thuộc.
- Trục cỡ: 400 | 800 | 1.600 → AC-3, AC-4; 5.000 là trần của một tệp, đo một lần trước Cổng Phạm vi, không lặp lại lúc chấm.
- Trục kết quả: tin xoá | tin giữ | căn gỡ | căn giữ | sàn khác → AC-2.
- Trục migration: cấu trúc | quyền và luật | chạy lại → AC-5.

## Out of scope

- Câu xoá tin lúc thống kê trống. Gặp ở cơ sở dữ liệu mới dựng, tức có thể gặp ở sàn đầu tiên nhập rồi hoàn tác ngay. 5.000 căn mất 0,5 giây nếu là
  lần nhập đầu, khoảng 4 giây nếu trước đó đã có hai lần nhập và hoàn tác (`so-do/ke-hoach-thong-ke-trong-va-moi.txt`). Chưa có trần nào
  được duyệt cho 5.000 căn.
- Sàn có dưới 400 tin trên căn chờ: Postgres có thể vẫn đọc cả bảng nhỏ; không hứa số dòng. Sàn có 60 tin hoàn tác
  5.000 căn mất 1,4 giây khi chưa có chỉ mục.
- Các câu khác đọc bảng này (Bảng hàng, tìm căn, gắn căn): không đo, không hứa nhanh hơn.
- `src/modules/imports/store.ts`: hàng khác đang sửa tệp ấy.
- Tốc độ nhập tệp. Thêm một chỉ mục làm mỗi tin trên căn chờ ghi thêm một mục, không đo riêng.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- AC-4 đổi điều kiện đo của một tiêu chí đã ký ở hồ sơ khác, không đổi mức nào. Đổi lại: bài ấy không còn đo lúc thống kê trống.
- Chưa biết hạn thời gian của một câu lệnh hay một yêu cầu trên bản thử và bản chính thức: kho không khai hạn nào, đọc ở máy chủ thì
  cần khoá bí mật hoặc đúng tài khoản. Nếu hạn ngắn hơn thời gian ở bảng trên thì lần hoàn tác hỏng, không chỉ chậm.
- Bài đo giờ của AC-7 đã mất chiều đỏ từ trước hàng này: mã hoàn tác cũ, từng mất 287,8 giây cho 1.600 căn, đặt trên main ngày 22/12 chỉ
  mất 3,3 giây với tỉ lệ 4,15, nên bài xanh; có làm mới thống kê thì 4,07, cũng xanh. Trên cây ngày 19/12 (32ec8d0e7), cũng mã cũ ấy và cũng
  làm mới thống kê thì 1.600 căn mất 321 giây và bài đỏ. Vậy câu làm mới không làm mất chiều đỏ; mã cũ nhanh lên vì các thay đổi sau ngày 19/12,
  nhiều khả năng là migration 062 và 063 (hỏi quyền một lần cho mỗi câu), chưa tách riêng từng cái. AC-3 đếm câu lệnh để bắt lại lỗi ấy. Số thô: `so-do/doi-chung-ma-cu.txt`.
- Số 071 do giám sát đợt giữ; trình áp migration nhận số nhảy cóc nên 071 vào trước 064–070 được.
- Tạo chỉ mục khoá ghi bảng trong lúc tạo, và phải chờ các lần ghi đang dở xong trước. Ước lượng dưới một giây vì bảng nhỏ; chưa đo trên
  bản chính thức.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-23:
  - Ngoài-1: Nếu sau này bài kiểm không còn đo được số dòng đã đọc, nó vẫn báo đạt. Khi đó việc hoàn tác lô lớn có thể chậm trở lại mà không ai được báo.
  - Ngoài-2: Bài kiểm có thể không nhận ra rằng nó đã không đo đúng tình huống cơ sở dữ liệu mới dựng. Người dùng không thấy gì khác trên sản phẩm.
  - Ngoài-3: Việc khẳng định bản cập nhật cơ sở dữ liệu không đổi gì ngoài phần tăng tốc mới được chứng chắc cho một phần các loại thay đổi. Nếu có thay đổi ngoài ý muốn ở loại khác, bài kiểm có thể bỏ lọt.
