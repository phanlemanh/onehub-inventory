# Gói đợt macbook-2

Đợt Điều phối – Thợ thứ hai của MacBook Pro, chạy song song với đợt mới của Mac Studio (quyết định
`wiki/decisions/0067-hai-may-hai-dot.md`). Gói soạn ngày 2027-01-01 từ kế hoạch chung của hai máy. Gói cũ
`docs/plan/dot-macbook/` giữ nguyên để tra lại.

Gói có năm hàng ở bốn dãy:

- `NQ-E`, `NQ-F`, `NQ-I`: chữ đang gõ không mất, và lưu chủ nhà hay liên hệ ở cùng một chỗ. Ba hàng phải kịp
  ngày 2027-01-08, theo lịch chủ kho nhận ngày 2026-12-31.
- `CM-9`: một ca của bộ kiểm thôi đỏ oan khi máy chậm.
- `LB-1`: sàn vẫn nhập được trong lúc bản mới đang lên. Hàng này chỉ chạy khi chủ kho duyệt phạm vi.

`ZL-9` không ở đây: chủ kho giao hàng ấy cho Mac Studio ngày 2026-12-30.

**Gói có mặt trong kho không có nghĩa là đợt đã mở.** Chủ kho mở đợt bằng lời của mình, vào lúc muốn mở. Quyền tự gộp và
chữ `build` cho hàng chưa duyệt nằm ở thẻ khởi tạo của `/dispatch:open macbook-2`, không nằm ở đây.

Hai máy chỉ gặp nhau qua GitHub. Luật đầy đủ ở `LUAT-rieng.md`.

## Điều kiện trước khi mở

1. Chủ kho đã nói mở đợt mới.
2. Đợt `macbook` đã đóng bằng `/dispatch:close`. Kit không mở đợt thứ hai khi đợt cũ còn chạy. Lúc đóng:
   - không dãy nào đang chấm, vì lệnh đóng nhả khoá `s4`;
   - giữ lại bốn phiên và worktree ở mục dưới, vì bước dọn của lệnh đóng lưu trữ mọi phiên thợ.
3. Gói này đã vào `main`, và checkout chính trên MacBook Pro đã kéo về tới bản ấy. Lộ trình chung của hai máy nên vào
   trước, nhưng không bắt buộc:
   - chưa có `CM-9`, `LB-1` trên lộ trình của `main` thì kit in một dòng «không có hàng CM-9 — dùng hàng khai tay của gói»
     và vẫn mở đủ năm hàng;
   - lúc ấy mà `LB-1` chưa duyệt phạm vi thì bỏ hàng ấy khỏi gói, vì kit không mở được ô cơ hội cho hàng chưa có trên lộ
     trình.
4. Hàng nào đã vào `main` thì đã bỏ khỏi gói (mục «Bỏ hàng đã xong» ở cuối trang).
5. Kit `delivery-loop` 3.12.0 và Design Assembly 0.145.0 đang cài. Không nâng giữa một lượt S4 (luật 15).
6. Docker đang chạy, trình duyệt của Playwright đã cài, khoá ReUI đã đặt.
7. MacBook Pro và Mac Studio đăng nhập hai tài khoản Claude khác nhau.

## Mở khi phiên cũ còn làm dở

Bốn hàng đã có nhánh và hợp đồng từ đợt `macbook`. Phiên nào đang giữ nhánh thì ghi danh lại vào dãy của nhánh ấy: không
mở phiên mới, không cắt nhánh mới.

| Dãy | Hàng   | Nhánh đang dở                        |
| --- | ------ | ------------------------------------ |
| V   | `NQ-E` | `fix/giu-chu-dang-go`                |
| B   | `NQ-F` | `feat/nq-f-luu-chu-nha-lien-he`      |
| P   | `NQ-I` | `feat/nq-i-doc-lai-khong-mat-viec`   |
| H   | `CM-9` | `test/loading-break-keeps-its-block` |

Đúng thứ tự:

1. Giám sát chạy bước 1 và bước 2 của `/dispatch:open macbook-2`, rồi dừng.
2. Mỗi phiên chuyển worktree của mình sang đúng nhánh trong bảng, rồi ghi danh từ worktree ấy. Nhánh đang mở ở một
   worktree tạm thì gỡ worktree tạm trước, hoặc ghi danh từ chính worktree tạm:

   ```bash
   node <thư mục đợt>/loi/dieu-phoi.mjs ghi-danh <dãy>
   ```

3. Giám sát dựng thẻ khởi tạo và đi tiếp từ bước 3.

Ghi danh trước thẻ thì thẻ thấy hợp đồng đã duyệt ở worktree và không hỏi lại chữ `build`. Ghi danh sau thì lệnh mở đợt tự
mở thêm một phiên thừa cho dãy ấy.

`LB-1` chưa có nhánh. Chủ kho duyệt phạm vi trước lúc mở thì phiên của dãy H giữ hợp đồng, thẻ không hỏi nữa; chưa duyệt thì
thẻ hỏi chữ `build`; chủ kho để sau thì bỏ hàng khỏi gói.

## Dãy

| Dãy                         | Hàng lúc mở     | Hàng thêm sau, khi chủ kho duyệt  | Vì sao chung dãy                                                     |
| --------------------------- | --------------- | --------------------------------- | -------------------------------------------------------------------- |
| V · Bảng hàng               | `NQ-E`          | `BL-2` → `BL-4` → `BL-3` → `BL-5` | Cùng cột trái, địa chỉ và lưới của Bảng hàng                         |
| B · chủ nhà và liên hệ      | `NQ-F`          | `NQ-P`                            | Cùng các chỗ ghi ngay trong hồ sơ; `NQ-P` đứng sau cả `NQ-E`, `NQ-F` |
| P · đọc lại, lưu một lần    | `NQ-I`          | `NQ-N` → `MLD-2`                  | Nối tiếp `NQ-J` «một lần lưu, một dòng», cùng một phiên đã làm       |
| H · bài kiểm và đưa bản lên | `CM-9` → `LB-1` | `CM-7`                            | Bộ kiểm và công cụ, không hàng nào sửa màn người dùng thấy           |

`NQ-I` có dãy riêng vì viết song song với `NQ-F`; phần chạm tệp chung thì viết sau (luật 26).

Tám hàng ở cột «thêm sau» **chưa duyệt phạm vi**, nên không nằm trong `hang-viec.json`. Mã của chúng chỉ có ở lộ trình
chung, nên thêm được sau khi lộ trình ấy vào `main`. Hàng nào được duyệt thì giám sát thêm, mỗi lần một hàng, theo đúng thứ
tự trong dãy:

```bash
node <thư mục đợt>/loi/dieu-phoi.mjs hang them <mã> --day <dãy> --ranh-gioi '<glob,glob>'
```

`NQ-O` (tên sàn dài ở khổ 768) chưa chia cho máy nào.

## Vùng tệp

Mỗi hàng khai vùng riêng (`ranh_gioi`) trong `hang-viec.json`: thư mục hồ sơ của hàng, cộng các tệp nó thật sự sửa. Bộ phát
lịch giữ một hàng lại khi vùng ấy trùng tệp của một PR đang mở.

- Vùng của `NQ-E`, `NQ-F`, `CM-9` lấy từ nhánh đang có, hẹp hơn `vung` trong `docs/plan/lo-trinh.json`.
- Vùng của `NQ-I` chỉ gồm phần viết được ngay. Các tệp dùng chung với `NQ-E`, `NQ-F` và `CT-1` ghi ở luật 26, thêm sau.
- Vùng của `LB-1` là ước lượng trước Cổng Phạm vi. Chưa dự kiến migration nào.

Thợ báo giám sát các tệp hợp đồng nêu mà nằm ngoài vùng đã khai; giám sát thêm bằng `hang vung <mã> --vung <glob,glob>` trước
khi thợ chạm. Tệp nằm trong vùng hàng đang dở của Mac Studio thì hỏi ở kênh hai máy (luật 20, 23), không tự thêm.

## Bỏ hàng đã xong

Hàng nào vào `main` trước lúc mở đợt thì xoá ở hai chỗ:

- phần tử của hàng ấy trong `hang` của `hang-viec.json`;
- dòng của hàng ấy trong `nguon_hang` của `dieu-phoi.config.json`.

Giữ lại dãy: dãy trống thì nghỉ, và còn dùng cho hàng thêm sau. Lúc soạn gói, `main` ở `c4bffcff5` và chưa hàng nào của gói
vào `main`. `NQ-E` có thể vào trước lúc mở.
