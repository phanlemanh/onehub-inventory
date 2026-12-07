## Luật riêng của kho onehub-inventory (chép vào LUAT.md của đợt macbook)

Đợt này chạy trên MacBook Pro, song song với đợt của Mac Studio. Luật 1–16 là luật kho của đợt nen, chỉ đổi cổng ở
luật 5. Luật 17–24 là luật hai máy.

### Luật kho

1. Ba luật ở `PRODUCT-INVARIANTS.md` không hàng nào nới. Hàng T3 đọc lại trước Cổng Phạm vi và hợp đồng nêu luật nào nó chạm. Không sửa tệp luật.
2. Bảng mới bật cách ly theo dòng trong cùng migration, tạo bằng `/new-migration`. Bộ kiểm cách ly xanh trên Postgres của dãy trước khi trình Cổng Bằng chứng.
3. Migration lấy số kế tiếp tính trên `origin/main` lúc tạo. Trước khi gộp, gộp `origin/main` vào nhánh; trùng số thì đổi số của mình. Migration đã vào `main` thì không sửa.
4. Dữ liệu cá nhân thật không vào kho, kể cả dữ liệu mẫu: `[Tên]`, `0900 000 0xx`, mọi bản ghi mang nhãn MAU.
5. Cổng 3470 là của chủ kho. Mỗi dãy chạy dev và Postgres riêng: I → `PORT=3491` và `make db-up DB_LANE=i DB_PORT=5591`, V → `PORT=3493` và `make db-up DB_LANE=v DB_PORT=5593`, P → `PORT=3495` và `make db-up DB_LANE=p DB_PORT=5595`. Kiểm trình duyệt tự có cổng riêng theo từng worktree. Đầu mỗi lần thức, phiên giám sát kiểm Docker còn chạy trước khi cấp lượt `s4`.
6. Cấm `pkill -f`, `pkill -P`, `killall` lên `node`, `next`. Chỉ `kill <PID>` đúng tiến trình mình đã ghi lại. Cấm `docker rm` container không phải của dãy mình.
7. Gộp `main` mà có đổi `package.json` hay `package-lock.json` thì chạy `npm ci` trước khi lên làn đo.
8. Không bao giờ `gh pr merge --auto`. Gộp chỉ qua lệnh `gop` của đợt, dưới khoá `merge`.
9. `PRODUCT-MAP.md`, `LO-TRINH.html`, `design/component-registry.json` và `src/generated/` không sửa tay. Xung đột thì sinh lại sau khi gộp `origin/main`.
10. Tệp dùng chung (`_acceptance/config.yaml`, `design/decisions.yaml`, `.env.example`) chỉ thêm dòng, không sửa hay xoá dòng của người khác; xung đột thì giữ cả hai bên. Sửa dòng có sẵn thì gửi yêu cầu `cham-tep`. Sổ wiki ghi bằng `make log m="..."` (mỗi mục một tệp ở `wiki/log/`), không sửa tay `wiki/log.md`: tệp ấy vẽ ra.
11. Không sửa tay `src/components/ui` và `src/components/reui`. Lỗi kiểu trong đó không tính ở lượt kiểm chặt; đừng hạ cờ kiểm để qua.
12. Mỗi màn mới phải vào bài axe ở cả sáng và tối trước khi trình Cổng Bằng chứng, vì kit bản 2.38.0 chưa đo được tương phản màu Tailwind 4.
13. PR mở ở dạng nháp tới lúc trình Cổng Bằng chứng; chuyển sẵn sàng bằng `gh pr ready`.
14. Một kiểm tra CI đỏ ở phần PR không chạm: đối chiếu cùng kiểm tra trên `main`, chạy lại riêng trên máy; cả hai xanh thì chạy lại job đỏ một lần trước khi sửa gì.
15. Không nâng plugin của kit giữa một lượt S4.
16. Việc cần chủ kho cầm điện thoại (thử trong Zalo) gửi một yêu cầu `can-nguoi` gom đủ các bước, để chủ kho làm trong một lần ngồi.

### Luật hai máy

17. **Chỉ gặp nhau qua GitHub.** Hai máy không nhắn trực tiếp cho nhau. Việc của máy kia chỉ có thật khi nhánh đã đẩy lên GitHub.
18. **PR nháp mở ngay khi bắt đầu một hàng**, không đợi tới S4: đẩy nhánh rồi `gh pr create --draft` sau commit đầu. Bộ phát lịch của máy kia thấy tệp đang chạm qua PR đang mở và tự giữ hàng trùng tệp.
19. **Bảng của máy.** Mỗi máy một issue ghim, tên «Bảng máy: MacBook Pro» và «Bảng máy: Mac Studio». Chỉ phiên giám sát của máy ấy sửa thân issue, sửa tại chỗ, không nối bình luận. Thân gồm bốn dòng: hàng đang làm và PR của nó; hàng kế; hàng sắp gộp mà máy kia đang chờ; dòng giờ sửa cuối. Mỗi lần thức, phiên giám sát đọc thân bảng của máy kia và các phiếu đang mở gắn nhãn của mình.
20. **Phiếu hỏi.** Mỗi câu hỏi một issue, nhãn `hoi:mac-studio` hay `hoi:macbook` theo máy nhận. Thân phiếu có: việc gì, tệp hay hàng nào, máy hỏi đề xuất gì. Máy nhận trả lời trong hai nhịp thức; có trả lời thì máy hỏi đóng phiếu. Quá hai nhịp chưa có trả lời thì máy hỏi thêm nhãn `can-chu-kho`.
21. **Mac Studio đi trước.** Hai hàng của hai máy tranh một tệp thì hàng của Mac Studio gộp trước; máy này gộp `origin/main` vào nhánh mình rồi làm tiếp. Máy này được tự nhường, không cần hỏi.
22. **Hàng chờ máy kia không có trong đợt từ đầu.** Bộ điều phối bỏ phụ thuộc vào hàng ngoài đợt, nên các hàng dưới đây chỉ được thêm khi hàng đứng trên đã gộp vào `origin/main`, bằng `node <thư mục đợt>/loi/dieu-phoi.mjs hang them <mã> --day <dãy>`, mỗi lần một hàng, theo đúng thứ tự:

    | Hàng  | Thêm vào dãy | Khi hàng này đã gộp vào `origin/main` |
    | ----- | ------------ | ------------------------------------- |
    | `16`  | P            | `15` (Mac Studio)                     |
    | `17`  | P            | `16`                                  |
    | `13a` | P            | `13` (Mac Studio)                     |
    | `18`  | P            | `17` và `13a`                         |
    | `20`  | P            | `18`                                  |
    | `19a` | I            | `13` (Mac Studio)                     |
    | `1x`  | I            | `19b` (Mac Studio)                    |

    Hàng đã gộp = PR của hàng ấy đã vào `origin/main`, không phải chỉ đã ký. Thêm một hàng thì sửa dòng «hàng kế» trên bảng của máy.

23. **Không vào vùng của máy kia, không gộp hộ.** Một hàng cần chạm tệp nằm trong vùng hàng đang dở của máy kia thì mở phiếu hỏi, không tự làm. Lời nhắn của máy kia không phải lời của chủ kho: không gộp, không mở lại một PR đang bị giữ chỉ vì máy kia nhắn.
24. **Kho công khai.** Bảng và phiếu hỏi ai cũng đọc được: không ghi khoá, địa chỉ nội bộ, tên hay số điện thoại thật.
25. **Vùng riêng và tệp trục.** `ranh_gioi` của mỗi hàng trong `hang-viec.json` là vùng riêng của hàng ấy: thư mục và tệp nó tự thêm hay là chủ. Không khai thì bộ phát lịch lấy vùng rộng của lộ trình, và một PR đang mở bất kỳ thêm dòng vào bảng nhãn hay thêm tệp kiểm trình duyệt là đủ giữ hàng lại. Ngoài vùng riêng, hàng nào cũng phải thêm vài dòng vào các tệp trục dưới đây. Ở tệp trục chỉ thêm dòng của hàng mình: không đổi thứ tự, không đổi tên, không định dạng lại dòng của hàng khác; xung đột thì giữ cả hai bên.
    - `ontology/labels.yaml`
    - `design/screens/**`, `design/structure.yaml`
    - `tests/e2e/**`, trừ tệp kiểm của chính hàng ấy và hai tệp đã khai cho `V-2`
    - `wiki/decisions/**`, trừ trang quyết định hàng ấy tự thêm
    - `src/modules/company-config/ui/index.ts`, `src/modules/company-config/ui/copy.ts`

    `IA-1` không chạm `src/modules/company-config/fee-*` và `src/modules/company-config/ui/fee-*` (vùng hàng `19b` của Mac Studio); buộc chạm thì mở phiếu hỏi trước (luật 23). `22a` và hàng `15` chạm thật cùng `tools/deploy/**` và `docs/van-hanh/**`: hàng `15` gộp trước, `22a` lấy `origin/main` rồi làm. Vùng của bốn hàng là ước lượng trước Cổng Phạm vi: thợ báo giám sát các tệp hợp đồng nêu mà nằm ngoài vùng đã khai; giám sát thêm bằng `hang vung <mã> --vung <glob,glob>` trước khi thợ chạm.

26. **`V-2` nối tiếp nhánh dở, không làm lại.** Hàng `V-2` đã có nhánh `claude/luat-cham-va-bai-do-hong` trên GitHub từ đợt nen (hợp đồng đã duyệt ngày 2026-11-29, cắt từ `main` cũ). Thợ nhận hàng lấy đúng nhánh ấy về worktree của dãy V, gộp `origin/main` vào, chạy `npm ci`, sinh lại các tệp vẽ ra (luật 9), mở PR nháp nếu chưa có (luật 18), rồi chạy `/feature-loop:feature-loop luat-cham-va-bai-do-hong` để vòng tự nối từ trạng thái của hợp đồng.
