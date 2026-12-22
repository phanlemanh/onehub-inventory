# Chiều đỏ của các phép đo NT-D

Mỗi dòng dưới là một chỗ cố ý làm hỏng mã (`rang/pha.json`). Bộ thử `rang/hai-chieu.mjs` làm hỏng đúng chỗ ấy trong một bản chép của
kho, chạy phép đo, đòi phép đo đỏ và nói đúng câu đã ghi; trả mã về thì phép đo xanh lại. Chạy trên Mini M6-01, 22/12.

- 52 chỗ ở mã `9ce023357`, xong lúc 10:22Z: 52 đỏ đúng câu, 11 phép đo xanh lại.
- E9 chạy lại ở mã `759659712`, 11:03Z, thêm một chỗ phá mới: 6 đỏ đúng câu, xanh lại.
- E11 và E12 ở mã `759659712`, 11:05Z: 4 chỗ đỏ đúng câu; E12 xanh lại trên mã nguyên. Với E11, nhóm ca cách ly nói câu đỏ
  ở bước đầu và xanh lại; trọn bài cơ sở dữ liệu trên mã nguyên xanh ở lượt thử cuối cùng ngày.
- Hai ca cũ của DT-5 và chỗ phá điều kiện ghi: `ca-cu-dt-5.md`.

## E1

```text
one project with three subdivisions still asked
initials «SM» settled without a question
settled «Khu đô thị Sông Mẫu» though the title row says another
sheet «B» lost to the file name
work area beat the file name
project guessed from nothing
a formula's error was read as a word of the file
a formula's error was filled in like an empty cell
```

## E2

```text
unanswered guess was sent as settled
1 write before apply, expected 0
preview call carries no context
project row is not the shared project field
```

## E3

```text
row 201 has no project
batch 2 wrote with another context
blank context wrote kind
```

## E4

```text
a later import wiped what an earlier one said
undo removed a work area another import still uses
an import that finished at the same time failed
work area kept from an unfinished import
undone import still guessed
guessed Sông, the last import chose Đồi
```

## E5

```text
row 0 with a price became a group
group row 0 made a unit
row 4 kept the project of the group above
row 2 lost its project at a subdivision row
a note row ended the group
lost the kind of the first group row
```

## E6

```text
unit LK05-12 moved to another project
of sheet «Đồi Mẫu» has project
row 201 lost the group of row 190
two open listings on one unit after an import
a unit without a listing was held back
two open listings on one unit from two passes at once
two open listings on one unit after an add by hand
two open listings on one unit after a record is saved
an assignment did not wait for the pass
a formula's error became a name
```

## E7

```text
cell «980tr» read as billions
price computed from the area
```

## E8

```text
company cell «Biệt thự» overwritten without an answer
stories written before «Lấy»
formula error taken as an empty cell
direction supplemented
the company's «Biệt thự», not answered, was not written as said
```

## E9

```text
filled project reads as from the file
catalog value hidden by a supplemented one
answered stories replaced by the catalog
catalog value copied into the listing
edited value still says supplemented
a source moved a value the machine never supplies
```

## E10

```text
the model input changed with the context
```

## E11

```text
company_work_areas: row security not forced
company B guessed from company A
```

## E12

```text
project of LK01-01 reads —, expected Khu đô thị Sông Mẫu
phân khu of LK01-01 reads —, expected Khu Bến Thuyền
```

## E17

```text
price per square metre written as a whole price
row 201 price written as billions, expected millions
```
