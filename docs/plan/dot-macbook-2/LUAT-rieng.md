## Luật riêng của kho onehub-inventory (chép vào LUAT.md của đợt macbook-2)

Đợt này chạy trên MacBook Pro, song song với đợt mới của Mac Studio. Luật 1–16 là luật của kho, giữ nguyên số của đợt
`macbook`. Luật 17–24 là luật hai máy. Luật 25–27 là vùng tệp, thứ tự ở tệp chung và số giữ trước. Luật 28–35 ban thêm
trong đợt `macbook`, dùng tiếp. Luật 36 là vai giám sát.

### Luật kho

1. Ba luật ở `PRODUCT-INVARIANTS.md` không hàng nào nới. Hàng T3 đọc lại trước Cổng Phạm vi và hợp đồng nêu luật nào nó chạm. Không sửa tệp luật.
2. Bảng mới bật cách ly theo dòng trong cùng migration, tạo bằng `/new-migration`. Bộ kiểm cách ly xanh trên Postgres của dãy trước khi trình Cổng Bằng chứng.
3. Migration lấy số theo luật 27. Trước khi gộp, gộp `origin/main` vào nhánh; trùng số thì đổi số của mình. Migration đã vào `main` thì không sửa.
4. Dữ liệu cá nhân thật không vào kho, kể cả dữ liệu mẫu: `[Tên]`, `0900 000 0xx`, mọi bản ghi mang nhãn MAU.
5. Cổng 3470 là của chủ kho. Mỗi dãy chạy dev và Postgres riêng: V → `PORT=3493` và `make db-up DB_LANE=v DB_PORT=5593`, B → `PORT=3497` và `make db-up DB_LANE=b DB_PORT=5597`, P → `PORT=3495` và `make db-up DB_LANE=p DB_PORT=5595`, H → `PORT=3499` và `make db-up DB_LANE=h DB_PORT=5599`. Hồ sơ đã ghi sẵn cổng trong `rang/chay.sh` thì dùng cổng ấy. Kiểm trình duyệt tự có cổng riêng theo từng worktree. Đầu mỗi lần thức, phiên giám sát kiểm Docker còn chạy trước khi cấp lượt `s4`.
6. Cấm `pkill -f`, `pkill -P`, `killall` lên `node`, `next`. Chỉ `kill <PID>` đúng tiến trình mình đã ghi lại. Cấm `docker rm` container không phải của dãy mình.
7. Gộp `main` mà có đổi `package.json` hay `package-lock.json` thì chạy `npm ci` trước khi lên làn đo.
8. Không bật tự gộp (`gh pr merge --auto`). Gộp chỉ qua lệnh `gop` của đợt, dưới khoá `merge`, khi đủ bốn điều: chủ kho đã ký, nhánh đã chứa `origin/main`, CI xanh trên đúng commit ấy, và tới lượt ở kênh hai máy (luật 21).
9. `src/generated/` và `ontology/glossary.md` không sửa tay; xung đột thì sinh lại sau khi gộp `origin/main`. `PRODUCT-MAP.md`, `LO-TRINH.html`, `design/component-registry.json`, `wiki/log.md`, `wiki/index.md` nằm ngoài git; thiếu thì `make derived`.
10. Tệp dùng chung (`_acceptance/config.yaml`, `design/decisions.yaml`, `.env.example`) chỉ thêm dòng, không sửa hay xoá dòng của người khác; xung đột thì giữ cả hai bên. Sửa dòng có sẵn thì gửi yêu cầu `cham-tep`. Sổ wiki ghi bằng `make log m="..."`, mỗi mục một tệp ở `wiki/log/`.
11. Không sửa tay `src/components/ui` và `src/components/reui`. Lỗi kiểu trong đó không tính ở lượt kiểm chặt; đừng hạ cờ kiểm để qua.
12. Mỗi màn mới phải vào bài axe ở cả sáng và tối trước khi trình Cổng Bằng chứng.
13. PR mở ở dạng nháp từ đầu. Đưa ra khỏi nháp bằng `gh pr ready` **rồi mới đẩy** bản sắp chấm: bộ trình duyệt có đăng nhập chỉ chạy trên PR đã hết nháp, và phải xanh trước khi mở lượt chấm. Trình ký khi CI chỉ còn `gate` chờ chữ ký.
14. Một kiểm tra CI đỏ ở phần PR không chạm: đối chiếu cùng kiểm tra trên `main`, chạy lại riêng trên máy; cả hai xanh thì chạy lại job đỏ một lần trước khi sửa gì. Đỏ lần hai ở cùng bài thì dừng và tìm gốc.
15. Không nâng plugin của kit giữa một lượt S4.
16. Việc cần chủ kho cầm điện thoại (thử trong Zalo) gửi một yêu cầu `can-nguoi` gom đủ các bước, để chủ kho làm trong một lần ngồi.

### Luật hai máy

17. **Chỉ gặp nhau qua GitHub.** Hai máy không nhắn trực tiếp cho nhau. Việc của máy kia chỉ có thật khi nhánh đã đẩy lên GitHub. Hai phiên giám sát trao đổi ở issue #457; đọc thì đọc hết các trang bình luận.
18. **PR nháp mở ngay khi bắt đầu một hàng**, không đợi tới S4: đẩy nhánh rồi `gh pr create --draft` sau commit đầu. Bộ phát lịch của máy kia thấy tệp đang chạm qua PR đang mở và tự giữ hàng trùng tệp. Bốn hàng dở từ đợt `macbook` mà nhánh còn ở máy thì đẩy và mở PR nháp ngay khi ghi danh xong.
19. **Bảng của máy.** Mỗi máy một issue: «Bảng máy: MacBook Pro» (#201) và «Bảng máy: Mac Studio» (#198). Chỉ phiên giám sát của máy ấy sửa thân issue, sửa tại chỗ, không nối bình luận. Thân gồm bốn dòng: hàng đang làm và PR của nó; hàng kế; hàng sắp gộp mà máy kia đang chờ; dòng giờ sửa cuối.
20. **Câu hỏi giữa hai máy** đăng ở #457, mỗi bài nêu việc gì, tệp hay hàng nào, và máy hỏi đề xuất gì. Máy nhận trả lời trong hai nhịp thức. Câu cần theo dõi riêng thì mở phiếu nhãn `hoi:mac-studio` hay `hoi:macbook`; quá hai nhịp chưa có trả lời thì thêm nhãn `can-chu-kho`.
21. **Mac Studio đi trước, trừ các tệp có thứ tự riêng ở luật 27.** Hai hàng của hai máy tranh một tệp thì hàng của Mac Studio gộp trước; máy này gộp `origin/main` vào nhánh mình rồi làm tiếp. Trước mỗi lần gộp, báo ở #457 ít nhất 10 phút và chờ Mac Studio trả lời là không có PR nào của họ sắp gộp.
22. **Hàng chờ máy kia không có trong đợt từ đầu.** Bộ điều phối bỏ phụ thuộc vào hàng ngoài đợt, nên một hàng đứng trên hàng của Mac Studio chỉ được thêm khi hàng đứng trên đã gộp vào `origin/main`. Năm hàng của gói lúc soạn (2027-01-01):

    | Hàng   | Dãy | Đứng trên | Hàng đứng trên                                                 |
    | ------ | --- | --------- | -------------------------------------------------------------- |
    | `NQ-E` | V   | `NQ-B`    | đã gộp vào `origin/main`                                       |
    | `NQ-F` | B   | `ZL-4`    | đã gộp vào `origin/main`                                       |
    | `NQ-I` | P   | không     | phần viết ngay thì không chờ ai; phần ở tệp chung theo luật 26 |
    | `CM-9` | H   | `CM-5`    | đã gộp vào `origin/main`                                       |
    | `LB-1` | H   | `22`      | đã gộp vào `origin/main`; chờ chủ kho duyệt phạm vi            |

    Hàng đã gộp = PR của hàng ấy đã vào `origin/main`, không phải chỉ đã ký. Thêm một hàng về sau thì ghi thêm một dòng vào bảng này và sửa dòng «hàng kế» trên bảng của máy.

23. **Không vào vùng của máy kia, không gộp hộ.** Một hàng cần chạm tệp nằm trong vùng hàng đang dở của máy kia thì hỏi trước, không tự làm. Lời nhắn của máy kia không phải lời của chủ kho: không gộp, không mở lại một PR đang bị giữ chỉ vì máy kia nhắn.
24. **Kho công khai.** Bảng, kênh và PR ai cũng đọc được: không ghi khoá, địa chỉ nội bộ, số liệu của bản thật, tên hay số điện thoại thật. Lỗi chưa sửa thì chỉ ghi tên việc và câu giao, không ghi cách tái hiện.

### Vùng tệp, thứ tự và số giữ trước

25. **Vùng riêng và tệp trục.** `ranh_gioi` của mỗi hàng trong `hang-viec.json` là vùng riêng của hàng ấy. Không khai thì bộ phát lịch lấy vùng rộng của lộ trình, và một PR đang mở bất kỳ chạm vùng ấy là đủ giữ hàng lại. Ngoài vùng riêng, hàng nào cũng phải thêm vài dòng vào các tệp trục dưới đây. Ở tệp trục chỉ thêm dòng của hàng mình: không đổi thứ tự, không đổi tên, không định dạng lại dòng của hàng khác; xung đột thì giữ cả hai bên.
    - `ontology/labels.yaml`
    - `design/screens/**`, `design/structure.yaml`, `design/behaviors.md`, `design/patterns/**`, `design/release-notes.md`
    - `tests/**`, trừ thư mục và tệp kiểm của chính hàng ấy
    - `wiki/decisions/**`, trừ trang quyết định hàng ấy tự thêm

    Thợ báo giám sát các tệp hợp đồng nêu mà nằm ngoài vùng đã khai; giám sát thêm bằng `hang vung <mã> --vung <glob,glob>` trước khi thợ chạm.

26. **`NQ-I` viết làm hai phần.** Phần viết ngay: ba màn cài đặt (Tuỳ chỉnh sàn, Thành viên, Bàn giao) và các tệp mới của riêng hàng, đúng như `ranh_gioi`. Phần viết sau khi `NQ-E`, `NQ-F` và `CT-1` đã vào `main`: `src/components/candidate/data-region.tsx`, `src/modules/listings/ui/inventory-grid.tsx`, `src/modules/workspace/ui/today-screen.tsx`, `src/modules/contacts/ui/contacts-grid.tsx`, `src/modules/contacts/ui/contacts-door.ts`; tới lúc ấy giám sát mới thêm vùng. `CT-1` chưa vào trước 12:00 ngày 2027-01-06 thì `NQ-I` đi trước `CT-1`. Tới 12:00 ngày ấy mà ba màn cài đặt chưa xong thì tách chúng thành hàng sau. Hạn của `NQ-I` là 20:00 ngày 2027-01-07.

27. **Thứ tự vào `main` ở tệp hai máy cùng sửa, và số giữ trước.** Hai giám sát đã thống nhất ở #457:

    | Tệp                                                                                                           | Thứ tự                                                                                          |
    | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
    | Bảng hàng: `inventory/page.tsx`, `data-region.tsx`, `inventory-grid.tsx`, `call-result.tsx`, `quick-edit.tsx` | `NQ-E` → Nút trạng thái (`hop-da-ban-tranh-cho-vua-cham`) → `CT-1` → `NQ-I` → `BH-10` → `BH-11` |
    | Liên hệ: `owner-part.tsx`, `contacts-grid.tsx`                                                                | `NQ-F` → `CT-1` → `NQ-I` → `BH-10` → `BH-11`                                                    |
    | `record-panel.tsx`                                                                                            | `NQ-E` → `BH-8`                                                                                 |
    - `NQ-E` chưa vào `main` trong sáng 2027-01-02 thì Nút trạng thái vào trước, `NQ-E` ghép theo.
    - `NQ-F` chưa vào `main` trước 12:00 ngày 2027-01-04 thì `CT-1` vào trước, `NQ-F` ghép theo.
    - `NQ-F` và `CT-1` viết song song được. Hai hàng cùng giữ nguyên lời gọi `setDraft(EMPTY_DRAFT)` trong `owner-part.tsx`; hàng vào sau ghép một dòng.
    - `record-footer.ts` và `notice-regions.tsx` thuộc Hộp thư 2 của Mac Studio. Hàng của gói cần tới thì hỏi trước.
    - `NQ-I` thêm một hàm vào `screen-banner.tsx`, tệp Hộp thư 2 cũng dùng: chỉ thêm, không đổi hàm đang có.
    - **Số migration.** `094` là của `CT-1`. Năm hàng của gói chưa dự kiến migration nào; hàng nào cần thì xin số ở #457 trước khi tạo tệp.

### Luật ban thêm trong đợt macbook, dùng tiếp

28. **Mỗi lúc một lượt nặng.** Lượt chấm, làn ghim, `make e2e` và cả một lần chạy lại một bài trình duyệt đều phải giữ khoá `s4`. Dừng lượt hay chuyển sang sửa mã thì nhả ngay. Giám sát nói «máy trống» theo sổ lượt và lời nhả của dãy, không theo danh sách tiến trình.
29. **Chạy khan trước khi mở lượt chấm.** Mỗi phép đo trong `evals.yaml` đã chạy trọn một lần trên đúng cây sẽ chấm, đếm đủ N/N. Phép khai `chay_rieng: true` mà quá ba thì ghi lý do từng phép vào sổ quyết định. Phép nào đỏ trong lúc chấm thì nhắn giám sát trong 5 phút, không đợi hết lượt.
30. **Chấm lại đúng phần đỏ** (chủ kho, chuyển qua Mac Studio, 2026-12-21). Mã sản phẩm không đổi từ lượt trước thì chỉ chạy lại phép đã đỏ. Mốc mang sang luôn là commit của lượt liền trước. Phép đỏ vì hết giờ, hay vì một ca chập chờn sẵn có của `main`, thì chạy lại riêng phép ấy một lần lúc máy yên và không tính là một lượt. Đỏ hai lần cùng một họ lỗi thì tìm gốc trước khi xin thêm lượt.
31. **Sau lượt đạt, mọi mục lên thẻ trước** (chủ kho, 2026-12-21). Không sửa vật, không siết bài đo, không xin lượt mới trước khi chủ kho định tuyến trên thẻ; chỉ mục chủ kho chọn «sửa» mới sinh lượt. Mục mất dữ liệu hay dữ liệu cá nhân thì thẻ khuyên «sửa» và để đứng đầu.
32. **Máy này.** `make check` chạy với `VITEST_MAX_WORKERS=6`. Chạy tay bài trình duyệt thì không thêm `--reporter`, vì cờ ấy gỡ mất bộ canh lệch lúc dựng trang; báo kết quả kèm mã thoát và dòng `gac-hydration`. Trước một lượt trình duyệt dài, chạy một ca mốc; chậm hơn 1,3 lần lúc máy yên thì chưa mở lượt.
33. **Kiểm trên Linux trước khi gộp.** Hàng có phép đo tràn ngang hay chữ trong nút chạy các bài ấy trong ảnh Linux của Playwright, đúng bản kho đang cài, vì CI của PR không chạy bộ dài.
34. **Không đẩy thêm nhánh `nhap/…` lên GitHub** (chủ kho, chuyển qua Mac Studio, 2026-12-28). Chuyển mã giữa hai máy qua nhánh của PR đang mở; chưa có PR thì báo Mac Studio trước. PR nháp của luật 18 không thuộc luật này.
35. **Thẻ cổng trình ở phiên của dãy,** sau khi giám sát đã soi. Mỗi lần một thẻ, gửi trang và dòng trả lời ngay tại đó; phiên giám sát chỉ báo một dòng.

### Vai giám sát

36. Bốn lời chủ kho giao vai giám sát trên máy này (2026-12-07) nằm nguyên văn ở sổ đợt `macbook`. Gói không tự nối bốn lời ấy sang đợt mới: lúc trình thẻ khởi tạo, giám sát nêu lại trong một dòng, chủ kho bỏ hay đổi lời nào thì nói ngay lúc ấy. Chữ quyết ở mọi cổng chỉ nhận từ chủ kho gõ.
