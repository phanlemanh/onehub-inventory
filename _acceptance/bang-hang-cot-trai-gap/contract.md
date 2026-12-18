---
schema_version: 1
feature: Đầu chủ mở, gập từng dự án và phân khu ở cột trái của Bảng hàng để tới đúng toà hay dãy mà không phải cuộn qua mọi toà của sàn
slug: bang-hang-cot-trai-gap
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-18
design_doc: _acceptance/bang-hang-cot-trai-gap/design.md
---

# Acceptance Contract: bang-hang-cot-trai-gap

## Context

Hàng lộ trình BH-1, đợt `bo-cuc-bang-hang`, mốc «Ra mắt» 21/12. Chủ kho 16/12: cột trái của Bảng hàng «sẽ rất dài» khi sàn
có nhiều phân khu và toà; chọn giữ ba tầng và cho gập, «dùng lại … @reui/c-sidebar-2 nhưng cho gập, không cần ô search»;
vạch ở mép cột «Cho kéo luôn». Tệp thật đầu tiên của sàn có khoảng 1.500 căn thấp tầng, nhiều dãy. Người dùng: Đầu chủ,
Đầu khách, Trưởng nhóm trên máy tính và điện thoại.

Source input: hàng BH-1 của `docs/plan/lo-trinh.json` · `opportunity.md` · `design.md` của hồ sơ ·
`docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/loi-chu-kho.md`.

## Criteria

- **AC-1** — Given Bảng hàng của một sàn có nhiều dự án, phân khu và toà, When mở trang, Then cột trái theo bản thử chủ kho
  đã chốt: nhóm «Bảng hàng» với «Tất cả hàng» trên cùng, rồi nhãn «Dự án» với mỗi dự án một dòng có biểu tượng; bấm tên dự án mở cả dự án; bên
  trong dự án là phân khu và toà đứng thẳng dưới dự án, bên trong phân khu là toà hay dãy của nó; không có ô tìm trong cột,
  không mục nào mang số.
- **AC-2** — Given cột trái của Bảng hàng, When bấm mũi tên cạnh một dự án hay một phân khu, Then phần bên trong ẩn hay hiện,
  mũi tên đổi hướng và không có nền ở cả hai trạng thái (chỉ có nền khi rê chuột); nơi đang mở, lưới và đường dẫn không đổi, trang không tải lại; mở một dự án (hay phân khu) khác thì cái
  đang mở tự gập; bấm tên một nơi thì mở nơi ấy và nhánh của nó. Toà, dãy và dự án không có gì bên trong thì không có mũi tên.
- **AC-3** — Given cột trái, When dùng bàn phím, Then Tab tới được mũi tên của mỗi dự án và phân khu, Enter hay Space gập và
  mở, `aria-expanded` đúng với trạng thái, tên đọc được là «Gập <tên>» hay «Mở <tên>», tiêu điểm ở lại mũi tên sau khi bấm.
- **AC-4** — Given một đường dẫn Bảng hàng (không nơi, một dự án, một phân khu, một toà trong phân khu, nhiều nơi), When mở
  nó trong thẻ mới, Then ngay lần vẽ đầu dự án và phân khu chứa nơi đang mở đã mở, nơi ấy sáng và cột cuộn tới nó, mọi dự án
  khác gập; đường dẫn nhiều nơi thì một mục sáng như trước (mục sau cùng trong cột) và cột mở nhánh của mục ấy, các nơi khác
  vẫn lọc lưới. Cách gập này theo Hỏi-1. Mở trang không nơi trên sàn ba dự án × tám phân khu × mười lăm dãy thì cột chỉ bày «Tất cả hàng» và tên ba dự
  án, không cuộn ở 1440 × 900.
- **AC-5** — Given cột đang mở trên Bảng hàng, When nơi đang mở đổi trong trang (bấm ở cột, lọc ô Dự án và Toà ra đúng một
  nơi, mở một góc nhìn mang nơi), Then cột theo nơi mới: dự án và phân khu của nó mở, cái người đã tự mở hay gập trước đó
  bỏ; khi nơi chưa đổi thì cái người tự mở hay gập giữ nguyên; lọc chưa ra đúng một nơi thì cột không đổi gì; bấm lại tên
  dự án đang mở sau khi gập nó bằng mũi tên thì nó mở lại; tải lại trang hay rời Bảng hàng rồi quay lại thì cột theo nơi
  đang mở.
- **AC-6** — Given cột trái mở ở 1024 và 1440, When kéo vạch «|» ở giữa mép cột, Then bề rộng cột đổi theo, kẹp trong 192–320
  px, nhớ sau tải lại, cột không gập; bấm vạch mà không kéo thì gập cột như trước; mép cột vẫn bấm, kéo và đổi bằng phím
  mũi tên như trước.
- **AC-7** — Given Bảng hàng ở 360 và 414, When mở ngăn cột trái, Then có cùng dòng, cùng mũi tên và cùng luật như máy tính;
  bấm mũi tên không đóng ngăn; bấm một nơi thì ngăn đóng và lưới lọc theo nơi ấy như trước.
- **AC-8** — Given đường dẫn và góc nhìn đã có trước hàng này (`place=` một và nhiều nơi, góc nhìn đã lưu mang nơi, đường dẫn
  giữ qua đăng nhập), When mở chúng, Then mở đúng nơi và lọc đúng như trước; các bài cũ của 2d, 2c, IA-3 và
  `dang-nhap-giu-du-bo-loc` xanh. Bài cũ chỉ được đổi đường bấm, bước mở nhánh, và — ở chỗ bài so dáng «mỗi dự án một nhóm
  có mục Tất cả» — đổi sang dáng của bản thử với cùng sức so; không bỏ ca nào, không nới phép so nào khác; mỗi bài đổi ghi ở
  Notes.
- **AC-9** — Given các màn khác có cột trái (Liên hệ, Cài đặt), Bảng hàng và Bảng hàng của sàn chưa có căn, When mở ở bốn khổ, sáng và tối, Then cột trái
  của màn khác không có mũi tên nào và giữ như trước; Bảng hàng của sàn chưa có căn vẽ cùng kiểu với sàn có căn (nhóm «Bảng
  hàng», nhãn «Dự án», câu trống); trên Bảng hàng axe không có lỗi nặng mới; tệp của khung theo đúng
  khuôn `app-frame`.

## Coverage

Quét không gian (Zwicky) trên bốn trục; Core là các AC, ô Later/Never ở Out of scope. Chân ngành: cột thứ hai của mẫu
Verve CRM của ReUI và cây gập của bộ sidebar shadcn `[NGÀNH: Verve, shadcn sidebar — chưa đối chiếu sâu]`.

- Tầng của nơi: dự án (AC-1, AC-2) · phân khu (AC-2, AC-4) · toà trong phân khu (AC-4) · toà thẳng dưới dự án (AC-1, AC-4) ·
  nhiều nơi cùng lúc (AC-4, AC-8).
- Cách đổi nơi hay nhánh: chuột (AC-2) · bàn phím (AC-3) · đường dẫn (AC-4, AC-8) · lọc cột (AC-5) · góc nhìn (AC-5, AC-8) ·
  sang màn khác rồi về (AC-5) · tải lại (AC-5) · mở nhánh khác khi đã có nhánh mở (AC-2).
- Mép cột: vạch «|» kéo và bấm (AC-6) · mép cũ (AC-6).
- Khổ và giao diện: 360, 414 (AC-7) · 1024, 1440 (AC-4, AC-6) · sáng, tối (AC-9).
- Màn khác dùng cột trái: Liên hệ, Cài đặt — không đổi (AC-9).

## Đường đo

Ngưỡng sống của `opportunity.md` nối sang tiêu chí và bài đo — mỗi điều một bài đỏ khi phá:

- Ba tầng dự án, phân khu, toà hay dãy; không ô tìm, không số — số từ E1 · AC-1 bảo đảm
- Gập và mở được bằng chuột và bàn phím — số từ E2, E3 · AC-2, AC-3 bảo đảm
- Mở từ đường dẫn thì nhánh của nơi đang chọn mở sẵn; cột không cuộn qua mọi toà — số từ E4 · AC-4 bảo đảm
- Vạch ở mép cột bấm thì gập, kéo thì đổi bề rộng trong khoảng đã có — số từ E6 · AC-6 bảo đảm
- Ngăn cột trái trên điện thoại làm như máy tính — số từ E7 · AC-7 bảo đảm
- Đường dẫn và góc nhìn cũ vẫn mở đúng nơi — số từ E8 · AC-8 bảo đảm

Bỏ có tên: phần UAT của ngưỡng không đo ở vòng này — UAT một lần khi hết lộ trình MVP (lời chủ kho); Cổng Giá trị đọc
bảng này khi ấy.

## Vai × Màn

Hàng này không quyết vai nào vào màn nào; khối ghi ai gặp phần đổi trên màn mà hợp đồng chạm.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — mũi tên gập, vạch kéo (AC-1…8) | được — như Đầu chủ | được — như Đầu chủ | được — như Đầu chủ khi vai mở Bảng hàng |

## Out of scope

- **OOS-1** — Kiểu cột trái chung (tên nhóm in hoa 12 px, chấm màu, thẳng một lề, cột của Liên hệ và Cài đặt): hàng BH-3
  (CT4, CT5). Hàng này chỉ mang biểu tượng của dòng dự án và «Tất cả hàng» như bản thử.
- **OOS-2** — Ô tìm trong cột trái: chủ kho bỏ («không cần ô search vì trùng với header»).
- **OOS-3** — Nhớ trạng thái gập qua lần tải lại, khi rời Bảng hàng hay sang máy khác: bản thử không nhớ; lưu trên máy giữ
  tên dự án, phân khu của sàn trên thiết bị (kho cấm tới khi có chế độ ngoại tuyến); lưu trên máy chủ cần migration.
- **OOS-4** — CT3, nơi thành phạm vi riêng thay ô lọc và chip «Đang lọc»: theo Hỏi-2 ở Cổng Phạm vi; khuyên tách hàng riêng.
- **OOS-5** — Gập ở cột trái của Liên hệ và Cài đặt: chỉ nhóm khai `foldable` mới gập.
- **OOS-6** — Ô tìm ở thanh trên tìm cả phân khu và tự mở nơi (có trong cùng commit của bản thử): ngoài vùng BH-1, giám sát
  xếp vào hàng khác.

## Notes

- Hàng không có migration, không đọc hay ghi dữ liệu mới; ba luật sản phẩm không bị chạm (gập chỉ ở giao diện).
- Phát hành: BH-1 chỉ ra bản phát hành cùng BH-3 (một kiểu cột trái cho cả ứng dụng, lời chủ kho 16/12 21:52); gộp vào
  nhánh chính trước BH-3 thì được. Giám sát giữ thứ tự này.
- Hình mẫu đã chốt: bản thử ở nhánh `claude/ban-thu-bo-cuc-bang-hang`, commit `211e91f0` và `a1d0c1de` (chủ kho 16/12
  21:52 «Chốt như bản thử»; giám sát G-1812-30). Ảnh màn thật của bản dựng theo nó: `figures/ban-thu-cot-trai.jpg`.
- Bài cũ đổi (giám sát cấp vùng G-1812-25): mỗi bài đổi ghi ở đây trước Cổng Bằng chứng.
  - `tests/dia-ly.test.tsx`: ca E1 so «mỗi dự án một nhóm có mục Tất cả» đổi sang dáng bản thử (nhãn «Dự án», ba dòng dự án
    đúng thứ tự, không số, phân khu chứa đúng bốn dãy khi mở); ca «nhóm phẳng» so một danh sách phẳng, không danh sách
    con; các ca khác chỉ thêm bước mở dự án và phân khu cần bấm. Chiều đỏ đã chạy 18/12: đảo thứ tự, bớt một, thêm một dự
    án — cả ba đỏ ở phép so dòng dự án (giám sát G-1812-33).
  - `src/modules/listings/ui/geo-tree.test.ts` (trong vùng `geo-tree*`): ca «nhóm rỗng» thêm hai khoá của dáng mới
    (`heading`, `foldable`) vào phép so bằng; ca «mục của cột» đổi «Tất cả» đầu nhóm thành dòng dự án mang tên dự án và
    thêm hai phép so (đường dẫn của dòng dự án mở cả dự án; mọi nhóm gập được), cùng một phép so khẳng định «Tất cả»
    không còn ở mục nào của cột (G-1812-49). Số ca 20 → 20, số `expect` 33 → 36 (nhánh chính → nay; `rang/bai-cu.sh`
    in theo thứ tự «nay/nhánh chính»): không phép so nào bị bớt. Chiều đỏ 18/12 (`rang/do/geo-tree-*.txt`): dòng dự án
    trở lại «Tất cả», thêm «Tất cả» cuối nhóm, nhóm không gập được, nhóm rỗng kiểu cũ — cả bốn đỏ.
- Chiều đỏ bài đơn vị mới (`rang/do/`, 18/12, mỗi lần phá một chỗ mã rồi trả lại): dự án vẽ thành nhóm → «project … is a
  group, expected a line»; mở mọi nhánh → «default shows 24 entries, at most 0»; giữ chỗ người mở qua đổi nơi → «branch
  of D36-09 stayed folded»; nhánh không theo nơi đang mở → đỏ trước phép so ghim (không có mục để bấm), không phải câu
  ghim — ghi đúng như vậy.
- Bài trình duyệt cũ đổi dáng phép so (sửa sau Cổng Phạm vi, giám sát G-1812-49; số theo «nhánh chính → nay»):
  - `tests/e2e/app-shell.spec.ts` (ca 28 → 28, `expect` 82 → 84): cột mặc định so «Tất cả hàng» + ba dòng dự án gập; ca
    «second column holds the places» mở lần lượt từng dự án và phân khu, so trọn danh sách theo thứ tự (dự án mở chứa phân
    khu và toà, các dự án khác gập); ngăn điện thoại mở từng nhánh và thấy đủ nơi; ca tên nơi ở đầu màn thêm bước mở nhánh.
    Bộ đọc thanh biểu tượng chỉ đọc danh sách của thanh: thanh bên nay còn chứa bản cột của ngăn điện thoại, mà dòng dự án
    cũng là dòng thanh bên.
  - `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts` (ca 23 → 23, `expect` 75 → 75): mặc định như trên; mỗi khổ và giao diện,
    mỗi nhánh mở lần lượt phải ra đúng danh sách (cùng phép «chỉ có nơi, không số, không góc nhìn»); phép «mọi mục cùng một
    kiểu» nay xét từng tầng (dòng dự án một kiểu, nơi bên trong một kiểu); phép «cột vừa khung 1440» đo khi nhánh dài nhất
    đang mở; chọn toà thêm bước mở nhánh; trong ngăn điện thoại chỉ đọc mục của cột, không đọc mục của thanh biểu tượng.
  - `tests/e2e-db/dia-ly.spec.ts` (ca 14 → 14, `expect` 70 → 70): «nhóm theo tên dự án» thành dòng dự án; «Tất cả» của một dự
    án là chính dòng dự án; mọi lần bấm nơi đi qua bước mở dự án và phân khu; E8 «mọi nơi vẫn hiện» mở nhánh trước khi đếm;
    ca «bấm trước khi trang chạy» bắt đầu ở địa chỉ đang mở S1.02 (máy chủ vẽ sẵn nhánh có S1.03, vì chưa có mã chạy thì
    mũi tên không mở được); ngăn điện thoại so trọn hai nhãn «Bảng hàng», «Dự án» và đủ ba dòng dự án, mỗi dòng một lần
    (bài cũ chỉ xét nhãn đầu và vị trí dự án đầu; thứ tự dự án không so vì danh mục đọc từ cơ sở dữ liệu chưa giữ thứ tự —
    lượt chạy 18/12 ở 360 ra P1, P3, P2; đã báo giám sát, ngoài vùng hàng này); bàn phím đi
    qua mũi tên của dự án và phân khu tới S1.01. E11 «tên dự án hiện trọn»: theo lời chủ kho 18/12 «Giữ dáng bản thử, tên
    trọn khi rê chuột» (sổ quyết định dòng 34) dòng dự án cắt tên dài như bản thử và mang tên trọn để rê chuột đọc; phép so
    đổi thành «dòng dự án đọc được tên trọn», chiều đỏ là dòng mất tên trọn.
  - Chiều đỏ mỗi tệp chạy một lần ở 1440 (`rang/do/`): app-shell — các toà trong một phân khu đảo thứ tự → đỏ ở phép so
    trọn danh sách; cot-thu-hai — ba dự án đảo thứ tự → đỏ «column lists …, expected …»; dia-ly — bỏ nơi đầu tiên của mỗi
    dự án → đỏ do không tìm thấy The Sapphire 1 để bấm (hết giờ chờ, không phải thông điệp ghim).
- Lượt chạy trình duyệt 18/12 tìm ra AC-5 (b) chưa đạt: mở một góc nhìn đã lưu thì địa chỉ chỉ mang mã góc nhìn (OOS-7 của
  `chuan-hoa-he-design-3`), cột không biết nơi nên nhánh vẫn gập. Sửa: màn Bảng hàng báo cho cột nơi góc nhìn đang hiện, cột
  mở nhánh ấy nhưng không làm sáng (mục sáng vẫn theo địa chỉ). Ca đơn vị mới «a saved view's place … opens its branch
  unlit»; chiều đỏ (cột chỉ theo địa chỉ) ở `rang/do/E5-goc-nhin-khong-mo-nhanh.txt`.
- Hai sửa nhỏ khác cùng lượt: nút gập cột ở thanh biểu tượng giữ con trỏ ngay từ lúc nhấn (kéo nhanh không còn rơi khỏi
  vùng 28 px); mã toà của công ty lớn trong bài trình duyệt dùng dấu chấm, vì tệp danh mục không nhận gạch nối.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-18:
  - Ngoài-2: tài liệu hành vi và wiki vẫn tả cột trái kiểu cũ (mỗi dự án một nhóm có «Tất cả»), chưa tả kiểu gập mới.
  - Ngoài-5: bài kiểm «các cột khác không đổi» chỉ đếm mũi tên trên Liên hệ, không so mục và nhóm, và không mở Cài đặt.
  - Ngoài-6: bài kiểm ngăn điện thoại không so trạng thái mở với cột máy tính ở một đường dẫn có nơi.
  - Ngoài-7: bài kiểm cột theo nơi đang mở khi đi sang màn khác rồi quay lại chỉ xét dự án kia gập, không xét nhánh của nơi mở.
  - Ngoài-8: bài kiểm «toà không có mũi tên» dựa vào tên đọc được của mũi tên, không dựa vào chính phần tử mũi tên.
  - Ngoài-9: bài kiểm trên trình duyệt không so thứ tự các dự án ở cột trái.
  - Ngoài-10: phép kiểm bài cũ không bị nới chỉ đếm số ca và số phép so, không so từng phép so.
  - Ngoài-11: phép kiểm «không hiện số» trong bài App Shell chỉ chạy khi nhánh cuối cùng đang mở.
