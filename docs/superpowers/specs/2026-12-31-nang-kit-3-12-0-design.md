# Thiết kế: nâng kit nghiệm thu lên v3.12.0 và design-assembly lên 0.145.0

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
3. Phần design-assembly, một commit riêng: 13 tệp do lệnh nâng ghi (mục «Design Assembly 0.145.0»).
4. Không tệp nào khác ngoài hồ sơ, kế hoạch và sổ wiki. Không khai khoá nào.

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

## Design Assembly 0.145.0

Chủ kho chọn «Nâng chung» ngày 31/12: một hồ sơ, một PR, hai commit. Nguồn là commit `8e23150313365cb6a6bc112d04a7c5f941023101` (PR
phanlemanh/design-assembly#357); bản này không có thẻ, nên hồ sơ ghim commit và băm cây.

### Đã thử trên bản sao của `b1417f4db`

Bản sao có nhánh chính là hôm nay, lệnh nâng chạy từ bản kéo riêng ở đúng commit trên:

- Lệnh nâng thoát 0, ghi 13 tệp: chín tệp công cụ (sáu sửa, ba thêm), `mk/design-assembly.mk`, `design/theme.json`,
  `design/tool-stamp.json`, `design/release-notes.md`. «Bước cổng viết lại» là tệp `mk/`, chỉ thêm lệnh đọc `design-template-uses`;
  không tệp nào dưới `.github/workflows/`, nên bản vá của chủ kho vẫn một dòng.
- Cổng xanh cả hai phía: 28 quyết định, 47 phép soát thành 48. Trạng thái mọi quyết định, độ tất định `88/127 (69%)` và dòng audit
  `70 of 71` không đổi.
- Không trang nào trong `design/patterns/` khai `khuon.props`, nên phép soát mới chưa đòi gì.

Chưa chạy lúc soạn, vì là việc nặng: `make check` của kho với bản mới (E14).

### Plugin trên máy phải lên trước khi gộp

Máy đang cài plugin 0.143.1. Đã thử cả hai chiều trên bản sao:

| Plugin trên máy | Kho     | Kết quả                                                                                                                       |
| --------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 0.143.1         | 0.145.0 | Mọi lệnh từ chối chạy. Móc vẫn đòi đọc bản tóm màn trước khi sửa màn, mà lệnh đọc bản tóm từ chối: **không sửa được màn nào** |
| 0.145.0         | 0.142.0 | Đọc bản tóm và sửa màn được. `decide --ask`, `decide --chosen` từ chối tới khi cây nhận nhánh chính mới                       |

Chiều đầu khoá hẳn việc sửa màn, chiều sau chỉ thiếu hai lệnh trong lúc chờ. Nên thứ tự là: nâng plugin sát lúc gộp, gộp, rồi mỗi dãy đang
mở lấy nhánh chính về. Đó là điều kiện gộp (Hỏi-3), làm lúc không lượt chấm nào chạy, ở mọi máy làm việc với kho. Kit trên máy nâng
trong cùng bước.

Plugin cài riêng theo từng cây làm việc: lúc soạn, kho này có 13 cây còn sống ghi bản cũ, cùng một mục chung của máy. Trước khi gộp phải đọc
lại danh sách bản cài và thấy mọi mục ấy đã lên. Chưa kiểm được phiên nạp mục nào khi có cả mục chung lẫn mục của cây, nên nâng cả hai.

### Đã thử hai phần chung

Trên bản sao mang cả kit 3.12.0 lẫn design-assembly 0.145.0, cổng kit với `--recheck-all` cho 280 hồ sơ cũ `OK`, đúng như trên nhánh chính. Dòng
`VIOLATION` duy nhất là bản sao thử chưa có hồ sơ. Ba bộ đọc thiết kế của kit in y hệt trước và sau.

### Bỏ phần này khi cần

Phần design-assembly đỏ mà một lần sửa không xanh thì bỏ nó và đưa kit lên trước (Hỏi-4). Hai phần không chung tệp, và AC-11 canh rằng
không commit nào chạm cả hai. Luật của kit đòi duyệt lại khi bớt tiêu chí, nên lời duyệt Hỏi-4 phải là lời duyệt sẵn cho đúng bản rút
gọn ghi trong Notes của hợp đồng.

## Ghim trong kho không đổi kit trên máy

Chợ `delivery-loop` của máy phiên trỏ tới một thư mục cục bộ, và bản đang cài là 3.9.0. Gộp PR này đổi kit của CI và lời khai của
kho; phiên trên máy vẫn chạy bản đã cài cho tới khi có bước nâng máy. Đợt mới chỉ được hưởng phần giám sát của 3.12.0 sau bước
ấy. Bước ấy đi cùng bước nâng plugin design-assembly ở trên.

## Đường lùi sau khi gộp

Đảo đúng hai dòng về `v3.10.0` trong một PR mới (`ci.yml` do chủ kho áp). Kho không mang bản chép nào của kit, không đổi khuôn hồ sơ,
không di trú dữ liệu, nên không còn gì khác phải trả lại. Chỉ muốn bỏ hành vi «cùng lượt» thì khai khoá `false`, không cần lùi bản.

## Câu hỏi cho chủ kho

- **Hỏi-1, áp bản vá CI**: khuyên áp ngay trên nhánh trước bước chấm, như 3.10.0. Lối khác: áp trên PR sau khi chấm; giá là phép đo
  E3, E9, E10 đỏ ở lượt chấm, nên phải sửa AC-3 và AC-9 trước khi chấm, rồi thêm một làn ghim lại.
- **Hỏi-2, khoá mới**: khuyên để bật mặc định. Lối khác: khai `false`; giá là lượt chỉ sửa thước vẫn mất một suất trong trần ba lượt,
  và phải sửa AC-6 trước khi chấm (vòng đổi thêm một dòng cấu hình).
- **Hỏi-3, nâng máy trước khi gộp**: khuyên cho phép. Lối khác: chưa cho; giá là PR phải chờ, hoặc bỏ phần design-assembly.
  Trong lúc chuyển, dãy chưa nhận nhánh chính mới không ghi được câu hỏi cho chủ kho.
- **Hỏi-4, đường lùi**: khuyên cho phép bỏ phần design-assembly khi nó đỏ mà một lần sửa không xanh; đây là duyệt
  sẵn bản hợp đồng rút gọn mười tiêu chí, không trình lại trong đêm. Lối khác: hai phần đi cùng nhau;
  giá là một phần đỏ thì kit cũng không kịp đợt mới.

## Tiêu chí và phép đo

AC-1 dòng ref (E1) · AC-2 thẻ, cây và bản gói (E2) · AC-3 dòng `KIT_TAG` và bản vá (E3) · AC-4 kiểm bản cài (E4) · AC-5 tệp kit đổi,
danh sách chép, lệnh executor (E5) · AC-6 khoá và gói đợt đọc bằng bản mới (E6) · AC-7 cổng và thẻ của hai kit (E7) · AC-8 args lượt
chấm của hai kit (E8) · AC-9 cổng trên nhánh và việc `gate` của CI (E9, E10) · AC-10 cặp hai chiều (E11) · AC-11 nội dung phần
design-assembly và ranh giới hai phần (E12) · AC-12 cổng, trạng thái, câu chờ, bộ đọc của kit và `make check` (E13, E14).
`build` và `e2e` chạy như bộ kiểm chung của lượt chấm (`suite_keys`), không lặp thành tiêu chí.

Khác lần trước: lõi cổng có đổi thật, nên phép so cổng bằng hai kit trên mọi hồ sơ cũ trở lại (đã bỏ ở 3.10.0 vì lõi trùng byte).

## Chấm ở đâu

Thứ tự: chủ kho áp bản vá, mở PR, chờ CI xong trên đúng đầu nhánh, rồi mới chấm (E10 đọc lượt CI ấy). Phiên này ngoài đợt. Việc nặng (đường nền, lượt chấm) chờ lượt đo dài của đợt xong và máy rảnh. Trước khi mở PR phải có lượt của phiên
giám sát đợt; hỏi chủ kho rồi mới nhắn phiên ấy.

## Ngoài phạm vi

Đo bản cài trên máy; khai `khuon.props` (hàng NQ-D); khai `suite_paths`, `suites_from_ci`, `model_carry_cmd`, `dot_dung_phut`; sửa gói đợt, `governance/`, kho kit;
ghim lại hồ sơ đã ký; sửa lỗi của kit (chỉ ghi lại).
