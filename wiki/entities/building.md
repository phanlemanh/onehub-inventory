---
type: entity
title: Building (Toà)
links: [ontology/entities/Building.yaml]
sources:
  [
    "_acceptance/danh-muc-can-nhu-onehub-invest/contract.md",
    "_acceptance/thap-tang-danh-muc-bang-hang/contract.md",
    "https://dd.reso.org/DD2.1/",
  ]
summary: toà, khoá `bld_`
---

# Building (Toà)

## Definition

Toà trong danh mục dùng chung, RESO `Building`: khoá `BuildingKey` dạng `bld_` + 26 ký tự Crockford, tên `BuildingName`. Đứng dưới phân khu khi biết, không thì thẳng dưới dự án.
Ở dự án thấp tầng, cùng cấp này là dãy: một dãy là một `Building`, các căn nhà trong dãy là căn của nó (hàng NT-F,
nhãn thay thế «Dãy»). Không có thực thể dãy riêng; căn vẫn bắt buộc có `buildingKey`, trừ căn thấp tầng và đất từ hàng DT-9.

**Luật đã chốt ngày 23/12/2026** ([0097](../decisions/0097-luat-xep-cap-du-an.md), câu 3): toà là một khối nhà có dãy số căn riêng, như S1.05. Cụm S1 chỉ là
phần đầu của tên toà, không phải một cấp. Dự án chỉ có một toà vẫn lưu cả dự án lẫn toà. Toà hay dãy còn là chỗ ghi phường (hàng
`DTH5`) và tình trạng đã xây xong hay chưa ([0099](../decisions/0099-luat-nha-da-chua-hinh-thanh.md), câu 3, hàng `DTH7`); căn lấy theo, căn nào khác thì ghi riêng.
Phần mềm đã buộc mỗi toà thuộc một dự án và mỗi căn hộ thuộc một toà; hàng DT-9 cho phép căn thấp tầng và đất không có dãy. Chỗ ghi
phường và tình trạng xây thì chưa có.

## Rules

Khoá cấp một lần, không suy từ nội dung (luật `prefixed-keys`); mã toà người gõ là bí danh, không phải khoá.

Dãy thấp tầng (hàng NT-G): nạp từ tệp danh mục công khai trong `db/danh-muc/`, mỗi dãy một toà, căn của dãy không có tầng
và trục; mã gốc của căn là `<dự án>/<DÃY>-<SỐ>`. Vì tên dãy lặp giữa các dự án, mã dãy-số chỉ tra ra căn khi đã biết dự
án.

Đường của dãy (hàng DT-4), không bắt buộc: `streetName` (RESO `StreetName`), `roadFrontageType` (loại đường, RESO
`RoadFrontageType`) và `roadWidth` (độ rộng đường, mét, của ta). Luật `street-of-row`: đường của dãy áp cho mọi căn trong
dãy, căn chỉ ghi khi khác dãy; màn đọc giá trị của căn trước, của dãy sau (hàng DT-8).

## Where in the code

`src/modules/catalog/`, bảng trong `db/migrations/007_danh_muc_nhu_invest.sql`. Tệp danh mục thấp tầng đọc ở `src/modules/catalog/catalog-file.ts`; lệnh nạp `db/scripts/nap-danh-muc.ts` (chạy
bằng vai chủ bảng, một giao dịch, giữ khoá đã có theo UPI) và bước triển khai `danh-muc` ngay sau `migration`
(`tools/deploy/len-ban.mjs`). Ba cột đường của dãy ở `db/migrations/055_dat_duong_danh_muc.sql`.

## History

Thêm ở hàng 7d (danh mục căn lưu như onehub-invest), 12/11/2026. Hàng NT-F, 10/12/2026: toà cũng là dãy của thấp
tầng. Hàng NT-G, 15/12/2026: dãy
thấp tầng nạp từ tệp danh mục, mã dãy-số tra trong dự án đã biết. Hàng DT-4, 18/12/2026: đường của dãy
và luật `street-of-row`.

Luật, 23/12/2026: ghi luật xếp cấp dự án ([0097](../decisions/0097-luat-xep-cap-du-an.md)) và luật nhà đã, chưa hình thành ([0099](../decisions/0099-luat-nha-da-chua-hinh-thanh.md)) vào trang này. Mô hình và mã chưa đổi.
