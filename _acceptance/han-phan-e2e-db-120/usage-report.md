### S4 round 1 — wf_46aae302-91c (13 agent, 65,322 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 34 | 36,053 | 68 | 2,326,352 | 3369 |
| synthesize:report | claude-sonnet-5-6 | 3 | 5,733 | 6 | 110,807 | 45 |
| review:conventions | claude-opus-5-6 | 6 | 4,783 | 12 | 338,624 | 119 |
| baseline:diffBase | claude-sonnet-5-6 | 3 | 4,118 | 6 | 97,201 | 63 |
| review:measurement | claude-opus-5-6 | 4 | 3,905 | 10 | 182,864 | 105 |
| review:bugs | claude-opus-5-6 | 6 | 3,741 | 12 | 321,014 | 147 |
| machine:make check | claude-haiku-5-5 | 2 | 1,850 | 4 | 3,536 | 385 |
| triage | claude-sonnet-5-6 | 2 | 1,265 | 4 | 41,048 | 9 |
| machine:bash _acceptance/han-phan-e2e-db-120/ran | claude-haiku-5-5 | 2 | 996 | 4 | 42,442 | 16 |
| machine:bash _acceptance/han-phan-e2e-db-120/ran | claude-haiku-5-5 | 2 | 950 | 4 | 42,442 | 64 |
| machine:bash _acceptance/han-phan-e2e-db-120/ran | claude-haiku-5-5 | 2 | 762 | 4 | 42,442 | 10 |
| machine:npm run build | claude-haiku-5-5 | 2 | 668 | 4 | 42,467 | 24 |
| capture:provenance | claude-sonnet-5-6 | 2 | 498 | 4 | 37,782 | 8 |


wall: 3906s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 6 | 41,279 | 2,499,681 | 3844 | 11:09:09 | 12:13:13 |
| baseline | 1 | 4,118 | 97,201 | 63 | 11:09:09 | 11:10:13 |
| review | 3 | 12,429 | 842,502 | 149 | 11:09:09 | 11:11:39 |
| triage | 1 | 1,265 | 41,048 | 9 | 12:13:13 | 12:13:23 |
| capture | 1 | 498 | 37,782 | 8 | 12:13:23 | 12:13:31 |
| synthesize | 1 | 5,733 | 110,807 | 45 | 12:13:31 | 12:14:16 |

- **claude-haiku-5-5**: 6 agent · 44 calls · out 41,279 · in 88 · cache_read 2,499,681 · cache_create 350,460
- **claude-sonnet-5-6**: 4 agent · 10 calls · out 11,614 · in 20 · cache_read 286,838 · cache_create 218,538
- **claude-opus-5-6**: 3 agent · 16 calls · out 12,429 · in 34 · cache_read 842,502 · cache_create 253,573
### S4 round 2 — wf_f642d2fd-df4 (8 agent, 38,412 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 24 | 24,530 | 48 | 1,439,610 | 2289 |
| synthesize:report | claude-sonnet-5-6 | 4 | 6,017 | 8 | 185,056 | 40 |
| review:bugs | claude-opus-5-6 | 6 | 2,457 | 12 | 313,779 | 54 |
| machine:make check | claude-haiku-5-5 | 3 | 1,653 | 6 | 46,725 | 703 |
| review:conventions | claude-opus-5-6 | 4 | 1,543 | 8 | 161,197 | 20 |
| review:measurement | claude-opus-5-6 | 3 | 1,216 | 6 | 96,668 | 38 |
| capture:provenance | claude-sonnet-5-6 | 2 | 549 | 4 | 37,764 | 9 |
| machine:npm run build | claude-haiku-5-5 | 2 | 447 | 4 | 42,518 | 11 |


wall: 3053s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 3 | 26,630 | 1,528,853 | 3004 | 12:18:54 | 13:08:57 |
| review | 3 | 5,216 | 571,644 | 55 | 12:18:54 | 12:19:49 |
| capture | 1 | 549 | 37,764 | 9 | 13:08:57 | 13:09:06 |
| synthesize | 1 | 6,017 | 185,056 | 40 | 13:09:06 | 13:09:47 |

- **claude-haiku-5-5**: 3 agent · 29 calls · out 26,630 · in 58 · cache_read 1,528,853 · cache_create 208,471
- **claude-sonnet-5-6**: 2 agent · 6 calls · out 6,566 · in 12 · cache_read 222,820 · cache_create 126,789
- **claude-opus-5-6**: 3 agent · 13 calls · out 5,216 · in 26 · cache_read 571,644 · cache_create 203,239
