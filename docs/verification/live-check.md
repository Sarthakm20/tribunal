# Check of the deployed app

> The screenshots and page checks below show the first design. The court design of turns 008 and 009 replaced it later the same day; its checks are in `docs/turns/008.md` and `009.md`. The back end is the same.

- Date: 2026-12-26 (run times below are UTC, so 2026-12-25)
- Address: https://tribunal-five-tau.vercel.app
- Commit: `dd2cdd9`, the latest on `main` when checked (the version choice shows turn 007 is included; Vercel's own build page was not opened)
- Checked by: the operator (Claude Code session), in a browser and through the public API

## Runs

| Run | What | Result |
|---|---|---|
| [`ca82d627`](https://tribunal-five-tau.vercel.app/runs/ca82d627-d919-4567-9189-72fe75b8a771) | Version 1, started from the page | Complete in 33 s, no retries. All 7 answered by `anthropic/claude-haiku-5.5` ([screenshot](live-version-1.jpg)) |
| [`c2fe9649`](https://tribunal-five-tau.vercel.app/runs/c2fe9649-9ff2-412c-a2a7-c131e197d71c) | Version 2, started from the page | Complete in 61 s, one format retry (Grey Worm). 7 different models, each the one requested ([screenshot](live-version-2.jpg)) |
| [`b0567863`](https://tribunal-five-tau.vercel.app/runs/b0567863-f902-4f2c-801d-246bc2bb359f) | Forced failure with an invalid model id | Run failed, 4 reasons in plain words, judges "Not run", no verdict anywhere ([screenshot](live-run-failed.jpg)) |
| [`30a4d2ec`](https://tribunal-five-tau.vercel.app/runs/30a4d2ec-886b-4363-a604-360f6180ad5d) | Charge sheet `TEST-FAILURE`, which tells the agents to break the format | Did not fail: the agents ignored the instruction and returned valid outputs. Not a real case |

The invalid-model run was **executed on a local copy** of the same code, connected to the same database, because the deployed app's model setting was not changed for a test. The deployed app displayed it.

## Definition of done (SPEC §10)

| # | Line | Evidence |
|---|---|---|
| 1 | Charge sheet in the agreed format | An incomplete sheet lists its problems, keeps the text, and starts nothing. A wrong `Allowed verdicts` is rejected (400). The valid sheet starts a run |
| 2 | 7 separate agents; no judge sees another's ruling | In both live runs, each judge's stored prompt holds all 44 advocate texts checked and none of the other judges' texts. No advocate's prompt holds another advocate's text. A judge called before the advocates finish gets 409 |
| 3 | Outputs follow the format | All 14 outputs passed the schemas |
| 4 | 3 verdicts side by side, never combined | Screenshots; order A, B, C on the run page and in past runs; no count or summary; search of `src/` for "majority", "overall", "consensus", "tally" finds nothing outside tests |
| 5 | A failure is shown as a failure | Run `b0567863` |
| 6 | Deployed, public repository, audit trail | The address opens without signing in; the repository is public; `docs/turns/` |

## Also checked on the deployed app

- Unknown run id: "No run with this id" and a link home; the API returns 404.
- Past runs: newest first, with version and status. A failed run shows no verdicts.
- 375 px wide with all sections open: no sideways scrolling.
- No browser console errors in the version 1 run.
- No key-like text in either run's API response or in the git history.

## Not checked on the deployed app

- "Retrying", "The model is busy", a failed judge, lost connection, "Run again", and the empty past-runs list. Turns 004 and 005 checked the failed judge, lost connection, "Run again" and the retry and busy handling with a stand-in LLM.
- Keyboard-only use and measured colour contrast.
