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
