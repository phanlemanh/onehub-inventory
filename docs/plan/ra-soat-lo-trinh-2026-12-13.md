# Rà soát lộ trình ngày 13/12/2026

Bản rà soát `docs/plan/lo-trinh.json` so với tình hình thật lúc khoảng 20:30 ngày 13/12 (giờ máy). Nguồn:

- bản đồ `/roadmap:status` (kit 3.8.0), chạy trên `main` `7ed17ff3`;
- `gh pr list --state all`, `git log origin/main`, trường `status` của `_acceptance/<slug>/contract.md`;
- hàng việc và nhật ký của đợt studio (`.acceptance-runs/dieu-phoi-studio/`: `hang-viec.json`, `LUAT.md` mục «Nhật ký»,
  `ban-giao-gs-20261213.md`). Bản rà soát chỉ đọc các tệp này, không ghi gì vào đó;
- issue bảng máy #198. Thân issue sửa lần cuối lúc 16:31Z ngày 12/12 nên đã cũ: ví dụ issue còn ghi #291 là nháp, trong
  khi #291 đã gộp lúc 01:36 ngày 13/12.

Trạng thái của một hàng không nằm trong `lo-trinh.json`. Kit suy trạng thái từ hồ sơ `_acceptance/<slug>/` trên nhánh
chính. Vì thế, cho tới khi PR của hàng được gộp, bản đồ ghi «Chưa mở» hay «Sắp mở vòng» cho cả hàng đang chấm. Bản rà
soát không thêm trường `trang_thai`: kit coi lời khai «đang làm» mà không có hồ sơ là lỗi (`lo-trinh.mjs`, hàm
`suyTrangThai`).

## Câu hỏi cho chủ kho

Ba câu dưới đây làm đổi phạm vi của một mốc. Bản rà soát không tự sửa, chỉ hỏi.

**Hỏi-1. Nếu 14b chưa được ký Cổng Bằng chứng trong ngày 14/12, có dời 14b sang mốc Ra mắt 21/12 không?**

- Chủ kho trả lời 14/12: «dời». 14b chuyển sang mốc Ra mắt 21/12.

- Khuyên: dời. Mốc 14/12 vẫn đóng với 83/84 hàng. 14b chấm tiếp ngay sau khi gộp #307 (VP10-3), không phải chờ thêm.
- Căn cứ:
  - 14b đứng sau cả chuỗi của VP10-3: chấm lại S4, chủ kho ký lại, ghim lại hai hồ sơ trên mini, gộp #307. Chỉ sau đó dãy
    C mới gộp `main`, chạy e2e trọn và chấm S4 vòng 4 (nhật ký 13:00Z).
  - Chuỗi ấy tốn khoảng 5 đến 7 giờ máy và còn chờ hai lần chủ kho ký.
  - Lượt 3 của 14b đỏ ở hai chỗ không do mã của hàng: chữ bị cắt có chủ đích theo `design/behaviors.md:55–57`, và ca huy
    hiệu dev mà bản sửa nằm trong #307.
  - «Ghi cuộc gọi» (14a) đã chạy được mà không có 14b. Thiếu dải giá trong toà thì Đầu chủ vẫn làm trọn việc hằng ngày trên
    Bảng hàng.

**Hỏi-2. Có đưa NT-G (nhà thấp tầng trong danh mục, PR #281) vào mốc Ra mắt 21/12 không?**

- Chủ kho trả lời 14/12: «có». NT-G vào mốc Ra mắt 21/12, vẫn với điều kiện tệp danh mục thật tới trước 17/12.

- Khuyên: có, với điều kiện chủ kho đưa tệp danh mục thật trước ngày 17/12. Nếu tệp không tới kịp, NT-G ở ngoài mốc và
  sàn đầu tiên ra mắt với các căn chờ khớp.
- Căn cứ:
  - Mục `vi_sao` của NT-G ghi tệp thật đầu tiên của sàn toàn là nhà thấp tầng. Không có NT-G thì mọi căn nạp vào đều là căn
    chờ khớp, và Bảng hàng không lọc được theo dãy.
  - #281 đang chờ hai việc: tệp danh mục thật của chủ kho cho eval E6, và đóng yêu cầu U-10.
  - Commit `f9a3e454` của dãy U còn ở máy, chưa đẩy. Lưới trước-khi-đẩy chặn nó vì bằng chứng cũ so với `main`, nên hàng
    phải chấm lại.
  - Vùng `src/modules/listings/**` của NT-G trùng vùng của 18a và 18b. Vào mốc này thì ba hàng phải chạy lần lượt (xem
    mục «Vùng tệp trùng nhau»).

**Hỏi-3. NT-C, NT-D và NT-J có vào mốc Ra mắt 21/12 không?** Ba hàng do PR #311 cắt lại, hiện chưa có mốc. NT-E (lát AI
đầu, nghĩa cột) đã gắn mốc 18/12.

- Chủ kho trả lời 14/12: «NT-C vào». NT-C vào mốc Ra mắt 21/12; NT-D và NT-J chưa có mốc.

Bốn hàng NT-E, NT-C, NT-D, NT-J đều là T3 và cùng vùng `src/modules/imports/**` và `src/app/(app)/nhap-tep/**`. Vì vậy cả
bốn phải đi lần lượt trên một dãy, sau #310. NT-J đứng sau cả NT-C lẫn NT-D. Thứ tự sớm nhất là: #310 → NT-E (gộp sớm nhất
17–18/12) → NT-C → NT-D → NT-J.

Theo nhịp T3 của tuần này, mỗi hàng mất một tới hai ngày từ Cổng Phạm vi tới khi gộp. Chưa kể giờ chờ chủ kho ký.

Bản đồ máy ước giờ máy của mốc 21/12 khi thêm từng hàng (cùng lệnh `/roadmap:status`, tính trên lộ trình đã gộp #311 và
PR này):

| Thêm vào mốc 21/12 | Giờ máy    | % hạn mức tuần | Máy ước xong |
| ------------------ | ---------- | -------------- | ------------ |
| không thêm         | ~10,3–57,1 | ~22,8 %        | 15/12        |
| NT-C               | ~12,6–70,5 | ~29,3 %        | 16/12        |
| NT-C, NT-D         | ~14,9–83,9 | ~35,8 %        | 16/12        |
| NT-C, NT-D, NT-J   | ~17,3–97,3 | ~42,3 %        | 17/12        |

Máy tính ngày xong với giả định mọi hàng chạy song song 24/24 và không chờ người. Ba hàng này lại phải chạy lần lượt, nên
ngày ước ấy quá sớm. Hạn mức tuần không phải nút thắt: hạn mức đặt lại ngày 17/12. Nút thắt là một dãy duy nhất được sửa
vùng nạp tệp, và khoá s4 duy nhất.

- **NT-C — khuyên: vào mốc 21/12, có điều kiện.** NT-C chỉ vào mốc nếu NT-E gộp trước hết ngày 17/12. Nếu không, NT-C ra
  khỏi mốc. Căn cứ:
  - NT-C không dùng AI và chỉ đứng trên 7e và 11, đều đã xong. Cổng Phạm vi của NT-C mở được ngay trong lúc NT-E đang dựng.
  - Hàng gộp nhóm giá trị, tách ô nhiều nghĩa, đọc ngày và số kiểu Việt. Đây là chất lượng nạp tệp mà sàn đầu tiên gặp ngay
    khi ra mắt.
  - Cần hai đến bốn ngày sau khi NT-E gộp: vừa kịp nếu NT-E gộp ngày 17/12.
- **NT-D — khuyên: không vào mốc 21/12.** Căn cứ:
  - NT-D chỉ dựng được sau NT-C, vì cùng vùng, nên sớm nhất bắt đầu quanh 19–20/12.
  - NT-D còn chạm `src/modules/listings/**` và `db/migrations/**`, trùng với 18a, 18b và NT-G của chính mốc này. Hàng sẽ
    giành lượt với hai hàng quản trị không dời được.
- **NT-J — khuyên: không vào mốc 21/12.** NT-J đứng trên cả NT-C lẫn NT-D, nên chỉ bắt đầu được sau NT-D.

1z vào mốc 21/12 không còn là câu hỏi: chủ kho chọn lối A của câu h-100 lúc 07:26Z ngày 13/12 («Mở hàng cho mốc Ra
mắt 21/12»), lối ấy mở 1z cho mốc này. G đã kiểm câu trả lời trong sổ.

## Bảng tổng

| Mốc               | Ngày  | Xong  | Đang dở                   | Chưa bắt đầu                                | Nguy cơ                                    |
| ----------------- | ----- | ----- | ------------------------- | ------------------------------------------- | ------------------------------------------ |
| Bỏ Sheet          | 14/12 | 82/84 | VP10-3 (#307), 14b (#306) | —                                           | Vừa: 14b đứng sau cả chuỗi của #307        |
| Gửi căn cho khách | 18/12 | 3/4   | —                         | NT-E (lát AI đầu, vào mốc bằng #311)        | Cao: hàng T3 có AI, còn 4,5 ngày           |
| Ra mắt            | 21/12 | 7/11  | 1z (#308)                 | 18a, 18b, 20                                | Vừa tới cao: 18a và 18b phải chạy lần lượt |
| Chưa hẹn mốc      | —     | —     | NT-G (#281)               | NT-C, NT-D, NT-J, NT-H, NT-I, 3i, ZL-1…ZL-8 | —                                          |

Các PR mở không thuộc hàng nào của lộ trình:

- #310 `fix(imports)`: việc theo sau của NT-B, hồ sơ `ghep-cot-noi-ro-ly-do-chan`, nháp. Vùng `src/modules/imports/**` trùng
  với lát AI.
- #298, #303, #304 (design-assembly): ngoài đợt. Xếp cho dãy L sau mốc 14/12 và sau khi đợt studio đóng.
- PR nâng kit 3.8.0: nhánh `claude/nang-kit-3-8-0-719877` (`4359e0ca`), đường nền đã xanh, chưa mở PR. Chỉ gộp sau khi
  đóng đợt.
- #141 (giữ quyền máy sửa tệp CI): chờ chủ kho tự commit dòng gỡ từ 29/11.
- #121 (release-please), #146 (sổ lỗi lọt 29/11).
- PR của dependabot: #112, #223 tới #230.
- #299 và #300: hoãn tới sau mốc 14/12, theo lời chủ kho.

## Mốc 14/12 — Bỏ Sheet: Đầu chủ làm trọn việc hằng ngày trên Bảng hàng

**Đã xong: 82/84 hàng.** Ba hàng xong gần nhất: 14a «Ghi cuộc gọi» (#292, gộp 12/12), 1x vòng đời thêm do hệ thống (#302,
gộp 12/12) và 11a (#296).

**Đang dở:**

- **VP10-3** `khung-luoi-va-ngan-chi-tiet-3`, dãy A, #307, phiên [day-a-vp10-3](#local_4b264d80-5dfa-4a5d-be93-fb829327522f).
  - Chủ kho đã ký Cổng Bằng chứng lúc 11:35Z, chữ ký `77e1b243`.
  - CI đỏ hai bài `ap-0312.spec.ts:534` và `thue-phi.spec.ts:550` vì kỳ vọng cũ va với Hỏi-9 và Hỏi-4(a). G đã duyệt sửa hai
    bài theo luật 31.
  - Chủ kho chọn «Lối 1 gọn, nút 36» lúc 12:53Z.
  - Còn lại: commit và `make check`, chấm lại S4 sau khi dãy L nhả khoá s4, chủ kho ký lại, ghim lại
    `ap-quyet-dinh-thiet-ke-0312` và `thue-phi` trên mini, rồi gộp.
- **14b** `can-cu-tra-gia`, dãy C, #306, phiên [day-c-14b](#local_b2b7554a-c500-46df-8c73-da04f0472039).
  - Hồ sơ ở trạng thái `implemented`. S4 lượt 3 bị từ chối vì hai chỗ đỏ không do mã của hàng.
  - Chờ #307 vào `main`, rồi gộp `main`, chạy e2e trọn và chấm S4 vòng 4.

**Chưa bắt đầu:** không còn hàng nào.

**Nguy cơ trễ: vừa.** VP10-3 gần như chắc kịp. 14b phụ thuộc vào ba điều: khoá s4 duy nhất trên Studio, hai lần chủ kho
ký, và vòng 4 phải đạt (Hỏi-1).

**Đề xuất cắt lại:**

- Không tách thêm hàng nào.
- Gỡ một vòng phụ thuộc giữa các hàng đã xong: 3h → 12 → VP10-2 → 3h. Bản này bỏ `12` khỏi `dung_tren` của 3h, vì 3h đã ký
  ngày 29/11, trước 12 (07/12). Cạnh ấy chưa bao giờ đúng với thứ tự thật.
- Hai việc theo sau đã được chủ kho cho «mở hợp đồng mới» khi ký VP10-3 (Ngoài-3; Ngoài-10/14/26). G định mở thành hàng sau
  khi #307 gộp. Bản này chưa thêm hai hàng ấy vì chưa có câu giao.

## Mốc 18/12 — Gửi căn cho khách

**Đã xong: 3/4 hàng** (6, 16, 16a). Hàng xong gần nhất là 16a «Chép cho khách» (#288, 12/12).

**Đang dở:** không có hàng nào.

**Chưa bắt đầu:** NT-E `nap-tep-ai-de-xuat`, lát AI đầu tiên của nạp tệp (nghĩa cột). Chưa có hồ sơ.

- Chủ kho chốt lúc 12:50Z ngày 13/12: «Chốt mốc 18/12, mở lát AI ngay hôm nay».
- PR #311 của phiên «cắt lượt AI vào nạp tệp»
  ([t-studio-c-t-l-t-ai-v-o](#local_25e6ec70-2ef5-48de-87be-4c779ea98bf7)) làm ba việc:
  - gắn NT-E vào mốc này, `dung_tren` chỉ còn NT-B;
  - thêm hàng NT-J `nap-tep-ai-gia-tri` (AI cho giá trị kèm bối cảnh), chưa gắn mốc;
  - thêm ghi chú cho NT-C và NT-D.
- Bản rà soát này không sửa NT-C, NT-D, NT-E, NT-J.

**Nguy cơ trễ: cao.** Căn cứ:

- Lát AI là hàng T3 đầu tiên đưa `src/ai` vào đường nhập. Ba chỗ đang ghi «không AI» phải đổi cùng lúc:
  `tests/db/nhap-excel.db.test.ts:1179`, AC-7 của `_acceptance/nhap-excel/contract.md`, và `wiki/decisions/0055-*`
  (ghi chú `nt-e-len-truoc-nt-c-nt-d.md`).
- Từ Cổng Phạm vi tới lúc gộp, hàng T3 gần nhất nhanh nhất là 14a, khoảng 14,5 giờ, và đó là nhờ chủ kho chọn bỏ vòng 3. Các
  hàng T3 khác mất từ một tới hơn hai ngày.
- Vùng `src/modules/imports/**` trùng với #310, NT-H và NT-I.

**Đề xuất:**

- Lát AI chạy trên một dãy riêng từ 14/12 (xem mục «Chia dãy và máy»).
- Gộp #310 trước khi NT-E vào S3, như ghi chú của NT-E và lời G đã nêu. Hai bên cùng sửa `column-mapping.tsx`,
  `import-wizard.tsx` và `mark.ts`.
- Giữ lát hẹp: một lời gọi qua lớp `llm`, có đường dự phòng tất định khi mô hình từ chối hoặc lỗi, và client giả trong mọi
  bài kiểm.

## Mốc 21/12 — Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo

**Đã xong: 7/11 hàng.** Gồm 19a, 22, 22a, 22b, 22c, 22d và V-2. V-2 vào bằng #263, gộp 10:26Z ngày 13/12.

**Đang dở:**

- **1z** `ci-db-chia-phan-tren-may`, dãy U, #308 (nháp), phiên [day-u-1z](#local_9c29a14e-dcd3-4a73-94aa-e4441df7ae29).
  - Chủ kho đã duyệt kế hoạch. Hàng đang ở S3.
  - Từ khoảng 11:34Z, mini đang đo hai cách chạy `ci-db` (khoảng hai giờ).
  - Hồ sơ ghi hạng T3 vì `db/**` thuộc nhóm T3, nên bản này sửa hạng của 1z trong lộ trình từ T2 thành T3 cho khớp.

**Chưa bắt đầu:**

- **18a** `khoa-nguoi-ban-giao`: G xếp cho dãy A, sau VP10-3 và 14b.
- **18b** `sua-go-xoa-du-lieu`: G định mở sau khi 18a gộp.
- **20** `so-do-dot-bo-sheet`: G xếp cho dãy C, sau VP10-3. Hàng còn bị #303 và #304 giữ vì vùng `tools/**`.

**Nguy cơ trễ: vừa tới cao.** Căn cứ:

- Bản đồ máy ước 9,9 tới 58,6 giờ máy cho mốc này, xong sớm nhất 15/12. Con số ấy chưa tính giờ chờ chủ kho ký.
- 18a và 18b đều là T3 và cùng vùng `src/modules/listings/**` và `src/modules/contacts/**`, nên hiện phải chạy lần lượt.
- Tính theo nhịp T3 của tuần này (một tới hai ngày mỗi hàng): 18a mở S1 ngày 14/12 thì gộp quanh 16–17/12, 18b gộp quanh
  19–20/12. Chỉ còn một ngày dự phòng.
- 18b không dời được: hàng xử lý yêu cầu xoá dữ liệu cá nhân (quyết định 0016, Nghị định 356 Điều 5), và dữ liệu cá nhân
  thật vào hệ thống đúng lúc ra mắt.

**Đề xuất cắt lại:**

- **Tách 18a ở Cổng Phạm vi của 18a.** Đây là việc cắt mã của máy, theo lời chủ kho «cắt mã là ở chỗ máy», nên đề xuất
  ngay ở cổng ấy, không hỏi trước.
  - 18a giữ khoá người nghỉ, bàn giao và gỡ thành viên khỏi sàn: đường người rời sàn của quyết định 0016.
  - Hàng mới 18c nhận phần Đầu chủ nhận căn chưa ai giữ và Trưởng nhóm đổi người giữ căn thường ngày.
  - Cả hai hàng nằm trong mốc 21/12. Nếu sau này cần dời 18c ra khỏi mốc, việc dời ấy đổi phạm vi mốc nên phải hỏi chủ kho
    lúc đó.
  - Căn cứ: 18a là T3, chín tiêu chí, chạm bảng quyền, lớp khó đảo nhất của hàng (mục `ghi_chu`). Câu giao gộp hai việc
    khác nhau, do Cổng Phạm vi của hàng 10 và hàng 1t (15/11) dồn về: lối thoát khi người nghỉ, và việc giao căn hằng ngày.
    Các hàng T3 gần đây đều tốn ba vòng chấm trở lên: 11a bảy lượt, VP10-3 bốn vòng, 14b ba lượt mà chưa xong.
  - Lời chủ kho, 2026-12-13 ở Cổng Phạm vi của 18a: «duyệt hay sửa: duyệt», nhận Hỏi-1 của thẻ. Cổng ấy cắt rộng hơn đề
    xuất trên: 18a chỉ giữ khoá, mở khoá, bàn giao và hoàn tác; gỡ thành viên khỏi sàn cũng sang 18c cùng hai việc giao
    căn. Hàng 18c (`go-thanh-vien-va-giao-can`) đã thêm vào `docs/plan/lo-trinh.json`, mốc 21/12, đứng sau 18a.
- **Cho 18a và 18b chạy song song.** Ở Cổng Phạm vi, thu hẹp vùng của hai hàng về các tệp thật sự chạm. 18a: bảng quyền,
  `src/modules/identity/**`, phần đổi người giữ căn trong `listings`. 18b: phần sửa và xoá trong `src/modules/contacts/**`,
  phần gỡ căn trong `listings`. Hai tệp chung, `ontology/actions.yaml` và `tests/db/bang-quyen.db.test.ts`, gộp theo thứ
  tự.
- **Thu hẹp vùng của 20** từ `tools/**` và `src/app/**` về một thư mục công cụ riêng cộng một route. 20 khi ấy không còn chờ
  #303 và #304. G đã ghi việc này để làm ở Gate 1.
- **Không dời hàng nào** của mốc này sang sau.

## Hàng chưa hẹn mốc

- **NT-G** (#281): Hỏi-2.
- **NT-C, NT-D, NT-J:** Hỏi-3.
- **NT-H và NT-I:** hai hàng T2 nhỏ (bốn và năm tiêu chí). Cả hai cùng tách từ bằng chứng của NT-A và cùng vùng
  `src/modules/imports/**`. Đề xuất gộp thành một vòng. Vì trùng vùng, vòng này dù sao cũng phải chạy trên dãy nạp tệp sau
  NT-E; xếp nó sau NT-C nếu NT-C vào mốc 21/12.
- **3i:** đứng sau NT-D; giữ nguyên, sau ra mắt.
- **ZL-1 tới ZL-8:** sau ra mắt; giữ nguyên.

## Phụ thuộc thừa đã gỡ trong `dung_tren`

Mỗi cạnh dưới đây đã được một cạnh khác của cùng hàng kéo theo, nên bỏ đi không đổi thứ tự nào:

| Hàng | Bỏ             | Vì đã có qua                 |
| ---- | -------------- | ---------------------------- |
| 14b  | 13             | 14a → 14 → 13                |
| 18a  | 9a, 9e, 10, 13 | 13a → 10 → 9e → 9a; 13a → 13 |
| 18b  | 9a, 9e, 13     | 13a                          |
| NT-G | 7d             | NT-F → 7d                    |
| ZL-1 | 9              | 22 → 10 → 9                  |
| ZL-3 | 9e             | 18a và ZL-2 → 13 → 10 → 9e   |
| ZL-8 | ZL-1, 16       | ZL-4 → ZL-1; 16a → 16        |

Phụ thuộc bắc cầu còn ở 1z (1s), NT-C và NT-D (7e, 11) và 3i (3h). Bản này không sửa: NT-C và NT-D thuộc phiên cắt lượt
AI; 1z và 3i để nguyên cho PR này chỉ chạm các hàng đã báo trước với phiên ấy.

## Vùng tệp trùng nhau giữa các hàng còn mở

Hai hàng trùng vùng thì phải chạy lần lượt.

| Cụm vùng                                              | Các hàng                                                    | Thứ tự đề xuất                                                     |
| ----------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------ |
| `src/modules/listings/**`                             | VP10-3 (`ui/**`), 14b, 18a, 18b, NT-D, NT-G, 3i, ZL-6, ZL-7 | VP10-3 → 14b → 18a ‖ 18b (sau khi thu hẹp vùng) → NT-G → NT-D → 3i |
| `src/modules/contacts/**`                             | 14b, 18a, 18b, ZL-4, ZL-8                                   | 14b → 18a ‖ 18b                                                    |
| `src/modules/imports/**`, `src/app/(app)/nhap-tep/**` | #310, NT-E, NT-C, NT-D, NT-J, NT-H, NT-I                    | #310 → NT-E → NT-C → NT-H gộp với NT-I → NT-D → NT-J               |
| `db/**`, `db/migrations/**`                           | 14b, NT-D, NT-G, ZL-1, ZL-2; 1z (`db/scripts/`)             | 14b trước; 1z không trùng tệp thật với 14b                         |
| `src/app/**`, `tools/**`                              | 20 với nhiều hàng; #303, #304                               | Thu hẹp vùng của 20                                                |
| `src/ai/**`, `evals/**`                               | NT-E, NT-J, ZL-6                                            | NT-E → NT-J; ZL-6 sau ra mắt                                       |
| `ontology/**`                                         | 14b, ZL-1, ZL-2, 3i; NT-F đã xong                           | 14b trước                                                          |

## Chia dãy và máy

Hai máy làm hai việc khác nhau:

- **Mac Studio** chạy các phiên dựng (S1, S3) và phần chấm S4 có tác tử. Khoá `s4` chỉ có một, nên mọi vòng S4 xếp hàng
  qua đó. Đây là nút thắt chung của cả đợt.
- **Mac mini M6** chạy phần máy nặng qua khe phụ: e2e trọn, ghim lại, đường nền, đo `ci-db`. Mini nhanh hơn Studio
  (0,89× thời gian). Mini không có `gh`, nên Studio lấy kết quả và đẩy.

Để không máy nào nằm không, mini luôn phải có sẵn việc kế. Hàng chờ của mini, theo thứ tự:

1. đo hai cách của 1z (đang chạy);
2. ghim lại `ap-quyet-dinh-thiet-ke-0312` và `thue-phi` cho #307;
3. e2e trọn của 14b sau khi gộp `main`;
4. phần máy của S4 cho 1z;
5. e2e của 18a;
6. e2e của 18b.

Sau khi 1z vào `main`, `ci-db` trọn trên mini còn khoảng 40–45 phút thay vì 71 (con số ước trong hàng 1z), nên mỗi lượt
chấm ngắn lại.

Chia dãy đề xuất từ 14/12, sau khi gộp xong #307 và 14b:

| Dãy | Việc                                                                                                                 | Máy dựng | Máy chạy nặng |
| --- | -------------------------------------------------------------------------------------------------------------------- | -------- | ------------- |
| A   | VP10-3 → 18a, rồi 18c nếu chủ kho cho tách                                                                           | Studio   | mini          |
| C   | 14b → 18b (song song với 18a khi vùng đã thu hẹp)                                                                    | Studio   | mini          |
| U   | 1z → 20; NT-G khi có tệp danh mục thật (Hỏi-2)                                                                       | Studio   | mini          |
| L   | NT-E (mốc 18/12) → NT-C nếu chủ kho nhận Hỏi-3 → NT-H gộp với NT-I; sau đóng đợt: nâng kit 3.8.0, #298 → #303 → #304 | Studio   | mini          |

Hàng 20 chuyển từ dãy C sang dãy U, vì dãy C đã nhận 18b và 1z là hàng nhỏ, xong sớm.

Dãy L nhận lát AI vì việc đang xếp cho dãy này (nâng kit, #298, #303, #304) đều phải chờ đóng đợt. Trong lúc chờ, dãy L
rảnh. Nếu phiên cắt lượt AI đã đề xuất dãy khác thì theo phiên ấy.

Khoá s4 xếp theo hàng có vòng S4 ngắn nhất trước: 1z, 20, rồi các hàng T3. Như vậy dãy chờ khoá ít nhất.

## Việc của G (không thuộc PR này)

- Sửa thân #198: #291 đã gộp, mốc 18/12 đã đủ ba hàng, và các dãy đang làm khác với dòng «Hàng đang làm» trong issue.
- Mở hai hàng hợp đồng mới của VP10-3 sau khi #307 gộp.
- Dọn dòng thừa có slug `1z` trong `hang-viec.json` ở lượt dọn hàng sau mốc 14/12 (nhật ký 07:50Z).
