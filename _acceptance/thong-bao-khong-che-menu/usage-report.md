### S4 round 1 — wf_74d0dc09-991 (18 agent, 95,674 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 16 | 15,053 | 32 | 429,685 | 1398 |
| machine:bash _acceptance/thong-bao-khong-che-men | claude-haiku-5-5 | 11 | 11,813 | 22 | 249,237 | 892 |
| synthesize:report | claude-sonnet-5-6 | 5 | 11,678 | 10 | 185,988 | 66 |
| review:bugs | claude-opus-5-6 | 6 | 10,706 | 12 | 309,119 | 110 |
| review:measurement | claude-opus-5-6 | 6 | 10,489 | 12 | 276,554 | 102 |
| review:conventions | claude-opus-5-6 | 8 | 7,752 | 16 | 534,566 | 76 |
| triage | claude-sonnet-5-6 | 2 | 6,093 | 4 | 19,889 | 36 |
| baseline:diffBase | claude-sonnet-5-6 | 3 | 4,804 | 6 | 44,350 | 32 |
| refute:kiem-diff.mjs | claude-sonnet-5-6 | 5 | 2,726 | 10 | 96,168 | 21 |
| refute:kiem-diff.mjs | claude-sonnet-5-6 | 5 | 2,355 | 10 | 95,059 | 18 |
| machine:bash _acceptance/thong-bao-khong-che-men | claude-haiku-5-5 | 3 | 2,262 | 6 | 38,445 | 36 |
| refute:chay.sh | claude-sonnet-5-6 | 3 | 2,220 | 6 | 38,700 | 18 |
| machine:bash _acceptance/thong-bao-khong-che-men | claude-haiku-5-5 | 3 | 2,103 | 6 | 38,491 | 25 |
| refute:two-way.mjs | claude-sonnet-5-6 | 3 | 2,036 | 6 | 37,545 | 16 |
| machine:bash _acceptance/thong-bao-khong-che-men | claude-haiku-5-5 | 2 | 1,375 | 4 | 12,603 | 8 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,134 | 4 | 16,095 | 11 |
| machine:make check | claude-haiku-5-5 | 2 | 609 | 4 | 16,091 | 302 |
| capture:provenance | claude-sonnet-5-6 | 2 | 466 | 4 | 11,327 | 4 |


wall: 2802s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 4,804 | 44,350 | 32 | 02:56:24 | 02:56:56 |
| machine | 7 | 34,349 | 800,647 | 2674 | 02:56:24 | 03:40:58 |
| review | 3 | 28,947 | 1,120,239 | 111 | 02:56:24 | 02:58:15 |
| triage | 1 | 6,093 | 19,889 | 36 | 03:40:58 | 03:41:34 |
| refute | 4 | 9,337 | 267,472 | 22 | 03:41:34 | 03:41:55 |
| capture | 1 | 466 | 11,327 | 4 | 03:41:55 | 03:42:00 |
| synthesize | 1 | 11,678 | 185,988 | 66 | 03:42:00 | 03:43:06 |

- **claude-haiku-5-5**: 7 agent · 39 calls · out 34,349 · in 78 · cache_read 800,647 · cache_create 158,336
- **claude-sonnet-5-6**: 8 agent · 28 calls · out 32,378 · in 56 · cache_read 529,026 · cache_create 262,589
- **claude-opus-5-6**: 3 agent · 20 calls · out 28,947 · in 40 · cache_read 1,120,239 · cache_create 287,998

