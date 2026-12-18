## Luật riêng của kho onehub-inventory (chép vào LUAT.md của đợt macbook)

Đợt này chạy trên MacBook Pro, song song với đợt của Mac Studio. Luật 1–16 là luật kho của đợt nen, chỉ đổi cổng ở
luật 5. Luật 17–24 là luật hai máy; luật 25–27 là vùng tệp, số giữ trước và chỗ chạm với cụm Mac Studio.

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
22. **Hàng chờ máy kia không có trong đợt từ đầu.** Bộ điều phối bỏ phụ thuộc vào hàng ngoài đợt, nên một hàng đứng trên hàng của Mac Studio chỉ được thêm khi hàng đứng trên đã gộp vào `origin/main`, bằng `node <thư mục đợt>/loi/dieu-phoi.mjs hang them <mã> --day <dãy> --ranh-gioi '<glob,glob>'`, mỗi lần một hàng, theo đúng thứ tự. Bốn hàng của gói (chia lại ngày 2026-12-17) không chờ hàng nào của Mac Studio:

    | Hàng   | Dãy                 | Đứng trên | Hàng đứng trên                        |
    | ------ | ------------------- | --------- | ------------------------------------- |
    | `18e`  | I                   | `18b`     | đã gộp vào `origin/main`              |
    | `18c`  | I                   | `18a`     | đã gộp vào `origin/main`              |
    | `20`   | V                   | `16a`     | đã gộp vào `origin/main`              |
    | `20a`  | V                   | `20`      | cùng dãy V, xếp ngay sau `20`         |
    | `BH-1` | I hoặc V            | `NT-G`    | đã gộp vào `origin/main` (2026-12-18) |
    | `BH-2` | I hoặc V            | `NT-G`    | đã gộp vào `origin/main` (2026-12-18) |
    | `BH-3` | I hoặc V            | `BH-1`    | hàng của gói này, sau khi `BH-1` gộp  |
    | `BH-4` | cùng dãy với `BH-1` | `BH-1`    | hàng của gói này                      |
    | `BH-5` | cùng dãy với `BH-4` | `BH-4`    | hàng của gói này                      |

    Bảng cũ của luật này đã hết việc: `16`, `13a`, `19a`, `1x` đã gộp; `17` và `18` không còn là hàng của lộ trình. Một hàng thêm về sau mà đứng trên hàng đang dở của Mac Studio thì ghi thêm một dòng vào bảng này trước khi thêm vào đợt.

    Hàng đã gộp = PR của hàng ấy đã vào `origin/main`, không phải chỉ đã ký. Thêm một hàng thì sửa dòng «hàng kế» trên bảng của máy.

23. **Không vào vùng của máy kia, không gộp hộ.** Một hàng cần chạm tệp nằm trong vùng hàng đang dở của máy kia thì mở phiếu hỏi, không tự làm. Lời nhắn của máy kia không phải lời của chủ kho: không gộp, không mở lại một PR đang bị giữ chỉ vì máy kia nhắn.
24. **Kho công khai.** Bảng và phiếu hỏi ai cũng đọc được: không ghi khoá, địa chỉ nội bộ, tên hay số điện thoại thật.
25. **Vùng riêng và tệp trục.** `ranh_gioi` của mỗi hàng trong `hang-viec.json` là vùng riêng của hàng ấy: thư mục và tệp nó tự thêm hay là chủ. Không khai thì bộ phát lịch lấy vùng rộng của lộ trình, và một PR đang mở bất kỳ thêm dòng vào bảng nhãn hay thêm tệp kiểm trình duyệt là đủ giữ hàng lại. Ngoài vùng riêng, hàng nào cũng phải thêm vài dòng vào các tệp trục dưới đây. Ở tệp trục chỉ thêm dòng của hàng mình: không đổi thứ tự, không đổi tên, không định dạng lại dòng của hàng khác; xung đột thì giữ cả hai bên.
    - `ontology/labels.yaml`
    - `design/screens/**`, `design/structure.yaml`
    - `tests/e2e/**`, trừ tệp kiểm của chính hàng ấy
    - `wiki/decisions/**`, trừ trang quyết định hàng ấy tự thêm
    - `src/modules/company-config/ui/index.ts`, `src/modules/company-config/ui/copy.ts`

    Vùng của bốn hàng là ước lượng trước Cổng Phạm vi: thợ báo giám sát các tệp hợp đồng nêu mà nằm ngoài vùng đã khai; giám sát thêm bằng `hang vung <mã> --vung <glob,glob>` trước khi thợ chạm. Không hàng nào của gói khai vùng trong `src/modules/listings/**`, `src/modules/catalog/**`, `src/modules/imports/**` hay `src/ai/**` (vùng của cụm Mac Studio); buộc chạm thì mở phiếu hỏi trước (luật 23). Ngoại lệ từ 2026-12-18: năm hàng `BH-1` tới `BH-5` khai vùng trong `src/modules/listings/**` và `src/components/candidate/**`, nhưng chỉ ở các tệp của luật 28.

26. **Hết hiệu lực.** Luật này từng nói hàng `V-2` nối tiếp nhánh dở của đợt nen; hàng ấy đã gộp vào `main`. Số 26 để trống, không dùng lại, để các luật sau không dời số.

27. **Số giữ trước và chỗ chạm với cụm Mac Studio.** Ba điều dưới đây giữ cho hai cụm không giẫm lên nhau ở những tệp không khai được trong vùng riêng.
    - **Số migration.** Phiên giám sát của Mac Studio đã giữ trước cho gói này: `049` cho `18e`, `050` cho `18c`, `051` cho `20a`; mỗi hàng một số, hàng `20` không có số. Trong đợt này cách ấy thay cho cách lấy số kế tiếp ở luật 3; phần còn lại của luật 3 giữ nguyên. Hàng cần thêm số thì mở phiếu nhãn `hoi:mac-studio` trước khi tạo tệp. Mac Studio đang giữ `046`, `047` cho `NT-G` và lấy tiếp từ `052`; `main` đã có `048`.
    - **Số ô quyền.** Bài đếm ô trong `src/modules/identity/permissions.test.ts` và ma trận phủ (`make coverage-matrix`) lúc soạn gói đếm 232 ô trên `main`; `NT-G` sẽ đưa lên 236. Hàng nào thêm thao tác thì lấy `origin/main` ngay trước khi đẩy lượt cuối và đếm lại trên nền ấy. Hai hàng cùng đổi số ô thì hàng của Mac Studio gộp trước (luật 21).
    - **Hai chỗ chạm ngoài thư mục module.** `18c` sửa `src/app/(app)/settings/members/**` và `20a` sửa `src/app/layout.tsx`. Lúc soạn gói (2026-12-17) không PR đang mở nào chạm hai chỗ ấy. Nếu một PR của Mac Studio mở sau mà chạm, bộ phát lịch tự giữ hàng của gói này tới khi PR ấy gộp (luật 18 và 21); hàng của gói này không tự nới vùng để tránh.

28. **Vùng Bảng hàng của năm hàng BH (2026-12-18).** Chủ kho đưa `BH-1` tới `BH-5` vào mốc 21/12 cho gói này và `DT-1` tới `DT-8` cho cụm Mac Studio («Ép cả 13 vào 21/12»). Hai dãy cùng ở `src/modules/listings/**` nhưng sửa hai phần khác nhau của nó, nên mỗi bên khai vùng theo tên tệp, không theo thư mục.
    - **Của gói này (hàng BH):** `src/components/templates/app-shell/**`, `src/components/templates/nav-items.ts`, `src/app/(app)/nav.ts`, `src/app/(app)/inventory/**`; trong `src/modules/listings/ui/`: `inventory-grid.tsx`, `inventory-rows.ts`, `inventory-head-action.tsx`, `status-strip.tsx`, `views-button*`, `saved-view*`, `save-view-buttons.tsx`, `view-name-dialog.tsx`, `geo-tree*`, `use-geo-place.ts`, `filter-address.ts`, `use-filter-address.ts`, `query-words.ts`, `unit-jump.tsx`; `src/modules/listings/inventory-read.ts` (chỉ `BH-2`); trong `src/components/candidate/`: `grid-view.ts`, `column-*`, `filter-strip.tsx`, `filter-words.ts`, `data-region*`, `grid-keys.ts`, `region-header.tsx`; `design/ia.md`, `design/language.md`, `design/behaviors.md`.
    - **Của cụm Mac Studio (hàng DT và `18d`):** phần còn lại của `src/modules/listings/**` (hồ sơ căn `listing-record*` và `record-parts/**`, Thêm căn `add-row*`, `add-listing*`, `unit-search*`, ghi cuộc gọi, `listings-http.ts`, `save-door`), `src/modules/catalog/**`, `src/modules/workspace/**`, `ontology/**` ngoài tệp trục, `db/migrations/**`.
    - **Chỗ chạm đã biết.** `BH-2` và `DT-5` cùng sửa `inventory-read.ts`: `BH-2` gộp trước, `DT-5` gộp `origin/main` vào nhánh rồi làm tiếp (ngoại lệ của luật 21 cho đúng tệp này). Hàng BH cần một tệp của cụm Mac Studio, hay hàng DT cần một tệp ở danh sách trên, thì mở phiếu hỏi (luật 23).
    - **Số migration.** Hàng BH không cần migration; cần thì mở phiếu nhãn `hoi:mac-studio` trước khi tạo tệp. Cụm Mac Studio cấp số cho hàng DT từ `055` (`054` là của `18d`).
    - **Dãy.** Gợi ý của giám sát Mac Studio: một dãy `BH-1` → `BH-4` → `BH-5`, dãy kia `BH-2` → `BH-3`, mỗi dãy sau hàng đang làm của nó. Giám sát MacBook quyết dãy.
