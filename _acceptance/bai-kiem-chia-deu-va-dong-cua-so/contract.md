---
schema_version: 1
feature: Bài kiểm bớt đỏ vì hết giờ, hết bộ nhớ hay đọc sớm; không bớt bài nào, không nới hạn nào
slug: bai-kiem-chia-deu-va-dong-cua-so
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ci]
status: signed-off
design_doc: _acceptance/bai-kiem-chia-deu-va-dong-cua-so/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-31
---

# Acceptance Contract: bai-kiem-chia-deu-va-dong-cua-so

## Context

Ngày 31/12/2026, phần `co-phien-1440-2` của CI chạm trần 150 phút và bị cắt khi còn 2 trên 529 bài chưa có kết quả. Cùng ngày, trình duyệt dồn tới
12 GB trên máy 16 GB, một bài cách ly chạy bộ cách ly ba lần nối nhau từng quá hạn 480 giây, một bài đọc màn lúc còn khung chờ, và lệnh đếm bài
mất dòng cuối làm PR 484 đỏ oan.

Hàng này chữa năm chỗ ấy trong một PR. Người dùng sản phẩm không thấy gì đổi. Không chạm luật sản phẩm nào.

## Lời đã ký mà hàng này thay

| Hồ sơ | Chỗ hứa | Sau hàng này |
| --- | --- | --- |
| `ci-e2e-db-muoi-lam-phan` | AC-2: khổ 1440 bốn phần | CI chạy năm phần; script vẫn nhận 1/4 tới 4/4 |
| `ci-e2e-db-muoi-lam-phan` | AC-3, AC-7: đúng mười lăm phần | mười sáu phần |
| `ci-e2e-db-muoi-lam-phan` | AC-9: `ci.yml` chỉ đổi đúng bản vá của hàng ấy | bản vá ấy không còn gỡ ra được, nên phép E9 của hồ sơ ấy đỏ nếu chạy lại; AC-12 ở đây canh thay |

Không sửa chữ trong hồ sơ ấy: nó ghi đúng điều đã ký lúc đó.

## Criteria

- AC-1: Given các tệp `tests/e2e-db/*.spec.ts`, When chia khổ 1440 vào năm phần của CI, hay vào bốn phần khi gọi 1/4 tới 4/4, Then mỗi tệp ở đúng
  một phần, cả khi bảng giờ thiếu dòng, thừa dòng, sai số hay vắng hẳn.
- AC-2: Given bảng giờ đo từ CI, When chia năm phần, Then phần nặng nhất không quá 1,1 lần trung bình.
- AC-3: Given ba khổ khác và cách gọi hai nửa ở 1440, When chia, Then ba khổ kia ra đúng như hôm nay, và nửa 1/2 vẫn bằng 1/4 cộng 3/4, nửa 2/2
  bằng 2/4 cộng 4/4.
- AC-4: Given một cảnh chạy qua `play`, When cảnh xanh, Then mọi cửa sổ cảnh ấy mở đều đóng, cửa sổ có từ trước thì còn; cảnh đỏ thì để nguyên cho
  ảnh lỗi và vẫn báo đúng lỗi của cảnh. Cửa sổ không đóng được là lỗi của cảnh ấy, báo sau khi đã dọn dữ liệu.
- AC-5: Given cùng máy và cùng dãy bài, When chạy bản trước rồi bản này, Then đỉnh bộ nhớ trình duyệt và số tiến trình node mà máy chủ mở đều thấp
  hơn, ghi cả hai cặp số. Bản trước không đếm được tiến trình nào thì phép đếm hỏng và bài đỏ.
- AC-6: Given ca «một tệp phá làm đổi vai» của bộ cách ly, When chạy, Then nó là ba ca, mỗi ca một lượt chạy bộ cách ly, đủ các khẳng định cũ. Không
  hằng hạn giờ nào tăng, và `bai.sh E6` của hồ sơ cũ vẫn chạy cả ba.
- AC-7: Given trang đã gắn xong mà còn khung chờ, hay mới vẽ lần đầu rồi sẽ nhường chỗ cho khung chờ, When bài trình duyệt dùng phép chờ chung, Then nó chờ khung chờ biến mất và trang vẽ lại gắn xong
  rồi mới đọc. Khung chờ không bao giờ mất thì đỏ và nói đúng điều ấy.
- AC-8: Given bên đọc tới muộn 3 giây, When lệnh đếm `tests/e2e-db/dem-giao-nhan.ts` in 2.000 tệp, Then bên đọc nhận đủ mọi dòng, dòng tổng và đúng
  mã thoát.
- AC-9: Given bên đọc tới muộn 3 giây, When `tools/rerun_red/red_list.mjs` in 10.000 bài đỏ, Then bên đọc nhận đủ.
- AC-10: Given `ci.yml` sau khi chủ kho áp bản vá, When đọc ma trận `e2e-db-phan`, Then có đúng mười sáu phần. Trần 150 phút, Postgres riêng, việc
  tải báo cáo và luật «một phần đỏ hay bị cắt thì cả nhóm đỏ» giữ nguyên; máy của dãy chạy đúng mười sáu phần ấy.
- AC-11: Given một lượt CI trọn trên PR của hàng này, When đọc mười sáu báo cáo thật, Then mọi phần tự chạy xong, không phần nào bị cắt hay quá
  120 phút, bước đếm xanh. Bài đỏ hay bị bỏ qua thì phải đỏ hay bị bỏ qua như thế ở một lượt `main` đã lưu. Chỉ nhận
  lượt chạy lần đầu: chạy lại phần đỏ thì lần trước không còn thấy.
- AC-12: Given hàng này xong, When so với `main`, Then không ca kiểm nào mất, không khối nào bớt phép so, không thêm bỏ qua, chạy lại hay nới hạn
  giờ nào, trừ đúng năm dòng trong bài kiểm mới của hàng mà chủ kho cho phép ngày 1/1/2027: bốn hạn 30 giây, hai ở `tests/dem-giao-nhan.test.ts` và
  hai ở `tests/rerun-red.test.ts`; một dòng chỉ cho chạy ở khổ 1440, ở `tests/e2e/cho-khung-cho-bien-mat.spec.ts`. Mọi dòng khác vẫn bị chặn. Trong `tests/db/` chỉ `cach-ly-ban-mau.db.test.ts` đổi, không tệp `*.spec.ts` nào của `tests/e2e-db/` đổi, `ci.yml` đổi đúng bằng bản vá.

## Đường đo

- Thước: không phần nào quá 120 phút · số từ: E11 · bảo đảm bởi: AC-11
- Thước: các bài sau `hop-hoi` không chậm hơn 1,3 lần mức sạch · số từ: E11 in ra · không phải tiêu chí; quá mức thì báo chủ kho trước khi trình ký

## Coverage

- Trục nguồn đỏ oan ngày 31/12: chạm trần · dồn bộ nhớ · quá hạn một ca · đọc trong khung chờ · mất dòng in [thước CE: năm mục của phiên soát 31/12]
  → AC-1, AC-2, AC-4, AC-5, AC-6, AC-7, AC-8, AC-9, AC-12
- Trục một tệp bài: ở đúng một phần · mới thêm chưa có giờ · bị sót · chạy hai lần [thước CE: danh sách tệp trong thư mục bài] → AC-1
- Trục người gọi phép chia: CI · máy của dãy · phép đo của hồ sơ đã ký [thước CE: tìm `--lua-chon` trong kho] → AC-1, AC-3, AC-10
- Trục kết cục một phần: xanh · đỏ · bị cắt [thước CE: bảng ca của việc tổng trong `tests/ci-yml-patch.test.ts`] → AC-10, AC-11

## Out of scope

- OOS-1 — Khoảng 17 tệp bài khác cũng tự mở cửa sổ mà không đóng đủ. Đo lại sau hàng này rồi mới quyết.
- OOS-2 — Nâng trần 150 phút, nới hạn giờ, bớt bài hay cho chạy lại thêm.
- OOS-3 — Đo lại các hồ sơ đã ký dựa vào những tệp này. Hàng này làm cũ thêm hai hồ sơ: `mot-hop-doi-nguoi-giu` và
  `han-gio-bai-trinh-duyet-dai`.

## Giới hạn đã biết

- Chưa chứng minh được vì sao trình duyệt chậm dần từ `hop-hoi` trên máy GitHub. Nếu bản này không chữa được, phần chậm nhất ước 134 tới 140 phút.
- Chưa chứng minh lần đỏ «mong 'Bảng hàng', thay []» ở MacBook là do khe của khung chờ: lần ấy không giữ vết. Khe ấy chỉ có ở máy chủ phát triển.
- Mỗi lượt CI đầy đủ dùng thêm một máy GitHub.
- Tệp bài mới chưa có trong bảng giờ được tính 180 giây, nên các phần lệch dần cho tới khi bảng được đo lại.

## Notes

- Hạng T3 vì chạm `db/**` và `mk/**`. Agent không sửa `.github/workflows/`: bản vá nằm ở `rang/ci-yml.patch`, chủ kho áp bằng một lệnh và tự gộp PR.
- Known limits — chọn ở Cổng Bằng chứng 2027-01-01:
  - Ngoài-1: hai chỗ trong `tests/ci-db-chia-phan.test.ts` còn ghi mười một phần trình duyệt, đúng là mười hai.
  - Ngoài-2: dòng hướng dẫn của bộ đo bộ nhớ gọi sai tên tệp.
  - Ngoài-3: bộ đo bộ nhớ chết giữa chừng thì không báo, nên đỉnh đo được có thể thấp hơn thật. Từ số đã lưu không loại trừ được điều này cho hai lượt đã đo.
  - Ngoài-4: E12 chỉ đếm bài và phép so ở sáu tệp kê tay; xoá bài ở tệp khác thì nó vẫn xanh. Hàng này không xoá bài nào.
  - Ngoài-5: E7 thử phép chờ trên trang mô phỏng, không phải màn thật.
- Known limits — mục trong hợp đồng, thẻ đã nêu trước chữ ký ngày 2027-01-01, không sửa ở hàng này:
  - AC-12: phép canh E12 không bắt được ba cách nới giờ: `test.setTimeout(…)`, `test.slow()`, và hạn viết cùng dòng với bài. Hàng này không dùng cách nào trong ba cách ấy; điều đó dựa vào hai lần đọc riêng toàn bộ phần đổi, của dãy K và của giám sát, không dựa vào máy. Vòng chấm ghi chỗ hở này thành hai mục.
