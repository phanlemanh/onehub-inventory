### S4 round 1 — wf_1cab2c80-b20 (19 agent, 96,606 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 24 | 19,516 | 52 | 2,121,877 | 224 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 19 | 19,140 | 38 | 984,526 | 1796 |
| review:measurement | claude-opus-5-5 | 11 | 9,557 | 24 | 709,836 | 107 |
| review:conventions | claude-opus-5-5 | 15 | 9,243 | 32 | 930,045 | 110 |
| synthesize:report | claude-sonnet-5-5 | 2 | 7,892 | 4 | 49,298 | 47 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 6,987 | 6 | 95,731 | 170 |
| ui:E8 | claude-sonnet-5-5 | 10 | 5,387 | 20 | 1,039,148 | 149 |
| machine:bash _acceptance/hom-nay-nhac-coc-va-tam | claude-haiku-5-5 | 2 | 3,270 | 4 | 37,384 | 140 |
| machine:bash _acceptance/hom-nay-nhac-coc-va-tam | claude-haiku-5-5 | 2 | 2,839 | 4 | 33,846 | 15 |
| triage | claude-sonnet-5-5 | 2 | 2,563 | 4 | 37,241 | 20 |
| machine:make check | claude-haiku-5-5 | 2 | 1,912 | 4 | 37,476 | 313 |
| machine:bash _acceptance/hom-nay-nhac-coc-va-tam | claude-haiku-5-5 | 2 | 1,903 | 4 | 37,385 | 64 |
| machine:R="${CLAUDE_PLUGIN_ROOT:-$(node tools/ki | claude-haiku-5-5 | 2 | 1,261 | 4 | 37,418 | 10 |
| chep-anh:ui | claude-haiku-5-5 | 2 | 1,237 | 4 | 32,717 | 8 |
| machine:bash _acceptance/hom-nay-nhac-coc-va-tam | claude-haiku-5-5 | 2 | 1,150 | 4 | 37,381 | 13 |
| machine:bash _acceptance/hom-nay-nhac-coc-va-tam | claude-haiku-5-5 | 2 | 1,062 | 4 | 37,382 | 26 |
| machine:bash _acceptance/hom-nay-nhac-coc-va-tam | claude-haiku-5-5 | 2 | 730 | 4 | 37,381 | 16 |
| machine:npm run build | claude-haiku-5-5 | 2 | 618 | 4 | 37,480 | 32 |
| capture:provenance | claude-sonnet-5-5 | 2 | 339 | 4 | 32,690 | 8 |


wall: 2366s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| review | 3 | 38,316 | 3,761,758 | 225 | 00:47:22 | 00:51:07 |
| machine | 10 | 33,885 | 1,317,659 | 2282 | 00:47:22 | 01:25:24 |
| baseline | 1 | 6,987 | 95,731 | 170 | 00:47:22 | 00:50:12 |
| ui | 1 | 5,387 | 1,039,148 | 149 | 00:47:22 | 00:49:51 |
| chep-anh | 1 | 1,237 | 32,717 | 9 | 01:25:24 | 01:25:33 |
| triage | 1 | 2,563 | 37,241 | 20 | 01:25:33 | 01:25:53 |
| capture | 1 | 339 | 32,690 | 8 | 01:25:53 | 01:26:01 |
| synthesize | 1 | 7,892 | 49,298 | 47 | 01:26:01 | 01:26:48 |

- **claude-opus-5-5**: 3 agent · 50 calls · out 38,316 · in 108 · cache_read 3,761,758 · cache_create 304,893
- **claude-haiku-5-5**: 11 agent · 39 calls · out 35,122 · in 78 · cache_read 1,350,376 · cache_create 465,837
- **claude-sonnet-5-5**: 5 agent · 19 calls · out 23,168 · in 38 · cache_read 1,254,108 · cache_create 337,018
### S4 round 2 — wf_db28d762-453 (12 agent, 49,658 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 20 | 21,043 | 40 | 1,080,468 | 1858 |
| review:bugs | claude-opus-5-5 | 11 | 6,393 | 22 | 572,113 | 151 |
| ui:E8 | claude-sonnet-5-5 | 9 | 6,259 | 18 | 928,602 | 171 |
| synthesize:report | claude-sonnet-5-5 | 2 | 4,820 | 4 | 47,150 | 945 |
| review:measurement | claude-opus-5-5 | 5 | 3,384 | 10 | 192,553 | 114 |
| review:conventions | claude-opus-5-5 | 6 | 2,516 | 12 | 235,882 | 107 |
| machine:bash _acceptance/hom-nay-nhac-coc-va-tam | claude-haiku-5-5 | 2 | 1,690 | 4 | 38,042 | 130 |
| chep-anh:ui | claude-haiku-5-5 | 2 | 1,182 | 4 | 33,296 | 895 |
| triage | claude-sonnet-5-5 | 2 | 864 | 4 | 36,710 | 906 |
| machine:make check | claude-haiku-5-5 | 2 | 617 | 4 | 38,055 | 852 |
| machine:npm run build | claude-haiku-5-5 | 2 | 542 | 4 | 38,059 | 885 |
| capture:provenance | claude-sonnet-5-5 | 2 | 348 | 4 | 34,334 | 916 |


wall: 2477s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 4 | 23,892 | 1,194,624 | 2416 | 02:42:34 | 03:22:50 |
| review | 3 | 12,293 | 1,000,548 | 274 | 02:42:34 | 02:47:08 |
| ui | 1 | 6,259 | 928,602 | 294 | 02:42:34 | 02:47:28 |
| synthesize | 1 | 4,820 | 47,150 | 2477 | 02:42:34 | 03:23:51 |
| chep-anh | 1 | 1,182 | 33,296 | 2426 | 02:42:34 | 03:23:00 |
| triage | 1 | 864 | 36,710 | 2437 | 02:42:34 | 03:23:11 |
| capture | 1 | 348 | 34,334 | 2447 | 02:42:34 | 03:23:21 |

- **claude-haiku-5-5**: 5 agent · 28 calls · out 25,074 · in 56 · cache_read 1,227,920 · cache_create 233,774
- **claude-opus-5-5**: 3 agent · 22 calls · out 12,293 · in 44 · cache_read 1,000,548 · cache_create 181,023
- **claude-sonnet-5-5**: 4 agent · 15 calls · out 12,291 · in 30 · cache_read 1,046,796 · cache_create 282,656
