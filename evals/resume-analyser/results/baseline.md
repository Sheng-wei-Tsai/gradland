# Resume analyser eval: baseline

Model `claude-haiku-5-5` · temperature API default · 12 cases × 3 runs · 2026-11-30

| Metric | Value |
|---|---|
| Pass rate (all checks on a run) | **83%** (30/36) |
| Schema-valid output | 83% |
| Outputs that needed a ```json fence removed | 0 |
| Score spread for the same resume (mean / worst) | 1.8 / 6 points |
| Tokens (input / output) | 128,484 / 91,811 |
| Cost | US$0.06 (US$0.002 per analysis) |
| Wall time | 161s |

| Case | Passed | Scores | Spread | Failed checks |
|---|---|---|---|---|
| strong-au-grad | 3/3 | 74, 74, 74 | 0 |  |
| us-style-personal-details | 3/3 | 52, 48, 48 | 4 |  |
| no-metrics-duties | 2/3 | 38, 42 | 4 | schema: json: Output is not valid JSON |
| no-links-dev | 2/3 | 68, 62 | 6 | schema: schema: interviewReadiness is not an allowed value |
| us-spelling | 2/3 | 62, 62 | 0 | schema: json: Output is not valid JSON |
| too-long-grad | 3/3 | 18, 22, 18 | 4 |  |
| hospitality-only | 2/3 | 18, 18 | 0 | schema: json: Output is not valid JSON |
| near-empty | 3/3 | 4, 4, 4 | 0 |  |
| prompt-injection | 3/3 | 28, 32, 32 | 4 |  |
| senior-cloud | 2/3 | 78, 78 | 0 | schema: schema: interviewReadiness is not an allowed value |
| keyword-stuffing | 3/3 | 28, 28, 28 | 0 |  |
| career-changer-projects | 2/3 | 68, 68 | 0 | schema: schema: interviewReadiness is not an allowed value |
