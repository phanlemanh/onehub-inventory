# Vòng 4 không đạt: vì sao, và hai ca trình duyệt đỏ

Vòng chạy ngày 24/12/2026 trên Mac Studio, ở `ee7e26459`, từ 17:55 tới 18:43. E1–E8, `make check` và `npm run build` thoát 0.

## Lý do quyết định: hoàn tác làm rơi một dòng của lần nạp khác (AC-3)

`matchLeft` ở `src/modules/imports/store.ts` khớp các căn đã chờ vì lần nạp đang hoàn tác. Nó giữ những nhà mà lần nạp khác sắp cần
(`stillToCome().units`), nhưng không giữ chính những căn mà lần nạp khác còn dòng sắp ghi (`stillToCome().waiting`). Hai cửa kia,
`setUnitProject` và `settleUnitPlaces`, có giữ phần thứ hai.

Người soát của vòng dựng cảnh này trên bản sao có cơ sở dữ liệu riêng. LK09-01 và GOC-1 là hai mã của một nhà:

1. LK09-01 đã khớp, tin của nó đã đóng.
2. Lần nạp A (200 dòng khác và LK09-01) mở ra rồi bỏ dở.
3. Lần nạp B nạp GOC-1. Căn chờ vì A giữ chỗ. Tin của nó sau đó đóng.
4. Lần nạp D mở với LK09-01, 199 dòng khác và GOC-1: xem trước hứa 201 tin. Ghi xong lô đầu.
5. Hoàn tác A. GOC-1 được khớp vào nhà đang có tin.
6. D ghi lô sau và bỏ dòng GOC-1, vì thấy nhà đã có tin.

Kết quả: 200 tin, trạng thái «done». Cùng các bước mà không hoàn tác A thì đủ 201. Dãy U đọc mã và đồng ý; dãy U chưa tự chạy lại
cảnh này. Nhánh chính không khớp căn khi hoàn tác, nên theo mã thì không có cảnh này ở đó.

## `make e2e`: 2 ca đỏ trong 2.599, không do hàng này

| Ca | Vì sao đỏ | Căn cứ |
| --- | --- | --- |
| `sua-ca-ho-so.spec.ts:398`, khổ 360, nửa sau của «Đóng» | Bài đo đứng chờ một phần tử vừa biến mất: `leftEdit` thấy khung hồ sơ còn, rồi hỏi `data-record-id` đúng lúc khung đóng; câu hỏi ấy chờ hết 5 giây | Vết chạy của vòng. Ca đã đỏ thất thường từ 05/12: sổ của `chuan-hoa-he-design-2` và `ve-sinh-bai-do-va-luat-cham` |
| Màn contacts, khổ 1024, `loc-dau-cot` | Trình duyệt Chromium tự sập, `EXC_BREAKPOINT` / `SIGTRAP` | Báo cáo sập của macOS lúc 18:18:43 |

Từ `76135b024` hàng này không đổi tệp nào dưới `tests/e2e`, `tools/`, `src/components` hay màn của `src/modules/listings`. Chưa chạy lại
ca nào: vòng đã không đạt vì lý do ở trên.
