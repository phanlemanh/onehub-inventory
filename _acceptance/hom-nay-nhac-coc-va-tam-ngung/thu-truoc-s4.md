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
