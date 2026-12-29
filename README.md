# TaskFlow

TaskFlow is a static Kanban board built with HTML and CSS. Five sample tasks show how work moves from **Do zrobienia** (To do) through **W trakcie** (In progress) to **Gotowe** (Done).

![TaskFlow board with two tasks to do, one in progress and two completed](docs/board.png)

## Run locally

1. Download **Source code (zip)** from [Releases](https://github.com/feel-relieved/taskflow/releases) and extract it, or clone the repository.
2. Open `index.html` in a browser. Keep `style.css` and `landscape.svg` in the same folder as the HTML file.

If your browser restricts local files, run this command from the folder containing `index.html` with Python 3 installed.

```sh
python3 -m http.server 5500 --bind 127.0.0.1
```

Open [the local board](http://127.0.0.1:5500/) and press `Ctrl+C` in the terminal when you finish.

## Try it

Narrow the window to see the columns stack. To try the card counters, add a new `<li>` inside one of the lists in `index.html`, save the file and reload the page.

In v0.1.0 the task list lives in the HTML. Creating, editing, moving and saving tasks in the browser are planned for later versions.

## Workflow

1. Open a GitHub issue with clear acceptance criteria.
2. Create a branch from `main` and include the issue number in its name.
3. Test the change and commit it using Conventional Commits.
4. Push the branch and open a pull request that links to the issue.
5. Review the changes before merging into `main`.

See the [changelog](CHANGELOG.md) for a summary of each version.
