### S4 round 1 — wf_01f31787-b97 (14 agent, 25,576 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| baseline:diffBase | claude-sonnet-5-5 | 3 | 4,168 | 6 | 50,028 | 27 |
| synthesize:report | claude-sonnet-5-5 | 2 | 3,614 | 4 | 25,599 | 22 |
| review:bugs | claude-opus-5-5 | 7 | 2,785 | 16 | 206,552 | 31 |
| review:measurement | claude-opus-5-5 | 3 | 2,614 | 6 | 50,538 | 27 |
| ui:E3 | claude-sonnet-5-5 | 4 | 2,114 | 8 | 220,567 | 15 |
| machine:bash _acceptance/dang-nhap-bao-thieu-ma- | claude-haiku-5-5 | 2 | 2,068 | 4 | 20,441 | 11 |
| review:conventions | claude-opus-5-5 | 6 | 2,004 | 12 | 144,710 | 21 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 3 | 1,481 | 6 | 25,779 | 690 |
| machine:bash _acceptance/dang-nhap-bao-thieu-ma- | claude-haiku-5-5 | 2 | 1,305 | 4 | 20,441 | 22 |
| machine:npm run build | claude-haiku-5-5 | 2 | 975 | 4 | 21,350 | 16 |
| machine:R="${CLAUDE_PLUGIN_ROOT:-$(node tools/ki | claude-haiku-5-5 | 2 | 864 | 4 | 20,476 | 7 |
| triage | claude-sonnet-5-5 | 2 | 775 | 4 | 19,108 | 7 |
| machine:make check | claude-haiku-5-5 | 2 | 466 | 4 | 16,885 | 178 |
| capture:provenance | claude-sonnet-5-5 | 2 | 343 | 4 | 16,639 | 4 |


wall: 918s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 4,168 | 50,028 | 27 | 07:34:12 | 07:34:39 |
| review | 3 | 7,403 | 401,800 | 32 | 07:34:12 | 07:34:44 |
| ui | 1 | 2,114 | 220,567 | 16 | 07:34:12 | 07:34:27 |
| machine | 6 | 7,159 | 125,372 | 885 | 07:34:12 | 07:48:57 |
| triage | 1 | 775 | 19,108 | 7 | 07:48:57 | 07:49:04 |
| capture | 1 | 343 | 16,639 | 4 | 07:49:04 | 07:49:08 |
| synthesize | 1 | 3,614 | 25,599 | 22 | 07:49:08 | 07:49:30 |

- **claude-sonnet-5-5**: 5 agent · 13 calls · out 11,014 · in 26 · cache_read 331,941 · cache_create 190,873
- **claude-opus-5-5**: 3 agent · 16 calls · out 7,403 · in 34 · cache_read 401,800 · cache_create 104,217
- **claude-haiku-5-5**: 6 agent · 13 calls · out 7,159 · in 26 · cache_read 125,372 · cache_create 134,017
