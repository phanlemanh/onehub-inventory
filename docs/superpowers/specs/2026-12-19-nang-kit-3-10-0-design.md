# Thiết kế: nâng kit nghiệm thu từ v3.9.0 lên v3.10.0

Hồ sơ: `_acceptance/nang-kit-3-10-0/`. Mẫu gần nhất: `_acceptance/nang-kit-3-9-0/` (PR #331 — cùng khuôn: hợp đồng, phép đo ở
`rang/`, bản vá `ci-kit-tag.patch`). Nguồn chỉ dẫn: `CHANGELOG.md` của `phanlemanh/delivery-loop` ở thẻ `v3.10.0` (thẻ có chú
thích `fbdee7d5`, bóc tới `526cad2b`), mục `## 3.10.0`, khối «Kho tiêu thụ làm gì khi nhận».

## Vì sao

Mốc H của kit (3.10.0, cắt 19/12) chỉ tính là «được kho nhận» khi nhánh chính của Inventory có commit kéo kit ở thẻ `v3.10.0`.
Chủ kho giao 19/12 ở phiên giám sát G («Đổi đi rồi đưa mini m6 01 vào chấm», «Soạn PR nâng ghim»). Phiên G đã cài 3.10.0 trên
ba máy của đợt studio (Studio, Mini M6, Mini M6-01 — `kiem-ban-cai` ĐẠT) và lõi đợt đã lên 3.10.0; M6-01 nhận đơn chấm ở khe
`phu-2`. Còn thiếu đúng hai ghim TRONG KHO.

## Vòng đổi gì trong kho

1. `.claude/settings.json`: chợ `delivery-loop` `"ref": "v3.9.0"` → `"ref": "v3.10.0"`, một dòng. Tệp thuộc `t3_paths` nên
   vòng là T3.
2. `.github/workflows/ci.yml`, `KIT_TAG` của việc `gate`: `v3.9.0` → `v3.10.0`. Máy không ghi `.github/workflows/`; bản vá một
   dòng nằm ở `_acceptance/nang-kit-3-10-0/ci-kit-tag.patch` và **chủ kho tự áp** (Hỏi-1).
3. Không đổi tệp nào khác ngoài hồ sơ. Không bật khoá nào.

## Phần nhận của 3.10.0

Kit đổi 22 tệp dưới `plugins/` giữa hai thẻ. Kho có bên đọc ở ba chỗ:

- **Lõi `acceptance-gate`** (việc `gate` của CI kéo nó theo `KIT_TAG`): đổi đúng ba tệp — `plugin.json` (số bản) và hai tệp
  hộp thư `scripts/hop-thu/cau-hinh.mjs`, `scripts/hop-thu/hinh-dang.mjs`. `pre-merge-check.sh`, `lib/**`, `gate-card.js`,
  `so-khoa.cjs` và mọi tệp khác của lõi trùng từng byte với `v3.9.0`. Hệ quả: lời phán của cổng trên hồ sơ cũ, thẻ Cổng Bằng
  chứng và cách đọc khoá không thể đổi do nâng — nên vòng này KHÔNG chạy lại cổng trên mọi hồ sơ cũ bằng hai kit hay dựng lại
  thẻ của mọi hồ sơ đã ký như AC-6, AC-7 của 3.9.0: hai lõi trùng byte thì phép so ấy không thể đỏ (hằng-đúng). AC-5 đo thẳng
  điều kiện ấy: tập tệp đổi của lõi.
- **Lớp chép CI**: ghi chú dặn chép lại hai tệp hộp thư CHỈ KHI kho khai `tin_hieu`. Inventory không khai `tin_hieu` (khoá vắng
  khỏi `_acceptance/config.yaml`) và không giữ bản chép nào của khối `INIT-CI-COPY-LIST` — việc `gate` kéo trọn kit theo
  `refs/tags/$KIT_TAG`. Bỏ qua hai tệp này là đúng lời ghi chú. Đo ở AC-5.
- **`feature-loop`** (phiên chạy vòng đọc nó qua ghim chợ): `s4-args.mjs` thêm khoá args `mayPhuS4` chỉ khi phiên là thợ của
  một dãy giữ khe máy phụ cho đơn chấm; `acceptance-verify.js` bọc bộ suite qua `may-phu.mjs --xuat-xu` chỉ khi args mang
  khoá ấy. Ngoài đợt, args trùng từng byte bản trước — AC-6 đo trên chính hồ sơ này bằng `s4-args.mjs` của hai thẻ.
- **`dispatch`** (gói đợt `docs/plan/*/dieu-phoi.config.json`): `may_phu` nhận thêm dạng danh sách và khoá con `loai`. Ba gói
  đợt trong kho không khai dạng mới; chúng phải qua bộ kiểm hình dạng của cả hai thẻ — AC-7. Cấu hình đợt studio đang chạy
  (`.acceptance-runs/dieu-phoi-studio/dieu-phoi.config.json`, ngoài git) đã được phiên G đổi sang danh sách và `loai: s4`
  cho M6-01; nó nằm ngoài phạm vi hồ sơ.
- `roadmap`, `knowledge` chỉ đổi số; `diagram-design` giữ `3.0.0` (AC-2).

## Câu hỏi cho chủ kho

- **Hỏi-1 — áp bản vá `KIT_TAG`**: máy khuyên anh áp ngay trên nhánh này sau khi duyệt (một dòng lệnh, máy in sẵn), để lượt
  chấm đo `ci.yml` thật — đúng lối anh chọn ở 3.9.0. Lối khác: áp trên PR sau khi đẩy — hồ sơ hoá cũ (`stale_scope: paths`;
  E3, E8, E9 đọc `ci.yml`), thêm một làn ghim lại trước khi gộp.

## Chấm ở đâu (máy quyết theo lời giao và LUAT đợt)

Kho đang có đợt Điều phối `studio`. Đường nền, lượt chấm S4 và mọi việc nặng xin qua lõi đợt; phiên này nhắn phiên giám sát G
trước khi xin, vì vòng này chưa là một dãy của đợt. Không chạy nặng trên Studio khi dãy khác giữ `s4`. Phép đo so với
`origin/main` và tự dừng khi `origin` không trỏ GitHub hay chậm hơn GitHub (`rang/kit.mjs`, như 3.9.0).

## Tiêu chí và phép đo

Mười tiêu chí theo khuôn của `nang-kit-3-9-0`, phép đo chuyển sang cặp thẻ `v3.9.0` → `v3.10.0`:
AC-1 dòng ref (E1) · AC-2 thẻ và bản gói (E2) · AC-3 dòng `KIT_TAG` và bản vá (E3) · AC-4 kiểm bản cài (E4) · AC-5 tệp kit đổi,
lõi cổng trùng byte, lớp chép CI, lệnh executor (E5) · AC-6 `s4-args` ngoài đợt trùng byte giữa hai thẻ (E6) · AC-7 gói đợt qua
bộ kiểm hình dạng hai thẻ (E7) · AC-8 cổng trên nhánh bằng kit `KIT_TAG` và nhật ký việc `gate` của CI (E8, E9) · AC-9
`make check` (E10) · AC-10 cặp hai chiều của mọi phép đo (E11).

## Ngoài phạm vi

Cài hay cập nhật plugin trên máy nào (phiên G đã làm); bật `may_phu` dạng danh sách hay `loai` trong gói đợt của kho; sửa cấu
hình đợt đang chạy, `governance/`, kho kit; vẽ lại thẻ hay ghim lại hồ sơ đã ký; `feature_loop.review_skill` (Hỏi-3 của 3.9.0,
PR riêng); gộp PR (chủ kho ký kèm lời gộp).
