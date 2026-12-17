---
schema_version: 1
feature: Đưa bản lên không còn đỏ giả và lùi oan khi tên miền còn trả bản cũ một hai giây sau khi gắn
slug: cho-ten-mien-doi-ban
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [cli, docs]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-16
design_doc: docs/superpowers/specs/2026-12-16-cho-ten-mien-doi-ban-design.md
---

# Acceptance Contract: cho-ten-mien-doi-ban

## Context

`make deploy` gắn tên miền rồi đọc sức khoẻ của tên miền đúng một lần, khoảng nửa giây tới một giây sau. Hai lượt Deploy gần nhất đỏ ở
lần chạy đầu vì tên miền còn trả commit cũ, lệnh lùi tên miền về bản cũ, rồi chạy lại thì xanh: lượt 49405331524 (14/12) và
49677461271 (15/12). Bản mới đã qua kiểm nhanh ở địa chỉ riêng cả hai lần. Ngay sau khi xoay mật khẩu vai đăng nhập, một
lần lùi oan như thế đưa tên miền về bản không nối được cơ sở dữ liệu: đã xảy ra ở bản thử sáng 16/12, lượt 49684047644, hai bản cùng
commit. Cùng lệnh này đưa bản thật lên.

Số đo từ mười một lần gắn tên miền: `docs/superpowers/specs/2026-12-16-cho-ten-mien-doi-ban-design.md`, mục «Đo».

Source input: prompt — phiên local_145fc746 giao ngày 16/12/2026.

## Criteria

«Bản cũ» là bản giữ tên miền ngay trước khi gắn. Mỗi tiêu chí về `make deploy` đúng ở cả hai môi trường.

- AC-1: Given tên miền trả bản cũ khoẻ ở hai lần đọc đầu rồi trả bản mới; When chạy `make deploy`; Then
  `kiem-nhanh-ten-mien đạt`, `xong <commit>`, không dòng ĐỎ, không `vercel rollback`, đúng ba lần đọc sức khoẻ tên miền, và
  stderr có một dòng nói tên miền sang bản mới sau 3 lần đọc và bao nhiêu giây. Số giây ở mọi dòng của bước này là giờ thật
  trôi qua từ lúc bắt đầu lần đọc đầu tới khi lần đọc cuối xong, một chữ số lẻ. Lượt mà lần đọc đầu đã thấy bản mới thì
  không in dòng ấy và không thêm lệnh `vercel` nào so với hôm nay.
- AC-2: Given tên miền trả bản cũ khoẻ mãi; When chạy `make deploy` với `TEN_MIEN_LAN=3`; Then đúng ba lần đọc, rồi
  `kiem-nhanh-ten-mien ĐỎ — chạy commit <cũ>, cần <mới> — tên miền chưa sang bản mới sau 3 lần đọc, <giây> giây`, đúng một lần
  `vercel rollback` về bản cũ, `đã lùi về bản trước`, mã thoát khác 0.
- AC-3: Given lần đọc đầu là một lỗi khác — của bản mới (khác commit với bản cũ): `env` sai · `vai` chưa đạt · không nối được
  cơ sở dữ liệu · cửa cách ly từ chối vai · thừa khoá · thiếu khoá · `/proto/x` không phải 404; của bản cũ: `env` sai · `ok: false`
  vì lý do khác «không nối được cơ sở dữ liệu» · `vai` chưa đạt · thừa khoá; không rõ của ai: commit lạ · không trả lời · không phải
  JSON; When chạy `make deploy`; Then mỗi ca đỏ ở đúng lần đọc ấy với đúng lý do hôm nay, không đọc lại, và lùi như hôm nay. Given tên miền trả bản cũ một
  lần rồi trả bản mới với `vai` chưa đạt; Then đỏ ở lần đọc thứ hai.
- AC-4: Given vừa xoay mật khẩu vai đăng nhập, nên bản cũ trả `ok: false, vai: không nối được cơ sở dữ liệu` — cùng commit
  với bản mới (đưa lại thẻ đang chạy) hay khác commit; tên miền trả câu ấy hai lần rồi trả bản mới; When chạy `make deploy`;
  Then xanh sau đúng ba lần đọc, không lùi. Given nó trả câu ấy mãi; Then đỏ sau đúng `TEN_MIEN_LAN` lần đọc, lùi một
  lần, rồi `lùi bản ĐỎ — tên miền đã về bản <id> nhưng kiểm nhanh đỏ: sức khoẻ ok khác true (vai: không nối được cơ sở dữ
  liệu)` như hôm nay — không bao giờ `đã lùi về bản trước`. (Hỏi-1)
- AC-5: Given lệnh không biết chắc bản cũ là commit nào — tên miền chưa từng gắn, không đọc được bản đang giữ tên miền, hay
  không đọc được danh sách bản; When tên miền trả commit khác bản mới, hay trả «không nối được cơ sở dữ liệu» với đúng commit
  đang đưa lên; Then đỏ ở lần đọc đầu, không đọc lại.
- AC-6: Given không đặt biến nào; When lệnh tính trần; Then 16 lần đọc, cách 2 giây, tổng chờ 30 giây. Given
  `TEN_MIEN_CHO_MS` là một số lớn hơn 0; Then giữa hai lần đọc tên miền có ít nhất chừng ấy thời gian. Giá trị không phải số, âm hay 0
  lần thì vẫn có trần hữu hạn và ít nhất một lần đọc.
- AC-7: Given tên miền trả commit cũ; When chạy `make smoke`, `make rollback`, hay lần kiểm sau khi tự lùi; Then mỗi lệnh đọc
  sức khoẻ tên miền đúng một lần và đỏ như hôm nay.
- AC-8: Given dòng đỏ thật của AC-2 và AC-4; When tra mục «Đỏ thì làm gì» của `docs/van-hanh/dua-ban-len.md`; Then mỗi dòng khớp
  đúng một hàng, hai dòng hai hàng khác nhau, và cả hai hàng nói lệnh đã đọc lại 30 giây (bằng trần mặc định của mã). Hàng của AC-2: bản cũ
  còn khoẻ, đọc dòng lùi bản kế tiếp, chạy lại. Hàng của AC-4: coi như sự cố — tên miền đang ở bản không nối được cơ sở dữ liệu; đừng
  lùi tiếp, chạy lại `make deploy` ngay, theo mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của `xoay-khoa.md`.
- AC-9: Given nhánh của vòng; When chạy `make check`; Then thoát 0.

## Câu hỏi cho chủ kho

- **Hỏi-1** — Ngay sau khi xoay mật khẩu, tên miền còn trả bản cũ đang mất kết nối cơ sở dữ liệu: chờ tối đa 30 giây, hay
  đỏ và lùi ngay?
  - Máy khuyên chờ. Lượt xoay theo sổ đưa lại đúng thẻ đang chạy, nên hai bản cùng commit và chỉ câu «không nối được cơ sở
    dữ liệu» cho biết đó là bản cũ. Lùi ngay là lùi về chính bản mất kết nối: bản thử đã mất kết nối đúng như thế sáng 16/12.
  - Đỏ ngay là đúng chữ của câu giao việc («ok false phải đỏ ngay»). Giá: đỏ giả vẫn còn ở đúng ca xoay mật khẩu. Chờ có giá
    của nó: nếu chính bản mới mất kết nối ở lượt cùng commit, lệnh báo đỏ muộn hơn khoảng 30 giây.
- **Hỏi-2** — Nhận ra bản cũ bằng commit tra theo mã bản trong danh sách của Vercel, hay bằng cách đọc sức khoẻ tên miền ngay trước
  khi gắn?
  - Máy khuyên tra theo mã bản: đúng cách lệnh tự lùi đang dùng, lượt xanh không thêm việc. Không tra được thì đỏ ngay như hôm nay.
  - Đọc trước khi gắn không cần danh sách của Vercel; đổi lại mọi lượt thêm một lần đọc, và tên miền không trả lời thì cũng không biết bản cũ.
- **Trần chờ** — Trần 30 giây, đọc lại mỗi 2 giây? **Máy đã đi theo khuyến nghị, không chờ trả lời**: chủ kho chưa trả lời câu này;
  im lặng là giữ 30 giây, phủ quyết được tới trước khi gộp.
  - Máy khuyên 30 giây. Mười một lần đo: lần muộn nhất còn thấy bản cũ là 0,98 giây sau khi gắn; 30 giây là dư nhiều lần, vì số đo ít.
  - 10 giây báo đỏ sớm hơn khi Vercel thật sự không chuyển, nhưng ít dư hơn. Đổi sau là đổi một số.

## Coverage

Không quét bằng `morphological-scan` (dòng `descope` trong sổ quyết định). Không gian là câu trả lời của tên miền sau khi gắn:

| Trục | Giá trị | Tiêu chí |
| --- | --- | --- |
| Ai trả lời | bản mới · bản cũ khác commit · bản cũ cùng commit · bản lạ · không ai | AC-1 · AC-1, AC-2, AC-3, AC-4 · AC-4 · AC-3 · AC-3 |
| Sức khoẻ câu trả lời | khoẻ · không nối được cơ sở dữ liệu · cửa từ chối vai · `env` sai · `vai` chưa đạt · sai khuôn · `/proto/x` mở | AC-1 · AC-3 (bản mới khác commit), AC-4 (bản cũ) · AC-3 · AC-3 · AC-3 · AC-3 · AC-3 |
| Diễn biến | bản mới ngay · cũ rồi mới · cũ mãi · cũ rồi lỗi khác | AC-1 · AC-1, AC-4 · AC-2, AC-4 · AC-3 |
| Biết bản cũ không | biết · không (commit khác) · không (cùng commit, mất kết nối) | AC-1 · AC-5 · AC-5 |
| Lệnh | `make deploy` hai môi trường · `make smoke` · `make rollback` · kiểm sau khi tự lùi | AC-1 tới AC-5 · AC-7 · AC-7 · AC-7 |

Ô không phân biệt được: bản cũ cùng commit mà còn khoẻ — lần đọc đầu đã xanh, như trước vòng này (xem Notes).

## Out of scope

- OOS-1: Đọc lại ở `make rollback` và ở lần kiểm sau khi tự lùi — cùng dạng lỗi nhưng chưa đỏ giả lần nào; hai lần đo đều đúng.
- OOS-2: Đổi bốn khoá của trang sức khoẻ để phân biệt hai bản cùng commit.
- OOS-3: Đổi luật tự lùi. Hết 30 giây vừa sau lượt xoay mật khẩu, lệnh vẫn lùi về bản giữ mật khẩu cũ, tức bản mất kết nối; thôi lùi ở ca ấy là một
  hàng riêng.
- OOS-4: Chạy Deploy thật trong vòng này. Chứng trên bản thử là lượt Deploy kế tiếp sau khi gộp.
- OOS-5: Đọc lại khi chính bản cũ đang có lỗi khác «không nối được cơ sở dữ liệu» (cửa từ chối vai, chưa cấu hình, sai khuôn). Giữ đỏ ngay như câu
  giao việc. Giá: lượt đưa bản để sửa đúng lỗi ấy còn có thể đỏ giả một lần; chạy lại thì xanh.

## Notes

- Sau khi gộp: lượt Deploy kế tiếp phải xanh ở lần chạy đầu. Nếu nhật ký có dòng `kiem-nhanh-ten-mien đọc lại`, số giây trong
  dòng ấy là giờ thật, dùng làm số đo độ trễ; gần 30 giây thì xem lại trần.
- Giới hạn có từ trước: hai bản cùng commit mà bản cũ còn khoẻ thì lần đọc đầu xanh dù có thể là câu trả lời của bản cũ. Bản
  mới đã qua kiểm nhanh ở địa chỉ riêng.
- Ô «bản cũ, `ok: true`, `vai` chưa đạt» không xảy ra với mã hôm nay: trang sức khoẻ đặt `ok` bằng đúng «`vai` là dat». Vẫn đo, để giữ
  đúng câu giao việc.
- Cùng sửa `tools/deploy/` với hàng NT-G (bước `danh-muc`): vòng này chỉ sửa phần sau khi gắn tên miền và gộp trước.
- Hồ sơ `vai-dang-nhap-khong-dat-lai` từng để việc đọc lại ở bước này ngoài phạm vi (OOS-3); ba lượt đỏ 14/12, 15/12 và 16/12 là
  lý do mở lại.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-16:
  - Ngoài-1: hai biến chỉnh thời gian chờ (`TEN_MIEN_LAN`, `TEN_MIEN_CHO_MS`) chưa có trong danh sách biến ở đầu lệnh và trong `.env.example`.
  - Ngoài-3: đưa lại đúng commit đang chạy mà bản mới mất kết nối cơ sở dữ liệu thì dòng đỏ nói sai là tên miền chưa sang bản mới; lệnh vẫn đỏ và lùi đúng.
  - Ngoài-4: ca kiểm chưa so số giây ở dòng đỏ hết trần với giờ thật.
  - Ngoài-5: ca kiểm chưa chốt đủ 12 ca của nhóm E5.
