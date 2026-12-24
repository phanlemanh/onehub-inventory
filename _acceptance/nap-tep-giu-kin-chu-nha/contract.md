---
schema_version: 1
feature: "Nạp tệp giữ kín cột chủ nhà: tiêu đề viết dính hay lẫn ký tự vô hình cũng được nhận ra và bỏ, không thành trường riêng của sàn"
slug: nap-tep-giu-kin-chu-nha
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [api]
status: draft
design_doc: _acceptance/nap-tep-giu-kin-chu-nha/design.md
---

# Acceptance Contract: nap-tep-giu-kin-chu-nha

## Context

Khi nạp tệp, cột tên hay số điện thoại chủ nhà phải tự bị bỏ (AC-7 của `nap-tep-ghep-cot-theo-chuan`, đã ký). Máy nhận cột ấy bằng cách so
từng chữ trong tiêu đề, nên tiêu đề viết dính («Tên chủnhà», «SĐTchủnhà») hay lẫn một ký tự không nhìn thấy («Tên ch·ủ nhà») lọt qua. Cột lọt
qua thành trường riêng, và mọi người trong sàn đọc được tên cùng số điện thoại chủ nhà trên từng tin. Lệnh xoá dữ liệu cá nhân không tới được
chỗ này. Chưa thấy đường nào ra trang khách.

Hàng này chỉ siết phép nhận tiêu đề. Nó không đổi màn nào, không đổi cơ sở dữ liệu, và không nới thứ gì đang bị giữ.

Source input: lời chủ kho «Mở ngay», 24/12/2026. Lỗi do phiên soát tìm và dựng lại trên main; số đo ở `design.md`.

Chữ dùng ở dưới: **phép cũ** là phép so tiêu đề đang ở main; **phép mới** là phép của hàng này; **bỏ** là cột không nhập, nằm ở dòng gập «cột
hồ sơ chủ nhà», không thành câu hỏi và không chặn Áp.

## Acceptance Criteria

- **AC-1** — Given một tệp có cột chủ nhà viết dính hay viết lạ, trong 19 cách phiên soát tìm ra («Tên chủnhà», «SĐTchủnhà», «Điệnthoại»,
  «Họtên», «Ðiện thoại» với chữ Đ của bảng mã khác…) và 12 cách thêm («S.Đ.T», «SĐT1», «Sốchủ», «Chủ nhà1»…), When máy ghép cột mà người chưa
  chọn gì, Then cột nào cũng bị bỏ, dù ô là tên hay là số.
- **AC-2** — Given một cụm chỉ chủ nhà viết đúng, When chèn một ký tự không nhìn thấy vào bất kỳ chỗ nào của nó, Then cột vẫn bị bỏ. Phép đo
  thử mọi vị trí của 14 cụm với 17 ký tự như vậy, và chữ toàn khổ, dấu xuống dòng Excel ghi thành `_x000D_`.
- **AC-3** — Given mọi tiêu đề mà phép cũ đang giữ, When dùng phép mới, Then vẫn giữ, không sót cái nào, kể cả cột giá có chữ «chủ nhà».
- **AC-4** — Given 1.317 tiêu đề của bộ soát và các tiêu đề gần giống («Chủ nhận», «Ghi chú», «DT», «Diện tích», «Tên dự án», «Chủ đầu tư»,
  «Giá chủ gửi»), When dùng phép mới, Then chỉ «ContactPhones» bị giữ thêm; các tệp thử có đáp án của bước Ghép cột cho đúng kết quả như trước.
- **AC-5** — Given tệp có «Tên chủnhà», «SĐTchủnhà» và một dòng không nhập được, When người Áp qua cửa thật trên Postgres, Then không tên hay số
  nào của hai cột ấy nằm trong bất kỳ bảng nào của sàn, và sàn không có thêm trường riêng nào tên như vậy; lời gửi ép cột ấy vào một trường bị
  máy chủ từ chối ở cả lúc mở lẫn lúc ghi từng đợt. (cross-layer)
- **AC-6** — Given sàn đã nạp tệp như vậy trước bản sửa, nên mẫu nhập còn nhớ cột ấy là trường riêng, When nạp lại cùng dạng tệp, Then cột ấy
  hiện một dòng chờ người với đúng một câu trả lời là bỏ cột; chưa trả lời thì không Áp được; trả lời rồi thì nạp xong và không giá trị nào của
  cột vào sàn. (cross-layer)
- **AC-7** — Given cột nói về người mà tên viết dính hay lẫn ký tự vô hình, When máy hỏi Claude nghĩa của cột, Then cột chủ nhà không được hỏi,
  còn cột người khác («Tênkhách», «Sốtàikhoản», «Emailkhách») chỉ gửi tên cột, không gửi giá trị nào. Mọi cột hôm nay không gửi giá trị thì vẫn
  không gửi.

## Coverage

Không quét bằng skill (sổ: «bỏ coverage-scan»); không gian kê thẳng, bốn trục:

| Trục | Giá trị | AC |
|---|---|---|
| Kiểu viết làm phép cũ sót | dính trong cụm · dính cả tiêu đề · dính số · chữ rời có chấm · ký tự vô hình · chữ Đ khác mã, toàn khổ, `_x000D_` | AC-1 · AC-1 · AC-1 · AC-1 · AC-2 · AC-1, AC-2 |
| Cột phải còn nguyên | đang bị giữ · đang được nhập | AC-3 · AC-4 |
| Đường vào sàn | máy tự ghép · lời gửi ép · mẫu nhập cũ còn nhớ · dòng không nhập được | AC-1, AC-5 · AC-5 · AC-6 · AC-5 |
| Đường ra khỏi máy | hỏi Claude | AC-7 |

## Out of scope

- OOS-1: tiêu đề viết đúng nhưng không nêu chủ nhà («Chủ», «Người bán», «Hotline», «Di động», «Email», «CCCD»): vẫn thành trường riêng như hôm
  nay (Hỏi-1).
- OOS-2: nhận cột bằng giá trị trong ô, như cột toàn số điện thoại (Hỏi-1).
- OOS-3: cho nạp cột giá có chữ «chủ nhà» (Hỏi-2).
- OOS-4: dọn tên và số đã lỡ vào trường riêng từ trước. Giám sát đếm trên bản thử trong việc riêng.
- OOS-5: tên trường riêng do người tự đặt ở Cài đặt.

## Notes

- Giới hạn đã biết: chữ tắt («TênCN», «Đthoại») và chữ cái của bảng chữ khác trông giống chữ Việt vẫn lọt. Tiêu đề viết dính có «sdt» ở
  trong («HSDT») hay «Chủnhận» bị bỏ oan; người dùng thấy cột ấy ở dòng gập và đổi tên cột trong tệp là nạp được.
- Tập 1.317 tiêu đề gồm nhãn của kho và tên cột phiên soát viết để thử. Không phải tệp thật của sàn nào.
- T2: không tệp nào chạm `risk_tiers.t3_paths`. Hàng chạm dữ liệu cá nhân, nên vẫn chờ chủ kho duyệt phạm vi.
