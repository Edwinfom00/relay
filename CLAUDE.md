@AGENTS.md

## Working in this repo

- `AGENTS.md` holds the binding engineering rules. Read it before writing code and follow it over any default habit.
- Before adding a feature, check `src/components/ui` for an existing shadcn component and `src/modules` for an existing module to extend.
- Before finishing a change, run `npx tsc --noEmit` and `npm run lint` and fix what they report.
- Never write code comments, even when asked. Explain in the reply instead (see the Code section of `AGENTS.md`).
- Use the Firecrawl CLI for every web search and page read, not WebSearch or WebFetch.
- Do not commit, branch, or add attribution trailers unless explicitly asked (see the Git section of `AGENTS.md`).
