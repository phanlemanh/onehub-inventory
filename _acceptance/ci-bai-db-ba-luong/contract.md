---
schema_version: 1
feature: Bài cơ sở dữ liệu của CI chia làm hai phần, để không còn sát hạn 90 phút
slug: ci-bai-db-ba-luong
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ci]
status: signed-off
design_doc: _acceptance/ci-bai-db-ba-luong/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-23
---

# Acceptance Contract: ci-bai-db-ba-luong

## Context

Phần `cach-ly-bai-db` của CI chạy bộ kiểm cách ly rồi chạy lần lượt mọi tệp `tests/db/*.db.test.ts` trên một Postgres. Hạn của phần là 90
phút. Ngày 23/12/2026, PR của DT-9 mất 88 phút: cách ly 257 giây, bài cơ sở dữ liệu 4.864 giây. Khi DT-9, NT-D và DT-11 cùng ở `main`, máy
GitHub chậm như lượt ấy dự báo mất 94 tới 100 phút, tức là đỏ vì hết giờ.

Hàng này chia các tệp ấy thành hai phần CI chạy cùng lúc, mỗi phần một máy và một Postgres. Không bớt bài, không nới hạn giờ.

Thứ tự vào `main`: DT-9, rồi hàng này, rồi NT-D. Chủ kho quyết ở Hỏi-1 của thẻ, cùng các lối khác và cái giá của chúng.

Source input: yêu cầu của giám sát đợt ngày 22 và 23/12/2026; chủ kho mở hàng ngày 23/12/2026 («Mở hàng»). Tên hồ sơ giữ theo lối ba luồng đã
bỏ, để khỏi đổi mã hàng.

## Criteria

- AC-1: Given danh sách tệp `tests/db/*.db.test.ts` trong kho, When chia làm hai nửa theo thứ tự tên, tệp lẻ vào nửa 1 và tệp chẵn vào nửa 2, Then
  mỗi tệp ở đúng một nửa. Tệp mới tự có chỗ, không ai phải khai. Tệp bị sót hay nằm ở cả hai nửa thì bài canh đỏ và nêu tên tệp.
- AC-2: Given `make ci-db` với bước `bai-db-1` hoặc `bai-db-2`, When chạy, Then nó chạy đúng nửa ấy, từng tệp một như hôm nay, ghi
  `bai-db-1.json` hoặc `bai-db-2.json`, và bước đỏ khi có một ca đỏ. Bước `bai-db` và lệnh `make ci-db` không tham số giữ nguyên như hôm nay.
- AC-3: Given `ci.yml` sau khi chủ kho áp bản vá, When đọc ma trận `e2e-db-phan`, Then có đúng mười một phần: `bai-db-1`, `cach-ly-bai-db` (cách
  ly rồi nửa 2), và chín phần trình duyệt không đổi. Hạn 90 phút, Postgres riêng, tải báo cáo và luật «một phần đỏ thì cả nhóm đỏ» giữ nguyên. Mọi
  tên phần mà bộ kiểm của hồ sơ đã ký đang tìm vẫn có trong ma trận.
- AC-4: Given báo cáo của hai nửa, When chạy bước `dem` và `make bai-do`, Then hai báo cáo được đọc như một. Thiếu một nửa, hoặc một nửa có hai
  lần, thì `dem` đỏ và nêu tên báo cáo; `make bai-do` in đúng lệnh chạy lại ca đỏ của cả hai nửa.
- AC-5: Given máy của dãy, When chạy `make ci-db-chia-phan`, Then nó chạy đúng mười một phần như `ci.yml`. Hai nửa chạy nối đuôi trên cùng một
  Postgres thứ hai, nên máy không nặng hơn hôm nay.
- AC-6: Given một lượt CI trọn trên PR của hàng này, When đọc kết quả, Then mọi phần xanh, tập tên ca cơ sở dữ liệu của hai nửa cộng lại bằng tập
  tên ca của kho, và mỗi nửa không quá 70 phút khi quy về máy chậm nhất đã đo. Lượt ấy phải chạy trên đúng mã đem nghiệm thu.
- AC-7: Given hai nửa lệch dần khi có thêm bài, When báo cáo của một nửa dài quá 65 phút, Then bước `dem` in cảnh báo ở trang của lượt CI, nêu
  nửa ấy và số phút, và không làm đỏ. Đúng 65 phút thì chưa cảnh báo.
- AC-8: Given hàng này xong, When so với `main`, Then không tệp nào trong `tests/db/` hay cấu hình chạy bài đổi, `ci.yml` chỉ đổi đúng những dòng
  đã nêu trong thiết kế, và không có thêm `skip`, `retry` hay hạn giờ nào được nới.

## Đường đo

- Thước: mỗi nửa không quá 70 phút khi quy về máy chậm nhất đã đo · số từ: E6 · bảo đảm bởi: AC-6

## Coverage

- Trục một tệp bài: ở nửa 1 · ở nửa 2 · mới thêm · bị sót · chạy hai lần [thước CE: danh sách tệp trong `tests/db/`] → AC-1
- Trục lệnh gọi: từng nửa · trọn bước cũ · không tham số · chia phần trên máy của dãy · CI [thước CE: các lệnh gọi `ci-db.sh`] → AC-2, AC-3, AC-5
- Trục người đọc báo cáo: `dem` · `make bai-do` · bộ kiểm của hồ sơ đã ký tìm phần theo tên [thước CE: tìm `bai-db` trong kho] → AC-3, AC-4
- Trục kết cục: xanh · ca đỏ · thiếu một báo cáo · báo cáo hai lần · quá dài [thước CE: các lối thoát của `ci-db.sh` và `dem`] → AC-2, AC-4, AC-7
- Trục tốc độ máy GitHub: nhanh · chậm nhất đã đo [thước CE: mười lượt trọn 21 tới 23/12] → AC-6

## Out of scope

- OOS-1 — Đổi hạn 90 phút, bớt hay sửa bài trong `tests/db/`.
- OOS-2 — Tự cân hai nửa theo số giờ. Khi có cảnh báo của AC-7 thì chia lại bằng một việc riêng.
- OOS-3 — Chia thêm các phần trình duyệt. Phần trình duyệt lâu nhất đã đo là 56 phút.
- OOS-4 — Chạy hai nửa cùng lúc trên máy của dãy.

## Giới hạn đã biết

- Một PR chờ CI gần như không ngắn đi: sau hàng này phần lâu nhất vẫn là một phần cỡ 55 phút. Cái được là không còn hết giờ.
- Mỗi lượt CI dùng thêm một máy GitHub.
- Nếu cả hai nửa đều mất báo cáo mà vẫn xanh thì `dem` chỉ in một dòng, không đỏ, như hôm nay.

## Notes

- Hạng T3 vì chạm `db/**`; có Cổng Kế hoạch.
- Mười phần của `e2e-db-phan` là số chủ kho đã chốt ngày 05/12/2026 (hồ sơ `bo-thu-dang-nhap-duoi-tran`). Duyệt hợp đồng này là đổi mười thành
  mười một.
- Agent không được sửa `.github/workflows/`. Bản vá nằm trong hồ sơ, chủ kho áp bằng một lệnh trên nhánh. PR sửa một hàng đang có của `ci.yml`,
  nên cần lời gộp của chủ kho.
- Hồ sơ đã ký `ci-db-chia-phan-tren-may` hứa mười phần và mười hai bước cho lệnh trên máy của dãy; hàng này đổi thành mười một và mười ba.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-24:
  - Ngoài-1: Phần đầu của lệnh xem bài đỏ chưa nói tới trường hợp kết quả chưa đủ; khi chạy thì lệnh vẫn báo đúng.
  - Ngoài-3: Cả hai nửa cùng mất báo cáo thì `make bai-do` vẫn nói không có bài đỏ; phần hỏng vẫn hiện ở trang của lượt CI.
  - Ngoài-4: Ba nhánh đỏ của phép đo «không nới gì» (E8) chưa được thử là sẽ báo đỏ.
  - Ngoài-5: Phép đo ấy mới thử một trong ba dòng cũ của `ci.yml` quay lại.
  - Ngoài-8: PR kèm một sửa nhỏ ở bài trình duyệt của DT-9: đợi trang có tiêu đề rồi mới kiểm.
  - Ngoài-14: Ca «đúng 65 phút thì không cảnh báo» vẫn xanh khi bước đếm dừng giữa chừng, và chỉ thử ở một nửa.

### Hồ sơ đã ký chịu ảnh hưởng

Không hồ sơ nào phải ghim lại để gộp hàng này. Ai chạy lại chúng về sau thì dự kiến gặp:

| Hồ sơ | Phép đo | Sau hàng này |
| --- | --- | --- |
| `ci-db-chia-phan-tren-may` | E1 tới E6 | xanh: chạy các bài của kho, số mới nằm trong bài |
| `ci-db-chia-phan-tren-may` | E7 | đỏ từ trước, đã chạy thử ngày 23/12: nó so với mã ngày 14/12 |
| `ci-db-chia-phan-tren-may` | E9 | đỏ trên nhánh này, xanh lại sau khi gộp |
| `bo-thu-dang-nhap-duoi-tran` | E1, E3, E4, E5, E8 | xanh: chạy các bài của kho |
| `bo-thu-dang-nhap-duoi-tran` | E6 | đỏ hẳn nếu đo trên lượt CI mới, vì phép đo ghi cứng mười phần. Lượt cũ vẫn đọc được |
| `sua-sau-gop-19a` | E4 | vế tên phần vẫn đúng, vì giữ tên `cach-ly-bai-db` |

### Bài cũ đổi

| Tệp | Được đổi gì |
| --- | --- |
| tests/ci-yml-patch.test.ts | danh sách phần đã chốt: hàng `cach-ly-bai-db` chạy nửa 2, thêm hàng `bai-db-1`; số phần 10 thành 11 |
| tests/ci-db-chia-phan.test.ts | số phần 10 thành 11, số bước 12 thành 13, ca của Postgres thứ hai nhận hai nửa nối đuôi; `ci-db.sh` giả và luật quy đổi nhận hai phần cơ sở dữ liệu |
| tests/ci-db.test.ts | chỉ thêm ca |
| tests/dem-giao-nhan.test.ts | chỉ thêm ca |
| tests/bai-do.test.ts | chỉ thêm ca |
