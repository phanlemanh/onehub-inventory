### S4 round 1 — wf_146c9700-0a8 (20 agent, 101,758 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 35 | 26,326 | 76 | 3,733,966 | 341 |
| review:measurement | claude-opus-5-5 | 22 | 15,332 | 46 | 2,128,844 | 228 |
| review:conventions | claude-opus-5-5 | 19 | 12,775 | 42 | 1,622,307 | 178 |
| synthesize:report | claude-sonnet-5-5 | 2 | 9,530 | 4 | 55,170 | 57 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 8,442 | 6 | 99,411 | 58 |
| ui:E12 | claude-sonnet-5-5 | 6 | 4,712 | 12 | 557,061 | 53 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 3,779 | 4 | 37,299 | 268 |
| triage | claude-sonnet-5-5 | 2 | 3,579 | 4 | 38,913 | 27 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 3,077 | 4 | 33,763 | 18 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,838 | 4 | 37,299 | 117 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,184 | 4 | 37,299 | 69 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,114 | 4 | 37,299 | 77 |
| refute:table.ts | claude-sonnet-5-5 | 6 | 1,886 | 12 | 220,225 | 25 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 1,477 | 4 | 37,299 | 82 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 877 | 4 | 37,299 | 60 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 659 | 4 | 37,299 | 21 |
| machine:R="${CLAUDE_PLUGIN_ROOT:-$(node tools/ki | claude-haiku-5-5 | 2 | 632 | 4 | 37,336 | 12 |
| chep-anh:ui | claude-haiku-5-5 | 2 | 564 | 4 | 32,587 | 6 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 550 | 4 | 37,299 | 12 |
| capture:provenance | claude-sonnet-5-5 | 2 | 425 | 4 | 32,695 | 9 |


wall: 480s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 8,442 | 99,411 | 58 | 19:47:51 | 19:48:49 |
| ui | 1 | 4,712 | 557,061 | 54 | 19:47:51 | 19:48:45 |
| machine | 10 | 18,187 | 369,491 | 270 | 19:47:51 | 19:52:21 |
| review | 3 | 54,433 | 7,485,117 | 342 | 19:48:04 | 19:53:46 |
| chep-anh | 1 | 564 | 32,587 | 6 | 19:53:46 | 19:53:53 |
| triage | 1 | 3,579 | 38,913 | 27 | 19:53:53 | 19:54:20 |
| refute | 1 | 1,886 | 220,225 | 25 | 19:54:20 | 19:54:44 |
| capture | 1 | 425 | 32,695 | 9 | 19:54:44 | 19:54:54 |
| synthesize | 1 | 9,530 | 55,170 | 57 | 19:54:54 | 19:55:51 |

- **claude-opus-5-5**: 3 agent · 76 calls · out 54,433 · in 164 · cache_read 7,485,117 · cache_create 415,667
- **claude-sonnet-5-5**: 6 agent · 21 calls · out 28,574 · in 42 · cache_read 1,003,475 · cache_create 398,995
- **claude-haiku-5-5**: 11 agent · 22 calls · out 18,751 · in 44 · cache_read 402,078 · cache_create 444,131
