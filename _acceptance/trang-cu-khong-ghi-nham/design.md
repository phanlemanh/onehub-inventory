# Thiết kế: trang cũ không ghi nhầm

KÍN. Bản này nói mã nằm ở đâu và vì sao; tiêu chí ở `contract.md`.

## Đường đi của một lời ghi

1. Khung đăng nhập (`src/app/(app)/layout.tsx`) biết nó được vẽ cho ai, ở sàn nào, và đưa dấu ấy cho `tab-owner-calls.tsx`.
2. `src/modules/identity/tab-calls.ts` gắn `x-tab-owner` vào mọi lời ghi của trang tới `/api/v1`. Ảnh đi bằng `XMLHttpRequest` nên `listings/ui/photos/source.ts` tự gắn, dùng cùng hàm.
3. Máy chủ so dấu với đúng phiên vừa đọc, trước khi hỏi quyền: cửa chung `openDoor`, cửa thành viên, cửa bàn giao. Lệch thì trả 401 như khi chưa đăng nhập.
4. Trang nhận 401 thì hỏi `GET /api/v1/auth/session`. Phiên đang ở một sàn thì hiện hộp báo; nút của nó tải lại trang. Người vừa bị gỡ khỏi sàn vẫn còn phiên mà không có sàn, nên màn nói như trước.

## Vì sao làm thế

- **Trả 401, không thêm mã lỗi mới.** Khoảng 25 hàm xử lý đổi lỗi của cửa sang câu trả lời riêng của chúng, nên một dấu riêng không đi tới nơi nếu không sửa từng hàm. Hỏi lại phiên cho biết đúng điều cần biết, chỉ để chọn câu chữ.
- **Màn gửi lời ghi không nghe được trả lời khi trang đã cũ.** Câu nào nó sẵn có cũng sai: «đã thêm» thì sai, «phiên hết hạn» cũng sai. Hộp báo thay nó.
- **So dấu trước khi hỏi quyền.** Quyền của người vừa đăng nhập không nói gì cho người đang ngồi ở trang cũ.
- **Vắng dấu thì cho qua.** Trang mở trước ngày phát hành không gửi dấu; chủ kho chọn cho qua.
- **Khung không biết ai đang vào thì gửi dấu «nobody».** Lúc vẽ trang mà phiên không đọc được thì khung không biết nó vẽ cho ai. Không gửi dấu là được cho qua như trang bản trước; «nobody» không khớp ai nên bị từ chối, và màn nói câu lưu lỗi sẵn có của nó, như khi hết phiên: hộp báo sẽ nói trình duyệt đã đổi người, điều chưa chắc đúng. Không đọc lại phiên rồi gửi tiếp, vì phiên lúc bấm có thể đã là của người khác, và màn đang hiện dữ liệu của ai thì khung không biết. Trang không có khung (đăng nhập, trang khách) vẫn không gửi dấu.
- **Hộp thư giữ phép so riêng** (409 `another-owner`): màn của nó dựa vào mã ấy để cất chữ đang viết. Cửa của nó dùng `actionDoorForAnyTab`.

## Hộp báo

| Trạng thái | Câu |
| --- | --- |
| ST-trang-cu | «Việc vừa bấm chưa được làm», câu giải thích và nút «Tải lại trang» đúng như thẻ đã duyệt |

Dựng từ `components/ui/dialog`, không có dấu × vì đóng lại thì phía sau vẫn là màn của phiên trước. Esc và bấm ra ngoài không đóng. Tiêu điểm nằm ở nút.

## Đặc tả UX

Không màn mới, không đổi lối đi. Hộp hiện khi một lời ghi của trang cũ bị từ chối; thường là sau một lần bấm, đôi khi do lời ghi tự chạy.
