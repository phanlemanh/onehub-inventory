# Đề xuất: cho ba lớp tệp chung và cụm màn lưới kho một chủ

**Trạng thái: đề xuất, chưa duyệt.** Chưa hàng nào vào `docs/plan/lo-trinh.json`. Chủ kho chọn lối nào thì lối ấy thành
một bản phạm vi, được cắt thành hàng, và mỗi hàng qua Cổng Đáng như mọi hàng khác.

Nguồn: mục 2, 2b và 5 của bản phạm vi `nhieu-may-gop-chung-1012` ở kho kit (chủ kho nhận câu 6 ngày 10/12/2026: «cắt
để THÊM — thứ nhiều hàng cùng sửa có một chủ hoặc một chỗ cắm trước khi mở song song»). Bản ấy đo trên 64 PR từ 06/12:
430 lượt hai PR mở cùng lúc chạm chung một tệp, 340 lượt nằm ở ba lớp dưới đây; và trên 210 lần gộp của tháng: 50 tệp
gánh 86 % số lượt chạm. Đề xuất này là việc của kho, kit không sửa hộ.

## Ba lớp và cụm màn

| Lớp                               | Tệp (số commit vào `main` từ 10/11)                                                                                                                           |  Lượt chạm chung | Vì sao mọi hàng đều sửa                                                                                 |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------: | ------------------------------------------------------------------------------------------------------- |
| 1. Tệp máy sinh rồi commit        | `src/generated/ontology.ts`, `labels.ts`, `display.ts`; `design/component-registry.json`; `DESIGN.md` (42), `design/export/system/**`                         |              127 | Hàng đổi nguồn thì sinh lại; hai hàng sinh lại cùng tệp là xung đột dù nguồn không chồng                |
| 2. Sổ đăng ký một dòng mỗi mục    | `ontology/labels.yaml` (1 237 dòng, 37), `ontology/actions.yaml` (34), `src/app/(app)/nav.ts` (26), `architecture/modules.yaml` (17)                          |               85 | Màn hay thao tác mới thêm dòng vào cùng một tệp                                                         |
| 3. Thước liệt kê mọi màn, mọi vai | `db/tests/cach-ly.sql` (2 260 dòng, 31), `tests/vong-doi-thao-tac.test.ts` (24), `tests/vai-man-nut-sinh.test.ts` (19), `tests/db/bang-quyen.db.test.ts` (18) |              128 | Thước chép tay danh sách hay con số đếm («36 ca», «12 phần»), nên hàng thêm màn hay bảng phải sửa thước |
| Cụm màn lưới kho                  | `src/app/(app)/inventory/page.tsx` (46), `src/modules/listings/ui/inventory-grid.tsx` (46), `src/components/candidate/data-region.tsx`                        | 9–11 cặp mỗi tệp | Mỗi cột hay nút mới của Bảng hàng sửa cả ba                                                             |

## Từng lớp: có chủ bằng cách nào, tốn mấy hàng, giá, đường đảo

### Lớp 1 — tệp máy sinh: thôi commit, vẽ ra khi cần

Kho đã có khuôn: `make derived` vẽ các tệp kho giữ ngoài git, `derived-untracked` đỏ khi một tệp vẽ ra lọt vào git, và
PR #100 (21/11) đã làm thế cho `wiki/log.md`, `PRODUCT-MAP.md`, `LO-TRINH.html` — lượt nhánh chính dời trúng tệp của một
hàng đang mở rơi từ 99 % xuống 70 % ngay sau đó. `src/generated/ontology.ts` có sẵn lệnh chuyển: `make split L=gen`.

- **Chủ:** bộ sinh. Không ai sửa tay, không ai gộp tay; tệp không còn trong git nên không còn gì để xung đột.
- **Hàng:** 1 (T2): `ontology.ts` bằng `make split L=gen`; `labels.ts`, `display.ts`, `component-registry.json` vào
  `DERIVED_FILES`, bước build vẽ chúng trước `next build` và trước kiểm kiểu.
- **Để riêng:** `DESIGN.md` và `design/export/system/**` do công cụ Design Assembly ghi và kho đang giữ theo luật của công
  cụ ấy; giữ commit, xung đột thì sinh lại như luật 9 của đợt. Đưa chúng ra khỏi git là một câu hỏi riêng cho bên giữ
  công cụ ấy.
- **Giá:** bản build trên Vercel phải chạy được bộ sinh (Python của `tools/`), chưa kiểm; mỗi worktree mới phải `make
derived` trước khi chạy dev hay kiểm kiểu (đã phải làm cho `wiki/log.md`).
- **Đường đảo:** `git add` lại các tệp, gỡ khỏi `DERIVED_FILES`.

### Lớp 2 — sổ đăng ký: mỗi module một tệp, máy gom

- **Chủ:** module sở hữu mục. `ontology/labels.yaml` và `ontology/actions.yaml` tách thành `ontology/labels/<module>.yaml`
  và `ontology/actions/<module>.yaml`; bộ đọc (sinh mã, `make check`, kiểm nhãn viết cứng) đọc cả thư mục. Một tệp mỗi
  module, không một tệp mỗi mục: hai hàng cùng module vốn đã nối nhau trong một dãy, còn hai hàng khác module thôi đụng
  nhau; mỗi mục một tệp thì hàng trăm tệp mà không bớt thêm va chạm nào.
- `nav.ts`: mỗi màn khai mục điều hướng của nó ở cửa `ui` của module, `nav.ts` chỉ ghép theo thứ tự đã khai. Đổi ranh giới
  module thì đi qua `architecture/modules.yaml` và một trang quyết định, như AGENTS.md đòi.
- `architecture/modules.yaml`: để nguyên. 45 dòng, và mỗi lần sửa vốn đã là một quyết định kiến trúc.
- **Hàng:** 2: (2a) nhãn và thao tác, (2b) điều hướng.
- **Giá:** mọi công cụ và tài liệu gọi tên `ontology/labels.yaml` phải đổi theo (AGENTS.md, `design/language.md`, bộ kiểm
  nhãn); chưa kiểm plugin nào ngoài kho đọc tệp ấy.
- **Đường đảo:** máy ghép thư mục lại thành một tệp; không mất dòng.

### Lớp 3 — thước: đọc danh sách từ sổ, không chép tay

- **Chủ:** sổ đăng ký là nguồn, thước đọc nó. Ca cách ly chia theo migration: `db/tests/cach-ly/<số migration>.sql`, bộ
  chạy chạy cả thư mục; số migration đã là duy nhất và được cấp theo luật 3, nên hai hàng thêm bảng không còn sửa cùng
  một tệp. `tests/db/bang-quyen.db.test.ts` chia cùng cách. Hai thước bảng vai × màn đọc danh sách màn từ
  `design/screens/` và thao tác từ sổ, thay cho con số đếm tay.
- **Hàng:** 2: (3a) phần cơ sở dữ liệu (vùng của Mac Studio, quyết định 0067), (3b) hai thước vai × màn. Ước theo tên tệp,
  chưa đọc hết nội dung từng thước.
- **Giá:** thước đọc từ sổ có thể qua khi sổ rỗng; mỗi thước giữ ca «phá» của kho («break: … is caught, not passed on
  nothing»). Đổi thước là đổi một thứ nhiều hàng đã cắm vào (nguyên tắc G2 của bản phạm vi): hàng ấy chạy khi khu vắng.
- **Đường đảo:** hoàn commit; thước cũ còn trong lịch sử.

### Cụm màn lưới kho

Hai lối:

- **A — xếp nối, không tốn mã.** Hàng thêm cột hay nút vào Bảng hàng chạy nối nhau trong một dãy của Mac Studio (module
  Bảng hàng đã là vùng của máy ấy, quyết định 0067; dãy U của đợt studio đã gom như thế).
- **B — chỗ cắm cột.** Mỗi cột một tệp trong một thư mục, lưới ghép theo sổ cột; hàng thêm cột thì thêm tệp. Một hàng, và là
  hàng ĐỔI một thứ mười mấy hàng đã cắm vào.

Khuyến nghị: A ngay; B gộp vào hàng «Bảng hàng đủ cột» đã hẹn sau NT-D (Loại hình, Tầng, Hướng thành cột, lời chủ kho
10/12), vì hàng ấy vốn đã sửa cả ba tệp, thêm chỗ cắm ở đó không mở thêm một lần đổi lưới.

## Thứ tự đề xuất

1. Lớp 1 — rẻ nhất, gánh nhiều lượt nhất (127), khuôn và lệnh đã có.
2. (3a) ca cách ly theo migration — chỉ thêm, đi theo số migration, ít đụng màn.
3. (2a) nhãn và thao tác theo module — sau lớp 1, vì `labels.ts` sinh từ `labels.yaml`.
4. (3b) hai thước vai × màn đọc từ sổ — sau (2a), để thước đọc sổ đã tách.
5. (2b) điều hướng.
6. Cụm lưới: A ngay; B trong hàng «Bảng hàng đủ cột».

Cộng: 5 hàng, cộng phần chỗ cắm trong một hàng đã hẹn. Mỗi hàng đổi một thứ nhiều hàng đang cắm vào, nên chạy khi khu của
nó vắng, không song song với hàng đang thêm màn.

## Đo lại

Sau mỗi hàng, đo lại bảng «lượt chạm chung theo loại tệp» và «lần nhánh chính dời trúng tệp của một hàng đang mở» của bản
phạm vi (mục 2 và 2b) trên các PR mở sau hàng ấy. Lớp đã có chủ thì lượt chạm của nó về gần 0; không về thì hàng chưa xong.
