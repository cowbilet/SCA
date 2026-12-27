# Plan: make the app feel instant

## State
- Branch `refactor/update-dependencies`, off `develop` at `261ab68`.
- Done: 1.1, 1.2 (`08bded8`), 1.3 (`0311d8c`), 1.4 (`99d3cb6`). 1.5 (`d6f4668`, `91357f1`),
  1.6 (`3b4c0a0`, `3ca8fba`), 1.7 (`8f12b25`). 1.8 (`7188c0b`, `ee54a38`), and a fix
  for log dates during Australian mornings (`172c829`), 1.9 (`3555b95`),
  1.10 (the commit after it). Step 1 is finished. Next: merge this branch into `develop`, then 2.1 on a new branch,
  `refactor/structure`, which needs its chunk plan agreed first.
- Loose end from 1.2: databases made with the old migrations fail on `db:migrate`. For `southerncross` on
  `localhost:5432`, run `pnpm db:reset`. The Docker Compose one also needs recreating. Ask before wiping either.
- Test accounts and how to reset them are in `README.md` under Test data.

## Agreed decisions
- No new features: only fix jank, and simplify where possible.
- No automated tests. Each step is checked by type check, lint, build and using the app.
- Submitting a proposal waits for the server with a loading state, because the mentor's email may be wrong. Everything
  else is instant.
- There is no real student data yet, so databases can be recreated.
- Store each fact once and work the rest out from it.
- One branch per numbered step, small commits, major version updates last.
- Follow the structure doc: https://claude.ai/artifact/KHBrca8cHaXPjM6Zj4mmee. Where it disagrees with this plan, see
  "Differences from the structure doc".
- TanStack DB release candidate, pinned to exact versions.
- Mentors see all of their student's challenges but can only review the ones addressed to them.
- Zod checks data coming in; Drizzle's inferred types describe data coming out. No `drizzle-zod`.
- Replace Tailwind with CSS modules, screen by screen during step 5. The app should look the same afterwards.
- Logs load one student at a time, on demand. Everything else loads up front.
- Text limits: logs 10-1000 characters, reflections 1-5000, everything else 1-1000.

## Target structure
```
src/
├── routes/                  pages; the dashboards move here because they combine features
├── features/
│   ├── auth/                login, signup, current user, access checks, admin user list; users/sessions/assessors tables
│   ├── students/            advisor's student list and pending list
│   ├── challenges/          challenge rows, submissions, review rules, instructions, feedback
│   │   └── proposals/       sub-feature
│   └── logs/                activity logs
│       └── files/           sub-feature: uploads and viewing
├── ui/                      card, dialog, notification, form field, sidebar and header shells
└── lib/                     db.server.ts, env, storage.server.ts, text helpers
```
Each feature uses `components/`, `functions/`, `queries/`, `x.collection.ts` and `x.schema.ts`, only where needed.
Files are kebab-case. `src/api`, `src/hooks`, `src/db`, `src/types`, `src/utils`, `src/components` and
`src/integrations` disappear.

## 1. Clean base (`refactor/update-dependencies`)
- 1.1 Type check and lint clean.
- 1.2 Replace the migrations with one fresh one made from the current schema, and commit `drizzle/` to git. This fixes the
  missing `0001` snapshot. Local databases are recreated once; ask before wiping one.
- 1.3 Delete dead code before anything moves: `ViewProposal`, `withdrawProposal`, `determineState`, `ProposalFormButton`,
  `NotificationFooter`, `ReviewProposalFeedbackSchema`, and four unused functions in `src/db`.
- 1.4 Remove unused packages: `vitest`, `jsdom` and the `test` script, `web-vitals`, `vite-plugin-svgr`,
  `eslint-plugin-react`, the testing-library packages, `@tanstack/router-plugin` and `nitro` (the v3 beta). The build
  still used Nitro 2, through `@tanstack/nitro-v2-vite-plugin`, until 1.5. `tsx` stays for the seed script in 1.10.
- 1.5 Updates, in two commits. First the minor ones outside TanStack and better-auth. Then these together, because new
  TanStack Start requires Vite 8 and Vite 8 breaks the Nitro 2 build: TanStack, `vite` 8, `@vitejs/plugin-react` 6,
  `@tanstack/devtools-vite` 0.8, `nitro` 3 (exact version) in place of `@tanstack/nitro-v2-vite-plugin`, and
  `.inputValidator()` renamed to `.validator()`.
- 1.6 better-auth alone. First stop people making themselves admin or assessor, through signup or `/update-user`. Then
  update it and test login and signup. Admins and assessors come from `pnpm db:reset`, or are created directly in
  the database.
- 1.7 Format everything with Prettier in one commit, except Markdown and the generated `routeTree.gen.ts`.
- 1.8 React lint rules. First give `useStudentChallenges` a cache key per student. Then add `eslint-plugin-react-hooks` and
  `@tanstack/eslint-plugin-query`, and fix what they find in `dialog.tsx`, `advisorStudentNavigation.tsx` and
  `activityForm.tsx`. `eslint-plugin-jsx-a11y` waits for step 5, where `FormField` fixes most of what it finds.
- 1.9 GitHub check on every push: types, lint, formatting and build.
- 1.10 `pnpm db:reset`: wipes the local database, rebuilds it and adds test accounts with work at every stage.

## 2. Structure and names (`refactor/structure`)
Moves and renames only, no behaviour changes, one area per commit. Files that step 5 deletes (the mutation hooks) are
moved but not tidied.
- 2.1 `lib/` and `ui/`.
- 2.2 Split the schema into each feature. Check: `drizzle-kit generate` still reports no changes.
- 2.3 `logs` first, to prove the layout; then `challenges` with `proposals`, `students`, `auth`.
- 2.4 Dashboards into their routes.

### Names to fix
One word per idea: a **proposal** is the plan, a **log** is one recorded activity, a **submission** is the finished
challenge sent for review. Text on screen can still say "activity".

| Now | Becomes | Why |
| --- | --- | --- |
| `createActivity`, `editActivity`, `deleteActivity`, `ActivityForm` | `create-log`, `edit-log`, `delete-log`, `log-form` | "Activity" and "log" are the same thing |
| `getActivityFiles` (exports `getFiles`) | `get-log-files` | File and function names differ |
| `useCreateChallenge` | `submit-proposal` | It creates a proposal |
| `submitChallenge.tsx` (exports `StudentSubmission`) | `submission-form` | Same |
| `getUserChallenge` in `getStudentChallenge.ts` | `get-challenges` | File and function names differ |
| `MentorSidebar` | `advisor-sidebar` | Assessors see it too |
| `Main`, `MainAdvisorStudentDash` | part of their routes | Vague |
| `usePendingOptions`, `useStudentsOptions` | files in `queries/` | They aren't hooks |
| `futureDate` | `pastDate` | It rejects future dates |
| `advisorProposal.tsx/` (a folder) | gone | Folder named like a file |
| `images/` | `logs/files/` | It handles PDFs and videos too |
| `H1Title` | `title` in `ui/` | |

Also: `.tsx` only for files that contain JSX, and database tables and columns are not renamed. The only migration is 6.1.

## 3. Types and Zod (`refactor/types`)
- 3.1 One plain list per enum, used by Drizzle and Zod. Delete the guards. Keeps Drizzle out of the browser bundle.
- 3.2 Row types inferred from Drizzle; delete the row schemas.
- 3.3 Shared pieces: the award/challenge key, text limits, and `pastDate` (now misnamed `futureDate`).
- 3.4 One schema shared by each form and its server function, one feature per commit: logs, proposals, reviews,
  submissions.
- 3.5 Turn on `noUncheckedIndexedAccess`, so "first result" lookups must handle nothing being found.
- 3.6 Check required environment variables once at startup, including the storage settings now hardcoded in
  `images/api/index.server.ts`.

## 4. Server rules (`fix/server-rules`)
- 4.1 One module for the review rules, replacing the server copy and both optimistic copies.
- 4.2 Permissions: only the addressed mentor reviews; state assessors limited to their state.
- 4.3 Reviews use POST; creating a proposal is one transaction; changing mentor on resubmit works.
- 4.4 One `requireUser(...roles)` replaces `ensureSession`, `restrictRoles`, `restrictToSelf` and `restrictStudentData`.
  It is a plain server helper, not a server function, and runs once per request. The session already holds the role
  and state, so the second user lookup goes.
- 4.5 Access rules go in the query itself ("this log, if I'm its mentor"), in place of loading rows to check first.
- 4.6 Queries that don't depend on each other run together, such as the three behind the pending list.
- 4.7 Merge each server function with its query, as the structure doc describes.
- 4.8 Removing a log or a file also deletes it from storage. Today files stay there forever.
- 4.9 Stop using the duplicate columns on the server: the proposal's mentor and the assessor's state.

### Server functions: 26 at the start, 15 after
| Now | Becomes |
| --- | --- |
| Five auth functions | `get-current-user`, plus the `requireUser` helper |
| `getUserChallenge`, `getStudentAwardAndChallenges` | `get-challenges`: every row the user may see |
| `getUserProposal` | `get-proposals`: same |
| `getAdvisorStudents`, `getUserById` | `get-students` |
| `getAdvisorPending` | Gone in 5.5: the pending list is worked out from data already in the browser |
| `getUserLogs` | `get-logs`, by student, or all pending logs for a mentor |
| `reviewProposal`, `reviewSubmission` (near copies) | One `review` |
| `createUserProposal`, `createSubmission` | `submit-proposal`, `submit-challenge` |
| `createLog`, `editLog`, `deleteLog`, `approveLog` | Kept, simplified |
| `getFiles`, `getFileUploadURL` | `get-log-files`, `get-upload-url` |
| `recordUploadedFile` | Gone: file names are saved once, after all uploads finish |
| `getScopedAdminUsers` | `get-admin-users` |
| `withdrawProposal` | Deleted |

### Smaller query fixes
- `createLog` loads the whole proposal and the mentor's email only to read its status.
- Creating a proposal inserts it, then loads it again; the insert can return it.
- File functions take the award and challenge from the browser, though the log already has them.
- Uploads reject `.JPG` and `.jpeg` (so many phone photos), and are signed with type `pdf` instead of `application/pdf`.
- Two files with the same name on one log overwrite each other.

## 5. Instant data and screens (`refactor/instant`)
Each feature moves to TanStack DB and has its screens fixed at the same time.
- 5.1 Styling base: colours, spacing and a small reset in `styles.css`, then the shared `ui/` components below as CSS
  modules. Tailwind keeps working beside them until 5.7.
- 5.2 `DbClient` in the router, cached user, and skeletons, proven on one student page with a slowed network.
- 5.3 Logs: collection, live queries, direct edits, browser-made IDs, dialogs that close on click, "saving" marker. Failed
  saves show an error and reopen the form with its text. Fixes the triple cache.
- 5.4 Proposals and challenges, for students and advisors.
- 5.5 Students and pending list, with student names joined in the browser. Fixes the wrong advisor nav and stale pending items.
- 5.6 Screen cleanup:
  - The four instruction components (407 lines) become text tables.
  - One definition of each challenge's name, colour and icon.
  - `feedback.tsx`: one loop in place of the long switch; "View" and "Hide" are the wrong way round.
  - `feedbackForm.tsx`: loading and error styles never apply.
  - Instructions are defined inline in 8 places, so React rebuilds them on every render.
  - National assessors are told to review proposals that are waiting on a state assessor.
  - Page title is still "TanStack Start Starter".
- 5.7 Convert what's left (login, signup, admin), then remove Tailwind.
- 5.8 One error page with a retry button, used by every route.

`FormField` links its label to its input, and icon buttons must have a name, so accessibility is fixed in one place.

Styling and behaviour go in separate commits. Take before and after screenshots of each screen.

### Hooks: 16 files today
- The 8 hooks that save changes (696 lines) are deleted. Collections and small actions replace them.
- The 6 that load data become files in `queries/`.
- `useLogFiles` becomes a query that runs when the dialog opens. Today it asks for links for every log on screen, and
  they expire after an hour.
- `useFileUpload` isn't a hook; it becomes a plain `upload-files` helper that uploads files at the same time.

Bugs that go with them, to check when each is replaced:
- Deleting a log can add it back if the list hasn't loaded.
- Approving a log doesn't stop a running refetch, which can undo it on screen.
- Approving a review doesn't set `accepted`, so the page stays on the old view until a refetch.
- Creating a proposal updates the screen three times.
- Editing a log saves the text before uploading, so a failed upload leaves half the edit saved.

### State to simplify
Done with the screen it belongs to.

| Now | Becomes |
| --- | --- |
| Screens check both `accepted` and `status` | `status` only; `accepted` always follows from it |
| Log state worked out from `approved` separately in eight files | One `logStatus(log)` |
| Dashboards nest two long switches | One `getStage(proposal, challenge)`, then one view per stage |
| The user's role comes from the URL, the session hook and the route | The route's user only |
| Advisor nav splits the URL by hand | Worked out from the route params |
| `Dialog` tracks open in React, in the browser's dialog and through a ref | One source: React state |
| `FeedbackForm` saves the decision in state just before submitting | Each button submits its own decision |
| Forms keep their own error state beside the save's error | One error, from the save |
| Feedback accordion measures its height with state and an effect | The browser's `<details>` |
| `ActiveProposal` and `ReviewProposal` load a proposal their parent already has | Passed in as a prop |
| The student route loads the challenge list and never uses it | Deleted |

### Shared `ui/` components
Build one only when at least two screens use it, and keep its options few.

| Component | Replaces |
| --- | --- |
| `Button` (primary, success, danger, secondary, icon) | 27 hand-styled buttons |
| `FormField` (label, input, error) | 17 inputs and 13 copies of the error block |
| `Dialog` with a standard footer | The same Cancel/Submit footer in each dialog |
| `Notice` | Instructions, notifications and error boxes |
| `Badge` | Award, challenge and pending tags |
| `ListCard` | Student, pending, challenge and admin user list items |
| `Card`, `PageHeader`, `Sidebar` | Existing shells, converted |

## 6. Finish (`refactor/major-updates`)
- 6.1 Drop the duplicate columns in one migration, once nothing uses them: `accepted` (both tables), the proposal's
  `mentorId`, `assessors.state` and `logs.evidence`. There is no real data, so no backup is needed.
- 6.2 Student, mentor and assessor flows in a browser on a throwaway Postgres, with a slowed network and failed saves.
- 6.3 Remaining major updates (Vite is done in 1.5), one tool per commit, repeating 6.2 after the last. `@types/node` follows the Dockerfile's Node.

## Differences from the structure doc
- **Loaders start loading but don't wait.** The doc's example holds the page until data arrives, which is the delay we are
  removing.
- **Server rendering stays on**, using `DbClient`, instead of `ssr: false`. The docs don't say what an unawaited load shows
  in TanStack Start, so 5.2 has to prove it gives the frame and skeletons.

## Later (features, not now)
- Logging out (there is no way to today), withdrawing a proposal, live updates from other people, upload progress.

## Open questions
- None right now.
