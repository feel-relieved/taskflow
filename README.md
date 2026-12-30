# TaskFlow

TaskFlow is a Kanban board built with HTML, CSS and vanilla JavaScript. Five sample tasks show how work moves from **Do zrobienia** (To do) through **W trakcie** (In progress) to **Gotowe** (Done).

![TaskFlow board with five sample cards, each with a pencil button to edit and a trash button to delete](docs/board.png)

## Run locally

1. Clone the repository or download and extract **Code → Download ZIP** from the branch you want to try. For a specific published version, see [Releases](https://github.com/feel-relieved/taskflow/releases).
2. From the folder containing `index.html`, start a local server with Python 3. Serving the page over HTTP gives browser storage a consistent address.

```sh
python3 -m http.server 5500 --bind 127.0.0.1
```

Open [the local board](http://127.0.0.1:5500/) and press `Ctrl+C` in the terminal when you finish.

## Try it

1. Select **Dodaj zadanie** (Add task), type “Buy milk” and press Enter. The new card appears at the top of **Do zrobienia** and the count increases by one.
2. Select the pencil on that card, change the title to “Buy bread” and choose **W trakcie** under **Kolumna** (Column). Select **Zapisz zmiany** (Save changes). The card moves to the top of **W trakcie** and both counts update. If you only change the title, the card stays in place.
3. Reload the page. Find “Buy bread” in **W trakcie** and select its trash button. Check the title in the dialog, then select **Usuń zadanie** (Delete task). Both columns now have their original counts.

Press Escape or select **Anuluj** (Cancel) in any dialog to leave the board unchanged.

**The board saves locally.** On your first visit you see five sample cards. TaskFlow saves changes in `localStorage` for the current browser profile and origin (protocol, host and port). An empty board stays empty. Clearing site data removes the saved board. Changes do not sync across devices.

If storage is blocked or full, a warning appears and you can keep working on the page. If a save is unreadable, TaskFlow shows the sample board and pauses saving. Only choose **Zastąp uszkodzony zapis obecną tablicą** if you want to overwrite that save with the current board.

## Run the browser tests

The tests use Node.js 20 or later, npm and Python 3. Run these commands from the repository root.

```sh
npm ci
npx playwright install chromium
npm test
```

Playwright starts a temporary server on port 5517 with an isolated browser context for each test. To use an existing Chromium installation, set `CHROMIUM_PATH` to its executable and skip the browser installation step.

## Check test results on GitHub

The [Browser tests workflow](.github/workflows/browser-tests.yml) runs on every branch push and on pull requests targeting `main`. The push run tests the branch itself. The pull request run tests the proposed merge with `main`.

Open **Checks** on a pull request or select a run in [Actions](https://github.com/feel-relieved/taskflow/actions/workflows/browser-tests.yml). Expand **Playwright (Chromium)** and **Run browser tests** to see the results. To reproduce a failure locally, check out the same code and run the [browser tests](#run-the-browser-tests).

## Workflow

1. Open a GitHub issue with clear acceptance criteria.
2. Create a branch from `main` and include the issue number in its name.
3. Test the change and commit it using Conventional Commits.
4. Push the branch and open a pull request that links to the issue.
5. Review the changes before merging into `main`.

See the [changelog](CHANGELOG.md) for a summary of each version.
