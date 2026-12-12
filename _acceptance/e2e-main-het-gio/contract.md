---
schema_version: 1
feature: Bài đi nút thôi chờ hết 3 giây cho mỗi nút mở trong ngăn hồ sơ, và mọi lượt đi đã quá 20 giây trên job e2e của main được hạn 60 giây; điều bài khẳng định không đổi, không thử lại
slug: e2e-main-het-gio
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tests]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-12
design_doc: _acceptance/e2e-main-het-gio/design.md
---

# Acceptance Contract: e2e-main-het-gio

## Context

Job `e2e` của main đỏ vì lượt đi nút của lane không phiên (`tests/e2e/may-giu-nut.spec.ts`) chạm hạn 30 giây. Hai
lượt job gần nhất: 48737010193 (`1c411a0d`, bốn lượt đi đỏ) và 48825648935 (`af1b22f8`, hai lượt đi đỏ). Nhánh đã có
hai sửa (`42b5d3b6`, `4f52e23e`) và đã nhận main `a4d0ce1b` (`2f6f31ac`). Hai ca AC-2 của `chuan-hoa-mau` để lại cho hàng
V-2. Số đo từng lượt đi ở design doc.

## Criteria

- **AC-1** — đóng đúng lớp nút mở mở ra
  - Given: máy đi nút đang ở trong ngăn hồ sơ, một `role="dialog"` đứng mở suốt lượt đi các nút mở của nó.
  - When: máy đóng lớp mà một nút mở vừa mở (`dongLop` trong `tests/e2e/nut-cho-do.ts`).
  - Then: nó chỉ chờ lớp ở vị trí `before` (số lớp đếm ngay trước khi bấm nút ấy) biến mất, không bao giờ chờ lớp
    đứng trước nó. Mọi chỗ gọi `dongLop` truyền đúng số `before` đếm trong cùng vòng lặp, trước lần bấm.
- **AC-2** — danh sách 60 giây
  - Given: các lượt đi của lane không phiên, mỗi lượt là màn × vai × khổ, dựng từ sổ màn.
  - When: một lượt đi bắt đầu.
  - Then: lượt ấy được 60 giây khi và chỉ khi nó thuộc một trong ba nhóm; mọi lượt khác giữ 30 giây của tệp.
    - 8 lượt của `NUT_BI_CHE` như trên main.
    - Mỗi màn đọc `?role=` (`ROLE_SCREENS`) × mỗi vai của sổ × khổ 1024, 1440: 16 lượt, dựng từ sổ, không viết tay.
    - contacts × ListAgent, BuyerAgent, TeamLead · 414: 3 lượt (Hỏi-1).

    Tổng 27 lượt. Bài tự kiểm «60 s: moi ca trong danh sach la mot luot that cua lan nay» đọc toàn bộ danh sách.

    Tập này dựng theo khuyến nghị của Hỏi-1 và Hỏi-2. Câu trả lời khác thì sửa hồ sơ trước S3:

    | Hỏi-1 | Hỏi-2 | Tổng | Lượt thiếu trên bản gốc nhánh |
    |---|---|---|---|
    | làm trong #217 | dựng từ sổ | 27 | 19 |
    | tách hàng | dựng từ sổ | 24 | 16 |
    | làm trong #217 | kê tay | 21 | 13 |
    | tách hàng | kê tay | 18 | 10 |

    Phần khổ máy tính đi theo sổ: thêm một vai vào sổ thì tập tăng đúng 2 lượt cho mỗi màn đọc `?role=`.
- **AC-3** — điều bài khẳng định không đổi
  - Given: diff của `may-giu-nut.spec.ts` và `nut-cho-do.ts` so với gốc nhánh (`git merge-base HEAD origin/main`).
  - When: soi từng dòng.
  - Then: diff chỉ gồm những dòng sau.
    - Dòng bị bỏ chỉ là hai chỗ đọc `NUT_BI_CHE` thay bằng tập 60 giây, cùng thân và lời gọi cũ của `dongLop`.
    - Dòng thêm chỉ là định nghĩa các tập 60 giây, thân mới của `dongLop`, lời gọi mới và chú thích.

    Không dòng `expect` nào bị bỏ hay sửa. Không thêm `retries`, `test.slow`, hay hạn nào khác 60 giây.
- **AC-4** — lane không phiên xanh ở bốn khổ
  - Given: máy chạy `tests/e2e/may-giu-nut.spec.ts` ở 360, 414, 1024, 1440, không thử lại.
  - When: lượt chạy xong.
  - Then: 0 ca đỏ, và mọi lượt đi màn × vai của sổ đều chạy ở từng khổ.
    - In thời gian từng lượt đi cạnh hạn của nó, để người ký thấy khoảng cách tới hạn.
    - Số giây là thông tin, không phải điều kiện đạt.
- **AC-5** — lane có phiên vẫn xanh
  - Given: `tests/e2e-db/may-giu-nut.spec.ts` dùng chung `nut-cho-do.ts`, chạy với bốn phiên vai thật trên Postgres
    dùng-một-lần.
  - When: máy chạy các dự án `vai-*` của nó, không thử lại.
  - Then: 0 ca đỏ, và cơ sở dữ liệu không còn cơ sở `cach_ly_%` sót sau lượt chạy.
- **AC-6** — nhật ký nói đúng điều đã sửa và điều để lại (judgment)
  - Given: dòng nhật ký `wiki/log/2026-12-07-03-s-a-job-e2e-tr-n-main-d504e4df-9539bd77.md`.
  - When: người đọc chỉ đọc dòng ấy.
  - Then: dòng ấy nói ba điều.
    - Lượt đi thôi chờ hết 3 giây cho mỗi nút mở trong ngăn hồ sơ.
    - Nhóm lượt đi nào được 60 giây, theo ngưỡng 20 giây.
    - Hai ca AC-2 của `chuan-hoa-mau` để lại cho hàng V-2.

## Coverage

Một trục: mọi lượt đi của lane không phiên đã quá 20 giây ở ít nhất một trong hai lượt job của main (48737010193,
48825648935). Đây là ngưỡng tệp dùng để cấp 60 giây. Thước CE: `so-do/luot-job-main.txt`, gồm 80 lượt đi và 160 số đo
trích từ nhật ký hai lượt job. E2 đọc tệp ấy và đòi mọi lượt quá 20 giây nằm trong tập 60 giây mà nó đọc từ chính mã của
tệp spec.

| Lượt đi quá 20 s | Số lượt | Hạn trên main | Sau hàng này | AC |
|---|---|---|---|---|
| contacts × 3 vai · 360, sent · 360 (đã có trong `NUT_BI_CHE`) | 4 | 60 | 60 | AC-2 |
| inventory × 4 vai · 1024, 1440 | 8 | 30 | 60 | AC-2, AC-4 |
| contacts × ListAgent, BuyerAgent, TeamLead · 1024, 1440 | 6 | 30 | 60 | AC-2, AC-4 |
| contacts × ListAgent, BuyerAgent, TeamLead · 414 | 3 | 30 | 60 (Hỏi-1) | AC-2, AC-4 |

Sau hàng này không còn lượt đi nào quá 20 giây mà giữ hạn 30 giây. Lượt chậm nhất còn hạn 30 giây là today × khach ·
1440 với 17,3 s, biên 12,7 s; kế đó là today × khach · 1024 (17,2 s) và contacts × CompanyAdmin · 414 (17,1 s). Mẫu chỉ
có hai lượt job, và không quét hình thái đủ trục (Hỏi-3).

## Out of scope

- Hai ca AC-2 của `tests/e2e/chuan-hoa-mau.spec.ts` ở 1440: hàng V-2 (commit `4f52e23e`).
- Ca AC-6 của `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts` ở 1024, 1440: đỏ ở lượt 48737010193 do `toBeVisible`, không
  phải hết giờ, và xanh ở lượt 48825648935.
- Làm nhanh chính lượt đi, hay đo vì sao máy chạy job chậm hơn máy chủ kho.
- Ghim lại hồ sơ `may-giu-nut` và `trong-chan-khung-chu-trinh-duyet`. Hai hồ sơ đã cũ trên main trước thay đổi này, và lưới
  trước-gộp không đòi.
- Cho job `e2e` chạy trên PR.

## Notes

- Job `e2e` chỉ chạy khi đẩy lên main, nên PR không có số của job ấy. Bằng chứng trên máy là E4, E5 và lượt `make e2e`
  riêng của luật 35 đợt `studio`, chạy trước lượt chấm.
- E1 đo cấu trúc: nó không đo số giây tiết kiệm được. E4 in số giây từng lượt đi nhưng không lấy làm điều kiện đạt.
- Ngoài-1 (máy định tuyến 2026-12-12, đề xuất S4 known-limits): Lời mô tả của phép kiểm còn nêu mốc so sánh cũ, trong khi phép đo dùng mốc cố định. Kết quả hiện vẫn đúng, chỉ có người đọc hồ sơ dễ hiểu nhầm. — `_acceptance/e2e-main-het-gio/evals.yaml`
- Ngoài-2 (máy định tuyến 2026-12-12, đề xuất S4 known-limits): Nếu mọi lượt đi của lane có phiên đều bị bỏ qua, phép kiểm vẫn báo xanh. Khi đó ta tưởng nút chờ đỏ đã được kiểm với vai thật nhưng thực ra chưa chạy lượt nào. — `_acceptance/e2e-main-het-gio/rang/chay.sh`
- Ngoài-3 (máy định tuyến 2026-12-12, đề xuất S4 known-limits): Khi lệnh so sánh tệp hỏng, phép kiểm có thể bỏ sót một tệp mà vẫn báo xanh. Một thay đổi ngoài phép có thể lọt qua mà không ai thấy. — `_acceptance/e2e-main-het-gio/rang/kiem-diff.mjs`
- Ngoài-4 (máy định tuyến 2026-12-12, đề xuất S4 known-limits): Bảng thời gian từng lượt đi được chép tay, nên một con số chép sai có thể làm phép kiểm báo xanh dù có lượt đi chậm hơn hạn cũ. Bài vẫn có thể đỏ trên máy chủ sau này. — `_acceptance/e2e-main-het-gio/so-do/luot-job-main.txt`
- Ngoài-5 (máy định tuyến 2026-12-12, đề xuất S4 known-limits): Phép kiểm cách đóng lớp chỉ xem chuỗi chữ, nên một sửa sau này đếm lớp sai có thể lọt qua. Khi đó bài đi nút có thể lại chờ nhầm lớp và hết giờ. — `_acceptance/e2e-main-het-gio/rang/kiem-dong-lop.mjs`
- Ngoài-6 (máy định tuyến 2026-12-12, đề xuất S4 known-limits): Phép kiểm chỉ đếm số lượt được thêm 60 giây khi thêm vai, không kiểm đúng lượt nào. Một sửa sai khổ vẫn qua, khiến lượt đi cần thêm giờ vẫn giữ hạn 30 giây và đỏ trên máy chủ. — `_acceptance/e2e-main-het-gio/rang/kiem-60.mjs`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-12:
  - Ngoài-1: Lời mô tả của E3 và hợp đồng còn nêu mốc so sánh cũ (điểm rẽ nhánh), trong khi phép đo dùng mốc cố định a4d0ce1b.
  - Ngoài-2: Nếu mọi lượt đi của lane có phiên đều bị bỏ qua, E5 vẫn báo xanh vì đếm cả bước đăng nhập.
  - Ngoài-3: Khi lệnh so sánh tệp hỏng, E3 có thể bỏ sót một tệp mà vẫn báo xanh.
  - Ngoài-4: Bảng thời gian từng lượt đi của job main được chép tay, nên một con số chép sai có thể lọt qua E2.
  - Ngoài-5: E1 chỉ xem chuỗi chữ của phép đếm lớp, nên một sửa đếm lớp sai sau này có thể lọt qua.
  - Ngoài-6: Phép kiểm «tập 60 giây đi theo sổ» chỉ so số lượt tăng, không so đúng lượt nào.
  - AC-4 (mục trong hợp đồng, chủ kho chấp nhận có tên: «AC-4: ký»): E4 không đối số lượt đi của từng khổ với sổ màn × vai, nên thiếu một khổ hay vài lượt đi vẫn xanh. Lượt chấm 1 chạy đủ 20/20 lượt ở cả bốn khổ; làm chặt phép kiểm thành một hàng việc sau.
