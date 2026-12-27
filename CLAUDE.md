# Southern Cross record book

Students propose, log and submit award challenges; mentors and assessors review them. TanStack Start, Drizzle on
Postgres, better-auth, and Garage (S3) for files. The plan is `PLAN.md`: read State and the first unfinished step when
resuming.

**The goal is an app that feels instant.** The page frame never waits for data, navigation never waits for the server,
and every action shows its result on click.

## Working rules
- Canary: start every reply to the user with `🐤` and the current `PLAN.md` step, e.g. `🐤 1.2` (`🐤 none` when the work
  isn't in the plan). If it's missing or wrong, the user knows these rules have slipped.
- Plan each chunk first and wait; then stage one small chunk; the user writes up what it does (why/how, never
  "list what each does"); name what's wrong or missing; the user commits.
- A question ("can we...", "how would we...") is not a go-ahead. Answer it and wait.
- The goal of writeups is that the user understands the code as if they wrote it. Every commit that changes how code
  works or is structured gets one, small refactors included: full for a big decision, otherwise short (one or
  two questions). Ask why and how, about architecture and programming decisions. Don't save a commit's writeup for the
  next one. Only purely mechanical commits (renames, settings, assets, version bumps, merges, READMEs) get none.
- Highlight every writeup request so it can't be missed: put it last in the message, under its own `## ✍️ Writeup`
  heading, with the questions in bold and nothing after them.
- Never work on `develop` or `main`. Create a `fix/`, `feature/` or `refactor/` branch off `develop` before the first
  edit, one piece of work each. Say the branch name in the chunk plan.
- When a step of the plan is fully done (committed, checked, written up), suggest clearing the context. Before suggesting
  it, bring `PLAN.md` up to date so a fresh session can carry on from it alone: State (branch and last commit), what's
  done, the next step with its agreed decisions, open questions and loose ends.

## Code rules
- No new features for now: we are fixing jank. Prefer the change that deletes code, and the simplest fix that works.
  Put feature ideas in `PLAN.md` under Later.
- Define once: adding or extending something is one edit. No parallel types, schemas or status lists.
- Fail loudly: when something that must exist is missing, throw a clear error that says what and where. Never a silent
  return, a fallback, or a step quietly skipped. A failed save rolls back, shows an error and keeps what the user typed.
- No defensive code: check a value once, where it enters (Zod on forms and server functions), and don't re-check what
  an earlier check or the type already guarantees.
- Every server function checks permissions itself. Route guards only decide where to navigate.
- No monofiles, but keep what belongs together together: a small type goes in the file of the thing it's used with.
  Anything with its own job gets its own file.
- Organise folders without being asked: when a folder would hold more than one kind of thing, make a subfolder per role.
  Say the layout in the chunk plan, and check it again before staging.

## Checking work
- Before staging: `npx tsc --noEmit`, `npx eslint src`, `pnpm build`. There are no automated tests.
- Test database work against a throwaway Postgres, never the one in `.env`.
