# Thử trước s4 vòng 1 (luật 42)

Đỉnh đã thử: `3d640f9d8`, tức DT-3 đã gộp DT-2 `00d8c3c1e` (vòng 2 PASS). Đỉnh đem chấm: merge `88d8b1625` (DT-3 gộp
DT-2 `500f6222a`, xem «Gộp DT-2 có E5b») cộng commit ghi tệp này. Lane DB tự suy từ đợt đang chạy (`c`, 5581, sổ
`d-20261220T194221Z-31`). Không đặt `DB_LANE` bằng tay. `DATABASE_URL=` rỗng.

diff-base 500f6222a = đỉnh DT-2 có E5b, thay 00d8c3c1e (G, 21/12 00:28Z): giữ `00d8c3c1e` thì spec E5b và hồ sơ DT-2
lọt vào diff của DT-3. Nếu DT-2 có thêm commit chữ ký trước vòng chấm DT-3, không đổi diff-base.

## Kết quả từng eval

| Eval | Đỉnh | Máy | Kết quả |
|---|---|---|---|
| E1 `luat`, E4 `man` | `3d640f9d8` | Studio, từng cái một | xanh (2/2, 1/1) |
| E2, E6 `db` | `3d640f9d8` | Studio | xanh (33/33) |
| E10 `gia` | `3d640f9d8` | Studio | xanh (7/7) |
| E3 `e2e-db` | `3d640f9d8` | Studio | xanh (4 đạt, 4 bỏ qua) |
| E5 `hang-14` | `3d640f9d8` | Studio | xanh (45 + 83 unit/db, 26 e2e-db, typecheck, hằng số 10 ngày) |
| E9 khuôn | `3d640f9d8` | Studio | xanh |
| E8 (ui-check) | — | — | không chạy thử; bên chấm chạy |
| `make check` | `3d640f9d8` | Studio | xanh (556s) |
| build | `3d640f9d8` | Studio | xanh (53s) |
| E7 `DATABASE_URL= make e2e` | `3d640f9d8` | M6-01 (khe phu-2, qua may-phu) | 2468 đạt, 2799 bỏ qua, 1 đỏ (xem dưới); G tính xanh |
| ci-db (`ci-db-chia-phan.sh`, mười phần) | `3d640f9d8` | Studio, 3 phần cùng lúc | 9 phần đạt, co-phien-1440-1 đỏ đúng E5b (xem dưới) |
| co-phien-1440-1 và dem | `88d8b1625` | Studio (tải 1′ lúc mở 4.02) | 216 đạt, 0 đỏ, E5b đạt; dem đạt (giao 384, nhận 384, rơi 0); bước đỏ vì lưới canh hồ sơ (xem dưới) |

Lần đầu `e2e-db` và `hang-14` đỏ ở bước dựng máy chủ thử («Could not find the Next.js package»): `node_modules` của
worktree là liên kết mềm, Turbopack không đi theo. Thay bằng bản sao APFS rồi chạy lại cả hai; đó là lỗi môi trường,
không phải mã.

## Ca đỏ của E7

- Ca: `tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts:826` [1440], «AC-9 · phone and keys: a 44 px target on the phone,
  the list by keyboard, names that read».
- Lỗi: `expect(page).toHaveURL(/status=Active/)` hết giờ, ca chạy 8.0s.
- Tải lúc đỏ: không ghi được số. Lượt `make e2e` chạy 20:06–20:36Z trên M6-01, trong lúc Studio tải khoảng 40 và M6-01
  vừa nhận lượt dời từ Studio. Không có số đo tải từng phút của M6-01 trong khoảng ấy.
- Ngoài vùng DT-3: DT-3 không đổi spec ấy và không đổi màn bảng hàng. So với DT-2 `00d8c3c1e`, mã sản phẩm khác đúng
  `src/modules/listings/ui/record-parts/call-result.tsx`. Ở DT-2 `7e62da3ed`, cùng ca xanh trong `make e2e` trên M6-01.
- Chạy lại: riêng ca ấy `--repeat-each=3 --workers=1 --project=1440` trên M6-01 qua may-phu, ngay sau lượt trọn, máy
  không còn việc nặng nào khác. 6/6 xanh: ca chính 3/3, mỗi lần 2.6s; ca đối chứng «AC-9 · red» 3/3 đỏ đúng như ca ấy đòi.
- Quyết: G (20/12) tính lượt thử e2e là xanh và ghi ca này vào sổ chập chờn trong LUAT.md.

## ci-db: dời từ Mini M6 về Studio

`ci-thu.sh` trên Mini M6 (từ 19:49Z) dừng tay lúc 21:25Z theo lệnh G: mini tải 24, chạy chung ba suite thử của 18d.
Lúc dừng: tests/db 1022/1022 xanh; e2e-db một worker, 1678/2810, một đỏ: E5b dưới đây (21.9s). Chạy lại trọn trên
Studio bằng `ci-db-chia-phan.sh` (mười phần như CI chia, lane c, ba phần cùng lúc), 21:25–22:22Z: chuan-bi, khong-phien,
co-phien 360-1/2, 414-1/2, 1024-1/2, 1440-2, cach-ly-bai-db đạt; co-phien-1440-1 đỏ một ca (215 đạt).

## Ca đỏ của ci-db: E5b, lỗi của DT-2, đã sửa ở DT-2

- Ca: `tests/e2e-db/hoi-dau-chu-bao-sai.spec.ts:242` [1440] «E5b · no bar on the viewer's own unit…»:
  `toHaveCount` `[data-slot="record-footer"]` đòi 0, nhận 1, 22.0s.
- Không chập chờn: đỉnh DT-2 `00d8c3c1e` ×2 đỏ 2/2, cùng lỗi. AC-1 của DT-2 cho nút gọi hiện ở mọi trạng thái của căn
  mình giữ, ô nút gọi cũng là `record-footer`. Ngoài vùng DT-3.
- Sửa ở DT-2 theo lệnh G (hướng 1): ca đếm thanh hỏi (nút và dòng khoá), cả trong chân có nút gọi; bốn cặp phá đỏ đúng,
  gỡ ra xanh; xanh trên main `ea4860b8b`; ci-db trọn của DT-2 xanh ở `e9152fb6f`. Chứng: DT-2
  `_acceptance/ghi-cuoc-goi-moi-trang-thai/evidence/E5b-main-sua.md`, sổ `d-20261220T223114Z-35`.

## Gộp DT-2 có E5b

Merge `88d8b1625` gộp DT-2 `500f6222a`, không xung đột. So với `3d640f9d8` chỉ khác bốn tệp: spec
`tests/e2e-db/hoi-dau-chu-bao-sai.spec.ts`, và `decisions.jsonl`, `evidence/E5b-main-sua.md`, `card.html` của DT-2.
Không eval nào của DT-3 có `paths` chạm bốn tệp ấy, `rang/chay.sh` không nhắc chúng; thước của DT-3 không đổi (lệnh G
00:15Z mục 1). Vì thế chỉ chạy lại phần ci-db chứa spec ấy ở khổ 1440 (co-phien-1440-1), rồi dem trên mười báo cáo;
`make check` chạy ở đúng đỉnh đem chấm ngay trước khi xin s4.

## Lưới canh hồ sơ ở lượt co-phien-1440-1 (`88d8b1625`)

Lượt 00:15:31–00:29:05Z có 216 ca đạt, 0 ca đỏ, nhưng bước `co-phien` thoát 1 ở globalTeardown
(`tests/e2e-db/canh-ho-so.ts:75`): «the signed-in suite wrote into _acceptance/ (1 files):
_acceptance/hom-nay-nhac-coc-va-tam-ngung/thu-truoc-s4.md». Tệp ấy do C sửa tay lúc 00:16:32Z, giữa lượt, trên cùng cây;
lưới bắt đúng. Không ca kiểm nào ghi vào hồ sơ. Từ đó tệp này được commit trước khi chạy gì thêm, và `co-phien-1440-1`
chạy lại ở đỉnh có commit này, song song với `make check`, không ai sửa cây trong lúc chạy.

# Thử trước s4 vòng 2 (luật 42, hẹp theo lệnh G 21/12 01:40Z)

Vòng 1 (`3fb5ebc58`) REJECT ở E7 và E8, sổ `d-20261221T013350Z-32`. G cho thử hẹp, vì chỉ một tệp spec đổi: E8 và spec
`nhac-coc-tam-ngung` ở bốn khổ, các phần ci-db chứa spec ấy, `make check` một lần ở đỉnh đem chấm, kèm cặp phá.
diff-base vẫn là `500f6222a`.

## Cái gì đổi từ đỉnh đã chấm

`git diff --stat 3fb5ebc58..6b5865dcf`: 26 tệp. Mã và thước chỉ có `tests/e2e-db/nhac-coc-tam-ngung.spec.ts` (+48 −4) và
một dòng `decisions.jsonl`. Phần còn lại là hồ sơ vòng 1 (`evidence-report.md`, `review-findings.md`, `run-log.jsonl`,
`luat-cham.json`, `so-do-vong.json`, `usage-report.md`, 18 ảnh trong `evidence/`). Không đổi `src/`, `evals.yaml` hay
`rang/`. Đỉnh đem chấm thêm đúng tệp này.

## E8: ca ảnh gieo căn giữ giá (`6b5865dcf`, Studio)

| Lượt | Tải 1′ lúc mở | Kết quả |
|---|---|---|
| `chay.sh anh`, bốn khổ | 11.79 | 4/4 xanh. Ảnh 1440: «Giá giữ 40 ngày» trong «Gọi chỉnh giá», dòng «Hàng tươi 4/5 căn · còn 1 căn nên gọi · Hàng chờ đã hỏi 0/6 căn», có Đang giao dịch và Tạm ngừng |
| phá (a): ca không gieo căn giữ giá | 15.67 | 4/4 đỏ ở `toContainText("Giá giữ 40 ngày")` (dòng 420) |
| phá (b): màn ghi «Chưa từng xác nhận giá» thay lý do giữ giá | 9.71 | 4/4 đỏ, cùng chỗ («…Chưa từng xác nhận giá…») |
| gỡ phá, `chay.sh e2e-db` | 8.21 | 4 đạt, 4 bỏ qua; cây sạch |

Ảnh vòng 1 thật ra có dòng kết quả («Hàng tươi 4/4 căn · Hàng chờ đã hỏi 0/6 căn»); tác tử ui-check đọc sót. Chỗ thiếu
thật là lý do giữ giá.

## ci-db: bốn phần nửa 1 chứa spec (`6b5865dcf`, Mini M6, worktree riêng, bundle theo «(A)»)

| Phần | Chỗ, cách chạy | Tải lúc mở | Kết quả |
|---|---|---|---|
| co-phien-360-1 | Mini M6, cùng lúc với 414-1 (lệnh G) | 1.35 | 88 đạt, 8 đỏ `read ECONNRESET`, 32 không chạy (xem K8) |
| co-phien-414-1 | Mini M6, cùng lúc với 360-1 | 1.35 | 74 đạt |
| co-phien-1024-1 | Mini M6, cùng lúc với 1440-1 | 2.67 | 99 đạt |
| co-phien-1440-1 | Mini M6, cùng lúc với 1024-1 | 2.67 | 215 đạt, 1 đỏ: Review Focus 5 (xem dưới) |
| co-phien-360-1 lại | Mini M6, một mình | 1.78 | 103 đạt |
| co-phien-1440-1 lại | Mini M6, một mình | 3.62 | 215 đạt, 1 đỏ: Review Focus 5 |
| dem, mười báo cáo | Studio | — | giao 384, nhận 384, rơi 0, đỏ nhầm 0 |

Sáu phần còn lại của mười báo cáo là lượt `3d640f9d8` trên Studio (mục ci-db ở trên). Các phần ấy không chứa spec đã đổi.

**K8.** Chạy hai phần cùng lúc là lệnh G, để rút ngắn lượt thử. Log Postgres của container `onehub-inventory-db-c` trên
mini ghi `terminating connection due to administrator command` lúc 01:44:58Z, đúng lúc 414-1 xong; 360-1 mất kết nối
ngay khi ấy. Chạy một mình thì 360-1 xanh. Đây là mục của kho, ghi là K8 trong `viec-kit-sau-moc-21-12.md`.

## Review Focus 5 (`tests/e2e-db/san-sang-ban.spec.ts:166` [1440]): nguồn ở DT-2 + 18d, ngoài vùng DT-3

Chạy riêng ca, `--workers=1`, trên Mini M6:

| Cây | Tải lúc mở | Kết quả |
|---|---|---|
| main `847db93ac` ×3 | 2.14 | 3/3 xanh (cả lượt 22.6s) |
| DT-3 `6b5865dcf` ×3 | 3.61 | 1 xanh, 2 đỏ (90s) |
| DT-3 `6b5865dcf` ×1, pw:api | 1.19 | xanh |
| DT-3 `6b5865dcf` ×5, pw:api | 2.44 | 4 xanh, 1 đỏ (cả lượt 1.9m) |
| main `847db93ac` ×5, pw:api | 2.20 | 5/5 xanh (cả lượt 24.4s) |
| DT-2 `500f6222a` ×5, pw:api | 1.51 | 2 xanh, 3 đỏ: 9.5s ✓, 1.5m ✘, 1.5m ✘, 2.4s ✓, 1.5m ✘ |

U (21/12): trên cây 18d chưa có DT-2 (`9e237ca`), ca xanh [360] 2.1s, [1440] 2.7s.

Bước treo, theo nhật ký pw:api: sau lời từ chối, ca bấm `getByRole('menuitem', { name: 'Xoá ảnh' })`. Thông báo lỗi
(`li.cn-toast[data-type=error]`, góc dưới phải) che mục menu ấy, nên Playwright bấm lại tới khi hết 90s. Đỏ ở DT-2
`500f6222a` theo đúng kiểu ấy; DT-3 chỉ đổi `call-result.tsx`, Hôm nay và spec nhac-coc, không đổi luồng này. Theo luật
35 và lệnh G, ca không tính cho DT-3. Mục này lên thẻ DT-2 (luật 47) và về U. Nhật ký: thư mục `rf5-x3` trong scratchpad
của phiên C.

## E7 ×3 (lệnh mục 3, Mini M6, không qua khoá)

`tests/e2e/sua-tren-o.spec.ts:278` [1440] «phim-giu-nguyen», `--repeat-each=3 --workers=1`:

| Cây | Tải lúc mở | Kết quả |
|---|---|---|
| DT-3 `697fe246c` | 1.96 | 2 xanh, 1 đỏ |
| main `847db93ac` | 2.47 | 1 xanh, 2 đỏ |

Cả ba lần đỏ cùng lỗi với vòng 1 (`record-panel` toBeVisible, không tìm thấy phần tử). Đây là ca chập chờn của main.
Theo luật 35 không tính; kit đã ghi baseline đỏ ở `500f6222a`.
