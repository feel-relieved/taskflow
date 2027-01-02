# Changelog

## 1.0.0

### Added

- [Export the full board](README.md#save-a-copy) with **Eksportuj JSON**. The download includes hidden cards and preserves their order, languages, priorities and dates. [PR #66](https://github.com/feel-relieved/taskflow/pull/66)
- [Restore a TaskFlow backup](README.md#restore-a-copy) with **Importuj JSON**. Check the filename and task count before replacing the board. Cancelling, selecting an invalid file or encountering a storage error leaves the existing board and save intact. [PR #67](https://github.com/feel-relieved/taskflow/pull/67)
- [Browser tests](README.md#run-the-browser-tests) transfer a downloaded backup between independent profiles in different time zones and check empty and damaged files. [PR #68](https://github.com/feel-relieved/taskflow/pull/68)

Boards saved in v0.9.0 work without conversion. The first JSON backup format uses version `1`.

## 0.9.0

### Added

- Unfinished cards show **Dzisiaj** (Today) or **Po terminie** (Overdue) next to the date. Labels update at local midnight and when you return to the tab. Moving a card to **Gotowe** removes the label and keeps the date. [PR #59](https://github.com/feel-relieved/taskflow/pull/59)
- [Filter by due date](README.md#due-date-labels-and-filters) alongside title search and priority. **Wyczyść filtry** resets all three controls. [PR #60](https://github.com/feel-relieved/taskflow/pull/60)
- Seven new [browser tests](README.md#run-the-browser-tests) cover date changes, midnight, moving cards, combined filters and keyboard focus.

Boards saved in v0.8.0 work without conversion. TaskFlow derives labels from each card's date and column. Reloading clears the filters and restores hidden cards when browser storage is available.

## 0.8.0

### Added

- [Set, change or clear an optional due date](README.md#set-or-clear-a-due-date) when adding or editing a task. Cards show the selected day next to the priority in `DD.MM.YYYY` format. [PR #52](https://github.com/feel-relieved/taskflow/pull/52)
- Three new [browser tests](README.md#run-the-browser-tests) cover editing and clearing dates, leap day, older boards and recovery from an invalid saved date.

With browser storage available, dates stay with their cards after a move or reload. Cards from v0.7.0 start without a due date.

## 0.7.0

### Added

- Drag cards within a column or between columns. A blue line marks the drop position. Press Escape or release outside the columns to cancel. [PR #46](https://github.com/feel-relieved/taskflow/pull/46)
- Choose **Pozycja** (Position) in the edit dialog to place a card using a keyboard or touchscreen. Positions include tasks hidden by filters. [PR #47](https://github.com/feel-relieved/taskflow/pull/47)
- Eight new [browser tests](README.md#run-the-browser-tests) cover dragging, cancellation, keyboard and touch controls, filtered boards and saved order.

With browser storage available, reloading restores the [card order](README.md#move-and-reorder-cards) and clears the filters. Boards saved in v0.6.0 keep their existing order.

## 0.6.0

### Added

- Search all three columns by title. Results update as you type and ignore capitalization and surrounding spaces. Column counts show visible cards. [PR #35](https://github.com/feel-relieved/taskflow/pull/35)
- Set a task's priority to **Niski** (Low), **Średni** (Medium) or **Wysoki** (High) when adding or editing a card. Text labels and colors identify priorities. Existing cards without a priority default to **Średni**. [PR #36](https://github.com/feel-relieved/taskflow/pull/36)
- Combine a priority filter with title search. Press Escape in the search box to clear the text, or select **Wyczyść filtry** to reset both filters when a priority is selected. [PR #37](https://github.com/feel-relieved/taskflow/pull/37)
- Nine new [browser tests](README.md#run-the-browser-tests) cover search, priorities, older saves and combined filters.

Reloading clears both filters. With browser storage available, all cards keep their priorities and positions, including cards hidden by a filter.

## 0.5.0

### Added

- Select the pencil on a card, choose **Do zrobienia**, **W trakcie** or **Gotowe** under **Kolumna**, then select **Zapisz zmiany**. The card moves to the top of the selected column and both counts update. You can rename the card at the same time. [PR #24](https://github.com/feel-relieved/taskflow/pull/24)
- Three new [browser tests](README.md#run-the-browser-tests) cover moving cards with the keyboard, editing duplicate titles and cancelling a move.

Changing only the title keeps the card in place. Press Escape or select **Anuluj** to discard changes. Boards saved in v0.4.0 still work, and reloading preserves the new column when browser storage is available.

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
