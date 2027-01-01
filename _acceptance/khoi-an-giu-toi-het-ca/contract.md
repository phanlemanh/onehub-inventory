---
schema_version: 1
feature: Ca phá «khối ẩn không mất» giữ khối tới hết ca và tính hạn từ lúc trang mở xong — máy chậm không còn làm nó đỏ oan
slug: khoi-an-giu-toi-het-ca
owner: Manh Phan
risk_tier: T2
surfaces: [tests]
status: signed-off
approved_by:
approved_at:
veto_state: mo
veto_opened_at: 2026-12-31T14:15:00Z
---

# Acceptance Contract: khoi-an-giu-toi-het-ca

## Context

Bộ kiểm trình duyệt của mọi màn có các «ca phá»: máy cố ý làm hỏng trang rồi đòi phép kiểm phải báo đỏ. Ca `khoi an khong mat` đặt vào
trang một khối ẩn của lúc tải rồi đòi phép kiểm `cho-tai` báo «trang chưa thay xong». Hai chỗ của ca ấy hỏng trên máy chậm:

- **Khối tự mất sau 7 giây kể từ lúc trang sẵn sàng.** Phép kiểm tự chờ 5 giây. Máy chậm làm phép kiểm bắt đầu muộn hơn 2 giây thì khối đã
  mất, phép kiểm xanh đúng, và ca phá đỏ với câu «ma ham kiem van xanh». Lượt CI của nhánh chính 31/12 đỏ vì chỗ này.
- **Hạn 15 giây tính cả lúc mở trang.** Chú thích trong mã nói hạn tính từ lúc trang mở. Mã lại bấm giờ từ trước lúc mở; ở mức chậm 12
  lần, việc ấy ăn mất 6,6 tới 7,1 giây.

Số đo ca `khoi an khong mat` trên máy MacBook Pro sáng 31/12, màn Bảng hàng, khổ 1440 (số lần đỏ trên số lần chạy):

| Bản | Chậm 4 lần | Chậm 8 lần | Chậm 12 lần |
|---|---|---|---|
| Trước khi sửa | 0 trên 3 | 0 trên 10 | 10 trên 10, phép kiểm xanh oan |
| Chỉ giữ khối tới hết ca | 0 trên 10 | 0 trên 10 | 9 trên 10, đều vì quá 15 giây |
| Thêm cách tính hạn | không đo | không đo | 0 trên 10 |

Tính từ lúc trang mở xong, ca mất 7,8 tới 8,6 giây ở mức 12, dưới hạn khoảng 6,4 giây.

Source input: lời giao của giám sát đợt 31/12.

## Criteria

- AC-1: Given màn Bảng hàng ở khổ 1440 bị làm chậm 4, 8 và 12 lần, When chạy mười lần ở mỗi mức hai ca có khai hạn, `khoi an khong mat` và `khung cho
  khong bao gio hien`, Then lần nào phép kiểm cũng báo đúng câu đã ghim và ca đạt trong hạn. Khi phép kiểm tới chỗ xét khối muộn thêm 4 giây như
  trên máy chậm, bản mới vẫn đạt còn bản trước khi sửa đỏ với «ma ham kiem van xanh». Bản mới mà bỏ khối đi cũng đỏ với đúng câu ấy.
- AC-2: Given hạn 15 giây nay tính từ lúc trang mở xong, When việc mở trang bị kéo dài thêm 12 giây, Then cả hai ca vẫn đạt, còn với cách tính cũ thì
  `khoi an khong mat` đỏ vì quá hạn. Hạn vẫn bắt được ca chậm: đặt hạn 5 giây thì ca ấy đỏ với «phai do trong 5000ms». Con số 15 giây không đổi.
- AC-3: Given khối mới không tự mất, nên ca phá thôi báo khi phép kiểm chờ lâu hơn 5 giây mà vẫn trong hạn, When ai làm phép kiểm chờ lâu hơn, dù đổi
  ngưỡng hay đổi cách tính, Then một bài đơn vị đỏ và nêu số giây thật. Mọi bài đơn vị cũ của bộ khung giữ nguyên và xanh.
- AC-4: Given thay đổi của hàng này, When so hai commit đã ghim, Then chỉ ba tệp của `tools/e2e_templates/` đổi, và mọi dòng bỏ hay thêm đúng như
  bản kê viết sẵn (`rang/doi.txt`): không câu kiểm nào mất, không bỏ bài, không thêm thử lại, không chạm phép kiểm, ngưỡng của nó hay mã sản phẩm. Ở HEAD không
  dòng nào của thay đổi bị mất, và không hạn nào trong ba tệp bị đổi sau đó.

## Coverage

Kê tay (dòng `descope` trong sổ). Cả 21 ca phá của bộ khung đã được soát ngày 31/12: chỉ `khoi an khong mat` hẹn giờ theo trang, và chỉ hai ca khai hạn.

- Hai chỗ hỏng × hai chiều (bản mới đạt, bản cũ hoặc bản bị phá thì đỏ) → AC-1, AC-2.
- Chốt gián tiếp bị mất khi khối thôi tự mất → AC-3.
- Phạm vi và việc không bớt phép kiểm → AC-4.

Các màn khác có vùng tải (Liên hệ, Đã gửi, Lớp riêng của sàn, vùng hiệu chuẩn) và ba khổ còn lại: chạy trong `make e2e` của lượt chấm, không ép chậm
thêm. Màn chỉ mở được khi đăng nhập chạy ở bộ có cơ sở dữ liệu trên CI.

## Out of scope

- OOS-1 — **Ca thường của phép `cho-tai` sát ngưỡng trên máy rất chậm: chưa sửa.** Vùng tải hiện khung chờ sau 1.000 ms; phép kiểm đọc «chưa hiện»
  sau khi đẩy đồng hồ 500 ms, nhưng đồng hồ ấy vẫn tự trôi theo giờ thật. Đo ngay sau lúc đọc, theo đồng hồ của trang: 658–726 ms ở mức 4, 810–837
  ms ở mức 8, 912–1.168 ms ở mức 12. Chưa lần nào đỏ vì chuyện này. Máy chậm hơn mức 12 thì một ca bình thường có thể đỏ với «cho-tai: hien
  chi bao truoc 1 giay». Hướng thử đầu tiên: dừng hẳn đồng hồ giả.
- OOS-2 — Không chấm lại hồ sơ nào đã ký. Nhiều hồ sơ khai cả thư mục `tools/e2e_templates/`, trong đó có `siet-bai-kiem-hai-phan-tu`, hàng đã viết ca phá này;
  bằng chứng của chúng cũ đi, và PR này không đo lại chúng.
- OOS-3 — Hạn chung của bài kiểm trình duyệt: hồ sơ `han-gio-bai-trinh-duyet-dai`.

## Notes

- Mặt trái của cách tính hạn mới: hạn thật nới ra đúng bằng thời gian mở trang, ở cả hai ca có khai hạn, trên mọi màn có vùng tải. Trang mở mãi không
  xong thì do hạn của cả bài bắt, không do hạn này.
- Dòng đổi ở `runner.ts` nằm trên đường chạy của mọi ca phá; ca không khai hạn thì không đọc giờ ấy, nên kết quả không đổi.
- Ở lượt mười lần của bản cuối, cả ca cũng dưới 15 giây (14,3 tới 14,8), nên riêng mười lần đạt ấy không chứng được cách tính mới. AC-2 chứng bằng cách kéo
  dài lúc mở trang.
- Mức chậm là mức được yêu cầu; bộ khung chỉ đòi trang chậm thật từ 2,5 lần. Vì thế chiều đỏ của bản cũ đo bằng quãng muộn cố định 4 giây, không bằng mức 12.
- Bản kê của AC-4 do máy in từ chính thay đổi rồi người đọc từng dòng; phép đo còn tìm riêng dòng bỏ câu kiểm, bỏ bài và thử lại.
- Các mức chậm là giả lập trong trình duyệt, chưa phải máy GitHub. Lượt `e2e` đầu tiên trên nhánh chính sau khi gộp mới cho biết ca ấy hết đỏ ở đó.
- Known limits — chọn ở Cổng Bằng chứng 2027-01-02:
  - Ngoài-1: Phép đo phạm vi không nhận ra nếu sau này ai nới thời gian chờ của phép kiểm; một bài đơn vị khác vẫn bắt được.
  - Ngoài-2: Phép đo phạm vi có thể báo đỏ oan khi một hàng sau chỉ sửa bài kiểm không liên quan.
  - Ngoài-3: Cùng chỗ với Ngoài-1: nới thời gian chờ về sau thì phép đo này vẫn báo không có gì bị chạm.
  - Ngoài-4: Cùng chỗ với Ngoài-1: phép tự thử làm như đã canh việc nới ấy, trong khi phép đo không thấy.
