# Tests

Run everything: `npm test`. Type check: `npm run typecheck`. Lint: `npm run lint`.

| File | Covers |
| --- | --- |
| `tests/costEngine.test.ts` | per-million pricing; the recommendation respects the quality bar; lever savings sum to current minus optimised with nothing double counted; caching is priced on the replacement model; routing runs after caching and batch and only touches the remaining traffic; committed capacity only appears above the spend threshold; an already-efficient workload reports no savings |
| `tests/intakeSchema.test.ts` | accepts valid LLM JSON including a fenced block; rejects a wrong-shaped payload and names the failing field; rejects prose instead of JSON |

That is 10 tests: 7 on the cost engine (the brief asks for at least 5, one of which must prove
the levers are not double counted) and 3 on validating LLM output (at least 2).

There is also a visual check that is not part of `npm test`: `node shot.mjs` renders the form and
the report page in headless Chromium at 1280px and writes `credex-form.png` and
`credex-report.png`, with a seeded two-line workload in localStorage. It needs
`npx playwright install chromium` once. It exists because a green unit suite says nothing about
whether the page reads correctly.

More tests land with the share URL and the lead form.
