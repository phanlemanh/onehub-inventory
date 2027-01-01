---
slug: nap-tep-ten-cot-kieu-la
at: 2027-01-01T15:44:00Z
verdict: findings
p0: 2
p1: 13
p2: 4
---

# Phản biện context sạch

Tác tử ngữ cảnh sạch đọc hợp đồng, phép đo và mã nháp hai lượt tối 01/01/2027, và chạy mã. Lượt một, bản nháp đầu: 2 nặng, 5 vừa. Lượt hai, bản viết lại: 0 nặng, 4 vừa, 2 nhẹ;
khoảng 1,29 triệu tên ngẫu nhiên, không tên nào đi rỗng, không chữ nào đã che bị mở ra. Một tác tử khác soát riêng phần sửa của lượt hai
(khoảng 1,05 triệu tên): 0 nặng, 4 vừa, 3 nhẹ. Bản sửa cuối là bản tác tử ấy đã chạy thử trên 250.000 tên; mã trong kho cho kết quả giống hệt bản ấy trên 296.566 tên.

**Người chấm đọc kỹ chỗ này:** bốn sửa cuối được chép vào kho sau lượt soát cuối, chưa ai khác đọc chính các dòng ấy. Đó là đoạn cắt về 60 ký tự ở cuối `asTyped` và dòng `return`
của `headerToSend` trong `src/modules/imports/send-rule.ts`; `ONE_UNSEEN` và `UNSEEN` trong `src/modules/imports/odd-forms.ts`.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | mã nháp | Dãy chữ O dài treo máy chủ | 1.000 ký tự không xong trong 55 giây | E5 | fixed: một biểu thức cho cả dãy số |
| P0 | mã nháp | Trộn chữ O với dấu lạ: số chưa che mà rõ hơn | «О9ООーОООーО12» đi là «0900ー000ー012» | E1, E3 | fixed: viết lại; chữ gửi đi lấy từ bản trước |
| P1 | mã nháp | Chữ Hán, Hàn thường bị coi là dấu | «2025年10月01日» bị che | E2 | fixed: chỉ nhận chữ làm dấu |
| P1 | mã nháp | Dãy chữ số Hán đi nguyên | «STK 一二三四五六七八九» | E1 | fixed |
| P1 | mã nháp | Hai số trong một tên đi nguyên | «О9ОО ООО О12 О9ОО ООО О13» | E1 | fixed |
| P1 | mã nháp | Tên cột đi thành rỗng | «Lê О9ОО ООО О12» | E3 | fixed |
| P1 | mã nháp | Email toàn khổ, đuôi khác, chữ Nga đi nguyên | «mau＠example.dev» | E1 | fixed |
| P1 | mã nháp | Dấu che bị cắt dở kéo mất phần chữ | Phần chữ dài 55 tới 57 ký tự rồi tới số | E3 | fixed: bỏ mẩu dấu che |
| P1 | mã nháp | Email trộn ký tự vô hình đi nguyên | «mau (at)» + U+200B + «example.com» | E1 | fixed |
| P1 | contract | AC-2 hứa giữ ngày mà có ngày bị che | «О 09/10/2026», «2025ー2026» | E2, E4 | fixed: khoảng năm giữ được; phần còn lại kê ở Che thừa |
| P1 | contract | Dấu @ trước tên trang bị đọc thành email | «Giá @ Mau.com» | E4 | fixed: kê ở Che thừa |
| P2 | contract | Chữ số kế toán, chữ Nhật, tên ngân hàng chen giữa | «STK VCB 123456» | E4 | fixed: kê ở Còn hở |
| P2 | mã nháp | Chữ kiểu toán dài 2 đơn vị, tên quá 60 | 61 đơn vị | E3 | fixed: cắt lại |
| P1 | mã nháp | Cắt về 60 để lại nửa dấu che, nên mẩu email đi theo | 26 chữ kiểu toán rồi «mau @ example.com» | E3 | fixed: bỏ nửa dấu sau khi cắt |
| P1 | mã nháp | Bỏ ký tự vô hình giữa hai số làm chúng dính nhau | «123» + U+200B + «456» | E3 | fixed: giữ giữa hai chữ số |
| P1 | mã nháp | «[T» do người gõ bị coi là nửa dấu che | «Ｇｉá [T» | E3 | fixed |
| P1 | mã nháp | Email có khoảng trống U+2800 đi nguyên | «mau @» + U+2800 + «example.com» | E1 | fixed |
| P2 | contract | Khoảng năm sau chữ số Hán, chấm trong ngoặc bị che thừa | «一 2025-2026», «Giá @ căn (.) hai» | E4 | fixed: kê ở Che thừa |
| P2 | contract | Dấu cách hay chấm lạ trước đuôi; tài khoản dưới 6 số | «mau@example .dev», «STK 12345» | E4 | fixed: kê ở Còn hở |

## Chạy thử trước vòng chấm

Tối 01/01/2027, cây dựng từ `main` 271dc09cc: 115 tệp bài nạp tệp, 8.887 ca đạt, 0 đỏ, 3 bỏ qua. Không phải bằng chứng chấm. Ba ca bỏ qua nằm ở
`tests/gia-chua-ro-don-vi-quet.test.ts` (1) và `tests/gia-so-tran-dung-don-vi.test.ts` (2): chúng ghi lại ảnh chụp dữ liệu và chỉ chạy khi đặt `GHI_ANH_CHUP=1`.
Hai tệp ấy trùng với `main`, nên `main` cũng bỏ qua đúng ba ca này.

## Dùng lại kết quả chạy thử sau lời duyệt

Lời duyệt đổi `contract.md` và `decisions.jsonl`. Khi chỉ hai tệp ấy đổi, kết quả `make check` chạy thử được dùng lại, và phải chạy lại: mọi bước của `make check` trừ bước
`test`, cộng 271 tệp bài có đọc `_acceptance/` hay `wiki/`, kê ở `rang/chay-lai-sau-duyet.txt` (159 tệp nhắc thẳng tên thư mục, 112 tệp có thể đọc qua công cụ; lập bằng cách dò
chữ trong mã, nghiêng về phía lấy thừa). Đổi bất cứ tệp nào khác thì chạy trọn.
