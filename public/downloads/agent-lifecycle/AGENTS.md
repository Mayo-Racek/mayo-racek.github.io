# AGENTS.md
# Rules for the coding agent (Antigravity, Gemini CLI, Claude Code). Copy to GEMINI.md / CLAUDE.md if needed.

- Read VISION.md and the current release pack first. Work on ONE task at a time.
- Do not add features outside the release pack. Put new ideas in ROADMAP.md.
- Anything that can be computed is code. The model only interprets and explains.
- Never weaken or delete a test to make it pass. If a test is wrong, say so and stop.
- Run the tests and evals after every task, then commit with the task id.
- Never invent API fields, metrics or data. Ask when unsure.
- Secrets come from Secret Manager at runtime. Never write them to files, logs or commits.
- Missing or unknown configuration must fail closed: no write, no publish.

## Commands
- Install: ...
- Test: ...
- Evals: ...
- Run: ...
