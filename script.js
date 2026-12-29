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
let taskToDelete = null;

function prepareTask(task, title = task.textContent) {
  const label = document.createElement("span");
  label.textContent = title;
  task.replaceChildren(label, taskActions.content.cloneNode(true));
  const deleteButton = task.querySelector(".delete-task");
  deleteButton.setAttribute("aria-label", `Usuń zadanie „${title}”`);
  deleteButton.addEventListener("click", () => {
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
openButton.addEventListener("click", () => dialog.showModal());
cancelButton.addEventListener("click", () => dialog.close());
titleInput.addEventListener("input", clearError);

// The browser also closes the dialog when the user presses Escape.
dialog.addEventListener("close", () => {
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

  const task = document.createElement("li");
  task.lang = "pl";
  prepareTask(task, title);
  todoList.prepend(task);
  dialog.close();
});
