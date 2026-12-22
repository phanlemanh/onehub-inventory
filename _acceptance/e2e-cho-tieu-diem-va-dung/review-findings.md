# Review findings: e2e-cho-tieu-diem-va-dung — round 1

## Trong hợp đồng

- **Shape 3 (checks that strings appear, while the promise is a relation): the wait-body check looks for the signal and its target as two separate strings, so toBeFocused() on another element still passes** — `_acceptance/e2e-cho-tieu-diem-va-dung/rang/kiem-lop.mjs:52` · medium · AC: AC-4
  design.md and AC-2/AC-3 promise a relation: `openStatusListByKey` must hold `toBeFocused()` ON `statusLines(page).first()`, and `gridHasKeys` must hold `toBeFocused()` ON `[data-slot="data-region-scroll-content"] [tabindex="0"]`. sweep() at line 192 only runs `b.must.some((m) => !text.includes(m))`, so it checks that each string appears somewhere in the body and never checks that one is applied to the other. For openStatusListByKey this is clear from the current body in tests/e2e/bang-hang-mot-dong-cong-cu-buoc.ts: the line `await statusLines(page).first().waitFor();` already holds `statusLines(page).first()`. If the expect were changed to `await expect(statusButton(page)).toBeFocused();`, the body would still hold both strings and E3/E4 would stay green, even though the wait no longer waits for the first line to take the keys. gridHasKeys (line 49) has the same weakness: `page.locator('<selector>').first().waitFor(); await expect(page.locator("body")).toBeFocused();` would pass. The --thu list only tries a sleep body (`gridHasKeys sleeps`, `openStatusListByKey sleeps`) and has no break for 'toBeFocused on the wrong element', so this miss is never tested. toastSettled (line 53) also does not tie the two matchers to `toast`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Đầu evals.yaml còn ghi dãy Postgres cũ (q/5617), còn chay.sh đã đổi mặc định sang ntg/5640**
    Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Người chấm lại hàng này có thể chuẩn bị nhầm cơ sở dữ liệu thử của dãy khác vì ghi chú còn ghi dãy cũ.
    Căn cứ: Chỉ lệch một dòng ghi chú nội bộ, lệnh chạy thật vẫn đúng, không lộ hay mất dữ liệu người dùng, sửa rất rẻ khi có dịp.
    file: `_acceptance/e2e-cho-tieu-diem-va-dung/evals.yaml`
    severity: low
    Đề xuất: known-limits

- **design.md tả openStatusListByKey có đưa tiêu điểm vào nút trạng thái, nhưng hàm thật không làm bước ấy**
    Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Người sửa bài kiểm sau này đọc bản thiết kế có thể tưởng bước đặt con trỏ bàn phím vào nút đã có sẵn, trong khi không có.
    Căn cứ: Chỉ là tài liệu thiết kế lệch với bài kiểm, không chạm sản phẩm hay dữ liệu, chỉnh một câu là xong.
    file: `_acceptance/e2e-cho-tieu-diem-va-dung/design.md`
    severity: low
    Đề xuất: known-limits

- **doi-chieu.mjs ghi cấu hình đo vào gốc kho, ngoài .gitignore, và chỉ dọn trong finally**
    Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Nếu một lượt đo bị dừng giữa chừng, một tệp tạm chứa đường dẫn của máy có thể nằm lại và bị vô tình đưa vào kho.
    Căn cứ: Chỉ xảy ra khi lượt đo bị cắt ngang, không lộ dữ liệu khách hàng, người làm thấy và xoá tay được.
    file: `_acceptance/e2e-cho-tieu-diem-va-dung/rang/doi-chieu.mjs`
    severity: low
    Đề xuất: known-limits

- **evals.yaml still names lane q's database (DB_LANE q, DB_PORT 5617) after chay.sh switched the default to lane U (ntg, 5640)**
    Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Người chấm làm theo ghi chú có thể chạy bài kiểm trên cơ sở dữ liệu thử mà dãy khác đang dùng.
    Căn cứ: Ghi chú nội bộ lệch với lệnh thật, chỉ chạm dữ liệu thử chứ không phải dữ liệu người dùng, sửa rất rẻ khi có dịp.
    file: `_acceptance/e2e-cho-tieu-diem-va-dung/evals.yaml`
    severity: low
    Đề xuất: known-limits

- **Shape 3 (counts a total, while the promise is a relation): E7 accepts a skip at any project and never checks it is the case's own skip on width**
    Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Phép đếm kết quả không tự xác nhận rằng mỗi lần bài kiểm bị bỏ qua đúng là ở cỡ màn hình mà bài đã khai bỏ.
    Căn cứ: Đợt này không được phép thêm lệnh bỏ qua mới nên rủi ro thấp, không chạm dữ liệu hay hành vi sản phẩm.
    file: `_acceptance/e2e-cho-tieu-diem-va-dung/rang/ket.mjs`
    severity: low
    Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
