# Thiết kế: nâng kit nghiệm thu từ v3.10.0 lên v3.12.0

Hồ sơ: `_acceptance/nang-kit-3-12-0/`. Mẫu gần nhất: `_acceptance/nang-kit-3-10-0/` (PR #374). Nguồn chỉ dẫn: hai mục
`## 3.11.0` và `## 3.12.0` trong `CHANGELOG.md` của `phanlemanh/delivery-loop`, khối «Kho tiêu thụ làm gì khi nhận».

## Vì sao

Đợt mới của Inventory mở ngày 01/01/2027. Bản 3.11.0 bớt lượt chấm thừa và bản 3.12.0 bớt lần gọi giám sát thừa; hai phần ấy
chỉ có ích cho đợt mới nếu kho đã nhận trước khi mở. Kho còn ghim `v3.10.0` ở hai chỗ. Chủ kho giao gói này sáng 31/12.

## Đích

Đích là thẻ `v3.12.0`. PR phát hành của kit đã gộp ngày 31/12 thành commit `5d38d52f57874e8d8fc9f24f7539c14d1931a7bf`, cây `plugins/`
`462c6d1deaf4d166ed0a0fffddde47034bcc4c75`. Lúc soạn, thẻ chưa gắn; hồ sơ ghim cả commit lẫn băm cây, nên thẻ trỏ chỗ khác thì phép
đo đỏ và phiên trình lại phần khác, không tự nhận.

Quá 19:00 ngày 31/12 mà chưa có thẻ thì đích đổi sang `v3.11.0` theo lời chủ kho. Khi ấy hồ sơ được soạn lại và **trình lại Cổng Phạm
vi**: `v3.11.0` bật khoá «cùng lượt» mà chưa giữ lỗi đã tìm ra ở lần chấm lại, nên lời duyệt cho `v3.12.0` không dùng được cho nó.

## Vòng đổi gì trong kho

1. `.claude/settings.json`: `ref` của chợ `delivery-loop`, một dòng. Tệp thuộc `t3_paths` nên vòng là T3.
2. `.github/workflows/ci.yml`: `KIT_TAG` của việc `gate`, một dòng. Máy không ghi `.github/workflows/`; bản vá nằm ở
   `_acceptance/nang-kit-3-12-0/ci-kit-tag.patch`, chủ kho áp (Hỏi-1).
3. Không tệp nào khác ngoài hồ sơ và sổ wiki. Không khai khoá nào.

## Hành vi đổi so với 3.10.0

### Khoá

Bản mới đọc năm khoá theo «vắng thì bật». Kho đã khai bật bốn khoá, nên chúng giữ nguyên. Chỉ một khoá đổi hành vi:

| Khoá                                       | Kho khai   | Trước   | Sau                                                                                                                                       |
| ------------------------------------------ | ---------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `feature_loop.repin_retry`                 | `1`        | bật     | như cũ                                                                                                                                    |
| `feature_loop.red_on_base`                 | `true`     | bật     | như cũ                                                                                                                                    |
| `feature_loop.suites_after_evals`          | `true`     | bật     | như cũ                                                                                                                                    |
| `risk_tiers.stale_scope`                   | `paths`    | bật     | như cũ                                                                                                                                    |
| `feature_loop.cung_luot_khi_vat_khong_doi` | không khai | chưa có | **bật**: lượt bị từ chối mà lần sửa chỉ chạm thước, hồ sơ hay cấu hình thì chấm lại trong cùng lượt, một lần, không tính vào trần ba lượt |

Tắt khoá mới: khai `cung_luot_khi_vat_khong_doi: false` dưới `feature_loop` trong `_acceptance/config.yaml` (Hỏi-2).

### Lượt chấm

Từ 3.11.0:

- Máy tự tính mốc mang kết quả sang lượt sau; phiên thôi phải khai `--carry-anchor`.
- Mốc so ưu tiên `origin/main` thay cho nhánh `main` cục bộ. `paths` là một thư mục trần thì đọc như cả thư mục.
- Phép đo không được mang màu xanh sang khi tệp lệnh của nó, hay lệnh của khoá `config:` nó dùng, đổi.
- Đối chứng trên code cũ có thêm kết cục «không so được»; thẻ Cổng Bằng chứng có thêm một câu cho kết cục ấy.

Từ 3.12.0:

- Lỗi trong hợp đồng mà lần chấm trước đã tìm ra được giữ lại khi chấm lại cùng lượt. Lượt trước đây tự ra xanh nay có thể ra «chờ
  người chấm» (mức vừa, thấp) hay «từ chối» (mức nặng).
- Tệp chưa commit và tệp tên có dấu tính là tệp đổi; kết quả đạt không trọn (vd 4/5) không được mang sang.

### Cổng trước-gộp

`pre-merge-check.sh` đọc `stale_scope` qua `lib/khoa-mac-dinh.cjs` thay vì đọc thẳng. Kho đã khai `paths` nên lời phán phải như cũ:
hồ sơ đo điều ấy trên mọi hồ sơ cũ, không suy từ mã.

### Đợt điều phối (từ 3.12.0)

- Giám sát chỉ được gọi khi có việc thật; máy tự giảm tải thì không gọi.
- Đợt đứng quá `suc_khoe.dot_dung_phut` phút thì gọi một lần. Ba gói đợt của kho không khai khoá này, nên dùng 20 phút.
- Thêm lệnh `yeu-cau-xong`, cờ `hoi --ho-so` và mục `viec-chu-kho`. LUAT mẫu có thêm phần «Lượt chấm của dãy».

## Ghim trong kho không đổi kit trên máy

Chợ `delivery-loop` của máy phiên trỏ tới một thư mục cục bộ, và bản đang cài là 3.9.0. Gộp PR này đổi kit của CI và lời khai của
kho; phiên trên máy vẫn chạy bản đã cài cho tới khi có bước nâng máy. Đợt mới chỉ được hưởng phần giám sát của 3.12.0 sau bước
ấy. Bước ấy ngoài hồ sơ, làm khi không còn lượt chấm nào chạy và có lời chủ kho.

## Đường lùi sau khi gộp

Đảo đúng hai dòng về `v3.10.0` trong một PR mới (`ci.yml` do chủ kho áp). Kho không mang bản chép nào của kit, không đổi khuôn hồ sơ,
không di trú dữ liệu, nên không còn gì khác phải trả lại. Chỉ muốn bỏ hành vi «cùng lượt» thì khai khoá `false`, không cần lùi bản.

## Câu hỏi cho chủ kho

- **Hỏi-1, áp bản vá CI**: khuyên áp ngay trên nhánh trước bước chấm, như 3.10.0. Lối khác: áp trên PR sau khi chấm; giá là phép đo
  E3, E9, E10 đỏ ở lượt chấm, nên phải sửa AC-3 và AC-9 trước khi chấm, rồi thêm một làn ghim lại.
- **Hỏi-2, khoá mới**: khuyên để bật mặc định. Lối khác: khai `false`; giá là lượt chỉ sửa thước vẫn mất một suất trong trần ba lượt,
  và phải sửa AC-6 trước khi chấm (vòng đổi thêm một dòng cấu hình).

## Tiêu chí và phép đo

AC-1 dòng ref (E1) · AC-2 thẻ, cây và bản gói (E2) · AC-3 dòng `KIT_TAG` và bản vá (E3) · AC-4 kiểm bản cài (E4) · AC-5 tệp kit đổi,
danh sách chép, lệnh executor (E5) · AC-6 khoá và gói đợt đọc bằng bản mới (E6) · AC-7 cổng và thẻ của hai kit (E7) · AC-8 args lượt
chấm của hai kit (E8) · AC-9 cổng trên nhánh và việc `gate` của CI (E9, E10) · AC-10 cặp hai chiều (E11).
`make check`, `build` và `e2e` chạy như bộ kiểm chung của lượt chấm (`suite_keys`), không lặp thành tiêu chí.

Khác lần trước: lõi cổng có đổi thật, nên phép so cổng bằng hai kit trên mọi hồ sơ cũ trở lại (đã bỏ ở 3.10.0 vì lõi trùng byte).

## Chấm ở đâu

Thứ tự: chủ kho áp bản vá, mở PR, chờ CI xong trên đúng đầu nhánh, rồi mới chấm (E10 đọc lượt CI ấy). Phiên này ngoài đợt. Việc nặng (đường nền, lượt chấm) chờ lượt đo dài của đợt xong và máy rảnh. Trước khi mở PR phải có lượt của phiên
giám sát đợt; hỏi chủ kho rồi mới nhắn phiên ấy.

## Ngoài phạm vi

Nâng kit trên máy; khai `suite_paths`, `suites_from_ci`, `model_carry_cmd`, `dot_dung_phut`; sửa gói đợt, `governance/`, kho kit;
ghim lại hồ sơ đã ký; sửa lỗi của kit (chỉ ghi lại).
