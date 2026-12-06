### S4 round 1 — wf_e3412cd2-d4b (18 agent, 45,676 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| baseline:diffBase | claude-sonnet-5-5 | 3 | 6,326 | 6 | 45,424 | 33 |
| review:conventions | claude-opus-5-5 | 16 | 6,317 | 34 | 442,053 | 67 |
| synthesize:report | claude-sonnet-5-5 | 2 | 6,025 | 4 | 23,711 | 35 |
| review:bugs | claude-opus-5-5 | 9 | 5,406 | 18 | 281,912 | 56 |
| review:measurement | claude-opus-5-5 | 4 | 5,282 | 8 | 67,597 | 53 |
| machine:node --test _acceptance/autonomy-proof-g | claude-haiku-5-5 | 4 | 3,583 | 8 | 53,173 | 186 |
| triage | claude-sonnet-5-5 | 2 | 2,752 | 4 | 15,129 | 20 |
| machine:node _acceptance/autonomy-proof-gate/ran | claude-haiku-5-5 | 3 | 2,018 | 6 | 34,760 | 76 |
| machine:make check | claude-haiku-5-5 | 2 | 1,591 | 4 | 12,223 | 159 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 4 | 1,354 | 8 | 35,057 | 660 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,088 | 4 | 15,608 | 9 |
| refute:change-set.mjs | claude-sonnet-5-5 | 4 | 913 | 8 | 41,511 | 10 |
| machine:node _acceptance/autonomy-proof-gate/ran | claude-haiku-5-5 | 2 | 595 | 4 | 15,648 | 12 |
| machine:node _acceptance/autonomy-proof-gate/ran | claude-haiku-5-5 | 2 | 577 | 4 | 15,652 | 8 |
| machine:node _acceptance/autonomy-proof-gate/ran | claude-haiku-5-5 | 2 | 565 | 4 | 15,649 | 7 |
| machine:node _acceptance/autonomy-proof-gate/ran | claude-haiku-5-5 | 2 | 507 | 4 | 15,649 | 6 |
| machine:node _acceptance/autonomy-proof-gate/ran | claude-haiku-5-5 | 2 | 479 | 4 | 15,648 | 5 |
| capture:provenance | claude-sonnet-5-5 | 2 | 298 | 4 | 10,995 | 4 |


wall: 897s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 6,326 | 45,424 | 33 | 08:25:11 | 08:25:44 |
| review | 3 | 17,005 | 791,562 | 67 | 08:25:11 | 08:26:18 |
| machine | 10 | 12,357 | 229,067 | 828 | 08:25:11 | 08:38:59 |
| triage | 1 | 2,752 | 15,129 | 20 | 08:38:59 | 08:39:19 |
| refute | 1 | 913 | 41,511 | 10 | 08:39:19 | 08:39:29 |
| capture | 1 | 298 | 10,995 | 4 | 08:39:29 | 08:39:33 |
| synthesize | 1 | 6,025 | 23,711 | 35 | 08:39:33 | 08:40:08 |

- **claude-sonnet-5-5**: 5 agent · 13 calls · out 16,314 · in 26 · cache_read 136,770 · cache_create 114,934
- **claude-opus-5-5**: 3 agent · 29 calls · out 17,005 · in 60 · cache_read 791,562 · cache_create 127,127
- **claude-haiku-5-5**: 10 agent · 25 calls · out 12,357 · in 50 · cache_read 229,067 · cache_create 147,257

### S4 round 2 — wf_97e546d9-e6d (12 agent, 22,352 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| synthesize:report | claude-sonnet-5-5 | 4 | 4,080 | 8 | 83,832 | 29 |
| machine:node --test _acceptance/autonomy-proof-g | claude-haiku-5-5 | 4 | 3,572 | 8 | 53,233 | 188 |
| review:measurement | claude-opus-5-5 | 6 | 3,510 | 12 | 99,872 | 38 |
| review:bugs | claude-opus-5-5 | 10 | 3,038 | 20 | 198,164 | 57 |
| review:conventions | claude-opus-5-5 | 8 | 2,068 | 16 | 164,877 | 23 |
| machine:make check | claude-haiku-5-5 | 2 | 1,512 | 4 | 15,607 | 148 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 4 | 1,279 | 8 | 35,156 | 663 |
| machine:npm run build | claude-haiku-5-5 | 2 | 957 | 4 | 15,611 | 8 |
| triage | claude-sonnet-5-5 | 2 | 823 | 4 | 13,238 | 8 |
| machine:node _acceptance/autonomy-proof-gate/ran | claude-haiku-5-5 | 2 | 618 | 4 | 15,652 | 7 |
| machine:node _acceptance/autonomy-proof-gate/ran | claude-haiku-5-5 | 2 | 594 | 4 | 15,651 | 5 |
| capture:provenance | claude-sonnet-5-5 | 2 | 301 | 4 | 10,998 | 4 |


wall: 860s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 6 | 8,532 | 150,910 | 819 | 08:43:38 | 08:57:17 |
| review | 3 | 8,616 | 462,913 | 58 | 08:43:38 | 08:44:36 |
| triage | 1 | 823 | 13,238 | 8 | 08:57:17 | 08:57:25 |
| capture | 1 | 301 | 10,998 | 4 | 08:57:25 | 08:57:29 |
| synthesize | 1 | 4,080 | 83,832 | 29 | 08:57:29 | 08:57:58 |

- **claude-sonnet-5-5**: 3 agent · 8 calls · out 5,204 · in 16 · cache_read 108,068 · cache_create 74,709
- **claude-haiku-5-5**: 6 agent · 16 calls · out 8,532 · in 32 · cache_read 150,910 · cache_create 93,367
- **claude-opus-5-5**: 3 agent · 24 calls · out 8,616 · in 48 · cache_read 462,913 · cache_create 82,698

