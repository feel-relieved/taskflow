# TaskFlow

TaskFlow is a Kanban board built with HTML, CSS and vanilla JavaScript. Five sample tasks show how work moves from **Do zrobienia** (To do) through **W trakcie** (In progress) to **Gotowe** (Done).

![TaskFlow board with two tasks to do, one in progress and two completed](docs/board.png)

## Run locally

1. Clone the repository or download and extract **Code → Download ZIP** from the branch you want to try. For a specific published version, see [Releases](https://github.com/feel-relieved/taskflow/releases).
2. Open `index.html` in a browser. Keep `script.js`, `style.css` and `landscape.svg` in the same folder as the HTML file.

If your browser restricts local files, run this command from the folder containing `index.html` with Python 3 installed.

```sh
python3 -m http.server 5500 --bind 127.0.0.1
```

Open [the local board](http://127.0.0.1:5500/) and press `Ctrl+C` in the terminal when you finish.

## Try it

1. Select **Dodaj zadanie** (Add task) and type a title.
2. Press Enter or select **Dodaj zadanie** in the dialog. The card appears at the top of **Do zrobienia** and the count increases by one.
3. Open the dialog again. Press Escape or select **Anuluj** (Cancel) to discard the draft.

**Reloading resets the board.** New tasks live only on the current page. The earlier [v0.1.0 release](https://github.com/feel-relieved/taskflow/releases/tag/v0.1.0) is a static preview.

## Workflow

1. Open a GitHub issue with clear acceptance criteria.
2. Create a branch from `main` and include the issue number in its name.
3. Test the change and commit it using Conventional Commits.
4. Push the branch and open a pull request that links to the issue.
5. Review the changes before merging into `main`.

See the [changelog](CHANGELOG.md) for a summary of each version.
