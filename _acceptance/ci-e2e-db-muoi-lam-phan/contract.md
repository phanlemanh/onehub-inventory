---
schema_version: 1
feature: Việc e2e-db của CI chia thành mười lăm phần thay cho mười một, để không phần nào bị cắt ở 150 phút; không bớt bài nào
slug: ci-e2e-db-muoi-lam-phan
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ci]
status: signed-off
design_doc: _acceptance/ci-e2e-db-muoi-lam-phan/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-30
---

# Acceptance Contract: ci-e2e-db-muoi-lam-phan

## Context

Việc `e2e-db` của CI chạy mười một phần cùng lúc, mỗi phần bị cắt ở phút 150. Trong 60 lượt CI gần nhất tới sáng 30/12/2026, phần
`co-phien-1440-2` bị cắt ba lần và `bai-db-1` một lần. Khi ZL-8 vào `main`, trên máy chậm hai phần `bai-db` ước cần tới 191 và 159 phút, tức là
bị cắt cả hai.

Hàng này chia nhỏ hai nhóm ấy: khổ 1440 từ hai thành bốn phần, bài cơ sở dữ liệu từ hai thành bốn phần. Trần 150 phút giữ nguyên.

Người dùng sản phẩm không thấy gì đổi. Không chạm luật sản phẩm nào.

Thứ tự vào `main`: PR 472, rồi hàng này, rồi ZL-8a, ZL-8 và PR 468.

## Lời đã ký mà hàng này thay

| Hồ sơ | Chỗ hứa | Sau hàng này |
| --- | --- | --- |
| `ci-bai-db-ba-luong` | AC-3, AC-5: đúng mười một phần | mười lăm phần |
| `ci-bai-db-ba-luong` | AC-1, AC-2, AC-4: hai nửa `bai-db`, hai báo cáo đọc như một | bốn phần, bốn báo cáo; `bai-db-1` và `bai-db-2` nay mỗi tên là một phần tư |
| `ci-bai-db-ba-luong` | AC-7: cảnh báo khi một nửa dài quá 65 phút (trần lúc ấy là 90) | cảnh báo khi một phần dài quá 120 phút (trần nay là 150) |
| `bo-thu-dang-nhap-duoi-tran` | mỗi khổ hai nửa | khổ 1440 bốn phần; ba khổ kia vẫn hai nửa |
| `ci-db-chia-phan-tren-may` | lệnh trên máy của dãy chạy đúng các phần của CI | vẫn đúng, với mười lăm phần |

Không sửa chữ trong ba hồ sơ ấy: chúng ghi đúng điều đã ký lúc đó.

## Criteria

- AC-1: Given các tệp `tests/db/**/*.db.test.ts`, When chia theo thứ tự tên vào bốn phần, Then mỗi tệp ở đúng một phần và tệp mới tự có chỗ. Tệp
  bị sót hay nằm ở hai phần thì bài kiểm đỏ và nêu tên tệp.
- AC-2: Given các tệp `tests/e2e-db/*.spec.ts`, When chia khổ 1440 vào bốn phần, Then mỗi tệp ở đúng một phần. Ba khổ kia vẫn hai nửa như cũ, và
  cách gọi hai nửa ở khổ 1440 mà hồ sơ đã ký đang dùng vẫn chạy.
- AC-3: Given `ci.yml` sau khi chủ kho áp bản vá, When đọc ma trận `e2e-db-phan`, Then có đúng mười lăm phần đã nêu trong thiết kế. Trần 150 phút,
  Postgres riêng, việc tải báo cáo và luật «một phần đỏ hay bị cắt thì cả nhóm đỏ» giữ nguyên. Tên `cach-ly-bai-db` vẫn có.
- AC-4: Given báo cáo của các phần, When chạy bước đếm và `make bai-do`, Then bốn báo cáo `bai-db` được đọc như một. Thiếu một báo cáo, hoặc một báo
  cáo có hai lần, thì bước đếm đỏ và nêu tên. Khi các bài trình duyệt về theo từng phần mà mất cả bốn báo cáo `bai-db`, nó cũng đỏ; hôm nay nó xanh.
- AC-5: Given một tệp bài vắng ở riêng một khổ, When chạy bước đếm, Then bước ấy đỏ và nêu tệp cùng khổ. Hôm nay nó xanh, vì chỉ cộng bài đạt của
  mọi khổ. Lượt chạy riêng các bài có ảnh không được tính thay cho lượt thường của khổ 1440.
- AC-6: Given lượt chạy riêng các bài có ảnh từ Zalo giả, When nó ghi báo cáo, Then tên báo cáo không trùng với phần nào của khổ 1440.
- AC-7: Given máy của dãy, When chạy `make ci-db-chia-phan`, Then nó chạy đúng mười lăm phần như `ci.yml`. Bốn phần `bai-db` chạy nối đuôi trên cùng
  một Postgres thứ hai, nên máy không nặng hơn hôm nay.
- AC-8: Given một lượt CI trọn trên PR của hàng này, When đọc mười lăm báo cáo thật của nó, Then mọi phần tự chạy xong, không phần nào bị cắt hay quá
  120 phút, và bước đếm chạy trên các báo cáo ấy xanh. Mỗi bài của kho có mặt ở từng khổ của nó. Bài đỏ hay bị bỏ qua thì phải đỏ hay bị bỏ qua như thế ở
  một lượt `main` đã lưu, có mã lượt và commit.
- AC-9: Given hàng này xong, When so với `main`, Then không tệp bài nào trong `tests/db/` và không tệp `*.spec.ts` nào trong `tests/e2e-db/` đổi, `ci.yml` chỉ đổi đúng
  những dòng nêu trong bản vá, và không có thêm bỏ qua, chạy lại hay nới hạn giờ nào. Năm tệp bài canh được sửa không mất ca nào và không bớt phép so nào
  ngoài các ca đổi tên nêu ở bảng cuối.

## Đường đo

- Thước: không phần nào quá 120 phút · số từ: E8 · bảo đảm bởi: AC-8

## Coverage

- Trục một tệp bài: ở đúng một phần · mới thêm · bị sót · chạy hai lần · chỉ vắng ở một khổ [thước CE: danh sách tệp trong hai thư mục bài] → AC-1, AC-2, AC-5
- Trục người gọi phép chia: CI · máy của dãy · phép đo của hồ sơ đã ký [thước CE: tìm `--lua-chon` và `bai-db-` trong kho] → AC-2, AC-3, AC-7
- Trục người đọc báo cáo: bước đếm · `make bai-do` · lượt bài có ảnh [thước CE: tìm tên báo cáo trong kho] → AC-4, AC-5, AC-6
- Trục kết cục một phần: xanh · đỏ · bị cắt · mất báo cáo · báo cáo hai lần [thước CE: bảng ca của việc tổng trong `tests/ci-yml-patch.test.ts`] → AC-3, AC-4, AC-8

## Out of scope

- OOS-1 — Sửa bài đỏ sẵn, như `tests/e2e-db/hom-nay-quyen.spec.ts:469` ở khổ 1440: đỏ ở hai lượt sáng 30/12, xanh ở một lượt sau đó. Lượt nào bài ấy đỏ
  thì `e2e-db` vẫn đỏ.
- OOS-2 — Nâng trần 150 phút, bớt bài, hay cho chạy lại thêm.
- OOS-3 — Tự cân các phần theo số phút. Phần nào gần trần thì chia lại bằng một việc riêng.
- OOS-4 — Chia việc `e2e` của `main`: đó là PR 472.

## Giới hạn đã biết

- Khi một phần đỏ, CI dừng ở kết quả đỏ và không chạy bước đếm, như hôm nay. Vì vậy AC-8 tự chạy bước đếm trên báo cáo của lượt ấy.
- Một tệp có mặt ở một khổ mà mọi bài đều bị bỏ qua nhầm thì bước đếm của CI không thấy. AC-8 so một lần với `main`; về sau không ai so.
- Khổ 1440 không có cảnh báo sắp chạm trần; chỉ các phần `bai-db` có.
- `make bai-do` với một lượt CI trước hàng này báo thiếu `bai-db-3` và `bai-db-4` rồi thoát 2, vì lượt ấy chỉ có hai báo cáo `bai-db`.
- Trước lượt CI của AC-8, bước đếm mới chưa có kết quả xanh nào trên trọn bộ báo cáo của một lượt CI thật.
- Mỗi lượt CI đầy đủ dùng thêm bốn máy GitHub, và bốn lần dựng máy, mỗi lần khoảng 2 phút. Đã thấy 32 việc chạy cùng lúc mà không phần nào phải chờ.
- Số phút ở `main` sau ZL-8 là số ước: 53/180 tệp khổ 1440 và 35/197 tệp cơ sở dữ liệu chưa chạy trên GitHub lần nào.
- Bộ đọc CI trong hồ sơ `ve-sinh-bai-do-va-luat-cham` chỉ biết tám phần trình duyệt cũ, nên không tự đòi hai phần mới. Việc tổng của CI vẫn đòi đủ.

## Notes

- Hạng T3 vì chạm `db/**` và `mk/**`. Kế hoạch nằm trong thiết kế, trình cùng lúc với hợp đồng để chủ kho chỉ phải trả lời một lần.
- Agent không được sửa `.github/workflows/`. Bản vá nằm trong hồ sơ, chủ kho áp bằng một lệnh.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-30:
  - Ngoài-1: `make bai-do` nói không có bài đỏ khi mất cả bốn báo cáo cơ sở dữ liệu; bước đếm của CI vẫn đỏ ở ca ấy.
  - Ngoài-2: phép E8 có thể bỏ sót một bài đỏ nếu bài cùng khoá đã đạt ở báo cáo khác.
  - Ngoài-3: phép E8 có thể nhận một lượt có bài đỏ mới, nếu bài ấy trùng tên với một bài xanh.
  - Ngoài-4: phép E8 tính lượt bài có ảnh thay cho lượt thường ở khổ 1440, nên không thấy một bài ảnh mất ở lượt thường.
  - Ngoài-5: lấy số liệu của một lượt CI khác mà không xoá bộ cũ thì hai bộ báo cáo có thể lẫn nhau.
  - Ngoài-6: phép E8 không so từng bài của phần không đăng nhập, nên mất một bài ở đó thì nó vẫn báo đủ.
  - Ngoài-7: phép E9 không thấy khi một bài kiểm dạng bảng mất vài hàng.

### Phép đo của hồ sơ đã ký

Theo tiền lệ của hai hàng CI trước, không hồ sơ nào phải ghim lại để gộp; sẽ chạy cổng thật ở cây thử trước khi mở PR. Ai chạy lại chúng về sau thì gặp:

| Hồ sơ | Phép đo | Sau hàng này |
| --- | --- | --- |
| `ci-bai-db-ba-luong` | E1 tới E5, E7 | xanh: các khối bài vẫn mang tên cũ, số phần mới nằm trong bài |
| `ci-bai-db-ba-luong` | E6, E8 | đỏ nếu chạy trên mã mới: phép đo ghi cứng mười một phần và bản vá cũ |
| `bo-thu-dang-nhap-duoi-tran` | E1 tới E5, E8 | xanh: cách gọi hai nửa vẫn chạy |
| `bo-thu-dang-nhap-duoi-tran` | E6 | đỏ nếu chạy trên lượt CI mới, vốn đã vậy từ khi có mười một phần |
| `ci-db-chia-phan-tren-may` | E1 tới E6 | xanh: chạy các bài của kho |

### Bài cũ đổi

| Tệp | Được đổi gì |
| --- | --- |
| `tests/ci-yml-patch.test.ts` | danh sách phần đã chốt và số phần, 11 thành 15; thêm phép so với danh sách Playwright tự liệt kê |
| `tests/ci-db-chia-phan.test.ts` | số phần 11 thành 15, số bước 13 thành 17, chuỗi trên Postgres thứ hai từ hai thành bốn phần; ca bấm giờ từng phần: phần đầu ngủ 5,2 giây thay cho 2,2 và mức so 5 giây thay cho 2, vẫn bắt lỗi tính giây cộng dồn |
| `tests/ci-db.test.ts` | các ca hai nửa `bai-db` thành bốn phần, tên báo cáo bài có ảnh; thêm ca |
| `tests/dem-giao-nhan.test.ts`, `tests/bai-do.test.ts` | các ca hai báo cáo thành bốn, mốc cảnh báo 65 thành 120; thêm ca |
