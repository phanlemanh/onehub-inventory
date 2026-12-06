---
type: decision
title: Hai máy chạy hai đợt, gặp nhau qua GitHub
links:
  [
    docs/plan/dot-macbook/README.md,
    docs/plan/dot-macbook/LUAT-rieng.md,
    docs/plan/dot-macbook/hang-viec.json,
    docs/plan/dot-nen/LUAT-rieng.md,
    docs/plan/lo-trinh.json,
  ]
sources:
  [
    "user, 2026-12-06 («tôi muốn tăng tốc nên giải pháp nào tận dụng 2 máy», «Tôi đồng ý, nhưng nếu có kênh giao tiếp thì dễ cho việc sắp xếp», «Soạn gói đợt»)",
    "https://github.com/phanlemanh/crm-onehub/issues/375",
  ]
---

# 0067 Hai máy chạy hai đợt, gặp nhau qua GitHub

## Status

Accepted, 2026-12-06. Chủ kho đồng ý mô hình trong phiên làm việc và bảo soạn gói đợt cho MacBook Pro. Luật «nhánh phải
mới nhất» của `main` chưa quyết, xem Consequences.

## Context

Chủ kho có hai máy, Mac Studio (chính) và MacBook Pro, mỗi máy một tài khoản Claude, và muốn dùng cả hai để nhanh hơn.

Một đợt Điều phối – Thợ sống trên một máy: khoá lượt, lượt `s4`, worktree và Postgres của từng dãy đều ở máy ấy, nên hai
máy không chạy chung một đợt được. Trong một đợt, mỗi lúc chỉ một dãy được chấm S4.

Trong 27 hàng còn lại của `docs/plan/lo-trinh.json`, 16 hàng chạm `src/modules/listings/**` hoặc `db/**`.

Ở kho crm-onehub, ba máy từng phối hợp bằng một issue trò chuyện tự do (#375): 1.413 bình luận trong 23 ngày, ít nhất một
phần tư chỉ để báo «sẽ gộp» và «đã gộp», và có lúc bộ canh kênh chết làm trả lời trễ.

## Decision

- Mỗi máy chạy một đợt riêng. Mac Studio giữ 16 hàng chạm module Bảng hàng và cơ sở dữ liệu; MacBook Pro giữ 11 hàng
  ngoài vùng ấy, khai ở `docs/plan/dot-macbook/`.
- Hai máy chỉ gặp nhau qua GitHub. Máy nào giữ hàng nào nằm trong gói đợt; tệp đang chạm đọc từ PR nháp mở sớm.
- Kênh giao tiếp có khuôn: mỗi máy một issue «Bảng máy», chỉ máy ấy sửa thân issue; xung đột và ngoại lệ đi bằng phiếu
  hỏi, mỗi câu hỏi một issue, có nhãn máy nhận, có trả lời thì đóng. Không có tin báo gộp.
- Tranh tệp thì hàng của Mac Studio gộp trước. Một máy được tự nhường; không vào vùng của máy kia và không gộp hộ.
- Hàng của MacBook Pro chờ hàng của Mac Studio không có trong đợt lúc mở. Phiên giám sát thêm từng hàng khi hàng đứng trên
  đã gộp vào `origin/main` (luật 22 của `docs/plan/dot-macbook/LUAT-rieng.md`).

Các cách đã bỏ: nhắn trực tiếp giữa hai phiên (không đi qua hai tài khoản, tin không còn lại sau phiên); thư mục hay nhánh
trạng thái chung (gói điều phối chưa hỗ trợ).

## Consequences

- Hai dãy của hai máy chấm S4 cùng lúc được, và bài kiểm trình duyệt không giành CPU của nhau. Mức nhanh hơn chưa đo.
- Bộ điều phối bỏ phụ thuộc vào hàng ngoài đợt, nên thứ tự giữa hai máy do luật 22 và phiên giám sát giữ, không có máy
  giữ. Đọc bảng của máy kia và phiếu hỏi cũng là chỉ dẫn trong luật đợt, chưa có lệnh của kit.
- Mỗi lần một máy gộp vào `main`, dãy đang dở ở máy kia có thể phải ghim lại.
- Ruleset của `main` đang để `strict: false`: hai PR xanh riêng lẻ có thể cùng gộp rồi làm đỏ `main`. Bật luật «nhánh phải
  mới nhất» thì GitHub chặn PR cũ nền, đổi lại mỗi PR chạy lại CI khi `main` dời. Chủ kho quyết.
- Kho công khai, nên bảng và phiếu hỏi không mang khoá hay dữ liệu cá nhân.
- Needs confirmation: hàng chờ gộp (merge queue) của GitHub có dùng được cho kho thuộc tài khoản cá nhân hay không; chưa
  kiểm lại.
