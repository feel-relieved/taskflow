# TaskFlow

TaskFlow is a Kanban board built with HTML, CSS and vanilla JavaScript. Five sample tasks show how work moves from **Do zrobienia** (To do) through **W trakcie** (In progress) to **Gotowe** (Done).

![TaskFlow board with five sample cards, each with a pencil button to edit and a trash button to delete](docs/board.png)

## Run locally

1. Clone the repository or download and extract **Code → Download ZIP** from the branch you want to try. For a specific published version, see [Releases](https://github.com/feel-relieved/taskflow/releases).
2. Open `index.html` in a browser. Keep `script.js`, `style.css` and `landscape.svg` in the same folder as the HTML file.

If your browser restricts local files, run this command from the folder containing `index.html` with Python 3 installed.

```sh
python3 -m http.server 5500 --bind 127.0.0.1
```

Open [the local board](http://127.0.0.1:5500/) and press `Ctrl+C` in the terminal when you finish.

## Try it

1. Select **Dodaj zadanie** (Add task), type “Buy milk” and press Enter. The new card appears at the top of **Do zrobienia** and the count increases by one.
2. Select the pencil on that card, change the title to “Buy bread” and select **Zapisz zmiany** (Save changes). The card stays in place.
3. Select the trash button on the same card. Check that the dialog shows “Buy bread”, then select **Usuń zadanie** (Delete task). The count returns to two.

Press Escape or select **Anuluj** (Cancel) in any dialog to leave the board unchanged.

**Reloading restores the five sample cards.** Added tasks, edits and deletions last only until you reload the page.

## Workflow

1. Open a GitHub issue with clear acceptance criteria.
2. Create a branch from `main` and include the issue number in its name.
3. Test the change and commit it using Conventional Commits.
4. Push the branch and open a pull request that links to the issue.
5. Review the changes before merging into `main`.

See the [changelog](CHANGELOG.md) for a summary of each version.
