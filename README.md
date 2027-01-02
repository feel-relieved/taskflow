# TaskFlow

[Open the live TaskFlow board](https://feel-relieved.github.io/taskflow/)

TaskFlow is a Kanban board built with HTML, CSS and vanilla JavaScript. Drag cards or choose their position in the edit dialog as tasks move from **Do zrobienia** (To do) through **W trakcie** (In progress) to **Gotowe** (Done). Set optional due dates and combine title search with priority and due date filters across all three columns. [Back up the board as JSON](#back-up-and-restore-a-board) to move it to another browser or device.

![TaskFlow shows Importuj JSON and Eksportuj JSON above six cards. “Check the board on mobile” is overdue in Do zrobienia. “Review board layout” is due today in W trakcie.](docs/board.png)

## Run locally

1. Clone the repository or download and extract **Code → Download ZIP** from the branch you want to try. For a specific published version, see [Releases](https://github.com/feel-relieved/taskflow/releases).
2. From the folder containing `index.html`, start a local server with Python 3. Serving the page over HTTP gives browser storage a consistent address.

```sh
python3 -m http.server 5500 --bind 127.0.0.1
```

Open [the local board](http://127.0.0.1:5500/) and press `Ctrl+C` in the terminal when you finish.

## Try it

Start with the five sample cards in a fresh browser profile. Use your own calendar for **today** and **yesterday**. The screenshot above shows step 4 with 1 March 2028 as today.

1. Select **Dodaj zadanie** (Add task). Enter “Review board layout”, set **Priorytet** to **Wysoki** (High) and choose **today** under **Termin (opcjonalnie)** (Optional due date). Select **Dodaj zadanie**. The new card shows **Dzisiaj** (Today).
2. Select the pencil on “Check the board on mobile”. Choose **yesterday** and select **Zapisz zmiany** (Save changes). The card now shows **Po terminie** (Overdue).
3. Type `board` in **Szukaj zadań** (Search tasks). Three titles match. Choose **Wysoki** under **Wszystkie priorytety** (All priorities) and **Dzisiaj** under **Wszystkie terminy** (All due dates). Only “Review board layout” matches all three filters. **1 z 6** means one of six cards is visible.
4. Select the pencil on “Review board layout”. Choose **W trakcie** under **Kolumna** (Column), then **2 z 2** under **Pozycja** (Position). Save and select **Wyczyść filtry** (Clear filters). All six cards return. “Review board layout” is below “Build the board in HTML”.
5. Drag “Review board layout” above “Build the board in HTML” and release when the blue line appears above it. You can also use the pencil, choose **1 z 2** and save. Reload to check that the new order persists.
6. Choose **Po terminie** in the due date filter. Only “Check the board on mobile” appears. Edit it, select **Wyczyść** (Clear) next to the date and save. **Brak wyników** (No results) appears because the card no longer matches.
7. Select **Wyczyść filtry** to see the card again. To restore the five sample cards, select the trash button on “Review board layout”, check the title and select **Usuń zadanie** (Delete task).

## Back up and restore a board

### Save a copy

1. On the board you want to copy, select **Eksportuj JSON** (Export JSON). The browser downloads a file named `taskflow-YYYY-MM-DD.json` using the local date.
2. Keep the file private. Anyone who can open it can read **every task**, including cards hidden by search or filters. The file preserves the columns, card order, titles, languages, priorities and optional due dates.
3. To move the board, transfer the file to the other device or browser profile. TaskFlow reads the file locally. To transfer later changes, export and restore a new copy.

### Restore a copy

**Restoring replaces the entire destination board, including hidden cards.** If you want to keep those tasks, first select **Eksportuj JSON** in the destination browser. Give that file a distinct name such as `before-restore.json` so you can restore it later.

1. In the destination browser, select **Importuj JSON** (Import JSON) and choose the file from the source board.
2. Check the filename and task count in **Import tablicy** (Import board). **Pusta kopia (0 zadań)** means the copy is empty. Confirming it clears all three columns, which stay empty after a reload.
3. Select **Anuluj** (Cancel) or press Escape to keep the current board. To proceed, select **Zastąp tablicę** (Replace board).
4. TaskFlow clears the filters and shows **Przywrócono tablicę z kopii.** (Board restored). Reload to check the cards and their order. Dates stay the same, while **Dzisiaj** and **Po terminie** reflect the destination's local day.

![The Import tablicy dialog shows taskflow-2028-03-01.json with six tasks and offers Anuluj or Zastąp tablicę.](docs/restore.png)

### If the restore fails

An invalid file or a failed save leaves the current board and its previous save intact. Select **Zamknij** (Close) to return to the board.

- **Invalid or unsupported file.** TaskFlow accepts JSON backups with `"format": "taskflow"` and `"version": 1`. The backup format has its own version number, independent of the app release. If the file is unreadable or a column, task or date is invalid, export a fresh copy from the source board or choose another backup.
- **Storage blocked or full.** Export any changes you want to keep before leaving the page. Allow the site to store data or free up space, then try the import again. Clearing TaskFlow's site data deletes its saved board.

## Due date labels and filters

The **Wszystkie terminy** menu uses the same rules as the labels on the cards. A card must also match any active title search and priority filter.

| Option | Cards included |
| --- | --- |
| **Wszystkie terminy** (All due dates) | Every card, including completed tasks and tasks with future dates or no date |
| **Dzisiaj** (Today) | Unfinished tasks due on the current local day |
| **Po terminie** (Overdue) | Unfinished tasks due before the current local day |

Moving a task to **Gotowe** keeps its date and removes its label. If a date filter hides the card, choose **Wszystkie terminy** to see it again. Moving the card back restores the label if it still applies. TaskFlow checks the local date at midnight and when you return to the tab.

Column counts reflect visible cards. Press Escape in the search box to clear only the text. When you select a priority or due date filter, **Wyczyść filtry** resets all three controls. Reloading also resets them. Hidden cards keep their positions.

## Set or clear a due date

When adding a task, leave **Termin (opcjonalnie)** blank or choose a day. The date picker follows your browser settings. Cards always show dates as `DD.MM.YYYY`.

To change a date, select the pencil, choose a new day and select **Zapisz zmiany**. To remove it, select **Wyczyść** (Clear) next to the date and save. Select **Anuluj** (Cancel) to keep the previous date.

## Move and reorder cards

**With a mouse.** Drag the card body or the dotted grip within a column or into another column, including an empty one. The highlighted column and blue line show where the card will land. Press Escape or release outside the columns to cancel.

**With a keyboard or touchscreen.** Tap the pencil or focus it and press Enter. From the title, press Tab to reach **Kolumna** and again to reach **Pozycja**. Choose a position with the arrow keys or touch controls, then select **Zapisz zmiany**. A new destination defaults to the first position. Editing only the title, priority or due date keeps the current position. Press Escape or select **Anuluj** to discard changes.

**With filters active.** The position menu counts every card in the destination, including hidden cards. Drop a card above a visible task to place it immediately before that task. Dropping below the last visible card or into a column with no visible cards puts the task at the end of the full list. Dropping back into the same visible spot leaves the order unchanged.

## What the browser saves

Each card keeps its title, column, position, priority and optional due date. TaskFlow saves the calendar day without a time, so moving a card or reloading it in another time zone keeps the same date. Cards saved before v0.8.0 have no due date until you set one.

The available priorities are **Niski** (Low), **Średni** (Medium) and **Wysoki** (High). New tasks default to **Średni**. Cards saved before v0.6.0 also start at **Średni**. Opening an older board leaves the original save untouched until you change the board.

TaskFlow stores the full board, including hidden cards, in `localStorage` for the current browser profile and origin (protocol, host and port). An empty board stays empty. Clearing site data removes the saved board. Changes do not sync across devices.

If storage is blocked or full, a warning appears and you can keep working on the page. If a save is unreadable, TaskFlow shows the sample board and pauses saving. You can [restore a backup](#restore-a-copy) or select **Zastąp uszkodzony zapis obecną tablicą** to overwrite the unreadable save with the board on screen.

## Run the browser tests

The tests use Node.js 20 or later, npm and Python 3. Run these commands from the repository root.

```sh
npm ci
npx playwright install chromium
npm test
```

Playwright starts a temporary server on port 5517 with an isolated browser context for each test. To use an existing Chromium installation, set `CHROMIUM_PATH` to its executable and skip the browser installation step.

To run just the [backup tests across two browser profiles](tests/backup-roundtrip.spec.js), use `npm test -- tests/backup-roundtrip.spec.js`. They transfer a downloaded file between isolated profiles, check local date labels and cover empty and damaged copies.

## Check test results on GitHub

The [Browser tests workflow](.github/workflows/browser-tests.yml) runs on every branch push and on pull requests targeting `main`. The push run tests the branch itself. The pull request run tests the proposed merge with `main`.

Open **Checks** on a pull request or select a run in [Actions](https://github.com/feel-relieved/taskflow/actions/workflows/browser-tests.yml). Expand **Playwright (Chromium)** and **Run browser tests** to see the results. To reproduce a failure locally, check out the same code and run the [browser tests](#run-the-browser-tests).

## Workflow

1. [Open an issue](https://github.com/feel-relieved/taskflow/issues/new/choose). Choose **Bug report** for a reproducible problem or **Feature request** for a new capability. Use a blank issue for maintenance. Describe how to check that the work is complete.
2. Create a branch from `main` and include the issue number in its name.
3. Test the change and commit it using Conventional Commits.
4. Push the branch and open a pull request. Fill in the [PR template](.github/pull_request_template.md) with the reason for the change, review steps and test results. Replace the example number in `Closes #123` to close the issue when the PR merges into `main`. Use `Refs #123` to link work that leaves the issue open.
5. Review the changes before merging into `main`.

See the [changelog](CHANGELOG.md) for a summary of each version.

## Protect main

The [Protect main ruleset](.github/rulesets/protect-main.json) is a configuration file for import. Committing it does not change repository settings.

1. In **Settings → Rules → Rulesets**, check for an existing **Protect main** ruleset. If it is missing, download the JSON file and choose **New ruleset → Import a ruleset**.
2. Verify that only `main` is targeted, the bypass list is empty and enforcement is **Active**. Save the ruleset.
3. Open a pull request targeting `main`. Check that **Playwright (Chromium)** from GitHub Actions is marked **Required**. If `main` advances, update the branch and wait for the checks to pass again.

The ruleset blocks direct pushes, force pushes and deletion of `main`. It requires a pull request and resolved review conversations. Required approvals are set to zero so a solo maintainer can merge their own work.

## Deploy to GitHub Pages

### Configure the repository once

In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**. Then open **Settings → Environments → github-pages → Deployment branches and tags**. Choose **Selected branches and tags** and check that both rules exist. Use **Add deployment branch or tag rule** for any missing rule.

| Rule type | Pattern | When GitHub checks the rule |
| --- | --- | --- |
| Branch | `main` | You run the workflow manually from `main`, even when you select an older release. |
| Tag | `v*.*.*` | You publish a release and the workflow runs from its tag. |

The tag pattern also matches names like `v0.6.0-rc.1`. The [Pages workflow](.github/workflows/pages.yml) checks that the release is published with the prerelease option off and has a numeric tag like `v0.6.0`. Pushing a branch or tag, saving a draft and publishing a prerelease leave the site unchanged.

### Deploy an existing release

The `v0.5.0` tag predates this workflow. For the first deployment, publish that release and wait for the workflow to reach `main`.

1. Open **Actions → Deploy to GitHub Pages → Run workflow**.
2. Select `main` for the workflow and enter `v0.5.0` as the release tag.
3. Select **Run workflow** and open the new run.

### Verify the deployment

For either trigger, open **Actions → Deploy to GitHub Pages** and select the run for your version. If **build** is queued, GitHub is waiting to start the job. Once the browser tests pass, **build** packages `index.html`, `style.css`, `script.js` and `landscape.svg` for **deploy**.

After **deploy** succeeds, open its site URL. Add a task, move it to **Gotowe** and reload the page to check that it stays there. The hosted board has its own browser storage, separate from the local board.
