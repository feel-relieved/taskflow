const importButton = document.querySelector("#import-board");
const importFile = document.querySelector("#import-file");
const importDialog = document.querySelector("#import-dialog");
const importName = document.querySelector("#import-name");
const importMessage = document.querySelector("#import-message");
const importWarning = document.querySelector("#import-warning");
const importError = document.querySelector("#import-error");
const importStatus = document.querySelector("#import-status");
const cancelImport = document.querySelector("#cancel-import");
const confirmImport = document.querySelector("#confirm-import");
const exportButton = document.querySelector("#export-board");
const openButton = document.querySelector("#open-task");
const searchInput = document.querySelector("#search-title");
const clearSearchButton = document.querySelector("#clear-search");
const searchStatus = document.querySelector("#search-status");
const priorityFilter = document.querySelector("#priority-filter");
const dueFilter = document.querySelector("#due-filter");
const clearFiltersButton = document.querySelector("#clear-filters");
const cancelButton = document.querySelector("#cancel-task");
const dialog = document.querySelector("#task-dialog");
const form = document.querySelector("#task-form");
const titleInput = document.querySelector("#task-title");
const titleError = document.querySelector("#title-error");
const columnField = document.querySelector("#column-field");
const columnSelect = document.querySelector("#task-column");
const positionSelect = document.querySelector("#task-position");
const positionHint = document.querySelector("#position-hint");
const prioritySelect = document.querySelector("#task-priority");
const dueDateInput = document.querySelector("#task-due-date");
const clearDueDateButton = document.querySelector("#clear-due-date");
const defaultPriority = prioritySelect.value;
const priorityLabels = new Map(
  Array.from(prioritySelect.options, (option) => [option.value, option.textContent])
);
const taskLists = {
  todo: document.querySelector("#todo-list"),
  "in-progress": document.querySelector("#in-progress-list"),
  done: document.querySelector("#done-list")
};
const taskCard = document.querySelector("#task-card");
const deleteDialog = document.querySelector("#delete-dialog");
const deleteTitle = document.querySelector("#delete-title");
const cancelDelete = document.querySelector("#cancel-delete");
const confirmDelete = document.querySelector("#confirm-delete");
const dialogTitle = document.querySelector("#dialog-title");
const submitButton = form.querySelector('button[type="submit"]');
const hint = form.querySelector(".hint");
const backupFormat = "taskflow";
const backupVersion = 1;
const storageKey = "taskflow.board.v1";
const storageWarning = document.querySelector("#storage-warning");
const replaceSave = document.querySelector("#replace-save");
const defaultHint = hint.textContent;
let canSave = true;
let editingTask = null;
let taskToDelete = null;

function showStorageWarning(message) {
  storageWarning.querySelector("span").textContent = message;
  storageWarning.hidden = false;
  hint.textContent = "Zapis jest niedostępny. Po odświeżeniu możesz stracić zmiany.";
}

function isValidDueDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  // Reject impossible dates that JavaScript would roll into the next month.
  return Number.isFinite(date.getTime()) && date.getUTCFullYear() > 0 &&
    date.toISOString().slice(0, 10) === value;
}

function isValidTask(task) {
  return task && typeof task.title === "string" && task.title.trim() !== "" &&
    (task.lang === "pl" || task.lang === "en") &&
    (task.priority === undefined || priorityLabels.has(task.priority)) &&
    (task.dueDate === undefined || isValidDueDate(task.dueDate));
}

function isValidBoard(board, validateTask = isValidTask) {
  return Object.keys(taskLists).every((column) =>
    Array.isArray(board?.[column]) && board[column].every(validateTask)
  );
}

// Older browser saves can omit priority. Version 1 exports always include it.
function isBackupTask(task) {
  return isValidTask(task) && priorityLabels.has(task.priority) &&
    Object.keys(task).every(key => ["title", "lang", "priority", "dueDate"].includes(key));
}

function loadBoard() {
  let saved;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    canSave = false;
    showStorageWarning("Brak dostępu do pamięci przeglądarki. Zmiany nie będą zapisywane.");
    return null;
  }
  if (saved === null) return null;

  try {
    const board = JSON.parse(saved);
    // Validate every column before replacing any sample cards. Empty lists are valid.
    if (isValidBoard(board)) return board;
  } catch {
    // Invalid JSON and an unexpected board structure use the same recovery path.
  }

  canSave = false;
  showStorageWarning("Nie można odczytać tablicy. Wczytano przykłady i wstrzymano zapis zmian.");
  replaceSave.hidden = false;
  return null;
}

// Include hidden cards and changes that could not be written to localStorage.
function readBoard() {
  const board = {};
  for (const [column, list] of Object.entries(taskLists)) {
    board[column] = Array.from(list.children, (task) => ({
      title: task.querySelector("span").textContent,
      lang: task.lang || document.documentElement.lang,
      priority: task.dataset.priority,
      dueDate: task.querySelector("time").dateTime || undefined
    }));
  }
  return board;
}

function exportBoard() {
  const backup = { format: backupFormat, version: backupVersion, board: readBoard() };
  const file = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `taskflow-${localDay(new Date())}.json`;
  link.click();
  // Give the browser time to start reading the download before releasing it.
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function writeBoard(board) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(board));
  } catch {
    return false;
  }
  canSave = true;
  storageWarning.hidden = true;
  replaceSave.hidden = true;
  hint.textContent = defaultHint;
  return true;
}

function saveBoard() {
  if (canSave && !writeBoard(readBoard())) {
    showStorageWarning("Nie udało się zapisać zmian. Po odświeżeniu możesz je stracić.");
  }
}

function updatePositions() {
  const list = document.getElementById(columnSelect.value);
  const cards = Array.from(list.children);
  const current = cards.indexOf(editingTask);
  const count = current < 0 ? cards.length + 1 : cards.length;
  positionSelect.replaceChildren();
  for (let i = 1; i <= count; i++) {
    positionSelect.add(new Option(`${i} z ${count}`, i));
  }
  positionSelect.selectedIndex = current < 0 ? 0 : current;
  positionHint.hidden = !cards.some(card => card.hidden);
  if (positionHint.hidden) positionSelect.removeAttribute("aria-describedby");
  else positionSelect.setAttribute("aria-describedby", positionHint.id);
}

columnSelect.addEventListener("change", updatePositions);

function updateClearDueDate() {
  clearDueDateButton.hidden = !dueDateInput.value && !dueDateInput.validity.badInput;
}

dueDateInput.addEventListener("input", updateClearDueDate);
clearDueDateButton.addEventListener("click", () => {
  dueDateInput.value = "";
  updateClearDueDate();
  dueDateInput.focus();
});

function openTaskForm(task = null) {
  editingTask = task;
  dialogTitle.textContent = task ? "Edytuj zadanie" : "Nowe zadanie";
  submitButton.textContent = task ? "Zapisz zmiany" : "Dodaj zadanie";
  hint.hidden = Boolean(task);
  columnField.hidden = !task;
  columnSelect.value = task ? task.parentElement.id : taskLists.todo.id;
  if (task) updatePositions();
  prioritySelect.value = task ? task.dataset.priority : defaultPriority;
  dueDateInput.value = task ? task.querySelector("time").dateTime : "";
  updateClearDueDate();
  titleInput.value = task ? task.querySelector("span").textContent : "";
  dialog.showModal();
  if (task) titleInput.select();
}

function setTaskTitle(task, title) {
  task.querySelector("span").textContent = title;
  task.querySelector(".edit-task").setAttribute("aria-label", `Edytuj zadanie „${title}”`);
  task.querySelector(".delete-task").setAttribute("aria-label", `Usuń zadanie „${title}”`);
}

function setTaskPriority(task, priority) {
  task.dataset.priority = priority;
  task.querySelector(".priority").textContent = priorityLabels.get(priority);
}

function setTaskDueDate(task, dueDate) {
  const time = task.querySelector("time");
  task.querySelector(".due-date").hidden = !dueDate;
  if (!dueDate) {
    time.removeAttribute("datetime");
    time.removeAttribute("aria-label");
    time.textContent = "";
    return;
  }
  // A deadline is a calendar day. Keep it independent of the local time zone.
  time.dateTime = dueDate;
  time.textContent = dueDate.split("-").reverse().join(".");
  time.setAttribute("aria-label", `Termin ${time.textContent}`);
}

function localDay(now) {
  // Match the date input's YYYY-MM-DD format using the local calendar.
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function updateDueStatus(task, today = localDay(new Date())) {
  const dueDate = task.querySelector("time").dateTime;
  let status = "";
  if (task.parentElement !== taskLists.done && dueDate && dueDate <= today) {
    status = dueDate === today ? "today" : "overdue";
  }

  if ((task.dataset.dueStatus || "") === status) return;
  const label = task.querySelector(".due-status");
  label.hidden = !status;
  if (status) {
    task.dataset.dueStatus = status;
    label.textContent = status === "today" ? "Dzisiaj" : "Po terminie";
  } else {
    delete task.dataset.dueStatus;
    label.textContent = "";
  }
}

let midnightTimer;
function refreshDueStatuses() {
  const now = new Date();
  const today = localDay(now);
  for (const task of boardElement.querySelectorAll("li")) {
    updateDueStatus(task, today);
  }

  if (dueFilter.value) filterTasks();

  // Local midnight can be 23 or 25 hours away when clocks change.
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  clearTimeout(midnightTimer);
  midnightTimer = setTimeout(refreshDueStatuses, midnight - now);
}

function prepareTask(task, title = task.textContent, priority = defaultPriority, dueDate) {
  task.replaceChildren(taskCard.content.cloneNode(true));
  setTaskTitle(task, title);
  setTaskPriority(task, priority);
  setTaskDueDate(task, dueDate);

  task.draggable = true;
  task.addEventListener("pointerdown", (event) => {
    task.draggable = !event.target.closest("button");
  });
  task.querySelector(".edit-task").addEventListener("click", () => openTaskForm(task));
  task.querySelector(".delete-task").addEventListener("click", () => {
    taskToDelete = task;
    deleteTitle.textContent = task.querySelector("span").textContent;
    deleteDialog.showModal();
  });
}

const boardElement = document.querySelector("main");
let draggedTask = null;

function finishDrag() {
  draggedTask?.classList.remove("dragging");
  draggedTask = null;
  document.querySelector(".drop-target")?.classList.remove("drop-target");
}

// Use the card itself, not its title. Two cards can have identical text.
boardElement.addEventListener("dragstart", (event) => {
  if (!event.target.matches("li")) return;
  draggedTask = event.target;
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("application/x-taskflow-card", "move");
  draggedTask.classList.add("dragging");
});
boardElement.addEventListener("dragend", finishDrag);

function dropPosition(list, y) {
  // Hidden cards stay in the saved list but cannot be drop targets.
  const cards = list.querySelectorAll("li:not([hidden], .dragging)");
  const halfGap = parseFloat(getComputedStyle(list).rowGap) / 2;
  let line = list.getBoundingClientRect().top;
  for (const card of cards) {
    const rect = card.getBoundingClientRect();
    if (y < rect.top + rect.height / 2) return { before: card, line: rect.top - halfGap };
    line = rect.bottom + halfGap;
  }
  return { before: null, line };
}

for (const list of Object.values(taskLists)) {
  const column = list.closest("section");
  column.addEventListener("dragover", (event) => {
    if (!draggedTask) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    const { line } = dropPosition(list, event.clientY);
    column.style.setProperty("--drop-top", `${line - column.getBoundingClientRect().top}px`);
    column.classList.add("drop-target");
  });
  column.addEventListener("dragleave", (event) => {
    if (!column.contains(event.relatedTarget)) column.classList.remove("drop-target");
  });
  column.addEventListener("drop", (event) => {
    if (!draggedTask) return;
    event.preventDefault();
    const { before } = dropPosition(list, event.clientY);
    // Dropping back into the same visible slot must not move hidden neighbors.
    const nextVisible = list.querySelector(".dragging ~ li:not([hidden])");
    if (draggedTask.parentElement !== list || before !== nextVisible) {
      list.insertBefore(draggedTask, before);
      updateDueStatus(draggedTask);
      if (dueFilter.value) filterTasks();
      saveBoard();
    }
    finishDrag();
  });
}

function renderBoard(board) {
  for (const [column, list] of Object.entries(taskLists)) {
    list.replaceChildren();
    for (const { title, lang, priority, dueDate } of board[column]) {
      const task = document.createElement("li");
      task.lang = lang;
      prepareTask(task, title, priority, dueDate);
      list.append(task);
    }
  }
}

const savedBoard = loadBoard();
if (savedBoard) {
  renderBoard(savedBoard);
} else {
  document.querySelectorAll("main li").forEach((task) => prepareTask(task));
}

refreshDueStatuses();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshDueStatuses();
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) refreshDueStatuses();
});

function filterTasks() {
  const query = searchInput.value.trim().toLowerCase();
  const priority = priorityFilter.value;
  const due = dueFilter.value;
  const focusedCard = document.activeElement.closest("main li");
  const tasks = document.querySelectorAll("main li");
  let matches = 0;

  // Keep the full board in the DOM so saveBoard also saves hidden cards.
  for (const task of tasks) {
    const title = task.querySelector("span").textContent;
    const matchesTitle = title.toLowerCase().includes(query);
    const matchesPriority = !priority || task.dataset.priority === priority;
    const matchesDue = !due || task.dataset.dueStatus === due;
    task.hidden = !(matchesTitle && matchesPriority && matchesDue);
    if (!task.hidden) matches++;
  }

  clearSearchButton.hidden = !searchInput.value;
  clearFiltersButton.hidden = !priority && !due;
  const summary = matches ? `${matches} z ${tasks.length}` : "Brak wyników";
  searchStatus.textContent = query || priority || due ? summary : "";
  if (focusedCard?.hidden) focusBoardControl();
}

function focusBoardControl() {
  if (searchInput.value.trim()) searchInput.focus();
  else if (priorityFilter.value) priorityFilter.focus();
  else if (dueFilter.value) dueFilter.focus();
  else openButton.focus();
}

function clearSearch() {
  searchInput.value = "";
  filterTasks();
  searchInput.focus();
}

for (const [value, label] of priorityLabels) {
  priorityFilter.add(new Option(label, value));
}
document.querySelector("#task-filters").hidden = false;
priorityFilter.addEventListener("change", filterTasks);
dueFilter.addEventListener("change", filterTasks);
function resetFilters() {
  priorityFilter.value = "";
  dueFilter.value = "";
  searchInput.value = "";
  filterTasks();
}

clearFiltersButton.addEventListener("click", () => {
  resetFilters();
  searchInput.focus();
});
searchInput.addEventListener("input", filterTasks);
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") clearSearch();
});
clearSearchButton.addEventListener("click", clearSearch);

replaceSave.addEventListener("click", () => {
  canSave = true;
  saveBoard();
  if (storageWarning.hidden) openButton.focus();
  else canSave = false;
});

let pendingBoard = null;
let importStatusTimer;

function rejectImport(message) {
  pendingBoard = null;
  importMessage.textContent = "";
  importWarning.hidden = true;
  confirmImport.hidden = true;
  importError.textContent = message;
  cancelImport.textContent = "Zamknij";
  cancelImport.focus();
}

importButton.hidden = false;
importButton.addEventListener("click", () => importFile.click());
importFile.addEventListener("change", async () => {
  const file = importFile.files[0];
  if (!file) return;

  pendingBoard = null;
  importStatus.textContent = "";
  importName.textContent = file.name;
  importMessage.textContent = "Sprawdzanie pliku…";
  importWarning.hidden = true;
  importError.textContent = "";
  confirmImport.hidden = true;
  cancelImport.textContent = "Anuluj";
  importDialog.showModal();

  let backup;
  try {
    const bytes = await file.arrayBuffer();
    backup = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    if (importDialog.open && importFile.files[0] === file) rejectImport("Nie można odczytać pliku. Wybierz poprawny plik JSON.");
    return;
  }
  // The user may have cancelled while the file was being read.
  if (importFile.files[0] !== file || !importDialog.open) return;
  if (backup?.format !== backupFormat || backup.version !== backupVersion) {
    rejectImport("Nieobsługiwany format lub wersja kopii. Wybierz plik wyeksportowany z TaskFlow.");
    return;
  }
  const board = backup.board;
  if (!isValidBoard(board, isBackupTask) || Object.keys(board).length !== Object.keys(taskLists).length) {
    rejectImport("Kopia zawiera nieprawidłowe kolumny lub zadania. Wybierz inną kopię.");
    return;
  }

  pendingBoard = board;
  const count = Object.values(board).reduce((total, tasks) => total + tasks.length, 0);
  importMessage.textContent = count ? `Liczba zadań w kopii: ${count}` : "Pusta kopia (0 zadań)";
  importWarning.hidden = false;
  confirmImport.hidden = false;
});

cancelImport.addEventListener("click", () => importDialog.close());
importDialog.addEventListener("close", () => {
  if (importDialog.open) return;
  pendingBoard = null;
  importFile.value = "";
  importButton.focus();
});

confirmImport.addEventListener("click", () => {
  if (!pendingBoard) return;
  // Commit the entire backup in one write before replacing any visible cards.
  if (!writeBoard(pendingBoard)) {
    rejectImport("Nie udało się zapisać kopii. Tablica pozostała bez zmian. Sprawdź dostęp do pamięci przeglądarki i wolne miejsce.");
    return;
  }
  renderBoard(pendingBoard);
  resetFilters();
  refreshDueStatuses();
  importDialog.close();
  importStatus.textContent = "Przywrócono tablicę z kopii.";
  clearTimeout(importStatusTimer);
  importStatusTimer = setTimeout(() => { importStatus.textContent = ""; }, 5000);
});

cancelDelete.addEventListener("click", () => deleteDialog.close());
deleteDialog.addEventListener("close", () => {
  taskToDelete = null;
});

confirmDelete.addEventListener("click", () => {
  const visible = Array.from(taskToDelete.parentElement.querySelectorAll("li:not([hidden])"));
  const index = visible.indexOf(taskToDelete);
  const neighbor = visible[index + 1] || visible[index - 1];
  taskToDelete.remove();
  filterTasks();
  saveBoard();
  deleteDialog.close();
  if (neighbor) neighbor.querySelector(".delete-task").focus();
  else focusBoardControl();
});

function clearError() {
  titleInput.removeAttribute("aria-invalid");
  titleError.textContent = "";
}

exportButton.hidden = false;
exportButton.addEventListener("click", exportBoard);
openButton.hidden = false;
openButton.addEventListener("click", () => openTaskForm());
cancelButton.addEventListener("click", () => dialog.close());
titleInput.addEventListener("input", clearError);

// The browser also closes the dialog when the user presses Escape.
dialog.addEventListener("close", () => {
  editingTask = null;
  form.reset();
  clearError();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();

  if (!title) {
    titleError.textContent = "Wpisz nazwę zadania.";
    titleInput.setAttribute("aria-invalid", "true");
    titleInput.focus();
    return;
  }

  if (!dueDateInput.reportValidity()) return;

  if (editingTask) {
    setTaskDueDate(editingTask, dueDateInput.value);
    setTaskPriority(editingTask, prioritySelect.value);
    if (title !== editingTask.querySelector("span").textContent) {
      setTaskTitle(editingTask, title);
      editingTask.lang = "pl";
    }
    const destination = document.getElementById(columnSelect.value);
    // Positions refer to the final order, including cards hidden by filters.
    const others = Array.from(destination.children).filter(card => card !== editingTask);
    const before = others[positionSelect.selectedIndex] ?? null;
    if (destination !== editingTask.parentElement || before !== editingTask.nextElementSibling) {
      destination.insertBefore(editingTask, before);
    }
    updateDueStatus(editingTask);
  } else {
    const task = document.createElement("li");
    task.lang = "pl";
    prepareTask(task, title, prioritySelect.value, dueDateInput.value);
    taskLists.todo.prepend(task);
    updateDueStatus(task);
  }
  filterTasks();
  saveBoard();
  dialog.close();
  if (editingTask?.hidden) focusBoardControl();
});
