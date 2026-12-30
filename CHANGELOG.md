# Changelog

## 0.4.0

### Added

- TaskFlow saves additions, edits and confirmed deletions in `localStorage`. Reloading restores cards in their original columns and order. If you delete every card, the board stays empty. [PR #18](https://github.com/feel-relieved/taskflow/pull/18)
- A warning appears if the browser blocks storage or runs out of space. If TaskFlow cannot read a saved board, it shows the sample cards and pauses saving until you choose to replace the unreadable data.
- Seven [Playwright tests](README.md#run-the-browser-tests) cover reloads, cancellation and storage failures.

**The board stays in one browser profile.** Reopen it with the same protocol, host and port. Clearing site data removes the saved board.

## 0.3.0

### Added

- Edit a task title with the pencil button. The card stays in place and the column count stays the same. [PR #13](https://github.com/feel-relieved/taskflow/pull/13)
- Delete a task with the trash button. The confirmation dialog shows the current title, even after an edit. Confirming removes only the selected card and updates the column count. [PR #14](https://github.com/feel-relieved/taskflow/pull/14)

Press Escape or select **Anuluj** to cancel either action. **Reloading the page restores the five sample cards** and discards all changes.

## 0.2.0

### Added

- Select **Dodaj zadanie**, enter a title and press Enter or click **Dodaj zadanie** in the dialog. The new card appears at the top of **Do zrobienia** and the count increases by one. [PR #8](https://github.com/feel-relieved/taskflow/pull/8)
- The form rejects empty titles and titles containing only spaces. Press Escape or select **Anuluj** to discard a draft.

**Reloading the page clears new tasks** and restores the five sample cards.

## 0.1.0 — 2026-12-29

### Added

- A static Kanban board with five sample tasks grouped under three Polish headings, **Do zrobienia**, **W trakcie** and **Gotowe**. [PR #3](https://github.com/feel-relieved/taskflow/pull/3)
- A responsive layout that displays columns side by side on desktop and stacks them on narrow screens. Long titles wrap inside their cards. [PR #4](https://github.com/feel-relieved/taskflow/pull/4)
- Status icons, automatic card counts and a mountain backdrop bundled with the board. [PR #4](https://github.com/feel-relieved/taskflow/pull/4)
