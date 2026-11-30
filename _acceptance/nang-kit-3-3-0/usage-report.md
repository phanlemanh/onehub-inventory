### S4 round 1 — wf_6bc18ac5-0f8 (21 agent, 82,013 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 20 | 12,747 | 40 | 1,404,745 | 184 |
| review:measurement | claude-opus-5-5 | 14 | 12,069 | 28 | 885,717 | 158 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 8,857 | 6 | 85,689 | 230 |
| synthesize:report | claude-sonnet-5-5 | 2 | 7,756 | 4 | 43,595 | 48 |
| review:conventions | claude-opus-5-5 | 17 | 7,701 | 34 | 1,011,598 | 123 |
| machine:node --test _acceptance/nang-kit-3-3-0/r | claude-haiku-5-5 | 6 | 6,541 | 12 | 182,231 | 352 |
| machine:make check | claude-haiku-5-5 | 4 | 3,931 | 8 | 101,427 | 207 |
| triage | claude-sonnet-5-5 | 2 | 3,295 | 4 | 30,989 | 26 |
| machine:node _acceptance/nang-kit-3-3-0/rang/sig | claude-haiku-5-5 | 4 | 3,052 | 8 | 105,137 | 141 |
| machine:node _acceptance/nang-kit-3-3-0/rang/gat | claude-haiku-5-5 | 4 | 2,868 | 8 | 105,010 | 178 |
| machine:node _acceptance/nang-kit-3-3-0/rang/gat | claude-haiku-5-5 | 3 | 2,155 | 6 | 68,585 | 50 |
| machine:node _acceptance/nang-kit-3-3-0/rang/ci- | claude-haiku-5-5 | 3 | 2,143 | 6 | 68,649 | 13 |
| machine:node _acceptance/nang-kit-3-3-0/rang/kie | claude-haiku-5-5 | 3 | 1,969 | 6 | 68,524 | 17 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 4 | 1,580 | 8 | 72,138 | 648 |
| refute:signed-cards.mjs | claude-sonnet-5-5 | 2 | 1,203 | 4 | 26,745 | 12 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,103 | 4 | 31,106 | 11 |
| machine:node _acceptance/nang-kit-3-3-0/rang/kit | claude-haiku-5-5 | 2 | 834 | 4 | 31,153 | 7 |
| machine:node _acceptance/nang-kit-3-3-0/rang/ci- | claude-haiku-5-5 | 2 | 640 | 4 | 31,153 | 6 |
| machine:node _acceptance/nang-kit-3-3-0/rang/tag | claude-haiku-5-5 | 2 | 639 | 4 | 31,150 | 7 |
| machine:node _acceptance/nang-kit-3-3-0/rang/set | claude-haiku-5-5 | 2 | 556 | 4 | 31,149 | 6 |
| capture:provenance | claude-sonnet-5-5 | 2 | 374 | 4 | 26,407 | 6 |


wall: 958s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 8,857 | 85,689 | 230 | 21:22:59 | 21:26:49 |
| machine | 13 | 28,011 | 927,412 | 867 | 21:22:59 | 21:37:26 |
| review | 3 | 32,517 | 3,302,060 | 186 | 21:23:06 | 21:26:12 |
| triage | 1 | 3,295 | 30,989 | 26 | 21:37:26 | 21:37:52 |
| refute | 1 | 1,203 | 26,745 | 12 | 21:37:52 | 21:38:04 |
| capture | 1 | 374 | 26,407 | 6 | 21:38:04 | 21:38:09 |
| synthesize | 1 | 7,756 | 43,595 | 48 | 21:38:09 | 21:38:57 |

- **claude-opus-5-5**: 3 agent · 51 calls · out 32,517 · in 102 · cache_read 3,302,060 · cache_create 279,959
- **claude-sonnet-5-5**: 5 agent · 11 calls · out 21,485 · in 22 · cache_read 213,425 · cache_create 215,408
- **claude-haiku-5-5**: 13 agent · 41 calls · out 28,011 · in 82 · cache_read 927,412 · cache_create 459,651

### S4 round 2 — wf_7151fa3c-1e9 (21 agent, 77,244 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:conventions | claude-opus-5-5 | 19 | 9,770 | 38 | 910,469 | 285 |
| review:bugs | claude-opus-5-5 | 18 | 9,527 | 36 | 825,525 | 298 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 8,909 | 6 | 85,624 | 242 |
| machine:node --test _acceptance/nang-kit-3-3-0/r | claude-haiku-5-5 | 7 | 7,791 | 14 | 222,780 | 483 |
| synthesize:report | claude-sonnet-5-5 | 2 | 7,235 | 4 | 41,456 | 44 |
| review:measurement | claude-opus-5-5 | 6 | 5,500 | 12 | 225,251 | 69 |
| machine:node _acceptance/nang-kit-3-3-0/rang/gat | claude-haiku-5-5 | 5 | 4,125 | 10 | 142,899 | 228 |
| machine:make check | claude-haiku-5-5 | 5 | 3,918 | 10 | 139,089 | 270 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 4 | 3,761 | 8 | 70,944 | 655 |
| machine:node _acceptance/nang-kit-3-3-0/rang/sig | claude-haiku-5-5 | 4 | 3,198 | 8 | 105,277 | 173 |
| machine:node _acceptance/nang-kit-3-3-0/rang/ci- | claude-haiku-5-5 | 3 | 2,295 | 6 | 68,650 | 14 |
| triage | claude-sonnet-5-5 | 2 | 2,196 | 4 | 30,343 | 18 |
| machine:node _acceptance/nang-kit-3-3-0/rang/gat | claude-haiku-5-5 | 3 | 2,179 | 6 | 68,665 | 44 |
| machine:node _acceptance/nang-kit-3-3-0/rang/kie | claude-haiku-5-5 | 3 | 2,093 | 6 | 68,653 | 17 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,121 | 4 | 31,109 | 22 |
| refute:signed-cards.mjs | claude-sonnet-5-5 | 2 | 873 | 4 | 26,606 | 9 |
| machine:node _acceptance/nang-kit-3-3-0/rang/kit | claude-haiku-5-5 | 2 | 671 | 4 | 31,156 | 6 |
| machine:node _acceptance/nang-kit-3-3-0/rang/ci- | claude-haiku-5-5 | 2 | 579 | 4 | 31,156 | 6 |
| machine:node _acceptance/nang-kit-3-3-0/rang/tag | claude-haiku-5-5 | 2 | 573 | 4 | 31,153 | 7 |
| machine:node _acceptance/nang-kit-3-3-0/rang/set | claude-haiku-5-5 | 2 | 557 | 4 | 31,152 | 5 |
| capture:provenance | claude-sonnet-5-5 | 2 | 373 | 4 | 26,410 | 6 |


wall: 1025s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 8,909 | 85,624 | 242 | 22:56:00 | 23:00:02 |
| machine | 13 | 32,861 | 1,042,683 | 948 | 22:56:00 | 23:11:48 |
| review | 3 | 24,797 | 1,961,245 | 300 | 22:56:06 | 23:01:06 |
| triage | 1 | 2,196 | 30,343 | 18 | 23:11:48 | 23:12:06 |
| refute | 1 | 873 | 26,606 | 9 | 23:12:06 | 23:12:15 |
| capture | 1 | 373 | 26,410 | 6 | 23:12:15 | 23:12:20 |
| synthesize | 1 | 7,235 | 41,456 | 44 | 23:12:20 | 23:13:05 |

- **claude-opus-5-5**: 3 agent · 43 calls · out 24,797 · in 86 · cache_read 1,961,245 · cache_create 185,297
- **claude-sonnet-5-5**: 5 agent · 11 calls · out 19,586 · in 22 · cache_read 210,439 · cache_create 212,507
- **claude-haiku-5-5**: 13 agent · 44 calls · out 32,861 · in 88 · cache_read 1,042,683 · cache_create 460,552

### S4 round 3 — wf_673ecec1-060 (19 agent, 68,625 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 22 | 17,268 | 44 | 1,941,479 | 237 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 8,875 | 6 | 85,799 | 230 |
| machine:node --test _acceptance/nang-kit-3-3-0/r | claude-haiku-5-5 | 6 | 6,590 | 12 | 182,540 | 381 |
| synthesize:report | claude-sonnet-5-5 | 2 | 5,457 | 4 | 38,371 | 32 |
| review:measurement | claude-opus-5-5 | 7 | 5,125 | 14 | 283,155 | 69 |
| machine:make check | claude-haiku-5-5 | 4 | 4,136 | 8 | 101,824 | 210 |
| machine:node _acceptance/nang-kit-3-3-0/rang/gat | claude-haiku-5-5 | 4 | 3,362 | 8 | 105,503 | 186 |
| machine:node _acceptance/nang-kit-3-3-0/rang/sig | claude-haiku-5-5 | 4 | 3,173 | 8 | 105,388 | 147 |
| review:conventions | claude-opus-5-5 | 10 | 2,944 | 20 | 356,231 | 404 |
| machine:node _acceptance/nang-kit-3-3-0/rang/kie | claude-haiku-5-5 | 3 | 2,160 | 6 | 68,784 | 18 |
| machine:node _acceptance/nang-kit-3-3-0/rang/gat | claude-haiku-5-5 | 3 | 2,121 | 6 | 68,758 | 40 |
| machine:node _acceptance/nang-kit-3-3-0/rang/ci- | claude-haiku-5-5 | 3 | 2,050 | 6 | 68,707 | 14 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 4 | 1,561 | 8 | 71,654 | 669 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,026 | 4 | 31,163 | 13 |
| machine:node _acceptance/nang-kit-3-3-0/rang/kit | claude-haiku-5-5 | 2 | 692 | 4 | 31,210 | 7 |
| machine:node _acceptance/nang-kit-3-3-0/rang/tag | claude-haiku-5-5 | 2 | 663 | 4 | 31,207 | 8 |
| machine:node _acceptance/nang-kit-3-3-0/rang/set | claude-haiku-5-5 | 2 | 533 | 4 | 31,206 | 7 |
| machine:node _acceptance/nang-kit-3-3-0/rang/ci- | claude-haiku-5-5 | 2 | 509 | 4 | 31,210 | 6 |
| capture:provenance | claude-sonnet-5-5 | 2 | 380 | 4 | 26,464 | 5 |


wall: 930s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 8,875 | 85,799 | 230 | 03:11:46 | 03:15:36 |
| machine | 13 | 28,576 | 929,154 | 892 | 03:11:46 | 03:26:38 |
| review | 3 | 25,337 | 2,580,865 | 404 | 03:11:53 | 03:18:37 |
| capture | 1 | 380 | 26,464 | 5 | 03:26:38 | 03:26:44 |
| synthesize | 1 | 5,457 | 38,371 | 32 | 03:26:44 | 03:27:15 |

- **claude-opus-5-5**: 3 agent · 39 calls · out 25,337 · in 78 · cache_read 2,580,865 · cache_create 290,089
- **claude-sonnet-5-5**: 3 agent · 7 calls · out 14,712 · in 14 · cache_read 150,634 · cache_create 133,009
- **claude-haiku-5-5**: 13 agent · 41 calls · out 28,576 · in 82 · cache_read 929,154 · cache_create 458,975

