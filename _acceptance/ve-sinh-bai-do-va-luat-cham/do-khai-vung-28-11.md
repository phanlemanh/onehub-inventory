# H · khai-vung-cho-phep-do — giai đoạn 1 (đo, chỉ đọc) — 28/11

Đo trên main b9fcdd11, bằng đúng hàm của kit bản 3.1.1 mà CI dùng (`~/.claude/plugins/cache/delivery-loop/acceptance-gate/3.1.1/lib`:
`staleByPaths`, `evalPathsOf`, `evalListsOf`, `phanLoaiMucPaths`, `dungCayPaths`, `parseEvals`). Bản kit ở `~/dev/delivery-loop`
có `staleByPaths` y hệt. Mọi thử nằm trong worktree tạm ngoài kho, không đẩy.

## 1. Số đúng (thay số đếm thô 47/36/49)

- 88 hồ sơ có `evals.yaml` (83 đã ký, 5 chưa ký — cả 5 bộ lọc đã áp), 1141 phép.
- Bộ lọc `stale_scope: paths` ÁP cho 31 hồ sơ, KHÔNG áp cho 57 (đều đã ký).
- 57 hồ sơ không áp vì hai loại lỗi, không phải một:
  - **61 phép thiếu `paths`** (40 hồ sơ): 42 phán đoán (judgment), 19 lệnh (9 `make check`, 3 build, 2 e2e, 1 `design.floor`, 4 tệp `rang/`).
    Không có ui-check nào thiếu.
  - **72 phép có mục `paths` bị từ chối** (33 hồ sơ, «paths-khong-tro-toi-tep»): tệp đã dời chỗ, không phải gõ sai:
    - `design/screens.yaml` (24), `design/component-registry.json` (16), `design/so-khoi.yaml` (10), `design/vai-man-nut.md` (4):
      sổ thiết kế ra khỏi git từ ec2c4597 (17/11, nâng design-assembly 0.7.0) — nay là `design/screens/**`, `design/intake/**`,
      bản vẽ lại không vào git;
    - `src/app/(app)/tuy-chinh-san/**` (6), `proto/bo-nut-theo-quyen/**` (2): đổi địa chỉ sang tiếng Anh ở 84a7facb (23/11)
      → `company-layer/**`, `proto/permitted-actions/**`;
    - `src/app/(app)/contacts/**/*.tsx` (17): chưa từng có trong kho (khuôn E*-khuon chép sẵn);
    - `wiki/log.md`, `wiki/index.md` (3): tệp vẽ lại, không vào git → `wiki/log/**`, `wiki/index.head.md`;
    - `src/components/templates/nav-menu.test.ts`, `src/components/shell/**`: không có.
  - Chia hồ sơ: 24 chỉ thiếu, 17 chỉ bị từ chối, 16 cả hai.

## 2. Đề xuất vùng (bộ vá thử, không ghi vào kho)

- Phán đoán: `paths` = các tệp trong `inputs` của chính phép (đã đổi tệp dời chỗ). 42/42 có `inputs` đọc được, không phải đoán.
- Tệp `rang/`: `paths` = chính tệp `rang/` mà `cmd` gọi (4 phép; hai phép E4/E7 của `dua-deploy-yml-len-main` đo lịch sử ở SHA cố định).
- Mục bị từ chối: thay bằng chỗ mới (bảng trên); `contacts/**` và hai mục không có thì bỏ — bỏ mục không trỏ tới tệp nào
  không đổi tập tệp làm hồ sơ cũ.
- Phép chạy cả bộ (`make check`, build, e2e, `design.floor`) — 15 phép ở 9 hồ sơ: không có «vật» riêng. Hai lối:
  (a) vùng = hợp vùng các phép khác của chính hồ sơ (nghĩa mới: phép này chỉ bảo chứng phần hàng ấy đổi) → cả 57 hồ sơ áp;
  (b) để nguyên → 7 hồ sơ vẫn không áp (+2 hồ sơ chỉ thiếu phép bộ chung). Đây là câu cần chủ kho.

## 3. Thử thật (bản chép main, commit cục bộ, không đẩy)

- Thêm `paths` vào E9 của `so-do-moi-vong` (đã ký 11/11) → `pre-merge-check --base origin/main`: hồ sơ VÀO diff (evals.yaml
  là tệp vật), bộ lọc áp (bỏ qua 755 tệp) nhưng vẫn **VIOLATION stale** vì 3 tệp trong vùng đã đổi từ ngày ký
  (`tools/round_metrics/*`, `design/decisions.yaml`). `recheck-evidence` exit 0 (không ghim băm evals.yaml).
- Vá cả 57 hồ sơ một lần → **46 VIOLATION stale** (lối a lẫn b đều 46). 11 hồ sơ «miễn phí» (vùng chưa đổi từ ngày ký):
  bang-hang-dung-tay-nhu-sheet, bang-hang-the-dien-thoai, bien-do-sau-xoay-mat-khau, da-gui-tren-luoi, danh-muc-reui-doc-chac,
  dua-deploy-yml-len-main, ho-so-can, hoi-dau-chu-bao-sai, lop-rieng-cua-san, migration-vai-chu-khong-sieu-cap, sua-thong-tin-can.
- Kết luận: **có buộc ghim lại** — sửa `evals.yaml` của hồ sơ đã ký là kéo nó vào xét lại; cũ hay không tuỳ vùng đã trôi từ
  ngày ký. Dòng sửa-sau-ký thuộc `decisions.jsonl` của chính hồ sơ (tệp chữ, không làm cũ thêm). Luật kit không đòi; luật đợt
  G-2811-62 chỉ đòi khi đổi nghĩa ca — lối (a) cho phép bộ chung là đổi nghĩa.
- 46 hồ sơ ≈ 3,5 giờ máy (thước làn 20 hồ sơ ≈ 90 phút). 15/46 nằm sẵn trong làn ghim của #130/#136/#137 (danh sách gộp
  23 hồ sơ) → sau khi ba PR gộp còn 31 hồ sơ cũ (đa số hàng cũ ít bị chạm: nâng design-assembly, triển khai, khung).

## 4. Ước lợi trên ba PR (chỉ đọc, worktree tạm)

| PR | đầu nhánh | hồ sơ cổng nêu cũ hôm nay | bộ lọc không áp | sau khi khai (ghim cũ) | sau khi khai và ghim mới (mô hình) |
|---|---|---|---|---|---|
| #130 | d69afe09 | 22 | 20 | 22 (bộ lọc áp 22/22) | 22 |
| #136 | c4456282 | 12 | 11 | 12 | 12 |
| #137 | 144a0484 | 23 | 21 | 23 | 23 |

- **Mức giảm nhờ việc này trên ba PR: 0.** Bộ lọc áp được hết nhưng mọi hồ sơ trong danh sách có tệp trong vùng do chính PR đổi
  (#130 đổi 241 tệp: migration, `src/components/candidate/**`, …). 15/22 hồ sơ của #130 có vùng rộng (`src/**`, `tests/**`,
  hoặc `**`): 10 hồ sơ phủ 100% tệp sản phẩm.
- Độ rộng sau khi vá cả 88 hồ sơ: 45 phủ ≥ 50% tệp sản phẩm (34 có `**`), 11 phủ 20–50%, 17 phủ 5–20%, 15 phủ < 5%.
- Lợi có thật ở PR nhỏ, khi hồ sơ có ghim mới: mô hình «mọi hồ sơ vào diff, ghim mới» với diff của #135 (33 tệp): 83 → 54 hồ sơ
  cũ; diff của #131 VP10 (203 tệp): 85 → 75.
- Đòn bẩy lớn hơn không thuộc hàng này: thu hẹp vùng rộng (`**`, `src/**`) của 45 hồ sơ — đổi nghĩa từng phép, phải phán đoán
  và ghim lại; và cỡ PR / dựng chồng.

## Ghi cho kit (không sửa)

- K1. Tệp dời chỗ làm mục `paths` thành «không trỏ tới tệp» âm thầm: 33 hồ sơ mất bộ lọc từ 17/11 và 23/11 mà không gì đỏ.
- K2. Phép bộ chung (`make check`, build, e2e) không có vật riêng; kit đòi `paths` cho nó như phép thường.
- K3. (đã có của G) tệp bài/`rang/` mà `cmd` gọi không tự vào vùng của phép.

Tệp đo: `rang/ke.mjs` (kê), `rang/va.mjs` (bộ vá thử), `rang/tach.mjs` (tách cũ do PR / do trôi), `rang/rong.mjs` (độ rộng vùng). Chạy trên bản chép tạm ngoài kho; số trên ghi lúc 14:00–14:40 giờ máy 28/11.
