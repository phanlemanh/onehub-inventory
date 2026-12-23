### S4 round 1 — wf_b1a4c821-28e (16 agent, 90,878 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 15 | 15,833 | 30 | 764,987 | 1305 |
| machine:bash _acceptance/bai-man-sinh-chay-song- | claude-haiku-5-5 | 15 | 15,765 | 30 | 744,024 | 1288 |
| review:conventions | claude-opus-5-6 | 6 | 11,972 | 12 | 481,453 | 121 |
| synthesize:report | claude-sonnet-5-6 | 4 | 11,147 | 8 | 191,411 | 68 |
| review:measurement | claude-opus-5-6 | 6 | 10,762 | 12 | 379,943 | 105 |
| review:bugs | claude-opus-5-6 | 6 | 9,965 | 12 | 404,570 | 265 |
| baseline:diffBase | claude-sonnet-5-6 | 3 | 6,030 | 6 | 97,139 | 44 |
| triage | claude-sonnet-5-6 | 2 | 2,925 | 4 | 40,022 | 19 |
| machine:bash _acceptance/bai-man-sinh-chay-song- | claude-haiku-5-5 | 2 | 1,327 | 4 | 39,305 | 13 |
| machine:bash _acceptance/bai-man-sinh-chay-song- | claude-haiku-5-5 | 2 | 1,039 | 4 | 39,305 | 55 |
| machine:bash _acceptance/bai-man-sinh-chay-song- | claude-haiku-5-5 | 2 | 903 | 4 | 39,305 | 54 |
| machine:bash _acceptance/bai-man-sinh-chay-song- | claude-haiku-5-5 | 2 | 819 | 4 | 39,305 | 8 |
| machine:npm run build | claude-haiku-5-5 | 2 | 787 | 4 | 39,257 | 17 |
| machine:bash _acceptance/bai-man-sinh-chay-song- | claude-haiku-5-5 | 2 | 642 | 4 | 35,769 | 60 |
| machine:make check | claude-haiku-5-5 | 2 | 501 | 4 | 3,536 | 531 |
| capture:provenance | claude-sonnet-5-6 | 2 | 461 | 4 | 34,511 | 6 |


wall: 3295s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 6,030 | 97,139 | 44 | 06:19:55 | 06:20:39 |
| machine | 9 | 37,616 | 1,744,793 | 3201 | 06:19:55 | 07:13:17 |
| review | 3 | 32,699 | 1,265,966 | 267 | 06:19:55 | 06:24:22 |
| triage | 1 | 2,925 | 40,022 | 19 | 07:13:17 | 07:13:36 |
| capture | 1 | 461 | 34,511 | 6 | 07:13:36 | 07:13:42 |
| synthesize | 1 | 11,147 | 191,411 | 68 | 07:13:42 | 07:14:50 |

- **claude-haiku-5-5**: 9 agent · 44 calls · out 37,616 · in 88 · cache_read 1,744,793 · cache_create 451,489
- **claude-opus-5-6**: 3 agent · 18 calls · out 32,699 · in 36 · cache_read 1,265,966 · cache_create 358,811
- **claude-sonnet-5-6**: 4 agent · 11 calls · out 20,563 · in 22 · cache_read 363,083 · cache_create 267,446
### S4 round 2 — wf_0548e25a-a3e (15 agent, 60,468 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 15 | 14,509 | 30 | 759,750 | 1382 |
| machine:bash _acceptance/bai-man-sinh-chay-song- | claude-haiku-5-5 | 13 | 13,543 | 26 | 627,310 | 1129 |
| synthesize:report | claude-sonnet-5-6 | 8 | 9,189 | 16 | 639,162 | 61 |
| review:measurement | claude-opus-5-6 | 4 | 6,714 | 8 | 241,711 | 71 |
| review:bugs | claude-opus-5-6 | 5 | 5,953 | 10 | 329,785 | 74 |
| review:conventions | claude-opus-5-6 | 3 | 2,223 | 6 | 113,235 | 31 |
| triage | claude-sonnet-5-6 | 2 | 2,118 | 4 | 37,962 | 14 |
| machine:bash _acceptance/bai-man-sinh-chay-song- | claude-haiku-5-5 | 2 | 1,328 | 4 | 39,289 | 17 |
| machine:bash _acceptance/bai-man-sinh-chay-song- | claude-haiku-5-5 | 2 | 970 | 4 | 35,753 | 95 |
| machine:bash _acceptance/bai-man-sinh-chay-song- | claude-haiku-5-5 | 2 | 966 | 4 | 39,289 | 85 |
| machine:bash _acceptance/bai-man-sinh-chay-song- | claude-haiku-5-5 | 2 | 665 | 4 | 39,289 | 9 |
| machine:make check | claude-haiku-5-5 | 2 | 642 | 4 | 3,536 | 316 |
| machine:bash _acceptance/bai-man-sinh-chay-song- | claude-haiku-5-5 | 2 | 633 | 4 | 39,289 | 84 |
| machine:npm run build | claude-haiku-5-5 | 2 | 623 | 4 | 39,312 | 29 |
| capture:provenance | claude-sonnet-5-6 | 2 | 392 | 4 | 34,495 | 5 |


wall: 3032s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 9 | 33,879 | 1,622,817 | 2952 | 08:12:08 | 09:01:20 |
| review | 3 | 14,890 | 684,731 | 76 | 08:12:08 | 08:13:24 |
| triage | 1 | 2,118 | 37,962 | 14 | 09:01:20 | 09:01:34 |
| capture | 1 | 392 | 34,495 | 5 | 09:01:34 | 09:01:39 |
| synthesize | 1 | 9,189 | 639,162 | 61 | 09:01:39 | 09:02:40 |

- **claude-haiku-5-5**: 9 agent · 42 calls · out 33,879 · in 84 · cache_read 1,622,817 · cache_create 449,421
- **claude-sonnet-5-6**: 3 agent · 12 calls · out 11,699 · in 24 · cache_read 711,619 · cache_create 208,487
- **claude-opus-5-6**: 3 agent · 12 calls · out 14,890 · in 24 · cache_read 684,731 · cache_create 324,493
