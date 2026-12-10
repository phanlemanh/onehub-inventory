# axe-cho-dung-yen — axe quét khi trang đã đứng yên

Hàng `axe-cho-dung-yen`, dãy C của đợt studio. Chữ mở của chủ kho: «axe-chờ-đứng-yên mở».

## Vấn đề

Hai bài e2e quét axe ngay sau khi mở hồ sơ, trong lúc khung hồ sơ còn hiện dần:

- Trên điện thoại khung hiện dần trong 200 ms (`record-panel.tsx:713`).
- Thân hồ sơ hiện dần và trượt 8 px trong 150 ms (`record-panel.tsx:1113`).

Trong khoảng ấy axe đọc màu chữ đang nhạt dần, nên có lần thấy thiếu tương phản dù lúc đứng yên vẫn đủ. Ca đã thấy
đỏ thật: E8 của `loi-vao-ho-so` đọc 4,34:1 thay vì 5,06:1 lúc đứng yên. Ca ấy được sửa ở commit `f0831b89` bằng một
dòng `await dungYen(page)` trước axe.

Bản quét 82 chỗ gọi axe trong `tests/e2e/**` và `tests/e2e-db/**` tìm ra hai tệp trong vùng hàng có cùng mẫu:

| Tệp                                          | Chỗ quét                                                | Chuyển động ngay trước                                    |
| -------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------- |
| `tests/e2e-db/tin-rao-gia-tri-rieng.spec.ts` | `axeFaults` (:469), gọi ở :271 (E4) và :566 (E15b)      | `openRecord`: khung 200 ms và thân 150 ms                 |
| `tests/e2e/so-chu-nha.spec.ts`               | hàm `axe` trong ca «bốn khổ» (:250), gọi ở :257 và :268 | `openRecord` ở :229; `startRecording` ở :258 đổi đầu phần |

## Cách sửa

- Thêm `await dungYen(page);` làm dòng đầu của `axeFaults` trong tin-rao. Một dòng phủ cả hai chỗ gọi.
- Thêm import `dungYen` từ `"../e2e/dung-yen"`, như `them-can.spec.ts:25`.
- Trong so-chu-nha, thêm `await dungYen(page);` làm dòng đầu của hàm `axe`. Tệp đã import `dungYen`. Một dòng phủ cả
  hai trạng thái «có chủ nhà» và «đang ghi».
- `dungYen` (`tests/e2e/dung-yen.ts`) chờ mọi hoạt ảnh hữu hạn trên trang xong, theo tín hiệu của trình duyệt chứ không
  theo số mili giây. Hoạt ảnh lặp vô hạn bị bỏ qua.
- Không đổi phạm vi quét (`include`), bộ lọc (`withTags`, mức serious/critical), hay kỳ vọng (`toEqual([])`). Không
  `disableRules`, không `exclude`.

Lối đã loại:

- Chờ cố định `waitForTimeout(300)`. Đó là con số đoán, và trượt khi máy rất tải.
- Tắt hoạt ảnh bằng `reducedMotion`. Cách này đổi trang được quét, nên axe không còn đo trang người dùng thấy.

## Ngoài hàng

`tests/e2e-db/them-can.spec.ts:789` (ca «ban phim») có cùng loại rủi ro:

- Enter chọn gợi ý ở :784 đóng popup autocomplete, popup này có hoạt ảnh đóng.
- Tệp nằm ngoài vùng hàng. Thêm nó vào thì phải hỏi giám sát trước (luật 31) và phải ghim lại hồ sơ `them-can`.
- Việc này quyết ở Cổng Phạm vi (Hỏi-1). Máy khuyên để nó thành một hàng sau.

Bản quét đầu vào xếp đủ 82 chỗ gọi axe của `tests/e2e/**` và `tests/e2e-db/**` vào ba nhóm:

- 20 chỗ đã chờ hoạt ảnh: `dungYen`, `settled`, `getAnimations()` tự viết, hoặc `openSheet`/`shown` của
  `tools/e2e_templates/settle.ts`.
- 37 chỗ chờ cố định 250–300 ms. Con số này dài hơn các hoạt ảnh hữu hạn đã kê (150–200 ms của khung hồ sơ). Nhóm
  này chỉ trượt khi máy rất tải. Hàng không đo độ dài mọi hoạt ảnh của `src/`, nên câu này chỉ đúng với các hoạt ảnh
  đã kê.
- 25 chỗ không chờ, liệt dưới đây.

| Chỗ quét                                                     | Chuyển động hữu hạn ngay trước                       | Xếp                                                                            |
| ------------------------------------------------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| tin-rao-gia-tri-rieng :271, :563                             | có — `openRecord`                                    | trong hàng                                                                     |
| so-chu-nha :257, :268                                        | có — `openRecord`, `startRecording`                  | trong hàng                                                                     |
| them-can :789                                                | có — popup gợi ý đóng                                | ngoài vùng, cùng rủi ro: Hỏi-1                                                 |
| behavior :296                                                | có — `openRow`                                       | ca đối chứng mong thấy `color-contrast`, đã có `toPass`; rủi ro đổi chiều thấp |
| bang-hang-that :601                                          | ít — trang tải lại sau khi chọn menu                 | không có chuyển động đứng ngay trước                                           |
| bang-hang-that :565, :587                                    | không                                                | —                                                                              |
| account :31; dan-tu-excel :614; dang-nhap-khoi :111, :124    | không                                                | —                                                                              |
| frame :309, :332; grid :339, :360; sheet :447; goc-nhin :623 | không (:332, :360, :447, :623 là ca đối chứng)       | —                                                                              |
| loc-loi-thuong :182; shell :17                               | không                                                | —                                                                              |
| sua-tren-o :326, :330, :336, :339                            | đã chờ qua `shown` của settle.ts (máy quét xếp nhầm) | —                                                                              |

## Ghim lại hai hồ sơ cũ

Eval của hồ sơ `so-chu-nha` và `tin-rao-giu-gia-tri-rieng` khai `paths` gồm hai tệp này, nên sửa hai tệp làm bằng chứng
của chúng cũ. Lưới trước-gộp sẽ chặn nếu không ghim lại.

- Sau khi sửa và commit, chạy hai lượt làn ghim, mỗi slug một lượt (so-chu-nha trước), mỗi lượt một lần giữ khoá `s4`
  của đợt, để khoá được nhả sau khoảng 70 phút.
- Lượt dùng Postgres dùng-một-lần, theo luật đang có hiệu lực tới khi test cách ly được sửa.
- Mỗi hồ sơ nhận một dòng repin trên commit mang sửa đổi.
- Hai hồ sơ có eval `ui-check` khai `paths` gồm chính tệp này. Làn ghim sẽ ghi chúng vào `evals_not_machine_touched`
  và không chặn.
- Hàng này không đổi gì người dùng thấy, nên không chụp lại ảnh.

## Đo

- **E1** (mới, hai chiều): mỗi lần `new AxeBuilder(` trong hai tệp phải có `await dungYen(page);` đứng trước, trong
  cùng hàm.
  - Chiều đỏ: bản sao bỏ dòng chờ phải đỏ với thông điệp `axe không chờ đứng yên: <tệp>:<dòng>`.
  - Trước khi sửa, chạy trên cây thật đã đỏ đúng hai dòng: :251 và :470.
- **E2** (mới, hai chiều): diff của hai tệp so với gốc nhánh không bỏ hay sửa dòng nào.
  - Mọi dòng thêm phải là dòng chờ, import của nó, hoặc chú thích.
  - Chiều đỏ: bản sao thêm `.disableRules(["color-contrast"])` phải đỏ với thông điệp ghim.
- **E3**: ca «bốn khổ» của so-chu-nha chạy ở bốn khổ, 3 lần mỗi khổ, không thử lại.
- **E4**: ca dau-khac và than-ho-so của tin-rao chạy ở 360 và 1440, 3 lần mỗi khổ, không thử lại.
- E3 và E4 là mẫu thử ổn định, không phải bằng chứng rằng cuộc đua đã hết. Bằng chứng cấu trúc là E1.
- **E5**: sau lượt ghim, bằng chứng của hai hồ sơ cũ còn mới ở HEAD (`pr-san-sang.mjs --chi-xet` thoát 0 cho từng slug).
