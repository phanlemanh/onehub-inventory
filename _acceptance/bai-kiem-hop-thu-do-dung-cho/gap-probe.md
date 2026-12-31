---
slug: bai-kiem-hop-thu-do-dung-cho
at: 2026-12-30T04:51:00Z
verdict: findings
p0: 0
p1: 5
p2: 3
---
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Xử lý |
|---|---|---|---|---|
| P1 | rang/pha.mjs, ca «the page draws the messages once the reply was read» | Đoạn phá gửi thêm một yêu cầu, nên bài có thể đỏ ở câu «not asked, or asked for another» thay vì câu đã ghim; nhật ký 30/12 đã có một lần. | E1 đỏ oan tuỳ nhịp máy. | fixed: khối gợi ý dùng lại chính câu trả lời ấy, số yêu cầu không đổi, chỉ thêm lúc chờ. |
| P1 | rang/pha.mjs, RIGHT_AFTER | Chờ dòng «Đã ghi» có mặt, không chờ nó vừa hiện; đứng đó quá 0,6 giây thì cú bấm được nhận. | Ca «the tests as before» xanh trên máy rảnh. | fixed: dòng tới muộn tám giây sau lần ghi, nên luôn tới sau khi bài cũ đã sẵn sàng bấm. |
| P1 | rang/dong-trang.pw.ts | test.fail() nhận mọi lỗi. | Cảnh đỏ hỏng trước khi mở trang của ai mà bài kế vẫn xanh. | fixed: đếm số người ngay trước khi cảnh xong, bài kế đòi đúng ba. |
| P1 | rang/vung.mjs | Nới ngưỡng, sleep, test.fail, câu kiểm thành chú thích và bỏ lời chờ có hạn đều lọt. | AC-5 nói rộng hơn phép kiểm. | fixed: bắt cả năm, thêm năm ca vào --thu, 11/11. |
| P1 | contract, AC-1 | Lời chờ nhận ra chủ nhà và vế «từ lúc định bấm» không có lần phá nào. | Xoá chúng đi mà E1 vẫn đạt. | fixed: thêm hai ca đổi chính bài đo. |
| P2 | goi-y-tra-loi-dut.ts, goi-y-tra-loi-hom-nay.ts | Thả lần đọc lại trước khi kiểm dòng «Đã ghi». | Lần đọc lại vẽ hộ dòng mà câu trả lời của cú bấm không vẽ. | fixed: kiểm dòng trước, thả sau, rồi đòi đúng một dòng. |
| P2 | rang/pha.mjs, ảnh chậm 1,5 giây | Sát giờ bài cũ cần để đọc xong. | Ca «as before» xanh khi trang mở chậm. | fixed: năm giây; AC-3 nói «danh sách ảnh đã về». |
| P2 | AC-2, another() | Cảnh đỏ thật thì Playwright bỏ cả tiến trình; close ném lỗi thì trang người kia không đóng. | Lời của AC-2 rộng hơn lợi ích thật. | fixed: Notes nói rõ; another() dùng try/finally. |

Sau lần soi, giám sát rút bản đóng trang ra khỏi hồ sơ (30/12, làm cũ 17 phép của ZL-8a và ZL-8). Hai dòng về `dong-trang.pw.ts` và
`another()` ở trên thuộc phần đã rút; AC-3, AC-4, AC-5 lúc soi nay là AC-2, AC-3, AC-4.
