# releases/NN-short-name.md

## Goal
One sentence: given X, the agent returns or does Y.

## In scope
- The smallest useful slice. Name the rules, tools or metrics involved.

## Out of scope
- Everything you are tempted to add. Put it in ROADMAP.md instead.

## Deterministic core (code, with unit tests)
- Rules, calculations, permissions, approval, limits.

## Model responsibilities
- Understanding the request, choosing between allowed options, explaining.

## Evals (write first, watch them fail)
- Unit tests: ...
- Behaviour evals: evals/cases.json ids ...
- Safety cases: refusals, prompt injection, out-of-scope requests ...

## Done when
- [ ] All tests and evals pass in CI.
- [ ] Missing or unknown configuration fails closed.
- [ ] Secrets are read from Secret Manager at runtime.
- [ ] One command runs the release end to end (documented in README).
- [ ] Every run logs input, tool calls, outcome and cost.
