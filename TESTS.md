# Tests

Run everything: `npm test`. Type check: `npm run typecheck`. Lint: `npm run lint`.

| File | Covers |
| --- | --- |
| `tests/costEngine.test.ts` | per-million pricing; the recommendation respects the quality bar; lever savings sum to current minus optimised with nothing double counted; caching is priced on the replacement model; routing runs after caching and batch and only touches the remaining traffic; committed capacity only appears above the spend threshold; an already-efficient workload reports no savings |
| `tests/intakeSchema.test.ts` | accepts valid LLM JSON including a fenced block; rejects a wrong-shaped payload and names the failing field; rejects prose instead of JSON |
| `tests/intakeService.test.ts` | the intake path end to end with the model stubbed: an empty or over-long description never reaches the model; a second attempt in the window is rate limited; a spent day refuses before spending; a missing key, a timeout and a non-JSON reply each fall back with their own reason; a valid reply becomes form-ready lines; a model the price table does not have is replaced by the provider's mid-tier model and marked as a guess; a known model is left alone |
| `tests/rateLimit.test.ts` | allows exactly the limit, refuses after it with a retry hint, resets when the window passes, and counts addresses separately |
| `tests/shareReport.test.ts` | ids are 12 characters of an unambiguous alphabet and collide rarely; the public payload carries the workload and the savings and contains no email or company field; the title names the annual saving and says so plainly when there is nothing to save |
| `tests/store.test.ts` | a report round-trips by id; an unknown id and a path traversal both return nothing; leads are recorded and the daily spend accumulates per day |
| `tests/leads.test.ts` | the lead form end to end with the email provider stubbed: a bad address is rejected without storing anything, an address is lowercased and empty optionals become null, a report id that is not ours is rejected, a valid lead is stored and emailed the link built from the stored report (not from the browser), a failing email still returns success, and the per-IP limit refuses the second submission in the window |
| `tests/reportView.test.ts` | the view model the pages render: the headline matches the engine, the ladder adds up to the line total, options that clear the quality bar come first |
| `tests/workloadForm.test.ts` | the form's own validation, number parsing and saved state |

That is 54 tests. The brief asks for at least 8: 7 are on the cost engine (including the one that
proves the levers are not double counted) and 5 are on validating LLM output, before the intake,
share and storage suites are counted.

There is also a visual check that is not part of `npm test`: `node shot.mjs` renders the form, the
report page and a real share link in headless Chromium at 1280px, with a seeded two-line workload
in localStorage. It needs `npx playwright install chromium` once. It exists because a green unit
suite says nothing about whether the page reads correctly, and it is how the options-ordering bug
and the share card's layout were caught.

Every suite runs in `npm test`; none of them touch the network, a database or a browser.
