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

## Workflow

1. Open a GitHub issue with clear acceptance criteria.
2. Create a branch from `main` and include the issue number in its name.
3. Test the change and commit it using Conventional Commits.
4. Push the branch and open a pull request that links to the issue.
5. Review the changes before merging into `main`.

See the [changelog](CHANGELOG.md) for a summary of each version.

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
