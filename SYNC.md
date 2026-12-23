# What the pages describe

The user pages describe released apps. After a release, compare the new tag with the one below, change the pages it affects, and update this table in the same pull request.

| Source | Version |
|---|---|
| tigerduck-app | v4.2.11 |
| tigerduck-app-android | v4.1.1 |
| tigerduck-backend | `dev` at 54f85cb1 (4.20.0) |
| Privacy policy, tigerduck-web | `main` at a9bf022 |

## Updating after a release

1. In the app's repository, list what changed: `git log --oneline <old tag>..<new tag>`, then read the diff of each change a user can see.
2. Find the pages: [features.mdx](docs/dev/features.mdx) maps features to folders, and `grep` finds quoted labels.
3. Change the text for the platforms that got the release only. A feature new to a platform also changes `platforms` in the page's front matter, [platforms.mdx](docs/platforms.mdx) and, when it is hard to find, [tips.mdx](docs/tips.mdx).
4. Work through the list below.
5. Retake the pictures with `bun run capture` when the simulator changed.
6. Bring the translations up to date: [README](README.md#translating-a-page).

## Text that waits for a change

Remove a line once its change is out and the page is right.

| When this happens | Change |
|---|---|
| The backend turns on `feeds_require_session` | `bulletins.mdx`: Android needs a sign-in to read bulletins, and F-Droid has none. `platforms.mdx`, `tigersync.mdx`, `getting-started.mdx` and `notifications.mdx` mention F-Droid bulletins too. |
| The first iPhone release after v4.2.11 is out | `tigersync.mdx#switch`, `tigersync.mdx#features`, `notifications.mdx#assignments` and `live-activities.mdx#requirements` already say that due reminders need 「所有課程」 and 「作業」, and Live Activities need 「所有課程」, with 「作業」 for the assignment countdown: check them against it. |
| Android releases pen pals or course evaluation | `pen-pals.mdx`, `course-evaluation.mdx`, `class-table.mdx#switch`, `class-table-sharing.mdx`, `platforms.mdx`. |
| Wear OS shows the changed room in a course's details | `watch.mdx#today`: drop the notice. |
