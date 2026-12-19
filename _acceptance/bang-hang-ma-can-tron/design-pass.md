---
slug: bang-hang-ma-can-tron
at: 2026-12-18T03:12:00Z
route: http://localhost:3498/inventory (bản nháp của main a668d8b8, sàn mẫu, chỉ lớp dữ liệu mẫu ghép mã và đầu hồ sơ bỏ toà vẽ thêm) · http://localhost:3497/inventory (bản thử đã chốt 16/12, commit 54234499)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (gui-kem-the)
options: figures/de-xuat-luoi-1440.jpg · figures/ban-thu-tat-ca-1440.jpg · figures/de-xuat-the-360.jpg · figures/ban-thu-the-can-ho-360.jpg
divergence: opened
ds_skill: inventory-ui
states: [truoc, ban-thu, de-xuat]
breakpoints: [mobile-360, desktop-1440]
themes: [dark]
patched: 0
deferred: 1
---
# design-pass — bang-hang-ma-can-tron

Ba bản đặt cạnh nhau, cùng khung App Shell thật và cùng bộ thành phần của kho:

- **Trước** — main hôm nay: cột Căn hiện số trần («0905») cạnh cột Toà «S1.01»; thẻ điện thoại «0905 / S1.01 · dự án».
- **Bản thử** (chủ kho «Chốt như bản thử» 16/12): thấp tầng hiện trọn mã «LK01-04» cạnh cột «Đường»; căn hộ vẫn số
  trần «1009» cạnh cột Toà «A1.01»; thẻ điện thoại thấp tầng «LK01-04 / Đường 11 · dự án»; đầu hồ sơ
  «LK05-12 · Đường 13».
- **Đề xuất BH-2** — bản nháp của main, chỉ thay dữ liệu mẫu bằng mã trọn và bỏ toà lặp ở thẻ và đầu hồ sơ (vẽ thêm,
  chưa phải mã của hàng): cột Căn «S1.01-0905», «E1-0504»; thẻ điện thoại «S1.01-0905 / Vinhomes Ocean Park 1».

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| truoc — cột Căn số trần, cột Toà bên cạnh | 1440 · 360 | dark | figures/truoc-luoi-1440.jpg · figures/truoc-the-360.jpg |
| ban-thu — thấp tầng trọn mã + cột Đường; căn hộ số trần | 1440 · 360 | dark | figures/ban-thu-nha-pho-1440.jpg · figures/ban-thu-tat-ca-1440.jpg · figures/ban-thu-the-nha-pho-360.jpg · figures/ban-thu-the-can-ho-360.jpg · figures/ban-thu-ho-so-1440.jpg |
| de-xuat — mọi căn trọn mã, thẻ và đầu hồ sơ bỏ toà lặp | 1440 · 360 | dark | figures/de-xuat-luoi-1440.jpg · figures/de-xuat-the-360.jpg |

Mọi ảnh: trang không cuộn ngang. Ở 1440 bản đề xuất, cột «Về tay» vẫn trong khung nhìn đầu (mép phải ~1120/1280);
ở bản thử thẻ «Tất cả», cột «Về tay» bị đẩy ra ngoài khung vì thêm cột «Đường».

## Findings

1. **Chỗ khác bản thử — căn hộ** (Hỏi-2, sổ `d-20261218T031112Z-11`): bản thử giữ số trần cho căn hộ; câu giao và
   lỗi NT-G đã đo đòi trọn mã cho cả hai loại. Ảnh: `de-xuat-luoi-1440` cạnh `ban-thu-tat-ca-1440`.
2. **Chỗ khác bản thử — chỗ ở thẻ và đầu hồ sơ**: bản thử thay toà bằng tên đường («Đường 11 · dự án»); BH-2 không có
   tên đường (khái niệm `StreetName` thuộc hàng DT-4, sổ dòng 3) nên chỉ bỏ toà khi mã đã nói toà, giữ dự án. Ảnh:
   `de-xuat-the-360` cạnh `ban-thu-the-nha-pho-360`. Máy quyết (một lối), không hỏi.
3. **Cột Căn rộng thêm** ~40 px để «S1.01-0905» không bị cắt; khối đo bề rộng nằm ở `data-region` (G cấp, G-1812-38).
   Bản đề xuất vẫn giữ «Về tay» trong 1440.
4. **Hoãn** (deferred 1): chế độ sáng chưa chụp — màn chỉ đổi chữ trong ô, không đổi màu; ảnh sáng chụp ở S4 cùng eval
   E7.
