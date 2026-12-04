### S4 round 1 — wf_bc5ef9a2-368 (25 agent, 103,135 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:conventions | claude-opus-5-5 | 17 | 12,158 | 34 | 1,000,187 | 127 |
| review:measurement | claude-opus-5-5 | 6 | 11,536 | 12 | 277,881 | 113 |
| machine:node --test _acceptance/nang-kit-3-4-0/r | claude-haiku-5-5 | 10 | 10,258 | 20 | 226,456 | 772 |
| review:bugs | claude-opus-5-5 | 11 | 10,177 | 22 | 704,716 | 106 |
| synthesize:report | claude-sonnet-5-5 | 2 | 10,056 | 4 | 37,106 | 57 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 9,897 | 6 | 67,231 | 241 |
| machine:make check | claude-haiku-5-5 | 5 | 5,123 | 10 | 90,677 | 297 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 6 | 4,591 | 12 | 90,541 | 858 |
| triage | claude-sonnet-5-5 | 2 | 4,585 | 4 | 21,799 | 31 |
| machine:node _acceptance/nang-kit-3-4-0/rang/sig | claude-haiku-5-5 | 5 | 4,357 | 10 | 91,027 | 264 |
| machine:node _acceptance/nang-kit-3-4-0/rang/gat | claude-haiku-5-5 | 5 | 3,989 | 10 | 90,500 | 307 |
| machine:node _acceptance/nang-kit-3-4-0/rang/gat | claude-haiku-5-5 | 4 | 3,115 | 8 | 66,454 | 128 |
| machine:node _acceptance/nang-kit-3-4-0/rang/ci- | claude-haiku-5-5 | 3 | 2,104 | 6 | 43,346 | 11 |
| machine:node _acceptance/nang-kit-3-4-0/rang/kie | claude-haiku-5-5 | 3 | 2,011 | 6 | 43,389 | 23 |
| machine:node _acceptance/nang-kit-3-4-0/rang/key | claude-haiku-5-5 | 5 | 1,709 | 10 | 79,665 | 13 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,107 | 4 | 19,393 | 20 |
| refute:kit.mjs | claude-sonnet-5-5 | 3 | 1,054 | 6 | 38,612 | 12 |
| refute:kit.mjs | claude-sonnet-5-5 | 3 | 1,021 | 6 | 39,356 | 14 |
| refute:kiem-ban-cai.mjs | claude-sonnet-5-5 | 3 | 912 | 6 | 36,468 | 13 |
| machine:node _acceptance/nang-kit-3-4-0/rang/kit | claude-haiku-5-5 | 2 | 761 | 4 | 19,440 | 6 |
| machine:node _acceptance/nang-kit-3-4-0/rang/key | claude-haiku-5-5 | 2 | 607 | 4 | 19,438 | 5 |
| machine:node _acceptance/nang-kit-3-4-0/rang/tag | claude-haiku-5-5 | 2 | 576 | 4 | 19,437 | 6 |
| machine:node _acceptance/nang-kit-3-4-0/rang/set | claude-haiku-5-5 | 2 | 572 | 4 | 19,436 | 4 |
| machine:node _acceptance/nang-kit-3-4-0/rang/ci- | claude-haiku-5-5 | 2 | 518 | 4 | 19,440 | 6 |
| capture:provenance | claude-sonnet-5-5 | 2 | 341 | 4 | 14,800 | 4 |


wall: 1284s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 15 | 41,398 | 938,639 | 1176 | 04:50:13 | 05:09:49 |
| baseline | 1 | 9,897 | 67,231 | 241 | 04:50:13 | 04:54:14 |
| review | 3 | 33,871 | 1,982,784 | 127 | 04:50:21 | 04:52:28 |
| triage | 1 | 4,585 | 21,799 | 31 | 05:09:49 | 05:10:20 |
| refute | 3 | 2,987 | 114,436 | 15 | 05:10:21 | 05:10:36 |
| capture | 1 | 341 | 14,800 | 4 | 05:10:36 | 05:10:40 |
| synthesize | 1 | 10,056 | 37,106 | 57 | 05:10:40 | 05:11:37 |

- **claude-opus-5-5**: 3 agent · 34 calls · out 33,871 · in 68 · cache_read 1,982,784 · cache_create 281,260
- **claude-haiku-5-5**: 15 agent · 58 calls · out 41,398 · in 116 · cache_read 938,639 · cache_create 309,068
- **claude-sonnet-5-5**: 7 agent · 18 calls · out 27,866 · in 36 · cache_read 255,372 · cache_create 196,628
### S4 round 2 — wf_0c7d919d-bde (22 agent, 72,623 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:node --test _acceptance/nang-kit-3-4-0/r | claude-haiku-5-5 | 10 | 10,894 | 20 | 229,480 | 809 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 9,916 | 6 | 63,754 | 232 |
| synthesize:report | claude-sonnet-5-5 | 2 | 7,244 | 4 | 32,587 | 44 |
| review:bugs | claude-opus-5-5 | 10 | 7,039 | 20 | 307,201 | 78 |
| review:conventions | claude-opus-5-5 | 8 | 5,349 | 16 | 219,270 | 59 |
| machine:make check | claude-haiku-5-5 | 5 | 5,049 | 10 | 87,457 | 251 |
| machine:node _acceptance/nang-kit-3-4-0/rang/gat | claude-haiku-5-5 | 5 | 4,275 | 10 | 90,923 | 290 |
| review:measurement | claude-opus-5-5 | 5 | 3,890 | 10 | 99,596 | 41 |
| machine:node _acceptance/nang-kit-3-4-0/rang/sig | claude-haiku-5-5 | 4 | 3,215 | 8 | 66,642 | 195 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 7 | 2,621 | 14 | 112,393 | 935 |
| machine:node _acceptance/nang-kit-3-4-0/rang/ci- | claude-haiku-5-5 | 3 | 2,084 | 6 | 43,483 | 11 |
| machine:node _acceptance/nang-kit-3-4-0/rang/kie | claude-haiku-5-5 | 3 | 2,073 | 6 | 43,457 | 19 |
| machine:node _acceptance/nang-kit-3-4-0/rang/gat | claude-haiku-5-5 | 3 | 1,991 | 6 | 43,332 | 42 |
| triage | claude-sonnet-5-5 | 2 | 1,798 | 4 | 18,447 | 13 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,100 | 4 | 19,404 | 10 |
| machine:node _acceptance/nang-kit-3-4-0/rang/kit | claude-haiku-5-5 | 2 | 785 | 4 | 19,451 | 8 |
| machine:node _acceptance/nang-kit-3-4-0/rang/key | claude-haiku-5-5 | 2 | 708 | 4 | 19,451 | 6 |
| machine:node _acceptance/nang-kit-3-4-0/rang/tag | claude-haiku-5-5 | 2 | 605 | 4 | 19,448 | 8 |
| machine:node _acceptance/nang-kit-3-4-0/rang/set | claude-haiku-5-5 | 2 | 599 | 4 | 19,447 | 6 |
| machine:node _acceptance/nang-kit-3-4-0/rang/key | claude-haiku-5-5 | 2 | 531 | 4 | 19,449 | 5 |
| machine:node _acceptance/nang-kit-3-4-0/rang/ci- | claude-haiku-5-5 | 2 | 517 | 4 | 19,451 | 6 |
| capture:provenance | claude-sonnet-5-5 | 2 | 340 | 4 | 14,811 | 4 |


wall: 1259s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 9,916 | 63,754 | 232 | 05:29:31 | 05:33:23 |
| machine | 15 | 37,047 | 853,268 | 1197 | 05:29:31 | 05:49:28 |
| review | 3 | 16,278 | 626,067 | 78 | 05:29:41 | 05:30:59 |
| triage | 1 | 1,798 | 18,447 | 14 | 05:49:28 | 05:49:42 |
| capture | 1 | 340 | 14,811 | 4 | 05:49:42 | 05:49:46 |
| synthesize | 1 | 7,244 | 32,587 | 45 | 05:49:46 | 05:50:30 |

- **claude-haiku-5-5**: 15 agent · 54 calls · out 37,047 · in 108 · cache_read 853,268 · cache_create 309,247
- **claude-sonnet-5-5**: 4 agent · 9 calls · out 19,298 · in 18 · cache_read 129,599 · cache_create 129,222
- **claude-opus-5-5**: 3 agent · 23 calls · out 16,278 · in 46 · cache_read 626,067 · cache_create 138,221
