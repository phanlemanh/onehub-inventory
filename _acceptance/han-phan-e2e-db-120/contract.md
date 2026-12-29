---
schema_version: 1
feature: Mỗi phần của việc e2e-db trên CI được chạy tới 150 phút thay cho 90; hai việc còn lại của e2e-db giữ 90; không bớt, không nới bài kiểm nào
slug: han-phan-e2e-db-120
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ci]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-28
design_doc: _acceptance/han-phan-e2e-db-120/design.md
---

# Acceptance Contract: han-phan-e2e-db-120

## Context

Việc `e2e-db` của CI chạy mười một phần cùng lúc, mỗi phần có hạn 90 phút. Hàng ZL-3 thêm bài ở khổ 1440. Ngày 26/12 phần
`co-phien-1440-1` của PR 455 bị dừng ở phút 90, khi mọi bài đã in kết quả. Lượt sau, ngày 27/12, xanh ở 86 phút: chỉ còn dư 4 phút, nên gặp máy
GitHub chậm là lại chạm hạn. Cùng ngày, PR 460 bị dừng ở phút 90 như vậy, và lượt của `main` (`b2fa5ee9c`, lượt 52123072274) bị dừng ở hai phần: `co-phien-1440-1` và `cach-ly-bai-db`. Chạm hạn không chặn gộp, nhưng làm `e2e-db` đỏ, và lời chủ kho là gộp khi CI xanh.

Chủ kho mới đồng ý **120**, ngày 27/12/2026, 21:51: «Hạn CI 120 phút: đồng ý». Chủ kho **chưa** đồng ý 150. Bản này khuyên 150 vì số đo sau lời ấy: lượt
`main` 52123072274 bị cắt ở `cach-ly-bai-db`, và phần ấy ước cần 114 tới 124 phút trên máy chậm như vậy. Con số 150 chỉ có hiệu lực khi chủ kho duyệt hợp đồng này.

Người dùng sản phẩm không thấy gì đổi. Hàng này chỉ đổi một hạn giờ của CI và bài kiểm canh hạn ấy. Luật sản phẩm: không
chạm luật nào. Chủ kho tự sửa `.github/workflows/ci.yml`; máy không sửa tệp ấy.

## Bài kiểm chưa nằm trong nhánh

Lúc hồ sơ còn nháp, `tests/ci-yml-patch.test.ts` trên nhánh đúng bằng bản của `main`; phần đổi chỉ nằm ở `rang/bai-kiem.patch`. Cổng không
nhận mã đi kèm hồ sơ nháp. Sau khi chủ kho duyệt phạm vi và sửa dòng 204, máy phải áp lại bản vá trong một lần ghi, rồi chạy đủ
`make check` và ba phép đo **trước khi mở PR**. Trước lúc ấy E1, E2 và E3 đỏ là đúng.

## Lời đã ký mà hàng này thay

Con số 90 của `e2e-db-phan` nằm trong ba hồ sơ đã ký. Duyệt hợp đồng này là thay con số ấy ở cả ba, chỉ cho `e2e-db-phan`:

| Hồ sơ | Chỗ hứa 90 | Sau hàng này |
|---|---|---|
| `e2e-db-narrow-on-pr` | AC-5 (lời chủ kho 02/12) | phần: 150; `e2e-db-khoa` và `e2e-db`: 90 |
| `bo-thu-dang-nhap-duoi-tran` | AC-1, AC-10 | như trên |
| `ci-bai-db-ba-luong` | AC-3; OOS-1 để việc đổi hạn ra ngoài hàng ấy | như trên |

Không sửa chữ trong ba hồ sơ ấy: chúng ghi đúng điều đã ký lúc đó.

## Criteria

- **AC-1** — đúng một loại việc được thêm giờ
  - Given: `ci.yml` của cây đang chấm.
  - When: bài kiểm của kho đọc hạn của ba việc `e2e-db-khoa`, `e2e-db-phan`, `e2e-db`.
  - Then: `e2e-db-phan` là 150, hai việc kia là 90, cả tệp bài kiểm xanh và không ca nào bị bỏ qua.
    - Đổi hạn của bất kỳ việc nào trong ba việc thì bài đỏ, nêu tên việc, số đọc được và số phải có.
- **AC-2** — `ci.yml` không đổi gì khác
  - Given: nhánh của hàng và chỗ nó tách khỏi `main`, tìm bằng `git merge-base HEAD origin/main`.
  - When: so `ci.yml` của hai bên từng dòng.
  - Then: đúng một dòng mã đổi, là hạn của `e2e-db-phan`. Dòng chú thích nói về hạn (dòng 113) để nguyên hay sửa đều được; đã sửa thì phải có cả hai số 90 và 150.
    - Nhánh không đổi tệp nào ngoài `ci.yml`, `tests/ci-yml-patch.test.ts`, hồ sơ này và `wiki/log/`.
    - Thêm, bớt hay đổi một dòng khác thì phép so đỏ và in chỗ lệch đầu tiên, cả chữ ở gốc lẫn chữ nay.
- **AC-3** — bài kiểm chỉ đổi đúng chỗ đã duyệt
  - Given: `tests/ci-yml-patch.test.ts` ở chỗ nhánh tách khỏi `main`, và bản vá `rang/bai-kiem.patch` duyệt cùng hợp đồng này.
  - When: áp bản vá lên tệp ấy trong bộ nhớ rồi so với tệp của nhánh.
  - Then: giống từng byte. Bớt một ca, bỏ qua một ca hay nới một phép so ở bất kỳ đâu trong tệp thì đỏ.

## Coverage

Bài toán một chiều: một con số, ba việc mang nó, một tệp bài canh nó.

| Chỗ | Trong hồ sơ | AC |
|---|---|---|
| Hạn của phần, của việc giữ khoá, của việc tổng | có, mỗi việc một ca đỏ | AC-1 |
| Các dòng khác của `ci.yml` | có, so từng dòng | AC-2 |
| Các ca khác của tệp bài kiểm | có, so từng byte | AC-3 |
| Khối `e2e` | không: khối ấy không khai hạn, theo mặc định 360 phút của GitHub | — |
| Một lượt CI dài hơn 90 phút chạy tới cùng | không đo trước khi gộp, xem Giới hạn của `design.md` | — |

## Out of scope

- Chia phần 1440 thành ba, hay chia khối `e2e`: để sau 31/12, theo lời chủ kho.
- Làm bài kiểm nhanh hơn, bớt bài, thêm thử lại.
- Sửa các bài đang đỏ thật trên `main`. Hàng này chỉ gỡ cái đỏ vì hết giờ.
- Sửa ba hồ sơ đã ký nêu trên, kể cả phép đo của chúng.

## Notes

- Phép đo `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/khong-noi.mjs` (1W-10) sẽ **đỏ** nếu có ai chạy lại sau hàng này:
  nó đòi hạn của mọi việc `e2e-db` là 90. Đó là hệ quả của việc thay lời hứa, không phải lỗi mới. Cổng không tự chạy lại nó.
- Trên nhánh của hàng này, phép đo `bai-cu.py` của `e2e-db-release-pr` cũng đỏ, vì nó không cho tệp bài kiểm mất dòng nào.
  Vào `main` rồi thì nó so với `main` mới nên hết đỏ vì lý do này.
- Dư địa ở ca chậm nhất đã gặp, theo số ước: khoảng 26 phút, với `cach-ly-bai-db` (ước 114 tới 124 phút trên máy chậm
  như lượt 52123072274). Một phần bị treo thật thì báo đỏ muộn hơn tối đa 60 phút so với hạn 90. Hàng này bớt phần lớn các lần bị cắt, không hứa hết. Muốn chắc thì chia lại hai nửa bài cơ sở dữ liệu ở một hàng sau.
- Chủ kho chỉ sửa dòng 204 thì dòng chú thích 113 còn ghi «90 minutes for each of its jobs», sai với việc của các phần. Không
  ảnh hưởng tới máy; câu mẫu để sửa cùng lúc nằm ở `design.md`.
- `bai-db-1` và `cach-ly-bai-db` cũng được chạy tới 150 phút, nhưng `tests/e2e-db/dem-giao-nhan.ts` vẫn cảnh báo «chia lại» từ phút 65.
  Giữ mốc ấy có chủ ý: báo sớm vẫn có ích. Chú thích ở đó còn ghi 90 phút, để hàng sau sửa.
- Cái giá trên `main`: lần gộp sau huỷ lượt CI đang chạy, nên muốn có một lượt trọn thì phải giữ yên `main` lâu hơn, có thể tới hai giờ rưỡi.
- Ngoài-1 (máy định tuyến 2026-12-28, đề xuất S4 known-limits): Người dùng sản phẩm không thấy gì khác. Người đọc cấu hình kiểm tra tự động có thể tưởng mọi phần vẫn bị dừng ở 90 phút, trong khi các phần chạy song song đã được 150 phút. — `.github/workflows/ci.yml`
- Ngoài-2 (máy định tuyến 2026-12-28, đề xuất S4 known-limits): Người dùng sản phẩm không thấy gì khác. Người bảo trì đọc ghi chú của bài kiểm có thể tưởng hạn vẫn là 90 phút cho mọi phần. — `tests/ci-yml-patch.test.ts`
- Ngoài-3 (máy định tuyến 2026-12-28, đề xuất S4 known-limits): Người dùng sản phẩm không thấy gì khác. Nếu sau này bước liệt kê tệp đã đổi bị hỏng và trả về rỗng, phép kiểm sẽ không báo, và một tệp đổi ngoài phạm vi có thể lọt qua phép đo này. — `_acceptance/han-phan-e2e-db-120/rang/so-sanh.mjs`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-29:
  - Ngoài-1: ghi chú trong cấu hình CI còn nói mọi việc của e2e-db có hạn 90 phút, trong khi các phần đã được 150 phút.
  - Ngoài-2: ghi chú trong bài kiểm của CI cũng còn nói hạn 90 phút.
  - Ngoài-3: nếu sau này bước liệt kê tệp đã đổi trả về rỗng thì phép đo riêng của hàng này không báo.
