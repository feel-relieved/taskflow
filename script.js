const openButton = document.querySelector("#open-task");
const cancelButton = document.querySelector("#cancel-task");
const dialog = document.querySelector("#task-dialog");
const form = document.querySelector("#task-form");
const titleInput = document.querySelector("#task-title");
const titleError = document.querySelector("#title-error");
const todoList = document.querySelector("#todo-list");
const taskActions = document.querySelector("#task-actions");
const deleteDialog = document.querySelector("#delete-dialog");
const deleteTitle = document.querySelector("#delete-title");
const cancelDelete = document.querySelector("#cancel-delete");
const confirmDelete = document.querySelector("#confirm-delete");
const dialogTitle = document.querySelector("#dialog-title");
const submitButton = form.querySelector('button[type="submit"]');
const hint = form.querySelector(".hint");
let editingTask = null;
let taskToDelete = null;

function openTaskForm(task = null) {
  editingTask = task;
  dialogTitle.textContent = task ? "Edytuj zadanie" : "Nowe zadanie";
  submitButton.textContent = task ? "Zapisz zmiany" : "Dodaj zadanie";
  hint.hidden = Boolean(task);
  titleInput.value = task ? task.querySelector("span").textContent : "";
  dialog.showModal();
  if (task) titleInput.select();
}

function setTaskTitle(task, title) {
  task.querySelector("span").textContent = title;
  task.querySelector(".edit-task").setAttribute("aria-label", `Edytuj zadanie „${title}”`);
  task.querySelector(".delete-task").setAttribute("aria-label", `Usuń zadanie „${title}”`);
}

function prepareTask(task, title = task.textContent) {
  const label = document.createElement("span");
  task.replaceChildren(label, taskActions.content.cloneNode(true));
  setTaskTitle(task, title);

  task.querySelector(".edit-task").addEventListener("click", () => openTaskForm(task));
  task.querySelector(".delete-task").addEventListener("click", () => {
    taskToDelete = task;
    deleteTitle.textContent = label.textContent;
    deleteDialog.showModal();
  });
}

document.querySelectorAll("main li").forEach((task) => prepareTask(task));

cancelDelete.addEventListener("click", () => deleteDialog.close());
deleteDialog.addEventListener("close", () => {
  taskToDelete = null;
});

confirmDelete.addEventListener("click", () => {
  const neighbor = taskToDelete.nextElementSibling || taskToDelete.previousElementSibling;
  const focusTarget = neighbor ? neighbor.querySelector(".delete-task") : openButton;
  taskToDelete.remove();
  deleteDialog.close();
  focusTarget.focus();
});

function clearError() {
  titleInput.removeAttribute("aria-invalid");
  titleError.textContent = "";
}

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

  if (editingTask) {
    setTaskTitle(editingTask, title);
    editingTask.lang = "pl";
  } else {
    const task = document.createElement("li");
    task.lang = "pl";
    prepareTask(task, title);
    todoList.prepend(task);
  }
  dialog.close();
});
