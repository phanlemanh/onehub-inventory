# Mười hai điều khẳng định đổi trong bài cũ

Danh sách, câu cũ, câu mới và lý do ở mục «Bài cũ phải đổi» của `contract.md`, chủ kho duyệt ngày 22/12/2026. Tệp này ghi đúng từng dòng
đổi để `doi-chieu.mjs` so; thêm, bớt hay sửa một dòng ngoài đây là đỏ.

### `tests/nhap-tep-qua-nhieu-dong.test.ts`

Điều 1, 2 (ca 13), điều 3–7 (ca 3, 4, 8, 12, 14).

```diff
-      ).toEqual(TOO_MANY);
+      ).toEqual({ ...TOO_MANY, long: [{ name: "Bảng hàng", rows: 50_000, exact: false }] });
-      expect(await read(bytes, "rat-nhieu.xlsx")).toEqual(TOO_MANY);
+      expect(await read(bytes, "rat-nhieu.xlsx")).toEqual({
+        ...TOO_MANY,
+        long: [{ name: "Bảng hàng", rows: 50_000, exact: false }],
+      });
-    ).toEqual(TOO_MANY);
+    ).toEqual({ ...TOO_MANY, long: [{ name: "Bảng hàng", rows: 5_001, exact: true }] });
-      expect(await read(bytes, "hai-trang.xlsx")).toEqual(TOO_MANY);
+      expect(await read(bytes, "hai-trang.xlsx")).toEqual({
+        ...TOO_MANY,
+        long: [{ name: "Bảng hàng", rows: 50_000, exact: false }],
+      });
-      expect(await read(bigFirst, "thu-tu.xlsx")).toEqual(TOO_MANY);
-      expect(fullReads.n, "full reader called for a file past the limit").toBe(0);
+      const small = await read(bigFirst, "thu-tu.xlsx");
+      expect(small.ok && [small.sheet, small.rows.length]).toEqual(["Nhỏ", 3_000]);
+      expect(
+        [fullReads.n, small.ok && small.book?.[0]?.rows.length],
+        "full reader called once, with no row of the long sheet",
+      ).toEqual([1, 0]);
-      expect(await read(bytes, "tien-to.xlsx")).toEqual(TOO_MANY);
+      expect(await read(bytes, "tien-to.xlsx")).toEqual({
+        ...TOO_MANY,
+        long: [{ name: "Bảng hàng", rows: 50_000, exact: false }],
+      });
```

### `tests/nhap-tep-hinh-dang.test.ts`

Điều 8 (ca 5).

```diff
-    expect(t).toEqual({ ok: false, problem: "too-many-rows" });
+    expect(t).toEqual({
+      ok: false,
+      problem: "too-many-rows",
+      long: [
+        { name: "A", rows: 5001, exact: true },
+        { name: "B", rows: 6000, exact: true },
+      ],
+    });
```

### `tests/nhap-tep-hinh-dang-man.test.tsx`

Điều 9, 10 (ca trang quá 5.000 dòng cạnh trang nhỏ), điều 11 (ca mọi trang quá 5.000 dòng).

```diff
-    expect(big!.textContent).toBe(C.sheetOver("Lưu trữ"));
+    expect(big!.textContent).toBe("Lưu trữ · 6.000 dòng");
-    expect(big!.getAttribute("title")).toBe(C.sheetOverWhy);
+    expect(big!.getAttribute("aria-describedby")).toBe(
+      screen.getByText(
+        "Trang «Lưu trữ» không chọn được: mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.",
+      ).id,
+    );
-    expect(await screen.findByText(PROBLEM_WORDS["too-many-rows"])).toBeTruthy();
+    expect(
+      await screen.findByText(
+        "Trang «Lưu trữ» có 6.000 dòng, «Quỹ hàng» có 5.001 dòng, mỗi trang tối đa 5.000 dòng. Tách các trang này rồi nạp từng phần.",
+      ),
+    ).toBeTruthy();
```

### `tests/e2e-db/nhap-excel.spec.ts`

Điều 12 (lượt tệp .xlsx; lượt .csv giữ câu cũ).

```diff
-  const saysTooMany = async () => {
-    await expect(problem).toContainText(tooMany, { timeout: 5_000 });
+  const saysTooMany = async (words = tooMany) => {
+    await expect(problem).toContainText(words, { timeout: 5_000 });
-  await saysTooMany();
+  await saysTooMany(
+    "Trang «Bảng hàng» có hơn 50.000 dòng, mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.",
+  );
```
