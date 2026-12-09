# Thiết kế: khoá ReUI làm nguồn khối trước bộ khởi đầu

Hồ sơ: `_acceptance/pin-reui-source/`. PR #160, nhánh `claude/pin-reui-source`, cắt từ `main` ở `aebe4210`.

## Vì sao

Luật chủ kho: chọn khối từ ReUI trước, vẽ tay sau cùng. Bước tìm khối (`find`) và nhận khối (`intake`) của design-assembly
đi theo thang: kho riêng, rồi bộ khởi đầu của plugin và các nguồn đã khoá, cuối cùng làm tay. ReUI có trong kho (danh mục
`design/reui-catalog.json`, khoá 2026-11-11, bản chụp `tools/reui_catalog/snapshot/`) nhưng chưa là nguồn đã khoá, nên hai
bước ấy không tìm tới nó.

## Việc đã có trên nhánh

Commit `45efeef8` (7 tệp): `design/sources/reui.json` trỏ danh mục và bản chụp có sẵn, `ladder_place: before-starter`,
dòng cài `npx shadcn@latest add @reui/{name}`; bản xuất hệ thiết kế ghi lại (`DESIGN.md`, `design/export/system/*`, 5 tệp)
vì sổ đổi; một dòng nhật ký wiki. Không đổi mã, không thêm phép kiểm cổng; không khai `folder` nên cổng không đòi hồ sơ
cho các khối ReUI đã có.

## Lựa chọn

- Đứng trước bộ khởi đầu (`before-starter`): đúng luật «ReUI trước».
- Không ghi giấy phép: trường ấy là lời người.
- Tiêu chí viết theo quan hệ (cổng in cùng dòng như main, bước tìm xếp ReUI trước bộ khởi đầu), không ghim số của công cụ:
  nhánh sẽ nhận main sau khi PR #159 (công cụ 0.109.0) gộp, và số của cổng đổi theo main.

## Đặc tả UX

Không chạm giao diện. Bỏ bằng dòng sổ `descope`.

## Thứ tự

Theo G-0212-2: đường nền và lượt chấm của vòng này chỉ chạy sau khi PR #159 vào main và nhánh này đã nhận main (hai PR
chồng tệp ở `DESIGN.md`, `design/export/**`; bản xuất sinh lại sau khi nhận main).
