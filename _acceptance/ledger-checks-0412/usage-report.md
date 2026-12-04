### S4 round 1 — wf_c026bde0-82f (21 agent, 55,681 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| baseline:diffBase | claude-sonnet-5-5 | 3 | 9,343 | 6 | 63,917 | 238 |
| synthesize:report | claude-sonnet-5-5 | 2 | 6,397 | 4 | 28,187 | 35 |
| machine:make check | claude-haiku-5-5 | 6 | 6,284 | 12 | 117,511 | 333 |
| review:measurement | claude-opus-5-5 | 5 | 5,191 | 10 | 126,548 | 106 |
| review:bugs | claude-opus-5-5 | 5 | 3,976 | 10 | 114,321 | 68 |
| review:conventions | claude-opus-5-5 | 9 | 2,746 | 18 | 257,424 | 33 |
| machine:node _acceptance/ledger-checks-0412/rang | claude-haiku-5-5 | 3 | 2,504 | 6 | 45,123 | 35 |
| machine:node _acceptance/ledger-checks-0412/rang | claude-haiku-5-5 | 3 | 2,331 | 6 | 45,093 | 36 |
| machine:node _acceptance/ledger-checks-0412/rang | claude-haiku-5-5 | 4 | 2,247 | 8 | 69,819 | 15 |
| machine:node _acceptance/ledger-checks-0412/rang | claude-haiku-5-5 | 3 | 2,242 | 6 | 45,107 | 21 |
| machine:node _acceptance/ledger-checks-0412/rang | claude-haiku-5-5 | 3 | 2,228 | 6 | 45,091 | 55 |
| machine:node _acceptance/ledger-checks-0412/rang | claude-haiku-5-5 | 3 | 2,189 | 6 | 45,100 | 27 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 6 | 2,046 | 12 | 92,151 | 781 |
| triage | claude-sonnet-5-5 | 2 | 1,459 | 4 | 18,365 | 11 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,032 | 4 | 19,909 | 17 |
| machine:node _acceptance/ledger-checks-0412/rang | claude-haiku-5-5 | 2 | 791 | 4 | 19,974 | 8 |
| machine:R="${CLAUDE_PLUGIN_ROOT:-$(node tools/ki | claude-haiku-5-5 | 2 | 609 | 4 | 20,002 | 5 |
| machine:node _acceptance/ledger-checks-0412/rang | claude-haiku-5-5 | 2 | 597 | 4 | 19,976 | 7 |
| machine:node _acceptance/ledger-checks-0412/rang | claude-haiku-5-5 | 2 | 589 | 4 | 19,975 | 7 |
| machine:node _acceptance/ledger-checks-0412/rang | claude-haiku-5-5 | 2 | 533 | 4 | 19,974 | 6 |
| capture:provenance | claude-sonnet-5-5 | 2 | 347 | 4 | 15,200 | 4 |


wall: 1181s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 9,343 | 63,917 | 238 | 00:56:01 | 00:59:59 |
| machine | 14 | 26,222 | 624,805 | 1131 | 00:56:01 | 01:14:51 |
| review | 3 | 11,913 | 498,293 | 108 | 00:56:09 | 00:57:56 |
| triage | 1 | 1,459 | 18,365 | 11 | 01:14:52 | 01:15:04 |
| capture | 1 | 347 | 15,200 | 4 | 01:15:04 | 01:15:07 |
| synthesize | 1 | 6,397 | 28,187 | 35 | 01:15:07 | 01:15:42 |

- **claude-sonnet-5-5**: 4 agent · 9 calls · out 17,546 · in 18 · cache_read 125,669 · cache_create 123,039
- **claude-haiku-5-5**: 14 agent · 43 calls · out 26,222 · in 86 · cache_read 624,805 · cache_create 301,242
- **claude-opus-5-5**: 3 agent · 19 calls · out 11,913 · in 38 · cache_read 498,293 · cache_create 128,549
