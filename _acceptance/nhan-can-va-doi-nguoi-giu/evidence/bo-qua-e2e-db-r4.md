# Lượt 4 — ca bỏ qua của e2e-db

Nhật ký: `.acceptance-runs/nhan-can-va-doi-nguoi-giu/s4-lenh-dai/r4-l15-1-20261220075016.log` (máy chấm ghi lúc 20/12, Studio).

Kết quả `tests/e2e-db`: 1836 qua · 0 đỏ · 866 bỏ qua, trên 2702 ca.

## So với lượt trước và với nhánh chính

- Lượt 3 dừng ở `tests/db` (ca E4 đỏ) nên chưa chạy tới e2e-db. Không có số bỏ qua để so.
- Chưa có lần chạy e2e-db nào của nhánh chính `eb6aa942e` để so trực tiếp. Lượt này so bằng nội dung tệp; G đồng ý cách so này ngày 20/12 và không đòi chạy lại nhánh chính.

Diff `eb6aa942e..HEAD` chỉ chạm hai tệp của `tests/e2e-db`:

| Tệp | Thay đổi | Ca bỏ qua thêm |
|---|---|---|
| `tests/e2e-db/bang-hang-that.spec.ts` | 6 dòng thêm, 2 dòng bỏ: chỉ đổi kỳ vọng ở chân căn chưa ai giữ (nút nhận căn thay dòng lặng); 0 dòng `test.skip` hay `test.fixme` thêm hoặc bỏ | 0 — 35 ca bỏ qua của tệp này đã bỏ qua trên nhánh chính |
| `tests/e2e-db/nhan-can-doi-nguoi-giu.spec.ts` | tệp mới của 18d | 4 |

Bốn ca bỏ qua thêm đều nằm trong tệp mới, bỏ theo thiết kế: hai ca chỉ chạy ở khổ 1440 và 360.

| Ca | Khổ bỏ qua | Khổ chạy (xanh trong lượt này) |
|---|---|---|
| `nhan-can-doi-nguoi-giu.spec.ts:411` — `doi-nguoi-giu-tu-choi` | 1024, 414 | 1440, 360 |
| `nhan-can-doi-nguoi-giu.spec.ts:597` — `nut-theo-vai` | 1024, 414 | 1440, 360 |

Dòng bỏ qua (dòng 414 và 600 của tệp):

```ts
test.skip(!two(info), "1440 and 360");
```

với `const two = (info: TestInfo) => ["1440", "360"].includes(info.project.name);` (dòng 250).

Suy ra nhánh chính bỏ qua 862 ca; lượt này bỏ qua 866 = 862 + 4 ca trên. Không ca nào của 18d bị bỏ qua mà thiếu bản chạy xanh, nên không có lỗ hổng bằng chứng.
